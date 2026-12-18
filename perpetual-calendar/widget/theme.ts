// 万年历小组件动态主题配色：兼容普通深浅色、Clear 简约与 iOS 透明/模糊桌面
import { Widget } from 'scripting'
import type { Color, DynamicShapeStyle, ShapeStyle } from 'scripting'
import type { WidgetChromeStyle } from '../settings'

export const dynamic = (light: Color, dark: Color): DynamicShapeStyle => ({
  light,
  dark
})

export const CARD_GREEN = '#1FDD3F' as Color
export const NEON_GREEN = '#6CF58C' as Color
export const WEATHER_BAR_COLOR = '#5AC8FA' as Color
export const SUIT_COLOR = '#4F9148' as Color
export const AVOID_COLOR = '#A93434' as Color
export const MINIMAL_RED = '#DC5760' as Color
export const SG_HOLIDAY_COLOR = dynamic('#0F9D7A', '#34D399')
export const HK_HOLIDAY_COLOR = dynamic('#7C4DFF', '#A78BFA')

export function isWidgetTransparent(): boolean {
  try {
    const w = Widget as {
      isTransparentBackground?: boolean
      isTransparentMode?: boolean
      isBlurMode?: boolean
    }
    return Boolean(w.isTransparentBackground || w.isTransparentMode || w.isBlurMode)
  } catch {
    return false
  }
}

export interface WidgetPalette {
  isTransparent: boolean
  clearMode: boolean
  bg: ShapeStyle
  primary: Color
  secondary: Color
  tertiary: Color
  accent: Color
  accentHex: string
  todayText: Color
  festival: Color | DynamicShapeStyle
  term: Color | DynamicShapeStyle
  sgHoliday: Color | DynamicShapeStyle
  hkHoliday: Color | DynamicShapeStyle
  watermarkBlue: Color | DynamicShapeStyle
  divider: Color | DynamicShapeStyle
  surface: ShapeStyle
  cardBorder: Color | DynamicShapeStyle
  pillBg: ShapeStyle
  textShadow?: { color: Color; radius: number; x: number; y: number }
}

export function buildWidgetPalette(
  accentHex: string,
  chromeStyle: WidgetChromeStyle
): WidgetPalette {
  const transparent = isWidgetTransparent()
  const clearMode = chromeStyle === 'clear'

  if (transparent) {
    return {
      isTransparent: true,
      clearMode,
      bg: 'clear' as Color as ShapeStyle,
      primary: '#FFFFFF' as Color,
      secondary: 'rgba(255, 255, 255, 0.82)' as Color,
      tertiary: 'rgba(255, 255, 255, 0.56)' as Color,
      accent: (clearMode ? '#FFFFFF' : accentHex) as Color,
      accentHex,
      todayText: (clearMode ? '#111111' : '#FFFFFF') as Color,
      festival: (clearMode ? '#FFFFFF' : '#FF8A9E') as Color,
      term: (clearMode ? '#FFFFFF' : '#7DB0F2') as Color,
      sgHoliday: (clearMode ? '#FFFFFF' : '#34D399') as Color,
      hkHoliday: (clearMode ? '#FFFFFF' : '#A78BFA') as Color,
      watermarkBlue: (clearMode ? 'rgba(255, 255, 255, 0.85)' : '#8C9BF0') as Color,
      divider: 'rgba(255, 255, 255, 0.16)' as Color,
      surface: 'rgba(255, 255, 255, 0.12)' as Color as ShapeStyle,
      cardBorder: 'rgba(255, 255, 255, 0.22)' as Color,
      pillBg: 'rgba(255, 255, 255, 0.16)' as Color as ShapeStyle,
      textShadow: { color: 'rgba(0, 0, 0, 0.42)' as Color, radius: 2, x: 0, y: 1 }
    }
  }

  return {
    isTransparent: false,
    clearMode,
    bg: 'systemBackground' as Color as ShapeStyle,
    primary: 'label' as Color,
    secondary: 'secondaryLabel' as Color,
    tertiary: 'tertiaryLabel' as Color,
    accent: (clearMode ? 'label' : accentHex) as Color,
    accentHex,
    todayText: (clearMode ? 'systemBackground' : '#FFFFFF') as Color,
    festival: clearMode ? ('secondaryLabel' as Color) : dynamic('#A83248', '#EC7A8E'),
    term: clearMode ? ('secondaryLabel' as Color) : dynamic('#2F5F9E', '#7DB0F2'),
    sgHoliday: clearMode ? ('label' as Color) : SG_HOLIDAY_COLOR,
    hkHoliday: clearMode ? ('label' as Color) : HK_HOLIDAY_COLOR,
    watermarkBlue: clearMode ? ('label' as Color) : dynamic('#5371EA', '#8C9BF0'),
    divider: dynamic('rgba(60, 60, 67, 0.12)', 'rgba(235, 235, 245, 0.16)'),
    surface: dynamic('rgba(120, 120, 128, 0.08)', 'rgba(255, 255, 255, 0.08)') as ShapeStyle,
    cardBorder: dynamic('rgba(0, 0, 0, 0.14)', 'rgba(255, 255, 255, 0.18)'),
    pillBg: dynamic('rgba(120, 120, 128, 0.11)', 'rgba(255, 255, 255, 0.12)') as ShapeStyle,
    textShadow: undefined
  }
}

export function hexWithAlpha(hex: string, alpha: number): Color {
  const clean = hex.replace('#', '')
  const rgb = clean.length === 8 ? clean.slice(0, 6) : clean
  if (rgb.length !== 6) return `rgba(220, 87, 96, ${alpha})` as Color
  const r = parseInt(rgb.slice(0, 2), 16)
  const g = parseInt(rgb.slice(2, 4), 16)
  const b = parseInt(rgb.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})` as Color
}
