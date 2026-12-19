// 掌盟订阅好友状态：设置与缓存层（Keychain + Storage 双保险）。
// index.tsx（App 页面）、widget.tsx（小组件扩展）与 app_intents.tsx 共用。
import type { FriendsSnapshot, FriendStatusItem, MlolCreds } from './api'

// =============== 存储键 ===============

export const CREDS_KEY = 'lol_friend_creds_v2'
export const LEGACY_CREDS_KEY = 'mlol_friend_creds_v1'
export const SETTINGS_KEY = 'lol_friend_settings_v2'
export const PROFILES_KEY = 'lol_friend_profiles_v2'
export const DURATION_CACHE_KEY = 'lol_friend_match_durations_v2'
export const LAST_ONLINE_CACHE_KEY = 'lol_friend_last_online_v2'
export const SUBS_CACHE_KEY = 'lol_friend_subs_cache_v2'
export const MATCH_CACHE_KEY = 'lol_friend_match_cache_v2'
export const SNAPSHOT_CACHE_KEY = 'lol_friend_snapshot_v2'
export const KNOWN_FRIENDS_KEY = 'lol_friend_known_subs_v2'

// Keychain 可访问性：首次解锁后锁屏后台小组件也能同步读取；不同步到 iCloud
export const KEYCHAIN_OPTIONS = {
  accessibility: 'first_unlock_this_device' as const,
  synchronizable: false
}

const KEYCHAIN_FALLBACK_OPTIONS: Array<any> = [
  KEYCHAIN_OPTIONS,
  undefined,
  { accessibility: 'after_first_unlock' as const, synchronizable: false },
  { accessibility: 'when_unlocked' as const, synchronizable: false }
]

const SHARED_OPT = { shared: true } as const

// =============== 类型 ===============

export type GameZone = 'lol' | 'tft'
export type WidgetChromeStyle = 'color' | 'clear'
export type AppLanguage = 'zh' | 'en'
export type BackgroundThemeId =
  | 'mist_haze'
  | 'warm_paper'
  | 'cool_blue'
  | 'system_default'

export interface KnownFriendEntry {
  id: string
  name: string
}

export interface Settings {
  zone: GameZone
  showOffline: boolean
  showLastMatch: boolean
  showTier: boolean
  showLocation: boolean
  hiddenFriendIds: string[]
  autoRefreshCt: boolean
  refreshMinutes: number
  widgetChromeStyle: WidgetChromeStyle
  language: AppLanguage
  backgroundTheme: BackgroundThemeId
}

export interface CachedSnapshotRecord {
  data: FriendsSnapshot
  fetchedAt: string // ISO 时间戳
}

export const REFRESH_OPTIONS = [5, 15, 30, 60, 120]
export const DEFAULT_REFRESH_MINUTES = 15

export const DEFAULT_SETTINGS: Settings = {
  zone: 'lol',
  showOffline: true,
  showLastMatch: true,
  showTier: true,
  showLocation: true,
  hiddenFriendIds: [],
  autoRefreshCt: true,
  refreshMinutes: DEFAULT_REFRESH_MINUTES,
  widgetChromeStyle: 'color',
  language: 'zh',
  backgroundTheme: 'mist_haze'
}

export const NO_CREDENTIALS_MESSAGE = '未获取到掌盟登录态，请先在 Loon 中启用插件并打开掌盟好友页'
export class NoCredentialsError extends Error {
  constructor(msg?: string) {
    super(msg || NO_CREDENTIALS_MESSAGE)
    this.name = 'NoCredentialsError'
  }
}

// =============== 安全读写辅助（优先脚本私有域，无缝兼容 v2.0/v2.1 共享域） ===============

function readStorage<T>(key: string): T | null {
  try {
    const v = Storage.get<T>(key)
    if (v !== null && v !== undefined) return v
  } catch {
    // ignore
  }
  try {
    const v = Storage.get<T>(key, SHARED_OPT)
    if (v !== null && v !== undefined) return v
  } catch {
    // ignore
  }
  return null
}

function writeStorage<T>(key: string, value: T): void {
  try {
    Storage.set(key, value)
  } catch {
    try {
      Storage.set(key, value, SHARED_OPT)
    } catch {
      console.error(`写入存储失败: ${key}`)
    }
  }
}

function removeStorage(key: string): void {
  try {
    Storage.remove(key)
  } catch {
    // ignore
  }
  try {
    Storage.remove(key, SHARED_OPT)
  } catch {
    // ignore
  }
}

// =============== Keychain 安全读写（用于掌盟凭据同步持久化） ===============

function readKeychainRaw(key: string): string | null {
  for (const opts of KEYCHAIN_FALLBACK_OPTIONS) {
    try {
      const has = opts ? Keychain.contains(key, opts) : Keychain.contains(key)
      if (!has) continue
      const val = opts ? Keychain.get(key, opts) : Keychain.get(key)
      if (val) return val
    } catch {
      // ignore fallback errors
    }
  }
  return null
}

function writeKeychainRaw(key: string, value: string): boolean {
  try {
    return Keychain.set(key, value, KEYCHAIN_OPTIONS)
  } catch {
    try {
      return Keychain.set(key, value)
    } catch {
      return false
    }
  }
}

function removeKeychainAll(key: string): void {
  for (const opts of KEYCHAIN_FALLBACK_OPTIONS) {
    try {
      const has = opts ? Keychain.contains(key, opts) : Keychain.contains(key)
      if (has) {
        if (opts) Keychain.remove(key, opts)
        else Keychain.remove(key)
      }
    } catch {
      // ignore
    }
  }
}

// =============== 凭据（Keychain 同步主存 + Storage 镜像兜底） ===============

export const DEFAULT_UA = 'QTL/12.11.0 (iPhone; IOS 27.3; Scale/3.00)'

export function emptyCreds(): MlolCreds {
  return {
    user_id: '',
    openid: '',
    uin: '',
    appid: '100543809',
    acctype: 'qc',
    client_type: '10',
    account_type: '5',
    ct: '',
    tid: '',
    access_token: '',
    gh_header: '',
    user_agent: DEFAULT_UA,
    scenes: {},
    refresh_wt_span: 1800,
    refresh_ct_span: 604800,
    ct_expires: 2592000,
    ct_updated_at: 0,
    tid_updated_at: 0
  }
}

function normalizeCreds(raw: Partial<MlolCreds> | null | undefined): MlolCreds | null {
  if (!raw || typeof raw !== 'object') return null
  return {
    ...emptyCreds(),
    ...raw,
    scenes: { ...(raw.scenes || {}) }
  }
}

function credsFreshnessScore(c: MlolCreds): number {
  const hasCore = c.user_id && (c.tid || c.ct) ? 1 : 0
  const ts = Math.max(
    Number(c.updated_at || 0),
    Number(c.tid_updated_at || 0),
    Number(c.ct_updated_at || 0)
  )
  return hasCore * 1e12 + ts
}

export function loadCreds(): MlolCreds {
  const candidates: MlolCreds[] = []

  try {
    const kcRaw = readKeychainRaw(CREDS_KEY)
    if (kcRaw) {
      const parsed = normalizeCreds(JSON.parse(kcRaw))
      if (parsed) candidates.push(parsed)
    }
  } catch {
    // ignore malformed keychain entry
  }

  try {
    const priv = normalizeCreds(Storage.get<Partial<MlolCreds>>(CREDS_KEY))
    if (priv) candidates.push(priv)
  } catch {
    // ignore
  }

  try {
    const shared = normalizeCreds(Storage.get<Partial<MlolCreds>>(CREDS_KEY, SHARED_OPT))
    if (shared) candidates.push(shared)
  } catch {
    // ignore
  }

  if (candidates.length === 0) {
    const legacy = normalizeCreds(readStorage<Partial<MlolCreds>>(LEGACY_CREDS_KEY))
    if (legacy) candidates.push(legacy)
  }

  if (candidates.length === 0) return emptyCreds()

  candidates.sort((a, b) => credsFreshnessScore(b) - credsFreshnessScore(a))
  const best = candidates[0]

  // 首次升级自 v2.0/v2.1 时自动补写一份到 Keychain，锁屏后台小组件也能同步读到
  if (best.user_id && (best.tid || best.ct) && !readKeychainRaw(CREDS_KEY)) {
    writeKeychainRaw(CREDS_KEY, JSON.stringify(best))
  }

  return best
}

export function saveCreds(creds: MlolCreds): void {
  writeKeychainRaw(CREDS_KEY, JSON.stringify(creds))
  writeStorage(CREDS_KEY, creds)
}

export function clearCreds(): void {
  removeKeychainAll(CREDS_KEY)
  removeStorage(CREDS_KEY)
  removeStorage(LEGACY_CREDS_KEY)
  clearCachedSnapshot()
}

// =============== 设置（Storage） ===============

const VALID_THEMES = new Set<BackgroundThemeId>([
  'mist_haze',
  'warm_paper',
  'cool_blue',
  'system_default'
])

export function loadSettings(): Settings {
  const raw = readStorage<any>(SETTINGS_KEY)
  const hidden = Array.isArray(raw?.hiddenFriendIds)
    ? raw.hiddenFriendIds.filter((x: any) => typeof x === 'string')
    : []
  const minutes = Number(raw?.refreshMinutes)
  const chromeStyle: WidgetChromeStyle =
    raw?.widgetChromeStyle === 'clear' ? 'clear' : 'color'
  const language: AppLanguage = raw?.language === 'en' ? 'en' : 'zh'
  const theme: BackgroundThemeId = VALID_THEMES.has(raw?.backgroundTheme)
    ? raw.backgroundTheme
    : DEFAULT_SETTINGS.backgroundTheme

  return {
    zone: raw?.zone === 'tft' ? 'tft' : 'lol',
    showOffline: typeof raw?.showOffline === 'boolean' ? raw.showOffline : true,
    showLastMatch: typeof raw?.showLastMatch === 'boolean' ? raw.showLastMatch : true,
    showTier: typeof raw?.showTier === 'boolean' ? raw.showTier : true,
    showLocation: typeof raw?.showLocation === 'boolean' ? raw.showLocation : true,
    hiddenFriendIds: Array.from(new Set<string>(hidden)),
    autoRefreshCt: typeof raw?.autoRefreshCt === 'boolean' ? raw.autoRefreshCt : true,
    refreshMinutes: REFRESH_OPTIONS.includes(minutes) ? minutes : DEFAULT_REFRESH_MINUTES,
    widgetChromeStyle: chromeStyle,
    language,
    backgroundTheme: theme
  }
}

export function saveSettings(s: Settings): void {
  writeStorage(SETTINGS_KEY, {
    zone: s.zone,
    showOffline: s.showOffline,
    showLastMatch: s.showLastMatch,
    showTier: s.showTier,
    showLocation: s.showLocation,
    hiddenFriendIds: s.hiddenFriendIds,
    autoRefreshCt: s.autoRefreshCt,
    refreshMinutes: s.refreshMinutes,
    widgetChromeStyle: s.widgetChromeStyle,
    language: s.language,
    backgroundTheme: s.backgroundTheme
  })
}

// =============== 已知订阅好友列表（用于设置页单独开关显示/隐藏） ===============

export function getKnownFriends(): KnownFriendEntry[] {
  const raw = readStorage<any>(KNOWN_FRIENDS_KEY)
  if (!Array.isArray(raw)) return []
  return raw.filter(
    (x: any) => x && typeof x.id === 'string' && typeof x.name === 'string'
  )
}

export function saveKnownFriends(items: KnownFriendEntry[]): void {
  writeStorage(KNOWN_FRIENDS_KEY, items)
}

// =============== 资料缓存 & 对局时长缓存 & 快照缓存 ===============

export function readProfileCache<T>(): Record<string, T> {
  const raw = readStorage<Record<string, T>>(PROFILES_KEY)
  return raw && typeof raw === 'object' ? raw : {}
}

export function writeProfileCache<T>(cache: Record<string, T>): void {
  writeStorage(PROFILES_KEY, cache)
}

export function clearProfileCache(): void {
  removeStorage(PROFILES_KEY)
}

export function readDurationCache(): Record<string, number> {
  const raw = readStorage<Record<string, number>>(DURATION_CACHE_KEY)
  return raw && typeof raw === 'object' ? raw : {}
}

export function writeDurationCache(cache: Record<string, number>): void {
  // 限制最多保留 80 条历史对局时长，避免 Storage 膨胀
  const keys = Object.keys(cache)
  if (keys.length > 80) {
    const trimmed: Record<string, number> = {}
    for (const k of keys.slice(keys.length - 80)) {
      trimmed[k] = cache[k]
    }
    writeStorage(DURATION_CACHE_KEY, trimmed)
    return
  }
  writeStorage(DURATION_CACHE_KEY, cache)
}

export function readLastSeenOnlineCache(): Record<string, number> {
  const raw = readStorage<Record<string, number>>(LAST_ONLINE_CACHE_KEY)
  return raw && typeof raw === 'object' ? raw : {}
}

export function writeLastSeenOnlineCache(cache: Record<string, number>): void {
  writeStorage(LAST_ONLINE_CACHE_KEY, cache)
}

export function readSubsCache<T>(): T | null {
  return readStorage<T>(SUBS_CACHE_KEY)
}

export function writeSubsCache<T>(val: T): void {
  writeStorage(SUBS_CACHE_KEY, val)
}

export function readMatchCache<T>(): Record<string, T> {
  const raw = readStorage<Record<string, T>>(MATCH_CACHE_KEY)
  return raw && typeof raw === 'object' ? raw : {}
}

export function writeMatchCache<T>(cache: Record<string, T>): void {
  writeStorage(MATCH_CACHE_KEY, cache)
}

export function getCachedSnapshot(): CachedSnapshotRecord | null {
  const raw = readStorage<any>(SNAPSHOT_CACHE_KEY)
  if (!raw || !raw.data || !Array.isArray(raw.data.friends)) return null
  return {
    data: raw.data as FriendsSnapshot,
    fetchedAt: typeof raw.fetchedAt === 'string' ? raw.fetchedAt : ''
  }
}

export function saveCachedSnapshot(data: FriendsSnapshot): void {
  writeStorage(SNAPSHOT_CACHE_KEY, {
    data,
    fetchedAt: data.fetchedAt || new Date().toISOString()
  })
}

export function clearCachedSnapshot(): void {
  removeStorage(SNAPSHOT_CACHE_KEY)
}

export function clearAllDataCaches(): void {
  clearProfileCache()
  removeStorage(DURATION_CACHE_KEY)
  removeStorage(SUBS_CACHE_KEY)
  removeStorage(MATCH_CACHE_KEY)
  clearCachedSnapshot()
}

// =============== 过滤辅助 ===============

export interface VisibleFriendsData {
  friends: FriendStatusItem[]
  onlineCount: number
  totalSubscribed: number
  visibleCount: number
  zone: GameZone
  updatedAt: string
  fetchedAt: string
  loonConnected: boolean
}

export function filterFriends(
  snapshot: FriendsSnapshot,
  settings: Settings,
  rawWidgetParam?: string
): VisibleFriendsData {
  const hidden = new Set(settings.hiddenFriendIds)
  const keywords = String(rawWidgetParam || '')
    .trim()
    .split(/[,，\s]+/)
    .map(s => s.trim().toLowerCase())
    .filter(s => s && s !== 'lol' && s !== 'tft')

  const visible = snapshot.friends.filter(f => {
    if (hidden.has(f.id)) return false
    if (!settings.showOffline && !f.isOnline) return false
    if (keywords.length > 0) {
      const hay = `${f.displayName} ${f.nickName} ${f.uuid}`.toLowerCase()
      if (!keywords.some(kw => hay.includes(kw))) return false
    }
    return true
  })

  const onlineInVisible = visible.filter(f => f.isOnline).length
  const totalInScope = snapshot.friends.filter(f => !hidden.has(f.id)).length

  return {
    friends: visible,
    onlineCount: onlineInVisible,
    totalSubscribed: totalInScope,
    visibleCount: visible.length,
    zone: snapshot.zone,
    updatedAt: snapshot.updatedAt,
    fetchedAt: snapshot.fetchedAt,
    loonConnected: snapshot.loonConnected
  }
}
