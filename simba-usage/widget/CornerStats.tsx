import { HStack, Image, Rectangle, Text } from 'scripting'
import type { Color } from 'scripting'
import type { AllowanceItem } from '../api'
import type { WidgetChromeStyle } from '../settings'
import { widgetTheme as C } from './transparent'

const CAPSULE = { type: 'capsule' as const, style: 'continuous' as const }

function CornerChip(props: {
  icon?: string
  iconColor?: Color
  prefix?: string
  value: string
  chromeStyle: WidgetChromeStyle
  compact?: boolean
}) {
  const clearMode = props.chromeStyle === 'clear'
  const fontSize = props.compact ? 9.5 : 10.5
  const iconSize = props.compact ? 8 : 9

  const content = (
    <HStack alignment="center" spacing={props.compact ? 2.5 : 3.5}>
      {props.icon ? (
        <Image
          systemName={props.icon}
          font={iconSize}
          fontWeight="semibold"
          foregroundStyle={clearMode ? C.secondary : (props.iconColor ?? C.accent)}
        />
      ) : null}
      <HStack alignment="lastTextBaseline" spacing={0.5}>
        {props.prefix ? (
          <Text
            font={Math.max(7.5, fontSize - 1.5)}
            fontWeight="semibold"
            foregroundStyle={C.secondary}
            lineLimit={1}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {props.prefix}
          </Text>
        ) : null}
        <Text
          font={fontSize}
          fontWeight="bold"
          fontDesign="rounded"
          foregroundStyle={C.primary}
          monospacedDigit
          lineLimit={1}
          minScaleFactor={0.72}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {props.value}
        </Text>
      </HStack>
    </HStack>
  )

  if (clearMode) {
    return content
  }

  return (
    <HStack
      alignment="center"
      padding={{
        horizontal: props.compact ? 5.5 : 7.5,
        vertical: props.compact ? 2.5 : 3.5
      }}
      background={C.pillBg}
      clipShape={CAPSULE}
    >
      {content}
    </HStack>
  )
}

/**
 * Compact corner cluster for Balance · Voice · SMS so DATA remains the centerpiece of every widget.
 */
export function CornerMetaStrip(props: {
  balance?: { amount: string; rawCents: number } | null
  voiceItem?: AllowanceItem | null
  smsItem?: AllowanceItem | null
  chromeStyle: WidgetChromeStyle
  compact?: boolean
  showFullBalance?: boolean
}) {
  const hasAny = props.balance != null || props.voiceItem != null || props.smsItem != null
  if (!hasAny) return null

  const balText = props.balance
    ? props.showFullBalance
      ? props.balance.amount
      : props.balance.rawCents % 100 === 0
        ? String(Math.round(props.balance.rawCents / 100))
        : props.balance.amount
    : ''

  return (
    <HStack alignment="center" spacing={props.compact ? 4 : 6}>
      {props.balance ? (
        <CornerChip
          icon={props.compact ? undefined : 'wallet.bifold.fill'}
          iconColor={props.balance.rawCents > 0 ? C.accent : C.warn}
          prefix="S$"
          value={balText}
          chromeStyle={props.chromeStyle}
          compact={props.compact}
        />
      ) : null}
      {props.voiceItem ? (
        <CornerChip
          icon="phone.fill"
          iconColor={C.ok}
          value={props.compact ? props.voiceItem.compactNumber : `${props.voiceItem.number}m`}
          chromeStyle={props.chromeStyle}
          compact={props.compact}
        />
      ) : null}
      {props.smsItem ? (
        <CornerChip
          icon="message.fill"
          iconColor="#8B5CF6"
          value={props.smsItem.compactNumber}
          chromeStyle={props.chromeStyle}
          compact={props.compact}
        />
      ) : null}
    </HStack>
  )
}

/**
 * Subtle warm SIMBA ambient gradient wash for standard (non-transparent) Color widgets.
 */
export function SimbaAmbientWash(props: { chromeStyle: WidgetChromeStyle }) {
  if (C.isTransparent || props.chromeStyle === 'clear') return null
  return (
    <Rectangle
      fill={{
        light: {
          colors: [
            'rgba(255, 96, 36, 0.07)',
            'rgba(255, 148, 77, 0.02)',
            'rgba(255, 255, 255, 0)'
          ],
          startPoint: 'topLeading',
          endPoint: 'bottomTrailing'
        },
        dark: {
          colors: [
            'rgba(255, 96, 36, 0.16)',
            'rgba(255, 120, 50, 0.05)',
            'rgba(0, 0, 0, 0)'
          ],
          startPoint: 'topLeading',
          endPoint: 'bottomTrailing'
        }
      }}
      ignoresSafeArea={true}
      allowsHitTesting={false}
    />
  )
}
