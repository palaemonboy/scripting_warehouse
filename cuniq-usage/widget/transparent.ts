import { Widget } from 'scripting'
import type { Color, DynamicShapeStyle, ShapeStyle } from 'scripting'

const dynamic = (light: Color, dark: Color): DynamicShapeStyle => ({
  light,
  dark
})

/**
 * 判断当前小组件是否处于透明/模糊背景模式（iOS 透明桌面或着色模式）。
 */
export function isWidgetTransparent(): boolean {
  try {
    const w = Widget as {
      isTransparentBackground?: boolean
      isTransparentMode?: boolean
      isBlurMode?: boolean
    }
    return Boolean(
      w.isTransparentBackground || w.isTransparentMode || w.isBlurMode
    )
  } catch {
    return false
  }
}

export function getWidgetPalette(isTransparent: boolean) {
  if (isTransparent) {
    return {
      isTransparent: true,
      bg: 'clear' as Color as ShapeStyle,
      primary: '#FFFFFF' as Color,
      secondary: 'rgba(255, 255, 255, 0.86)' as Color,
      divider: 'rgba(255, 255, 255, 0.14)' as Color,
      accent: '#64D2FF' as Color,
      ok: '#30D158' as Color,
      warn: '#FF9F0A' as Color,
      smsAccent: '#BF5AF2' as Color,
      pillBg: 'rgba(255, 255, 255, 0.14)' as Color as ShapeStyle,
      track: 'rgba(255, 255, 255, 0.18)' as Color,
      trackBorder: 'clear' as Color,
      progressNormal: '#30D158' as Color,
      progressWarning: '#FF9F0A' as Color,
      progressCritical: '#FF453A' as Color,
      watermark: 'rgba(255, 255, 255, 0.06)' as Color,
      textShadow: {
        color: 'rgba(0, 0, 0, 0.40)' as Color,
        radius: 2,
        x: 0,
        y: 1
      }
    }
  }

  return {
    isTransparent: false,
    bg: 'systemBackground' as Color as ShapeStyle,
    primary: 'label' as Color,
    secondary: 'secondaryLabel' as Color,
    divider: dynamic('rgba(60, 60, 67, 0.12)', 'rgba(235, 235, 245, 0.16)'),
    accent: '#0C8CE9' as Color,
    ok: 'systemGreen' as Color,
    warn: 'systemOrange' as Color,
    smsAccent: '#8B5CF6' as Color,
    pillBg: dynamic('rgba(120, 120, 128, 0.10)', 'rgba(255, 255, 255, 0.12)') as ShapeStyle,
    track: dynamic('#D1D2D6', '#48494F'),
    trackBorder: dynamic('rgba(0, 0, 0, 0.06)', 'rgba(255, 255, 255, 0.08)'),
    progressNormal: 'systemGreen' as Color,
    progressWarning: 'systemOrange' as Color,
    progressCritical: 'systemRed' as Color,
    watermark: dynamic('rgba(35, 35, 38, 0.055)', 'rgba(245, 245, 247, 0.055)'),
    textShadow: undefined
  }
}

export const widgetTheme = {
  get isTransparent() {
    return isWidgetTransparent()
  },
  get current() {
    return getWidgetPalette(isWidgetTransparent())
  },
  get bg() {
    return getWidgetPalette(isWidgetTransparent()).bg
  },
  get primary() {
    return getWidgetPalette(isWidgetTransparent()).primary
  },
  get secondary() {
    return getWidgetPalette(isWidgetTransparent()).secondary
  },
  get divider() {
    return getWidgetPalette(isWidgetTransparent()).divider
  },
  get accent() {
    return getWidgetPalette(isWidgetTransparent()).accent
  },
  get ok() {
    return getWidgetPalette(isWidgetTransparent()).ok
  },
  get warn() {
    return getWidgetPalette(isWidgetTransparent()).warn
  },
  get smsAccent() {
    return getWidgetPalette(isWidgetTransparent()).smsAccent
  },
  get pillBg() {
    return getWidgetPalette(isWidgetTransparent()).pillBg
  },
  get watermark() {
    return getWidgetPalette(isWidgetTransparent()).watermark
  },
  get textShadow() {
    return getWidgetPalette(isWidgetTransparent()).textShadow
  }
}
