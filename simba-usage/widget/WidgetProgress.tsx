import { Capsule, HStack, ZStack } from 'scripting'
import type { Color } from 'scripting'
import { usageSeverity } from '../api'
import type { WidgetChromeStyle } from '../settings'
import { widgetTheme } from './transparent'

const CLIP = { type: 'capsule' as const, style: 'continuous' as const }

export function WidgetProgress(props: {
  remainingPercent: number
  width: number
  height?: number
  chromeStyle?: WidgetChromeStyle
  accentHex?: string
}) {
  const height = props.height ?? 6
  const clamped = Math.max(0, Math.min(100, props.remainingPercent))
  const fill = (props.width * clamped) / 100
  const fillWidth = fill > 0 ? Math.max(height, fill) : 0
  const clearMode = props.chromeStyle === 'clear'
  const palette = widgetTheme.current

  if (clearMode) {
    return (
      <ZStack alignment="leading" frame={{ width: props.width, height }}>
        <Capsule
          frame={{ width: props.width, height }}
          stroke={{
            shapeStyle: 'secondaryLabel',
            strokeStyle: { lineWidth: 1 }
          }}
        />
        {fillWidth > 0 ? (
          <HStack
            frame={{ width: fillWidth, height }}
            background="label"
            clipShape={CLIP}
          />
        ) : null}
      </ZStack>
    )
  }

  const severity = usageSeverity(clamped)
  const tint: Color =
    severity === 'critical'
      ? palette.progressCritical
      : severity === 'warning'
        ? palette.progressWarning
        : ((props.accentHex as Color) || palette.progressNormal)

  return (
    <ZStack alignment="leading" frame={{ width: props.width, height }}>
      <HStack
        frame={{ width: props.width, height }}
        background={palette.track}
        {...(palette.trackBorder !== 'clear'
          ? { border: { style: palette.trackBorder, width: 0.5 } }
          : {})}
        clipShape={CLIP}
      />
      {fillWidth > 0 ? (
        <HStack
          frame={{ width: fillWidth, height }}
          background={tint}
          clipShape={CLIP}
        />
      ) : null}
    </ZStack>
  )
}
