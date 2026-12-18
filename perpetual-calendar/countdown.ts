// 倒数日 / 纪念日 / 生日 / 正数日计算层（完整支持公历、农历闰月、岁数/天数/年月日格式）
import { lunarDateText, lunarMonths, lunarToSolar, solarToLunar, type LunarDate } from './lunar'

export type CountdownType = 'birthday' | 'anniversary' | 'countdown' | 'countup'
export type CountupFormat = 'days' | 'age' | 'ymd'
export type CountdownKind = 'today' | 'future' | 'past' | 'countup'

export interface CountdownItem {
  id: string
  name: string
  type: CountdownType
  date: string // YYYY-MM-DD (公历日期，若为农历则为对应的初始公历日期)
  lunar?: LunarDate | null
  format?: CountupFormat
}

export interface CountdownTypeMeta {
  value: CountdownType
  label: string
  hint: string
  placeholder: string
  symbol: string
}

export const COUNTDOWN_TYPES: CountdownTypeMeta[] = [
  {
    value: 'birthday',
    label: '生日',
    hint: '每年重复，显示还有几天、满几岁；名称自动补「生日」',
    placeholder: '如：妈妈',
    symbol: 'gift.fill'
  },
  {
    value: 'anniversary',
    label: '纪念日',
    hint: '每年重复，显示还有几天、第几周年；名称自动补「纪念日」',
    placeholder: '如：结婚',
    symbol: 'heart.fill'
  },
  {
    value: 'countdown',
    label: '倒数日',
    hint: '单次目标日：显示剩余天数，过期后显示已过天数',
    placeholder: '如：旅行、考试',
    symbol: 'flag.fill'
  },
  {
    value: 'countup',
    label: '正数日',
    hint: '从起始日累计，可显示天数、岁数或几年几个月几天',
    placeholder: '如：恋爱、入职',
    symbol: 'sparkles'
  }
]

export const COUNTUP_FORMATS: Array<{ value: CountupFormat; label: string }> = [
  { value: 'days', label: '天数' },
  { value: 'age', label: '岁数' },
  { value: 'ymd', label: '年月日' }
]

export const COUNTDOWN_TONES: Record<CountdownKind, string> = {
  future: '#4AA8F6',
  past: '#F29E38',
  today: '#CB4B36',
  countup: '#E8618C'
}

export const COUNTDOWN_GRADIENTS: Record<CountdownKind, [string, string]> = {
  future: ['#8FD0FF', '#3E7BEA'],
  past: ['#FFCD8A', '#EC8538'],
  today: ['#FF9F8F', '#CF4337'],
  countup: ['#FFB1CB', '#DC578A']
}

export const COUNTDOWN_SYMBOLS: Record<CountdownType, string> = {
  birthday: 'gift.fill',
  anniversary: 'heart.fill',
  countdown: 'flag.fill',
  countup: 'sparkles'
}

export function countdownTitle(item: { name: string; type: CountdownType }): string {
  const name = `${item.name ?? ''}`.trim()
  const suffixesMap: Partial<Record<CountdownType, string[]>> = {
    birthday: ['生日', '生辰', '诞辰'],
    anniversary: ['纪念日', '纪念', '周年']
  }
  const suffixes = suffixesMap[item.type]
  if (!name || !suffixes || suffixes.some(s => name.endsWith(s))) return name
  return `${name}${suffixes[0]}`
}

export function countupElapsed(
  origin: Date,
  lunar: LunarDate | null | undefined,
  today: Date
): { years: number; months: number; days: number } {
  const dayNumber = (d: Date) =>
    Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000)
  const notAfterToday = (d: Date) => dayNumber(d) <= dayNumber(today)

  if (lunar && lunarToSolar(lunar.year, lunar.month, lunar.day, lunar.leap)) {
    let years = 0
    let anchor = { year: lunar.year, month: lunar.month, leap: !!lunar.leap, date: origin }
    const todayLunarYear = solarToLunar(today)?.year ?? lunar.year
    for (let y = todayLunarYear - lunar.year; y > 0; y--) {
      const found = lunarToSolar(lunar.year + y, lunar.month, lunar.day, lunar.leap)
      if (found && notAfterToday(found.date)) {
        years = y
        anchor = {
          year: lunar.year + y,
          month: found.month,
          leap: found.leap,
          date: found.date
        }
        break
      }
    }
    const months = [anchor.year, anchor.year + 1].flatMap(year =>
      lunarMonths(year).map(item => ({ year, ...item }))
    )
    const startIdx = months.findIndex(
      m => m.year === anchor.year && m.month === anchor.month && m.leap === anchor.leap
    )
    let count = 0
    let date = anchor.date
    for (let i = startIdx + 1; i < months.length; i++) {
      const next = months[i]
      const found = lunarToSolar(next.year, next.month, Math.min(lunar.day, next.days), next.leap)
      if (!found || !notAfterToday(found.date)) break
      count++
      date = found.date
    }
    return { years, months: count, days: Math.max(0, dayNumber(today) - dayNumber(date)) }
  }

  const monthDate = (total: number) => {
    const year = origin.getFullYear()
    const month = origin.getMonth() + total
    return new Date(year, month, Math.min(origin.getDate(), new Date(year, month + 1, 0).getDate()))
  }
  let total = (today.getFullYear() - origin.getFullYear()) * 12 + today.getMonth() - origin.getMonth()
  if (!notAfterToday(monthDate(total))) total--
  total = Math.max(total, 0)
  return {
    years: Math.floor(total / 12),
    months: total % 12,
    days: Math.max(0, dayNumber(today) - dayNumber(monthDate(total)))
  }
}

export interface ComputedCountdown {
  id: string
  name: string
  rawName: string
  type: CountdownType
  format?: CountupFormat
  days: number
  kind: CountdownKind
  number: string
  unit: string
  parts?: Array<[number, string]>
  date: Date
  dateText: string
  years: number
  originText: string
  elapsed?: { years: number; months: number; days: number }
  detailText: string
  compactText: string
  sinceText: string
}

export function buildCountdown(item: CountdownItem, today: Date): ComputedCountdown {
  const dayNumber = (d: Date) =>
    Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000)
  const diff = (a: Date, b: Date) => dayNumber(a) - dayNumber(b)
  const solarText = (d: Date) => `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`

  const [yStr, mStr, dStr] = `${item.date}`.split('-')
  const year = Number(yStr) || today.getFullYear()
  const month = Number(mStr) || 1
  const day = Number(dStr) || 1
  const origin = new Date(year, month - 1, day)
  const lunar = item.lunar ?? null
  const originText = lunar ? `农历${lunar.year}年${lunarDateText(lunar)}` : solarText(origin)

  let target = origin
  let dateText = originText
  let years = 0

  if (item.type === 'birthday' || item.type === 'anniversary') {
    let next: { date: Date; years: number; text: string } | null = null
    if (lunar) {
      const start = Math.max(solarToLunar(today)?.year ?? lunar.year, lunar.year)
      for (let y = start; y <= start + 1 && !next; y++) {
        const found = lunarToSolar(y, lunar.month, lunar.day, lunar.leap)
        if (found && diff(found.date, today) >= 0) {
          next = { date: found.date, years: y - lunar.year, text: `农历${lunarDateText(found)}` }
        }
      }
    } else {
      const start = Math.max(today.getFullYear(), year)
      for (let y = start; y <= start + 1 && !next; y++) {
        const dt = new Date(y, month - 1, Math.min(day, new Date(y, month, 0).getDate()))
        if (diff(dt, today) >= 0) {
          next = { date: dt, years: y - year, text: solarText(dt) }
        }
      }
    }
    if (next) {
      target = next.date
      years = next.years
      dateText = next.text
    }
  }

  const days = diff(target, today)
  let kind: CountdownKind
  let numberStr: string
  let unit: string
  let parts: Array<[number, string]> | undefined
  let elapsed: { years: number; months: number; days: number } | undefined

  if (item.type === 'countup' && days <= 0) {
    kind = 'countup'
    numberStr = String(1 - days)
    unit = '天'
    years = 0
    if (item.format === 'age' || item.format === 'ymd') {
      elapsed = countupElapsed(origin, lunar, today)
      const nonZero: Array<[number, string]> = (
        [
          [elapsed.years, '年'],
          [elapsed.months, '个月'],
          [elapsed.days, '天']
        ] as Array<[number, string]>
      ).filter(([v]) => v > 0)
      if (item.format === 'ymd') {
        parts = nonZero.length > 0 ? nonZero : [[0, '天']]
        numberStr = parts.map(([v, u]) => `${v}${u}`).join('')
        unit = ''
      } else {
        const pick: [number, string] =
          elapsed.years > 0 ? [elapsed.years, '岁'] : (nonZero[0] ?? [0, '天'])
        numberStr = String(pick[0])
        unit = pick[1]
      }
    }
  } else {
    kind = days === 0 ? 'today' : days > 0 ? 'future' : 'past'
    numberStr = String(Math.abs(days))
    unit = days > 0 ? '天后' : '天前'
    if (days < 0) years = 0
  }

  const repeat = item.type === 'birthday' || item.type === 'anniversary'
  const yearsText =
    years > 0 ? (item.type === 'birthday' ? ` · ${years}岁` : ` · ${years}周年`) : ''
  const shortDate =
    repeat && !lunar && days >= 0
      ? `${target.getMonth() + 1}月${target.getDate()}日`
      : dateText
  const monthDay = `${target.getMonth() + 1}月${target.getDate()}日`
  const compactText = lunar
    ? repeat && days >= 0
      ? dateText
      : `农历${lunarDateText(lunar)}`
    : target.getFullYear() === today.getFullYear() || (repeat && days >= 0)
      ? monthDay
      : `${target.getFullYear()}.${target.getMonth() + 1}.${target.getDate()}`

  const detailText = kind === 'countup' ? `${dateText}起` : `${shortDate}${yearsText}`
  const sinceText = lunar
    ? `农历${lunarDateText(lunar)}起`
    : `${target.getFullYear()}.${target.getMonth() + 1}.${target.getDate()}起`

  return {
    id: item.id,
    name: countdownTitle(item),
    rawName: `${item.name ?? ''}`.trim(),
    type: item.type,
    format: item.format,
    days,
    kind,
    number: numberStr,
    unit,
    parts,
    date: target,
    dateText,
    years,
    originText,
    elapsed,
    detailText,
    compactText,
    sinceText
  }
}

export function countdownDisplay(item: ComputedCountdown): {
  title: string
  subtitle: string
  parts: Array<[string, string]>
  big: string
  unit: string
  note: string
} {
  const raw = item.rawName || item.name
  const suffix = item.name.startsWith(raw) ? item.name.slice(raw.length) : ''
  const yearsText =
    item.years > 0 ? `${item.years}${item.type === 'birthday' ? '岁' : '周年'}` : ''
  const byDays = item.kind === 'countup' && !item.elapsed

  let parts: Array<[string, string]> = [[item.number, '天']]
  if (item.kind === 'today') {
    parts = [['今天', '']]
  } else if (item.kind === 'countup' && item.elapsed) {
    const { years, months, days } = item.elapsed
    const nonZero: Array<[string, string]> = (
      [
        [years, item.format === 'age' ? '岁' : '年'],
        [months, '个月'],
        [days, '天']
      ] as Array<[number, string]>
    )
      .filter(([v]) => v > 0)
      .map(([v, u]) => [String(v), u])
    parts = nonZero.length > 0 ? nonZero : [['0', '天']]
  }

  const subtitleMap: Record<CountdownKind, string> = {
    future: `${suffix}还有`,
    today: `${suffix}就是`,
    past: `${suffix}已经过去`,
    countup: byDays ? '今天是第' : '已经'
  }
  const [first, ...rest] = parts
  const yearsNote =
    item.years > 0
      ? item.type === 'birthday'
        ? `满${item.years}岁`
        : `${item.years}周年`
      : ''

  const noteMap: Record<CountdownKind, string> = {
    future: yearsNote || item.compactText,
    past: item.compactText,
    today: item.compactText,
    countup:
      rest.length > 0 ? `零${rest.map(([v, u]) => `${v}${u}`).join('')}` : item.sinceText
  }
  const unitMap: Record<CountdownKind, string> = {
    future: '天后',
    past: '天前',
    today: yearsText,
    countup: first[1]
  }

  return {
    title: `❝${raw}❞${yearsText ? ` ${yearsText}` : ''}`,
    subtitle: subtitleMap[item.kind],
    parts,
    big: first[0],
    unit: unitMap[item.kind],
    note: noteMap[item.kind] ?? ''
  }
}

export function sortCountdowns(list: ComputedCountdown[]): ComputedCountdown[] {
  const rank = (item: ComputedCountdown) =>
    item.kind === 'countup' ? 1 : item.days >= 0 ? 0 : 2
  return [...list].sort((a, b) => rank(a) - rank(b) || Math.abs(a.days) - Math.abs(b.days))
}
