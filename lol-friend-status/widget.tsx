// 掌盟订阅好友小组件入口：支持 small / medium / large / 锁屏、彩色 / Clear 简约、透明桌面、中英文与缓存兜底。
import { Image, Spacer, Text, VStack, Widget } from 'scripting'
import { createSafeAbortController, loadFriendsSnapshot } from './api'
import { LolBadge } from './components/LolBadge'
import { getStrings } from './i18n'
import {
  DEFAULT_SETTINGS,
  filterFriends,
  getCachedSnapshot,
  loadSettings,
  type AppLanguage,
  type GameZone,
  type Settings,
  type VisibleFriendsData,
  type WidgetChromeStyle
} from './settings'
import { LargeLayout } from './widget/LargeLayout'
import { AccessoryCircularLayout, AccessoryRectangularLayout } from './widget/LockLayout'
import { MediumLayout } from './widget/MediumLayout'
import { SmallLayout } from './widget/SmallLayout'
import { widgetTheme as C } from './widget/transparent'

function widgetWidth(family: string): number {
  try {
    const w = Widget.displaySize?.width
    if (w && w > 80) return w
  } catch {
    // ignore
  }
  return family === 'systemSmall' ? 158 : 338
}

function resolveZoneFromParam(rawParam: string | undefined, fallback: GameZone): GameZone {
  const s = String(rawParam || '').trim().toLowerCase()
  if (s === 'tft') return 'tft'
  if (s === 'lol') return 'lol'
  return fallback
}

function EmptyStateWidget(props: {
  title: string
  message: string
  chromeStyle: WidgetChromeStyle
  language: AppLanguage
  isError?: boolean
}) {
  const t = getStrings(props.language)
  return (
    <VStack
      alignment="leading"
      spacing={6}
      padding={14}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={C.bg}
    >
      <LolBadge
        label={t.badgeText}
        size="widget-small"
        chromeStyle={props.chromeStyle}
      />
      <Spacer minLength={6} />
      <Image
        systemName={
          props.isError ? 'exclamationmark.triangle.fill' : 'gamecontroller.fill'
        }
        font={20}
        foregroundStyle={props.isError ? C.warn : C.accent}
      />
      <Text
        font={14}
        fontWeight="bold"
        foregroundStyle={C.primary}
        lineLimit={1}
        {...(C.textShadow ? { shadow: C.textShadow } : {})}
      >
        {props.title}
      </Text>
      <Text
        font={11}
        foregroundStyle={C.secondary}
        lineLimit={3}
        {...(C.textShadow ? { shadow: C.textShadow } : {})}
      >
        {props.message}
      </Text>
      <Spacer minLength={4} />
    </VStack>
  )
}

function WidgetView(props: {
  data?: VisibleFriendsData
  error?: string
  needSetup?: boolean
  isStale?: boolean
  chromeStyle: WidgetChromeStyle
  showLastMatch: boolean
  showTier: boolean
  showLocation: boolean
  language: AppLanguage
}) {
  const t = getStrings(props.language)
  const family = Widget.family
  const width = widgetWidth(family)

  if (family === 'accessoryRectangular') {
    return (
      <AccessoryRectangularLayout
        data={props.data}
        error={props.error}
        showLastMatch={props.showLastMatch}
        language={props.language}
      />
    )
  }

  if (family === 'accessoryCircular') {
    return <AccessoryCircularLayout data={props.data} />
  }

  if (props.needSetup) {
    return (
      <EmptyStateWidget
        title={t.widgetNotReadyTitle}
        message={props.error || t.widgetNotReadyMsg}
        chromeStyle={props.chromeStyle}
        language={props.language}
      />
    )
  }

  if (props.data == null) {
    return (
      <EmptyStateWidget
        title={t.widgetLoadFailedTitle}
        message={props.error ?? t.widgetLoadFailedMsg}
        chromeStyle={props.chromeStyle}
        language={props.language}
        isError
      />
    )
  }

  if (props.data.totalSubscribed === 0) {
    return (
      <EmptyStateWidget
        title={t.widgetNoSubsTitle}
        message={t.widgetNoSubsMsg}
        chromeStyle={props.chromeStyle}
        language={props.language}
      />
    )
  }

  if (props.data.friends.length === 0) {
    return (
      <EmptyStateWidget
        title={t.widgetAllHiddenTitle}
        message={t.widgetAllHiddenMsg}
        chromeStyle={props.chromeStyle}
        language={props.language}
      />
    )
  }

  if (family === 'systemSmall') {
    return (
      <SmallLayout
        data={props.data}
        chromeStyle={props.chromeStyle}
        showLastMatch={props.showLastMatch}
        showLocation={props.showLocation}
        language={props.language}
        isStale={props.isStale}
      />
    )
  }

  if (family === 'systemMedium') {
    return (
      <MediumLayout
        data={props.data}
        width={width}
        chromeStyle={props.chromeStyle}
        showLastMatch={props.showLastMatch}
        showTier={props.showTier}
        showLocation={props.showLocation}
        language={props.language}
        isStale={props.isStale}
      />
    )
  }

  return (
    <LargeLayout
      data={props.data}
      chromeStyle={props.chromeStyle}
      showLastMatch={props.showLastMatch}
      showTier={props.showTier}
      showLocation={props.showLocation}
      language={props.language}
      isStale={props.isStale}
    />
  )
}

function withAbortableDeadline<T>(
  task: (signal?: AbortSignal) => Promise<T>,
  ms: number
): Promise<T> {
  const controller = createSafeAbortController()
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      if (controller) {
        try {
          controller.abort()
        } catch {
          // ignore
        }
      }
      reject(new Error('WIDGET_TIMEOUT'))
    }, ms)

    task(controller?.signal).then(
      val => {
        clearTimeout(timer)
        resolve(val)
      },
      err => {
        clearTimeout(timer)
        reject(err)
      }
    )
  })
}

function flushStorageBrief(): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, 40))
}

async function main() {
  let settings: Settings = DEFAULT_SETTINGS
  let data: VisibleFriendsData | undefined
  let error: string | undefined
  let needSetup = false
  let isStale = false
  let didLiveWrite = false

  try {
    settings = loadSettings()
    const rawParam = Widget.parameter
    const zone = resolveZoneFromParam(rawParam, settings.zone)

    try {
      // 仅去重 12 秒内 App / 刷新按钮刚拉完触发的 Widget.reloadAll，绝不跳过 15 分钟定时在线查询
      const recent = getCachedSnapshot()
      const recentTs = recent?.fetchedAt ? Date.parse(recent.fetchedAt) : NaN
      if (
        recent &&
        recent.data.zone === zone &&
        Number.isFinite(recentTs) &&
        Date.now() - recentTs < 12000
      ) {
        data = filterFriends(recent.data, settings, rawParam)
      } else {
        // 14.5 秒硬熔断 + 真实 AbortController 取消底层连接：既给新加坡跨海充足时间，又远早于 WidgetKit 系统强杀线
        const snap = await withAbortableDeadline(
          signal =>
            loadFriendsSnapshot({
              settings,
              zoneOverride: zone,
              isWidget: true,
              signal
            }),
          14500
        )
        data = filterFriends(snap, settings, rawParam)
        didLiveWrite = true
      }
    } catch (e: any) {
      const cached = getCachedSnapshot()
      if (cached) {
        // 只要本地有历史快照（或阶段一刚落盘的新鲜快照），就稳稳展示缓存而绝不把小组件变空白/未绑定
        const cachedTs = cached.fetchedAt ? Date.parse(cached.fetchedAt) : NaN
        const freshPhase1 = Number.isFinite(cachedTs) && Date.now() - cachedTs < 20000
        data = filterFriends(cached.data, settings, rawParam)
        isStale = !freshPhase1
      } else if (e?.name === 'NoCredentialsError') {
        needSetup = true
      }
      error = String(e?.message ?? e)
    }
  } catch (outerErr: any) {
    // 最外层兜底：任何异常都确保仍会调用 Widget.present，防止小组件扩展崩溃重置
    error = String(outerErr?.message ?? outerErr)
    try {
      const cached = getCachedSnapshot()
      if (cached) {
        data = filterFriends(cached.data, settings)
        isStale = true
      }
    } catch {
      // ignore
    }
  }

  // 给 Scripting 异步 Storage 落盘留出 40ms 缓冲再结束小组件 JS 上下文
  if (didLiveWrite) {
    await flushStorageBrief()
  }

  // 正常按设定间隔（默认 15 分钟）查在线态；若本次网络偶发失败降级缓存，缩短为 5 分钟后自动重试恢复
  const nextMinutes = isStale
    ? Math.min(settings.refreshMinutes, 5)
    : settings.refreshMinutes

  Widget.present(
    <WidgetView
      data={data}
      error={error}
      needSetup={needSetup}
      isStale={isStale}
      chromeStyle={settings.widgetChromeStyle}
      showLastMatch={settings.showLastMatch}
      showTier={settings.showTier}
      showLocation={settings.showLocation}
      language={settings.language}
    />,
    {
      policy: 'after',
      date: new Date(Date.now() + nextMinutes * 60 * 1000)
    }
  )
}

main()
