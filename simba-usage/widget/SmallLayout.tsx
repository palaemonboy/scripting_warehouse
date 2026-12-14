import { HStack, Image, Spacer, Text, VStack, ZStack } from 'scripting'
import type { Color } from 'scripting'
import type { AllowanceItem } from '../api'
import { getStrings } from '../i18n'
import type {
  AppLanguage,
  ProgressStyle,
  VisibleUsage,
  WidgetChromeStyle
} from '../settings'
import { SimbaBadge } from '../components/SimbaBadge'
import { SimbaAmbientWash } from './CornerStats'
import { widgetTheme as C } from './transparent'
import { WidgetProgress } from './WidgetProgress'
import { WidgetRing } from './WidgetRing'

function SmallWatermark() {
  if (C.isTransparent) return null
  return (
    <HStack
      frame={{
        maxWidth: 'infinity',
        maxHeight: 'infinity',
        alignment: 'bottomTrailing'
      }}
      padding={{ trailing: -12, bottom: -12 }}
    >
      <Image
        systemName="dot.radiowaves.left.and.right"
        font={72}
        fontWeight="ultraLight"
        foregroundStyle={C.watermark}
      />
    </HStack>
  )
}

function TopCornerRow(props: {
  balance: VisibleUsage['balance']
  updatedAt: string
  chromeStyle: WidgetChromeStyle
}) {
  const balText = props.balance
    ? props.balance.rawCents % 100 === 0
      ? String(Math.round(props.balance.rawCents / 100))
      : props.balance.amount
    : null

  return (
    <HStack alignment="center" frame={{ maxWidth: 'infinity' }}>
      <SimbaBadge size="widget-small" chromeStyle={props.chromeStyle} />
      <Spacer minLength={4} />
      {balText ? (
        <HStack alignment="lastTextBaseline" spacing={1}>
          <Text
            font={8.5}
            fontWeight="semibold"
            foregroundStyle={C.secondary}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            S$
          </Text>
          <Text
            font={12.5}
            fontWeight="bold"
            fontDesign="rounded"
            foregroundStyle={C.primary}
            monospacedDigit
            lineLimit={1}
            minScaleFactor={0.75}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {balText}
          </Text>
        </HStack>
      ) : (
        <Text
          font={9.5}
          fontWeight="medium"
          foregroundStyle={C.secondary}
          monospacedDigit
          lineLimit={1}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {props.updatedAt}
        </Text>
      )}
    </HStack>
  )
}

function SmallFooterCorner(props: {
  voiceItem: AllowanceItem | null
  smsItem: AllowanceItem | null
  updatedAt: string
  chromeStyle: WidgetChromeStyle
  isErrorStale?: boolean
}) {
  const clearMode = props.chromeStyle === 'clear'
  return (
    <HStack alignment="center" spacing={4} frame={{ maxWidth: 'infinity' }}>
      {props.voiceItem ? (
        <HStack alignment="center" spacing={2}>
          <Image
            systemName="phone.fill"
            font={7.5}
            foregroundStyle={clearMode ? C.secondary : C.ok}
          />
          <Text
            font={8.5}
            fontWeight="semibold"
            foregroundStyle={C.secondary}
            monospacedDigit
            lineLimit={1}
            minScaleFactor={0.75}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {props.voiceItem.compactNumber}
          </Text>
        </HStack>
      ) : null}

      {props.smsItem ? (
        <HStack alignment="center" spacing={2}>
          <Image
            systemName="message.fill"
            font={7.5}
            foregroundStyle={clearMode ? C.secondary : '#8B5CF6'}
          />
          <Text
            font={8.5}
            fontWeight="semibold"
            foregroundStyle={C.secondary}
            monospacedDigit
            lineLimit={1}
            minScaleFactor={0.75}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {props.smsItem.compactNumber}
          </Text>
        </HStack>
      ) : null}

      <Spacer minLength={3} />

      {props.isErrorStale ? (
        <Image
          systemName="exclamationmark.triangle.fill"
          font={8}
          foregroundStyle={C.warn}
        />
      ) : null}

      <Text
        font={8.5}
        fontWeight="medium"
        foregroundStyle={C.tertiary}
        monospacedDigit
        lineLimit={1}
        layoutPriority={1}
        {...(C.textShadow ? { shadow: C.textShadow } : {})}
      >
        {props.updatedAt}
      </Text>
    </HStack>
  )
}

function MiniDataTile(props: {
  item: AllowanceItem
  tileWidth: number
  chromeStyle: WidgetChromeStyle
}) {
  const clearMode = props.chromeStyle === 'clear'
  const barWidth = Math.max(36, props.tileWidth - 12)

  return (
    <VStack
      alignment="leading"
      spacing={2.5}
      padding={{ horizontal: 6, vertical: 5 }}
      frame={{ width: props.tileWidth, alignment: 'leading' }}
      background={clearMode ? 'clear' : C.surface}
      clipShape={{ type: 'rect', cornerRadius: 9, style: 'continuous' }}
    >
      <HStack alignment="center" spacing={3}>
        {!clearMode ? (
          <Image
            systemName="circle.fill"
            font={4.5}
            foregroundStyle={props.item.colorHex as Color}
          />
        ) : null}
        <Text
          font={9}
          fontWeight="semibold"
          foregroundStyle={C.secondary}
          lineLimit={1}
          minScaleFactor={0.7}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {props.item.shortName}
        </Text>
      </HStack>
      <HStack alignment="lastTextBaseline" spacing={1.5}>
        <Text
          font={12.5}
          fontWeight="bold"
          fontDesign="rounded"
          foregroundStyle={C.primary}
          monospacedDigit
          lineLimit={1}
          minScaleFactor={0.68}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {props.item.compactNumber}
        </Text>
        <Text
          font={8.5}
          fontWeight="semibold"
          foregroundStyle={C.secondary}
          lineLimit={1}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {props.item.unit}
        </Text>
      </HStack>
      <WidgetProgress
        remainingPercent={props.item.percent}
        width={barWidth}
        height={3.5}
        chromeStyle={props.chromeStyle}
        accentHex={props.item.colorHex}
      />
    </VStack>
  )
}

function StackedBarRow(props: {
  item: AllowanceItem
  width: number
  chromeStyle: WidgetChromeStyle
}) {
  const clearMode = props.chromeStyle === 'clear'
  return (
    <VStack alignment="leading" spacing={3.5} frame={{ width: props.width }}>
      <HStack alignment="firstTextBaseline" spacing={4} frame={{ width: props.width }}>
        <HStack alignment="center" spacing={4}>
          {!clearMode ? (
            <Image
              systemName="circle.fill"
              font={5}
              foregroundStyle={props.item.colorHex as Color}
            />
          ) : null}
          <Text
            font={11}
            fontWeight="semibold"
            foregroundStyle={C.primary}
            lineLimit={1}
            minScaleFactor={0.7}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {props.item.shortName}
          </Text>
        </HStack>
        <Spacer minLength={4} />
        <Text
          font={11.5}
          fontWeight="bold"
          fontDesign="rounded"
          foregroundStyle={C.primary}
          monospacedDigit
          lineLimit={1}
          layoutPriority={1}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {props.item.compactNumber} {props.item.unit}
        </Text>
      </HStack>
      <WidgetProgress
        remainingPercent={props.item.percent}
        width={props.width}
        height={5.5}
        chromeStyle={props.chromeStyle}
        accentHex={props.item.colorHex}
      />
    </VStack>
  )
}

export function SmallLayout(props: {
  data: VisibleUsage
  width: number
  chromeStyle: WidgetChromeStyle
  progressStyle: ProgressStyle
  language: AppLanguage
  isErrorStale?: boolean
}) {
  const t = getStrings(props.language)
  const { balance, dataItems, voiceItem, smsItem, updatedAt } = props.data
  const pad = 11
  const innerWidth = Math.max(108, props.width - pad * 2)
  const clearMode = props.chromeStyle === 'clear'

  let content: any

  if (dataItems.length === 0) {
    // Fallback when all data items are hidden: highlight Wallet + Voice/SMS cleanly
    content = (
      <VStack alignment="leading" spacing={6} frame={{ maxWidth: 'infinity' }}>
        {balance ? (
          <VStack alignment="leading" spacing={2}>
            <Text font={11} fontWeight="semibold" foregroundStyle={C.secondary}>
              {t.balanceTitle}
            </Text>
            <HStack alignment="lastTextBaseline" spacing={2}>
              <Text font={14} fontWeight="semibold" foregroundStyle={C.secondary}>
                S$
              </Text>
              <Text
                font={28}
                fontWeight="bold"
                fontDesign="rounded"
                foregroundStyle={C.primary}
                monospacedDigit
                lineLimit={1}
                minScaleFactor={0.65}
              >
                {balance.amount}
              </Text>
            </HStack>
          </VStack>
        ) : null}
      </VStack>
    )
  } else if (props.progressStyle === 'ring') {
    const hero = dataItems[0]
    const extras = dataItems.slice(1, 3)

    if (extras.length === 0) {
      content = (
        <HStack alignment="center" spacing={9} frame={{ maxWidth: 'infinity' }}>
          <WidgetRing
            remainingPercent={hero.percent}
            size={60}
            lineWidth={6}
            chromeStyle={props.chromeStyle}
            accentHex={hero.colorHex}
            centerValue={hero.compactNumber}
            centerUnit={hero.unit}
            centerFont={12.5}
          />
          <VStack alignment="leading" spacing={3} frame={{ maxWidth: 'infinity' }}>
            <Text
              font={12}
              fontWeight="bold"
              foregroundStyle={C.primary}
              lineLimit={1}
              minScaleFactor={0.7}
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              {hero.shortName}
            </Text>
            {hero.entitledText ? (
              <Text
                font={9.5}
                fontWeight="medium"
                foregroundStyle={C.secondary}
                monospacedDigit
                lineLimit={1}
              >
                {hero.entitledText}/mo
              </Text>
            ) : null}
            {hero.endDateLabel ? (
              <Text font={9} foregroundStyle={C.tertiary} lineLimit={1}>
                {t.resetsPrefix} {hero.endDateLabel}
              </Text>
            ) : null}
          </VStack>
        </HStack>
      )
    } else if (extras.length === 1) {
      const cellW = Math.floor((innerWidth - 8) / 2)
      content = (
        <HStack alignment="center" spacing={8} frame={{ maxWidth: 'infinity' }}>
          {[hero, extras[0]].map(item => (
            <VStack key={item.name} alignment="center" spacing={4} frame={{ width: cellW }}>
              <WidgetRing
                remainingPercent={item.percent}
                size={52}
                lineWidth={5}
                chromeStyle={props.chromeStyle}
                accentHex={item.colorHex}
                centerValue={item.compactNumber}
                centerUnit={item.unit}
                centerFont={11}
              />
              <Text
                font={10}
                fontWeight="semibold"
                foregroundStyle={C.primary}
                lineLimit={1}
                minScaleFactor={0.7}
                {...(C.textShadow ? { shadow: C.textShadow } : {})}
              >
                {item.shortName}
              </Text>
            </VStack>
          ))}
        </HStack>
      )
    } else {
      // 3 data items: Main Data prominent ring row on top + 2 sleek secondary mini-tiles below
      const miniGap = 6
      const miniW = Math.floor((innerWidth - miniGap) / 2)
      content = (
        <VStack alignment="leading" spacing={6} frame={{ maxWidth: 'infinity' }}>
          <HStack alignment="center" spacing={8} frame={{ maxWidth: 'infinity' }}>
            <WidgetRing
              remainingPercent={hero.percent}
              size={44}
              lineWidth={4.8}
              chromeStyle={props.chromeStyle}
              accentHex={hero.colorHex}
              centerValue={hero.compactNumber}
              centerUnit={hero.unit}
              centerFont={9.5}
            />
            <VStack alignment="leading" spacing={1.5} frame={{ maxWidth: 'infinity' }}>
              <Text
                font={10.5}
                fontWeight="semibold"
                foregroundStyle={C.secondary}
                lineLimit={1}
                {...(C.textShadow ? { shadow: C.textShadow } : {})}
              >
                {hero.shortName}
              </Text>
              <HStack alignment="lastTextBaseline" spacing={2}>
                <Text
                  font={17}
                  fontWeight="bold"
                  fontDesign="rounded"
                  foregroundStyle={C.primary}
                  monospacedDigit
                  lineLimit={1}
                  minScaleFactor={0.68}
                  {...(C.textShadow ? { shadow: C.textShadow } : {})}
                >
                  {hero.compactNumber}
                </Text>
                <Text font={10} fontWeight="semibold" foregroundStyle={C.secondary}>
                  {hero.unit}
                </Text>
              </HStack>
            </VStack>
          </HStack>
          <HStack spacing={miniGap} frame={{ maxWidth: 'infinity' }}>
            {extras.map(item => (
              <MiniDataTile
                key={item.name}
                item={item}
                tileWidth={miniW}
                chromeStyle={props.chromeStyle}
              />
            ))}
          </HStack>
        </VStack>
      )
    }
  } else {
    // Bar Mode (Default): Hero Main Data + Side-by-side Roaming Data Mini-Tiles
    const hero = dataItems[0]
    const extras = dataItems.slice(1, 3)

    if (extras.length === 0) {
      content = (
        <VStack alignment="leading" spacing={5} frame={{ maxWidth: 'infinity' }}>
          <HStack alignment="center" spacing={4}>
            {!clearMode ? (
              <Image
                systemName="circle.fill"
                font={5.5}
                foregroundStyle={hero.colorHex as Color}
              />
            ) : null}
            <Text
              font={12}
              fontWeight="bold"
              foregroundStyle={C.secondary}
              lineLimit={1}
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              {hero.shortName}
            </Text>
            <Spacer />
            {hero.entitledText ? (
              <Text font={9.5} fontWeight="medium" foregroundStyle={C.tertiary} monospacedDigit>
                {hero.entitledText}/mo
              </Text>
            ) : null}
          </HStack>
          <HStack alignment="lastTextBaseline" spacing={3}>
            <Text
              font={28}
              fontWeight="bold"
              fontDesign="rounded"
              foregroundStyle={C.primary}
              monospacedDigit
              lineLimit={1}
              minScaleFactor={0.62}
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              {hero.number}
            </Text>
            <Text
              font={12}
              fontWeight="semibold"
              foregroundStyle={C.secondary}
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              {hero.unit}
            </Text>
          </HStack>
          <WidgetProgress
            remainingPercent={hero.percent}
            width={innerWidth}
            height={7}
            chromeStyle={props.chromeStyle}
            accentHex={hero.colorHex}
          />
          {hero.endDateLabel ? (
            <Text font={9.5} foregroundStyle={C.secondary} lineLimit={1}>
              {t.resetsPrefix} {hero.endDateLabel}
            </Text>
          ) : null}
        </VStack>
      )
    } else if (extras.length === 1) {
      content = (
        <VStack alignment="leading" spacing={10} frame={{ maxWidth: 'infinity' }}>
          <StackedBarRow item={hero} width={innerWidth} chromeStyle={props.chromeStyle} />
          <StackedBarRow item={extras[0]} width={innerWidth} chromeStyle={props.chromeStyle} />
        </VStack>
      )
    } else {
      const miniGap = 6
      const miniW = Math.floor((innerWidth - miniGap) / 2)
      content = (
        <VStack alignment="leading" spacing={7} frame={{ maxWidth: 'infinity' }}>
          {/* Hero Main Data */}
          <VStack alignment="leading" spacing={2.5} frame={{ width: innerWidth }}>
            <HStack alignment="center" frame={{ width: innerWidth }}>
              <HStack alignment="center" spacing={4}>
                {!clearMode ? (
                  <Image
                    systemName="circle.fill"
                    font={5}
                    foregroundStyle={hero.colorHex as Color}
                  />
                ) : null}
                <Text
                  font={10.5}
                  fontWeight="semibold"
                  foregroundStyle={C.secondary}
                  lineLimit={1}
                  {...(C.textShadow ? { shadow: C.textShadow } : {})}
                >
                  {hero.shortName}
                </Text>
              </HStack>
              <Spacer minLength={4} />
              {hero.entitledText ? (
                <Text
                  font={9}
                  fontWeight="medium"
                  foregroundStyle={C.tertiary}
                  monospacedDigit
                  lineLimit={1}
                >
                  {hero.entitledText}/mo
                </Text>
              ) : null}
            </HStack>
            <HStack alignment="lastTextBaseline" spacing={2.5}>
              <Text
                font={22}
                fontWeight="bold"
                fontDesign="rounded"
                foregroundStyle={C.primary}
                monospacedDigit
                lineLimit={1}
                minScaleFactor={0.65}
                {...(C.textShadow ? { shadow: C.textShadow } : {})}
              >
                {hero.compactNumber}
              </Text>
              <Text
                font={10.5}
                fontWeight="semibold"
                foregroundStyle={C.secondary}
                {...(C.textShadow ? { shadow: C.textShadow } : {})}
              >
                {hero.unit}
              </Text>
            </HStack>
            <WidgetProgress
              remainingPercent={hero.percent}
              width={innerWidth}
              height={5.5}
              chromeStyle={props.chromeStyle}
              accentHex={hero.colorHex}
            />
          </VStack>

          {/* Secondary Data Bento Pair (APAC & Global) */}
          <HStack spacing={miniGap} frame={{ maxWidth: 'infinity' }}>
            {extras.map(item => (
              <MiniDataTile
                key={item.name}
                item={item}
                tileWidth={miniW}
                chromeStyle={props.chromeStyle}
              />
            ))}
          </HStack>
        </VStack>
      )
    }
  }

  return (
    <ZStack
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={C.bg}
    >
      <SimbaAmbientWash chromeStyle={props.chromeStyle} />
      <SmallWatermark />
      <VStack
        alignment="leading"
        spacing={0}
        padding={pad}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      >
        <TopCornerRow
          balance={balance}
          updatedAt={updatedAt}
          chromeStyle={props.chromeStyle}
        />
        <Spacer minLength={4} />
        {content}
        <Spacer minLength={4} />
        <SmallFooterCorner
          voiceItem={voiceItem}
          smsItem={smsItem}
          updatedAt={updatedAt}
          chromeStyle={props.chromeStyle}
          isErrorStale={props.isErrorStale}
        />
      </VStack>
    </ZStack>
  )
}
