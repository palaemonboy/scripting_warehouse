// CUniq 数据层：配置、RSA 加密、token 管理、接口请求、数据处理。
// 不依赖任何 UI，只使用 Scripting 全局对象 fetch / Keychain / Data。
import {
  clearTokenCache,
  getCredentials,
  KEYCHAIN_OPTIONS,
  NoCredentialsError,
  saveCachedUsage,
  saveKnownRegions,
  TOKEN_CACHE_KEY
} from './settings'

// =============== 配置 ===============
export const DATA_API_URL = 'https://www.cuniq.sg/gw/cuniq-intf/sgQuery/queryRegionFreeResources?=null'
export const BALANCE_API_URL = 'https://www.cuniq.sg/gw/cuniq-intf/sgRemainbalanceQuery/query'
export const LOGIN_API_URL = 'https://www.cuniq.sg/gw/auth/oauth/doLogin'

// 官网登录页使用的 RSA 公钥（JSEncrypt, PKCS#1 v1.5）
export const CUNIQ_LOGIN_PUBLIC_KEY = 'MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEAxo3IH8SSLvLe+6RaTPx036dFidNx1VTQVOjR28juCqwaM2C4fdO/oYD86GQp6smQWlWKXYR0sAsmWZV+2GgPM0Az54DcsXs1iVP8PXWuGGFHp0E+4jAdXcFUyFzJDjcWEdu7jxHn9eWkTQxqOcYg5Xw90surqripKiET0Qpcjr3GCZicqieF9P2ntJqEmn/vg4p7UsyduSCJY5jqeq2NAZ8OtQVEeUWTtIi0Z/oZ97faj6OdXWN2VfLDKIl1F7a9qFMU8pDPVIgaezx2RjhPW6VxbpoH3WlpZXy8TLAQIxh8FiG16Rzc0EKp6H2xMSZc9FJpFqb0Q1/4I55RSUYg6wIDAQAB'

// 颜色配置
export const flowColorHex = '#12A6E4'
export const balanceColorHex = '#d7000f'
export const voiceColorHex = '#34C759'
export const smsColorHex = '#8B5CF6'

// =============== 类型 ===============
export interface TokenData {
  token: string
  refresh_token?: string
  expires_time: string // "YYYY-MM-DD HH:mm:ss"，新加坡时间 UTC+8
}

// 渲染所需的卡片数据
export interface CardItem {
  title: string
  number: string
  unit: string
  icon: string
  colorHex: string
  percent: number
  total?: string
  used?: string
  unlimited?: boolean
}

export interface UsageData {
  balance: CardItem
  flows: CardItem[]
  voice?: CardItem | null
  sms?: CardItem | null
  updatedAt: string // HH:mm，取本机当前时间
  fetchedAt?: string // ISO 时间戳
}

// =============== 用量状态色辅助 ===============

export type UsageSeverity = 'normal' | 'warning' | 'critical'

export function usageSeverity(remainingPercent: number): UsageSeverity {
  const clamped = Math.max(0, Math.min(100, remainingPercent))
  if (clamped <= 15) return 'critical'
  if (clamped <= 40) return 'warning'
  return 'normal'
}

// =============== 数据映射 ===============

function mapBalanceItem(balanceData: any): CardItem {
  const amount = toNum(balanceData.remainBalance) || 0
  return {
    title: '话费余额',
    number: amount.toFixed(2),
    unit: 'S$',
    icon: 'wallet.bifold',
    colorHex: balanceColorHex,
    percent: 100
  }
}

function isUnlimitedValue(v: any): boolean {
  if (v == null) return false
  const s = String(v).trim().toLowerCase()
  return s === 'unlimited' || s === '不限' || s === '不限量' || s === '无限'
}

function formatCount(n: number): string {
  if (!Number.isFinite(n)) return '0'
  if (Math.abs(n - Math.round(n)) < 0.05) return String(Math.round(n))
  return n.toFixed(1)
}

function classifyResource(item: any): 'data' | 'voice' | 'sms' | 'unknown' {
  // 与官网 cu-account/info 逻辑一致：busiCode 1=语音, 2=短信, 3/0=流量
  const code = item?.busiCode != null ? String(item.busiCode).trim() : ''
  if (code === '3' || code === '0') return 'data'
  if (code === '1') return 'voice'
  if (code === '2') return 'sms'

  const busiType = String(item?.busiType ?? '').trim()
  if (busiType === '流量业务' || /流量|data/i.test(busiType)) return 'data'
  if (/语音|通话|voice|call/i.test(busiType)) return 'voice'
  if (/短信|短讯|消息|sms|message/i.test(busiType)) return 'sms'

  const unit = String(item?.unit ?? '').trim().toLowerCase()
  if (unit === 'gb' || unit === 'mb' || unit === 'kb' || unit === 'tb') return 'data'
  if (
    unit === 'min' ||
    unit === 'mins' ||
    unit === 'minute' ||
    unit === 'minutes' ||
    unit === '分钟' ||
    unit === '分'
  ) {
    return 'voice'
  }
  if (unit === 'sms' || unit === '条' || unit === '条数' || unit === 'msg') return 'sms'

  return 'unknown'
}

function mapCounterItems(items: any[], kind: 'voice' | 'sms'): CardItem | null {
  if (!items || items.length === 0) return null

  const isVoice = kind === 'voice'
  const defaultTitle = isVoice ? '通话剩余' : '短信剩余'
  const defaultUnit = isVoice ? '分钟' : '条'
  const icon = isVoice ? 'phone.fill' : 'message.fill'
  const colorHex = isVoice ? voiceColorHex : smsColorHex

  const hasUnlimited = items.some(
    x => isUnlimitedValue(x?.remained) || isUnlimitedValue(x?.value)
  )
  if (hasUnlimited) {
    return {
      title: defaultTitle,
      number: '∞',
      unit: defaultUnit,
      icon,
      colorHex,
      percent: 100,
      unlimited: true
    }
  }

  let totalValue = 0
  let totalRemain = 0
  let totalUsed = 0
  let unit = defaultUnit

  items.forEach(item => {
    const val = toNum(item?.value)
    const rem = toNum(item?.remained)
    const used = item?.used != null ? toNum(item.used) : Math.max(0, val - rem)
    totalValue += val
    totalRemain += rem
    totalUsed += used
    if (item?.unit && String(item.unit).trim()) {
      unit = String(item.unit).trim()
    }
  })

  const percent =
    totalValue > 0
      ? Math.max(0, Math.min(100, (totalRemain / totalValue) * 100))
      : totalRemain > 0
        ? 100
        : 0

  return {
    title: defaultTitle,
    number: formatCount(totalRemain),
    unit,
    icon,
    colorHex,
    percent,
    total: totalValue > 0 ? formatCount(totalValue) : undefined,
    used: totalValue > 0 ? formatCount(totalUsed) : undefined
  }
}

function mapDataItem(item: any): CardItem {
  const total = toNum(item.value)
  const remain = toNum(item.remained)
  const used = item.used != null ? toNum(item.used) : Math.max(0, total - remain)
  const unit = (item.unit || 'GB').trim()
  const remainPercentage = total > 0 ? (remain / total) * 100 : 0
  return {
    title: item.countryName || '剩余流量',
    number: remain.toFixed(1),
    unit,
    icon: 'antenna.radiowaves.left.and.right',
    colorHex: flowColorHex,
    percent: remainPercentage,
    total: total > 0 ? total.toFixed(1) : undefined,
    used: total > 0 ? used.toFixed(1) : undefined
  }
}

// =============== Token 管理 ===============
// 注意：CUniq 同一账号只保留一个有效会话，每次登录都会让之前的 token 失效
// （包括网页/App 登录）。因此 token 刷新必须"单飞"，否则并发请求会互相踢掉对方的 token。

let currentAuthToken: string | null = null
let refreshingPromise: Promise<string> | null = null

export async function getValidToken(): Promise<string> {
  try {
    const cachedToken = getCachedToken()
    if (cachedToken && cachedToken.token && !isTokenExpired(cachedToken.expires_time)) {
      console.log('Using cached token')
      currentAuthToken = `Bearer ${cachedToken.token}`
      return currentAuthToken
    }

    console.log('Getting new token')
    return await refreshToken(null)
  } catch (e) {
    console.error('Token management error:', e)
    throw e
  }
}

function getCachedToken(): TokenData | null {
  try {
    let cached: string | null = null
    if (Keychain.contains(TOKEN_CACHE_KEY, KEYCHAIN_OPTIONS)) {
      cached = Keychain.get(TOKEN_CACHE_KEY, KEYCHAIN_OPTIONS)
    } else if (Keychain.contains(TOKEN_CACHE_KEY)) {
      cached = Keychain.get(TOKEN_CACHE_KEY)
    }
    return cached ? JSON.parse(cached) : null
  } catch (e) {
    console.error('Failed to get cached token:', e)
    return null
  }
}

function cacheToken(tokenData: TokenData): void {
  try {
    Keychain.set(TOKEN_CACHE_KEY, JSON.stringify(tokenData), KEYCHAIN_OPTIONS)
    console.log('Token cached successfully')
  } catch (e) {
    console.error('Failed to cache token:', e)
  }
}

// 解析服务端时间 "YYYY-MM-DD HH:mm:ss"（新加坡时间 UTC+8）
export function parseServerTime(str: any): Date | null {
  if (!str) return null
  const m = String(str).match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/)
  if (!m) return null
  const ms = Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4] - 8, +m[5], +m[6])
  return isNaN(ms) ? null : new Date(ms)
}

export function isTokenExpired(expiresTime: any): boolean {
  const expireDate = parseServerTime(expiresTime)
  if (!expireDate) return true
  const bufferTime = 5 * 60 * 1000
  return (expireDate.getTime() - bufferTime) <= Date.now()
}

async function loginAndGetToken(): Promise<TokenData> {
  const credentials = getCredentials()
  if (!credentials) throw new NoCredentialsError()
  try {
    const res = await fetch(LOGIN_API_URL, {
      method: 'POST',
      timeout: 15,
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'application': '1',
        'langid': '3',
        'lang': 'zh_CN'
      },
      body: JSON.stringify({
        username: credentials.username,
        password: rsaEncryptPassword(credentials.password),
        opType: '1',
        pwdEncrypt: '1'
      })
    })
    const json = await res.json()
    if (!json || json.status !== 200 || json.success !== true || !json.data?.token) {
      throw new Error(`登录失败: ${json?.msg || json?.error_description || '未知错误'}`)
    }
    return json.data
  } catch (e) {
    console.error('Login request failed:', e)
    throw e
  }
}

// 用官网公钥加密明文密码（RSA PKCS#1 v1.5，结果为 Base64）
export function rsaEncryptPassword(plain: string): string {
  const der = Data.fromBase64String(CUNIQ_LOGIN_PUBLIC_KEY)?.toUint8Array()
  if (!der) throw new Error('公钥解析失败')
  let pos = 0
  const readTL = () => {
    const tag = der[pos++]
    let len = der[pos++]
    if (len & 0x80) {
      let n = len & 0x7f
      len = 0
      while (n--) len = len * 256 + der[pos++]
    }
    return { tag, len }
  }
  const readInt = () => {
    const { len } = readTL()
    let v = 0n
    for (let i = 0; i < len; i++) v = (v << 8n) | BigInt(der[pos++])
    return v
  }
  readTL()
  const alg = readTL()
  pos += alg.len
  readTL()
  pos++
  readTL()
  const n = readInt()
  const e = readInt()
  const k = (n.toString(16).length + 1) >> 1
  const msgData = Data.fromRawString(plain)
  if (!msgData) throw new Error('密码编码失败')
  const msg = Array.from(msgData.toUint8Array() ?? [])
  if (msg.length > k - 11) throw new Error('密码过长')
  const ps: number[] = []
  while (ps.length < k - 3 - msg.length) ps.push(Math.floor(Math.random() * 255) + 1)
  const em = [0, 2, ...ps, 0, ...msg]
  let m = 0n
  for (const b of em) m = (m << 8n) | BigInt(b)
  let c = 1n
  let base = m % n
  let exp = e
  while (exp > 0n) {
    if (exp & 1n) c = (c * base) % n
    base = (base * base) % n
    exp >>= 1n
  }
  const hex = c.toString(16).padStart(k * 2, '0')
  const out: number[] = []
  for (let i = 0; i < hex.length; i += 2) out.push(parseInt(hex.slice(i, i + 2), 16))
  const outData = Data.fromUint8Array(new Uint8Array(out))
  if (!outData) throw new Error('密文编码失败')
  return outData.toBase64String()
}

async function refreshToken(staleToken: string | null): Promise<string> {
  if (staleToken && currentAuthToken && currentAuthToken !== staleToken) {
    return currentAuthToken
  }
  if (!refreshingPromise) {
    refreshingPromise = (async () => {
      try {
        if (Keychain.contains(TOKEN_CACHE_KEY)) Keychain.remove(TOKEN_CACHE_KEY)
        const newToken = await loginAndGetToken()
        cacheToken(newToken)
        currentAuthToken = `Bearer ${newToken.token}`
        return currentAuthToken
      } finally {
        refreshingPromise = null
      }
    })()
  }
  return await refreshingPromise
}

// =============== 数据获取 ===============

async function authorizedGet(url: string, authToken: string, retried = false): Promise<any> {
  const res = await fetch(url, {
    method: 'GET',
    timeout: 15,
    headers: {
      'Authorization': authToken,
      'Accept': 'application/json',
      'accept-language': 'zh-CN,zh;q=0.9',
      'lang': 'zh_CN'
    }
  })
  const status = res.status
  let json: any = null
  try {
    json = await res.json()
  } catch (e) {
    if (status !== 401) throw e
  }

  if ((json && json.error === 'invalid_token') || status === 401) {
    if (retried) throw new Error('Token 刷新后仍然无效')
    console.log('Token invalid, refreshing and retrying...')
    const newToken = await refreshToken(authToken)
    return await authorizedGet(url, newToken, true)
  }
  return json
}

async function fetchDataUsage(authToken: string): Promise<any> {
  const json = await authorizedGet(DATA_API_URL, authToken)
  if (!json || json.status !== 200 || json.success !== true) {
    throw new Error('流量数据接口异常')
  }
  return json
}

async function fetchBalance(authToken: string): Promise<any> {
  const json = await authorizedGet(BALANCE_API_URL, authToken)
  if (!json || json.status !== 200 || json.success !== true) {
    throw new Error('话费接口异常')
  }
  return json
}

// =============== 辅助函数 ===============

export function mergeSameRegionData(dataArray: any[], regionName: string): any {
  if (!dataArray || dataArray.length === 0) return null

  if (dataArray.length === 1) {
    const item = { ...dataArray[0] }
    item.countryName = regionName
    return item
  }

  let totalValue = 0
  let totalUsed = 0
  let totalRemained = 0
  let unit = 'GB'

  dataArray.forEach(item => {
    totalValue += toNum(item.value)
    totalUsed += toNum(item.used)
    totalRemained += toNum(item.remained)
    unit = item.unit || 'GB'
  })

  return {
    ...dataArray[0],
    countryName: regionName,
    value: totalValue.toString(),
    used: totalUsed.toString(),
    remained: totalRemained.toString(),
    unit
  }
}

export function formatTime(date: Date): string {
  const hours = date.getHours().toString().padStart(2, '0')
  const minutes = date.getMinutes().toString().padStart(2, '0')
  return `${hours}:${minutes}`
}

export function toNum(v: any): number {
  if (v == null) return 0
  const x = Number(String(v).replace(/,/g, ''))
  return isFinite(x) ? x : 0
}

// =============== 主流程 ===============

export async function loadUsageData(options?: { forceLogin?: boolean }): Promise<UsageData> {
  if (!getCredentials()) throw new NoCredentialsError()
  if (options?.forceLogin) clearTokenCache()

  const authToken = await getValidToken()

  const [dataResult, balanceResult] = await Promise.allSettled([
    fetchDataUsage(authToken),
    fetchBalance(authToken)
  ])

  // 两个接口同时失败时抛错，交由上层回退缓存或展示错误
  if (dataResult.status === 'rejected' && balanceResult.status === 'rejected') {
    throw dataResult.reason
  }

  const dataResponse =
    dataResult.status === 'fulfilled' ? dataResult.value : { data: { baseInfo: [] } }
  const balanceResponse =
    balanceResult.status === 'fulfilled' ? balanceResult.value : { data: { remainBalance: '0.00' } }

  const allData: any[] = dataResponse?.data?.baseInfo || []
  const balanceData = balanceResponse?.data || {}

  const dataUsage: any[] = []
  const voiceUsage: any[] = []
  const smsUsage: any[] = []

  allData.forEach(item => {
    const kind = classifyResource(item)
    if (kind === 'data') dataUsage.push(item)
    else if (kind === 'voice') voiceUsage.push(item)
    else if (kind === 'sms') smsUsage.push(item)
  })

  const groupedData: Record<string, any[]> = {}
  dataUsage.forEach(item => {
    const countryName = item.countryName || '未知'
    if (!groupedData[countryName]) groupedData[countryName] = []
    groupedData[countryName].push(item)
  })

  const flows = Object.keys(groupedData).map(countryName =>
    mapDataItem(mergeSameRegionData(groupedData[countryName], countryName))
  )

  const voice = mapCounterItems(voiceUsage, 'voice')
  const sms = mapCounterItems(smsUsage, 'sms')

  if (flows.length > 0) {
    try {
      saveKnownRegions(flows.map(f => f.title))
    } catch {
      console.error('缓存地区列表失败')
    }
  }

  const now = new Date()
  const usage: UsageData = {
    balance: mapBalanceItem(balanceData),
    flows,
    voice,
    sms,
    updatedAt: formatTime(now),
    fetchedAt: now.toISOString()
  }

  saveCachedUsage(usage)
  return usage
}
