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
      secondary: 'rgba(255, 255, 255, 0.82)' as Color,
      tertiary: 'rgba(255, 255, 255, 0.54)' as Color,
      divider: 'rgba(255, 255, 255, 0.14)' as Color,
      accent: '#64D2FF' as Color,
      ok: '#30D158' as Color,
      loss: '#FF453A' as Color,
      inGame: '#5AC8FA' as Color,
      warn: '#FF9F0A' as Color,
      pillBg: 'rgba(255, 255, 255, 0.14)' as Color as ShapeStyle,
      onlinePillBg: 'rgba(48, 209, 88, 0.24)' as Color as ShapeStyle,
      lossPillBg: 'rgba(255, 69, 58, 0.24)' as Color as ShapeStyle,
      inGamePillBg: 'rgba(90, 200, 250, 0.24)' as Color as ShapeStyle,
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
    tertiary: 'tertiaryLabel' as Color,
    divider: dynamic('rgba(60, 60, 67, 0.12)', 'rgba(235, 235, 245, 0.16)'),
    accent: '#0C8CE9' as Color,
    ok: 'systemGreen' as Color,
    loss: 'systemRed' as Color,
    inGame: '#14C3CE' as Color,
    warn: 'systemOrange' as Color,
    pillBg: dynamic('rgba(120, 120, 128, 0.10)', 'rgba(255, 255, 255, 0.10)') as ShapeStyle,
    onlinePillBg: dynamic('rgba(52, 199, 89, 0.14)', 'rgba(48, 209, 88, 0.18)') as ShapeStyle,
    lossPillBg: dynamic('rgba(255, 59, 48, 0.13)', 'rgba(255, 69, 58, 0.18)') as ShapeStyle,
    inGamePillBg: dynamic('rgba(20, 195, 206, 0.14)', 'rgba(20, 195, 206, 0.20)') as ShapeStyle,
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
  get loss() {
    return getWidgetPalette(isWidgetTransparent()).loss
  },
  get inGame() {
    return getWidgetPalette(isWidgetTransparent()).inGame
  },
  get warn() {
    return getWidgetPalette(isWidgetTransparent()).warn
  },
  get pillBg() {
    return getWidgetPalette(isWidgetTransparent()).pillBg
  },
  get onlinePillBg() {
    return getWidgetPalette(isWidgetTransparent()).onlinePillBg
  },
  get lossPillBg() {
    return getWidgetPalette(isWidgetTransparent()).lossPillBg
  },
  get inGamePillBg() {
    return getWidgetPalette(isWidgetTransparent()).inGamePillBg
  },
  get watermark() {
    return getWidgetPalette(isWidgetTransparent()).watermark
  },
  get textShadow() {
    return getWidgetPalette(isWidgetTransparent()).textShadow
  }
}
