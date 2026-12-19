// 掌盟 API 与 Loon 本地凭据桥接层（v2.2.0 — 针对新加坡跨海高延迟 + iOS WidgetKit 严格超时/30MB 内存深度优化）：
// 1. 保留 15 分钟实时在线查询（get_friend_online_state 每次必查），但取消小组件 27 分钟主动续期：
//    实测 tid 服务端有效期远超 30 分钟（11h+ 仍有效），小组件改为「直查 + 鉴权失效时懒续期」，省掉一半跨海往返。
// 2. 两阶段预算隔离：阶段一优先完成在线状态查询（10.5s 宽裕超时 + 瞬断快重试 + 低内存仅保留订阅好友 4 字段）并立即落盘；
//    阶段二战绩查询在独立子预算内尽力而为，超时自动 Abort 底层连接且绝不丢弃阶段一的新鲜在线状态。
// 3. 零 JSON 解析提取对局时长（get_battle_detail_h5 改用文本正则提取 duration_ts），避免 10 人详情大包撑爆 30MB 内存。
// 4. 静态元数据与离线战绩长缓存（订阅名单 6h、好友资料 72h、隐私好友 12h、持续离线好友 2h、上线→下线立即查战绩）。
import {
  DEFAULT_UA,
  NoCredentialsError,
  emptyCreds,
  loadCreds,
  loadSettings,
  readDurationCache,
  readLastSeenOnlineCache,
  readMatchCache,
  readProfileCache,
  readSubsCache,
  saveCachedSnapshot,
  saveCreds,
  saveKnownFriends,
  writeDurationCache,
  writeLastSeenOnlineCache,
  writeMatchCache,
  writeProfileCache,
  writeSubsCache,
  type GameZone,
  type Settings
} from './settings'

export const LOON_BRIDGE_URL = 'https://mlol.qt.qq.com/__loon_creds__'
export const MLOL_BASE_URL = 'https://mlol.qt.qq.com'
const AUTH_ERROR_CODES = new Set([1001, 1002, 1003, 1004, 1005, 401, 403, -1001])

const PROFILE_TTL_SEC = 24 * 3600
const SUBS_WIDGET_TTL_SEC = 6 * 3600
const MATCH_PRIVACY_TTL_SEC = 12 * 3600
const MATCH_OFFLINE_TTL_SEC = 2 * 3600
const MATCH_ONLINE_TTL_SEC = 15 * 60
const APP_TID_PROACTIVE_TTL_SEC = 6 * 3600

export const AREA_NAMES: Record<string, string> = {
  '1': '艾欧尼亚',
  '2': '比尔吉沃特',
  '3': '祖安',
  '4': '诺克萨斯',
  '5': '班德尔城',
  '6': '德玛西亚',
  '7': '皮尔特沃夫',
  '8': '战争学院',
  '9': '弗雷尔卓德',
  '10': '巨神峰',
  '11': '雷瑟守备',
  '12': '无畏先锋',
  '13': '裁决之地',
  '14': '黑色玫瑰',
  '15': '暗影岛',
  '16': '恕瑞玛',
  '17': '钢铁烈阳',
  '18': '水晶之痕',
  '19': '均衡教派',
  '20': '扭曲丛林',
  '21': '教育网专区',
  '22': '影流',
  '23': '守望之海',
  '24': '征服之海',
  '25': '卡拉曼达',
  '26': '巨龙之巢',
  '27': '皮城警备',
  '30': '男爵领域',
  '31': '峡谷之巅'
}

export interface MlolCreds {
  user_id: string
  openid: string
  uin: string
  appid: string
  acctype: string
  client_type: string
  account_type: string
  ct: string
  tid: string
  access_token: string
  gh_header: string
  user_agent: string
  scenes: Record<string, string>
  refresh_wt_span: number
  refresh_ct_span: number
  ct_expires: number
  ct_updated_at: number
  tid_updated_at: number
  updated_at?: number
  source?: string
}

export interface LastMatchInfo {
  hidden?: boolean
  gameType?: 'lol' | 'tft'
  gameId?: string
  modeName?: string
  resultTitle?: string
  win?: boolean
  placement?: number
  kda?: string
  score?: string
  startTimeSec?: number
  durationSec?: number
  endTimeSec?: number
}

export interface FriendStatusItem {
  id: string
  uuid: string
  roleIdentity: string
  displayName: string
  shortName: string
  gameNickName: string
  nickName: string
  tier: string
  areaId: string
  areaName: string
  location?: string
  online: number
  isOnline: boolean
  onlineTag: string
  recentTeam: string
  lastSeenOnlineSec?: number
  lastMatch?: LastMatchInfo
}

export interface FriendsSnapshot {
  friends: FriendStatusItem[]
  onlineCount: number
  totalSubscribed: number
  zone: GameZone
  updatedAt: string // HH:mm
  fetchedAt: string // ISO
  loonConnected: boolean
}

export interface LoonPullResult {
  connected: boolean
  ready: boolean
  creds: MlolCreds
  error?: string
}

interface SubscribeEntry {
  uuid: string
  scene: string
  scene_uuid: string
  role_identity: string
}

interface CachedSubsRecord {
  zone: GameZone
  cachedAt: number
  list: SubscribeEntry[]
}

interface CachedMatchEntry {
  info?: LastMatchInfo
  checkedAt: number
  wasOnline: boolean
}

interface CachedProfile {
  cacheKey: string
  uuid: string
  nickName: string
  gameNickName: string
  tier: string
  areaName: string
  location: string
  cachedAt: number
}

interface CompactOnlineState {
  online: number
  online_tag: string
  area: string
  recent_team: string
}

// 单飞锁：防止并发请求同时调用 refresh_client_ticket 导致重复轮换 ct
let refreshInFlight: Promise<MlolCreds> | null = null

function nowSec(): number {
  return Math.floor(Date.now() / 1000)
}

function formatHHMM(d: Date): string {
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function stripRiotTag(name: string): string {
  const idx = name.indexOf('#')
  return idx > 0 ? name.slice(0, idx) : name
}

function sleepMs(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export function createSafeAbortController(): AbortController | null {
  try {
    if (typeof AbortController === 'function') {
      return new AbortController()
    }
  } catch {
    // ignore
  }
  return null
}

function isAbortError(err: any, signal?: AbortSignal): boolean {
  if (signal?.aborted) return true
  const name = String(err?.name || '')
  const msg = String(err?.message || err || '')
  return name === 'AbortError' || /abort|cancel/i.test(msg)
}

async function runWithAbortTimeout<T>(
  task: (signal?: AbortSignal) => Promise<T>,
  timeoutMs: number,
  parentSignal?: AbortSignal
): Promise<T> {
  if (parentSignal?.aborted) {
    throw new Error('WIDGET_ABORTED')
  }
  const child = createSafeAbortController()
  let onParentAbort: (() => void) | null = null
  if (child && parentSignal) {
    onParentAbort = () => {
      try {
        child.abort()
      } catch {
        // ignore
      }
    }
    try {
      parentSignal.addEventListener('abort', onParentAbort, { once: true })
    } catch {
      // ignore
    }
  }

  let timer: any = null
  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      if (child) {
        try {
          child.abort()
        } catch {
          // ignore
        }
      }
      reject(new Error('PHASE_TIMEOUT'))
    }, Math.max(500, timeoutMs))
  })

  try {
    return await Promise.race([task(child?.signal ?? parentSignal), timeoutPromise])
  } finally {
    if (timer !== null) clearTimeout(timer)
    if (parentSignal && onParentAbort) {
      try {
        parentSignal.removeEventListener('abort', onParentAbort)
      } catch {
        // ignore
      }
    }
  }
}

export function isCredsReady(creds: MlolCreds, zone: GameZone = 'lol'): boolean {
  return Boolean(
    creds.user_id &&
      (creds.tid || creds.ct) &&
      (creds.scenes?.[zone] || creds.scenes?.lol)
  )
}

function mergeCreds(local: MlolCreds, incoming: Partial<MlolCreds>): MlolCreds {
  const merged: MlolCreds = {
    ...emptyCreds(),
    ...local,
    scenes: { ...(local.scenes || {}) }
  }

  const basicKeys: (keyof MlolCreds)[] = [
    'user_id',
    'openid',
    'uin',
    'appid',
    'acctype',
    'client_type',
    'account_type',
    'user_agent',
    'refresh_wt_span',
    'refresh_ct_span',
    'ct_expires'
  ]
  for (const k of basicKeys) {
    const v = incoming[k]
    if (v !== undefined && v !== null && v !== '') {
      ;(merged as any)[k] = v
    }
  }

  if (incoming.gh_header && !String(incoming.gh_header).endsWith('-0')) {
    merged.gh_header = incoming.gh_header
  }

  if (incoming.scenes && typeof incoming.scenes === 'object') {
    for (const [z, sc] of Object.entries(incoming.scenes)) {
      if (z && sc) merged.scenes[z] = sc
    }
  }

  const inCtTs = Number(incoming.ct_updated_at || 0)
  const locCtTs = Number(local.ct_updated_at || 0)
  if (incoming.ct && (!local.ct || inCtTs >= locCtTs)) {
    merged.ct = incoming.ct
    merged.ct_updated_at = inCtTs || nowSec()
  }

  const inTidTs = Number(incoming.tid_updated_at || 0)
  const locTidTs = Number(local.tid_updated_at || 0)
  if (incoming.tid && (!local.tid || inTidTs >= locTidTs)) {
    merged.tid = incoming.tid
    merged.tid_updated_at = inTidTs || nowSec()
  }

  if (incoming.access_token && (!local.access_token || inTidTs >= locTidTs)) {
    merged.access_token = incoming.access_token
  }

  if (!merged.gh_header && merged.openid) {
    merged.gh_header = `1-2-105-12110-${merged.openid.slice(0, 6)}`
  }
  merged.updated_at = nowSec()
  return merged
}

export async function pullCredsFromLoon(
  timeoutSec = 2.5,
  signal?: AbortSignal
): Promise<LoonPullResult> {
  const local = loadCreds()
  try {
    const resp = await fetch(LOON_BRIDGE_URL, {
      method: 'GET',
      headers: { Accept: 'application/json', 'X-Loon-Local': '1' },
      timeout: timeoutSec,
      ...(signal ? { signal } : {})
    })
    if (!resp.ok) {
      return {
        connected: false,
        ready: isCredsReady(local),
        creds: local,
        error: `Loon 桥接返回 HTTP ${resp.status}`
      }
    }
    const payload = (await resp.json()) as {
      ok?: boolean
      creds?: Partial<MlolCreds>
    }
    if (!payload || payload.ok !== true || !payload.creds) {
      return {
        connected: false,
        ready: isCredsReady(local),
        creds: local,
        error: '未命中 Loon 桥接插件，请确认已开启 mlol_friend.plugin 与 MITM'
      }
    }
    const merged = mergeCreds(local, payload.creds)
    saveCreds(merged)
    return {
      connected: true,
      ready: isCredsReady(merged),
      creds: merged
    }
  } catch (e: any) {
    return {
      connected: false,
      ready: isCredsReady(local),
      creds: local,
      error: String(e?.message ?? e)
    }
  }
}

function buildCookieHeader(creds: MlolCreds, includeAccessToken = true): string {
  const pairs: [string, string][] = [['openid', creds.openid]]
  if (includeAccessToken && creds.access_token) {
    pairs.push(['access_token', creds.access_token])
  }
  pairs.push(
    ['appid', creds.appid || '100543809'],
    ['acctype', creds.acctype || 'qc'],
    ['uin', creds.uin],
    ['userId', creds.user_id],
    ['tid', creds.tid],
    ['clientType', creds.client_type || '10'],
    ['accountType', creds.account_type || '5']
  )
  return pairs
    .filter(([, v]) => Boolean(v))
    .map(([k, v]) => `${k}=${v}`)
    .join('; ')
}

function buildAuthHeaders(
  creds: MlolCreds,
  includeAccessToken = true,
  contentType = 'application/json'
): Record<string, string> {
  return {
    'Content-Type': contentType,
    Accept: '*/*',
    'User-Agent': creds.user_agent || DEFAULT_UA,
    'gh-header':
      creds.gh_header || `1-2-105-12110-${(creds.openid || '').slice(0, 6)}`,
    Cookie: buildCookieHeader(creds, includeAccessToken)
  }
}

async function postJson(
  path: string,
  headers: Record<string, string>,
  body: Record<string, any>,
  timeoutSec: number,
  signal?: AbortSignal
): Promise<any> {
  const resp = await fetch(`${MLOL_BASE_URL}${path}`, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    timeout: Math.max(1, timeoutSec),
    ...(signal ? { signal } : {})
  })
  if (!resp.ok) throw new Error(`${path} HTTP ${resp.status}`)
  return await resp.json()
}

async function doRefreshSession(
  baseCreds: MlolCreds | undefined,
  options: { forceThirdToken: boolean; timeoutSec: number; signal?: AbortSignal }
): Promise<MlolCreds> {
  const creds = baseCreds
    ? { ...baseCreds, scenes: { ...baseCreds.scenes } }
    : loadCreds()
  if (!creds.ct || !creds.user_id) {
    throw new NoCredentialsError('缺少 ct 或 user_id，请打开一次掌盟好友页')
  }

  // 注：该响应流经 Loon 时会被 Loon http-response 规则自动捕获并同步，无需额外回写阻塞
  const r1 = await postJson(
    '/go/auth/refresh_client_ticket?',
    {
      'Content-Type': 'application/json',
      Accept: '*/*',
      'User-Agent': creds.user_agent || DEFAULT_UA,
      'gh-header': '1-2-105-12110-0'
    },
    {
      ct: creds.ct,
      config_params: { lang_type: 0 },
      user_id: creds.user_id,
      local_is_new_user: 0
    },
    options.timeoutSec,
    options.signal
  )

  if (r1?.result !== 0 || !r1?.data?.ct_info) {
    throw new Error(`刷新票据失败: ${r1?.err_msg || r1?.msg || 'unknown'}`)
  }
  const ctInfo = r1.data.ct_info
  if (ctInfo.result && ctInfo.result !== 0) {
    throw new Error(`票据已失效 (${ctInfo.result})，请重新打开掌盟`)
  }

  const ts = nowSec()
  if (ctInfo.ct) {
    creds.ct = ctInfo.ct
    creds.ct_updated_at = ts
  }
  if (ctInfo.wt) {
    creds.tid = ctInfo.wt
    creds.tid_updated_at = ts
  }
  if (ctInfo.user_id) creds.user_id = ctInfo.user_id
  if (ctInfo.uin) creds.uin = `o${ctInfo.uin}`
  if (ctInfo.refresh_wt_span) creds.refresh_wt_span = Number(ctInfo.refresh_wt_span)
  if (ctInfo.refresh_ct_span) creds.refresh_ct_span = Number(ctInfo.refresh_ct_span)
  if (ctInfo.expires) creds.ct_expires = Number(ctInfo.expires)

  const bind = Array.isArray(r1.data.bind_info) ? r1.data.bind_info[0] : null
  if (bind?.openid) {
    creds.openid = bind.openid
    if (!creds.gh_header) creds.gh_header = `1-2-105-12110-${bind.openid.slice(0, 6)}`
  }

  // 先立刻把新 ct/tid 同步落盘（Keychain + Storage），即使后续中断也绝不丢票
  creds.updated_at = ts
  saveCreds(creds)

  // QQ access_token 有效期很长；仅在缺失或明确要求强制刷新时才额外发一次 refresh_third_token
  if (options.forceThirdToken || !creds.access_token) {
    try {
      const r2 = await postJson(
        '/go/auth/refresh_third_token?',
        buildAuthHeaders(creds, false),
        {
          uuid: creds.user_id,
          source_game_zone: 'lol',
          game_zone: 'lol',
          type: creds.acctype || 'qc',
          openid: creds.openid
        },
        options.timeoutSec,
        options.signal
      )
      if (r2?.result === 0 && r2?.data?.access_token) {
        creds.access_token = r2.data.access_token
        creds.updated_at = nowSec()
        saveCreds(creds)
      }
    } catch {
      // access_token 刷新失败时不阻断已拿到的新 tid
    }
  }

  return creds
}

/**
 * 线程安全（单飞）票据刷新，并发调用会复用同一个在途请求
 */
export async function refreshSession(
  baseCreds?: MlolCreds,
  options?: { forceThirdToken?: boolean; timeoutSec?: number; signal?: AbortSignal }
): Promise<MlolCreds> {
  if (refreshInFlight) return await refreshInFlight
  const task = doRefreshSession(baseCreds, {
    forceThirdToken: options?.forceThirdToken ?? false,
    timeoutSec: options?.timeoutSec ?? 8,
    signal: options?.signal
  }).finally(() => {
    refreshInFlight = null
  })
  refreshInFlight = task
  return await task
}

async function ensureValidSession(
  credsRef: { current: MlolCreds },
  allowRefresh: boolean,
  isWidget: boolean,
  timeoutSec: number,
  signal?: AbortSignal
): Promise<void> {
  if (!allowRefresh || !credsRef.current.ct) return

  // 实测 tid 服务端有效期可达 11 小时以上：
  // - 小组件模式：只要本地已有 tid 就绝不主动续期，直奔 get_friend_online_state，真正遇 1001 再懒续期！
  // - App 前台模式：tid 缺失或超过 6 小时才主动续期。
  const hasTid = Boolean(credsRef.current.tid)
  if (isWidget && hasTid) return

  const tidAge = nowSec() - Number(credsRef.current.tid_updated_at || 0)
  if (!hasTid || tidAge >= APP_TID_PROACTIVE_TTL_SEC) {
    credsRef.current = await refreshSession(credsRef.current, {
      forceThirdToken: !credsRef.current.access_token,
      timeoutSec,
      signal
    })
  }
}

async function postAuthed(
  path: string,
  body: Record<string, any>,
  credsRef: { current: MlolCreds },
  allowRefresh: boolean,
  options?: {
    includeAccessToken?: boolean
    allowNonZeroResult?: boolean
    timeoutSec?: number
    tryLoonOnAuthFail?: boolean
    isWidget?: boolean
    retryTransientOnce?: boolean
    signal?: AbortSignal
  }
): Promise<any> {
  const timeoutSec = options?.timeoutSec ?? 10
  const isWidget = options?.isWidget === true
  const signal = options?.signal
  let transientRetried = false

  for (let attempt = 0; attempt < 2; attempt++) {
    const reqStartMs = Date.now()
    let res: any
    try {
      res = await postJson(
        path,
        buildAuthHeaders(credsRef.current, options?.includeAccessToken ?? true),
        body,
        timeoutSec,
        signal
      )
    } catch (err: any) {
      const elapsed = Date.now() - reqStartMs
      // 切网 / Loon 隧道刚唤醒导致的瞬断（<2.5s 内快速失败）：短暂等 300ms 后重试一次
      if (
        options?.retryTransientOnce &&
        !transientRetried &&
        elapsed < 2500 &&
        !isAbortError(err, signal)
      ) {
        transientRetried = true
        await sleepMs(300)
        attempt -= 1
        continue
      }
      throw err
    }

    if (res?.result === 0) return res

    const code = Number(res?.result)
    const msg = String(res?.err_msg || res?.msg || '')
    const isAuthErr = AUTH_ERROR_CODES.has(code) || /ticket|token|login|登录|鉴权/i.test(msg)

    if (attempt === 0 && isAuthErr) {
      const prevTid = credsRef.current.tid
      let gotNewTidFromLoon = false

      // 本地 Loon 桥接正常 <30ms 返回；设 0.6s 快超时避免阻塞跨海续期
      if (options?.tryLoonOnAuthFail) {
        const pull = await pullCredsFromLoon(0.6, signal)
        if (pull.connected) {
          credsRef.current = pull.creds
          if (pull.creds.tid && pull.creds.tid !== prevTid) {
            gotNewTidFromLoon = true
          }
        }
      }

      if (gotNewTidFromLoon) {
        continue
      }

      if (allowRefresh && credsRef.current.ct) {
        // 小组件懒续期默认只换 ct->tid（1 个请求），除非缺少 access_token
        credsRef.current = await refreshSession(credsRef.current, {
          forceThirdToken: !isWidget || !credsRef.current.access_token,
          timeoutSec: isWidget ? Math.min(6, timeoutSec) : timeoutSec,
          signal
        })
        continue
      }
    }

    if (options?.allowNonZeroResult && !isAuthErr) {
      return res
    }
    throw new Error(`${path} 错误 (${res?.result}): ${msg || '未知错误'}`)
  }
  throw new Error(`${path} 重试失败`)
}

async function ensureScene(
  zone: GameZone,
  credsRef: { current: MlolCreds },
  allowRefresh: boolean,
  isWidget: boolean,
  timeoutSec: number,
  signal?: AbortSignal
): Promise<string> {
  const existing = credsRef.current.scenes?.[zone]
  if (existing) return existing

  const res = await postAuthed(
    '/go/account/getallgameroles?',
    {
      uinType: '2',
      uin: credsRef.current.openid,
      clientType: credsRef.current.client_type || '10',
      source_game_zone: 'lol',
      game_zone: 'lol'
    },
    credsRef,
    allowRefresh,
    {
      includeAccessToken: false,
      timeoutSec,
      tryLoonOnAuthFail: true,
      isWidget,
      signal
    }
  )
  for (const r of res?.data?.mainRoleList || []) {
    if (r?.gameId && r?.scene) credsRef.current.scenes[r.gameId] = r.scene
  }
  saveCreds(credsRef.current)
  const found = credsRef.current.scenes?.[zone] || credsRef.current.scenes?.lol
  if (!found) {
    throw new NoCredentialsError('未找到角色 scene，请打开掌盟好友页')
  }
  return found
}

/**
 * 低内存提取：从 148KB 全量好友状态列表中仅拷贝已订阅好友的 4 个字段，
 * 函数返回后 343 条原始对象立即失去引用，降低 iOS WidgetKit 30MB 内存峰值。
 */
function extractSubscribedOnlineStates(
  rawStates: any[],
  subs: SubscribeEntry[]
): Record<string, CompactOnlineState> {
  const result: Record<string, CompactOnlineState> = {}
  if (!Array.isArray(rawStates) || rawStates.length === 0 || subs.length === 0) {
    return result
  }

  const roleToSubId = new Map<string, string>()
  const uuidToSubId = new Map<string, string>()
  for (const sub of subs) {
    const id = sub.role_identity || sub.uuid
    if (sub.role_identity) roleToSubId.set(sub.role_identity, id)
    if (sub.scene_uuid) uuidToSubId.set(sub.scene_uuid, id)
    if (sub.uuid && !uuidToSubId.has(sub.uuid)) uuidToSubId.set(sub.uuid, id)
  }

  const exactMatched = new Set<string>()

  for (let i = 0; i < rawStates.length; i++) {
    const st = rawStates[i]
    if (!st) continue
    const role = st.role_identity ? String(st.role_identity) : ''
    const uuid = st.uuid ? String(st.uuid) : ''
    const byRoleId = role ? roleToSubId.get(role) : undefined
    const subId = byRoleId || (uuid ? uuidToSubId.get(uuid) : undefined)
    if (!subId) continue
    // 已精确命中 role_identity 时，不允许同 uuid 的其他大区小号覆盖
    if (!byRoleId && exactMatched.has(subId)) continue

    const online = Number(st.online || 0)
    result[subId] = {
      online,
      online_tag: String(st.online_tag || (online !== 0 ? '游戏在线' : '游戏离线')),
      area: String(st.area || ''),
      recent_team: String(st.recent_team || '')
    }
    if (byRoleId) {
      exactMatched.add(subId)
      if (exactMatched.size >= subs.length) break
    }
  }

  return result
}

async function fetchSubscribedOnlineStatesOnly(
  scene: string,
  zone: GameZone,
  subs: SubscribeEntry[],
  credsRef: { current: MlolCreds },
  allowRefresh: boolean,
  isWidget: boolean,
  timeoutSec: number,
  signal?: AbortSignal
): Promise<Record<string, CompactOnlineState>> {
  const stateRes = await postAuthed(
    '/go/relation/get_friend_online_state?plat=ios&version=10000',
    { scene, game_zone: zone, source_game_zone: 'lol' },
    credsRef,
    allowRefresh,
    {
      timeoutSec,
      tryLoonOnAuthFail: true,
      isWidget,
      retryTransientOnce: true,
      signal
    }
  )
  const rawList: any[] = Array.isArray(stateRes?.data) ? stateRes.data : []
  return extractSubscribedOnlineStates(rawList, subs)
}

async function resolveSubscribedProfiles(
  subs: SubscribeEntry[],
  zone: GameZone,
  credsRef: { current: MlolCreds },
  allowRefresh: boolean,
  isWidget: boolean,
  timeoutSec: number,
  signal?: AbortSignal
): Promise<Record<string, CachedProfile>> {
  const cache = readProfileCache<CachedProfile>()
  const now = nowSec()

  const targets = subs.map(s => ({
    cacheKey: s.role_identity ? `role:${s.role_identity}` : `uuid:${s.uuid}`,
    uuid: s.uuid,
    scene: s.scene
  }))

  const missing = targets.filter(t => {
    const hit = cache[t.cacheKey]
    return (
      !hit ||
      hit.location === undefined ||
      now - Number(hit.cachedAt || 0) > PROFILE_TTL_SEC
    )
  })

  if (missing.length > 0) {
    for (let i = 0; i < missing.length; i += 20) {
      const slice = missing.slice(i, i + 20)
      const res = await postAuthed(
        '/go/user_profile/query/user?plat=ios&version=10000',
        {
          game_zone: zone,
          source_game_zone: 'lol',
          opUuid: credsRef.current.user_id,
          clientType: Number(credsRef.current.client_type || 10),
          isNeedMainInfo: 1,
          isNeedGameInfo: 1,
          isNeedRemark: 1,
          isNeedDress: 0,
          isNeedAiHuman: 0,
          isNeedMedal: 0,
          isNeedCommunityInfo: 1,
          uuidSceneList: slice.map(t =>
            t.scene ? { uuid: t.uuid, scene: t.scene } : { uuid: t.uuid }
          )
        },
        credsRef,
        allowRefresh,
        { timeoutSec, isWidget, signal }
      )
      const rows: any[] = Array.isArray(res?.data) ? res.data : []
      for (let idx = 0; idx < rows.length; idx++) {
        const u = rows[idx]
        if (!u?.uuid) continue
        const matched = slice.find(t => t.uuid === u.uuid) || slice[idx]
        const key = matched ? matched.cacheKey : String(u.uuid)
        const firstGame = Array.isArray(u.gameInfoList) ? u.gameInfoList[0] : null
        cache[key] = {
          cacheKey: key,
          uuid: String(u.uuid),
          nickName: String(u.nickName || ''),
          gameNickName: String(u.gameNickName || ''),
          tier: String(u.tier || ''),
          areaName: String(firstGame?.areaName || ''),
          location: String(u.latestLocation || '').trim(),
          cachedAt: now
        }
      }
    }
    writeProfileCache(cache)
  }

  return cache
}

/**
 * 获取精确对局时长（永久缓存）：
 * 直接从响应文本正则提取 duration_ts，避免解析数十 KB 的 10 人对局详情大 JSON 造成内存尖峰。
 */
async function fetchMatchDurationSec(
  gameId: string,
  areaId: string,
  uuid: string,
  startTimeSec: number,
  creds: MlolCreds,
  durationCache: Record<string, number>,
  timeoutSec: number,
  signal?: AbortSignal
): Promise<number | undefined> {
  if (!gameId) return undefined
  if (typeof durationCache[gameId] === 'number' && durationCache[gameId] > 0) {
    return durationCache[gameId]
  }
  try {
    const body = [
      `uuid=${encodeURIComponent(uuid)}`,
      `area_id=${encodeURIComponent(areaId || '1')}`,
      `game_id=${encodeURIComponent(gameId)}`,
      `start_time=${encodeURIComponent(String(startTimeSec * 1000))}`
    ].join('&')
    const resp = await fetch(`${MLOL_BASE_URL}/go/battle_info/get_battle_detail_h5`, {
      method: 'POST',
      headers: buildAuthHeaders(creds, true, 'application/x-www-form-urlencoded'),
      body,
      timeout: Math.max(1, timeoutSec),
      ...(signal ? { signal } : {})
    })
    if (!resp.ok) return undefined
    const text = await resp.text()
    const match = text.match(/"duration_ts"\s*:\s*"?(\d+)"?/)
    const dur = match ? Number(match[1]) : 0
    if (dur > 0) {
      durationCache[gameId] = dur
      return dur
    }
  } catch {
    // 拿不到时长时优雅降级使用开始时间，后续有预算时自动补齐
  }
  return undefined
}

function formatTftModeName(rawName: string): string {
  const name = String(rawName || '').trim()
  if (!name) return '云顶之弈'
  if (name === '排位赛') return '云顶排位'
  if (name === '匹配赛') return '云顶匹配'
  if (name === '狂暴赛' || name === '狂暴模式') return '云顶狂暴'
  if (name === '双人排位' || name === '双人作战') return '云顶双人'
  if (name.includes('云顶')) return name
  const seasonMatch = name.match(/^第\d+赛季(.+)$/)
  if (seasonMatch && seasonMatch[1]) return `云顶·${seasonMatch[1]}`
  return `云顶·${name}`
}

async function fetchLatestLolMatch(
  sub: SubscribeEntry,
  areaId: string,
  credsRef: { current: MlolCreds },
  allowRefresh: boolean,
  isWidget: boolean,
  durationCache: Record<string, number>,
  timeoutSec: number,
  getRemainingMs: () => number,
  signal?: AbortSignal
): Promise<{ ok: boolean; info?: LastMatchInfo }> {
  if (!sub.scene) return { ok: true }
  try {
    const res = await postAuthed(
      '/go/battle_info/get_battle_list?plat=ios&version=10000',
      {
        self_uuid: credsRef.current.user_id,
        target_scene: sub.scene,
        game_zone: 'lol',
        source_game_zone: 'lol',
        offset: 0,
        count: 1,
        filter_type: 0
      },
      credsRef,
      allowRefresh,
      { allowNonZeroResult: true, timeoutSec, isWidget, signal }
    )

    if (
      res?.result === 100 ||
      res?.code === 100 ||
      res?.data?.is_hide_battle === 1 ||
      res?.data?.result === 100
    ) {
      return { ok: true, info: { hidden: true, gameType: 'lol' } }
    }

    const list = res?.data?.player_battle_brief_list
    if (!Array.isArray(list) || list.length === 0) return { ok: true }
    const b = list[0]
    const rawStart = Number(b.game_start_time || 0)
    const startTimeSec = rawStart > 1e12 ? Math.floor(rawStart / 1000) : rawStart
    const gameId = b.game_id ? String(b.game_id) : ''

    let durationSec: number | undefined
    if (gameId && startTimeSec > 0) {
      if (typeof durationCache[gameId] === 'number' && durationCache[gameId] > 0) {
        durationSec = durationCache[gameId]
      } else if (!isWidget || getRemainingMs() >= 2400) {
        const durTimeout = isWidget
          ? Math.max(1.5, Math.min(2.5, (getRemainingMs() - 600) / 1000))
          : Math.min(5, timeoutSec)
        durationSec = await fetchMatchDurationSec(
          gameId,
          areaId || '1',
          sub.uuid,
          startTimeSec,
          credsRef.current,
          durationCache,
          durTimeout,
          signal
        )
      }
    }

    const endTimeSec =
      startTimeSec > 0 ? startTimeSec + (durationSec ?? 0) : undefined

    return {
      ok: true,
      info: {
        hidden: false,
        gameType: 'lol',
        gameId,
        modeName: String(b.game_mode_name || b.content || ''),
        resultTitle: String(b.game_result_title || ''),
        win: Number(b.game_result) === 1,
        kda: String(b.kda || ''),
        score: String(b.score || ''),
        startTimeSec: startTimeSec || undefined,
        durationSec,
        endTimeSec
      }
    }
  } catch {
    return { ok: false }
  }
}

/**
 * 查询端游云顶之弈最近一场对局（直接复用订阅好友的 scene，且服务端已自带精确 end_time 无需再查详情）。
 * 仅拷贝 exploit_list[0] 的 4 个字段后立即返回，让 70KB 响应尽快被 GC 回收。
 */
async function fetchLatestTftMatch(
  sub: SubscribeEntry,
  credsRef: { current: MlolCreds },
  allowRefresh: boolean,
  isWidget: boolean,
  timeoutSec: number,
  signal?: AbortSignal
): Promise<{ ok: boolean; info?: LastMatchInfo }> {
  if (!sub.scene) return { ok: true }
  try {
    const res = await postAuthed(
      '/go/exploit/get_battle_list?plat=ios&version=10000',
      {
        source_game_zone: 'tft',
        game_zone: 'tft',
        filter: 'all',
        scene: sub.scene
      },
      credsRef,
      allowRefresh,
      { allowNonZeroResult: true, timeoutSec, isWidget, signal }
    )

    if (
      res?.result === 100 ||
      res?.code === 100 ||
      res?.data?.is_hide_battle === 1 ||
      res?.data?.result === 100
    ) {
      return { ok: true, info: { hidden: true, gameType: 'tft' } }
    }

    const list = res?.data?.exploit_list
    if (!Array.isArray(list) || list.length === 0) return { ok: true }
    const b = list[0]
    const rawEnd = Number(b?.end_time || 0)
    const endTimeSec = rawEnd > 1e12 ? Math.floor(rawEnd / 1000) : rawEnd
    if (!endTimeSec) return { ok: true }

    const rawPlacement = Number(b?.specific_user_exploit?.ranking || 0)
    const placement = rawPlacement >= 1 && rawPlacement <= 8 ? rawPlacement : undefined
    const gameId = b?.exploit_id ? `tft_${b.exploit_id}` : ''

    return {
      ok: true,
      info: {
        hidden: false,
        gameType: 'tft',
        gameId,
        modeName: formatTftModeName(String(b?.game_match_type_name || '')),
        resultTitle: placement ? `第${placement}名` : '',
        win: placement ? placement <= 4 : undefined,
        placement,
        endTimeSec
      }
    }
  } catch {
    return { ok: false }
  }
}

function pickNewerMatch(
  a?: LastMatchInfo,
  b?: LastMatchInfo
): LastMatchInfo | undefined {
  const aValid = Boolean(a && !a.hidden && a.endTimeSec)
  const bValid = Boolean(b && !b.hidden && b.endTimeSec)
  if (aValid && bValid) {
    return (b!.endTimeSec || 0) > (a!.endTimeSec || 0) ? b : a
  }
  if (aValid) return a
  if (bValid) return b
  if (a?.hidden || b?.hidden) return { hidden: true }
  return undefined
}

async function fetchLastMatchForFriend(
  sub: SubscribeEntry,
  areaId: string,
  zone: GameZone,
  credsRef: { current: MlolCreds },
  allowRefresh: boolean,
  isWidget: boolean,
  durationCache: Record<string, number>,
  timeoutSec: number,
  getRemainingMs: () => number,
  prevInfo?: LastMatchInfo,
  signal?: AbortSignal
): Promise<LastMatchInfo | undefined> {
  if (!sub.scene) return undefined

  // 云顶分区仅查云顶对局
  if (zone === 'tft') {
    const tftRes = await fetchLatestTftMatch(
      sub,
      credsRef,
      allowRefresh,
      isWidget,
      timeoutSec,
      signal
    )
    return tftRes.ok ? tftRes.info : undefined
  }

  // LOL 分区（PC 客户端共用 LOL 与云顶之弈）：并行拉取两者最近对局，自动展示结束时间更新的那一局
  const [lolRes, tftRes] = await Promise.all([
    fetchLatestLolMatch(
      sub,
      areaId,
      credsRef,
      allowRefresh,
      isWidget,
      durationCache,
      timeoutSec,
      getRemainingMs,
      signal
    ),
    fetchLatestTftMatch(
      sub,
      credsRef,
      allowRefresh,
      isWidget,
      timeoutSec,
      signal
    )
  ])

  if (!lolRes.ok && !tftRes.ok) return undefined

  const merged = pickNewerMatch(lolRes.info, tftRes.info)
  // 若仅其中一侧超时失败，且缓存里保留了另一侧更新的对局，则不覆盖回旧对局
  if ((!lolRes.ok || !tftRes.ok) && prevInfo && !prevInfo.hidden && prevInfo.endTimeSec) {
    return pickNewerMatch(merged, prevInfo)
  }
  return merged
}

function buildFriendsSnapshot(
  subs: SubscribeEntry[],
  statesBySubId: Record<string, CompactOnlineState>,
  profiles: Record<string, CachedProfile>,
  matchCache: Record<string, CachedMatchEntry>,
  lastSeenCache: Record<string, number>,
  zone: GameZone,
  loonConnected: boolean
): FriendsSnapshot {
  const friends: FriendStatusItem[] = subs.map(sub => {
    const id = sub.role_identity || sub.uuid
    const cacheKey = sub.role_identity ? `role:${sub.role_identity}` : `uuid:${sub.uuid}`
    const st = statesBySubId[id] || null

    const online = Number(st?.online || 0)
    const isOnline = online !== 0
    const lastSeenOnlineSec =
      typeof lastSeenCache[id] === 'number' && lastSeenCache[id] > 0
        ? lastSeenCache[id]
        : undefined

    const p = profiles[cacheKey]
    const gName = p?.gameNickName || ''
    const nName = p?.nickName && p.nickName !== '掌盟用户' ? p.nickName : ''
    const displayName = gName || nName || sub.uuid.slice(0, 8)
    const areaId = String(st?.area || '')

    return {
      id,
      uuid: sub.uuid,
      roleIdentity: sub.role_identity,
      displayName,
      shortName: stripRiotTag(displayName),
      gameNickName: gName,
      nickName: nName,
      tier: p?.tier || '',
      areaId,
      areaName: AREA_NAMES[areaId] || p?.areaName || (areaId ? `大区${areaId}` : ''),
      location: p?.location || '',
      online,
      isOnline,
      onlineTag: String(st?.online_tag || (isOnline ? '游戏在线' : '游戏离线')),
      recentTeam: String(st?.recent_team || ''),
      lastSeenOnlineSec,
      lastMatch: matchCache[id]?.info
    }
  })

  friends.sort((a, b) => {
    if (a.isOnline !== b.isOnline) return a.isOnline ? -1 : 1
    const aRecent = Math.max(a.lastMatch?.endTimeSec ?? 0, a.lastSeenOnlineSec ?? 0)
    const bRecent = Math.max(b.lastMatch?.endTimeSec ?? 0, b.lastSeenOnlineSec ?? 0)
    if (aRecent !== bRecent) return bRecent - aRecent
    return Number(Boolean(b.recentTeam)) - Number(Boolean(a.recentTeam))
  })

  const nowDate = new Date()
  return {
    friends,
    onlineCount: friends.filter(f => f.isOnline).length,
    totalSubscribed: friends.length,
    zone,
    updatedAt: formatHHMM(nowDate),
    fetchedAt: nowDate.toISOString(),
    loonConnected
  }
}

/**
 * 主动拉取订阅好友实时状态：
 * - 无论 App 还是小组件，每次都会实时查询 get_friend_online_state（严格满足 15 分钟在线状态硬要求）。
 * - isWidget=true 时启用两阶段预算隔离：
 *   阶段一（在线状态，最高 10.5s）：零主动续期直查 + 低内存提取 + 立即落盘，确保新加坡高延迟下依然稳拿实时在线态；
 *   阶段二（上次对局，独立子预算）：仅查需要更新的好友，超时自动中止且绝不丢弃阶段一的新鲜在线状态。
 */
export async function loadFriendsSnapshot(options?: {
  settings?: Settings
  zoneOverride?: GameZone
  forceRefreshSession?: boolean
  isWidget?: boolean
  signal?: AbortSignal
}): Promise<FriendsSnapshot> {
  const startMs = Date.now()
  const isWidget = options?.isWidget === true
  const signal = options?.signal
  const budgetMs = isWidget ? 13500 : 28000
  const stateTimeout = isWidget ? 10.5 : 12
  const metaTimeout = isWidget ? 6 : 10
  const getRemainingMs = () => budgetMs - (Date.now() - startMs)

  const settings = options?.settings ?? loadSettings()
  const zone: GameZone = options?.zoneOverride ?? settings.zone

  // 1. 凭据获取：小组件优先直读本地 Keychain/Storage（0ms）；仅缺失时才快超时查 Loon 桥接
  let loonConnected = false
  let creds = loadCreds()
  if (!isWidget || !isCredsReady(creds, zone)) {
    const pull = await pullCredsFromLoon(isWidget ? 0.8 : 2.5, signal)
    loonConnected = pull.connected
    creds = pull.creds
  }

  const credsRef = { current: creds }

  if (!credsRef.current.user_id || (!credsRef.current.tid && !credsRef.current.ct)) {
    throw new NoCredentialsError(
      loonConnected
        ? 'Loon 尚未抓到掌盟凭据，请打开掌盟「好友 → 订阅」下拉刷新一次'
        : '未连接到 Loon 凭据桥接，请确认已在 Loon 开启 mlol_friend.plugin 与 MITM'
    )
  }

  // 2. 会话校验：小组件有 tid 时零等待直通；App 前台或缺失 tid 时才主动换票
  if (options?.forceRefreshSession) {
    credsRef.current = await refreshSession(credsRef.current, {
      forceThirdToken: true,
      timeoutSec: metaTimeout,
      signal
    })
  } else {
    await ensureValidSession(
      credsRef,
      settings.autoRefreshCt,
      isWidget,
      metaTimeout,
      signal
    )
  }

  const scene = await ensureScene(
    zone,
    credsRef,
    settings.autoRefreshCt,
    isWidget,
    metaTimeout,
    signal
  )

  // 3. 阶段一（硬需求）：实时查询订阅好友在线状态（95% 小组件唤醒仅发 1 个请求）
  const now = nowSec()
  const cachedSubs = readSubsCache<CachedSubsRecord>()
  const hasAnyCachedSubs = Boolean(
    cachedSubs &&
      cachedSubs.zone === zone &&
      Array.isArray(cachedSubs.list) &&
      cachedSubs.list.length > 0
  )
  const canUseCachedSubs =
    isWidget &&
    hasAnyCachedSubs &&
    now - Number(cachedSubs!.cachedAt || 0) < SUBS_WIDGET_TTL_SEC

  let subs: SubscribeEntry[]
  let statesBySubId: Record<string, CompactOnlineState>

  if (canUseCachedSubs) {
    subs = cachedSubs!.list
    statesBySubId = await fetchSubscribedOnlineStatesOnly(
      scene,
      zone,
      subs,
      credsRef,
      settings.autoRefreshCt,
      isWidget,
      stateTimeout,
      signal
    )
  } else {
    const [stateSettled, subSettled] = await Promise.allSettled([
      postAuthed(
        '/go/relation/get_friend_online_state?plat=ios&version=10000',
        { scene, game_zone: zone, source_game_zone: 'lol' },
        credsRef,
        settings.autoRefreshCt,
        {
          timeoutSec: stateTimeout,
          tryLoonOnAuthFail: true,
          isWidget,
          retryTransientOnce: true,
          signal
        }
      ),
      postAuthed(
        '/go/relation/subscribe/list?plat=ios&version=10000',
        { scene, source_game_zone: 'lol', game_zone: zone },
        credsRef,
        settings.autoRefreshCt,
        { timeoutSec: isWidget ? 8 : metaTimeout, isWidget, signal }
      )
    ])

    if (stateSettled.status === 'rejected') {
      throw stateSettled.reason
    }

    if (subSettled.status === 'fulfilled') {
      const rawSubs: any[] = Array.isArray(subSettled.value?.data?.subscribe_list)
        ? subSettled.value.data.subscribe_list
        : []
      subs = rawSubs
        .filter(item => item && (item.uuid || item.scene_uuid))
        .map(item => ({
          uuid: String(item.uuid || item.scene_uuid || ''),
          scene: String(item.scene || ''),
          scene_uuid: String(item.scene_uuid || item.uuid || ''),
          role_identity: String(item.role_identity || '')
        }))
      writeSubsCache<CachedSubsRecord>({ zone, cachedAt: now, list: subs })
    } else if (hasAnyCachedSubs) {
      // subscribe/list 偶发超慢时自动降级复用旧订阅名单，绝不拖垮已拿到的实时在线态
      subs = cachedSubs!.list
    } else {
      throw subSettled.reason
    }

    const rawStates: any[] = Array.isArray(stateSettled.value?.data)
      ? stateSettled.value.data
      : []
    statesBySubId = extractSubscribedOnlineStates(rawStates, subs)
  }

  // 4. 解析好友资料（72h 缓存，平时 0 请求）
  let profiles = readProfileCache<CachedProfile>()
  if (subs.length > 0) {
    try {
      profiles = await resolveSubscribedProfiles(
        subs,
        zone,
        credsRef,
        settings.autoRefreshCt,
        isWidget,
        isWidget ? Math.max(3, Math.min(5, Math.floor(getRemainingMs() / 1000))) : metaTimeout,
        signal
      )
    } catch {
      // 资料请求偶发超时时继续使用已有缓存资料
    }
  }

  // 在修改 wasOnline 之前先记录上一次在线标记，供阶段二判断是否「刚下线」
  const matchCache = readMatchCache<CachedMatchEntry>()
  const prevWasOnlineById: Record<string, boolean> = {}
  for (const sub of subs) {
    const id = sub.role_identity || sub.uuid
    prevWasOnlineById[id] = Boolean(matchCache[id]?.wasOnline)
  }

  // 立即更新本地最后在线时间与阶段一快照并落盘 —— 即使后续战绩超时，15 分钟实时在线态也已安全保存！
  const lastSeenCache = readLastSeenOnlineCache()
  let lastSeenChanged = false
  let matchCacheChanged = false
  const checkNowSec = nowSec()

  for (const sub of subs) {
    const id = sub.role_identity || sub.uuid
    const isOnline = Number(statesBySubId[id]?.online || 0) !== 0
    if (isOnline) {
      lastSeenCache[id] = checkNowSec
      lastSeenChanged = true
    }
    if (!matchCache[id]) {
      matchCache[id] = { checkedAt: 0, wasOnline: isOnline }
      matchCacheChanged = true
    } else if (matchCache[id].wasOnline !== isOnline) {
      matchCache[id].wasOnline = isOnline
      matchCacheChanged = true
    }
  }

  if (lastSeenChanged) writeLastSeenOnlineCache(lastSeenCache)
  if (matchCacheChanged) writeMatchCache(matchCache)

  const phase1Snapshot = buildFriendsSnapshot(
    subs,
    statesBySubId,
    profiles,
    matchCache,
    lastSeenCache,
    zone,
    loonConnected
  )
  saveKnownFriends(phase1Snapshot.friends.map(f => ({ id: f.id, name: f.shortName })))
  saveCachedSnapshot(phase1Snapshot)

  // 5. 阶段二（尽力而为）：智能按需查战绩 / 补齐精确对局时长，严格隔离在独立子预算内
  if (settings.showLastMatch && subs.length > 0 && !signal?.aborted) {
    const remainingMs = getRemainingMs()
    const canRunPhase2 = !isWidget || remainingMs >= 3200

    if (canRunPhase2) {
      const durationCache = readDurationCache()
      const prevDurCount = Object.keys(durationCache).length
      const checkNow = nowSec()
      let phase2Updated = false

      const listTargets: SubscribeEntry[] = []
      const durationBackfillTargets: Array<{
        sub: SubscribeEntry
        id: string
        areaId: string
        info: LastMatchInfo
      }> = []

      for (const sub of subs.slice(0, 10)) {
        const id = sub.role_identity || sub.uuid
        const isOnline = Number(statesBySubId[id]?.online || 0) !== 0
        const wasOnline = prevWasOnlineById[id] === true
        const prev = matchCache[id]
        const hasChecked = Boolean(prev && prev.checkedAt > 0)

        let needList = false
        if (!hasChecked) {
          needList = true
        } else if (!isWidget && !prev.info?.hidden) {
          needList = true
        } else if (wasOnline && !isOnline && !prev.info?.hidden) {
          // 刚打完下线 -> 第一时间拉最新对局结束时间
          needList = true
        } else {
          const age = checkNow - Number(prev.checkedAt || 0)
          if (prev.info?.hidden) {
            needList = age >= MATCH_PRIVACY_TTL_SEC
          } else if (isOnline) {
            needList = age >= MATCH_ONLINE_TTL_SEC
          } else {
            needList = age >= MATCH_OFFLINE_TTL_SEC
          }
        }

        if (needList) {
          listTargets.push(sub)
        } else if (
          prev?.info &&
          !prev.info.hidden &&
          prev.info.gameType !== 'tft' &&
          prev.info.gameId &&
          prev.info.startTimeSec &&
          !prev.info.durationSec
        ) {
          // 上次因时间紧张跳过了详情时长时，单独补拉一次轻量正则提取
          durationBackfillTargets.push({
            sub,
            id,
            areaId: statesBySubId[id]?.area || '1',
            info: prev.info
          })
        }
      }

      if (listTargets.length > 0 || durationBackfillTargets.length > 0) {
        const phase2TimeoutMs = isWidget
          ? Math.max(2200, Math.min(4500, remainingMs - 900))
          : 12000
        const matchReqTimeoutSec = Math.max(2, Math.floor(phase2TimeoutMs / 1000))

        try {
          await runWithAbortTimeout(
            async phase2Signal => {
              const jobs: Promise<void>[] = []

              for (const sub of listTargets) {
                jobs.push(
                  (async () => {
                    const id = sub.role_identity || sub.uuid
                    const areaId = statesBySubId[id]?.area || '1'
                    const isOnline = Number(statesBySubId[id]?.online || 0) !== 0
                    const info = await fetchLastMatchForFriend(
                      sub,
                      areaId,
                      zone,
                      credsRef,
                      settings.autoRefreshCt,
                      isWidget,
                      durationCache,
                      matchReqTimeoutSec,
                      getRemainingMs,
                      matchCache[id]?.info,
                      phase2Signal
                    )
                    if (info !== undefined) {
                      matchCache[id] = {
                        info,
                        checkedAt: nowSec(),
                        wasOnline: isOnline
                      }
                      phase2Updated = true
                    }
                  })()
                )
              }

              for (const bf of durationBackfillTargets) {
                jobs.push(
                  (async () => {
                    const dur = await fetchMatchDurationSec(
                      bf.info.gameId!,
                      bf.areaId,
                      bf.sub.uuid,
                      bf.info.startTimeSec!,
                      credsRef.current,
                      durationCache,
                      Math.min(3, matchReqTimeoutSec),
                      phase2Signal
                    )
                    if (dur && dur > 0) {
                      const prevEntry = matchCache[bf.id]
                      if (prevEntry?.info) {
                        prevEntry.info = {
                          ...prevEntry.info,
                          durationSec: dur,
                          endTimeSec: bf.info.startTimeSec! + dur
                        }
                        phase2Updated = true
                      }
                    }
                  })()
                )
              }

              await Promise.allSettled(jobs)
            },
            phase2TimeoutMs,
            signal
          )
        } catch {
          // 阶段二子预算耗尽时自动 Abort 战绩请求，无缝沿用已落盘的阶段一实时在线快照
        }

        if (Object.keys(durationCache).length !== prevDurCount) {
          writeDurationCache(durationCache)
        }
        if (phase2Updated) {
          writeMatchCache(matchCache)
          const finalSnapshot = buildFriendsSnapshot(
            subs,
            statesBySubId,
            profiles,
            matchCache,
            lastSeenCache,
            zone,
            loonConnected
          )
          saveCachedSnapshot(finalSnapshot)
          return finalSnapshot
        }
      }
    }
  }

  return phase1Snapshot
}
