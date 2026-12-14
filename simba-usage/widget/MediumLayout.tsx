import { Button, HStack, Image, Spacer, Text, VStack, ZStack } from 'scripting'
import type { Color } from 'scripting'
import type { AllowanceItem } from '../api'
import { RefreshSimbaUsageIntent } from '../app_intents'
import { getStrings } from '../i18n'
import type {
  AppLanguage,
  ProgressStyle,
  VisibleUsage,
  WidgetChromeStyle
} from '../settings'
import { SimbaBadge } from '../components/SimbaBadge'
import { CornerMetaStrip, SimbaAmbientWash } from './CornerStats'
import { widgetTheme as C } from './transparent'
import { WidgetProgress } from './WidgetProgress'
import { WidgetRing } from './WidgetRing'

function MediumWatermark() {
  if (C.isTransparent) return null
  return (
    <HStack
      frame={{
        maxWidth: 'infinity',
        maxHeight: 'infinity',
        alignment: 'bottomTrailing'
      }}
      padding={{ trailing: -14, bottom: -16 }}
    >
      <Image
        systemName="dot.radiowaves.left.and.right"
        font={104}
        fontWeight="ultraLight"
        foregroundStyle={C.watermark}
      />
    </HStack>
  )
}

function MediumHeader(props: {
  data: VisibleUsage
  chromeStyle: WidgetChromeStyle
  isErrorStale?: boolean
}) {
  return (
    <HStack alignment="center" spacing={6} frame={{ maxWidth: 'infinity' }}>
      <HStack alignment="center" spacing={6}>
        <SimbaBadge size="widget" chromeStyle={props.chromeStyle} />
        <HStack alignment="center" spacing={3}>
          {props.isErrorStale ? (
            <Image
              systemName="exclamationmark.triangle.fill"
              font={9}
              foregroundStyle={C.warn}
            />
          ) : null}
          <Text
            font={9.5}
            fontWeight="medium"
            foregroundStyle={C.tertiary}
            monospacedDigit
            lineLimit={1}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {props.data.updatedAt}
          </Text>
        </HStack>
      </HStack>

      <Spacer minLength={4} />

      {/* Corner Cluster: Balance · Voice · SMS + Interactive Refresh */}
      <HStack alignment="center" spacing={5}>
        <CornerMetaStrip
          balance={props.data.balance}
          voiceItem={props.data.voiceItem}
          smsItem={props.data.smsItem}
          chromeStyle={props.chromeStyle}
          compact
        />
        <Button intent={RefreshSimbaUsageIntent(undefined)} buttonStyle="plain">
          <Image
            systemName="arrow.triangle.2.circlepath"
            font={11}
            fontWeight="semibold"
            foregroundStyle={props.chromeStyle === 'clear' ? C.secondary : C.accent}
          />
        </Button>
      </HStack>
    </HStack>
  )
}

function HeroDataCard(props: {
  item: AllowanceItem
  cardWidth: number
  chromeStyle: WidgetChromeStyle
  language: AppLanguage
}) {
  const t = getStrings(props.language)
  const clearMode = props.chromeStyle === 'clear'
  const barWidth = Math.max(76, props.cardWidth - 20)

  return (
    <VStack
      alignment="leading"
      spacing={0}
      padding={{ horizontal: 10, vertical: 9 }}
      frame={{ width: props.cardWidth, maxHeight: 'infinity', alignment: 'leading' }}
      background={clearMode ? 'clear' : C.surface}
      clipShape={{ type: 'rect', cornerRadius: 14, style: 'continuous' }}
    >
      <HStack alignment="center" spacing={4} frame={{ width: barWidth }}>
        {!clearMode ? (
          <Image
            systemName="circle.fill"
            font={5.5}
            foregroundStyle={props.item.colorHex as Color}
          />
        ) : null}
        <Text
          font={11}
          fontWeight="bold"
          foregroundStyle={C.secondary}
          lineLimit={1}
          minScaleFactor={0.75}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {props.item.shortName}
        </Text>
        <Spacer minLength={2} />
        {props.item.hasRollover ? (
          <Text
            font={8.5}
            fontWeight="bold"
            foregroundStyle={clearMode ? C.secondary : (props.item.colorHex as Color)}
            lineLimit={1}
          >
            {t.rolloverBadge}
          </Text>
        ) : null}
      </HStack>

      <Spacer minLength={4} />

      <HStack alignment="lastTextBaseline" spacing={2.5}>
        <Text
          font={25}
          fontWeight="bold"
          fontDesign="rounded"
          foregroundStyle={C.primary}
          monospacedDigit
          lineLimit={1}
          minScaleFactor={0.58}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {props.item.compactNumber}
        </Text>
        <Text
          font={11}
          fontWeight="semibold"
          foregroundStyle={C.secondary}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {props.item.unit}
        </Text>
      </HStack>

      <VStack padding={{ top: 5 }}>
        <WidgetProgress
          remainingPercent={props.item.percent}
          width={barWidth}
          height={6}
          chromeStyle={props.chromeStyle}
          accentHex={props.item.colorHex}
        />
      </VStack>

      <Spacer minLength={4} />

      <Text
        font={9}
        fontWeight="medium"
        foregroundStyle={C.tertiary}
        monospacedDigit
        lineLimit={1}
        minScaleFactor={0.75}
        {...(C.textShadow ? { shadow: C.textShadow } : {})}
      >
        {[
          props.item.entitledText ? `${props.item.entitledText}/mo` : '',
          props.item.endDateLabel ? `${t.resetsPrefix} ${props.item.endDateLabel}` : ''
        ]
          .filter(Boolean)
          .join(' · ')}
      </Text>
    </VStack>
  )
}

function SecondaryDataTile(props: {
  item: AllowanceItem
  tileWidth: number
  chromeStyle: WidgetChromeStyle
  compact?: boolean
}) {
  const clearMode = props.chromeStyle === 'clear'
  const padH = 10
  const padV = props.compact ? 5.5 : 7.5
  const barWidth = Math.max(84, props.tileWidth - padH * 2)

  return (
    <VStack
      alignment="leading"
      spacing={props.compact ? 3.5 : 5}
      padding={{ horizontal: padH, vertical: padV }}
      frame={{ width: props.tileWidth, alignment: 'leading' }}
      background={clearMode ? 'clear' : C.surface}
      clipShape={{ type: 'rect', cornerRadius: 12, style: 'continuous' }}
    >
      <HStack alignment="firstTextBaseline" spacing={4} frame={{ width: barWidth }}>
        <HStack alignment="center" spacing={4}>
          {!clearMode ? (
            <Image
              systemName="circle.fill"
              font={5}
              foregroundStyle={props.item.colorHex as Color}
            />
          ) : null}
          <Text
            font={props.compact ? 11 : 11.5}
            fontWeight="semibold"
            foregroundStyle={C.primary}
            lineLimit={1}
            minScaleFactor={0.72}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {props.item.shortName}
          </Text>
          {props.item.detailTag && !props.compact ? (
            <Text
              font={9}
              fontWeight="medium"
              foregroundStyle={C.tertiary}
              lineLimit={1}
              minScaleFactor={0.75}
            >
              {props.item.detailTag}
            </Text>
          ) : null}
        </HStack>
        <Spacer minLength={4} />
        <HStack alignment="lastTextBaseline" spacing={2} layoutPriority={1}>
          <Text
            font={props.compact ? 12 : 13.5}
            fontWeight="bold"
            fontDesign="rounded"
            foregroundStyle={C.primary}
            monospacedDigit
            lineLimit={1}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {props.item.compactNumber}
          </Text>
          <Text
            font={9.5}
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
        height={props.compact ? 4.5 : 5.5}
        chromeStyle={props.chromeStyle}
        accentHex={props.item.colorHex}
      />
    </VStack>
  )
}

function MediumRingTile(props: {
  item: AllowanceItem
  cellWidth: number
  chromeStyle: WidgetChromeStyle
}) {
  const clearMode = props.chromeStyle === 'clear'
  return (
    <VStack
      alignment="center"
      spacing={4}
      padding={{ horizontal: 6, vertical: 7 }}
      frame={{ width: props.cellWidth, maxHeight: 'infinity' }}
      background={clearMode ? 'clear' : C.surface}
      clipShape={{ type: 'rect', cornerRadius: 14, style: 'continuous' }}
    >
      <WidgetRing
        remainingPercent={props.item.percent}
        size={56}
        lineWidth={5.5}
        chromeStyle={props.chromeStyle}
        accentHex={props.item.colorHex}
        centerValue={props.item.compactNumber}
        centerUnit={props.item.unit}
        centerFont={11.5}
      />
      <Text
        font={11}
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
          font={9}
          fontWeight="medium"
          foregroundStyle={C.tertiary}
          monospacedDigit
          lineLimit={1}
          minScaleFactor={0.75}
        >
          {props.item.entitledText}/mo
        </Text>
      ) : null}
    </VStack>
  )
}

function MediumCompactRingCell(props: {
  item: AllowanceItem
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
        accentHex={props.item.colorHex}
        centerValue={props.item.compactNumber}
        centerFont={9}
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
          {props.item.shortName}
        </Text>
        <Text
          font={9.5}
          fontWeight="medium"
          foregroundStyle={C.secondary}
          monospacedDigit
          lineLimit={1}
        >
          {props.item.compactNumber} {props.item.unit}
        </Text>
      </VStack>
    </HStack>
  )
}

export function MediumLayout(props: {
  data: VisibleUsage
  width: number
  chromeStyle: WidgetChromeStyle
  progressStyle: ProgressStyle
  language: AppLanguage
  isErrorStale?: boolean
}) {
  const t = getStrings(props.language)
  const { balance, dataItems } = props.data
  const padH = 13
  const innerWidth = Math.max(248, props.width - padH * 2)
  const shownData = dataItems.slice(0, 6)

  return (
    <ZStack
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={C.bg}
    >
      <SimbaAmbientWash chromeStyle={props.chromeStyle} />
      <MediumWatermark />

      <VStack
        alignment="leading"
        spacing={0}
        padding={{ horizontal: padH, vertical: 11 }}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      >
        <MediumHeader
          data={props.data}
          chromeStyle={props.chromeStyle}
          isErrorStale={props.isErrorStale}
        />

        <Spacer minLength={8} />

        {shownData.length === 0 ? (
          /* Fallback when all data items are hidden */
          <VStack alignment="leading" spacing={4} frame={{ maxWidth: 'infinity' }}>
            {balance ? (
              <VStack alignment="leading" spacing={4}>
                <Text font={13} fontWeight="bold" foregroundStyle={C.secondary}>
                  {t.balanceTitle}
                </Text>
                <HStack alignment="lastTextBaseline" spacing={3}>
                  <Text font={18} fontWeight="semibold" foregroundStyle={C.secondary}>
                    S$
                  </Text>
                  <Text
                    font={36}
                    fontWeight="bold"
                    fontDesign="rounded"
                    foregroundStyle={C.primary}
                    monospacedDigit
                    lineLimit={1}
                  >
                    {balance.amount}
                  </Text>
                </HStack>
              </VStack>
            ) : null}
          </VStack>
        ) : props.progressStyle === 'ring' ? (
          /* Ring Mode: 1~3 Bento Ring Cards or 4~6 Compact 3x2 Grid */
          shownData.length <= 3 ? (
            (() => {
              const cols = shownData.length
              const gap = 8
              const cellW = Math.floor((innerWidth - gap * (cols - 1)) / cols)
              return (
                <HStack
                  alignment="center"
                  spacing={gap}
                  frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
                >
                  {shownData.map(item => (
                    <MediumRingTile
                      key={item.name}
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
                    const rowItems = shownData.slice(startIdx, startIdx + 3)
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
                            key={item.name}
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
        ) : shownData.length === 1 ? (
          /* Bar Mode: Single Data Hero Full-Width */
          <HeroDataCard
            item={shownData[0]}
            cardWidth={innerWidth}
            chromeStyle={props.chromeStyle}
            language={props.language}
          />
        ) : shownData.length <= 4 ? (
          /* Bar Mode: Signature Asymmetric Bento (Left Hero Main Data + Right Secondary Roaming Stack) */
          (() => {
            const gap = 8
            const leftW = Math.floor((innerWidth - gap) * 0.44)
            const rightW = innerWidth - gap - leftW
            const hero = shownData[0]
            const secondary = shownData.slice(1)
            const isCompactStack = secondary.length >= 3
            return (
              <HStack
                alignment="center"
                spacing={gap}
                frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
              >
                <HeroDataCard
                  item={hero}
                  cardWidth={leftW}
                  chromeStyle={props.chromeStyle}
                  language={props.language}
                />
                <VStack
                  alignment="leading"
                  spacing={isCompactStack ? 5 : 7}
                  frame={{ width: rightW, maxHeight: 'infinity' }}
                >
                  {secondary.map(item => (
                    <SecondaryDataTile
                      key={item.name}
                      item={item}
                      tileWidth={rightW}
                      chromeStyle={props.chromeStyle}
                      compact={isCompactStack}
                    />
                  ))}
                </VStack>
              </HStack>
            )
          })()
        ) : (
          /* Bar Mode: 5~6 items -> Clean 2-col × 3-row Bento Grid */
          (() => {
            const gap = 8
            const colW = Math.floor((innerWidth - gap) / 2)
            return (
              <VStack spacing={6} frame={{ maxWidth: 'infinity' }}>
                {[0, 2, 4].map(startIdx => {
                  const pair = shownData.slice(startIdx, startIdx + 2)
                  if (pair.length === 0) return null
                  return (
                    <HStack
                      key={`mb-${startIdx}`}
                      alignment="top"
                      spacing={gap}
                      frame={{ maxWidth: 'infinity' }}
                    >
                      {pair.map(item => (
                        <SecondaryDataTile
                          key={item.name}
                          item={item}
                          tileWidth={colW}
                          chromeStyle={props.chromeStyle}
                          compact
                        />
                      ))}
                      {pair.length === 1 ? <VStack frame={{ width: colW }} /> : null}
                    </HStack>
                  )
                })}
              </VStack>
            )
          })()
        )}
      </VStack>
    </ZStack>
  )
}
