// SIMBA Telecom Singapore API & Data Layer:
// Full auth flow (GET /api/auth/sak -> POST /api/auth/signin/otp -> Apps Script OTP -> POST /api/auth/signin),
// JWT caching & reuse, scheduled OTP slots, and profile/billing/usage/wallet fetching.
import {
  clearSessionCache,
  getCachedSession,
  getCachedUsage,
  getCredentials,
  getOtpState,
  getScheduleWindow,
  loadSettings,
  NoCredentialsError,
  OTP_COOLDOWN_SECONDS,
  saveCachedSession,
  saveCachedUsage,
  saveKnownAllowances,
  saveOtpState,
  type SessionData,
  type Settings
} from './settings'

// =============== SIMBA Endpoints & Client Headers ===============

export const SIMBA_BASE_URL = 'https://ssb.simba.sg'
export const VERSION_API_URL = `${SIMBA_BASE_URL}/api/version`
export const SAK_API_URL = `${SIMBA_BASE_URL}/api/auth/sak`
export const OTP_API_URL = `${SIMBA_BASE_URL}/api/auth/signin/otp`
export const SIGNIN_API_URL = `${SIMBA_BASE_URL}/api/auth/signin`
export const PROFILE_API_URL = `${SIMBA_BASE_URL}/api/account/profile`
export const BILLING_API_URL = `${SIMBA_BASE_URL}/api/account/billing`
export const USAGE_API_URL = `${SIMBA_BASE_URL}/api/account/usage`
export const WALLET_API_URL = `${SIMBA_BASE_URL}/api/account/wallet`

export const SIMBA_CLIENT_APP = 'IOS'
export const SIMBA_CLIENT_VERSION = '1.0.8'
export const SIMBA_USER_AGENT = 'Dart/3.13 (dart:io)'

// SIMBA Brand & Data Tier Palette
export const SIMBA_BRAND_HEX = '#FF5A1F'
export const DATA_TIER_COLORS = [
  '#FF6B2C', // Main Data (Vibrant SIMBA Coral-Orange)
  '#0EA5E9', // APAC Roaming (Ocean Cyan)
  '#8B5CF6', // Global Roaming (Indigo Violet)
  '#14B8A6'  // Additional Data Pool (Teal)
]

// =============== Data Types ===============

export type AllowanceCategory = 'DATA' | 'VOICE' | 'SMS' | 'OTHER'
export type UsageSeverity = 'normal' | 'warning' | 'critical'

export interface AllowanceItem {
  name: string         // Full API name, e.g. "APAC (15 Countries)"
  shortName: string    // Compact widget label, e.g. "APAC"
  detailTag?: string   // Extracted tag, e.g. "15 Countries"
  category: AllowanceCategory
  unitType: string     // BYTES | SECONDS | COUNTERS
  number: string       // Formatted remaining value, e.g. "4,199.9" or "108"
  compactNumber: string // Compact value for tight cells, e.g. "4,200" or "108"
  unit: string         // GB | MB | min | SMS
  entitledText?: string // Monthly entitlement, e.g. "600 GB"
  usedText?: string    // Used in cycle (only when no rollover)
  percent: number      // 0..100 (capped at 100 when rollover exceeds monthly quota)
  hasRollover: boolean // True when remaining > entitled
  colorHex: string
  endDate?: string     // Raw endDate
  endDateLabel?: string // e.g. "Dec 24"
}

export interface WalletBalance {
  amount: string       // "253.00"
  compactAmount: string // "253" when .00 else "253.50"
  rawCents: number
  lastUpdated?: string
}

export interface LineUsage {
  msisdn: string
  accountNo: string
  accountName: string
  state: string
  cycleName: string
  cycleEndLabel?: string
  balance: WalletBalance | null
  dataItems: AllowanceItem[]
  voiceItem: AllowanceItem | null
  smsItem: AllowanceItem | null
}

export interface UsageData {
  profileName: string
  email: string
  lines: LineUsage[]
  updatedAt: string // HH:mm local
  fetchedAt: string // ISO timestamp
}

export type LoadMode = 'widget' | 'auto' | 'manual'

export interface LoadUsageResult {
  data: UsageData
  source: 'live' | 'cache'
  jwtActive: boolean
  waitingNextSlot: boolean
  nextSyncLabel: string
}

// =============== Utility Helpers ===============

export function usageSeverity(remainingPercent: number): UsageSeverity {
  const clamped = Math.max(0, Math.min(100, remainingPercent))
  if (clamped <= 15) return 'critical'
  if (clamped <= 35) return 'warning'
  return 'normal'
}

export function formatTime(date: Date): string {
  const h = date.getHours().toString().padStart(2, '0')
  const m = date.getMinutes().toString().padStart(2, '0')
  return `${h}:${m}`
}

export function formatNumberWithCommas(numStr: string): string {
  const parts = numStr.split('.')
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return parts.join('.')
}

export function formatBytesValue(bytes: number): {
  number: string
  compactNumber: string
  unit: string
} {
  const safe = Math.max(0, Number(bytes) || 0)
  const gb = safe / (1024 * 1024 * 1024)
  if (safe > 0 && gb < 1) {
    const mb = Math.round(safe / (1024 * 1024))
    const str = formatNumberWithCommas(String(mb))
    return { number: str, compactNumber: str, unit: 'MB' }
  }
  const nearInt = Math.abs(gb - Math.round(gb)) < 0.05
  if (gb >= 1000) {
    return {
      number: formatNumberWithCommas(nearInt ? String(Math.round(gb)) : gb.toFixed(1)),
      compactNumber: formatNumberWithCommas(String(Math.round(gb))),
      unit: 'GB'
    }
  }
  const formatted = nearInt ? String(Math.round(gb)) : gb.toFixed(1)
  return {
    number: formatNumberWithCommas(formatted),
    compactNumber: formatNumberWithCommas(formatted),
    unit: 'GB'
  }
}

export function formatMinutesCompact(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes))
  return `${formatNumberWithCommas(String(safe))}m`
}

export function parseSimbaEndDate(raw?: string): string | undefined {
  if (!raw) return undefined
  // Format: "24-12-2026T00:00:00+08:00"
  const m = String(raw).match(/^(\d{2})-(\d{2})-(\d{4})/)
  if (!m) return undefined
  const day = parseInt(m[1], 10)
  const monthIdx = parseInt(m[2], 10) - 1
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  if (monthIdx < 0 || monthIdx > 11) return undefined
  return `${months[monthIdx]} ${day}`
}

function splitAllowanceName(fullName: string): { shortName: string; detailTag?: string } {
  const trimmed = (fullName || 'Data').trim()
  const m = trimmed.match(/^(.+?)\s*\(([^)]+)\)\s*$/)
  if (m) {
    return { shortName: m[1].trim(), detailTag: m[2].trim() }
  }
  return { shortName: trimmed }
}

// =============== Base64URL & JWT Inspection ===============

const B64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

function utf8BytesToString(bytes: Uint8Array | number[]): string | null {
  try {
    let out = ''
    for (let i = 0; i < bytes.length; i++) {
      out += String.fromCharCode(bytes[i])
    }
    return decodeURIComponent(escape(out))
  } catch {
    return null
  }
}

function fallbackBase64DecodeUtf8(b64: string): string | null {
  try {
    const clean = b64.replace(/[^A-Za-z0-9+/=]/g, '')
    const bytes: number[] = []
    for (let i = 0; i < clean.length; i += 4) {
      const c1 = B64_CHARS.indexOf(clean[i])
      const c2 = B64_CHARS.indexOf(clean[i + 1])
      const c3 = clean[i + 2] === '=' ? -1 : B64_CHARS.indexOf(clean[i + 2])
      const c4 = clean[i + 3] === '=' ? -1 : B64_CHARS.indexOf(clean[i + 3])
      if (c1 < 0 || c2 < 0) break
      bytes.push((c1 << 2) | (c2 >> 4))
      if (c3 >= 0) bytes.push(((c2 & 15) << 4) | (c3 >> 2))
      if (c4 >= 0) bytes.push(((c3 & 3) << 6) | c4)
    }
    return utf8BytesToString(bytes)
  } catch {
    return null
  }
}

export function decodeJwtPayload(jwt?: string | null): Record<string, any> | null {
  if (!jwt || typeof jwt !== 'string') return null
  const parts = jwt.split('.')
  if (parts.length < 2) return null
  let b64 = parts[1].replace(/-/g, '+').replace(/_/g, '/')
  while (b64.length % 4 !== 0) b64 += '='

  let jsonStr: string | null = null
  try {
    const bytes = Data.fromBase64String(b64)?.toUint8Array()
    if (bytes && bytes.length > 0) {
      jsonStr = utf8BytesToString(bytes)
    }
  } catch {
    jsonStr = null
  }
  if (!jsonStr) {
    jsonStr = fallbackBase64DecodeUtf8(b64)
  }
  if (!jsonStr) return null
  try {
    return JSON.parse(jsonStr)
  } catch {
    return null
  }
}

/**
 * Returns the earliest expiration Unix timestamp (seconds) across Authorization & AccessToken.
 */
export function getSessionExpiryEpoch(session: SessionData | null): number {
  if (!session) return 0
  const authPayload = decodeJwtPayload(session.authorization)
  const accessPayload = decodeJwtPayload(session.accessToken)
  const exp1 = Number(authPayload?.exp) || 0
  const exp2 = Number(accessPayload?.exp) || 0
  if (exp1 <= 0 || exp2 <= 0) return 0
  return Math.min(exp1, exp2)
}

export function isSessionValid(
  session: SessionData | null,
  expectedEmail?: string,
  bufferSeconds = 90
): boolean {
  if (!session) return false
  if (expectedEmail && session.email && session.email !== expectedEmail) return false
  const exp = getSessionExpiryEpoch(session)
  if (exp <= 0) return false
  const nowSec = Math.floor(Date.now() / 1000)
  return exp - nowSec > bufferSeconds
}

export function getJwtRemainingMinutes(email?: string): number {
  const session = getCachedSession()
  if (!session) return 0
  if (email && session.email !== email) return 0
  const exp = getSessionExpiryEpoch(session)
  if (exp <= 0) return 0
  const diffSec = exp - Math.floor(Date.now() / 1000)
  return diffSec > 0 ? Math.round((diffSec / 60) * 10) / 10 : 0
}

/**
 * Compute the next WidgetKit reload Date:
 * - While JWT is valid and will remain valid at (now + apiRefreshMinutes), schedule for (now + apiRefreshMinutes) capped by nextSlotDate.
 * - Once JWT is expired (or will expire before next API tick), hold cached data until nextSlotDate (+10s safety offset).
 */
export function computeNextWidgetReloadDate(
  settings: Settings,
  now: Date = new Date()
): Date {
  const { nextSlotDate } = getScheduleWindow(settings.schedulePreset, now)
  const nextSlotSafe = new Date(nextSlotDate.getTime() + 10 * 1000)

  const creds = getCredentials()
  const session = getCachedSession()
  const expSec = getSessionExpiryEpoch(session)

  if (creds && session && isSessionValid(session, creds.email, 90)) {
    const apiTickMs = now.getTime() + settings.apiRefreshMinutes * 60 * 1000
    const jwtSafeEndMs = (expSec - 90) * 1000
    if (apiTickMs < jwtSafeEndMs && apiTickMs < nextSlotSafe.getTime()) {
      return new Date(apiTickMs)
    }
  }

  return nextSlotSafe
}

// =============== HTTP & OTP Script Helpers ===============

function baseSimbaHeaders(extra?: Record<string, string>): Record<string, string> {
  return {
    'user-agent': SIMBA_USER_AGENT,
    accept: 'application/json',
    'content-type': 'application/json',
    'simba-self-care-client-app': SIMBA_CLIENT_APP,
    'simba-self-care-client-version': SIMBA_CLIENT_VERSION,
    ...(extra ?? {})
  }
}

function buildOtpFetchUrl(baseUrl: string, afterTs: number, retries: number, interval: number): string {
  const [pathPart, queryPart] = baseUrl.split('?')
  const params: Array<[string, string]> = []
  if (queryPart) {
    for (const pair of queryPart.split('&')) {
      if (!pair) continue
      const eqIdx = pair.indexOf('=')
      const k = eqIdx >= 0 ? pair.slice(0, eqIdx) : pair
      const v = eqIdx >= 0 ? pair.slice(eqIdx + 1) : ''
      const lower = k.toLowerCase()
      // Strip unread=1 and previous timing params so after+retries works reliably
      if (lower === 'unread' || lower === 'after' || lower === 'retries' || lower === 'interval') {
        continue
      }
      params.push([k, v])
    }
  }
  params.push(['after', String(afterTs)])
  params.push(['retries', String(retries)])
  params.push(['interval', String(interval)])
  const qs = params.map(([k, v]) => (v !== '' ? `${k}=${v}` : k)).join('&')
  return `${pathPart}?${qs}`
}

function sleepMs(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

async function safeJson(res: Response): Promise<any> {
  try {
    return await res.json()
  } catch {
    return null
  }
}

// =============== Single-Flight Login (SAK -> OTP -> SignIn) ===============

let activeLoginPromise: Promise<SessionData> | null = null

async function performOtpLogin(options?: { widgetBudget?: boolean }): Promise<SessionData> {
  const creds = getCredentials()
  if (!creds) throw new NoCredentialsError()

  if (activeLoginPromise) {
    return await activeLoginPromise
  }

  activeLoginPromise = (async () => {
    try {
      // Guard against SIMBA's 1-minute OTP cooldown & multi-widget concurrent wakes
      const nowSec = Math.floor(Date.now() / 1000)
      const otpState = getOtpState()
      const elapsed = nowSec - (otpState.lastOtpEpoch || 0)

      if (elapsed >= 0 && elapsed < OTP_COOLDOWN_SECONDS) {
        // Another widget size may have just initiated login seconds ago; wait briefly and check cache
        if (elapsed < 22) {
          await sleepMs(3500)
          const fresh = getCachedSession()
          if (isSessionValid(fresh, creds.email, 90)) {
            return fresh!
          }
        }
        const waitLeft = OTP_COOLDOWN_SECONDS - elapsed
        throw new Error(`OTP cooldown active (${waitLeft}s remaining). Please wait before requesting a new code.`)
      }

      // 1. Optional version check (mirrors iOS cold start)
      try {
        await fetch(VERSION_API_URL, {
          method: 'GET',
          timeout: 10,
          headers: baseSimbaHeaders()
        })
      } catch {
        // Non-blocking
      }

      // 2. Fetch fresh SAK (CRITICAL: must be fresh for every sign-in)
      const sakRes = await fetch(SAK_API_URL, {
        method: 'GET',
        timeout: 15,
        headers: baseSimbaHeaders()
      })
      const sakJson = await safeJson(sakRes)
      const sak: string | undefined = sakJson?.sak
      if (!sakRes.ok || !sak) {
        throw new Error(`Failed to fetch SAK (HTTP ${sakRes.status}): ${sakJson?.errorDescription || 'Unknown error'}`)
      }

      // 3. Request email OTP with fresh SAK (record timestamp immediately for cooldown safety)
      const afterTs = Math.floor(Date.now() / 1000) - 2
      saveOtpState({
        ...otpState,
        lastOtpEpoch: Math.floor(Date.now() / 1000)
      })

      const otpRes = await fetch(OTP_API_URL, {
        method: 'POST',
        timeout: 20,
        headers: baseSimbaHeaders({ sak }),
        body: JSON.stringify({ email: creds.email })
      })
      const otpJson = await safeJson(otpRes)
      const sessionToken: string | undefined = otpJson?.sessionToken
      if (!otpRes.ok || !sessionToken) {
        throw new Error(
          `Failed to send OTP (HTTP ${otpRes.status}): ${otpJson?.errorDescription || otpJson?.message || 'Unknown error'}`
        )
      }

      // 4. Fetch OTP code via user's Google Apps Script
      const retries = options?.widgetBudget ? 5 : 8
      const interval = 3
      const scriptUrl = buildOtpFetchUrl(creds.otpUrl, afterTs, retries, interval)
      const mailRes = await fetch(scriptUrl, {
        method: 'GET',
        timeout: retries * interval + 15
      })
      const mailJson = await safeJson(mailRes)
      if (!mailJson || mailJson.ok !== true || !mailJson.code) {
        throw new Error(
          `OTP script error (HTTP ${mailRes.status}): ${mailJson?.message || mailJson?.error || 'Invalid response or timed out'}`
        )
      }
      const otpCode = String(mailJson.code).trim()

      // 5. Complete sign-in using the SAME fresh SAK + OTP + sessionToken
      const signinRes = await fetch(SIGNIN_API_URL, {
        method: 'POST',
        timeout: 20,
        headers: baseSimbaHeaders({ sak }),
        body: JSON.stringify({
          email: creds.email,
          otp: otpCode,
          sessionToken
        })
      })
      const signinJson = await safeJson(signinRes)
      const sess = signinJson?.session
      if (!signinRes.ok || !sess?.AccessToken || !sess?.Authorization) {
        throw new Error(
          `Sign-in failed (HTTP ${signinRes.status}): ${signinJson?.errorDescription || signinJson?.message || 'Unknown error'}`
        )
      }

      const session: SessionData = {
        sak,
        email: creds.email,
        accessToken: sess.AccessToken,
        authorization: sess.Authorization,
        version: sess.version,
        signedInAt: new Date().toISOString()
      }

      saveCachedSession(session)

      const settings = loadSettings()
      const { currentSlotId } = getScheduleWindow(settings.schedulePreset)
      saveOtpState({
        lastOtpEpoch: Math.floor(Date.now() / 1000),
        lastCompletedSlotId: currentSlotId
      })

      return session
    } finally {
      activeLoginPromise = null
    }
  })()

  return await activeLoginPromise
}

// =============== Authenticated SIMBA API Calls ===============

async function authorizedSimbaGet(url: string, session: SessionData): Promise<{ status: number; json: any }> {
  const res = await fetch(url, {
    method: 'GET',
    timeout: 18,
    headers: baseSimbaHeaders({
      sak: session.sak,
      accesstoken: session.accessToken,
      authorization: `Bearer ${session.authorization}`
    })
  })
  let json: any = null
  try {
    json = await res.json()
  } catch {
    json = null
  }
  return { status: res.status, json }
}

function isAuthErrorStatus(status: number, json: any): boolean {
  if (status === 401 || status === 403 || status === 499) return true
  const code = String(json?.errorCode || '').toUpperCase()
  return code.includes('UNAUTHORIZED') || code.includes('TOKEN')
}

async function fetchAllAccountData(session: SessionData): Promise<UsageData> {
  const [profileRes, billingRes, usageRes] = await Promise.all([
    authorizedSimbaGet(PROFILE_API_URL, session),
    authorizedSimbaGet(BILLING_API_URL, session),
    authorizedSimbaGet(USAGE_API_URL, session)
  ])

  if (
    isAuthErrorStatus(usageRes.status, usageRes.json) ||
    isAuthErrorStatus(billingRes.status, billingRes.json)
  ) {
    const err: any = new Error('SIMBA session expired')
    err.isAuthExpired = true
    throw err
  }

  if (usageRes.status !== 200 || !usageRes.json) {
    throw new Error(`Usage API error (HTTP ${usageRes.status})`)
  }

  const profileObj = profileRes.status === 200 ? profileRes.json?.profile : null
  const billingAccounts: any[] =
    billingRes.status === 200 && Array.isArray(billingRes.json?.billingAccounts)
      ? billingRes.json.billingAccounts
      : []
  const rawUsages: any[] = Array.isArray(usageRes.json?.usages) ? usageRes.json.usages : []

  // Collect all unique MSISDNs across billing & usage
  const msisdnSet = new Set<string>()
  const billingByMsisdn: Record<string, any> = {}
  for (const acc of billingAccounts) {
    const mobiles = Array.isArray(acc?.mobiles) ? acc.mobiles : []
    for (const m of mobiles) {
      if (m?.value) {
        const num = String(m.value)
        msisdnSet.add(num)
        billingByMsisdn[num] = acc
      }
    }
  }
  for (const u of rawUsages) {
    if (u?.msisdn) msisdnSet.add(String(u.msisdn))
  }

  const msisdns = Array.from(msisdnSet)

  // Fetch wallet balances for each MSISDN in parallel
  const walletMap: Record<string, WalletBalance> = {}
  await Promise.allSettled(
    msisdns.map(async msisdn => {
      const wRes = await authorizedSimbaGet(
        `${WALLET_API_URL}?msisdn=${encodeURIComponent(msisdn)}`,
        session
      )
      if (wRes.status === 200 && Array.isArray(wRes.json?.walletBalances)) {
        const entry =
          wRes.json.walletBalances.find((x: any) => String(x?.msisdn) === msisdn) ??
          wRes.json.walletBalances[0]
        if (entry && entry.balanceInCents != null) {
          const cents = Number(entry.balanceInCents) || 0
          const sgd = cents / 100
          const fullAmt = sgd.toFixed(2)
          const compactAmt = cents % 100 === 0 ? String(Math.round(sgd)) : fullAmt
          walletMap[msisdn] = {
            amount: fullAmt,
            compactAmount: compactAmt,
            rawCents: cents,
            lastUpdated: entry.lastUpdatedDate
          }
        }
      }
    })
  )

  const usageByMsisdn: Record<string, any> = {}
  for (const u of rawUsages) {
    if (u?.msisdn) usageByMsisdn[String(u.msisdn)] = u
  }

  const knownAllowanceNames: string[] = []

  const lines: LineUsage[] = msisdns.map(msisdn => {
    const acc = billingByMsisdn[msisdn]
    const usageEntry = usageByMsisdn[msisdn]
    const allowances: any[] = Array.isArray(usageEntry?.allowances) ? usageEntry.allowances : []

    const rawData = allowances.filter(a => String(a?.category).toUpperCase() === 'DATA')
    const rawVoice = allowances.filter(a => String(a?.category).toUpperCase() === 'VOICE')
    const rawSms = allowances.filter(a => String(a?.category).toUpperCase() === 'SMS')

    // Ensure Main Data appears first
    rawData.sort((a, b) => {
      const aMain = /main/i.test(String(a?.name || '')) ? 0 : 1
      const bMain = /main/i.test(String(b?.name || '')) ? 0 : 1
      return aMain - bMain
    })

    const dataItems: AllowanceItem[] = rawData.map((a, idx) => {
      const name = String(a?.name || `Data ${idx + 1}`).trim()
      knownAllowanceNames.push(name)
      const { shortName, detailTag } = splitAllowanceName(name)
      const entitled = Math.max(0, Number(a?.entitledValue) || 0)
      const remaining = Math.max(0, Number(a?.remainingValue) || 0)
      const hasRollover = entitled > 0 && remaining > entitled
      const percent = entitled > 0 ? Math.min(100, Math.max(0, (remaining / entitled) * 100)) : 100
      const remFmt = formatBytesValue(remaining)
      const entFmt = entitled > 0 ? formatBytesValue(entitled) : null
      const usedBytes = entitled > remaining ? entitled - remaining : 0
      const usedFmt = !hasRollover && entitled > 0 ? formatBytesValue(usedBytes) : null

      return {
        name,
        shortName,
        detailTag,
        category: 'DATA',
        unitType: String(a?.unitType || 'BYTES'),
        number: remFmt.number,
        compactNumber: remFmt.compactNumber,
        unit: remFmt.unit,
        entitledText: entFmt ? `${entFmt.number} ${entFmt.unit}` : undefined,
        usedText: usedFmt ? `${usedFmt.number} ${usedFmt.unit}` : undefined,
        percent,
        hasRollover,
        colorHex: DATA_TIER_COLORS[idx % DATA_TIER_COLORS.length],
        endDate: a?.endDate,
        endDateLabel: parseSimbaEndDate(a?.endDate)
      }
    })

    // Aggregate VOICE items (seconds -> minutes)
    let voiceItem: AllowanceItem | null = null
    if (rawVoice.length > 0) {
      let totalEntitledSec = 0
      let totalRemSec = 0
      let endDate: string | undefined
      for (const v of rawVoice) {
        totalEntitledSec += Math.max(0, Number(v?.entitledValue) || 0)
        totalRemSec += Math.max(0, Number(v?.remainingValue) || 0)
        if (!endDate && v?.endDate) endDate = v.endDate
      }
      const remMin = Math.round(totalRemSec / 60)
      const entMin = Math.round(totalEntitledSec / 60)
      const hasRollover = entMin > 0 && remMin > entMin
      const percent = entMin > 0 ? Math.min(100, Math.max(0, (remMin / entMin) * 100)) : 100
      voiceItem = {
        name: String(rawVoice[0]?.name || 'Voice'),
        shortName: 'Voice',
        category: 'VOICE',
        unitType: 'SECONDS',
        number: formatNumberWithCommas(String(remMin)),
        compactNumber: formatMinutesCompact(remMin),
        unit: 'min',
        entitledText: entMin > 0 ? `${formatNumberWithCommas(String(entMin))} min` : undefined,
        percent,
        hasRollover,
        colorHex: '#10B981',
        endDate,
        endDateLabel: parseSimbaEndDate(endDate)
      }
    }

    // Aggregate SMS items
    let smsItem: AllowanceItem | null = null
    if (rawSms.length > 0) {
      let totalEntitled = 0
      let totalRem = 0
      let endDate: string | undefined
      for (const s of rawSms) {
        totalEntitled += Math.max(0, Number(s?.entitledValue) || 0)
        totalRem += Math.max(0, Number(s?.remainingValue) || 0)
        if (!endDate && s?.endDate) endDate = s.endDate
      }
      const hasRollover = totalEntitled > 0 && totalRem > totalEntitled
      const percent =
        totalEntitled > 0 ? Math.min(100, Math.max(0, (totalRem / totalEntitled) * 100)) : 100
      smsItem = {
        name: String(rawSms[0]?.name || 'SMS'),
        shortName: 'SMS',
        category: 'SMS',
        unitType: 'COUNTERS',
        number: formatNumberWithCommas(String(totalRem)),
        compactNumber: formatNumberWithCommas(String(totalRem)),
        unit: 'SMS',
        entitledText: totalEntitled > 0 ? formatNumberWithCommas(String(totalEntitled)) : undefined,
        percent,
        hasRollover,
        colorHex: '#6366F1',
        endDate,
        endDateLabel: parseSimbaEndDate(endDate)
      }
    }

    const cycleEndLabel =
      dataItems.find(d => d.endDateLabel)?.endDateLabel ||
      voiceItem?.endDateLabel ||
      smsItem?.endDateLabel

    return {
      msisdn,
      accountNo: String(acc?.accountNo || ''),
      accountName: String(acc?.name || `Mobile: ${msisdn}`),
      state: String(acc?.state || 'active'),
      cycleName: String(acc?.cycleSpecificationName || ''),
      cycleEndLabel,
      balance: walletMap[msisdn] ?? null,
      dataItems,
      voiceItem,
      smsItem
    }
  })

  if (knownAllowanceNames.length > 0) {
    try {
      saveKnownAllowances(knownAllowanceNames)
    } catch {
      // ignore
    }
  }

  const now = new Date()
  return {
    profileName: String(profileObj?.name || ''),
    email: String(profileObj?.email || session.email),
    lines,
    updatedAt: formatTime(now),
    fetchedAt: now.toISOString()
  }
}

// =============== Scheduled Slot Decision Logic ===============

function isSlotDueForOtpLogin(settings: Settings): boolean {
  const cached = getCachedUsage()
  if (!cached) return true // Never fetched before -> allow initial OTP login

  const now = new Date()
  const { currentSlotDate, currentSlotId } = getScheduleWindow(settings.schedulePreset, now)
  const otpState = getOtpState()

  // Already completed an OTP login in this slot
  if (otpState.lastCompletedSlotId === currentSlotId) {
    return false
  }

  // Also check if we already have fresh data fetched at or after currentSlotDate
  const fetchedMs = new Date(cached.fetchedAt).getTime()
  if (Number.isFinite(fetchedMs) && fetchedMs >= currentSlotDate.getTime()) {
    return false
  }

  return true
}

// =============== Main Entry: loadUsageData ===============

export async function loadUsageData(options?: {
  mode?: LoadMode
  forceLogin?: boolean
  widgetBudget?: boolean
}): Promise<LoadUsageResult> {
  const creds = getCredentials()
  if (!creds) throw new NoCredentialsError()

  const mode: LoadMode = options?.mode ?? 'manual'
  const settings = loadSettings()
  const { nextSlotTimeLabel } = getScheduleWindow(settings.schedulePreset)

  if (options?.forceLogin) {
    clearSessionCache()
  }

  // Path A: Try reusing cached valid JWT first (0 OTP emails!)
  let session = getCachedSession()
  if (!options?.forceLogin && isSessionValid(session, creds.email, 90)) {
    try {
      const liveData = await fetchAllAccountData(session!)
      saveCachedUsage(liveData)
      return {
        data: liveData,
        source: 'live',
        jwtActive: true,
        waitingNextSlot: false,
        nextSyncLabel: nextSlotTimeLabel
      }
    } catch (e: any) {
      if (!e?.isAuthExpired) {
        throw e
      }
      // JWT was revoked server-side -> clear and fall through to OTP decision
      clearSessionCache()
      session = null
    }
  }

  // Path B: JWT is expired or missing. Decide whether OTP login is allowed right now.
  const canSendOtp =
    mode === 'manual' || Boolean(options?.forceLogin) || isSlotDueForOtpLogin(settings)

  if (!canSendOtp) {
    const cached = getCachedUsage()
    if (cached) {
      return {
        data: cached.data,
        source: 'cache',
        jwtActive: false,
        waitingNextSlot: true,
        nextSyncLabel: nextSlotTimeLabel
      }
    }
  }

  // Path C: Perform full fresh SAK -> OTP -> SignIn flow
  const freshSession = await performOtpLogin({ widgetBudget: options?.widgetBudget })
  const liveData = await fetchAllAccountData(freshSession)
  saveCachedUsage(liveData)

  return {
    data: liveData,
    source: 'live',
    jwtActive: true,
    waitingNextSlot: false,
    nextSyncLabel: nextSlotTimeLabel
  }
}
