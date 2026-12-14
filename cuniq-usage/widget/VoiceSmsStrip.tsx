import { HStack, Image, Spacer, Text, VStack } from 'scripting'
import type { Color } from 'scripting'
import type { CardItem } from '../api'
import {
  formatSmsFull,
  formatSmsShort,
  formatVoiceFull,
  formatVoiceShort,
  getStrings
} from '../i18n'
import type { AppLanguage, WidgetChromeStyle } from '../settings'
import { widgetTheme as C } from './transparent'

const CAPSULE = { type: 'capsule' as const, style: 'continuous' as const }
const TILE_RECT = { type: 'rect' as const, cornerRadius: 10, style: 'continuous' as const }

function MiniStatChip(props: {
  icon: string
  iconColor: Color
  value: string
  chromeStyle: WidgetChromeStyle
  variant: 'pill' | 'inline'
  compact?: boolean
}) {
  const clearMode = props.chromeStyle === 'clear'
  const isInline = props.variant === 'inline' || clearMode
  const iconSize = props.compact ? 8 : 9
  const textSize = props.compact ? 9.5 : 10.5

  const inner = (
    <HStack alignment="center" spacing={props.compact ? 2.5 : 3.5}>
      <Image
        systemName={props.icon}
        font={iconSize}
        fontWeight="semibold"
        foregroundStyle={clearMode ? C.secondary : props.iconColor}
      />
      <Text
        font={textSize}
        fontWeight="semibold"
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
  )

  if (isInline) return inner

  return (
    <HStack
      alignment="center"
      padding={{
        horizontal: props.compact ? 5 : 7,
        vertical: props.compact ? 2 : 3
      }}
      background={C.pillBg}
      clipShape={CAPSULE}
    >
      {inner}
    </HStack>
  )
}

/**
 * 紧凑型通话/短信条：适用于 Small 底栏、Medium 顶栏或左栏余额下方。
 */
export function VoiceSmsCompactStrip(props: {
  voice?: CardItem | null
  sms?: CardItem | null
  chromeStyle: WidgetChromeStyle
  language: AppLanguage
  variant?: 'pill' | 'inline'
  compact?: boolean
}) {
  if (!props.voice && !props.sms) return null
  const variant = props.variant ?? 'pill'
  const spacing = variant === 'inline' ? (props.compact ? 6 : 8) : (props.compact ? 4 : 6)

  return (
    <HStack alignment="center" spacing={spacing}>
      {props.voice ? (
        <MiniStatChip
          icon="phone.fill"
          iconColor={C.ok}
          value={formatVoiceShort(props.voice, props.language)}
          chromeStyle={props.chromeStyle}
          variant={variant}
          compact={props.compact}
        />
      ) : null}
      {props.sms ? (
        <MiniStatChip
          icon="message.fill"
          iconColor={C.smsAccent}
          value={formatSmsShort(props.sms, props.language)}
          chromeStyle={props.chromeStyle}
          variant={variant}
          compact={props.compact}
        />
      ) : null}
    </HStack>
  )
}

function StatTile(props: {
  icon: string
  iconColor: Color
  label: string
  value: string
  chromeStyle: WidgetChromeStyle
}) {
  const clearMode = props.chromeStyle === 'clear'
  const inner = (
    <HStack alignment="center" spacing={5} frame={{ maxWidth: 'infinity' }}>
      <Image
        systemName={props.icon}
        font={10}
        fontWeight="semibold"
        foregroundStyle={clearMode ? C.secondary : props.iconColor}
      />
      <Text
        font={10.5}
        fontWeight="medium"
        foregroundStyle={C.secondary}
        lineLimit={1}
        minScaleFactor={0.75}
        {...(C.textShadow ? { shadow: C.textShadow } : {})}
      >
        {props.label}
      </Text>
      <Spacer minLength={4} />
      <Text
        font={11.5}
        fontWeight="bold"
        fontDesign="rounded"
        foregroundStyle={C.primary}
        monospacedDigit
        lineLimit={1}
        minScaleFactor={0.72}
        layoutPriority={1}
        {...(C.textShadow ? { shadow: C.textShadow } : {})}
      >
        {props.value}
      </Text>
    </HStack>
  )

  if (clearMode) {
    return (
      <HStack padding={{ horizontal: 2, vertical: 2 }} frame={{ maxWidth: 'infinity' }}>
        {inner}
      </HStack>
    )
  }

  return (
    <HStack
      padding={{ horizontal: 9, vertical: 6 }}
      frame={{ maxWidth: 'infinity' }}
      background={C.pillBg}
      clipShape={TILE_RECT}
    >
      {inner}
    </HStack>
  )
}

/**
 * 卡片式通话/短信汇总栏：适用于 Large 底栏与 Medium 仅余额模式右栏。
 */
export function VoiceSmsTileRow(props: {
  voice?: CardItem | null
  sms?: CardItem | null
  chromeStyle: WidgetChromeStyle
  language: AppLanguage
  stacked?: boolean
  includeTotal?: boolean
}) {
  if (!props.voice && !props.sms) return null
  const t = getStrings(props.language)
  const includeTotal = props.includeTotal ?? true

  const voiceTile = props.voice ? (
    <StatTile
      icon="phone.fill"
      iconColor={C.ok}
      label={t.voiceShortLabel}
      value={formatVoiceFull(props.voice, props.language, includeTotal)}
      chromeStyle={props.chromeStyle}
    />
  ) : null

  const smsTile = props.sms ? (
    <StatTile
      icon="message.fill"
      iconColor={C.smsAccent}
      label={t.smsShortLabel}
      value={formatSmsFull(props.sms, props.language, includeTotal)}
      chromeStyle={props.chromeStyle}
    />
  ) : null

  if (props.stacked) {
    return (
      <VStack alignment="leading" spacing={7} frame={{ maxWidth: 'infinity' }}>
        {voiceTile}
        {smsTile}
      </VStack>
    )
  }

  return (
    <HStack alignment="center" spacing={8} frame={{ maxWidth: 'infinity' }}>
      {voiceTile}
      {smsTile}
    </HStack>
  )
}
