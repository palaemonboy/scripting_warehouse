// 万年历数据层：百度黄历/调休（带离线农历兜底）、Apple 日历日程、Open-Meteo 免费天气、倒数日聚合
import {
  buildCountdown,
  sortCountdowns,
  type ComputedCountdown
} from './countdown'
import {
  loadHkHolidays,
  loadSgHolidays,
  type RegionalHoliday
} from './holidays'
import {
  addDays,
  dateKey,
  diffDays,
  EXTRA_FESTIVALS,
  FIXED_HOLIDAYS,
  getOfflineDayMeta,
  hourGanzhi,
  LUNAR_HOLIDAYS,
  pad2,
  SOLAR_TERMS,
  startOfDay,
  timeText,
  WEEKDAY_NAMES,
  weekNumber
} from './lunar'
import {
  ALMANAC_CACHE_KEY,
  ALMANAC_MONTHS_CACHE_KEY,
  ALMANAC_VIEW_KEEP_MS,
  ALMANAC_VIEW_MONTHS,
  getSavedLocation,
  loadSavedCountdowns,
  LOCATION_CACHE_KEY,
  OPEN_METEO_CACHE_KEY,
  type CalendarSettings,
  type SavedLocation
} from './settings'

// =============== Open-Meteo WMO 天气代码映射（免费免 Key） ===============

function mapWmoWeather(code: number, isDay = true): { emoji: string; text: string } {
  switch (code) {
    case 0:
      return { emoji: isDay ? '☀️' : '🌙', text: '晴' }
    case 1:
      return { emoji: isDay ? '🌤️' : '🌙', text: '晴间多云' }
    case 2:
      return { emoji: isDay ? '⛅️' : '☁️', text: '多云' }
    case 3:
      return { emoji: '☁️', text: '阴' }
    case 45:
    case 48:
      return { emoji: '🌫️', text: '雾' }
    case 51:
    case 53:
    case 55:
      return { emoji: '🌦️', text: '毛毛雨' }
    case 56:
    case 57:
      return { emoji: '🌧️', text: '冻毛毛雨' }
    case 61:
      return { emoji: '🌦️', text: '小雨' }
    case 63:
      return { emoji: '🌧️', text: '中雨' }
    case 65:
      return { emoji: '🌧️', text: '大雨' }
    case 66:
    case 67:
      return { emoji: '🌧️', text: '冻雨' }
    case 71:
      return { emoji: '🌨️', text: '小雪' }
    case 73:
      return { emoji: '🌨️', text: '中雪' }
    case 75:
    case 77:
      return { emoji: '❄️', text: '大雪' }
    case 80:
      return { emoji: '🌦️', text: '阵雨' }
    case 81:
      return { emoji: '🌧️', text: '中阵雨' }
    case 82:
      return { emoji: '⛈️', text: '强阵雨' }
    case 85:
    case 86:
      return { emoji: '🌨️', text: '阵雪' }
    case 95:
      return { emoji: '⛈️', text: '雷阵雨' }
    case 96:
    case 99:
      return { emoji: '⛈️', text: '雷暴冰雹' }
    default:
      return { emoji: '☁️', text: '多云' }
  }
}

// =============== 类型 ===============

export interface RawAlmanacDay {
  y: number
  m: number
  d: number
  lm?: string
  ld?: string
  gy?: string
  gm?: string
  gd?: string
  an?: string
  suit?: string
  avoid?: string
  term?: string
  status?: number | string
}

export interface DayCell {
  date: Date
  key: string
  day: string
  inMonth: boolean
  isToday: boolean
  status: number // 中国大陆：0 普通, 1 放假(休), 2 调休上班(班)
  sgHoliday?: RegionalHoliday | null
  hkHoliday?: RegionalHoliday | null
  badgeText: string // 右上角角标：'sg' | 'hk' | '休' | '班' | ''
  badgeKind: 'sg' | 'hk' | 'cn_rest' | 'cn_work' | 'none'
  rest: boolean
  lunarText: string
  sub: string
  subKind: 'lunar' | 'festival' | 'term' | 'sg' | 'hk'
  lunarDay: string
  lunarMonth: string
  yearText: string
  ganzhiText: string
  suit: string[]
  avoid: string[]
}

export interface AgendaItem {
  title: string
  color: string
  timeText: string
  dayText: string
  endText: string
  durationText: string // 例如 "全天" 或 "09:00 - 10:30"
  dateKey: string
  sortKey: number
}

export interface WeatherDay {
  label: string
  emoji: string
  text: string
  min: number
  max: number
}

export interface DailyWeatherCell {
  emoji: string
  text: string
  min: number
  max: number
}

export interface ForecastData {
  location: string
  currentTemp: number
  emoji: string
  skyText: string
  days: Array<{
    label: string
    weekday: string
    emoji: string
    text: string
    min: number
    max: number
  }>
  dailyByKey: Record<string, DailyWeatherCell>
}

export interface CalendarData {
  now: Date
  today: Date
  viewMonth: Date | null
  todayInfo: DayCell
  weekdayText: string
  weekNumber: number
  weekTitles: Array<{ text: string; weekend: boolean }>
  weeks: (count: number) => DayCell[][]
  monthWeeks: DayCell[][]
  dayLookup: Record<string, DayCell>
  nextHoliday: { name: string; days: number }
  upcoming: {
    festival: { name: string; days: number } | null
    term: { name: string; days: number } | null
  }
  weather: WeatherDay[] | { error: string } | null
  forecast: ForecastData | { error: string } | null
  countdowns: ComputedCountdown[]
  agenda: AgendaItem[]
  allEvents: Array<{
    title: string
    start: Date
    end: Date
    allDay: boolean
    color: string
  }>
}

// =============== 百度黄历 API + 缓存 ===============

async function fetchBaiduAlmanacDays(monthDate: Date): Promise<RawAlmanacDay[]> {
  const url = `https://opendata.baidu.com/data/inner?tn=reserved_all_res_tn&type=json&resource_id=52109&query=${monthDate.getFullYear()}%E5%B9%B4${monthDate.getMonth() + 1}%E6%9C%88&apiType=yearMonthData`
  const res = await fetch(url, {
    method: 'GET',
    timeout: 12,
    headers: { Accept: 'application/json' }
  })
  const text = await res.text()
  const json = JSON.parse(text)
  const almanac = json?.Result?.[0]?.DisplayData?.resultData?.tplData?.data?.almanac ?? []
  if (json?.ResultCode != 0 || !Array.isArray(almanac) || almanac.length === 0) {
    throw new Error('万年历接口未返回有效数据')
  }
  return almanac.map((item: any) => ({
    y: Number(item.year),
    m: Number(item.month),
    d: Number(item.day),
    lm: item.lMonth,
    ld: item.lDate,
    gy: item.gzYear,
    gm: item.gzMonth,
    gd: item.gzDate,
    an: item.animal,
    suit: item.suit,
    avoid: item.avoid,
    term: item.term,
    status: item.status
  }))
}

interface ParsedAlmanac {
  lunarText: string
  sub: string
  subKind: 'lunar' | 'festival' | 'term'
  lunarDay: string
  lunarMonth: string
  ganzhi: { year: string; month: string; day: string } | null
  animal: string
  suit: string[]
  avoid: string[]
  status: number
}

function buildAlmanacMap(days: RawAlmanacDay[]): Map<string, ParsedAlmanac> {
  const map = new Map<string, ParsedAlmanac>()
  const splitList = (text: any): string[] =>
    `${text ?? ''}`
      .split('.')
      .map(w => w.trim())
      .filter(w => w.length > 0)

  const solarSet = new Set<string>(SOLAR_TERMS)
  days.forEach(item => {
    const rawTerm = `${item.term ?? ''}`.trim().split(/\s+/)[0] ?? ''
    const name = rawTerm || EXTRA_FESTIVALS[`${item.m}-${item.d}`] || ''
    const showName = name.length > 0 && name.length <= 4
    const lm = `${item.lm ?? ''}`
    const ld = `${item.ld ?? ''}`
    map.set(`${item.y}-${item.m}-${item.d}`, {
      lunarText: lm && ld ? `${lm}月${ld}` : '',
      sub: showName ? name : ld === '初一' ? `${lm}月` : ld,
      subKind: showName ? (solarSet.has(name) ? 'term' : 'festival') : 'lunar',
      lunarDay: ld === '初一' ? `${lm}月` : ld,
      lunarMonth: lm ? `${lm}月` : '',
      ganzhi: item.gd
        ? { year: `${item.gy ?? ''}`, month: `${item.gm ?? ''}`, day: `${item.gd ?? ''}` }
        : null,
      animal: `${item.an ?? ''}`,
      suit: splitList(item.suit),
      avoid: splitList(item.avoid),
      status: Number(item.status) || 0
    })
  })
  return map
}

async function loadAlmanacForToday(today: Date, forceRefresh = false): Promise<Map<string, ParsedAlmanac>> {
  const monthKey = `${today.getFullYear()}-${today.getMonth() + 1}`
  let cache: any = null
  try {
    cache = Storage.get<any>(ALMANAC_CACHE_KEY)
  } catch {
    cache = null
  }
  const usable = Array.isArray(cache?.days) && cache.days.length > 0
  if (!forceRefresh && usable && cache.month === monthKey && cache.fetchDay === dateKey(today)) {
    return buildAlmanacMap(cache.days)
  }
  try {
    const days = await fetchBaiduAlmanacDays(today)
    Storage.set(ALMANAC_CACHE_KEY, { month: monthKey, fetchDay: dateKey(today), days })
    return buildAlmanacMap(days)
  } catch (e) {
    console.error('黄历拉取失败，使用缓存/离线历法:', e)
    return buildAlmanacMap(usable ? cache.days : [])
  }
}

async function loadAlmanacForMonth(monthDate: Date): Promise<Map<string, ParsedAlmanac>> {
  const key = `${monthDate.getFullYear()}-${monthDate.getMonth() + 1}`
  let cache: Record<string, { at: number; days: RawAlmanacDay[] }> = {}
  try {
    cache = Storage.get<any>(ALMANAC_MONTHS_CACHE_KEY) ?? {}
  } catch {
    cache = {}
  }
  const saved = cache[key]
  const usable = Array.isArray(saved?.days) && saved.days.length > 0
  const age = Date.now() - Number(saved?.at ?? 0)
  if (usable && age >= 0 && age < ALMANAC_VIEW_KEEP_MS) {
    return buildAlmanacMap(saved.days)
  }
  try {
    const days = await fetchBaiduAlmanacDays(monthDate)
    const others = Object.entries(cache)
      .filter(([k, v]) => k !== key && Array.isArray(v?.days))
      .sort((a, b) => Number(b[1].at) - Number(a[1].at))
      .slice(0, ALMANAC_VIEW_MONTHS - 1)
    const nextCache: Record<string, { at: number; days: RawAlmanacDay[] }> = {
      [key]: { at: Date.now(), days }
    }
    others.forEach(([k, v]) => {
      nextCache[k] = v
    })
    Storage.set(ALMANAC_MONTHS_CACHE_KEY, nextCache)
    return buildAlmanacMap(days)
  } catch {
    return buildAlmanacMap(usable ? saved.days : [])
  }
}

// =============== 系统日历日程（Scripting 原生 CalendarEvent） ===============

function normalizeColor(c: any): string {
  if (typeof c === 'string' && c.trim()) return c.trim()
  if (c && typeof c.hex === 'string') return c.hex.startsWith('#') ? c.hex : `#${c.hex}`
  return '#0C8CE9'
}

async function loadCalendarEvents(
  from: Date,
  to: Date
): Promise<
  Array<{
    title: string
    start: Date
    end: Date
    allDay: boolean
    color: string
  }>
> {
  try {
    const events = await CalendarEvent.getAll(from, to)
    if (!Array.isArray(events)) return []
    return events.map(ev => ({
      title: `${ev.title ?? ''}`.trim() || '（无标题）',
      start: new Date(ev.startDate),
      end: new Date(ev.endDate),
      allDay: !!ev.isAllDay,
      color: normalizeColor(ev.calendar?.color)
    }))
  } catch (e) {
    console.error('读取系统日历失败（可能未授权）:', e)
    return []
  }
}

function buildAgenda(
  events: Array<{
    title: string
    start: Date
    end: Date
    allDay: boolean
    color: string
  }>,
  now: Date
): AgendaItem[] {
  const today = startOfDay(now)
  const limit = addDays(today, 8)
  return events
    .filter(ev => ev.end.getTime() > now.getTime() && ev.start.getTime() < limit.getTime())
    .map(ev => {
      const startsBefore = ev.start.getTime() < today.getTime()
      const day = startsBefore ? today : startOfDay(ev.start)
      const wholeDay = ev.allDay || startsBefore
      const offset = diffDays(day, today)
      let endText = ''
      let durationText = '全天'
      if (!wholeDay) {
        const sameDayEnd = diffDays(ev.end, day) === 0
        endText = sameDayEnd
          ? timeText(ev.end)
          : `${ev.end.getMonth() + 1}/${ev.end.getDate()} ${timeText(ev.end)}`
        durationText = `${timeText(ev.start)} - ${endText}`
      }
      return {
        title: ev.title,
        color: ev.color,
        timeText: wholeDay ? '全天' : timeText(ev.start),
        dayText:
          offset === 0
            ? ''
            : offset === 1
              ? '明天'
              : `${day.getMonth() + 1}/${day.getDate()} 周${WEEKDAY_NAMES[day.getDay()]}`,
        endText,
        durationText,
        dateKey: dateKey(day),
        sortKey:
          day.getTime() +
          (wholeDay ? 0 : 1 + ev.start.getTime() - startOfDay(ev.start).getTime())
      }
    })
    .sort((a, b) => a.sortKey - b.sortKey)
}

// =============== Open-Meteo 免费天气 + 定位缓存 ===============

async function getLocationCoords(forceRefresh = false): Promise<SavedLocation> {
  const cached = getSavedLocation()
  // 用户手动选定的位置直接使用，不重复定位（如需切回 GPS 可在设置中恢复自动定位）
  if (cached?.manual) {
    return cached
  }
  // 自动定位 30 分钟内复用缓存
  if (cached && !forceRefresh && Date.now() - cached.at < 30 * 60 * 1000) {
    return cached
  }
  try {
    const loc = await Location.requestCurrent({ forceRequest: forceRefresh })
    if (loc && Number.isFinite(loc.latitude) && Number.isFinite(loc.longitude)) {
      let label = cached?.label || '当前位置'
      const moved =
        !cached ||
        Math.abs(cached.latitude - loc.latitude) > 0.03 ||
        Math.abs(cached.longitude - loc.longitude) > 0.03
      if (moved || forceRefresh) {
        try {
          const marks = await Location.reverseGeocode({
            latitude: loc.latitude,
            longitude: loc.longitude,
            locale: 'zh-CN'
          })
          const first = marks?.[0]
          label = first?.subLocality || first?.locality || first?.administrativeArea || label
        } catch {
          // ignore geocode rate limit
        }
      }
      const next: SavedLocation = {
        latitude: loc.latitude,
        longitude: loc.longitude,
        label,
        at: Date.now(),
        manual: false
      }
      Storage.set(LOCATION_CACHE_KEY, next)
      return next
    }
  } catch {
    // ignore
  }
  if (cached) return cached
  throw new Error('未获取到定位，请在设置中授权定位或地图选点')
}

interface OpenMeteoBundle {
  day: string
  at: number
  forecast: ForecastData
  weather: WeatherDay[]
}

export async function loadOpenMeteoBundle(
  today: Date,
  forceRefresh = false
): Promise<OpenMeteoBundle | { error: string }> {
  const todayStr = `${today.getFullYear()}-${pad2(today.getMonth() + 1)}-${pad2(today.getDate())}`
  let cached: OpenMeteoBundle | null = null
  try {
    cached = Storage.get<OpenMeteoBundle>(OPEN_METEO_CACHE_KEY) ?? null
  } catch {
    cached = null
  }
  if (
    !forceRefresh &&
    cached &&
    cached.day === todayStr &&
    Date.now() - Number(cached.at ?? 0) < 30 * 60 * 1000
  ) {
    return cached
  }

  try {
    const loc = await getLocationCoords(forceRefresh)
    const lat = loc.latitude.toFixed(3)
    const lon = loc.longitude.toFixed(3)
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
      `&current=temperature_2m,weather_code,is_day` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
      `&timezone=auto&past_days=6&forecast_days=7`

    const res = await fetch(url, {
      method: 'GET',
      timeout: 12,
      headers: { Accept: 'application/json' }
    })
    const json = await res.json()
    const daily = json?.daily
    const current = json?.current
    if (!daily || !Array.isArray(daily.time) || daily.time.length === 0) {
      throw new Error('Open-Meteo 未返回天气数据')
    }

    const dailyByKey: Record<string, DailyWeatherCell> = {}
    const parsedDays: Array<{
      iso: string
      date: Date
      emoji: string
      text: string
      min: number
      max: number
      code: number
    }> = []

    for (let idx = 0; idx < daily.time.length; idx++) {
      const iso = `${daily.time[idx] ?? ''}`
      const parts = iso.split('-').map(Number)
      const d =
        parts.length >= 3
          ? new Date(parts[0], parts[1] - 1, parts[2])
          : addDays(today, idx)
      const code = Number(daily.weather_code?.[idx] ?? 2)
      const wmo = mapWmoWeather(code, true)
      const min = Math.round(Number(daily.temperature_2m_min?.[idx] ?? 0))
      const max = Math.round(Number(daily.temperature_2m_max?.[idx] ?? 0))
      dailyByKey[dateKey(d)] = { emoji: wmo.emoji, text: wmo.text, min, max }
      parsedDays.push({ iso, date: d, emoji: wmo.emoji, text: wmo.text, min, max, code })
    }

    let todayIdx = parsedDays.findIndex(p => p.iso === todayStr || diffDays(p.date, today) === 0)
    if (todayIdx < 0) todayIdx = 0

    const days = parsedDays.slice(todayIdx, todayIdx + 5).map((p, idx) => ({
      label: idx === 0 ? '今天' : idx === 1 ? '明天' : `${p.date.getMonth() + 1}/${p.date.getDate()}`,
      weekday: idx === 0 ? '今' : `周${WEEKDAY_NAMES[p.date.getDay()]}`,
      emoji: p.emoji,
      text: p.text,
      min: p.min,
      max: p.max
    }))

    const curIsDay = current?.is_day !== 0
    const curWmo = mapWmoWeather(
      Number(current?.weather_code ?? parsedDays[todayIdx]?.code ?? 2),
      curIsDay
    )
    const forecast: ForecastData = {
      location: loc.label,
      currentTemp: Math.round(Number(current?.temperature_2m ?? days[0]?.max ?? 0)),
      emoji: curWmo.emoji,
      skyText: curWmo.text,
      days,
      dailyByKey
    }
    const weather: WeatherDay[] = days.slice(0, 2).map(d => ({
      label: d.label,
      emoji: d.emoji,
      text: d.text,
      min: d.min,
      max: d.max
    }))

    const bundle: OpenMeteoBundle = {
      day: todayStr,
      at: Date.now(),
      forecast,
      weather
    }
    Storage.set(OPEN_METEO_CACHE_KEY, bundle)
    return bundle
  } catch (e: any) {
    if (cached) return cached
    return { error: String(e?.message ?? e) }
  }
}

// =============== 倒数日聚合（本地 + 可选指定系统日历） ===============

async function loadAllCountdowns(
  settings: CalendarSettings,
  today: Date
): Promise<ComputedCountdown[]> {
  const items = loadSavedCountdowns().map(item => buildCountdown(item, today))
  const calName = settings.countdownCalendarName.trim()
  if (calName) {
    try {
      const cals = (await Calendar.forEvents()).filter(c => c.title === calName)
      if (cals.length > 0) {
        const events = await CalendarEvent.getAll(
          addDays(today, -365 * 3),
          addDays(today, 366),
          cals
        )
        const nearest = new Map<string, ComputedCountdown>()
        events.forEach(ev => {
          const name = `${ev.title ?? ''}`.trim()
          if (!name) return
          const start = startOfDay(new Date(ev.startDate))
          const cand = buildCountdown(
            {
              id: `cal_${name}`,
              name,
              type: 'countdown',
              date: `${start.getFullYear()}-${pad2(start.getMonth() + 1)}-${pad2(start.getDate())}`
            },
            today
          )
          const curr = nearest.get(name)
          const better =
            !curr ||
            (cand.days >= 0 && (curr.days < 0 || cand.days < curr.days)) ||
            (cand.days < 0 && curr.days < 0 && cand.days > curr.days)
          if (better) nearest.set(name, cand)
        })
        items.push(...nearest.values())
      }
    } catch (e) {
      console.error('读取倒数日日历失败:', e)
    }
  }
  return sortCountdowns(items)
}

// =============== 统一加载入口 ===============

export async function loadCalendarData(options: {
  settings: CalendarSettings
  needs: Array<'almanac' | 'events' | 'weather' | 'countdown' | 'forecast'>
  viewMonth?: Date | null
  forceRefreshAlmanac?: boolean
}): Promise<CalendarData> {
  const { settings, needs, viewMonth = null, forceRefreshAlmanac = false } = options
  const now = new Date()
  const today = startOfDay(now)
  const monthDate = viewMonth ?? today
  const need = (k: 'almanac' | 'events' | 'weather' | 'countdown' | 'forecast') =>
    needs.includes(k)

  const rangeStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), -6)
  const rangeEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 15)

  const targetYears = Array.from(
    new Set([today.getFullYear(), today.getFullYear() + 1, monthDate.getFullYear()])
  )
  const needHolidays = need('almanac')

  const needWeatherAny = need('weather') || need('forecast')

  const [dayMap, viewDayMap, sgMap, hkMap, events, meteoBundle, countdowns] =
    await Promise.all([
      need('almanac')
        ? loadAlmanacForToday(today, forceRefreshAlmanac)
        : Promise.resolve(new Map<string, ParsedAlmanac>()),
      viewMonth && need('almanac') ? loadAlmanacForMonth(viewMonth) : Promise.resolve(null),
      needHolidays && settings.showSgHolidays
        ? loadSgHolidays(targetYears, forceRefreshAlmanac)
        : Promise.resolve(new Map<string, RegionalHoliday>()),
      needHolidays && settings.showHkHolidays
        ? loadHkHolidays(forceRefreshAlmanac)
        : Promise.resolve(new Map<string, RegionalHoliday>()),
      need('events') ? loadCalendarEvents(rangeStart, rangeEnd) : Promise.resolve([]),
      needWeatherAny ? loadOpenMeteoBundle(today, forceRefreshAlmanac) : Promise.resolve(null),
      need('countdown') ? loadAllCountdowns(settings, today) : Promise.resolve([])
    ])

  const weather: WeatherDay[] | { error: string } | null = !meteoBundle
    ? null
    : 'error' in meteoBundle
      ? meteoBundle
      : meteoBundle.weather
  const forecast: ForecastData | { error: string } | null = !meteoBundle
    ? null
    : 'error' in meteoBundle
      ? meteoBundle
      : meteoBundle.forecast

  if (viewDayMap) {
    viewDayMap.forEach((info, key) => {
      if (!dayMap.has(key)) dayMap.set(key, info)
    })
  }

  const dayLookup: Record<string, DayCell> = {}

  const makeDay = (date: Date): DayCell => {
    const key = dateKey(date)
    if (dayLookup[key]) return dayLookup[key]
    const apiInfo = dayMap.get(key)
    const offline = getOfflineDayMeta(date)
    const weekend = date.getDay() === 0 || date.getDay() === 6
    const status = settings.showCnHolidays ? (apiInfo?.status ?? 0) : 0
    const sgHoliday = settings.showSgHolidays ? (sgMap.get(key) ?? null) : null
    const hkHoliday = settings.showHkHolidays ? (hkMap.get(key) ?? null) : null

    let badgeText = ''
    let badgeKind: DayCell['badgeKind'] = 'none'
    if (sgHoliday) {
      badgeText = 'sg'
      badgeKind = 'sg'
    } else if (hkHoliday) {
      badgeText = 'hk'
      badgeKind = 'hk'
    } else if (status === 1) {
      badgeText = '休'
      badgeKind = 'cn_rest'
    } else if (status === 2) {
      badgeText = '班'
      badgeKind = 'cn_work'
    }

    let sub = apiInfo?.sub || offline.sub
    let subKind: DayCell['subKind'] = apiInfo?.sub ? apiInfo.subKind : offline.subKind
    if (sgHoliday) {
      sub = sgHoliday.shortName
      subKind = 'sg'
    } else if (hkHoliday) {
      sub = hkHoliday.shortName
      subKind = 'hk'
    }

    const gy = apiInfo?.ganzhi?.year || offline.gzYear
    const gm = apiInfo?.ganzhi?.month || offline.gzMonth
    const gd = apiInfo?.ganzhi?.day || offline.gzDay
    const animal = apiInfo?.animal || offline.animal
    const hGz = hourGanzhi(gd, now.getHours())

    const cell: DayCell = {
      date,
      key,
      day: `${date.getDate()}`,
      inMonth:
        date.getMonth() === monthDate.getMonth() && date.getFullYear() === monthDate.getFullYear(),
      isToday: key === dateKey(today),
      status,
      sgHoliday,
      hkHoliday,
      badgeText,
      badgeKind,
      rest: status === 1 || sgHoliday != null || hkHoliday != null || (weekend && status !== 2),
      lunarText: apiInfo?.lunarText || offline.lunarText,
      sub,
      subKind,
      lunarDay: apiInfo?.lunarDay || offline.lunarDay,
      lunarMonth: apiInfo?.lunarMonth || offline.lunarMonth,
      yearText: gy ? `${gy}${animal}年` : '',
      ganzhiText: gd ? `${gy}年 ${gm}月 ${gd}日${hGz ? ` ${hGz}时` : ''}` : '',
      suit: apiInfo?.suit ?? [],
      avoid: apiInfo?.avoid ?? []
    }
    dayLookup[key] = cell
    return cell
  }

  const weekStart = (date: Date) =>
    addDays(date, -(settings.sundayFirst ? date.getDay() : (date.getDay() + 6) % 7))
  const makeWeek = (first: Date): DayCell[] =>
    Array.from({ length: 7 }, (_, i) => makeDay(addDays(first, i)))
  const weeks = (count: number): DayCell[][] =>
    Array.from({ length: count }, (_, i) => makeWeek(addDays(weekStart(today), i * 7)))

  const monthWeeks: DayCell[][] = []
  const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0)
  for (
    let first = weekStart(new Date(monthDate.getFullYear(), monthDate.getMonth(), 1));
    first.getTime() <= monthEnd.getTime();
    first = addDays(first, 7)
  ) {
    monthWeeks.push(makeWeek(first))
  }

  // 最近的节日与节气（结合 API + 本地历法，离线也能算出来！）
  const upcoming: {
    festival: { name: string; days: number } | null
    term: { name: string; days: number } | null
  } = { festival: null, term: null }

  for (let days = 0; days <= 62 && !(upcoming.festival && upcoming.term); days++) {
    const d = addDays(today, days)
    const info = dayMap.get(dateKey(d)) ?? getOfflineDayMeta(d)
    if (info.subKind === 'festival' && !upcoming.festival && !/九天$|伏$/.test(info.sub)) {
      upcoming.festival = { name: info.sub, days }
    } else if (info.subKind === 'term' && !upcoming.term) {
      upcoming.term = { name: info.sub, days }
    }
  }

  // 下一个法定节假日（「卡片」样式与 App 预报用：按已开启的地区假期动态计算）
  const holidays: Array<{ name: string; days: number }> = []
  const includeCn =
    settings.showCnHolidays || (!settings.showSgHolidays && !settings.showHkHolidays)

  if (includeCn) {
    FIXED_HOLIDAYS.forEach(h => {
      let d = new Date(today.getFullYear(), h.month - 1, h.day)
      if (d.getTime() < today.getTime()) d = new Date(today.getFullYear() + 1, h.month - 1, h.day)
      holidays.push({ name: h.name, days: diffDays(d, today) })
    })
    for (let days = 0; days <= 62; days++) {
      const d = addDays(today, days)
      const info = dayMap.get(dateKey(d)) ?? getOfflineDayMeta(d)
      if (LUNAR_HOLIDAYS.includes(info.sub)) {
        holidays.push({ name: info.sub, days })
      }
    }
  }

  if (settings.showSgHolidays && sgMap.size > 0) {
    sgMap.forEach(item => {
      const m = item.isoDate.match(/^(\d{4})-(\d{2})-(\d{2})/)
      if (!m) return
      const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
      const diff = diffDays(d, today)
      if (diff >= 0 && diff <= 366) {
        holidays.push({ name: `SG ${item.shortName}`, days: diff })
      }
    })
  }

  if (settings.showHkHolidays && hkMap.size > 0) {
    hkMap.forEach(item => {
      const m = item.isoDate.match(/^(\d{4})-(\d{2})-(\d{2})/)
      if (!m) return
      const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
      const diff = diffDays(d, today)
      if (diff >= 0 && diff <= 366) {
        holidays.push({ name: `HK ${item.shortName}`, days: diff })
      }
    })
  }

  const nextHoliday = holidays.sort((a, b) => a.days - b.days)[0] ?? { name: '元旦节', days: 0 }

  const weekTitles = Array.from({ length: 7 }, (_, i) => {
    const wd = (i + (settings.sundayFirst ? 0 : 1)) % 7
    return { text: WEEKDAY_NAMES[wd], weekend: wd === 0 || wd === 6 }
  })

  return {
    now,
    today,
    viewMonth,
    todayInfo: makeDay(today),
    weekdayText: `周${WEEKDAY_NAMES[today.getDay()]}`,
    weekNumber: weekNumber(today, settings.sundayFirst),
    weekTitles,
    weeks,
    monthWeeks,
    dayLookup,
    nextHoliday,
    upcoming,
    weather,
    forecast,
    countdowns,
    agenda: buildAgenda(events, now),
    allEvents: events
  }
}
