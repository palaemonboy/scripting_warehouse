import {
  Button,
  Circle,
  Divider,
  HStack,
  Image,
  ProgressView,
  Spacer,
  Text,
  VStack,
  ZStack
} from 'scripting'
import type { Color } from 'scripting'
import {
  getJwtRemainingMinutes,
  SIMBA_BRAND_HEX,
  usageSeverity,
  type AllowanceItem
} from '../api'
import { formatRelativeTime, getStrings } from '../i18n'
import {
  maskEmailAddress,
  maskPhoneNumber,
  type AppLanguage,
  type ProgressStyle,
  type VisibleUsage
} from '../settings'
import { CARD_RADIUS } from './GlassList'
import { SimbaBadge } from './SimbaBadge'

function allowanceTint(item: AllowanceItem): Color {
  const severity = usageSeverity(item.percent)
  if (severity === 'critical') return 'systemRed'
  if (severity === 'warning') return 'systemOrange'
  return item.colorHex as Color
}

function CornerSummaryChip(props: {
  icon: string
  label: string
  value: string
  accent: Color
}) {
  return (
    <VStack
      alignment="leading"
      spacing={2}
      padding={{ horizontal: 10, vertical: 8 }}
      frame={{ maxWidth: 'infinity', alignment: 'leading' }}
      background={{
        light: 'rgba(0, 0, 0, 0.04)',
        dark: 'rgba(255, 255, 255, 0.07)'
      }}
      clipShape={{ type: 'rect', cornerRadius: 12, style: 'continuous' }}
    >
      <HStack spacing={4} alignment="center">
        <Image systemName={props.icon} font={10} foregroundStyle={props.accent} />
        <Text font={10.5} fontWeight="medium" foregroundStyle="secondaryLabel" lineLimit={1}>
          {props.label}
        </Text>
      </HStack>
      <Text
        font={14}
        fontWeight="bold"
        fontDesign="rounded"
        monospacedDigit
        lineLimit={1}
        minScaleFactor={0.75}
      >
        {props.value}
      </Text>
    </VStack>
  )
}

function DataBarRow({ item, language }: { item: AllowanceItem; language: AppLanguage }) {
  const t = getStrings(language)
  const clamped = Math.max(0, Math.min(100, item.percent))
  const tint = allowanceTint(item)

  const subtitleParts: string[] = []
  if (item.entitledText) {
    subtitleParts.push(`${t.monthlyPrefix} ${item.entitledText}`)
  }
  if (item.hasRollover) {
    subtitleParts.push(t.rolloverBadge)
  } else if (item.usedText) {
    subtitleParts.push(`${t.usedPrefix} ${item.usedText}`)
  }
  if (item.endDateLabel) {
    subtitleParts.push(`${t.resetsPrefix} ${item.endDateLabel}`)
  }

  return (
    <VStack alignment="leading" spacing={6}>
      <HStack alignment="firstTextBaseline">
        <HStack alignment="center" spacing={6}>
          <Image systemName="circle.fill" font={6} foregroundStyle={tint} />
          <Text font={15} fontWeight="semibold" lineLimit={1} minScaleFactor={0.8}>
            {item.name}
          </Text>
        </HStack>
        <Spacer minLength={8} />
        <HStack alignment="lastTextBaseline" spacing={3}>
          <Text font={17} fontWeight="bold" fontDesign="rounded" monospacedDigit>
            {item.number}
          </Text>
          <Text font={12} fontWeight="semibold" foregroundStyle="secondaryLabel">
            {item.unit}
          </Text>
        </HStack>
      </HStack>

      {subtitleParts.length > 0 ? (
        <Text font={12} foregroundStyle="secondaryLabel" monospacedDigit lineLimit={1}>
          {subtitleParts.join(' · ')}
        </Text>
      ) : null}

      <ProgressView
        value={clamped}
        total={100}
        progressViewStyle="linear"
        tint={tint}
        scaleEffect={{ x: 1, y: 1.5 }}
      />
    </VStack>
  )
}

function AppRingCell({ item }: { item: AllowanceItem }) {
  const clamped = Math.max(0, Math.min(100, item.percent))
  const pct = Math.round(clamped)
  const size = 64
  const lineWidth = 6
  const d = size - lineWidth
  const tint = allowanceTint(item)

  return (
    <VStack alignment="center" spacing={5} frame={{ maxWidth: 'infinity' }}>
      <ZStack frame={{ width: size, height: size }}>
        <Circle
          stroke={{
            shapeStyle: { light: 'rgba(60,60,67,0.12)', dark: 'rgba(235,235,245,0.16)' },
            strokeStyle: { lineWidth }
          }}
          frame={{ width: d, height: d }}
        />
        {clamped > 0 ? (
          <Circle
            trim={{ from: 0, to: clamped / 100 }}
            stroke={{
              shapeStyle: tint,
              strokeStyle: { lineWidth, lineCap: 'round' }
            }}
            rotationEffect={-90}
            frame={{ width: d, height: d }}
          />
        ) : null}
        <HStack alignment="lastTextBaseline" spacing={0.5}>
          <Text font={14} fontWeight="bold" fontDesign="rounded" monospacedDigit>
            {String(pct)}
          </Text>
          <Text font={9} fontWeight="semibold" foregroundStyle="secondaryLabel">
            %
          </Text>
        </HStack>
      </ZStack>
      <Text font={12.5} fontWeight="semibold" lineLimit={1} minScaleFactor={0.72}>
        {item.shortName}
      </Text>
      <Text
        font={11.5}
        fontWeight="semibold"
        foregroundStyle="secondaryLabel"
        monospacedDigit
        lineLimit={1}
        minScaleFactor={0.72}
      >
        {item.compactNumber} {item.unit}
      </Text>
    </VStack>
  )
}

export function UsageCardView(props: {
  email: string
  maskEmail: boolean
  progressStyle: ProgressStyle
  language: AppLanguage
  usage: VisibleUsage | null
  source: 'live' | 'cache' | 'empty' | 'error'
  errorMessage?: string
  refreshing: boolean
  refreshStatus?: 'success' | 'failure'
  onRefresh: () => void
}) {
  const t = getStrings(props.language)
  const displayEmail = props.maskEmail
    ? maskEmailAddress(props.email)
    : props.email
  const displayPhone = props.usage?.msisdn
    ? props.maskEmail
      ? maskPhoneNumber(props.usage.msisdn)
      : props.usage.msisdn
    : ''

  const refreshIcon = props.refreshing
    ? 'arrow.triangle.2.circlepath'
    : props.refreshStatus === 'success'
      ? 'checkmark'
      : props.refreshStatus === 'failure'
        ? 'exclamationmark.triangle'
        : 'arrow.clockwise'

  const jwtLeftMin = getJwtRemainingMinutes(props.email)
  let footerText: string = t.noData
  let footerColor: Color = 'secondaryLabel'
  if (props.errorMessage) {
    footerText = props.errorMessage
    footerColor = 'systemRed'
  } else if (props.usage) {
    const srcLabel = props.source === 'live' ? t.sourceLive : t.sourceCache
    const rel = formatRelativeTime(props.usage.fetchedAt, props.language)
    const timeSeg = rel || `${props.usage.updatedAt} ${t.updatedSuffix}`
    const syncSeg =
      jwtLeftMin > 0
        ? `${t.jwtActiveTag} (${Math.round(jwtLeftMin)}m)`
        : props.usage.nextSyncLabel
          ? `${t.nextSyncPrefix} ${props.usage.nextSyncLabel}`
          : ''
    footerText = [srcLabel, timeSeg, syncSeg].filter(Boolean).join(' · ')
  }

  const hasCornerStats =
    props.usage != null &&
    (props.usage.balance != null || props.usage.voiceItem != null || props.usage.smsItem != null)
  const dataItems = props.usage?.dataItems ?? []
  const allHidden = props.usage != null && !hasCornerStats && dataItems.length === 0

  return (
    <VStack
      alignment="leading"
      spacing={14}
      padding={16}
      frame={{ maxWidth: 'infinity' }}
      glassEffect={{
        glass: UIGlass.regular().interactive(true),
        shape: { type: 'rect', cornerRadius: CARD_RADIUS, style: 'continuous' }
      }}
      shadow={{ color: 'rgba(120,64,38,0.12)', radius: 14, y: 6 }}
      listRowBackground={<></>}
      listRowSeparator="hidden"
      listRowInsets={{ top: 8, bottom: 8, leading: 16, trailing: 16 }}
    >
      {/* Header: Brand + Phone + Email + Refresh */}
      <HStack alignment="top">
        <VStack alignment="leading" spacing={4}>
          <HStack spacing={6} alignment="center">
            <Image
              systemName="dot.radiowaves.left.and.right"
              font={15}
              fontWeight="bold"
              foregroundStyle={SIMBA_BRAND_HEX}
            />
            <Text font={18} fontWeight="bold" fontDesign="rounded">
              SIMBA
            </Text>
            <SimbaBadge label="SG" size="regular" />
            {displayPhone ? (
              <Text font={12.5} fontWeight="medium" foregroundStyle="secondaryLabel" monospacedDigit>
                {displayPhone}
              </Text>
            ) : null}
          </HStack>
          <Text font={13.5} foregroundStyle="secondaryLabel" lineLimit={1}>
            {displayEmail}
          </Text>
        </VStack>
        <Spacer />
        <Button
          title={t.refreshLabel}
          systemImage={refreshIcon}
          labelStyle="iconOnly"
          action={props.onRefresh}
          buttonStyle="glass"
          disabled={props.refreshing}
          frame={{ width: 42, height: 42 }}
        />
      </HStack>

      {/* Compact Summary Strip: Balance · Voice · SMS */}
      {hasCornerStats && props.usage ? (
        <HStack spacing={8} frame={{ maxWidth: 'infinity' }}>
          {props.usage.balance ? (
            <CornerSummaryChip
              icon="wallet.bifold.fill"
              label={t.balanceTitle}
              value={`S$${props.usage.balance.amount}`}
              accent={Number(props.usage.balance.amount) > 0 ? SIMBA_BRAND_HEX : 'systemRed'}
            />
          ) : null}
          {props.usage.voiceItem ? (
            <CornerSummaryChip
              icon="phone.fill"
              label={t.voiceTitle}
              value={`${props.usage.voiceItem.number} min`}
              accent="systemGreen"
            />
          ) : null}
          {props.usage.smsItem ? (
            <CornerSummaryChip
              icon="message.fill"
              label={t.smsTitle}
              value={props.usage.smsItem.number}
              accent="systemIndigo"
            />
          ) : null}
        </HStack>
      ) : null}

      {hasCornerStats && dataItems.length > 0 ? <Divider /> : null}

      {/* Hero Data Allowances */}
      {allHidden ? (
        <Text font={13} foregroundStyle="secondaryLabel">
          {t.allHiddenNote}
        </Text>
      ) : dataItems.length > 0 ? (
        props.progressStyle === 'ring' ? (
          <VStack spacing={14} frame={{ maxWidth: 'infinity' }}>
            {Array.from({ length: Math.ceil(dataItems.length / 3) }).map((_, rowIdx) => {
              const rowItems = dataItems.slice(rowIdx * 3, rowIdx * 3 + 3)
              const emptySlots = 3 - rowItems.length
              return (
                <HStack
                  key={`simba-ring-${rowIdx}`}
                  alignment="top"
                  spacing={10}
                  frame={{ maxWidth: 'infinity' }}
                >
                  {rowItems.map(item => (
                    <AppRingCell key={item.name} item={item} />
                  ))}
                  {Array.from({ length: emptySlots }).map((__, eIdx) => (
                    <VStack key={`empty-${eIdx}`} frame={{ maxWidth: 'infinity' }} />
                  ))}
                </HStack>
              )
            })}
          </VStack>
        ) : (
          <VStack alignment="leading" spacing={14}>
            {dataItems.map(item => (
              <DataBarRow key={item.name} item={item} language={props.language} />
            ))}
          </VStack>
        )
      ) : props.usage == null ? (
        <Text font={13} foregroundStyle="secondaryLabel">
          {props.refreshing ? t.fetchingData : t.tapToRefresh}
        </Text>
      ) : null}

      {/* Footer Status */}
      <VStack spacing={8}>
        <Divider />
        <Text
          font={12}
          foregroundStyle={footerColor}
          lineLimit={2}
          multilineTextAlignment="center"
          frame={{ maxWidth: 'infinity' }}
        >
          {footerText}
        </Text>
      </VStack>
    </VStack>
  )
}
