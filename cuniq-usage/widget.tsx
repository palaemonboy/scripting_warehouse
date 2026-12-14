// CUniq 小组件入口：支持 small / medium / large、直线条 / 圆环形、彩色 / Clear 简约、中英文与缓存兜底。
import { Image, Spacer, Text, VStack, Widget } from 'scripting'
import { loadUsageData } from './api'
import { CUniqBadge } from './components/CUniqBadge'
import { getStrings } from './i18n'
import {
  filterUsage,
  getCachedUsage,
  loadSettings,
  type AppLanguage,
  type ProgressStyle,
  type Settings,
  type VisibleUsage,
  type WidgetChromeStyle
} from './settings'
import { LargeLayout } from './widget/LargeLayout'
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

function EmptyStateWidget(props: {
  title: string
  message: string
  chromeStyle: WidgetChromeStyle
  isError?: boolean
}) {
  return (
    <VStack
      alignment="leading"
      spacing={6}
      padding={14}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={C.bg}
    >
      <CUniqBadge size="widget-small" chromeStyle={props.chromeStyle} />
      <Spacer minLength={6} />
      <Image
        systemName={
          props.isError
            ? 'exclamationmark.triangle.fill'
            : 'antenna.radiowaves.left.and.right'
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
  data?: VisibleUsage
  error?: string
  needSetup?: boolean
  isStale?: boolean
  chromeStyle: WidgetChromeStyle
  progressStyle: ProgressStyle
  language: AppLanguage
}) {
  const t = getStrings(props.language)
  const family = Widget.family
  const width = widgetWidth(family)

  if (props.needSetup) {
    return (
      <EmptyStateWidget
        title={t.widgetNotLoggedInTitle}
        message={t.widgetNotLoggedInMsg}
        chromeStyle={props.chromeStyle}
      />
    )
  }

  if (props.data == null) {
    return (
      <EmptyStateWidget
        title={t.widgetLoadFailedTitle}
        message={props.error ?? t.widgetLoadFailedMsg}
        chromeStyle={props.chromeStyle}
        isError
      />
    )
  }

  if (
    props.data.balance == null &&
    props.data.flows.length === 0 &&
    props.data.voice == null &&
    props.data.sms == null
  ) {
    return (
      <EmptyStateWidget
        title={t.widgetAllHiddenTitle}
        message={t.widgetAllHiddenMsg}
        chromeStyle={props.chromeStyle}
      />
    )
  }

  if (family === 'systemSmall') {
    return (
      <SmallLayout
        data={props.data}
        width={width}
        chromeStyle={props.chromeStyle}
        progressStyle={props.progressStyle}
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
        progressStyle={props.progressStyle}
        language={props.language}
        isStale={props.isStale}
      />
    )
  }

  return (
    <LargeLayout
      data={props.data}
      width={width}
      chromeStyle={props.chromeStyle}
      progressStyle={props.progressStyle}
      language={props.language}
      isStale={props.isStale}
    />
  )
}

async function main() {
  const settings: Settings = loadSettings()
  let data: VisibleUsage | undefined
  let error: string | undefined
  let needSetup = false
  let isStale = false

  try {
    data = filterUsage(await loadUsageData(), settings)
  } catch (e: any) {
    if (e?.name === 'NoCredentialsError') {
      needSetup = true
    } else {
      const cached = getCachedUsage()
      if (cached) {
        data = filterUsage(cached.data, settings)
        isStale = true
      }
    }
    error = String(e?.message ?? e)
  }

  Widget.present(
    <WidgetView
      data={data}
      error={error}
      needSetup={needSetup}
      isStale={isStale}
      chromeStyle={settings.widgetChromeStyle}
      progressStyle={settings.progressStyle}
      language={settings.language}
    />,
    {
      policy: 'after',
      date: new Date(Date.now() + settings.refreshMinutes * 60 * 1000)
    }
  )
}

main()
