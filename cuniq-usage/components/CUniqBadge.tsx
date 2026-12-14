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
    icon: 10.5,
    text: 9.5,
    spacing: 4,
    horizontalPadding: 7.5,
    verticalPadding: 3.5
  },
  'widget-small': {
    showIcon: true,
    icon: 9.5,
    text: 9,
    spacing: 3.5,
    horizontalPadding: 6.5,
    verticalPadding: 3
  }
} as const

export type CUniqBadgeSize = keyof typeof BADGE_SIZES

export function CUniqBadge(props: {
  label?: string
  size?: CUniqBadgeSize
  chromeStyle?: WidgetChromeStyle
}) {
  const size = props.size ?? 'regular'
  const layout = BADGE_SIZES[size]
  const text = props.label ?? (size === 'regular' ? 'SG' : 'CUniq SG')
  const clearMode = size !== 'regular' && props.chromeStyle === 'clear'

  const icon = layout.showIcon ? (
    <Image
      systemName="antenna.radiowaves.left.and.right"
      font={layout.icon}
      fontWeight="semibold"
      foregroundStyle={clearMode ? 'label' : '#FFFFFF'}
    />
  ) : null

  const label = (
    <Text
      font={layout.text}
      fontWeight="bold"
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
      background="#0C8CE9"
      clipShape={{ type: 'capsule', style: 'continuous' }}
    >
      {icon}
      {label}
    </HStack>
  )
}
