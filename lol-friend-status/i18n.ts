import type { AppLanguage } from './settings'

const ZH = {
  // Tabs & Nav
  tabFriends: '订阅好友',
  tabSettings: '设置',
  navFriends: '掌盟订阅',
  navSettings: '设置',
  back: '返回',
  close: '关闭',
  bridge: 'Loon',

  // Hero & Friends Card
  brandTitle: '掌盟好友',
  badgeText: 'LOL 订阅',
  badgeTextTft: '云顶订阅',
  badgeShort: '订阅',
  onlineHeroTitle: '订阅好友在线',
  statusHasOnline: '有人在线',
  statusAllOffline: '全部离线',
  onlineUnit: '在线',
  subscribedUnit: '订阅',
  summaryOnline: '在线',
  summaryTotal: '已订阅',
  recentTeamTag: '常开黑',
  privacyTag: '战绩隐私',
  lastSeenPrefix: '最后在线',
  noRecentMatch: '暂无近期对局',
  lastMatchPrefix: '上局结束',
  endSuffix: '结束',
  winText: '胜',
  lossText: '负',

  // Setup & Empty states
  connectTitle: '连接 Loon 掌盟凭据',
  connectDesc:
    '请先在掌上英雄联盟 App 中对想关注的好友点击「订阅 / 上线提醒」（未订阅的好友不会显示），再在 Loon 中启用 mlol_friend.plugin 并打开一次掌盟「好友 → 订阅」页面，即可自动获取登录态。',
  connectBtn: '检查 Loon 凭据桥接',
  noSubsTitle: '尚未订阅任何好友',
  noSubsDesc: '请先在掌上英雄联盟「好友」列表中点击好友的上线提醒（订阅），随后下拉刷新即可同步。',
  allHiddenNote: '已在设置中隐藏所有订阅好友，可在「设置」页重新开启。',
  allOfflineHiddenNote: '当前订阅好友均离线（已开启隐藏离线好友）。',
  fetchingData: '正在从 Loon 拉取凭据并查询…',
  tapToRefresh: '点击右上角按钮刷新好友状态',
  noData: '暂无数据',
  sourceLive: '在线',
  sourceCache: '缓存',
  loonTag: 'Loon',
  localTag: '本地凭据',
  updatedSuffix: '更新',
  refreshLabel: '刷新',
  refreshTimeLabel: '刷新时间',
  refreshedAtSuffix: '刷新',

  // Loon Bridge Sheet
  bridgeSheetTitle: 'Loon 凭据桥接',
  bridgeSectionStatus: '凭据状态',
  bridgeSectionActions: '操作',
  bridgeUrlLabel: '桥接地址',
  bridgeCtLabel: 'ct（30天换票凭证）',
  bridgeTidLabel: 'tid（会话票据）',
  bridgeTokenLabel: 'access_token',
  bridgeSceneLabel: '角色 Scene',
  bridgeUncaptured: '未捕获',
  bridgeNote:
    '请求 https://mlol.qt.qq.com/__loon_creds__ 会被 Loon 在手机本地直接拦截并返回已捕获的掌盟凭据，不会发往腾讯服务器。',
  pullFromLoonBtn: '立即从 Loon 拉取凭据',
  pullingFromLoon: '正在连接 Loon 桥接…',
  refreshTicketBtn: '立即用 ct 换新 tid',
  refreshingTicket: '正在刷新票据…',
  clearCredsBtn: '清除本地凭据缓存',
  clearCredsConfirmTitle: '清除凭据',
  clearCredsConfirmMsg: '将清除 Scripting 中缓存的掌盟凭据与好友快照，不影响 Loon。确认继续吗？',

  // Settings Page
  sectionBridge: 'Loon 凭据',
  loonBridgeRow: 'Loon 凭据桥接',
  bridgeReady: '已就绪',
  bridgeNotReady: '未捕获',
  autoRefreshCt: 'tid 过期自动用 ct 换新票',
  bridgeSettingsNote:
    '开启后，仅当 tid 真正失效时小组件才自动用 30 天 ct 换新票（平时直查不耗额外往返）；若发现与掌盟 App 登录互踢，关闭此开关即可。',

  sectionDisplay: '显示项',
  showOffline: '显示离线中的订阅好友',
  showLastMatch: '显示上次对局结束时间',
  showTier: '显示段位',
  showLocation: '显示 IP 属地（车牌简称）',
  syncSubscribed: '同步订阅好友名单',
  syncingSubscribed: '正在同步订阅好友…',
  displayNote:
    '本组件仅展示已在掌上英雄联盟 App 中订阅（开启上线提醒）的好友，新订阅好友后点上方「同步订阅好友名单」即可刷新。开启「上次对局结束时间」会自动合并对比 LOL 与端游云顶之弈最近对局（LOL 显示胜/负，云顶显示名次；隐私好友离线时自动显示本地记录的「最后在线」时间）。',

  sectionWidget: '小组件',
  gameZone: '游戏分区',
  zoneLol: '英雄联盟 (LOL)',
  zoneTft: '云顶之弈 (TFT)',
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
    '彩色：品牌胶囊徽标与在线状态高亮；简约：无底色徽标与低干扰文字，适合透明或浅色桌面。\n\niOS 会按系统预算调度自动刷新，小/中/大号小组件均支持点击刷新图标立即刷新；长按编辑单个小组件的 Parameter 填入昵称关键字可只盯特定好友。',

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
  clearCacheBtn: '清除好友资料与战绩缓存',
  cacheClearedTitle: '已清除缓存',
  cacheClearedMsg: '已清除好友昵称与对局时长缓存，下次刷新将重新拉取。',

  // Alerts
  refreshedTitle: '已刷新',
  refreshFailedTitle: '刷新失败',
  previewFailedTitle: '预览失败',
  reloadRequestedTitle: '已请求刷新',
  reloadRequestedMsg: '已通知系统更新小组件。iOS 可能会根据系统预算稍后生效。',

  // Widget empty states
  widgetNotReadyTitle: '未获取掌盟凭据',
  widgetNotReadyMsg: '请启用 Loon 插件并打开掌盟好友页',
  widgetLoadFailedTitle: '加载失败',
  widgetLoadFailedMsg: '请点击刷新或检查 Loon',
  widgetNoSubsTitle: '暂无订阅好友',
  widgetNoSubsMsg: '请先在掌上英雄联盟中订阅想关注的好友',
  widgetAllHiddenTitle: '没有可显示的好友',
  widgetAllHiddenMsg: '已全部隐藏或当前均离线'
} as const

const EN: Record<keyof typeof ZH, string> = {
  tabFriends: 'Friends',
  tabSettings: 'Settings',
  navFriends: 'LOL Friends',
  navSettings: 'Settings',
  back: 'Back',
  close: 'Close',
  bridge: 'Loon',

  brandTitle: 'LOL Friends',
  badgeText: 'LOL Sub',
  badgeTextTft: 'TFT Sub',
  badgeShort: 'Sub',
  onlineHeroTitle: 'Subscribed Online',
  statusHasOnline: 'Active Now',
  statusAllOffline: 'All Offline',
  onlineUnit: 'Online',
  subscribedUnit: 'Subs',
  summaryOnline: 'Online',
  summaryTotal: 'Subscribed',
  recentTeamTag: 'Duo',
  privacyTag: 'Private',
  lastSeenPrefix: 'Last seen',
  noRecentMatch: 'No recent match',
  lastMatchPrefix: 'Ended',
  endSuffix: 'ended',
  winText: 'W',
  lossText: 'L',

  connectTitle: 'Connect Loon Bridge',
  connectDesc:
    'First subscribe to (enable online alerts for) the friends you want to track inside the LOL helper app, then enable mlol_friend.plugin in Loon and open the Friends / Subscribed tab once to capture credentials automatically.',
  connectBtn: 'Check Loon Bridge',
  noSubsTitle: 'No Subscribed Friends',
  noSubsDesc: 'Subscribe to friends in the LOL helper app, then pull to refresh.',
  allHiddenNote: 'All subscribed friends are hidden in Settings.',
  allOfflineHiddenNote: 'All subscribed friends are currently offline.',
  fetchingData: 'Fetching status via Loon…',
  tapToRefresh: 'Tap refresh to check friends',
  noData: 'No Data',
  sourceLive: 'Live',
  sourceCache: 'Cached',
  loonTag: 'Loon',
  localTag: 'Local',
  updatedSuffix: 'updated',
  refreshLabel: 'Refresh',
  refreshTimeLabel: 'Updated',
  refreshedAtSuffix: 'updated',

  bridgeSheetTitle: 'Loon Bridge',
  bridgeSectionStatus: 'Credentials',
  bridgeSectionActions: 'Actions',
  bridgeUrlLabel: 'Bridge URL',
  bridgeCtLabel: 'ct (30-day token)',
  bridgeTidLabel: 'tid (session token)',
  bridgeTokenLabel: 'access_token',
  bridgeSceneLabel: 'Role Scenes',
  bridgeUncaptured: 'Missing',
  bridgeNote:
    'Requests to https://mlol.qt.qq.com/__loon_creds__ are intercepted locally by Loon and never sent to Tencent servers.',
  pullFromLoonBtn: 'Pull Latest from Loon',
  pullingFromLoon: 'Contacting Loon…',
  refreshTicketBtn: 'Refresh tid with ct Now',
  refreshingTicket: 'Refreshing ticket…',
  clearCredsBtn: 'Clear Local Credentials',
  clearCredsConfirmTitle: 'Clear Credentials',
  clearCredsConfirmMsg: 'Remove cached credentials and snapshot from Scripting? Loon storage is untouched.',

  sectionBridge: 'Loon Credentials',
  loonBridgeRow: 'Loon Bridge Status',
  bridgeReady: 'Ready',
  bridgeNotReady: 'Not Ready',
  autoRefreshCt: 'Auto-refresh tid with ct',
  bridgeSettingsNote:
    'Lazily exchanges your 30-day ct for a fresh tid only when the server actually rejects the old tid (no extra round-trips on normal refreshes). Turn off if it logs out your helper app.',

  sectionDisplay: 'Display',
  showOffline: 'Show Offline Subscribed Friends',
  showLastMatch: 'Show Last Match End Time',
  showTier: 'Show Rank Tier',
  showLocation: 'Show IP Region Badge',
  syncSubscribed: 'Sync Subscribed List',
  syncingSubscribed: 'Syncing list…',
  displayNote:
    'Only friends you subscribed to (online alerts enabled) in the LOL helper app are shown. Tap "Sync Subscribed List" above after adding new ones. Compares latest LOL & PC TFT matches automatically (W/L for LOL, #1–#8 for TFT). Offline private friends fall back to locally tracked "Last seen".',

  sectionWidget: 'Widget',
  gameZone: 'Game Zone',
  zoneLol: 'League of Legends',
  zoneTft: 'Teamfight Tactics',
  widgetStyle: 'Widget Style',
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
    'Color: accent brand pill & status badges; Clear: borderless badge optimized for transparent Home Screens.\n\nSmall, Medium & Large widgets support tap-to-refresh on the refresh icon.',

  sectionAppearance: 'Appearance & Language',
  language: 'Language / 语言',
  langZh: '中文',
  langEn: 'English',
  backgroundTheme: 'Background Theme',
  themeMist: 'Mist Haze',
  themeWarm: 'Warm Paper',
  themeBlue: 'Cool Blue',
  themeSystem: 'System Default',

  sectionAbout: 'About',
  version: 'Version',
  clearCacheBtn: 'Clear Profile & Match Cache',
  cacheClearedTitle: 'Cache Cleared',
  cacheClearedMsg: 'Friend profiles and match duration cache cleared.',

  refreshedTitle: 'Refreshed',
  refreshFailedTitle: 'Refresh Failed',
  previewFailedTitle: 'Preview Failed',
  reloadRequestedTitle: 'Reload Requested',
  reloadRequestedMsg: 'Widget reload requested. iOS will update according to system budget.',

  widgetNotReadyTitle: 'Credentials Missing',
  widgetNotReadyMsg: 'Enable Loon plugin & open LOL helper',
  widgetLoadFailedTitle: 'Load Failed',
  widgetLoadFailedMsg: 'Tap refresh or check Loon',
  widgetNoSubsTitle: 'No Subscribed Friends',
  widgetNoSubsMsg: 'Subscribe to friends in the LOL helper app first',
  widgetAllHiddenTitle: 'Nothing to Display',
  widgetAllHiddenMsg: 'All hidden or currently offline'
}

export type Strings = typeof ZH

export function getStrings(lang: AppLanguage): Strings {
  return (lang === 'en' ? EN : ZH) as Strings
}

export function formatMinutesLabel(minutes: number, lang: AppLanguage): string {
  if (lang === 'en') {
    if (minutes < 60) return `${minutes} min`
    const h = minutes / 60
    return h === 1 ? '1 hour' : `${h} hours`
  }
  if (minutes < 60) return `${minutes} 分钟`
  return `${minutes / 60} 小时`
}

export function formatRelativeTime(iso: string | undefined, lang: AppLanguage): string {
  if (!iso) return ''
  const ts = Date.parse(iso)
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

/**
 * 格式化时间（用于「上次对局结束时间」与「最后在线时间」）：
 * - 1 小时内：刚刚 / X分前（完整版 X分钟前）
 * - 今天：HH:mm（完整版 今天 HH:mm）
 * - 昨天：昨天 HH:mm
 * - 2 ~ 10 天前：2天前 ~ 10天前（完整版附带 HH:mm）
 * - 超过 10 天：直接显示月-日，不加年（MM-DD）
 */
export function formatMatchEndTime(
  endTsSec: number,
  lang: AppLanguage,
  compact = false
): string {
  if (!endTsSec) return ''
  const now = new Date()
  const end = new Date(endTsSec * 1000)
  const diffSec = Math.max(0, Math.floor((now.getTime() - end.getTime()) / 1000))
  const hh = String(end.getHours()).padStart(2, '0')
  const mm = String(end.getMinutes()).padStart(2, '0')
  const hhmm = `${hh}:${mm}`

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()
  const startOfEndDay = new Date(end.getFullYear(), end.getMonth(), end.getDate()).getTime()
  const dayDiff = Math.max(0, Math.round((startOfToday - startOfEndDay) / 86400000))

  if (diffSec < 60) return lang === 'en' ? 'Just now' : '刚刚'
  if (dayDiff === 0 && diffSec < 3600) {
    const m = Math.floor(diffSec / 60)
    return lang === 'en' ? `${m}m ago` : compact ? `${m}分前` : `${m}分钟前`
  }

  if (dayDiff === 0) {
    if (compact) return hhmm
    return lang === 'en' ? `Today ${hhmm}` : `今天 ${hhmm}`
  }

  if (dayDiff === 1) {
    return lang === 'en' ? (compact ? `Yest ${hhmm}` : `Yesterday ${hhmm}`) : `昨天 ${hhmm}`
  }

  if (dayDiff <= 10) {
    if (lang === 'en') return compact ? `${dayDiff}d ago` : `${dayDiff}d ago ${hhmm}`
    return compact ? `${dayDiff}天前` : `${dayDiff}天前 ${hhmm}`
  }

  const mo = String(end.getMonth() + 1).padStart(2, '0')
  const dy = String(end.getDate()).padStart(2, '0')
  return `${mo}-${dy}`
}

/**
 * 格式化对局结果标签：
 * - LOL：紧凑版「胜/负」(W/L)，完整版「胜利/失败」(W/L)
 * - 端游云顶之弈：紧凑版「第1~第8」(#1~#8)，完整版「第1名~第8名」(#1~#8)
 */
export function formatMatchResultLabel(
  match: {
    resultTitle?: string
    win?: boolean
    gameType?: 'lol' | 'tft'
    placement?: number
  },
  lang: AppLanguage,
  compact = false
): string {
  if (match.gameType === 'tft' && typeof match.placement === 'number' && match.placement > 0) {
    if (lang === 'en') return `#${match.placement}`
    return compact ? `第${match.placement}` : `第${match.placement}名`
  }
  if (!match.resultTitle) return ''
  const t = getStrings(lang)
  if (compact || lang === 'en') {
    return match.win ? t.winText : t.lossText
  }
  return match.resultTitle
}

const LOCATION_PLATE_MAP: Record<string, string> = {
  北京: '京',
  天津: '津',
  上海: '沪',
  重庆: '渝',
  河北: '冀',
  山西: '晋',
  辽宁: '辽',
  吉林: '吉',
  黑龙江: '黑',
  江苏: '苏',
  浙江: '浙',
  安徽: '皖',
  福建: '闽',
  江西: '赣',
  山东: '鲁',
  河南: '豫',
  湖北: '鄂',
  湖南: '湘',
  广东: '粤',
  海南: '琼',
  四川: '川',
  贵州: '贵',
  云南: '云',
  陕西: '陕',
  甘肃: '甘',
  青海: '青',
  台湾: '台',
  内蒙古: '蒙',
  广西: '桂',
  西藏: '藏',
  宁夏: '宁',
  新疆: '新',
  香港: '港',
  澳门: '澳',
  新加坡: '坡',
  日本: '日',
  韩国: '韩',
  美国: '美',
  英国: '英',
  法国: '法',
  德国: '德',
  加拿大: '加',
  澳大利亚: '澳',
  澳洲: '澳',
  马来西亚: '马',
  泰国: '泰',
  俄罗斯: '俄',
  意大利: '意',
  西班牙: '西',
  越南: '越',
  新西兰: '纽'
}

/**
 * 将掌盟 IP 属地（省/直辖市/国家）转换为单字车牌简称，如「重庆」->「渝」、「广东」->「粤」。
 */
export function formatLocationPlate(rawLocation?: string): string {
  const s = String(rawLocation || '')
    .trim()
    .replace(/^中国/, '')
    .replace(/(壮族|回族|维吾尔)?自治区$/, '')
    .replace(/特别行政区$/, '')
    .replace(/[省市]$/, '')
    .trim()
  if (!s) return ''
  if (LOCATION_PLATE_MAP[s]) return LOCATION_PLATE_MAP[s]
  for (const [k, v] of Object.entries(LOCATION_PLATE_MAP)) {
    if (s.startsWith(k)) return v
  }
  return s.slice(0, 1)
}
