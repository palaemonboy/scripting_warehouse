// 新加坡公共假期（MOM / data.gov.sg Collection 691）与香港公众假期（1823.gov.hk）数据模块
// - 免费免 Key，自动缓存 14 天，离线可读缓存
// - 自动识别新加坡周日假期顺延至周一的补假（Observed / Holidays Act Section 4(2)）
import { addDays, dateKey } from './lunar'

export const SG_HOLIDAYS_CACHE_KEY = 'perpetual_cal_sg_holidays_v1'
export const HK_HOLIDAYS_CACHE_KEY = 'perpetual_cal_hk_holidays_v1'

const SG_CONSOLIDATED_RESOURCE_ID = 'd_8ef23381f9417e4d4254ee8b4dcdb176'
const SG_COLLECTION_META_URL =
  'https://api-production.data.gov.sg/v2/public/api/collections/691/metadata?withDatasetMetadata=true'
const HK_1823_SC_URL = 'https://www.1823.gov.hk/common/ical/sc.json'

const HOLIDAY_CACHE_TTL_MS = 14 * 24 * 60 * 60 * 1000

export interface RegionalHoliday {
  dateKey: string // YYYY-M-D
  isoDate: string // YYYY-MM-DD
  region: 'sg' | 'hk'
  name: string // 完整名称
  shortName: string // 日历格子短名（<=4字）
  observed?: boolean // 是否为周日顺延至周一的补假
}

interface HolidayCacheRecord {
  at: number
  years: number[]
  items: RegionalHoliday[]
}

// =============== 新加坡假期中文名映射 ===============

function normalizeQuotes(s: string): string {
  return s.replace(/[\u2018\u2019\u2032]/g, "'").trim()
}

function mapSgHolidayName(rawHoliday: string): {
  name: string
  shortName: string
  observed: boolean
} {
  const clean = normalizeQuotes(rawHoliday)
  const observed = /\(observed\)|in lieu/i.test(clean)
  const base = clean.replace(/\s*\(observed\)\s*/i, '').replace(/\s*in lieu\s*/i, '').trim()
  const lower = base.toLowerCase()

  const dict: Array<[string, string, string]> = [
    ["new year's day", '元旦', '元旦'],
    ['chinese new year', '春节', '春节'],
    ['hari raya puasa', '开斋节', '开斋'],
    ['good friday', '耶稣受难日', '受难'],
    ['labour day', '劳动节', '劳动'],
    ['vesak day', '卫塞节', '卫塞'],
    ['hari raya haji', '哈芝节', '哈芝'],
    ['national day', '新加坡国庆', '国庆'],
    ['deepavali', '屠妖节', '屠妖'],
    ['christmas day', '圣诞节', '圣诞'],
    ['polling day', '投票日', '投票']
  ]

  for (const [key, fullZh, shortBase] of dict) {
    if (lower.includes(key)) {
      if (observed) {
        return {
          name: `${fullZh}补假 (${clean})`,
          shortName: `${shortBase}补假`,
          observed: true
        }
      }
      return {
        name: `${fullZh} (${base})`,
        shortName: fullZh.length <= 4 ? fullZh : `${shortBase}节`,
        observed: false
      }
    }
  }

  return {
    name: clean,
    shortName: observed ? '公假补假' : clean.slice(0, 4),
    observed
  }
}

function parseIsoDate(iso: string): Date | null {
  const m = `${iso ?? ''}`.trim().match(/^(\d{4})-(\d{2})-(\d{2})/)
  if (!m) return null
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
}

function buildSgHolidaysFromRecords(records: any[]): RegionalHoliday[] {
  const byKey = new Map<string, RegionalHoliday>()

  for (const rec of records) {
    const dt = parseIsoDate(rec?.date)
    if (!dt) continue
    const k = dateKey(dt)
    const rawName = `${rec?.holiday ?? ''}`.trim()
    if (!rawName) continue
    const mapped = mapSgHolidayName(rawName)
    byKey.set(k, {
      dateKey: k,
      isoDate: `${rec.date}`.slice(0, 10),
      region: 'sg',
      name: mapped.name,
      shortName: mapped.shortName,
      observed: mapped.observed
    })
  }

  // 兜底保障：按新加坡《公共假期法令》，若某公假落在周日，次日周一自动顺延为公共假期
  const snapshot = Array.from(byKey.values())
  for (const item of snapshot) {
    const dt = parseIsoDate(item.isoDate)
    if (!dt || dt.getDay() !== 0 || item.observed) continue
    const mon = addDays(dt, 1)
    const monKey = dateKey(mon)
    if (byKey.has(monKey)) continue
    const monIso = `${mon.getFullYear()}-${String(mon.getMonth() + 1).padStart(2, '0')}-${String(mon.getDate()).padStart(2, '0')}`
    const baseShort = item.shortName.replace(/节$/, '').slice(0, 2)
    byKey.set(monKey, {
      dateKey: monKey,
      isoDate: monIso,
      region: 'sg',
      name: `${item.name} · 周一补假`,
      shortName: `${baseShort}补假`,
      observed: true
    })
  }

  return Array.from(byKey.values()).sort((a, b) => a.isoDate.localeCompare(b.isoDate))
}

async function fetchDatastoreRecords(resourceId: string, limit = 500): Promise<any[]> {
  const url = `https://data.gov.sg/api/action/datastore_search?resource_id=${encodeURIComponent(resourceId)}&limit=${limit}`
  const res = await fetch(url, {
    method: 'GET',
    timeout: 12,
    headers: { Accept: 'application/json' }
  })
  const json = await res.json()
  if (!json?.success || !Array.isArray(json?.result?.records)) {
    throw new Error(`data.gov.sg 返回异常 (${resourceId})`)
  }
  return json.result.records
}

async function fetchSgHolidays(targetYears: number[]): Promise<HolidayCacheRecord> {
  // 1. 优先单次拉取 MOM 官方合集（覆盖 2020~2027+，避免触发限流）
  const allRecords: any[] = []
  try {
    const consolidated = await fetchDatastoreRecords(SG_CONSOLIDATED_RESOURCE_ID, 500)
    allRecords.push(...consolidated)
  } catch (e) {
    console.error('SG consolidated fetch failed:', e)
  }

  const coveredYears = new Set<number>()
  allRecords.forEach(r => {
    const y = Number(`${r?.date ?? ''}`.slice(0, 4))
    if (Number.isFinite(y) && y > 2000) coveredYears.add(y)
  })

  // 2. 若目标年份尚未进入合集（如未来的 2028+），按 singaporeapi 推荐动态查 Collection 691 元数据
  const missingYears = targetYears.filter(y => !coveredYears.has(y))
  if (missingYears.length > 0) {
    try {
      const metaRes = await fetch(SG_COLLECTION_META_URL, {
        method: 'GET',
        timeout: 12,
        headers: { Accept: 'application/json' }
      })
      const metaJson = await metaRes.json()
      const datasets: any[] = metaJson?.data?.datasetMetadata ?? []
      for (const yr of missingYears) {
        const hit = datasets.find(
          d => typeof d?.name === 'string' && d.name.includes(String(yr)) && d.datasetId
        )
        if (hit?.datasetId) {
          try {
            const recs = await fetchDatastoreRecords(hit.datasetId, 50)
            allRecords.push(...recs)
            coveredYears.add(yr)
          } catch {
            // ignore single year failure
          }
        }
      }
    } catch (e) {
      console.error('SG collection metadata fetch failed:', e)
    }
  }

  const items = buildSgHolidaysFromRecords(allRecords)
  if (items.length === 0) throw new Error('未获取到新加坡公共假期数据')

  return {
    at: Date.now(),
    years: Array.from(coveredYears).sort((a, b) => a - b),
    items
  }
}

export async function loadSgHolidays(
  targetYears: number[],
  forceRefresh = false
): Promise<Map<string, RegionalHoliday>> {
  let cached: HolidayCacheRecord | null = null
  try {
    cached = Storage.get<HolidayCacheRecord>(SG_HOLIDAYS_CACHE_KEY) ?? null
  } catch {
    cached = null
  }

  const hasItems = Array.isArray(cached?.items) && cached!.items.length > 0
  const age = cached ? Date.now() - Number(cached.at || 0) : Infinity
  const cacheCovers =
    hasItems &&
    age >= 0 &&
    age < HOLIDAY_CACHE_TTL_MS &&
    targetYears.every(y => cached!.years.includes(y) || y > Math.max(...cached!.years, 2027))

  if (!forceRefresh && cacheCovers) {
    return new Map(cached!.items.map(i => [i.dateKey, i]))
  }

  try {
    const fresh = await fetchSgHolidays(targetYears)
    Storage.set(SG_HOLIDAYS_CACHE_KEY, fresh)
    return new Map(fresh.items.map(i => [i.dateKey, i]))
  } catch (e) {
    console.error('加载新加坡公共假期失败，回退缓存:', e)
    if (hasItems) return new Map(cached!.items.map(i => [i.dateKey, i]))
    return new Map()
  }
}

// =============== 香港公众假期（1823.gov.hk 官方免费 JSON） ===============

function shortenHkHolidayName(summary: string): { shortName: string; observed: boolean } {
  const s = `${summary ?? ''}`.trim()
  const observed = /翌日|补假/.test(s)
  if (s === '一月一日') return { shortName: '元旦', observed: false }
  if (s.includes('农历年初一')) return { shortName: '年初一', observed: false }
  if (s.includes('农历年初二')) return { shortName: '年初二', observed: false }
  if (s.includes('农历年初三')) return { shortName: '年初三', observed: false }
  if (s.includes('农历年初四')) return { shortName: '年初四', observed: true }
  if (s === '耶稣受难节') return { shortName: '受难节', observed: false }
  if (s === '耶稣受难节翌日') return { shortName: '受难翌日', observed: true }
  if (s === '复活节星期一') return { shortName: '复活周一', observed: true }
  if (s.includes('清明')) return { shortName: s.includes('翌日') ? '清明补假' : '清明节', observed }
  if (s.includes('劳动节')) return { shortName: s.includes('翌日') ? '劳动补假' : '劳动节', observed }
  if (s.includes('佛诞')) return { shortName: s.includes('翌日') ? '佛诞补假' : '佛诞', observed }
  if (s.includes('端午')) return { shortName: s.includes('翌日') ? '端午补假' : '端午节', observed }
  if (s.includes('特别行政区成立')) {
    return { shortName: s.includes('翌日') ? '回归补假' : '回归纪念', observed }
  }
  if (s.includes('中秋')) return { shortName: '中秋翌日', observed: true }
  if (s.includes('国庆')) return { shortName: s.includes('翌日') ? '国庆补假' : '国庆节', observed }
  if (s.includes('重阳')) return { shortName: s.includes('翌日') ? '重阳补假' : '重阳节', observed }
  if (s.includes('圣诞节后第一个周日')) return { shortName: '圣诞翌日', observed: true }
  if (s.includes('圣诞节')) return { shortName: '圣诞节', observed: false }
  return { shortName: s.slice(0, 4), observed }
}

async function fetchHkHolidays(): Promise<HolidayCacheRecord> {
  const res = await fetch(HK_1823_SC_URL, {
    method: 'GET',
    timeout: 12,
    headers: { Accept: 'application/json' }
  })
  const rawText = (await res.text()).replace(/^\uFEFF/, '')
  const json = JSON.parse(rawText)
  const events: any[] = json?.vcalendar?.[0]?.vevent ?? []
  if (!Array.isArray(events) || events.length === 0) {
    throw new Error('1823.gov.hk 未返回有效数据')
  }

  const yearsSet = new Set<number>()
  const items: RegionalHoliday[] = []
  for (const ev of events) {
    const rawDate = `${ev?.dtstart?.[0] ?? ''}`.trim()
    const m = rawDate.match(/^(\d{4})(\d{2})(\d{2})/)
    if (!m) continue
    const y = Number(m[1])
    const mo = Number(m[2])
    const d = Number(m[3])
    yearsSet.add(y)
    const summary = `${ev?.summary ?? ''}`.trim()
    const { shortName, observed } = shortenHkHolidayName(summary)
    items.push({
      dateKey: `${y}-${mo}-${d}`,
      isoDate: `${m[1]}-${m[2]}-${m[3]}`,
      region: 'hk',
      name: summary,
      shortName,
      observed
    })
  }

  return {
    at: Date.now(),
    years: Array.from(yearsSet).sort((a, b) => a - b),
    items
  }
}

export async function loadHkHolidays(
  forceRefresh = false
): Promise<Map<string, RegionalHoliday>> {
  let cached: HolidayCacheRecord | null = null
  try {
    cached = Storage.get<HolidayCacheRecord>(HK_HOLIDAYS_CACHE_KEY) ?? null
  } catch {
    cached = null
  }
  const hasItems = Array.isArray(cached?.items) && cached!.items.length > 0
  const age = cached ? Date.now() - Number(cached.at || 0) : Infinity
  if (!forceRefresh && hasItems && age >= 0 && age < HOLIDAY_CACHE_TTL_MS) {
    return new Map(cached!.items.map(i => [i.dateKey, i]))
  }

  try {
    const fresh = await fetchHkHolidays()
    Storage.set(HK_HOLIDAYS_CACHE_KEY, fresh)
    return new Map(fresh.items.map(i => [i.dateKey, i]))
  } catch (e) {
    console.error('加载香港公众假期失败，回退缓存:', e)
    if (hasItems) return new Map(cached!.items.map(i => [i.dateKey, i]))
    return new Map()
  }
}
