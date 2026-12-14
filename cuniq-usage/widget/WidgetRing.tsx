import { Circle, HStack, Text, ZStack } from 'scripting'
import { usageSeverity } from '../api'
import type { WidgetChromeStyle } from '../settings'
import { widgetTheme as C } from './transparent'

/**
 * 环形进度组件：支持彩色（绿/橙/红状态色）与 Clear 简约（单色细轨 + 实色弧）及透明模式。
 */
export function WidgetRing(props: {
  remainingPercent: number
  size: number
  lineWidth?: number
  chromeStyle?: WidgetChromeStyle
  centerFont?: number
  showPercentSign?: boolean
}) {
  const clamped = Math.max(0, Math.min(100, props.remainingPercent))
  const pct = Math.round(clamped)
  const lineWidth = props.lineWidth ?? Math.max(4, Math.round(props.size * 0.115))
  const d = Math.max(12, props.size - lineWidth)
  const clearMode = props.chromeStyle === 'clear'
  const palette = C.current
  const centerFont = props.centerFont ?? Math.max(10, Math.round(props.size * 0.25))

  const severity = usageSeverity(clamped)
  const tint =
    severity === 'critical'
      ? palette.progressCritical
      : severity === 'warning'
        ? palette.progressWarning
        : palette.progressNormal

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
        {props.showPercentSign !== false ? (
          <Text
            font={Math.max(7, Math.round(centerFont * 0.62))}
            fontWeight="semibold"
            foregroundStyle={C.secondary}
            lineLimit={1}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            %
          </Text>
        ) : null}
      </HStack>
    </ZStack>
  )
}
