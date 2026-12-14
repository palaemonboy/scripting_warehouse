// SIMBA Usage widget entry point:
// Supports Small / Medium / Large, Linear Bar / Circular Ring, Color / Clear & Transparent modes,
// JWT API refresh every 30 min while active, and scheduled daily OTP login slots once expired.
import { Image, Spacer, Text, VStack, Widget } from 'scripting'
import { computeNextWidgetReloadDate, loadUsageData } from './api'
import { SimbaBadge } from './components/SimbaBadge'
import { getStrings } from './i18n'
import {
  filterUsage,
  getCachedUsage,
  getScheduleWindow,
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
      <SimbaBadge size="widget-small" chromeStyle={props.chromeStyle} />
      <Spacer minLength={6} />
      <Image
        systemName={
          props.isError
            ? 'exclamationmark.triangle.fill'
            : 'dot.radiowaves.left.and.right'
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
  isErrorStale?: boolean
  chromeStyle: WidgetChromeStyle
  progressStyle: ProgressStyle
  language: AppLanguage
  maskPrivacy?: boolean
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

  const hasAnything =
    props.data.balance != null ||
    props.data.voiceItem != null ||
    props.data.smsItem != null ||
    props.data.dataItems.length > 0

  if (!hasAnything) {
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
        isErrorStale={props.isErrorStale}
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
        isErrorStale={props.isErrorStale}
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
      maskPrivacy={props.maskPrivacy}
      isErrorStale={props.isErrorStale}
    />
  )
}

async function main() {
  const settings: Settings = loadSettings()
  const { nextSlotTimeLabel } = getScheduleWindow(settings.schedulePreset)
  let data: VisibleUsage | undefined
  let error: string | undefined
  let needSetup = false
  let isErrorStale = false

  try {
    const res = await loadUsageData({ mode: 'widget', widgetBudget: true })
    data = filterUsage(res.data, settings, {
      nextSyncLabel: res.nextSyncLabel,
      jwtActive: res.jwtActive
    })
  } catch (e: any) {
    if (e?.name === 'NoCredentialsError') {
      needSetup = true
    } else {
      const cached = getCachedUsage()
      if (cached) {
        data = filterUsage(cached.data, settings, {
          nextSyncLabel: nextSlotTimeLabel,
          jwtActive: false
        })
        isErrorStale = true
      }
    }
    error = String(e?.message ?? e)
  }

  const nextReload = computeNextWidgetReloadDate(settings)

  Widget.present(
    <WidgetView
      data={data}
      error={error}
      needSetup={needSetup}
      isErrorStale={isErrorStale}
      chromeStyle={settings.widgetChromeStyle}
      progressStyle={settings.progressStyle}
      language={settings.language}
      maskPrivacy={settings.maskEmail}
    />,
    {
      policy: 'after',
      date: nextReload
    }
  )
}

main()
