import type { AppLanguage } from './settings'

const EN = {
  // Tabs & Nav
  tabUsage: 'Usage',
  tabSettings: 'Settings',
  navUsage: 'SIMBA Usage',
  navSettings: 'Settings',
  back: 'Back',
  cancel: 'Cancel',
  login: 'Sign In',
  account: 'Account',

  // Usage Page & Card
  connectTitle: 'Connect SIMBA Account',
  connectDesc:
    'Enter your SIMBA email and Gmail OTP script URL to view real-time data, wallet balance, voice & SMS, and add Home Screen widgets.',
  connectBtn: 'Configure SIMBA Account',
  balanceTitle: 'Wallet Balance',
  voiceTitle: 'Voice & IDD',
  smsTitle: 'SMS',
  dataSectionTitle: 'Data Allowances',
  statusActive: 'Active',
  statusLow: 'Low Balance',
  statusLowShort: 'Low',
  rolloverBadge: 'Rollover',
  monthlyPrefix: 'Monthly',
  remainingPrefix: 'Left',
  usedPrefix: 'Used',
  resetsPrefix: 'Resets',
  allHiddenNote: 'All items are hidden. Re-enable them in Settings.',
  fetchingData: 'Syncing SIMBA usage…',
  tapToRefresh: 'Tap refresh to fetch latest usage',
  noData: 'No Data',
  sourceLive: 'Live',
  sourceCache: 'Cached',
  jwtActiveTag: 'JWT active',
  nextSyncPrefix: 'Next sync',
  updatedSuffix: 'updated',
  refreshLabel: 'Refresh',
  refreshTimeLabel: 'Updated',
  refreshedAtSuffix: '',

  // Login Sheet
  manageAccount: 'SIMBA Account',
  loginSimba: 'Connect SIMBA',
  credentialsHeader: 'SIMBA Credentials',
  emailTitle: 'Email',
  emailPrompt: 'SIMBA account email (e.g. you@gmail.com)',
  otpUrlTitle: 'OTP Script URL',
  otpUrlPrompt: 'https://script.google.com/macros/s/.../exec?token=...',
  credentialsNote:
    'Email and OTP Script URL are stored securely in local Keychain. Login fetches a fresh SAK, triggers an email OTP, reads the 6-digit code via your Apps Script, and caches the JWT locally.',
  verifyingLogin: 'Fetching SAK, sending OTP & signing in…',
  testAndSave: 'Verify Login & Save',
  testingLogin: 'Signing in via OTP…',
  saveOnly: 'Save Only (Offline)',
  logout: 'Sign Out',
  logoutConfirmTitle: 'Sign Out',
  logoutConfirmMsg:
    'Remove your SIMBA email, OTP script URL, cached JWT, and local usage data from this device?',

  // Settings Page
  sectionAccount: 'Account',
  simbaAccount: 'SIMBA Account',
  notLoggedIn: 'Not Configured',
  privacyMode: 'Privacy Mode (Mask Email & No.)',
  lineSelection: 'Active Line',
  sectionDisplay: 'Display Items',
  showBalance: 'Wallet Balance (Corner)',
  showVoice: 'Voice Minutes (Corner)',
  showSms: 'SMS Allowance (Corner)',
  refreshPlans: 'Sync Allowance List',
  refreshingPlans: 'Syncing Allowances…',
  displayNote:
    'Data allowances are featured in the main area of widgets, while Balance, Voice, and SMS appear neatly as compact corner indicators.',
  sectionSchedule: 'Sync Schedule & Token',
  otpScheduleTitle: 'Daily OTP Sync Slots',
  apiRefreshTitle: 'Active JWT Refresh',
  jwtStatusTitle: 'Session JWT',
  jwtValidSuffix: 'min left',
  jwtExpiredLabel: 'Expired (waiting next slot)',
  scheduleNote:
    'While your JWT is valid (~1h), widgets refresh via API every 30 min without sending emails. Once expired, widgets display cached data and only request a new email OTP at your scheduled daily slots (or when you manually tap Refresh).',
  sectionWidget: 'Widget Style',
  progressStyle: 'Data Style',
  progressBar: 'Linear Bar',
  progressRing: 'Circular Ring',
  widgetStyle: 'Widget Theme',
  styleColor: 'Color (SIMBA Accent)',
  styleClear: 'Clear (Minimal)',
  previewWidget: 'Preview Widget',
  chooseSize: 'Choose Size',
  sizeSmall: 'Small Widget',
  sizeMedium: 'Medium Widget',
  sizeLarge: 'Large Widget',
  reloadNow: 'Reload Widgets Now',
  widgetNote:
    'Color theme highlights SIMBA coral-orange accents with distinct tones for Main, APAC, and Global data. Clear theme uses minimalist monochrome chrome for transparent Home Screens.',
  sectionAppearance: 'Appearance & Language',
  language: 'Language / 语言',
  langEn: 'English',
  langZh: '中文',
  backgroundTheme: 'App Background',
  themeWarm: 'Warm Paper (Default)',
  themeMist: 'Mist Haze',
  themeBlue: 'Cool Blue',
  themeSystem: 'System Default',
  sectionAbout: 'About',
  version: 'Version',

  // Alerts
  refreshedTitle: 'Synced',
  refreshFailedTitle: 'Sync Failed',
  previewFailedTitle: 'Preview Failed',
  reloadRequestedTitle: 'Reload Requested',
  reloadRequestedMsg:
    'Requested WidgetKit to reload SIMBA widgets. iOS may apply the update shortly.',
  needLoginFirst: 'Please configure your SIMBA email and OTP script URL first.',
  noPlansFetched: 'No data allowances were returned. Please try again later.',

  // Widget empty states
  widgetNotLoggedInTitle: 'Setup SIMBA',
  widgetNotLoggedInMsg: 'Open SIMBA Usage to set email & OTP URL',
  widgetLoadFailedTitle: 'Sync Failed',
  widgetLoadFailedMsg: 'Open app or tap refresh to retry',
  widgetAllHiddenTitle: 'All Hidden',
  widgetAllHiddenMsg: 'Enable display items in Settings'
} as const

const ZH: Record<keyof typeof EN, string> = {
  tabUsage: '用量',
  tabSettings: '设置',
  navUsage: 'SIMBA 用量',
  navSettings: '设置',
  back: '返回',
  cancel: '取消',
  login: '配置',
  account: '账号',

  connectTitle: '连接 SIMBA 账号',
  connectDesc:
    '填写 SIMBA 登录邮箱与 Gmail 验证码脚本地址，即可自动获取流量、钱包余额、通话与短信，并添加到桌面小组件。',
  connectBtn: '配置 SIMBA 账号',
  balanceTitle: '钱包余额',
  voiceTitle: '通话时长',
  smsTitle: '短信余量',
  dataSectionTitle: '流量套餐',
  statusActive: '正常',
  statusLow: '余额偏低',
  statusLowShort: '偏低',
  rolloverBadge: '含结转',
  monthlyPrefix: '月额',
  remainingPrefix: '剩余',
  usedPrefix: '已用',
  resetsPrefix: '重置',
  allHiddenNote: '已在设置中隐藏所有显示项，可在「设置」页重新开启。',
  fetchingData: '正在同步 SIMBA 用量…',
  tapToRefresh: '点击右上角刷新按钮同步数据',
  noData: '暂无数据',
  sourceLive: '在线',
  sourceCache: '缓存',
  jwtActiveTag: 'JWT 有效',
  nextSyncPrefix: '下次发码',
  updatedSuffix: '更新',
  refreshLabel: '刷新',
  refreshTimeLabel: '更新',
  refreshedAtSuffix: '',

  manageAccount: '管理 SIMBA 账号',
  loginSimba: '配置 SIMBA 账号',
  credentialsHeader: 'SIMBA 账号与取码脚本',
  emailTitle: '登录邮箱',
  emailPrompt: '输入 SIMBA 注册邮箱',
  otpUrlTitle: '取码脚本地址',
  otpUrlPrompt: 'https://script.google.com/macros/s/.../exec?token=...',
  credentialsNote:
    '邮箱与脚本地址仅保存在本机 Keychain。登录时会自动获取新 SAK、发送邮箱 OTP、通过你的 Apps Script 取码完成登录并缓存 JWT。',
  verifyingLogin: '正在获取 SAK、发码并自动登录…',
  testAndSave: '测试登录并保存',
  testingLogin: '正在自动 OTP 登录…',
  saveOnly: '仅保存配置（暂不发码）',
  logout: '退出登录',
  logoutConfirmTitle: '退出登录',
  logoutConfirmMsg: '将从本机移除 SIMBA 账号、脚本地址、缓存 JWT 与用量记录，确认继续吗？',

  sectionAccount: '账号',
  simbaAccount: 'SIMBA 账号',
  notLoggedIn: '未配置',
  privacyMode: '隐私模式（隐藏邮箱与号码）',
  lineSelection: '当前号码',
  sectionDisplay: '显示项',
  showBalance: '钱包余额（角落显示）',
  showVoice: '通话时长（角落显示）',
  showSms: '短信余量（角落显示）',
  refreshPlans: '同步流量套餐列表',
  refreshingPlans: '正在同步列表…',
  displayNote:
    '小组件主区域专注展示流量（Data）余量；余额、通话和短信以精致角标展示在角落。',
  sectionSchedule: '定时刷新与 Token 策略',
  otpScheduleTitle: '每日定时发码时段',
  apiRefreshTitle: 'JWT 有效期内 API 刷新',
  jwtStatusTitle: '当前会话 JWT',
  jwtValidSuffix: '分钟有效',
  jwtExpiredLabel: '已过期（等待下个时段）',
  scheduleNote:
    'JWT 有效期内（约 1 小时）默认每 30 分钟直接用 API 刷新，不发邮件；过期后小组件保持展示缓存，仅在每日固定时段（或手动点刷新）才发邮件重新登录。',
  sectionWidget: '小组件样式',
  progressStyle: '流量进度样式',
  progressBar: '直线条 (Bar)',
  progressRing: '圆环形 (Ring)',
  widgetStyle: '小组件风格',
  styleColor: '默认（SIMBA 彩色）',
  styleClear: 'Clear（简约透明）',
  previewWidget: '预览小组件',
  chooseSize: '选择尺寸',
  sizeSmall: '小号小组件 (Small)',
  sizeMedium: '中号小组件 (Medium)',
  sizeLarge: '大号小组件 (Large)',
  reloadNow: '立即刷新小组件',
  widgetNote:
    '彩色风格采用 SIMBA 品牌橙红徽标与分档流量配色；简约风格适配透明桌面与着色模式。',
  sectionAppearance: '外观与语言',
  language: '语言 / Language',
  langEn: 'English',
  langZh: '中文',
  backgroundTheme: '页面背景主题',
  themeWarm: '暖纸（默认）',
  themeMist: '雾霭',
  themeBlue: '冷静蓝',
  themeSystem: '系统默认',
  sectionAbout: '关于',
  version: '版本',

  refreshedTitle: '同步成功',
  refreshFailedTitle: '同步失败',
  previewFailedTitle: '预览失败',
  reloadRequestedTitle: '已请求刷新',
  reloadRequestedMsg: '已通知系统刷新 SIMBA 小组件，iOS 将很快更新画面。',
  needLoginFirst: '请先配置 SIMBA 邮箱与取码脚本地址。',
  noPlansFetched: '未获取到流量套餐项，请稍后重试。',

  widgetNotLoggedInTitle: '未配置 SIMBA',
  widgetNotLoggedInMsg: '请打开脚本填写邮箱与取码地址',
  widgetLoadFailedTitle: '同步失败',
  widgetLoadFailedMsg: '打开 App 或点刷新重试',
  widgetAllHiddenTitle: '已全部隐藏',
  widgetAllHiddenMsg: '请在设置页重新开启显示项'
}

export type Strings = typeof EN

export function getStrings(lang: AppLanguage): Strings {
  return lang === 'zh' ? (ZH as unknown as Strings) : EN
}

export function formatMinutesLabel(m: number, lang: AppLanguage): string {
  if (lang === 'zh') {
    return m >= 60 ? `${m / 60} 小时` : `${m} 分钟`
  }
  return m >= 60 ? `${m / 60} hr` : `${m} min`
}

export function formatRelativeTime(iso: string | undefined, lang: AppLanguage): string {
  if (!iso) return ''
  const ts = new Date(iso).getTime()
  if (!Number.isFinite(ts)) return ''
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000))
  if (diffSec < 60) return lang === 'zh' ? '刚刚' : 'Just now'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return lang === 'zh' ? `${diffMin} 分钟前` : `${diffMin}m ago`
  const diffHour = Math.floor(diffMin / 60)
  if (diffHour < 24) return lang === 'zh' ? `${diffHour} 小时前` : `${diffHour}h ago`
  const diffDay = Math.floor(diffHour / 24)
  return lang === 'zh' ? `${diffDay} 天前` : `${diffDay}d ago`
}
