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
import { VoiceSmsCompactStrip, VoiceSmsTileRow } from './VoiceSmsStrip'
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
      padding={{ trailing: -12, bottom: -14 }}
    >
      <Image
        systemName="antenna.radiowaves.left.and.right"
        font={108}
        fontWeight="ultraLight"
        foregroundStyle={C.watermark}
      />
    </HStack>
  )
}

function MediumHeader(props: {
  updatedAt: string
  chromeStyle: WidgetChromeStyle
  language: AppLanguage
  inlineBalance?: CardItem | null
  inlineVoice?: CardItem | null
  inlineSms?: CardItem | null
  isStale?: boolean
}) {
  const t = getStrings(props.language)
  const hasHeaderChips = props.inlineVoice != null || props.inlineSms != null
  const tightHeader = hasHeaderChips && props.inlineBalance != null
  return (
    <HStack alignment="center" frame={{ maxWidth: 'infinity' }}>
      <HStack alignment="center" spacing={tightHeader ? 6 : 8}>
        <CUniqBadge
          size={tightHeader ? 'widget-small' : 'widget'}
          chromeStyle={props.chromeStyle}
        />
        {props.inlineBalance ? (
          <HStack alignment="lastTextBaseline" spacing={1}>
            <Text
              font={tightHeader ? 9.5 : 10}
              fontWeight="semibold"
              foregroundStyle={C.secondary}
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              S$
            </Text>
            <Text
              font={tightHeader ? 13.5 : 14.5}
              fontWeight="bold"
              fontDesign="rounded"
              foregroundStyle={C.primary}
              monospacedDigit
              lineLimit={1}
              minScaleFactor={0.75}
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              {props.inlineBalance.number}
            </Text>
          </HStack>
        ) : null}
        {hasHeaderChips ? (
          <VoiceSmsCompactStrip
            voice={props.inlineVoice}
            sms={props.inlineSms}
            chromeStyle={props.chromeStyle}
            language={props.language}
            variant="pill"
            compact
          />
        ) : null}
      </HStack>
      <Spacer minLength={4} />
      <HStack alignment="center" spacing={4.5}>
        {props.isStale ? (
          <Image
            systemName="exclamationmark.triangle.fill"
            font={10}
            foregroundStyle={C.warn}
          />
        ) : null}
        <Text
          font={10}
          fontWeight="medium"
          foregroundStyle={C.secondary}
          monospacedDigit
          lineLimit={1}
          layoutPriority={1}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {hasHeaderChips ? props.updatedAt : `${props.updatedAt} ${t.refreshedAtSuffix}`}
        </Text>
        <Button intent={RefreshCUniqUsageIntent(undefined)} buttonStyle="plain">
          <Image
            systemName="arrow.triangle.2.circlepath"
            font={11.5}
            fontWeight="semibold"
            foregroundStyle={props.chromeStyle === 'clear' ? C.secondary : C.accent}
          />
        </Button>
      </HStack>
    </HStack>
  )
}

function MediumBarRow(props: {
  item: CardItem
  width: number
  chromeStyle: WidgetChromeStyle
  compact?: boolean
  hidePercent?: boolean
  showTotal?: boolean
}) {
  const pct = Math.round(Math.max(0, Math.min(100, props.item.percent)))
  return (
    <VStack
      alignment="leading"
      spacing={props.compact ? 2.5 : 4}
      frame={{ width: props.width }}
    >
      <HStack alignment="firstTextBaseline" spacing={4} frame={{ width: props.width }}>
        <Text
          font={props.compact ? 11 : 12.5}
          fontWeight="semibold"
          foregroundStyle={C.primary}
          lineLimit={1}
          minScaleFactor={0.68}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {props.item.title}
        </Text>
        <Spacer minLength={4} />
        <Text
          font={props.compact ? 10.5 : 11.5}
          fontWeight="semibold"
          foregroundStyle={C.primary}
          monospacedDigit
          lineLimit={1}
          layoutPriority={1}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {props.showTotal && props.item.total
            ? `${props.item.number}/${props.item.total} ${props.item.unit}`
            : `${props.item.number} ${props.item.unit}`}
        </Text>
        {!props.hidePercent ? (
          <Text
            font={9.5}
            fontWeight="medium"
            foregroundStyle={C.secondary}
            monospacedDigit
            lineLimit={1}
            layoutPriority={1}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {pct}%
          </Text>
        ) : null}
      </HStack>
      <WidgetProgress
        remainingPercent={props.item.percent}
        width={props.width}
        height={props.compact ? 4.5 : 6}
        chromeStyle={props.chromeStyle}
      />
    </VStack>
  )
}

/** 环形多列紧凑卡片（用于 Medium 4~6 项，3 列 × 2 行） */
function MediumCompactRingCell(props: {
  item: CardItem
  cellWidth: number
  chromeStyle: WidgetChromeStyle
}) {
  return (
    <HStack
      alignment="center"
      spacing={6}
      frame={{ width: props.cellWidth, alignment: 'leading' }}
    >
      <WidgetRing
        remainingPercent={props.item.percent}
        size={38}
        lineWidth={4.5}
        chromeStyle={props.chromeStyle}
        centerFont={10}
      />
      <VStack alignment="leading" spacing={1.5} frame={{ maxWidth: 'infinity' }}>
        <Text
          font={10.5}
          fontWeight="semibold"
          foregroundStyle={C.primary}
          lineLimit={1}
          minScaleFactor={0.68}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {props.item.title}
        </Text>
        <Text
          font={10}
          fontWeight="medium"
          foregroundStyle={C.secondary}
          monospacedDigit
          lineLimit={1}
          minScaleFactor={0.75}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {props.item.number} {props.item.unit}
        </Text>
      </VStack>
    </HStack>
  )
}

/** 环形舒展卡片（用于 Medium 1~3 项，单行） */
function MediumLargeRingCell(props: {
  item: CardItem
  cellWidth: number
  chromeStyle: WidgetChromeStyle
}) {
  return (
    <VStack alignment="center" spacing={4} frame={{ width: props.cellWidth }}>
      <WidgetRing
        remainingPercent={props.item.percent}
        size={58}
        lineWidth={6}
        chromeStyle={props.chromeStyle}
        centerFont={14}
      />
      <Text
        font={11.5}
        fontWeight="semibold"
        foregroundStyle={C.primary}
        lineLimit={1}
        minScaleFactor={0.72}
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
        {props.item.number} {props.item.unit}
      </Text>
    </VStack>
  )
}

export function MediumLayout(props: {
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
  const horizontalPadding = 14
  const innerWidth = Math.max(240, props.width - horizontalPadding * 2)
  const shownFlows = flows.slice(0, 6)

  // 当流量 > 3 个或处于环形模式（且有流量）时，把话费余额集成进顶部 Header，为 5~6 个流量腾出完整主区域
  const putBalanceInHeader =
    balance != null &&
    shownFlows.length > 0 &&
    (props.progressStyle === 'ring' || shownFlows.length > 3)

  // 环形模式、4~6 项流量网格、无余额流量列表：把通话/短信胶囊放进顶栏空白处
  // 分支 D（左余额+右 1~3 流量）与分支 A（仅余额）则在主内容区左/右栏内呈现，空间更充裕
  const putVoiceSmsInHeader =
    hasVoiceSms &&
    shownFlows.length > 0 &&
    (props.progressStyle === 'ring' || shownFlows.length > 3 || balance == null)

  return (
    <ZStack
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={C.bg}
    >
      <Watermark />
      <VStack
        alignment="leading"
        spacing={0}
        padding={{ horizontal: horizontalPadding, vertical: 11 }}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      >
        <MediumHeader
          updatedAt={updatedAt}
          chromeStyle={props.chromeStyle}
          language={props.language}
          inlineBalance={putBalanceInHeader ? balance : null}
          inlineVoice={putVoiceSmsInHeader ? voice : null}
          inlineSms={putVoiceSmsInHeader ? sms : null}
          isStale={props.isStale}
        />

        <Spacer minLength={6} />

        {/* 分支 A：仅话费余额（有通话/短信时右侧顺势排布，避免大片留白） */}
        {balance && shownFlows.length === 0 ? (
          hasVoiceSms ? (
            (() => {
              const leftWidth = Math.floor(innerWidth * 0.46)
              const gap = 12
              const positive = Number(balance.number) > 0
              return (
                <HStack alignment="center" spacing={gap} frame={{ maxWidth: 'infinity' }}>
                  <VStack alignment="leading" spacing={4} frame={{ width: leftWidth }}>
                    <HStack alignment="center" spacing={5}>
                      <Text
                        font={13}
                        fontWeight="bold"
                        foregroundStyle={C.primary}
                        {...(C.textShadow ? { shadow: C.textShadow } : {})}
                      >
                        {t.balanceTitle}
                      </Text>
                      <Image
                        systemName="circle.fill"
                        font={5.5}
                        foregroundStyle={positive ? C.ok : C.warn}
                      />
                    </HStack>
                    <HStack alignment="lastTextBaseline" spacing={2}>
                      <Text font={17} fontWeight="semibold" foregroundStyle={C.secondary}>
                        S$
                      </Text>
                      <Text
                        font={32}
                        fontWeight="bold"
                        fontDesign="rounded"
                        foregroundStyle={C.primary}
                        monospacedDigit
                        lineLimit={1}
                        minScaleFactor={0.6}
                        {...(C.textShadow ? { shadow: C.textShadow } : {})}
                      >
                        {balance.number}
                      </Text>
                    </HStack>
                  </VStack>
                  <VStack frame={{ width: 1, height: 76 }} background={C.divider} />
                  <VoiceSmsTileRow
                    voice={voice}
                    sms={sms}
                    chromeStyle={props.chromeStyle}
                    language={props.language}
                    stacked
                    includeTotal
                  />
                </HStack>
              )
            })()
          ) : (
            <VStack alignment="leading" spacing={4} frame={{ maxWidth: 'infinity' }}>
              <HStack alignment="center" spacing={6}>
                <Text
                  font={14}
                  fontWeight="bold"
                  foregroundStyle={C.primary}
                  {...(C.textShadow ? { shadow: C.textShadow } : {})}
                >
                  {t.balanceTitle}
                </Text>
                <Image
                  systemName="circle.fill"
                  font={6}
                  foregroundStyle={Number(balance.number) > 0 ? C.ok : C.warn}
                />
                <Text font={11.5} foregroundStyle={C.secondary}>
                  {Number(balance.number) > 0 ? t.statusAccountActive : t.statusLow}
                </Text>
              </HStack>
              <HStack alignment="lastTextBaseline" spacing={3}>
                <Text font={20} fontWeight="semibold" foregroundStyle={C.secondary}>
                  S$
                </Text>
                <Text
                  font={38}
                  fontWeight="bold"
                  fontDesign="rounded"
                  foregroundStyle={C.primary}
                  monospacedDigit
                  lineLimit={1}
                  minScaleFactor={0.6}
                  {...(C.textShadow ? { shadow: C.textShadow } : {})}
                >
                  {balance.number}
                </Text>
              </HStack>
            </VStack>
          )
        ) : !balance && shownFlows.length === 0 ? (
          <VoiceSmsTileRow
            voice={voice}
            sms={sms}
            chromeStyle={props.chromeStyle}
            language={props.language}
            includeTotal
          />
        ) : props.progressStyle === 'ring' ? (
          /* 分支 B：环形进度模式（1~3 项单行大环，4~6 项 3 列 × 2 行紧凑环，完整容纳 5~6 地区） */
          shownFlows.length <= 3 ? (
            (() => {
              const cols = shownFlows.length
              const gap = 10
              const cellW = Math.floor((innerWidth - gap * (cols - 1)) / cols)
              return (
                <HStack alignment="center" spacing={gap} frame={{ maxWidth: 'infinity' }}>
                  {shownFlows.map(item => (
                    <MediumLargeRingCell
                      key={item.title}
                      item={item}
                      cellWidth={cellW}
                      chromeStyle={props.chromeStyle}
                    />
                  ))}
                </HStack>
              )
            })()
          ) : (
            (() => {
              const gap = 8
              const cellW = Math.floor((innerWidth - gap * 2) / 3)
              return (
                <VStack spacing={8} frame={{ maxWidth: 'infinity' }}>
                  {[0, 3].map(startIdx => {
                    const rowItems = shownFlows.slice(startIdx, startIdx + 3)
                    if (rowItems.length === 0) return null
                    const emptySlots = 3 - rowItems.length
                    return (
                      <HStack
                        key={`mr-${startIdx}`}
                        alignment="center"
                        spacing={gap}
                        frame={{ maxWidth: 'infinity' }}
                      >
                        {rowItems.map(item => (
                          <MediumCompactRingCell
                            key={item.title}
                            item={item}
                            cellWidth={cellW}
                            chromeStyle={props.chromeStyle}
                          />
                        ))}
                        {Array.from({ length: emptySlots }).map((_, idx) => (
                          <VStack key={`empty-${idx}`} frame={{ width: cellW }} />
                        ))}
                      </HStack>
                    )
                  })}
                </VStack>
              )
            })()
          )
        ) : shownFlows.length > 3 ? (
          /* 分支 C：直线条模式且 4~6 项流量 -> 2 列 × 3 行网格（完整展示 5~6 个流量 + 顶部余额） */
          (() => {
            const gap = 14
            const colW = Math.floor((innerWidth - gap) / 2)
            return (
              <VStack spacing={8} frame={{ maxWidth: 'infinity' }}>
                {[0, 2, 4].map(startIdx => {
                  const pair = shownFlows.slice(startIdx, startIdx + 2)
                  if (pair.length === 0) return null
                  return (
                    <HStack
                      key={`mb-${startIdx}`}
                      alignment="top"
                      spacing={gap}
                      frame={{ maxWidth: 'infinity' }}
                    >
                      {pair.map(item => (
                        <MediumBarRow
                          key={item.title}
                          item={item}
                          width={colW}
                          chromeStyle={props.chromeStyle}
                          compact
                          hidePercent
                        />
                      ))}
                      {pair.length === 1 ? <VStack frame={{ width: colW }} /> : null}
                    </HStack>
                  )
                })}
              </VStack>
            )
          })()
        ) : balance ? (
          /* 分支 D：直线条模式 + 余额 + 1~3 项流量 -> 左右双栏分屏（左栏余额下方自然排布通话/短信） */
          (() => {
            const leftWidth = Math.floor(innerWidth * (hasVoiceSms ? 0.37 : 0.35))
            const gap = 12
            const rightWidth = Math.max(120, innerWidth - leftWidth - gap * 2 - 1)
            const positive = Number(balance.number) > 0
            return (
              <HStack alignment="center" spacing={gap} frame={{ maxWidth: 'infinity' }}>
                <VStack alignment="leading" spacing={hasVoiceSms ? 3.5 : 4} frame={{ width: leftWidth }}>
                  <HStack alignment="center" spacing={4}>
                    <Text
                      font={11.5}
                      fontWeight="semibold"
                      foregroundStyle={C.secondary}
                      lineLimit={1}
                      {...(C.textShadow ? { shadow: C.textShadow } : {})}
                    >
                      {t.balanceTitle}
                    </Text>
                    {hasVoiceSms ? (
                      <Image
                        systemName="circle.fill"
                        font={5.5}
                        foregroundStyle={positive ? C.ok : C.warn}
                      />
                    ) : null}
                  </HStack>
                  <HStack alignment="lastTextBaseline" spacing={2}>
                    <Text
                      font={13}
                      fontWeight="semibold"
                      foregroundStyle={C.secondary}
                      {...(C.textShadow ? { shadow: C.textShadow } : {})}
                    >
                      S$
                    </Text>
                    <Text
                      font={hasVoiceSms ? 25 : 26}
                      fontWeight="bold"
                      fontDesign="rounded"
                      foregroundStyle={C.primary}
                      monospacedDigit
                      lineLimit={1}
                      minScaleFactor={0.6}
                      {...(C.textShadow ? { shadow: C.textShadow } : {})}
                    >
                      {balance.number}
                    </Text>
                  </HStack>
                  {hasVoiceSms ? (
                    <VStack alignment="leading" padding={{ top: 2 }}>
                      <VoiceSmsCompactStrip
                        voice={voice}
                        sms={sms}
                        chromeStyle={props.chromeStyle}
                        language={props.language}
                        variant="pill"
                        compact
                      />
                    </VStack>
                  ) : (
                    <HStack spacing={4} alignment="center" padding={{ top: 1 }}>
                      <Image
                        systemName="circle.fill"
                        font={5.5}
                        foregroundStyle={positive ? C.ok : C.warn}
                      />
                      <Text
                        font={10}
                        fontWeight="medium"
                        foregroundStyle={C.secondary}
                        lineLimit={1}
                        {...(C.textShadow ? { shadow: C.textShadow } : {})}
                      >
                        {positive ? t.statusAccountActive : t.statusLow}
                      </Text>
                    </HStack>
                  )}
                </VStack>

                <VStack frame={{ width: 1, height: 84 }} background={C.divider} />

                <VStack
                  alignment="leading"
                  spacing={shownFlows.length >= 3 ? 7 : 11}
                  frame={{ width: rightWidth }}
                >
                  {shownFlows.map(item => (
                    <MediumBarRow
                      key={item.title}
                      item={item}
                      width={rightWidth}
                      chromeStyle={props.chromeStyle}
                      compact={shownFlows.length >= 3}
                    />
                  ))}
                </VStack>
              </HStack>
            )
          })()
        ) : (
          /* 分支 E：直线条模式 + 无余额 + 1~3 项流量 -> 全宽列表 */
          <VStack
            alignment="leading"
            spacing={shownFlows.length >= 3 ? 8 : 12}
            frame={{ maxWidth: 'infinity' }}
          >
            {shownFlows.map(item => (
              <MediumBarRow
                key={item.title}
                item={item}
                width={innerWidth}
                chromeStyle={props.chromeStyle}
                compact={shownFlows.length >= 3}
                showTotal={shownFlows.length <= 2}
              />
            ))}
          </VStack>
        )}

        <Spacer minLength={2} />
      </VStack>
    </ZStack>
  )
}
