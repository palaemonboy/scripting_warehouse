import { Button, HStack, Image, Spacer, Text, VStack, ZStack } from 'scripting'
import type { CardItem } from '../api'
import { RefreshCUniqUsageIntent } from '../app_intents'
import { getStrings } from '../i18n'
import type {
  AppLanguage,
  ProgressStyle,
  VisibleUsage,
  WidgetChromeStyle
} from '../settings'
import { CUniqBadge } from '../components/CUniqBadge'
import { widgetTheme as C } from './transparent'
import { VoiceSmsTileRow } from './VoiceSmsStrip'
import { WidgetProgress } from './WidgetProgress'
import { WidgetRing } from './WidgetRing'

function Watermark() {
  if (C.isTransparent) return null
  return (
    <HStack
      frame={{
        maxWidth: 'infinity',
        maxHeight: 'infinity',
        alignment: 'bottomTrailing'
      }}
      padding={{ trailing: -16, bottom: -16 }}
    >
      <Image
        systemName="antenna.radiowaves.left.and.right"
        font={136}
        fontWeight="ultraLight"
        foregroundStyle={C.watermark}
      />
    </HStack>
  )
}

/** 大号单列全宽直线条行（306pt 宽，彻底避免文字截断） */
function LargeFullBarRow(props: {
  item: CardItem
  width: number
  chromeStyle: WidgetChromeStyle
  compact?: boolean
}) {
  const pct = Math.round(Math.max(0, Math.min(100, props.item.percent)))
  return (
    <VStack
      alignment="leading"
      spacing={props.compact ? 3.5 : 5}
      frame={{ width: props.width }}
    >
      <HStack alignment="firstTextBaseline" spacing={6} frame={{ width: props.width }}>
        <Text
          font={props.compact ? 12.5 : 13.5}
          fontWeight="semibold"
          foregroundStyle={C.primary}
          lineLimit={1}
          minScaleFactor={0.75}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {props.item.title}
        </Text>
        <Spacer minLength={8} />
        <Text
          font={props.compact ? 11.5 : 12.5}
          fontWeight="semibold"
          foregroundStyle={C.primary}
          monospacedDigit
          lineLimit={1}
          layoutPriority={1}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {props.item.total
            ? `${props.item.number} / ${props.item.total} ${props.item.unit}`
            : `${props.item.number} ${props.item.unit}`}
        </Text>
        <Text
          font={props.compact ? 10.5 : 11.5}
          fontWeight="medium"
          foregroundStyle={C.secondary}
          monospacedDigit
          lineLimit={1}
          layoutPriority={1}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {pct}%
        </Text>
      </HStack>
      <WidgetProgress
        remainingPercent={props.item.percent}
        width={props.width}
        height={props.compact ? 5.5 : 6.5}
        chromeStyle={props.chromeStyle}
      />
    </VStack>
  )
}

/** 大号环形格子（3 列 × 2 行或 2 列 × 2 行，文字独立分行完整展示） */
function LargeRingCell(props: {
  item: CardItem
  cellWidth: number
  ringSize: number
  chromeStyle: WidgetChromeStyle
}) {
  return (
    <VStack alignment="center" spacing={4} frame={{ width: props.cellWidth }}>
      <WidgetRing
        remainingPercent={props.item.percent}
        size={props.ringSize}
        lineWidth={props.ringSize >= 64 ? 6.5 : 5.5}
        chromeStyle={props.chromeStyle}
        centerFont={props.ringSize >= 64 ? 15 : 13}
      />
      <Text
        font={11.5}
        fontWeight="semibold"
        foregroundStyle={C.primary}
        lineLimit={1}
        minScaleFactor={0.7}
        {...(C.textShadow ? { shadow: C.textShadow } : {})}
      >
        {props.item.title}
      </Text>
      <Text
        font={10.5}
        fontWeight="medium"
        foregroundStyle={C.secondary}
        monospacedDigit
        lineLimit={1}
        minScaleFactor={0.75}
        {...(C.textShadow ? { shadow: C.textShadow } : {})}
      >
        {props.item.total
          ? `${props.item.number}/${props.item.total} ${props.item.unit}`
          : `${props.item.number} ${props.item.unit}`}
      </Text>
    </VStack>
  )
}

export function LargeLayout(props: {
  data: VisibleUsage
  width: number
  chromeStyle: WidgetChromeStyle
  progressStyle: ProgressStyle
  language: AppLanguage
  isStale?: boolean
}) {
  const t = getStrings(props.language)
  const { balance, flows, voice, sms, updatedAt } = props.data
  const hasVoiceSms = voice != null || sms != null
  const horizontalPadding = 16
  const innerWidth = Math.max(260, props.width - horizontalPadding * 2)
  const shownFlows = flows.slice(0, 6)
  const denseBars = hasVoiceSms && props.progressStyle === 'bar' && shownFlows.length >= 5
  const denseRing = hasVoiceSms && props.progressStyle === 'ring' && shownFlows.length >= 4
  const denseLayout = denseBars || denseRing

  return (
    <ZStack
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={C.bg}
    >
      <Watermark />
      <VStack
        alignment="leading"
        spacing={0}
        padding={{ horizontal: horizontalPadding, vertical: denseLayout ? 12 : 14 }}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      >
        {/* 顶部 Header */}
        <HStack alignment="center" frame={{ maxWidth: 'infinity' }}>
          <CUniqBadge size="widget" chromeStyle={props.chromeStyle} />
          <Spacer minLength={8} />
          <HStack alignment="center" spacing={6}>
            {props.isStale ? (
              <Image
                systemName="exclamationmark.triangle.fill"
                font={10.5}
                foregroundStyle={C.warn}
              />
            ) : null}
            <Text
              font={11}
              fontWeight="medium"
              foregroundStyle={C.secondary}
              monospacedDigit
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              {updatedAt} {t.refreshedAtSuffix}
            </Text>
            <Button intent={RefreshCUniqUsageIntent(undefined)} buttonStyle="plain">
              <Image
                systemName="arrow.triangle.2.circlepath"
                font={12}
                fontWeight="semibold"
                foregroundStyle={props.chromeStyle === 'clear' ? C.secondary : C.accent}
              />
            </Button>
          </HStack>
        </HStack>

        {/* 话费余额 Hero 横栏 */}
        {balance ? (
          <VStack alignment="leading" spacing={0} padding={{ top: denseLayout ? 9 : 12 }}>
            <HStack alignment="lastTextBaseline" frame={{ maxWidth: 'infinity' }}>
              <VStack alignment="leading" spacing={3}>
                <Text
                  font={12.5}
                  fontWeight="semibold"
                  foregroundStyle={C.secondary}
                  {...(C.textShadow ? { shadow: C.textShadow } : {})}
                >
                  {t.balanceTitle}
                </Text>
                <HStack spacing={4} alignment="center">
                  <Image
                    systemName="circle.fill"
                    font={6}
                    foregroundStyle={Number(balance.number) > 0 ? C.ok : C.warn}
                  />
                  <Text font={10.5} foregroundStyle={C.secondary}>
                    {Number(balance.number) > 0 ? t.statusAccountActive : t.statusLow}
                  </Text>
                </HStack>
              </VStack>
              <Spacer />
              <HStack alignment="lastTextBaseline" spacing={2.5}>
                <Text
                  font={17}
                  fontWeight="semibold"
                  foregroundStyle={C.secondary}
                  {...(C.textShadow ? { shadow: C.textShadow } : {})}
                >
                  S$
                </Text>
                <Text
                  font={denseLayout ? 29 : 32}
                  fontWeight="bold"
                  fontDesign="rounded"
                  foregroundStyle={C.primary}
                  monospacedDigit
                  lineLimit={1}
                  minScaleFactor={0.65}
                  {...(C.textShadow ? { shadow: C.textShadow } : {})}
                >
                  {balance.number}
                </Text>
              </HStack>
            </HStack>

            {shownFlows.length > 0 ? (
              <VStack
                padding={{ top: denseLayout ? 7 : 10, bottom: denseLayout ? 7 : 10 }}
                frame={{ maxWidth: 'infinity' }}
              >
                <HStack
                  frame={{ maxWidth: 'infinity', height: 1 }}
                  background={C.divider}
                />
              </VStack>
            ) : null}
          </VStack>
        ) : (
          <Spacer minLength={12} />
        )}

        {/* 流量地区主内容区 */}
        {shownFlows.length > 0 ? (
          props.progressStyle === 'ring' ? (
            (() => {
              const cols = shownFlows.length <= 2 ? shownFlows.length : shownFlows.length === 4 ? 2 : 3
              const gap = cols === 3 ? 10 : 16
              const cellW = Math.floor((innerWidth - gap * (cols - 1)) / cols)
              const ringSize = denseRing
                ? cols === 3
                  ? 50
                  : 58
                : cols === 3
                  ? 56
                  : 68
              const rowStarts: number[] = []
              for (let i = 0; i < shownFlows.length; i += cols) rowStarts.push(i)
              return (
                <VStack
                  alignment="center"
                  spacing={denseRing ? 10 : 14}
                  frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
                >
                  <Spacer minLength={0} />
                  {rowStarts.map(startIdx => {
                    const rowItems = shownFlows.slice(startIdx, startIdx + cols)
                    const emptySlots = cols - rowItems.length
                    return (
                      <HStack
                        key={`lr-${startIdx}`}
                        alignment="top"
                        spacing={gap}
                        frame={{ maxWidth: 'infinity' }}
                      >
                        {rowItems.map(item => (
                          <LargeRingCell
                            key={item.title}
                            item={item}
                            cellWidth={cellW}
                            ringSize={ringSize}
                            chromeStyle={props.chromeStyle}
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
            /* 直线条模式：始终全宽单列（最多 6 项），文字绝对完整展示不截断 */
            <VStack
              alignment="leading"
              spacing={
                shownFlows.length >= 6
                  ? hasVoiceSms
                    ? 7.5
                    : 9
                  : shownFlows.length >= 5
                    ? hasVoiceSms
                      ? 9.5
                      : 11
                    : 14
              }
              frame={{ maxWidth: 'infinity' }}
            >
              {shownFlows.map(item => (
                <LargeFullBarRow
                  key={item.title}
                  item={item}
                  width={innerWidth}
                  chromeStyle={props.chromeStyle}
                  compact={shownFlows.length >= 5}
                />
              ))}
            </VStack>
          )
        ) : null}

        {/* 底部通话与短信汇总条（锚定底部空间，与顶部余额形成均衡布局） */}
        {hasVoiceSms ? (
          <>
            <Spacer minLength={denseLayout ? 6 : 10} />
            <VoiceSmsTileRow
              voice={voice}
              sms={sms}
              chromeStyle={props.chromeStyle}
              language={props.language}
              includeTotal
            />
          </>
        ) : (
          <Spacer minLength={2} />
        )}
      </VStack>
    </ZStack>
  )
}
