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
import { usageSeverity, type CardItem } from '../api'
import {
  formatRelativeTime,
  formatSmsFull,
  formatVoiceFull,
  getStrings
} from '../i18n'
import {
  maskEmailAddress,
  type AppLanguage,
  type ProgressStyle,
  type VisibleUsage
} from '../settings'
import { CARD_RADIUS } from './GlassList'
import { CUniqBadge } from './CUniqBadge'

function progressTint(percent: number): Color {
  const severity = usageSeverity(percent)
  if (severity === 'critical') return 'systemRed'
  if (severity === 'warning') return 'systemOrange'
  return 'systemGreen'
}

function FlowBarRow({ item, language }: { item: CardItem; language: AppLanguage }) {
  const t = getStrings(language)
  const clamped = Math.max(0, Math.min(100, item.percent))
  const percentText = `${Math.round(clamped)}%`
  const subtext =
    item.total != null && item.used != null
      ? `${t.usedPrefix} ${item.used} ${item.unit} · ${t.totalPrefix} ${item.total} ${item.unit}`
      : `${t.remainingPrefix} ${percentText}`

  return (
    <VStack alignment="leading" spacing={6}>
      <HStack alignment="firstTextBaseline">
        <Text font={15} fontWeight="medium" lineLimit={1} minScaleFactor={0.8}>
          {item.title}
        </Text>
        <Spacer minLength={8} />
        <HStack alignment="lastTextBaseline" spacing={4}>
          <Text font={15} fontWeight="semibold" monospacedDigit>
            {t.remainingPrefix} {item.number} {item.unit}
          </Text>
          <Text font={12} foregroundStyle="secondaryLabel" monospacedDigit>
            {percentText}
          </Text>
        </HStack>
      </HStack>

      <HStack spacing={4}>
        <Image
          systemName="chart.bar.fill"
          font={10}
          foregroundStyle="secondaryLabel"
        />
        <Text font={12} foregroundStyle="secondaryLabel" monospacedDigit lineLimit={1}>
          {subtext}
        </Text>
      </HStack>

      <ProgressView
        value={clamped}
        total={100}
        progressViewStyle="linear"
        tint={progressTint(clamped)}
        scaleEffect={{ x: 1, y: 1.4 }}
      />
    </VStack>
  )
}

function AppRingCell({ item }: { item: CardItem }) {
  const clamped = Math.max(0, Math.min(100, item.percent))
  const pct = Math.round(clamped)
  const size = 62
  const lineWidth = 6
  const d = size - lineWidth
  const tint = progressTint(clamped)

  return (
    <VStack alignment="center" spacing={5} frame={{ maxWidth: 'infinity' }}>
      <ZStack frame={{ width: size, height: size }}>
        <Circle
          stroke={{
            shapeStyle: { light: 'rgba(60,60,67,0.14)', dark: 'rgba(235,235,245,0.18)' },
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
      <Text font={12.5} fontWeight="semibold" lineLimit={1} minScaleFactor={0.75}>
        {item.title}
      </Text>
      <Text
        font={11}
        foregroundStyle="secondaryLabel"
        monospacedDigit
        lineLimit={1}
        minScaleFactor={0.75}
      >
        {item.total
          ? `${item.number}/${item.total} ${item.unit}`
          : `${item.number} ${item.unit}`}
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

  const refreshIcon = props.refreshing
    ? 'arrow.triangle.2.circlepath'
    : props.refreshStatus === 'success'
      ? 'checkmark'
      : props.refreshStatus === 'failure'
        ? 'exclamationmark.triangle'
        : 'arrow.clockwise'

  let footerText: string = t.noData
  let footerColor: Color = 'secondaryLabel'
  if (props.errorMessage) {
    footerText = props.errorMessage
    footerColor = 'systemRed'
  } else if (props.usage) {
    const label = props.source === 'live' ? t.sourceLive : t.sourceCache
    const rel = formatRelativeTime(props.usage.fetchedAt, props.language)
    footerText = rel
      ? `${label} · ${rel}`
      : `${label} · ${props.usage.updatedAt} ${t.updatedSuffix}`
  }

  const hasBalance = props.usage?.balance != null
  const flows = props.usage?.flows ?? []
  const voice = props.usage?.voice ?? null
  const sms = props.usage?.sms ?? null
  const hasVoiceOrSms = voice != null || sms != null
  const allHidden =
    props.usage != null && !hasBalance && flows.length === 0 && !hasVoiceOrSms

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
      shadow={{ color: 'rgba(72,88,120,0.16)', radius: 12, y: 5 }}
      listRowBackground={<></>}
      listRowSeparator="hidden"
      listRowInsets={{ top: 8, bottom: 8, leading: 16, trailing: 16 }}
    >
      {/* 头部：品牌 + 徽标 + 邮箱 + 刷新按钮 */}
      <HStack alignment="top">
        <VStack alignment="leading" spacing={4}>
          <HStack spacing={6} alignment="center">
            <Image
              systemName="antenna.radiowaves.left.and.right"
              font={15}
              fontWeight="semibold"
              foregroundStyle="#0C8CE9"
            />
            <Text font={17} fontWeight="semibold">
              CUniq
            </Text>
            <CUniqBadge label="SG" size="regular" />
          </HStack>
          <Text font={14} foregroundStyle="secondaryLabel" lineLimit={1}>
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

      {/* 话费余额区 */}
      {hasBalance && props.usage?.balance ? (
        <VStack alignment="leading" spacing={4}>
          <HStack alignment="center">
            <Text font={13} fontWeight="medium" foregroundStyle="secondaryLabel">
              {t.balanceTitle}
            </Text>
            <Spacer />
            <HStack spacing={4} alignment="center">
              <Image
                systemName="circle.fill"
                font={6}
                foregroundStyle={
                  Number(props.usage.balance.number) > 0
                    ? 'systemGreen'
                    : 'systemOrange'
                }
              />
              <Text font={12} foregroundStyle="secondaryLabel">
                {Number(props.usage.balance.number) > 0
                  ? t.statusActive
                  : t.statusLow}
              </Text>
            </HStack>
          </HStack>
          <HStack alignment="lastTextBaseline" spacing={3}>
            <Text
              font={18}
              fontWeight="semibold"
              foregroundStyle="secondaryLabel"
            >
              S$
            </Text>
            <Text
              font={32}
              fontWeight="bold"
              fontDesign="rounded"
              monospacedDigit
              lineLimit={1}
            >
              {props.usage.balance.number}
            </Text>
          </HStack>
        </VStack>
      ) : null}

      {/* 通话与短信余量条 */}
      {hasVoiceOrSms ? (
        <HStack alignment="center" spacing={10} frame={{ maxWidth: 'infinity' }}>
          {voice ? (
            <HStack
              alignment="center"
              spacing={6}
              padding={{ horizontal: 11, vertical: 8 }}
              frame={{ maxWidth: 'infinity' }}
              background={{
                light: 'rgba(120, 120, 128, 0.08)',
                dark: 'rgba(255, 255, 255, 0.08)'
              }}
              clipShape={{ type: 'rect', cornerRadius: 11, style: 'continuous' }}
            >
              <Image
                systemName="phone.fill"
                font={12}
                fontWeight="semibold"
                foregroundStyle="systemGreen"
              />
              <Text font={12.5} fontWeight="medium" foregroundStyle="secondaryLabel" lineLimit={1}>
                {t.voiceShortLabel}
              </Text>
              <Spacer minLength={4} />
              <Text
                font={13}
                fontWeight="semibold"
                fontDesign="rounded"
                monospacedDigit
                lineLimit={1}
                minScaleFactor={0.75}
              >
                {formatVoiceFull(voice, props.language, true)}
              </Text>
            </HStack>
          ) : null}
          {sms ? (
            <HStack
              alignment="center"
              spacing={6}
              padding={{ horizontal: 11, vertical: 8 }}
              frame={{ maxWidth: 'infinity' }}
              background={{
                light: 'rgba(120, 120, 128, 0.08)',
                dark: 'rgba(255, 255, 255, 0.08)'
              }}
              clipShape={{ type: 'rect', cornerRadius: 11, style: 'continuous' }}
            >
              <Image
                systemName="message.fill"
                font={12}
                fontWeight="semibold"
                foregroundStyle="#8B5CF6"
              />
              <Text font={12.5} fontWeight="medium" foregroundStyle="secondaryLabel" lineLimit={1}>
                {t.smsShortLabel}
              </Text>
              <Spacer minLength={4} />
              <Text
                font={13}
                fontWeight="semibold"
                fontDesign="rounded"
                monospacedDigit
                lineLimit={1}
                minScaleFactor={0.75}
              >
                {formatSmsFull(sms, props.language, true)}
              </Text>
            </HStack>
          ) : null}
        </HStack>
      ) : null}

      {(hasBalance || hasVoiceOrSms) && flows.length > 0 ? <Divider /> : null}

      {/* 流量地区区：跟随用户的直线条 / 圆环形偏好 */}
      {allHidden ? (
        <Text font={13} foregroundStyle="secondaryLabel">
          {t.allHiddenNote}
        </Text>
      ) : flows.length > 0 ? (
        props.progressStyle === 'ring' ? (
          <VStack spacing={14} frame={{ maxWidth: 'infinity' }}>
            {Array.from({ length: Math.ceil(flows.length / 3) }).map((_, rowIdx) => {
              const rowItems = flows.slice(rowIdx * 3, rowIdx * 3 + 3)
              const emptySlots = 3 - rowItems.length
              return (
                <HStack
                  key={`app-ring-${rowIdx}`}
                  alignment="top"
                  spacing={10}
                  frame={{ maxWidth: 'infinity' }}
                >
                  {rowItems.map(item => (
                    <AppRingCell key={item.title} item={item} />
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
            {flows.map(item => (
              <FlowBarRow
                key={item.title}
                item={item}
                language={props.language}
              />
            ))}
          </VStack>
        )
      ) : props.usage == null ? (
        <Text font={13} foregroundStyle="secondaryLabel">
          {props.refreshing ? t.fetchingData : t.tapToRefresh}
        </Text>
      ) : null}

      {/* 底部状态栏 */}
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
