import { Button, HStack, Image, Spacer, Text, VStack, ZStack } from 'scripting'
import type { Color } from 'scripting'
import type { AllowanceItem } from '../api'
import { RefreshSimbaUsageIntent } from '../app_intents'
import { getStrings } from '../i18n'
import {
  maskPhoneNumber,
  type AppLanguage,
  type ProgressStyle,
  type VisibleUsage,
  type WidgetChromeStyle
} from '../settings'
import { SimbaBadge } from '../components/SimbaBadge'
import { CornerMetaStrip, SimbaAmbientWash } from './CornerStats'
import { widgetTheme as C } from './transparent'
import { WidgetProgress } from './WidgetProgress'
import { WidgetRing } from './WidgetRing'

function LargeWatermark() {
  if (C.isTransparent) return null
  return (
    <HStack
      frame={{
        maxWidth: 'infinity',
        maxHeight: 'infinity',
        alignment: 'bottomTrailing'
      }}
      padding={{ trailing: -18, bottom: -18 }}
    >
      <Image
        systemName="dot.radiowaves.left.and.right"
        font={138}
        fontWeight="ultraLight"
        foregroundStyle={C.watermark}
      />
    </HStack>
  )
}

function LargeHeroDataCard(props: {
  item: AllowanceItem
  width: number
  chromeStyle: WidgetChromeStyle
  language: AppLanguage
}) {
  const t = getStrings(props.language)
  const clearMode = props.chromeStyle === 'clear'
  const barWidth = Math.max(180, props.width - 26)
  const pct = Math.round(Math.max(0, Math.min(100, props.item.percent)))

  return (
    <VStack
      alignment="leading"
      spacing={8}
      padding={{ horizontal: 13, vertical: 12 }}
      frame={{ width: props.width, alignment: 'leading' }}
      background={clearMode ? 'clear' : C.surface}
      clipShape={{ type: 'rect', cornerRadius: 16, style: 'continuous' }}
    >
      <HStack alignment="center" frame={{ width: barWidth }}>
        <HStack alignment="center" spacing={6}>
          {!clearMode ? (
            <Image
              systemName="circle.fill"
              font={6.5}
              foregroundStyle={props.item.colorHex as Color}
            />
          ) : null}
          <Text
            font={13.5}
            fontWeight="bold"
            foregroundStyle={C.primary}
            lineLimit={1}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {props.item.name}
          </Text>
        </HStack>
        <Spacer minLength={6} />
        <HStack
          padding={{ horizontal: 7, vertical: 2.5 }}
          background={clearMode ? 'clear' : C.pillBg}
          clipShape={{ type: 'capsule', style: 'continuous' }}
        >
          <Text
            font={9.5}
            fontWeight="bold"
            foregroundStyle={clearMode ? C.secondary : (props.item.colorHex as Color)}
            monospacedDigit
          >
            {props.item.hasRollover ? t.rolloverBadge : `${pct}%`}
          </Text>
        </HStack>
      </HStack>

      <HStack alignment="lastTextBaseline" frame={{ width: barWidth }}>
        <HStack alignment="lastTextBaseline" spacing={4}>
          <Text
            font={32}
            fontWeight="bold"
            fontDesign="rounded"
            foregroundStyle={C.primary}
            monospacedDigit
            lineLimit={1}
            minScaleFactor={0.62}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {props.item.number}
          </Text>
          <Text
            font={13.5}
            fontWeight="semibold"
            foregroundStyle={C.secondary}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {props.item.unit}
          </Text>
        </HStack>
        <Spacer minLength={6} />
        <VStack alignment="trailing" spacing={1}>
          {props.item.entitledText ? (
            <Text
              font={10.5}
              fontWeight="semibold"
              foregroundStyle={C.secondary}
              monospacedDigit
              lineLimit={1}
            >
              {t.monthlyPrefix} {props.item.entitledText}
            </Text>
          ) : null}
          {props.item.endDateLabel ? (
            <Text font={9.5} foregroundStyle={C.tertiary} lineLimit={1}>
              {t.resetsPrefix} {props.item.endDateLabel}
            </Text>
          ) : null}
        </VStack>
      </HStack>

      <WidgetProgress
        remainingPercent={props.item.percent}
        width={barWidth}
        height={7.5}
        chromeStyle={props.chromeStyle}
        accentHex={props.item.colorHex}
      />
    </VStack>
  )
}

function LargeDataBarCard(props: {
  item: AllowanceItem
  width: number
  chromeStyle: WidgetChromeStyle
  language: AppLanguage
  compact?: boolean
}) {
  const t = getStrings(props.language)
  const clearMode = props.chromeStyle === 'clear'
  const padH = 12
  const padV = props.compact ? 8 : 10
  const barWidth = Math.max(180, props.width - padH * 2)

  return (
    <VStack
      alignment="leading"
      spacing={props.compact ? 5 : 6.5}
      padding={{ horizontal: padH, vertical: padV }}
      frame={{ width: props.width, alignment: 'leading' }}
      background={clearMode ? 'clear' : C.surface}
      clipShape={{ type: 'rect', cornerRadius: 14, style: 'continuous' }}
    >
      <HStack alignment="firstTextBaseline" spacing={6} frame={{ width: barWidth }}>
        <HStack alignment="center" spacing={5}>
          {!clearMode ? (
            <Image
              systemName="circle.fill"
              font={6}
              foregroundStyle={props.item.colorHex as Color}
            />
          ) : null}
          <Text
            font={props.compact ? 12.5 : 13}
            fontWeight="semibold"
            foregroundStyle={C.primary}
            lineLimit={1}
            minScaleFactor={0.75}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {props.item.name}
          </Text>
        </HStack>
        <Spacer minLength={6} />
        <HStack alignment="lastTextBaseline" spacing={3} layoutPriority={1}>
          <Text
            font={props.compact ? 14 : 15.5}
            fontWeight="bold"
            fontDesign="rounded"
            foregroundStyle={C.primary}
            monospacedDigit
            lineLimit={1}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {props.item.number}
          </Text>
          <Text
            font={10.5}
            fontWeight="semibold"
            foregroundStyle={C.secondary}
            lineLimit={1}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {props.item.unit}
          </Text>
        </HStack>
      </HStack>

      <WidgetProgress
        remainingPercent={props.item.percent}
        width={barWidth}
        height={props.compact ? 5.5 : 6}
        chromeStyle={props.chromeStyle}
        accentHex={props.item.colorHex}
      />

      {!props.compact && props.item.entitledText ? (
        <HStack frame={{ width: barWidth }}>
          <Text font={9.5} foregroundStyle={C.tertiary} monospacedDigit lineLimit={1}>
            {t.monthlyPrefix} {props.item.entitledText}
          </Text>
          <Spacer />
          {props.item.hasRollover ? (
            <Text
              font={9.5}
              fontWeight="semibold"
              foregroundStyle={clearMode ? C.secondary : (props.item.colorHex as Color)}
              lineLimit={1}
            >
              {t.rolloverBadge}
            </Text>
          ) : null}
        </HStack>
      ) : null}
    </VStack>
  )
}

function LargeRingTile(props: {
  item: AllowanceItem
  cellWidth: number
  ringSize: number
  chromeStyle: WidgetChromeStyle
  language: AppLanguage
}) {
  const t = getStrings(props.language)
  const clearMode = props.chromeStyle === 'clear'
  return (
    <VStack
      alignment="center"
      spacing={5}
      padding={{ horizontal: 8, vertical: 10 }}
      frame={{ width: props.cellWidth }}
      background={clearMode ? 'clear' : C.surface}
      clipShape={{ type: 'rect', cornerRadius: 15, style: 'continuous' }}
    >
      <WidgetRing
        remainingPercent={props.item.percent}
        size={props.ringSize}
        lineWidth={props.ringSize >= 66 ? 6.5 : 5.5}
        chromeStyle={props.chromeStyle}
        accentHex={props.item.colorHex}
        centerValue={props.item.compactNumber}
        centerUnit={props.item.unit}
        centerFont={props.ringSize >= 66 ? 13.5 : 11.5}
      />
      <Text
        font={11.5}
        fontWeight="bold"
        foregroundStyle={C.primary}
        lineLimit={1}
        minScaleFactor={0.72}
        {...(C.textShadow ? { shadow: C.textShadow } : {})}
      >
        {props.item.shortName}
      </Text>
      {props.item.entitledText ? (
        <Text
          font={9.5}
          fontWeight="medium"
          foregroundStyle={C.tertiary}
          monospacedDigit
          lineLimit={1}
          minScaleFactor={0.75}
        >
          {t.monthlyPrefix} {props.item.entitledText}
        </Text>
      ) : null}
    </VStack>
  )
}

export function LargeLayout(props: {
  data: VisibleUsage
  width: number
  chromeStyle: WidgetChromeStyle
  progressStyle: ProgressStyle
  language: AppLanguage
  maskPrivacy?: boolean
  isErrorStale?: boolean
}) {
  const t = getStrings(props.language)
  const { balance, dataItems, voiceItem, smsItem, updatedAt, msisdn, cycleEndLabel, nextSyncLabel, jwtActive } =
    props.data
  const padH = 15
  const innerWidth = Math.max(260, props.width - padH * 2)
  const shownData = dataItems.slice(0, 6)
  const displayPhone = msisdn
    ? props.maskPrivacy
      ? maskPhoneNumber(msisdn)
      : msisdn
    : ''
  const clearMode = props.chromeStyle === 'clear'

  const hasCornerMeta = balance != null || voiceItem != null || smsItem != null

  return (
    <ZStack
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={C.bg}
    >
      <SimbaAmbientWash chromeStyle={props.chromeStyle} />
      <LargeWatermark />

      <VStack
        alignment="leading"
        spacing={0}
        padding={{ horizontal: padH, vertical: 14 }}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      >
        {/* Top Header */}
        <HStack alignment="center" frame={{ maxWidth: 'infinity' }}>
          <HStack alignment="center" spacing={7}>
            <SimbaBadge size="widget" chromeStyle={props.chromeStyle} />
            {displayPhone ? (
              <Text
                font={11.5}
                fontWeight="semibold"
                foregroundStyle={C.secondary}
                monospacedDigit
                lineLimit={1}
                {...(C.textShadow ? { shadow: C.textShadow } : {})}
              >
                {displayPhone}
              </Text>
            ) : null}
          </HStack>
          <Spacer minLength={8} />
          <HStack alignment="center" spacing={6}>
            {props.isErrorStale ? (
              <Image
                systemName="exclamationmark.triangle.fill"
                font={10}
                foregroundStyle={C.warn}
              />
            ) : null}
            <Text
              font={10.5}
              fontWeight="medium"
              foregroundStyle={C.secondary}
              monospacedDigit
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              {updatedAt}
            </Text>
            <Button intent={RefreshSimbaUsageIntent(undefined)} buttonStyle="plain">
              <Image
                systemName="arrow.triangle.2.circlepath"
                font={12}
                fontWeight="semibold"
                foregroundStyle={clearMode ? C.secondary : C.accent}
              />
            </Button>
          </HStack>
        </HStack>

        {/* Compact Top-Right Corner Strip for Balance · Voice · SMS */}
        {hasCornerMeta ? (
          <HStack
            alignment="center"
            padding={{ top: 8 }}
            frame={{ maxWidth: 'infinity' }}
          >
            <Spacer minLength={0} />
            <CornerMetaStrip
              balance={balance}
              voiceItem={voiceItem}
              smsItem={smsItem}
              chromeStyle={props.chromeStyle}
              showFullBalance
            />
          </HStack>
        ) : null}

        <Spacer minLength={10} />

        {/* Main DATA Showcase */}
        {shownData.length > 0 ? (
          props.progressStyle === 'ring' ? (
            (() => {
              const cols =
                shownData.length <= 2 ? shownData.length : shownData.length === 4 ? 2 : 3
              const gap = cols === 3 ? 8 : 12
              const cellW = Math.floor((innerWidth - gap * (cols - 1)) / cols)
              const ringSize = cols === 3 ? 60 : 74
              const rowStarts: number[] = []
              for (let i = 0; i < shownData.length; i += cols) rowStarts.push(i)
              return (
                <VStack
                  alignment="center"
                  spacing={10}
                  frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
                >
                  <Spacer minLength={0} />
                  {rowStarts.map(startIdx => {
                    const rowItems = shownData.slice(startIdx, startIdx + cols)
                    const emptySlots = cols - rowItems.length
                    return (
                      <HStack
                        key={`lr-${startIdx}`}
                        alignment="top"
                        spacing={gap}
                        frame={{ maxWidth: 'infinity' }}
                      >
                        {rowItems.map(item => (
                          <LargeRingTile
                            key={item.name}
                            item={item}
                            cellWidth={cellW}
                            ringSize={ringSize}
                            chromeStyle={props.chromeStyle}
                            language={props.language}
                          />
                        ))}
                        {Array.from({ length: emptySlots }).map((_, idx) => (
                          <VStack key={`empty-${idx}`} frame={{ width: cellW }} />
                        ))}
                      </HStack>
                    )
                  })}
                  <Spacer minLength={0} />
                </VStack>
              )
            })()
          ) : (
            /* Bar Mode: Hero Main Data Card + Spacious Secondary Data Cards */
            <VStack alignment="leading" spacing={9} frame={{ maxWidth: 'infinity' }}>
              <LargeHeroDataCard
                item={shownData[0]}
                width={innerWidth}
                chromeStyle={props.chromeStyle}
                language={props.language}
              />
              {shownData.slice(1).map(item => (
                <LargeDataBarCard
                  key={item.name}
                  item={item}
                  width={innerWidth}
                  chromeStyle={props.chromeStyle}
                  language={props.language}
                  compact={shownData.length >= 4}
                />
              ))}
            </VStack>
          )
        ) : null}

        <Spacer minLength={8} />

        {/* Subtle Bottom Schedule & Cycle Footer */}
        <HStack alignment="center" frame={{ maxWidth: 'infinity' }}>
          <HStack alignment="center" spacing={4}>
            <Image
              systemName={jwtActive ? 'checkmark.circle.fill' : 'clock'}
              font={9}
              foregroundStyle={clearMode ? C.tertiary : jwtActive ? C.ok : C.tertiary}
            />
            <Text
              font={9.5}
              fontWeight="medium"
              foregroundStyle={C.tertiary}
              monospacedDigit
              lineLimit={1}
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              {jwtActive
                ? t.jwtActiveTag
                : nextSyncLabel
                  ? `${t.nextSyncPrefix} ${nextSyncLabel}`
                  : ''}
            </Text>
          </HStack>
          <Spacer minLength={6} />
          {cycleEndLabel ? (
            <Text
              font={9.5}
              fontWeight="medium"
              foregroundStyle={C.tertiary}
              lineLimit={1}
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              {t.resetsPrefix} {cycleEndLabel}
            </Text>
          ) : null}
        </HStack>
      </VStack>
    </ZStack>
  )
}
