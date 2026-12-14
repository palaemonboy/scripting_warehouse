import type { CardItem } from './api'
import type { AppLanguage } from './settings'

const ZH = {
  // Tabs & Nav
  tabUsage: '用量',
  tabSettings: '设置',
  navUsage: '用量',
  navSettings: '设置',
  back: '返回',
  cancel: '取消',
  login: '登录',
  account: '账号',

  // Usage Page & Card
  connectTitle: '连接 CUniq 账号',
  connectDesc:
    '登录后即可查看新加坡联通的话费余额与各地区流量用量，并在主屏幕添加透明或彩色小组件。',
  connectBtn: '登录 CUniq 账号',
  balanceTitle: '话费余额',
  voiceTitle: '通话剩余',
  smsTitle: '短信剩余',
  voiceShortLabel: '通话',
  smsShortLabel: '短信',
  unlimitedLabel: '不限量',
  statusActive: '可用',
  statusAccountActive: '账户可用',
  statusLow: '余额不足',
  statusLowShort: '偏低',
  remainingPrefix: '剩余',
  usedPrefix: '已用',
  totalPrefix: '共',
  planTotal: '套餐总量',
  allHiddenNote: '已在设置中隐藏所有显示项，可在「设置」页重新开启。',
  fetchingData: '正在拉取最新用量…',
  tapToRefresh: '点击右上角按钮刷新用量',
  noData: '暂无数据',
  sourceLive: '在线',
  sourceCache: '缓存',
  updatedSuffix: '更新',
  refreshLabel: '刷新',
  refreshTimeLabel: '刷新时间',
  refreshedAtSuffix: '刷新',

  // Login Sheet
  manageAccount: '管理账号',
  loginCUniq: '登录 CUniq',
  credentialsHeader: 'CUniq 账号凭据',
  emailTitle: '邮箱',
  emailPrompt: '输入 CUniq 登录邮箱',
  passwordTitle: '密码',
  passwordPrompt: '输入登录密码',
  credentialsNote:
    '账号密码仅保存在本机 Keychain，若 Keychain 中已有记录会自动读取，无需重复输入；登录密码经官网 RSA 公钥加密发送。',
  verifyingLogin: '正在验证登录并同步流量地区…',
  testAndSave: '测试登录并保存',
  testingLogin: '正在登录验证…',
  saveOnly: '仅保存账号（不立即联网）',
  logout: '退出登录',
  logoutConfirmTitle: '退出登录',
  logoutConfirmMsg: '将从本机 Keychain 移除 CUniq 账号与本地缓存，确认继续吗？',

  // Settings Page
  sectionAccount: '账号',
  cuniqAccount: 'CUniq 账号',
  notLoggedIn: '未登录',
  privacyMode: '隐私模式（隐藏邮箱）',
  sectionDisplay: '显示项',
  refreshRegions: '刷新流量地区列表',
  refreshingRegions: '正在刷新地区列表…',
  displayNote: '新出现的流量地区默认自动显示；隐藏项会同时作用于用量页与桌面小组件。',
  sectionWidget: '小组件',
  progressStyle: '进度样式',
  progressBar: '直线条 (Bar)',
  progressRing: '圆环形 (Ring)',
  widgetStyle: '小组件风格',
  styleColor: '默认（彩色）',
  styleClear: 'Clear（简约）',
  refreshInterval: '刷新间隔',
  previewWidget: '预览小组件',
  chooseSize: '选择尺寸',
  sizeSmall: '小号小组件 (Small)',
  sizeMedium: '中号小组件 (Medium)',
  sizeLarge: '大号小组件 (Large)',
  reloadNow: '立即刷新小组件',
  widgetNote:
    '圆环形更适合同时展示多个流量地区；直线条适合查看剩余/总量明细。\n彩色：品牌徽标与预警色；简约：无底色徽标与镂空样式，适配透明桌面。\n\niOS 会按系统预算调度自动刷新，中号与大号小组件支持点击右上角图标立即刷新。',
  sectionAppearance: '外观与语言',
  language: '语言 / Language',
  langZh: '中文',
  langEn: 'English',
  backgroundTheme: '背景主题',
  themeMist: '雾霭（默认）',
  themeWarm: '暖纸',
  themeBlue: '冷静蓝',
  themeSystem: '系统默认',
  sectionAbout: '关于',
  version: '版本',

  // Alerts
  refreshedTitle: '已刷新',
  refreshFailedTitle: '刷新失败',
  previewFailedTitle: '预览失败',
  reloadRequestedTitle: '已请求刷新',
  reloadRequestedMsg: '已通知系统更新小组件。iOS 可能会根据系统预算稍后生效。',
  needLoginFirst: '请先登录 CUniq 账号',
  noRegionsFetched: '当前未获取到流量地区，请稍后重试。',

  // Widget empty states
  widgetNotLoggedInTitle: '未登录 CUniq',
  widgetNotLoggedInMsg: '请先打开脚本设置账号',
  widgetLoadFailedTitle: '加载失败',
  widgetLoadFailedMsg: '请稍后重试',
  widgetAllHiddenTitle: '没有可显示的项目',
  widgetAllHiddenMsg: '已隐藏全部项目，请在 App 设置页重新开启'
} as const

const EN: Record<keyof typeof ZH, string> = {
  tabUsage: 'Usage',
  tabSettings: 'Settings',
  navUsage: 'Usage',
  navSettings: 'Settings',
  back: 'Back',
  cancel: 'Cancel',
  login: 'Sign In',
  account: 'Account',

  connectTitle: 'Connect CUniq Account',
  connectDesc:
    'Sign in to view your CUniq Singapore balance and regional data usage, and add colorful or transparent widgets to your Home Screen.',
  connectBtn: 'Sign In to CUniq',
  balanceTitle: 'Balance',
  voiceTitle: 'Voice',
  smsTitle: 'SMS',
  voiceShortLabel: 'Voice',
  smsShortLabel: 'SMS',
  unlimitedLabel: 'Unlimited',
  statusActive: 'Active',
  statusAccountActive: 'Active',
  statusLow: 'Low Balance',
  statusLowShort: 'Low',
  remainingPrefix: 'Left',
  usedPrefix: 'Used',
  totalPrefix: 'Total',
  planTotal: 'Plan Total',
  allHiddenNote: 'All items are hidden. Re-enable them in Settings.',
  fetchingData: 'Fetching latest usage…',
  tapToRefresh: 'Tap the refresh button to load usage',
  noData: 'No Data',
  sourceLive: 'Live',
  sourceCache: 'Cached',
  updatedSuffix: 'updated',
  refreshLabel: 'Refresh',
  refreshTimeLabel: 'Updated',
  refreshedAtSuffix: 'updated',

  manageAccount: 'Manage Account',
  loginCUniq: 'Sign In to CUniq',
  credentialsHeader: 'CUniq Credentials',
  emailTitle: 'Email',
  emailPrompt: 'Enter CUniq login email',
  passwordTitle: 'Password',
  passwordPrompt: 'Enter password',
  credentialsNote:
    'Credentials are stored securely in local Keychain and loaded automatically when available. Password is RSA-encrypted before login.',
  verifyingLogin: 'Verifying login and syncing regions…',
  testAndSave: 'Verify & Save',
  testingLogin: 'Verifying…',
  saveOnly: 'Save Only (Offline)',
  logout: 'Sign Out',
  logoutConfirmTitle: 'Sign Out',
  logoutConfirmMsg:
    'Remove your CUniq credentials from local Keychain and clear cached data?',

  sectionAccount: 'Account',
  cuniqAccount: 'CUniq Account',
  notLoggedIn: 'Not Signed In',
  privacyMode: 'Privacy Mode (Mask Email)',
  sectionDisplay: 'Display Items',
  refreshRegions: 'Refresh Data Regions',
  refreshingRegions: 'Refreshing Regions…',
  displayNote:
    'Newly detected regions are shown by default. Visibility applies to both the app and widgets.',
  sectionWidget: 'Widget',
  progressStyle: 'Progress Style',
  progressBar: 'Linear Bar',
  progressRing: 'Circular Ring',
  widgetStyle: 'Widget Theme',
  styleColor: 'Color (Default)',
  styleClear: 'Clear (Minimal)',
  refreshInterval: 'Refresh Interval',
  previewWidget: 'Preview Widget',
  chooseSize: 'Choose Size',
  sizeSmall: 'Small Widget',
  sizeMedium: 'Medium Widget',
  sizeLarge: 'Large Widget',
  reloadNow: 'Reload Widgets Now',
  widgetNote:
    'Circular Ring fits more regions cleanly at once; Linear Bar highlights remaining/total details.\nColor: brand badge & severity colors. Clear: minimal monochrome style for transparent Home Screens.\n\nMedium and Large widgets include a tap-to-refresh button in the top-right corner.',
  sectionAppearance: 'Appearance & Language',
  language: 'Language / 语言',
  langZh: '中文',
  langEn: 'English',
  backgroundTheme: 'Background Theme',
  themeMist: 'Mist Haze (Default)',
  themeWarm: 'Warm Paper',
  themeBlue: 'Cool Blue',
  themeSystem: 'System Default',
  sectionAbout: 'About',
  version: 'Version',

  refreshedTitle: 'Refreshed',
  refreshFailedTitle: 'Refresh Failed',
  previewFailedTitle: 'Preview Failed',
  reloadRequestedTitle: 'Reload Requested',
  reloadRequestedMsg:
    'Requested WidgetKit to reload widgets. iOS may apply the update shortly.',
  needLoginFirst: 'Please sign in to your CUniq account first',
  noRegionsFetched: 'No data regions were returned. Please try again later.',

  widgetNotLoggedInTitle: 'Not Signed In',
  widgetNotLoggedInMsg: 'Open the script to sign in',
  widgetLoadFailedTitle: 'Load Failed',
  widgetLoadFailedMsg: 'Please try again later',
  widgetAllHiddenTitle: 'Nothing to Show',
  widgetAllHiddenMsg: 'All items are hidden. Enable them in Settings'
}

export type Strings = typeof ZH

export function getStrings(lang: AppLanguage): Strings {
  return lang === 'en' ? (EN as unknown as Strings) : ZH
}

export function formatMinutesLabel(m: number, lang: AppLanguage): string {
  if (lang === 'en') {
    return m >= 60 ? `${m / 60} hr` : `${m} min`
  }
  return m >= 60 ? `${m / 60} 小时` : `${m} 分钟`
}

export function formatVoiceShort(item: CardItem, lang: AppLanguage): string {
  if (item.unlimited) return '∞'
  return lang === 'en' ? `${item.number}m` : `${item.number}分`
}

export function formatSmsShort(item: CardItem, lang: AppLanguage): string {
  if (item.unlimited) return '∞'
  return lang === 'en' ? item.number : `${item.number}条`
}

export function formatVoiceFull(
  item: CardItem,
  lang: AppLanguage,
  includeTotal = true
): string {
  if (item.unlimited) return lang === 'en' ? 'Unlimited' : '不限量'
  const unit = lang === 'en' ? 'min' : '分钟'
  if (includeTotal && item.total) return `${item.number}/${item.total} ${unit}`
  return `${item.number} ${unit}`
}

export function formatSmsFull(
  item: CardItem,
  lang: AppLanguage,
  includeTotal = true
): string {
  if (item.unlimited) return lang === 'en' ? 'Unlimited' : '不限量'
  const unit = lang === 'en' ? 'SMS' : '条'
  if (includeTotal && item.total) return `${item.number}/${item.total} ${unit}`
  return `${item.number} ${unit}`
}

export function formatRelativeTime(iso: string | undefined, lang: AppLanguage): string {
  if (!iso) return ''
  const ts = new Date(iso).getTime()
  if (!Number.isFinite(ts)) return ''
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000))
  if (diffSec < 60) return lang === 'en' ? 'Just now' : '刚刚'
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return lang === 'en' ? `${diffMin}m ago` : `${diffMin} 分钟前`
  const diffHour = Math.floor(diffMin / 60)
  if (diffHour < 24) return lang === 'en' ? `${diffHour}h ago` : `${diffHour} 小时前`
  const diffDay = Math.floor(diffHour / 24)
  return lang === 'en' ? `${diffDay}d ago` : `${diffDay} 天前`
}
