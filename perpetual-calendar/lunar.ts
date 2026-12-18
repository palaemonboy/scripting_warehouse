// 纯本地历法与日期计算引擎：
// - 1900~2100 农历表（已与香港天文台对照表一致，避免系统 ICU 误差）
// - VSOP87 天文算法 24 节气计算（北京时间）
// - 天干地支（年/月/日/时）、生肖、传统公历/农历节日兜底计算

export const DAY_MS = 24 * 60 * 60 * 1000

export const SOLAR_TERMS = [
  '小寒', '大寒', '立春', '雨水', '惊蛰', '春分',
  '清明', '谷雨', '立夏', '小满', '芒种', '夏至',
  '小暑', '大暑', '立秋', '处暑', '白露', '秋分',
  '寒露', '霜降', '立冬', '小雪', '大雪', '冬至'
] as const

export const HEAVENLY_STEMS = '甲乙丙丁戊己庚辛壬癸'
export const EARTHLY_BRANCHES = '子丑寅卯辰巳午未申酉戌亥'
export const ZODIAC_ANIMALS = '鼠牛虎兔龙蛇马羊猴鸡狗猪'
export const WEEKDAY_NAMES = ['日', '一', '二', '三', '四', '五', '六'] as const
export const WEEKDAYS_SHORT = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const
export const MONTHS_EN = [
  'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
  'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'
] as const

export const LUNAR_MONTH_NAMES = [
  '正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '冬', '腊'
] as const

export const LUNAR_DAY_NAMES = [
  '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
  '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
  '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'
] as const

export const EXTRA_FESTIVALS: Record<string, string> = {
  '1-1': '元旦',
  '2-14': '情人节',
  '3-8': '妇女节',
  '4-1': '愚人节',
  '5-1': '劳动节',
  '5-4': '青年节',
  '6-1': '儿童节',
  '8-1': '建军节',
  '9-10': '教师节',
  '10-1': '国庆节',
  '11-11': '光棍节',
  '12-24': '平安夜',
  '12-25': '圣诞节'
}

export const LUNAR_FESTIVALS: Record<string, string> = {
  '1-1': '春节',
  '1-15': '元宵节',
  '2-2': '龙抬头',
  '5-5': '端午节',
  '7-7': '七夕',
  '7-15': '中元节',
  '8-15': '中秋节',
  '9-9': '重阳节',
  '12-8': '腊八节',
  '12-23': '小年'
}

export const FIXED_HOLIDAYS = [
  { name: '元旦节', month: 1, day: 1 },
  { name: '劳动节', month: 5, day: 1 },
  { name: '国庆节', month: 10, day: 1 }
] as const

export const LUNAR_HOLIDAYS = ['除夕', '春节', '清明', '清明节', '端午节', '中秋节']

export interface LockFestivalDef {
  name: string
  solar?: [number, number]
  lunar?: [number, number]
  offset?: number
  term?: string
}

export const LOCK_FESTIVALS: LockFestivalDef[] = [
  { name: '元旦', solar: [1, 1] },
  { name: '除夕', lunar: [1, 1], offset: -1 },
  { name: '春节', lunar: [1, 1] },
  { name: '元宵节', lunar: [1, 15] },
  { name: '清明节', term: '清明' },
  { name: '劳动节', solar: [5, 1] },
  { name: '端午节', lunar: [5, 5] },
  { name: '七夕', lunar: [7, 7] },
  { name: '中秋节', lunar: [8, 15] },
  { name: '国庆节', solar: [10, 1] },
  { name: '重阳节', lunar: [9, 9] },
  { name: '腊八节', lunar: [12, 8] }
]

// =============== 日期基础工具 ===============

export const pad2 = (n: number): string => String(n).padStart(2, '0')

export const startOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate())

export const addDays = (date: Date, count: number): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate() + count)

export const dateKey = (date: Date): string =>
  `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`

export const isoDateKey = (date: Date): string =>
  `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`

export function diffDays(a: Date, b: Date): number {
  const ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())
  const ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())
  return Math.round((ua - ub) / DAY_MS)
}

export const timeText = (date: Date): string =>
  `${pad2(date.getHours())}:${pad2(date.getMinutes())}`

export function weekNumber(date: Date, sundayFirst: boolean): number {
  if (sundayFirst) {
    const firstDay = new Date(date.getFullYear(), 0, 1)
    return Math.floor((diffDays(date, firstDay) + firstDay.getDay()) / 7) + 1
  }
  const thursday = addDays(date, 3 - ((date.getDay() + 6) % 7))
  return Math.floor(diffDays(thursday, new Date(thursday.getFullYear(), 0, 4)) / 7) + 1
}

export function dayOfYear(date: Date): { day: number; total: number } {
  const start = new Date(date.getFullYear(), 0, 1)
  const next = new Date(date.getFullYear() + 1, 0, 1)
  return {
    day: diffDays(date, start) + 1,
    total: diffDays(next, start)
  }
}

export function hourGanzhi(dayGanzhi: string | undefined, hour: number): string {
  const stem = HEAVENLY_STEMS.indexOf(`${dayGanzhi ?? ''}`[0])
  if (stem < 0) return ''
  const branch = Math.floor((hour + 1) / 2) % 12
  const dayStem = hour === 23 ? stem + 1 : stem
  return `${HEAVENLY_STEMS[((dayStem % 5) * 2 + branch) % 10]}${EARTHLY_BRANCHES[branch]}`
}

// 离线计算日干支（以 1900-01-31 为甲辰日基准，验证过与万年历完全一致）
export function calcDayGanzhi(date: Date): string {
  const base = Date.UTC(1900, 0, 31)
  const curr = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  const days = Math.round((curr - base) / DAY_MS)
  // 1900-01-31 = 甲辰 (干0, 支4 => idx 40)
  const idx = (((days + 40) % 60) + 60) % 60
  return `${HEAVENLY_STEMS[idx % 10]}${EARTHLY_BRANCHES[idx % 12]}`
}

export function calcYearGanzhi(lunarYear: number): { gzYear: string; animal: string } {
  const idx = (((lunarYear - 4) % 60) + 60) % 60
  return {
    gzYear: `${HEAVENLY_STEMS[idx % 10]}${EARTHLY_BRANCHES[idx % 12]}`,
    animal: ZODIAC_ANIMALS[idx % 12]
  }
}

export function calcMonthGanzhi(lunarYear: number, lunarMonth: number): string {
  const yearStem = (((lunarYear - 4) % 10) + 10) % 10
  // 正月建寅 (支2)；五虎遁年起月：甲己之年丙作首
  const firstMonthStem = ((yearStem % 5) * 2 + 2) % 10
  const mOffset = Math.max(0, lunarMonth - 1)
  return `${HEAVENLY_STEMS[(firstMonthStem + mOffset) % 10]}${EARTHLY_BRANCHES[(2 + mOffset) % 12]}`
}

// =============== 1900~2100 农历表（香港天文台校对） ===============

const LUNAR_INFO: number[] = [
  0x04bd8, 0x04ae0, 0x0a570, 0x054d5, 0x0d260, 0x0d950, 0x16554, 0x056a0, 0x09ad0, 0x055d2,
  0x04ae0, 0x0a5b6, 0x0a4d0, 0x0d250, 0x1d255, 0x0b540, 0x0d6a0, 0x0ada2, 0x095b0, 0x14977,
  0x04970, 0x0a4b0, 0x0b4b5, 0x06a50, 0x06d40, 0x1ab54, 0x02b60, 0x09570, 0x052f2, 0x04970,
  0x06566, 0x0d4a0, 0x0ea50, 0x16a95, 0x05ad0, 0x02b60, 0x186e3, 0x092e0, 0x1c8d7, 0x0c950,
  0x0d4a0, 0x1d8a6, 0x0b550, 0x056a0, 0x1a5b4, 0x025d0, 0x092d0, 0x0d2b2, 0x0a950, 0x0b557,
  0x06ca0, 0x0b550, 0x15355, 0x04da0, 0x0a5b0, 0x14573, 0x052b0, 0x0a9a8, 0x0e950, 0x06aa0,
  0x0aea6, 0x0ab50, 0x04b60, 0x0aae4, 0x0a570, 0x05260, 0x0f263, 0x0d950, 0x05b57, 0x056a0,
  0x096d0, 0x04dd5, 0x04ad0, 0x0a4d0, 0x0d4d4, 0x0d250, 0x0d558, 0x0b540, 0x0b6a0, 0x195a6,
  0x095b0, 0x049b0, 0x0a974, 0x0a4b0, 0x0b27a, 0x06a50, 0x06d40, 0x0af46, 0x0ab60, 0x09570,
  0x04af5, 0x04970, 0x064b0, 0x074a3, 0x0ea50, 0x06b58, 0x05ac0, 0x0ab60, 0x096d5, 0x092e0,
  0x0c960, 0x0d954, 0x0d4a0, 0x0da50, 0x07552, 0x056a0, 0x0abb7, 0x025d0, 0x092d0, 0x0cab5,
  0x0a950, 0x0b4a0, 0x0baa4, 0x0ad50, 0x055d9, 0x04ba0, 0x0a5b0, 0x15176, 0x052b0, 0x0a930,
  0x07954, 0x06aa0, 0x0ad50, 0x05b52, 0x04b60, 0x0a6e6, 0x0a4e0, 0x0d260, 0x0ea65, 0x0d530,
  0x05aa0, 0x076a3, 0x096d0, 0x04afb, 0x04ad0, 0x0a4d0, 0x1d0b6, 0x0d250, 0x0d520, 0x0dd45,
  0x0b5a0, 0x056d0, 0x055b2, 0x049b0, 0x0a577, 0x0a4b0, 0x0aa50, 0x1b255, 0x06d20, 0x0ada0,
  0x14b63, 0x09370, 0x049f8, 0x04970, 0x064b0, 0x168a6, 0x0ea50, 0x06aa0, 0x1a6c4, 0x0aae0,
  0x092e0, 0x0d2e3, 0x0c960, 0x0d557, 0x0d4a0, 0x0da50, 0x05d55, 0x056a0, 0x0a6d0, 0x055d4,
  0x052d0, 0x0a9b8, 0x0a950, 0x0b4a0, 0x0b6a6, 0x0ad50, 0x055a0, 0x0aba4, 0x0a5b0, 0x052b0,
  0x0b273, 0x06930, 0x07337, 0x06aa0, 0x0ad50, 0x14b55, 0x04b60, 0x0a570, 0x054e4, 0x0d160,
  0x0e968, 0x0d520, 0x0daa0, 0x16aa6, 0x056d0, 0x04ae0, 0x0a9d4, 0x0a2d0, 0x0d150, 0x0f252,
  0x0d520
]

export interface LunarMonthInfo {
  month: number
  leap: boolean
  days: number
}

export interface LunarDate {
  year: number
  month: number
  day: number
  leap: boolean
}

export function lunarMonths(year: number): LunarMonthInfo[] {
  const info = LUNAR_INFO[year - 1900]
  if (info == null) return []
  const leapMonth = info & 0xf
  const list: LunarMonthInfo[] = []
  for (let month = 1; month <= 12; month++) {
    list.push({ month, leap: false, days: info & (0x10000 >> month) ? 30 : 29 })
    if (month === leapMonth) {
      list.push({ month, leap: true, days: info & 0x10000 ? 30 : 29 })
    }
  }
  return list
}

export function lunarToSolar(
  year: number,
  month: number,
  day: number,
  leap = false
): { date: Date; month: number; day: number; leap: boolean } | null {
  const months = lunarMonths(year)
  const target =
    months.find(item => item.month === month && item.leap === !!leap) ??
    months.find(item => item.month === month && !item.leap)
  if (!target) return null
  let offset = 0
  for (let y = 1900; y < year; y++) {
    lunarMonths(y).forEach(item => {
      offset += item.days
    })
  }
  for (const item of months) {
    if (item === target) break
    offset += item.days
  }
  const actualDay = Math.min(Math.max(day, 1), target.days)
  return {
    date: new Date(1900, 0, 31 + offset + actualDay - 1),
    month: target.month,
    day: actualDay,
    leap: target.leap
  }
}

export function solarToLunar(date: Date): LunarDate | null {
  let offset = Math.round(
    (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(1900, 0, 31)) /
      86400000
  )
  if (offset < 0) return null
  for (let year = 1900; year <= 2100; year++) {
    for (const item of lunarMonths(year)) {
      if (offset < item.days) {
        return { year, month: item.month, day: offset + 1, leap: item.leap }
      }
      offset -= item.days
    }
  }
  return null
}

export function lunarMonthLabel(lunar: { month: number; leap?: boolean }): string {
  return `${lunar.leap ? '闰' : ''}${LUNAR_MONTH_NAMES[lunar.month - 1]}月`
}

export function lunarDayLabel(lunar: { day: number }): string {
  return LUNAR_DAY_NAMES[lunar.day - 1] ?? ''
}

export function lunarDateText(lunar: { month: number; day: number; leap?: boolean }): string {
  return `${lunarMonthLabel(lunar)}${lunarDayLabel(lunar)}`
}

// =============== VSOP87 24 节气天文计算 ===============

const VSOP_EARTH_L: number[][][] = [
  '175347046 0 0,3341656 4.6692568 6283.07585,34894 4.6261 12566.1517,3497 2.7441 5753.3849,3418 2.8289 3.5231,3136 3.6277 77713.7715,2676 4.4181 7860.4194,2343 6.1352 3930.2097,1324 0.7425 11506.7698,1273 2.0371 529.691,1199 1.1096 1577.3435,990 5.233 5884.927,902 2.045 26.298,857 3.508 398.149,780 1.179 5223.694,753 2.533 5507.553,505 4.583 18849.228,492 4.205 775.523,357 2.92 0.067,317 5.849 11790.629,284 1.899 796.298,271 0.315 10977.079,243 0.345 5486.778,206 4.806 2544.314,205 1.869 5573.143,202 2.458 6069.777,156 0.833 213.299,132 3.411 2942.463,126 1.083 20.775,115 0.645 0.98,103 0.636 4694.003,102 0.976 15720.839,102 4.267 7.114,99 6.21 2146.17,98 0.68 155.42,86 5.98 161000.69,85 1.3 6275.96,85 3.67 71430.7,80 1.81 17260.15,79 3.04 12036.46,75 1.76 5088.63,74 3.5 3154.69,74 4.68 801.82,70 0.83 9437.76,62 3.98 8827.39,61 1.82 7084.9,57 2.78 6286.6,56 4.39 14143.5,56 3.47 6279.55,52 0.19 12139.55,52 1.33 1748.02,51 0.28 5856.48,49 0.49 1194.45,41 5.37 8429.24,41 2.4 19651.05,39 6.17 10447.39,37 6.04 10213.29,37 2.57 1059.38,36 1.71 2352.87,36 1.78 6812.77,33 0.59 17789.85,30 0.44 83996.85,30 2.74 1349.87,25 3.16 4690.48',
  '628331966747 0 0,206059 2.678235 6283.07585,4303 2.6351 12566.1517,425 1.59 3.523,119 5.796 26.298,109 2.966 1577.344,93 2.59 18849.23,72 1.14 529.69,68 1.87 398.15,67 4.41 5507.55,59 2.89 5223.69,56 2.17 155.42,45 0.4 796.3,36 0.47 775.52,29 2.65 7.11,21 5.34 0.98,19 1.85 5486.78,19 4.97 213.3,17 2.99 6275.96,16 0.03 2544.31,16 1.43 2146.17,15 1.21 10977.08,12 2.83 1748.02,12 3.26 5088.63,12 5.27 1194.45,12 2.08 4694,11 0.77 553.57,10 1.3 6286.6,10 4.24 1349.87,9 2.7 242.73,9 5.64 951.72,8 5.3 2352.87,6 2.65 9437.76,6 4.67 4690.48',
  '52919 0 0,8720 1.0721 6283.0758,309 0.867 12566.152,27 0.05 3.52,16 5.19 26.3,16 3.68 155.42,10 0.76 18849.23,9 2.06 77713.77,7 0.83 775.52,5 4.66 1577.34,4 1.03 7.11,4 3.44 5573.14,3 5.14 796.3,3 6.05 5507.55,3 1.19 242.73,3 6.12 529.69,3 0.31 398.15,3 2.28 553.57,2 4.38 5223.69,2 3.75 0.98',
  '289 5.844 6283.076,35 0 0,17 5.49 12566.15,3 5.2 155.42,1 4.72 3.52,1 5.3 18849.23,1 5.97 242.73',
  '114 3.142 0,8 4.13 6283.08,1 3.84 12566.15',
  '1 3.14 0'
].map(text => text.split(',').map(term => term.split(' ').map(Number)))

function sunLongitude(jde: number): number {
  const rad = Math.PI / 180
  const tau = (jde - 2451545) / 365250
  const T = tau * 10
  const L =
    VSOP_EARTH_L.reduce(
      (total, terms, power) =>
        total +
        terms.reduce((sum, [a, b, c]) => sum + a * Math.cos(b + c * tau), 0) *
          Math.pow(tau, power),
      0
    ) / 1e8
  const omega = (125.04452 - 1934.136261 * T) * rad
  const sunMean = (280.4665 + 36000.7698 * T) * rad
  const moonMean = (218.3165 + 481267.8813 * T) * rad
  const nutation =
    -17.2 * Math.sin(omega) -
    1.32 * Math.sin(2 * sunMean) -
    0.23 * Math.sin(2 * moonMean) +
    0.21 * Math.sin(2 * omega)
  const degrees = L / rad + 180 + (nutation - 0.09033 - 20.4898) / 3600
  return ((degrees % 360) + 360) % 360
}

function deltaT(year: number): number {
  const t = year - 2000
  if (year < 2005) return 64
  if (year < 2050) return 62.92 + 0.32217 * t + 0.005589 * t * t
  const u = (year - 1820) / 100
  return -20 + 32 * u * u - 0.5628 * (2150 - year)
}

export interface SolarTermEntry {
  name: string
  date: Date
}

const solarTermCache: Record<number, SolarTermEntry[]> = {}

export function solarTermsOfYear(year: number): SolarTermEntry[] {
  if (solarTermCache[year]) return solarTermCache[year]
  const jan0 = Date.UTC(year, 0, 0) / 86400000 + 2440587.5
  solarTermCache[year] = SOLAR_TERMS.map((name, index) => {
    const target = (285 + index * 15) % 360
    let jde = jan0 + 5.5 + index * 15.22
    for (let step = 0; step < 8; step++) {
      const diff = ((target - sunLongitude(jde) + 540) % 360) - 180
      jde += (diff * 365.2422) / 360
      if (Math.abs(diff) < 1e-7) break
    }
    const beijing = new Date((jde - 2440587.5) * 86400000 - deltaT(year) * 1000 + 8 * 3600000)
    return {
      name,
      date: new Date(beijing.getUTCFullYear(), beijing.getUTCMonth(), beijing.getUTCDate())
    }
  })
  return solarTermCache[year]
}

export function getSolarTermOnDate(date: Date): string | null {
  const terms = solarTermsOfYear(date.getFullYear())
  const k = dateKey(date)
  const hit = terms.find(t => dateKey(t.date) === k)
  return hit ? hit.name : null
}

export function getTermContext(today: Date): {
  currentTerm: SolarTermEntry | null
  nextTerm: { name: string; date: Date; days: number } | null
} {
  const y = today.getFullYear()
  const all = [...solarTermsOfYear(y - 1), ...solarTermsOfYear(y), ...solarTermsOfYear(y + 1)]
  const t0 = startOfDay(today).getTime()
  let currentTerm: SolarTermEntry | null = null
  let nextTerm: { name: string; date: Date; days: number } | null = null
  for (const term of all) {
    const ms = term.date.getTime()
    if (ms <= t0) {
      currentTerm = term
    } else if (!nextTerm) {
      nextTerm = { name: term.name, date: term.date, days: diffDays(term.date, today) }
    }
  }
  if (currentTerm && diffDays(today, currentTerm.date) === 0) {
    nextTerm = { name: currentTerm.name, date: currentTerm.date, days: 0 }
  }
  return { currentTerm, nextTerm }
}

export function getOfflineDayMeta(date: Date): {
  lunar: LunarDate | null
  lunarText: string
  lunarDay: string
  lunarMonth: string
  sub: string
  subKind: 'lunar' | 'festival' | 'term'
  gzYear: string
  gzMonth: string
  gzDay: string
  animal: string
} {
  const lunar = solarToLunar(date)
  const lunarText = lunar ? lunarDateText(lunar) : ''
  const lunarMonth = lunar ? lunarMonthLabel(lunar) : ''
  const lunarDay = lunar ? (lunar.day === 1 ? lunarMonth : lunarDayLabel(lunar)) : ''

  const term = getSolarTermOnDate(date)
  let festival = EXTRA_FESTIVALS[`${date.getMonth() + 1}-${date.getDate()}`] ?? ''
  if (!festival && lunar && !lunar.leap) {
    // 除夕判断：明天是正月初一
    const tomorrowLunar = solarToLunar(addDays(date, 1))
    if (tomorrowLunar && tomorrowLunar.month === 1 && tomorrowLunar.day === 1 && !tomorrowLunar.leap) {
      festival = '除夕'
    } else {
      festival = LUNAR_FESTIVALS[`${lunar.month}-${lunar.day}`] ?? ''
    }
  }

  let sub = lunarDay
  let subKind: 'lunar' | 'festival' | 'term' = 'lunar'
  if (festival) {
    sub = festival
    subKind = 'festival'
  } else if (term) {
    sub = term
    subKind = 'term'
  }

  const yr = lunar ? calcYearGanzhi(lunar.year) : calcYearGanzhi(date.getFullYear())
  const gzMonth = lunar ? calcMonthGanzhi(lunar.year, lunar.month) : ''
  const gzDay = calcDayGanzhi(date)

  return {
    lunar,
    lunarText,
    lunarDay,
    lunarMonth,
    sub,
    subKind,
    gzYear: yr.gzYear,
    gzMonth,
    gzDay,
    animal: yr.animal
  }
}

export function getNextLockFestival(today: Date): { name: string; days: number; date: Date } {
  const t0 = startOfDay(today)
  const y = t0.getFullYear()
  const candidates: Array<{ name: string; days: number; date: Date }> = []

  for (const f of LOCK_FESTIVALS) {
    if (f.solar) {
      for (const yr of [y, y + 1]) {
        const d = new Date(yr, f.solar[0] - 1, f.solar[1])
        const days = diffDays(d, t0)
        if (days >= 0) {
          candidates.push({ name: f.name, days, date: d })
          break
        }
      }
    } else if (f.term) {
      for (const yr of [y, y + 1]) {
        const hit = solarTermsOfYear(yr).find(t => t.name === f.term)
        if (hit) {
          const days = diffDays(hit.date, t0)
          if (days >= 0) {
            candidates.push({ name: f.name, days, date: hit.date })
            break
          }
        }
      }
    } else if (f.lunar) {
      const ly = solarToLunar(t0)?.year ?? y
      for (const yr of [ly, ly + 1]) {
        const res = lunarToSolar(yr, f.lunar[0], f.lunar[1], false)
        if (res) {
          const d = f.offset ? addDays(res.date, f.offset) : res.date
          const days = diffDays(d, t0)
          if (days >= 0) {
            candidates.push({ name: f.name, days, date: d })
            break
          }
        }
      }
    }
  }

  candidates.sort((a, b) => a.days - b.days)
  return candidates[0] ?? { name: '元旦', days: 0, date: t0 }
}

export function daysToWeekend(today: Date): number {
  const wd = today.getDay()
  if (wd === 0 || wd === 6) return 0
  return 6 - wd
}
