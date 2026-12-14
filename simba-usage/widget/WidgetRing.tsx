import { Circle, HStack, Text, VStack, ZStack } from 'scripting'
import type { Color } from 'scripting'
import { usageSeverity } from '../api'
import type { WidgetChromeStyle } from '../settings'
import { widgetTheme as C } from './transparent'

/**
 * Circular gauge ring for SIMBA data allowances:
 * Displays actual remaining GB (or % when centerValue is omitted) inside the ring so rolled-over 100% pools stay immediately readable.
 */
export function WidgetRing(props: {
  remainingPercent: number
  size: number
  lineWidth?: number
  chromeStyle?: WidgetChromeStyle
  accentHex?: string
  centerValue?: string
  centerUnit?: string
  centerFont?: number
}) {
  const clamped = Math.max(0, Math.min(100, props.remainingPercent))
  const pct = Math.round(clamped)
  const lineWidth = props.lineWidth ?? Math.max(4, Math.round(props.size * 0.11))
  const d = Math.max(12, props.size - lineWidth)
  const clearMode = props.chromeStyle === 'clear'
  const palette = C.current
  const centerFont = props.centerFont ?? Math.max(9.5, Math.round(props.size * 0.22))

  const severity = usageSeverity(clamped)
  const tint: Color =
    severity === 'critical'
      ? palette.progressCritical
      : severity === 'warning'
        ? palette.progressWarning
        : ((props.accentHex as Color) || palette.progressNormal)

  const trackStyle = clearMode ? 'secondaryLabel' : palette.track
  const trackWidth = clearMode ? Math.max(1.2, lineWidth * 0.3) : lineWidth
  const activeStyle = clearMode ? 'label' : tint

  return (
    <ZStack frame={{ width: props.size, height: props.size }}>
      <Circle
        stroke={{
          shapeStyle: trackStyle,
          strokeStyle: { lineWidth: trackWidth }
        }}
        frame={{ width: d, height: d }}
      />
      {clamped > 0 ? (
        <Circle
          trim={{ from: 0, to: clamped / 100 }}
          stroke={{
            shapeStyle: activeStyle,
            strokeStyle: { lineWidth, lineCap: 'round' }
          }}
          rotationEffect={-90}
          frame={{ width: d, height: d }}
        />
      ) : null}

      {props.centerValue != null ? (
        <VStack
          alignment="center"
          spacing={-1}
          frame={{ maxWidth: Math.max(20, d - lineWidth - 4) }}
        >
          <Text
            font={centerFont}
            fontWeight="bold"
            fontDesign="rounded"
            foregroundStyle={C.primary}
            monospacedDigit
            lineLimit={1}
            minScaleFactor={0.55}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {props.centerValue}
          </Text>
          {props.centerUnit ? (
            <Text
              font={Math.max(7, Math.round(centerFont * 0.62))}
              fontWeight="semibold"
              foregroundStyle={C.secondary}
              lineLimit={1}
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              {props.centerUnit}
            </Text>
          ) : null}
        </VStack>
      ) : (
        <HStack alignment="lastTextBaseline" spacing={0.5}>
          <Text
            font={centerFont}
            fontWeight="bold"
            fontDesign="rounded"
            foregroundStyle={C.primary}
            monospacedDigit
            lineLimit={1}
            minScaleFactor={0.7}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {String(pct)}
          </Text>
          <Text
            font={Math.max(7, Math.round(centerFont * 0.62))}
            fontWeight="semibold"
            foregroundStyle={C.secondary}
            lineLimit={1}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            %
          </Text>
        </HStack>
      )}
    </ZStack>
  )
}
