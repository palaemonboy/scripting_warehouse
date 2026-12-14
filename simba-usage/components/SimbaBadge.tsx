import { HStack, Image, Text } from 'scripting'
import type { WidgetChromeStyle } from '../settings'

const BADGE_SIZES = {
  regular: {
    showIcon: false,
    icon: 0,
    text: 10,
    spacing: 0,
    horizontalPadding: 7,
    verticalPadding: 3
  },
  widget: {
    showIcon: true,
    icon: 10,
    text: 9.5,
    spacing: 3.5,
    horizontalPadding: 7.5,
    verticalPadding: 3
  },
  'widget-small': {
    showIcon: true,
    icon: 9,
    text: 8.5,
    spacing: 3,
    horizontalPadding: 6.5,
    verticalPadding: 2.5
  }
} as const

export type SimbaBadgeSize = keyof typeof BADGE_SIZES

export function SimbaBadge(props: {
  label?: string
  size?: SimbaBadgeSize
  chromeStyle?: WidgetChromeStyle
}) {
  const size = props.size ?? 'regular'
  const layout = BADGE_SIZES[size]
  const text = props.label ?? (size === 'regular' ? 'SG' : 'SIMBA')
  const clearMode = size !== 'regular' && props.chromeStyle === 'clear'

  const icon = layout.showIcon ? (
    <Image
      systemName="dot.radiowaves.left.and.right"
      font={layout.icon}
      fontWeight="bold"
      foregroundStyle={clearMode ? 'label' : '#FFFFFF'}
    />
  ) : null

  const label = (
    <Text
      font={layout.text}
      fontWeight="heavy"
      fontDesign="rounded"
      foregroundStyle={clearMode ? 'label' : '#FFFFFF'}
      lineLimit={1}
      minScaleFactor={0.75}
    >
      {text}
    </Text>
  )

  if (clearMode) {
    return (
      <HStack alignment="center" spacing={layout.spacing}>
        {icon}
        {label}
      </HStack>
    )
  }

  return (
    <HStack
      alignment="center"
      spacing={layout.spacing}
      padding={{
        horizontal: layout.horizontalPadding,
        vertical: layout.verticalPadding
      }}
      background={{
        gradient: [
          { color: '#FF5A1F', location: 0 },
          { color: '#FF822E', location: 1 }
        ],
        startPoint: { x: 0, y: 0.5 },
        endPoint: { x: 1, y: 0.5 }
      }}
      clipShape={{ type: 'capsule', style: 'continuous' }}
    >
      {icon}
      {label}
    </HStack>
  )
}
