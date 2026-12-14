import { Widget } from 'scripting'
import type { Color, DynamicShapeStyle, ShapeStyle } from 'scripting'

const dynamic = (light: Color, dark: Color): DynamicShapeStyle => ({
  light,
  dark
})

/**
 * Detects whether the widget is rendered in iOS transparent / tinted / blur mode.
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
      surface: 'rgba(255, 255, 255, 0.13)' as Color as ShapeStyle,
      surfaceBorder: 'rgba(255, 255, 255, 0.16)' as Color,
      pillBg: 'rgba(255, 255, 255, 0.16)' as Color as ShapeStyle,
      primary: '#FFFFFF' as Color,
      secondary: 'rgba(255, 255, 255, 0.85)' as Color,
      tertiary: 'rgba(255, 255, 255, 0.65)' as Color,
      divider: 'rgba(255, 255, 255, 0.16)' as Color,
      accent: '#FF884D' as Color,
      ok: '#30D158' as Color,
      warn: '#FF9F0A' as Color,
      track: 'rgba(255, 255, 255, 0.20)' as Color,
      trackBorder: 'clear' as Color,
      progressNormal: '#FF7A38' as Color,
      progressWarning: '#FF9F0A' as Color,
      progressCritical: '#FF453A' as Color,
      watermark: 'rgba(255, 255, 255, 0.05)' as Color,
      textShadow: {
        color: 'rgba(0, 0, 0, 0.42)' as Color,
        radius: 2,
        x: 0,
        y: 1
      }
    }
  }

  return {
    isTransparent: false,
    bg: 'systemBackground' as Color as ShapeStyle,
    surface: dynamic('rgba(116, 116, 128, 0.075)', 'rgba(255, 255, 255, 0.075)') as ShapeStyle,
    surfaceBorder: dynamic('rgba(0, 0, 0, 0.05)', 'rgba(255, 255, 255, 0.08)'),
    pillBg: dynamic('rgba(116, 116, 128, 0.095)', 'rgba(255, 255, 255, 0.095)') as ShapeStyle,
    primary: 'label' as Color,
    secondary: 'secondaryLabel' as Color,
    tertiary: 'tertiaryLabel' as Color,
    divider: dynamic('rgba(60, 60, 67, 0.12)', 'rgba(235, 235, 245, 0.16)'),
    accent: '#FF5A1F' as Color,
    ok: 'systemGreen' as Color,
    warn: 'systemOrange' as Color,
    track: dynamic('rgba(120, 120, 128, 0.18)', 'rgba(255, 255, 255, 0.16)'),
    trackBorder: dynamic('rgba(0, 0, 0, 0.04)', 'rgba(255, 255, 255, 0.06)'),
    progressNormal: '#FF6B2C' as Color,
    progressWarning: 'systemOrange' as Color,
    progressCritical: 'systemRed' as Color,
    watermark: dynamic('rgba(255, 90, 31, 0.045)', 'rgba(255, 130, 60, 0.06)'),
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
  get surface() {
    return getWidgetPalette(isWidgetTransparent()).surface
  },
  get surfaceBorder() {
    return getWidgetPalette(isWidgetTransparent()).surfaceBorder
  },
  get pillBg() {
    return getWidgetPalette(isWidgetTransparent()).pillBg
  },
  get primary() {
    return getWidgetPalette(isWidgetTransparent()).primary
  },
  get secondary() {
    return getWidgetPalette(isWidgetTransparent()).secondary
  },
  get tertiary() {
    return getWidgetPalette(isWidgetTransparent()).tertiary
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
  get watermark() {
    return getWidgetPalette(isWidgetTransparent()).watermark
  },
  get textShadow() {
    return getWidgetPalette(isWidgetTransparent()).textShadow
  }
}
