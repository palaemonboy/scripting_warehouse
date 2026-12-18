// 万年历设置、位置与天气缓存、倒数日列表与翻月状态存储层
import type { CountdownItem } from './countdown'

// =============== 存储键 ===============
export const SETTINGS_KEY = 'perpetual_cal_settings_v1'
export const COUNTDOWNS_KEY = 'perpetual_cal_countdowns_v1'
export const MONTH_VIEW_KEY = 'perpetual_cal_month_view_v1'
export const ALMANAC_CACHE_KEY = 'perpetual_cal_almanac_v1'
export const ALMANAC_MONTHS_CACHE_KEY = 'perpetual_cal_almanac_months_v1'
export const OPEN_METEO_CACHE_KEY = 'perpetual_cal_open_meteo_v2'
export const LOCATION_CACHE_KEY = 'perpetual_cal_location_v1'

// 翻到其他月份后保留 10 分钟，超时后自动回当月
export const MONTH_VIEW_KEEP_MS = 10 * 60 * 1000
export const ALMANAC_VIEW_KEEP_MS = 7 * 24 * 60 * 60 * 1000
export const ALMANAC_VIEW_MONTHS = 6

// =============== 样式枚举 ===============

export type SmallStyleId =
  | 'month'
  | 'date'
  | 'weather'
  | 'countdown'
  | 'card'
  | 'birthday'
  | 'neon'
  | 'flip'

export type MediumStyleId = 'week' | 'twoWeek' | 'countdown' | 'card' | 'watermark'

export type LargeStyleId =
  | 'month'
  | 'day'
  | 'week'
  | 'combo'
  | 'minimal'
  | 'watermark'
  | 'countdown'

export type LockCircularStyleId =
  | 'termCountdown'
  | 'weekend'
  | 'termDial'
  | 'nextTerm'
  | 'lunarCircle'
  | 'weekendGlow'

export type LockRectStyleId =
  | 'today'
  | 'monthProgress'
  | 'lunarDate'
  | 'yearOrbit'
  | 'dualDate'
  | 'lunarHero'
  | 'festival'
  | 'page'

export type CountdownLayoutId = 'list' | 'poster' | 'album'
export type WidgetChromeStyle = 'color' | 'clear'
export type BackgroundThemeId = 'mist_haze' | 'warm_paper' | 'cool_blue' | 'system_default'

export interface StyleOption<T extends string> {
  value: T
  label: string
  needs: Array<'almanac' | 'events' | 'weather' | 'countdown' | 'forecast'>
}

export const SMALL_STYLES: StyleOption<SmallStyleId>[] = [
  { value: 'month', label: '月历', needs: ['almanac'] },
  { value: 'date', label: '日期', needs: ['almanac'] },
  { value: 'weather', label: '天气', needs: ['almanac', 'weather'] },
  { value: 'countdown', label: '倒数日', needs: ['countdown'] },
  { value: 'card', label: '卡片', needs: ['almanac'] },
  { value: 'birthday', label: '生日', needs: ['countdown'] },
  { value: 'neon', label: '荧光', needs: [] },
  { value: 'flip', label: '日签', needs: ['almanac'] }
]

export const MEDIUM_STYLES: StyleOption<MediumStyleId>[] = [
  { value: 'week', label: '周历', needs: ['almanac', 'weather'] },
  { value: 'twoWeek', label: '双周历', needs: ['almanac'] },
  { value: 'countdown', label: '倒数日', needs: ['countdown'] },
  { value: 'card', label: '卡片', needs: ['almanac'] },
  { value: 'watermark', label: '水印', needs: ['almanac'] }
]

export const LARGE_STYLES: StyleOption<LargeStyleId>[] = [
  { value: 'month', label: '月历', needs: ['almanac'] },
  { value: 'day', label: '黄历', needs: ['almanac', 'events', 'countdown'] },
  { value: 'week', label: '周历', needs: ['almanac', 'events', 'countdown'] },
  { value: 'combo', label: '综合', needs: ['almanac', 'events', 'forecast'] },
  { value: 'minimal', label: '简约', needs: ['almanac'] },
  { value: 'watermark', label: '水印', needs: ['almanac'] },
  { value: 'countdown', label: '倒数日', needs: ['countdown'] }
]

export const LOCK_CIRCULAR_STYLES: Array<{ value: LockCircularStyleId; label: string }> = [
  { value: 'termCountdown', label: '1 · 节气倒计日' },
  { value: 'weekend', label: '2 · 周末倒计日' },
  { value: 'termDial', label: '3 · 节气轮盘' },
  { value: 'nextTerm', label: '4 · 下个节气' },
  { value: 'lunarCircle', label: '5 · 农历小圆历' },
  { value: 'weekendGlow', label: '6 · 周末微光' }
]

export const LOCK_RECT_STYLES: Array<{ value: LockRectStyleId; label: string }> = [
  { value: 'today', label: '1 · 今日双历' },
  { value: 'monthProgress', label: '2 · 月度轨迹' },
  { value: 'lunarDate', label: '3 · 农历日期' },
  { value: 'yearOrbit', label: '4 · 年历星轨' },
  { value: 'dualDate', label: '5 · 双历日期' },
  { value: 'lunarHero', label: '6 · 农历主角' },
  { value: 'festival', label: '7 · 节日航线' },
  { value: 'page', label: '8 · 双历翻页' }
]

export const COUNTDOWN_LAYOUT_OPTIONS: Array<{
  value: CountdownLayoutId
  label: string
  desc: string
}> = [
  { value: 'list', label: '列表', desc: '紧凑卡片展示名称、日期与天数' },
  { value: 'poster', label: '海报', desc: '渐变海报风格，醒目展示大字天数' },
  { value: 'album', label: '相册', desc: '上方色彩卡片 + 下方浅色数字面板' }
]

export const ACCENT_PRESETS: Array<{ hex: string; name: string }> = [
  { hex: '#DC5760', name: '朱砂红（默认）' },
  { hex: '#FF5A1F', name: '落日橙' },
  { hex: '#0C8CE9', name: '晴空蓝' },
  { hex: '#34A853', name: '竹叶绿' },
  { hex: '#7C5CFC', name: '丁香紫' },
  { hex: '#D9822B', name: '琥珀金' }
]

export interface CalendarSettings {
  smallStyle: SmallStyleId
  mediumStyle: MediumStyleId
  largeStyle: LargeStyleId
  largeMonthShowWeather: boolean
  largeMonthShowEvents: boolean
  lockCircularStyle: LockCircularStyleId
  lockRectStyle: LockRectStyleId
  countdownLayout: CountdownLayoutId
  sundayFirst: boolean
  showAlmanac: boolean
  showCnHolidays: boolean
  showSgHolidays: boolean
  showHkHolidays: boolean
  countdownCalendarName: string
  accentHex: string
  widgetChromeStyle: WidgetChromeStyle
  backgroundTheme: BackgroundThemeId
  refreshMinutes: number
}

export const REFRESH_OPTIONS = [15, 30, 60, 120, 360]

export const DEFAULT_SETTINGS: CalendarSettings = {
  smallStyle: 'month',
  mediumStyle: 'twoWeek',
  largeStyle: 'month',
  largeMonthShowWeather: false,
  largeMonthShowEvents: false,
  lockCircularStyle: 'lunarCircle',
  lockRectStyle: 'today',
  countdownLayout: 'list',
  sundayFirst: false,
  showAlmanac: true,
  showCnHolidays: true,
  showSgHolidays: false,
  showHkHolidays: false,
  countdownCalendarName: '',
  accentHex: '#DC5760',
  widgetChromeStyle: 'color',
  backgroundTheme: 'mist_haze',
  refreshMinutes: 60
}

const VALID_SMALL = new Set<string>(SMALL_STYLES.map(s => s.value))
const VALID_MEDIUM = new Set<string>(MEDIUM_STYLES.map(s => s.value))
const VALID_LARGE = new Set<string>(LARGE_STYLES.map(s => s.value))
const VALID_LOCK_C = new Set<string>(LOCK_CIRCULAR_STYLES.map(s => s.value))
const VALID_LOCK_R = new Set<string>(LOCK_RECT_STYLES.map(s => s.value))
const VALID_THEMES = new Set<BackgroundThemeId>([
  'mist_haze',
  'warm_paper',
  'cool_blue',
  'system_default'
])

export function loadSettings(): CalendarSettings {
  let raw: any = null
  try {
    raw = Storage.get<any>(SETTINGS_KEY)
  } catch {
    raw = null
  }
  const minutes = Number(raw?.refreshMinutes)
  return {
    smallStyle: VALID_SMALL.has(raw?.smallStyle) ? raw.smallStyle : DEFAULT_SETTINGS.smallStyle,
    mediumStyle: VALID_MEDIUM.has(raw?.mediumStyle)
      ? raw.mediumStyle
      : DEFAULT_SETTINGS.mediumStyle,
    largeStyle: VALID_LARGE.has(raw?.largeStyle) ? raw.largeStyle : DEFAULT_SETTINGS.largeStyle,
    largeMonthShowWeather: raw?.largeMonthShowWeather === true,
    largeMonthShowEvents: raw?.largeMonthShowEvents === true,
    lockCircularStyle: VALID_LOCK_C.has(raw?.lockCircularStyle)
      ? raw.lockCircularStyle
      : DEFAULT_SETTINGS.lockCircularStyle,
    lockRectStyle: VALID_LOCK_R.has(raw?.lockRectStyle)
      ? raw.lockRectStyle
      : DEFAULT_SETTINGS.lockRectStyle,
    countdownLayout:
      raw?.countdownLayout === 'poster' || raw?.countdownLayout === 'album'
        ? raw.countdownLayout
        : 'list',
    sundayFirst: raw?.sundayFirst === true,
    showAlmanac: raw?.showAlmanac !== false,
    showCnHolidays: raw?.showCnHolidays !== false,
    showSgHolidays: raw?.showSgHolidays === true,
    showHkHolidays: raw?.showHkHolidays === true,
    countdownCalendarName:
      typeof raw?.countdownCalendarName === 'string' ? raw.countdownCalendarName.trim() : '',
    accentHex:
      typeof raw?.accentHex === 'string' && /^#[0-9A-Fa-f]{6}$/.test(raw.accentHex)
        ? raw.accentHex
        : DEFAULT_SETTINGS.accentHex,
    widgetChromeStyle: raw?.widgetChromeStyle === 'clear' ? 'clear' : 'color',
    backgroundTheme: VALID_THEMES.has(raw?.backgroundTheme)
      ? raw.backgroundTheme
      : DEFAULT_SETTINGS.backgroundTheme,
    refreshMinutes: REFRESH_OPTIONS.includes(minutes) ? minutes : DEFAULT_SETTINGS.refreshMinutes
  }
}

export function saveSettings(s: CalendarSettings): void {
  Storage.set(SETTINGS_KEY, s)
}

// =============== 位置与天气缓存辅助 ===============

export interface SavedLocation {
  latitude: number
  longitude: number
  label: string
  at: number
  manual?: boolean
}

export function getSavedLocation(): SavedLocation | null {
  try {
    const raw = Storage.get<SavedLocation>(LOCATION_CACHE_KEY)
    if (raw && Number.isFinite(raw.latitude) && Number.isFinite(raw.longitude)) {
      return raw
    }
  } catch {
    // ignore
  }
  return null
}

export function saveManualLocation(loc: {
  latitude: number
  longitude: number
  label: string
}): void {
  Storage.set(LOCATION_CACHE_KEY, {
    ...loc,
    at: Date.now(),
    manual: true
  })
  try {
    Storage.remove(OPEN_METEO_CACHE_KEY)
  } catch {
    // ignore
  }
}

export function clearManualLocation(): void {
  try {
    Storage.remove(LOCATION_CACHE_KEY)
    Storage.remove(OPEN_METEO_CACHE_KEY)
  } catch {
    // ignore
  }
}

// =============== 倒数日存储 ===============

export function loadSavedCountdowns(): CountdownItem[] {
  try {
    const raw = Storage.get<any>(COUNTDOWNS_KEY)
    if (!Array.isArray(raw)) return []
    return raw.filter(
      (x: any) => x && typeof x.name === 'string' && typeof x.date === 'string'
    )
  } catch {
    return []
  }
}

export function saveCountdowns(items: CountdownItem[]): void {
  Storage.set(COUNTDOWNS_KEY, items)
}

// =============== 翻月状态（用于大号月历/简约交互翻月） ===============

export interface MonthViewState {
  year: number
  month: number // 1~12
  at: number
}

export function getWidgetViewMonth(today: Date): Date | null {
  try {
    const raw = Storage.get<MonthViewState>(MONTH_VIEW_KEY)
    if (!raw || typeof raw.year !== 'number' || typeof raw.month !== 'number') return null
    const age = Date.now() - Number(raw.at || 0)
    if (age < 0 || age > MONTH_VIEW_KEEP_MS) {
      clearWidgetViewMonth()
      return null
    }
    if (raw.year === today.getFullYear() && raw.month === today.getMonth() + 1) {
      return null
    }
    return new Date(raw.year, raw.month - 1, 1)
  } catch {
    return null
  }
}

export function shiftWidgetViewMonth(deltaMonths: number): void {
  const now = new Date()
  const current = getWidgetViewMonth(now) ?? new Date(now.getFullYear(), now.getMonth(), 1)
  const target = new Date(current.getFullYear(), current.getMonth() + deltaMonths, 1)
  if (target.getFullYear() === now.getFullYear() && target.getMonth() === now.getMonth()) {
    clearWidgetViewMonth()
    return
  }
  Storage.set(MONTH_VIEW_KEY, {
    year: target.getFullYear(),
    month: target.getMonth() + 1,
    at: Date.now()
  })
}

export function clearWidgetViewMonth(): void {
  try {
    Storage.remove(MONTH_VIEW_KEY)
  } catch {
    // ignore
  }
}

// =============== Widget.parameter 样式解析 ===============

export function resolveSmallStyle(
  param: string | undefined,
  fallback: SmallStyleId
): SmallStyleId {
  const p = (param ?? '').trim()
  if (!p) return fallback
  const hit = SMALL_STYLES.find(
    s => s.value.toLowerCase() === p.toLowerCase() || s.label === p
  )
  return hit ? hit.value : fallback
}

export function resolveMediumStyle(
  param: string | undefined,
  fallback: MediumStyleId
): MediumStyleId {
  const p = (param ?? '').trim()
  if (!p) return fallback
  const hit = MEDIUM_STYLES.find(
    s => s.value.toLowerCase() === p.toLowerCase() || s.label === p
  )
  return hit ? hit.value : fallback
}

export function resolveLargeStyle(
  param: string | undefined,
  fallback: LargeStyleId
): LargeStyleId {
  const p = (param ?? '').trim()
  if (!p) return fallback
  const hit = LARGE_STYLES.find(
    s => s.value.toLowerCase() === p.toLowerCase() || s.label === p
  )
  return hit ? hit.value : fallback
}

export function resolveLockCircularStyle(
  param: string | undefined,
  fallback: LockCircularStyleId
): LockCircularStyleId {
  const p = (param ?? '').trim()
  if (!p) return fallback
  const num = Number(p)
  if (Number.isInteger(num) && num >= 1 && num <= LOCK_CIRCULAR_STYLES.length) {
    return LOCK_CIRCULAR_STYLES[num - 1].value
  }
  const hit = LOCK_CIRCULAR_STYLES.find(
    s => s.value.toLowerCase() === p.toLowerCase() || s.label.includes(p)
  )
  return hit ? hit.value : fallback
}

export function resolveLockRectStyle(
  param: string | undefined,
  fallback: LockRectStyleId
): LockRectStyleId {
  const p = (param ?? '').trim()
  if (!p) return fallback
  const num = Number(p)
  if (Number.isInteger(num) && num >= 1 && num <= LOCK_RECT_STYLES.length) {
    return LOCK_RECT_STYLES[num - 1].value
  }
  const hit = LOCK_RECT_STYLES.find(
    s => s.value.toLowerCase() === p.toLowerCase() || s.label.includes(p)
  )
  return hit ? hit.value : fallback
}
