// CUniq 设置与缓存层：账号（Keychain）、显示项/风格/进度样式/语言/主题/刷新间隔（Storage）、本地用量缓存。
// index.tsx（App 页面）与 widget.tsx（小组件扩展）共用。
import type { CardItem, UsageData } from './api'

// =============== 存储键 ===============

// 保持与 1.x 完全一致，升级后无需重新登录或重新配置
export const TOKEN_CACHE_KEY = 'cuniq_token_cache'
export const CREDENTIALS_KEY = 'cuniq_credentials'
export const SETTINGS_KEY = 'cuniq_settings'
export const KNOWN_REGIONS_KEY = 'cuniq_known_regions'
export const USAGE_CACHE_KEY = 'cuniq_usage_cache'

// Keychain 可访问性：设备重启后首次解锁即可读取，锁屏状态下的小组件扩展也能读到；不同步到 iCloud
export const KEYCHAIN_OPTIONS = {
  accessibility: 'first_unlock_this_device' as const,
  synchronizable: false
}

// 兼容历史/不同 options 写入的 Keychain 条目（按优先级依次尝试）
const KEYCHAIN_FALLBACK_OPTIONS: Array<any> = [
  KEYCHAIN_OPTIONS,
  undefined,
  { accessibility: 'after_first_unlock' as const, synchronizable: false },
  { accessibility: 'when_unlocked' as const, synchronizable: false },
  { synchronizable: true }
]

// =============== 类型 ===============

export interface Credentials {
  username: string
  password: string
}

export type WidgetChromeStyle = 'color' | 'clear'
export type ProgressStyle = 'bar' | 'ring'
export type AppLanguage = 'zh' | 'en'

export type BackgroundThemeId =
  | 'mist_haze'
  | 'warm_paper'
  | 'cool_blue'
  | 'system_default'

export interface Settings {
  hideBalance: boolean
  hideVoice: boolean
  hideSms: boolean
  hiddenRegions: string[]
  refreshMinutes: number
  widgetChromeStyle: WidgetChromeStyle
  progressStyle: ProgressStyle
  language: AppLanguage
  backgroundTheme: BackgroundThemeId
  maskEmail: boolean
}

export interface CachedUsageRecord {
  data: UsageData
  fetchedAt: string // ISO 时间戳
}

export const REFRESH_OPTIONS = [15, 30, 60, 120, 360]
export const DEFAULT_REFRESH_MINUTES = 30

export const DEFAULT_SETTINGS: Settings = {
  hideBalance: false,
  hideVoice: false,
  hideSms: false,
  hiddenRegions: [],
  refreshMinutes: DEFAULT_REFRESH_MINUTES,
  widgetChromeStyle: 'color',
  progressStyle: 'bar',
  language: 'zh',
  backgroundTheme: 'mist_haze',
  maskEmail: false
}

// 未配置账号时抛出，小组件据此显示引导文案
export const NO_CREDENTIALS_MESSAGE = '请先打开脚本设置账号'
export class NoCredentialsError extends Error {
  constructor() {
    super(NO_CREDENTIALS_MESSAGE)
    this.name = 'NoCredentialsError'
  }
}

// =============== 账号（Keychain） ===============

function readKeychainRaw(key: string): string | null {
  for (const opts of KEYCHAIN_FALLBACK_OPTIONS) {
    try {
      const has = opts ? Keychain.contains(key, opts) : Keychain.contains(key)
      if (!has) continue
      const val = opts ? Keychain.get(key, opts) : Keychain.get(key)
      if (val) return val
    } catch {
      // 忽略单个选项不支持导致的异常，继续尝试下一个回退项
    }
  }
  return null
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

// 读取账号：自动兼容多种 Keychain 选项，若存在则直接复用，免去手动重输
export function getCredentials(): Credentials | null {
  try {
    const raw = readKeychainRaw(CREDENTIALS_KEY)
    if (!raw) return null
    const c = JSON.parse(raw)
    if (!c || typeof c.username !== 'string' || typeof c.password !== 'string') return null
    if (!c.username.trim() || !c.password) return null
    return { username: c.username.trim(), password: c.password }
  } catch {
    console.error('读取账号失败')
    return null
  }
}

export function clearTokenCache(): void {
  removeKeychainAll(TOKEN_CACHE_KEY)
}

export function saveCredentials(username: string, password: string): boolean {
  const u = username.trim()
  if (!u || !password) throw new Error('邮箱和密码都不能为空')
  const old = getCredentials()
  const changed = !old || old.username !== u || old.password !== password
  const ok = Keychain.set(
    CREDENTIALS_KEY,
    JSON.stringify({ username: u, password }),
    KEYCHAIN_OPTIONS
  )
  if (!ok) throw new Error('写入 Keychain 失败')
  if (changed) {
    clearTokenCache()
    clearCachedUsage()
  }
  return true
}

export function clearCredentials(): void {
  removeKeychainAll(CREDENTIALS_KEY)
  clearTokenCache()
  clearCachedUsage()
}

// =============== 显示与外观设置（Storage） ===============

const VALID_THEMES = new Set<BackgroundThemeId>([
  'mist_haze',
  'warm_paper',
  'cool_blue',
  'system_default'
])

export function loadSettings(): Settings {
  let raw: any = null
  try {
    raw = Storage.get<any>(SETTINGS_KEY)
  } catch {
    raw = null
  }
  const hidden = Array.isArray(raw?.hiddenRegions)
    ? raw.hiddenRegions.filter((x: any) => typeof x === 'string')
    : []
  const minutes = Number(raw?.refreshMinutes)
  const chromeStyle: WidgetChromeStyle =
    raw?.widgetChromeStyle === 'clear' ? 'clear' : 'color'
  const progressStyle: ProgressStyle =
    raw?.progressStyle === 'ring' ? 'ring' : 'bar'
  const language: AppLanguage = raw?.language === 'en' ? 'en' : 'zh'
  const theme: BackgroundThemeId = VALID_THEMES.has(raw?.backgroundTheme)
    ? raw.backgroundTheme
    : DEFAULT_SETTINGS.backgroundTheme

  return {
    hideBalance: raw?.hideBalance === true,
    hideVoice: raw?.hideVoice === true,
    hideSms: raw?.hideSms === true,
    hiddenRegions: Array.from(new Set<string>(hidden)),
    refreshMinutes: REFRESH_OPTIONS.includes(minutes) ? minutes : DEFAULT_REFRESH_MINUTES,
    widgetChromeStyle: chromeStyle,
    progressStyle,
    language,
    backgroundTheme: theme,
    maskEmail: raw?.maskEmail === true
  }
}

export function saveSettings(s: Settings): void {
  Storage.set(SETTINGS_KEY, {
    hideBalance: s.hideBalance,
    hideVoice: s.hideVoice,
    hideSms: s.hideSms,
    hiddenRegions: s.hiddenRegions,
    refreshMinutes: s.refreshMinutes,
    widgetChromeStyle: s.widgetChromeStyle,
    progressStyle: s.progressStyle,
    language: s.language,
    backgroundTheme: s.backgroundTheme,
    maskEmail: s.maskEmail
  })
}

export function getKnownRegions(): string[] {
  try {
    const raw = Storage.get<any>(KNOWN_REGIONS_KEY)
    return Array.isArray(raw) ? raw.filter((x: any) => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function saveKnownRegions(regions: string[]): void {
  Storage.set(KNOWN_REGIONS_KEY, regions)
}

// =============== 本地用量缓存（Storage） ===============

export function getCachedUsage(): CachedUsageRecord | null {
  try {
    const raw = Storage.get<any>(USAGE_CACHE_KEY)
    if (!raw || !raw.data || !raw.data.balance || !Array.isArray(raw.data.flows)) return null
    return {
      data: raw.data as UsageData,
      fetchedAt: typeof raw.fetchedAt === 'string' ? raw.fetchedAt : ''
    }
  } catch {
    return null
  }
}

export function saveCachedUsage(data: UsageData): void {
  try {
    Storage.set(USAGE_CACHE_KEY, {
      data,
      fetchedAt: data.fetchedAt || new Date().toISOString()
    })
  } catch {
    console.error('保存用量缓存失败')
  }
}

export function clearCachedUsage(): void {
  try {
    Storage.remove(USAGE_CACHE_KEY)
  } catch {
    // ignore
  }
}

// =============== 过滤与格式化辅助 ===============

export interface VisibleUsage {
  balance: CardItem | null
  flows: CardItem[]
  voice: CardItem | null
  sms: CardItem | null
  updatedAt: string
  fetchedAt?: string
}

export function filterUsage(data: UsageData, settings: Settings): VisibleUsage {
  const hidden = new Set(settings.hiddenRegions)
  return {
    balance: settings.hideBalance ? null : data.balance,
    flows: data.flows.filter(f => !hidden.has(f.title)),
    voice: settings.hideVoice ? null : (data.voice ?? null),
    sms: settings.hideSms ? null : (data.sms ?? null),
    updatedAt: data.updatedAt,
    fetchedAt: data.fetchedAt
  }
}

export function maskEmailAddress(email: string): string {
  const trimmed = email.trim()
  const at = trimmed.indexOf('@')
  if (at <= 0) {
    if (trimmed.length <= 2) return trimmed
    return `${trimmed[0]}***${trimmed[trimmed.length - 1]}`
  }
  const local = trimmed.slice(0, at)
  const domain = trimmed.slice(at)
  if (local.length <= 2) return `${local[0]}***${domain}`
  return `${local[0]}***${local[local.length - 1]}${domain}`
}
