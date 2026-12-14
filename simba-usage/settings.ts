// SIMBA Usage settings, Keychain credentials, scheduled OTP slots, and local usage cache.
// Shared between index.tsx (App) and widget.tsx (Widget extension).
import type { AllowanceItem, LineUsage, UsageData } from './api'

// =============== Storage & Keychain Keys ===============

export const CREDENTIALS_KEY = 'simba_credentials'
export const SESSION_CACHE_KEY = 'simba_session_cache'
export const SETTINGS_KEY = 'simba_settings'
export const KNOWN_ALLOWANCES_KEY = 'simba_known_allowances'
export const USAGE_CACHE_KEY = 'simba_usage_cache'
export const OTP_STATE_KEY = 'simba_otp_state'

export const KEYCHAIN_OPTIONS = {
  accessibility: 'first_unlock_this_device' as const,
  synchronizable: false
}

const KEYCHAIN_FALLBACK_OPTIONS: Array<any> = [
  KEYCHAIN_OPTIONS,
  undefined,
  { accessibility: 'after_first_unlock' as const, synchronizable: false },
  { accessibility: 'when_unlocked' as const, synchronizable: false },
  { synchronizable: true }
]

// =============== Types ===============

export interface Credentials {
  email: string
  otpUrl: string
}

export interface SessionData {
  sak: string
  email: string
  accessToken: string
  authorization: string
  version?: string
  signedInAt: string
}

export interface OtpState {
  lastOtpEpoch: number // Unix seconds when /api/auth/signin/otp was last called
  lastCompletedSlotId?: string // e.g. "2026-12-13@12:00"
}

export type WidgetChromeStyle = 'color' | 'clear'
export type ProgressStyle = 'bar' | 'ring'
export type AppLanguage = 'en' | 'zh'

export type BackgroundThemeId =
  | 'mist_haze'
  | 'warm_paper'
  | 'cool_blue'
  | 'system_default'

export type SchedulePresetId =
  | '00_12_18'
  | '00_12_20'
  | '00_08_16'
  | '00_12'

export interface SchedulePreset {
  id: SchedulePresetId
  hours: number[] // Local hours (0-23), sorted ascending
  labelEn: string
  labelZh: string
}

export const SCHEDULE_PRESETS: SchedulePreset[] = [
  {
    id: '00_12_18',
    hours: [0, 12, 18],
    labelEn: '00:00 · 12:00 · 18:00 (3x/day)',
    labelZh: '00:00 · 12:00 · 18:00（每日 3 次）'
  },
  {
    id: '00_12_20',
    hours: [0, 12, 20],
    labelEn: '00:00 · 12:00 · 20:00 (3x/day)',
    labelZh: '00:00 · 12:00 · 20:00（每日 3 次）'
  },
  {
    id: '00_08_16',
    hours: [0, 8, 16],
    labelEn: '00:00 · 08:00 · 16:00 (Every 8h)',
    labelZh: '00:00 · 08:00 · 16:00（每 8 小时）'
  },
  {
    id: '00_12',
    hours: [0, 12],
    labelEn: '00:00 · 12:00 (2x/day)',
    labelZh: '00:00 · 12:00（每日 2 次）'
  }
]

export const API_REFRESH_OPTIONS = [15, 30, 60]
export const DEFAULT_API_REFRESH_MINUTES = 30
export const DEFAULT_SCHEDULE_PRESET: SchedulePresetId = '00_12_18'
export const OTP_COOLDOWN_SECONDS = 65

export interface Settings {
  hideBalance: boolean
  hideVoice: boolean
  hideSms: boolean
  hiddenAllowances: string[]
  selectedMsisdn: string // '' means primary (first) line
  schedulePreset: SchedulePresetId
  apiRefreshMinutes: number
  widgetChromeStyle: WidgetChromeStyle
  progressStyle: ProgressStyle
  language: AppLanguage
  backgroundTheme: BackgroundThemeId
  maskEmail: boolean
}

export interface CachedUsageRecord {
  data: UsageData
  fetchedAt: string // ISO timestamp
}

export const DEFAULT_SETTINGS: Settings = {
  hideBalance: false,
  hideVoice: false,
  hideSms: false,
  hiddenAllowances: [],
  selectedMsisdn: '',
  schedulePreset: DEFAULT_SCHEDULE_PRESET,
  apiRefreshMinutes: DEFAULT_API_REFRESH_MINUTES,
  widgetChromeStyle: 'color',
  progressStyle: 'bar',
  language: 'en',
  backgroundTheme: 'warm_paper',
  maskEmail: false
}

export const NO_CREDENTIALS_MESSAGE = 'Open SIMBA Usage to configure email & OTP script URL'
export class NoCredentialsError extends Error {
  constructor() {
    super(NO_CREDENTIALS_MESSAGE)
    this.name = 'NoCredentialsError'
  }
}

// =============== Keychain Helpers ===============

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

export function getCredentials(): Credentials | null {
  try {
    const raw = readKeychainRaw(CREDENTIALS_KEY)
    if (!raw) return null
    const c = JSON.parse(raw)
    if (!c || typeof c.email !== 'string' || typeof c.otpUrl !== 'string') return null
    const email = c.email.trim()
    const otpUrl = c.otpUrl.trim()
    if (!email || !otpUrl) return null
    return { email, otpUrl }
  } catch {
    console.error('Failed to read SIMBA credentials')
    return null
  }
}

export function saveCredentials(email: string, otpUrl: string): boolean {
  const e = email.trim()
  const u = otpUrl.trim()
  if (!e || !u) throw new Error('Email and OTP script URL cannot be empty')
  if (!/^https?:\/\//i.test(u)) {
    throw new Error('OTP script URL must start with https:// or http://')
  }
  const old = getCredentials()
  const changed = !old || old.email !== e || old.otpUrl !== u
  const ok = Keychain.set(
    CREDENTIALS_KEY,
    JSON.stringify({ email: e, otpUrl: u }),
    KEYCHAIN_OPTIONS
  )
  if (!ok) throw new Error('Failed to write credentials to Keychain')
  if (changed) {
    clearSessionCache()
    clearCachedUsage()
  }
  return true
}

export function clearCredentials(): void {
  removeKeychainAll(CREDENTIALS_KEY)
  clearSessionCache()
  clearCachedUsage()
  clearOtpState()
}

export function getCachedSession(): SessionData | null {
  try {
    const raw = readKeychainRaw(SESSION_CACHE_KEY)
    if (!raw) return null
    const s = JSON.parse(raw)
    if (!s || !s.accessToken || !s.authorization || !s.sak) return null
    return s as SessionData
  } catch {
    return null
  }
}

export function saveCachedSession(session: SessionData): void {
  try {
    Keychain.set(SESSION_CACHE_KEY, JSON.stringify(session), KEYCHAIN_OPTIONS)
  } catch (e) {
    console.error('Failed to cache SIMBA session:', e)
  }
}

export function clearSessionCache(): void {
  removeKeychainAll(SESSION_CACHE_KEY)
}

// =============== OTP Cooldown & Slot State ===============

export function getOtpState(): OtpState {
  try {
    const raw = Storage.get<any>(OTP_STATE_KEY)
    if (!raw || typeof raw !== 'object') return { lastOtpEpoch: 0 }
    return {
      lastOtpEpoch: Number(raw.lastOtpEpoch) || 0,
      lastCompletedSlotId:
        typeof raw.lastCompletedSlotId === 'string' ? raw.lastCompletedSlotId : undefined
    }
  } catch {
    return { lastOtpEpoch: 0 }
  }
}

export function saveOtpState(state: OtpState): void {
  try {
    Storage.set(OTP_STATE_KEY, {
      lastOtpEpoch: state.lastOtpEpoch,
      lastCompletedSlotId: state.lastCompletedSlotId ?? ''
    })
  } catch {
    // ignore
  }
}

export function clearOtpState(): void {
  try {
    Storage.remove(OTP_STATE_KEY)
  } catch {
    // ignore
  }
}

// =============== Scheduled Slot Helpers ===============

export function getSchedulePreset(id: SchedulePresetId): SchedulePreset {
  return SCHEDULE_PRESETS.find(p => p.id === id) ?? SCHEDULE_PRESETS[0]
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`
}

export function makeSlotId(d: Date): string {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}@${pad2(d.getHours())}:00`
}

export function formatSlotTime(d: Date): string {
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

/**
 * Compute the most recent scheduled slot <= now and the next upcoming slot > now.
 */
export function getScheduleWindow(
  presetId: SchedulePresetId,
  now: Date = new Date()
): {
  currentSlotDate: Date
  currentSlotId: string
  nextSlotDate: Date
  nextSlotTimeLabel: string
} {
  const hours = [...getSchedulePreset(presetId).hours].sort((a, b) => a - b)
  const y = now.getFullYear()
  const m = now.getMonth()
  const day = now.getDate()

  let currentSlotDate: Date | null = null
  let nextSlotDate: Date | null = null

  for (const h of hours) {
    const candidate = new Date(y, m, day, h, 0, 0, 0)
    if (candidate.getTime() <= now.getTime()) {
      currentSlotDate = candidate
    } else if (!nextSlotDate) {
      nextSlotDate = candidate
    }
  }

  if (!currentSlotDate) {
    const lastHour = hours[hours.length - 1]
    currentSlotDate = new Date(y, m, day - 1, lastHour, 0, 0, 0)
  }

  if (!nextSlotDate) {
    const firstHour = hours[0]
    nextSlotDate = new Date(y, m, day + 1, firstHour, 0, 0, 0)
  }

  return {
    currentSlotDate,
    currentSlotId: makeSlotId(currentSlotDate),
    nextSlotDate,
    nextSlotTimeLabel: formatSlotTime(nextSlotDate)
  }
}

// =============== App & Widget Settings ===============

const VALID_THEMES = new Set<BackgroundThemeId>([
  'mist_haze',
  'warm_paper',
  'cool_blue',
  'system_default'
])

const VALID_SCHEDULES = new Set<SchedulePresetId>(SCHEDULE_PRESETS.map(p => p.id))

export function loadSettings(): Settings {
  let raw: any = null
  try {
    raw = Storage.get<any>(SETTINGS_KEY)
  } catch {
    raw = null
  }
  const hidden = Array.isArray(raw?.hiddenAllowances)
    ? raw.hiddenAllowances.filter((x: any) => typeof x === 'string')
    : []
  const minutes = Number(raw?.apiRefreshMinutes)
  const schedulePreset: SchedulePresetId = VALID_SCHEDULES.has(raw?.schedulePreset)
    ? raw.schedulePreset
    : DEFAULT_SCHEDULE_PRESET
  const chromeStyle: WidgetChromeStyle =
    raw?.widgetChromeStyle === 'clear' ? 'clear' : 'color'
  const progressStyle: ProgressStyle =
    raw?.progressStyle === 'ring' ? 'ring' : 'bar'
  const language: AppLanguage = raw?.language === 'zh' ? 'zh' : 'en'
  const theme: BackgroundThemeId = VALID_THEMES.has(raw?.backgroundTheme)
    ? raw.backgroundTheme
    : DEFAULT_SETTINGS.backgroundTheme

  return {
    hideBalance: raw?.hideBalance === true,
    hideVoice: raw?.hideVoice === true,
    hideSms: raw?.hideSms === true,
    hiddenAllowances: Array.from(new Set<string>(hidden)),
    selectedMsisdn: typeof raw?.selectedMsisdn === 'string' ? raw.selectedMsisdn : '',
    schedulePreset,
    apiRefreshMinutes: API_REFRESH_OPTIONS.includes(minutes)
      ? minutes
      : DEFAULT_API_REFRESH_MINUTES,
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
    hiddenAllowances: s.hiddenAllowances,
    selectedMsisdn: s.selectedMsisdn,
    schedulePreset: s.schedulePreset,
    apiRefreshMinutes: s.apiRefreshMinutes,
    widgetChromeStyle: s.widgetChromeStyle,
    progressStyle: s.progressStyle,
    language: s.language,
    backgroundTheme: s.backgroundTheme,
    maskEmail: s.maskEmail
  })
}

export function getKnownAllowances(): string[] {
  try {
    const raw = Storage.get<any>(KNOWN_ALLOWANCES_KEY)
    return Array.isArray(raw) ? raw.filter((x: any) => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function saveKnownAllowances(names: string[]): void {
  Storage.set(KNOWN_ALLOWANCES_KEY, Array.from(new Set(names)))
}

// =============== Local Usage Cache ===============

export function getCachedUsage(): CachedUsageRecord | null {
  try {
    const raw = Storage.get<any>(USAGE_CACHE_KEY)
    if (!raw || !raw.data || !Array.isArray(raw.data.lines)) return null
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
    console.error('Failed to save SIMBA usage cache')
  }
}

export function clearCachedUsage(): void {
  try {
    Storage.remove(USAGE_CACHE_KEY)
  } catch {
    // ignore
  }
}

// =============== Visible Usage Filter ===============

export interface VisibleUsage {
  msisdn: string
  accountNo: string
  cycleName: string
  cycleEndLabel?: string
  balance: { amount: string; rawCents: number; lastUpdated?: string } | null
  dataItems: AllowanceItem[]
  voiceItem: AllowanceItem | null
  smsItem: AllowanceItem | null
  allLinesCount: number
  updatedAt: string
  fetchedAt?: string
  nextSyncLabel?: string
  jwtActive?: boolean
}

export function pickPrimaryLine(data: UsageData, selectedMsisdn: string): LineUsage | null {
  if (!data.lines || data.lines.length === 0) return null
  if (selectedMsisdn) {
    const found = data.lines.find(l => l.msisdn === selectedMsisdn)
    if (found) return found
  }
  return data.lines[0]
}

export function filterUsage(
  data: UsageData,
  settings: Settings,
  meta?: { nextSyncLabel?: string; jwtActive?: boolean }
): VisibleUsage {
  const line = pickPrimaryLine(data, settings.selectedMsisdn)
  const hidden = new Set(settings.hiddenAllowances)

  if (!line) {
    return {
      msisdn: '',
      accountNo: '',
      cycleName: '',
      balance: null,
      dataItems: [],
      voiceItem: null,
      smsItem: null,
      allLinesCount: 0,
      updatedAt: data.updatedAt,
      fetchedAt: data.fetchedAt,
      nextSyncLabel: meta?.nextSyncLabel,
      jwtActive: meta?.jwtActive
    }
  }

  const dataItems = line.dataItems.filter(item => !hidden.has(item.name))
  const voiceItem = !settings.hideVoice && line.voiceItem ? line.voiceItem : null
  const smsItem = !settings.hideSms && line.smsItem ? line.smsItem : null
  const balance = !settings.hideBalance && line.balance ? line.balance : null

  return {
    msisdn: line.msisdn,
    accountNo: line.accountNo,
    cycleName: line.cycleName,
    cycleEndLabel: line.cycleEndLabel,
    balance,
    dataItems,
    voiceItem,
    smsItem,
    allLinesCount: data.lines.length,
    updatedAt: data.updatedAt,
    fetchedAt: data.fetchedAt,
    nextSyncLabel: meta?.nextSyncLabel,
    jwtActive: meta?.jwtActive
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

export function maskPhoneNumber(msisdn: string): string {
  const s = msisdn.trim()
  if (s.length <= 4) return s
  return `${s.slice(0, 2)}****${s.slice(-2)}`
}
