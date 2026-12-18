// 万年历小组件入口：支持 小/中/大号桌面小组件（20 种样式）与 锁屏圆形/矩形小组件（14 种样式）
// 支持通过桌面小组件「Parameter」参数临时覆盖样式（如填写：月历、黄历、倒数日、荧光、日签、双周历、综合、简约、水印、1~8 等）
import { Widget } from 'scripting'
import { loadCalendarData } from './data'
import { startOfDay } from './lunar'
import {
  getWidgetViewMonth,
  LARGE_STYLES,
  loadSettings,
  MEDIUM_STYLES,
  resolveLargeStyle,
  resolveLockCircularStyle,
  resolveLockRectStyle,
  resolveMediumStyle,
  resolveSmallStyle,
  SMALL_STYLES
} from './settings'
import { LargeLayout } from './widget/LargeLayout'
import { LockCircularLayout, LockRectLayout } from './widget/LockLayout'
import { MediumLayout } from './widget/MediumLayout'
import { SmallLayout } from './widget/SmallLayout'
import { buildWidgetPalette } from './widget/theme'

function nextMidnightPlus(minutesFromNow: number): Date {
  const now = new Date()
  const afterInterval = new Date(now.getTime() + minutesFromNow * 60 * 1000)
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 1, 0)
  return afterInterval.getTime() < nextMidnight.getTime() ? afterInterval : nextMidnight
}

async function main() {
  const settings = loadSettings()
  const family = Widget.family
  const param = (Widget.parameter ?? '').trim()
  const palette = buildWidgetPalette(settings.accentHex, settings.widgetChromeStyle)
  const policyDate = nextMidnightPlus(settings.refreshMinutes)

  // 锁屏小组件：纯本地离线计算，立即呈现
  if (family === 'accessoryCircular') {
    const style = resolveLockCircularStyle(param, settings.lockCircularStyle)
    Widget.present(<LockCircularLayout style={style} />, { policy: 'after', date: policyDate })
    return
  }

  if (family === 'accessoryRectangular') {
    const style = resolveLockRectStyle(param, settings.lockRectStyle)
    Widget.present(
      <LockRectLayout style={style} showAlmanac={settings.showAlmanac} />,
      { policy: 'after', date: policyDate }
    )
    return
  }

  const today = startOfDay(new Date())

  if (family === 'systemSmall') {
    const styleId = resolveSmallStyle(param, settings.smallStyle)
    const meta = SMALL_STYLES.find(s => s.value === styleId) ?? SMALL_STYLES[0]
    const data = await loadCalendarData({ settings, needs: meta.needs })
    Widget.present(
      <SmallLayout style={styleId} data={data} settings={settings} palette={palette} />,
      { policy: 'after', date: policyDate }
    )
    return
  }

  if (family === 'systemMedium') {
    const styleId = resolveMediumStyle(param, settings.mediumStyle)
    const meta = MEDIUM_STYLES.find(s => s.value === styleId) ?? MEDIUM_STYLES[0]
    const data = await loadCalendarData({ settings, needs: meta.needs })
    Widget.present(
      <MediumLayout style={styleId} data={data} settings={settings} palette={palette} />,
      { policy: 'after', date: policyDate }
    )
    return
  }

  // systemLarge（大号「月历」「简约」支持交互翻月状态；「月历」按开关按需加载天气与日程）
  const styleId = resolveLargeStyle(param, settings.largeStyle)
  const meta = LARGE_STYLES.find(s => s.value === styleId) ?? LARGE_STYLES[0]
  const needs = [...meta.needs]
  if (styleId === 'month') {
    if (settings.largeMonthShowWeather && !needs.includes('forecast')) {
      needs.push('forecast')
    }
    if (settings.largeMonthShowEvents && !needs.includes('events')) {
      needs.push('events')
    }
  }
  const supportsFlip = styleId === 'month' || styleId === 'minimal'
  const viewMonth = supportsFlip ? getWidgetViewMonth(today) : null
  const data = await loadCalendarData({ settings, needs, viewMonth })

  Widget.present(
    <LargeLayout style={styleId} data={data} settings={settings} palette={palette} />,
    { policy: 'after', date: policyDate }
  )
}

main()
