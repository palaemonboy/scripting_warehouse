import { HStack, Image, Spacer, Text, VStack, ZStack } from 'scripting'
import type { CardItem } from '../api'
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
      padding={{ trailing: -10, bottom: -10 }}
    >
      <Image
        systemName="antenna.radiowaves.left.and.right"
        font={76}
        fontWeight="ultraLight"
        foregroundStyle={C.watermark}
      />
    </HStack>
  )
}

function FooterRow(props: {
  updatedAt: string
  label: string
  chromeStyle: WidgetChromeStyle
  language: AppLanguage
  voice?: CardItem | null
  sms?: CardItem | null
  isStale?: boolean
}) {
  const hasVoiceSms = props.voice != null || props.sms != null
  return (
    <HStack alignment="center" spacing={4} frame={{ maxWidth: 'infinity' }}>
      {hasVoiceSms ? (
        <VoiceSmsCompactStrip
          voice={props.voice}
          sms={props.sms}
          chromeStyle={props.chromeStyle}
          language={props.language}
          variant="inline"
          compact
        />
      ) : (
        <Text
          font={9.5}
          fontWeight="medium"
          foregroundStyle={C.secondary}
          lineLimit={1}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {props.label}
        </Text>
      )}
      <Spacer minLength={4} />
      {props.isStale ? (
        <Image
          systemName="exclamationmark.triangle.fill"
          font={8.5}
          foregroundStyle={C.warn}
        />
      ) : null}
      <Text
        font={9.5}
        fontWeight="medium"
        foregroundStyle={C.secondary}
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

function CompactBarRow(props: {
  item: CardItem
  width: number
  chromeStyle: WidgetChromeStyle
  barHeight?: number
}) {
  return (
    <VStack alignment="leading" spacing={3} frame={{ width: props.width }}>
      <HStack alignment="firstTextBaseline" spacing={4} frame={{ width: props.width }}>
        <Text
          font={11}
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
          font={10.5}
          fontWeight="semibold"
          foregroundStyle={C.primary}
          monospacedDigit
          lineLimit={1}
          layoutPriority={1}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {props.item.number} {props.item.unit}
        </Text>
      </HStack>
      <WidgetProgress
        remainingPercent={props.item.percent}
        width={props.width}
        height={props.barHeight ?? 5}
        chromeStyle={props.chromeStyle}
      />
    </VStack>
  )
}

function SmallRingCell(props: {
  item: CardItem
  cellWidth: number
  ringSize: number
  chromeStyle: WidgetChromeStyle
  compact?: boolean
}) {
  return (
    <VStack alignment="center" spacing={props.compact ? 2 : 3} frame={{ width: props.cellWidth }}>
      <WidgetRing
        remainingPercent={props.item.percent}
        size={props.ringSize}
        lineWidth={props.compact ? 4 : 5}
        chromeStyle={props.chromeStyle}
        centerFont={props.compact ? 9.5 : 11}
      />
      <Text
        font={props.compact ? 9 : 10}
        fontWeight="semibold"
        foregroundStyle={C.primary}
        lineLimit={1}
        minScaleFactor={0.65}
        {...(C.textShadow ? { shadow: C.textShadow } : {})}
      >
        {props.item.title}
      </Text>
      {!props.compact ? (
        <Text
          font={9}
          fontWeight="medium"
          foregroundStyle={C.secondary}
          monospacedDigit
          lineLimit={1}
          minScaleFactor={0.75}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {props.item.number} {props.item.unit}
        </Text>
      ) : null}
    </VStack>
  )
}

/** 分支 1：仅显示话费余额（有空余位置时在余额下方展示通话与短信胶囊） */
function BalanceOnlySmall(props: {
  balance: CardItem
  voice: CardItem | null
  sms: CardItem | null
  updatedAt: string
  chromeStyle: WidgetChromeStyle
  language: AppLanguage
  isStale?: boolean
}) {
  const t = getStrings(props.language)
  const positive = Number(props.balance.number) > 0
  const hasVoiceSms = props.voice != null || props.sms != null
  return (
    <VStack
      alignment="leading"
      spacing={0}
      padding={13}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
    >
      <CUniqBadge size="widget-small" chromeStyle={props.chromeStyle} />
      <Spacer minLength={4} />
      <HStack alignment="center" frame={{ maxWidth: 'infinity' }}>
        <Text
          font={13}
          fontWeight="bold"
          foregroundStyle={C.primary}
          lineLimit={1}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {t.balanceTitle}
        </Text>
        <Spacer />
        <HStack spacing={3} alignment="center">
          <Image
            systemName="circle.fill"
            font={5.5}
            foregroundStyle={positive ? C.ok : C.warn}
          />
          <Text
            font={10.5}
            fontWeight="semibold"
            foregroundStyle={C.secondary}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {positive ? t.statusActive : t.statusLowShort}
          </Text>
        </HStack>
      </HStack>

      <HStack alignment="lastTextBaseline" spacing={2} padding={{ top: 3 }}>
        <Text
          font={15}
          fontWeight="semibold"
          foregroundStyle={C.secondary}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          S$
        </Text>
        <Text
          font={hasVoiceSms ? 28 : 30}
          fontWeight="bold"
          fontDesign="rounded"
          foregroundStyle={C.primary}
          monospacedDigit
          lineLimit={1}
          minScaleFactor={0.65}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {props.balance.number}
        </Text>
      </HStack>

      {hasVoiceSms ? (
        <VStack alignment="leading" padding={{ top: 6 }}>
          <VoiceSmsCompactStrip
            voice={props.voice}
            sms={props.sms}
            chromeStyle={props.chromeStyle}
            language={props.language}
            variant="pill"
            compact
          />
        </VStack>
      ) : null}

      <Spacer minLength={6} />
      <FooterRow
        updatedAt={props.updatedAt}
        label={t.refreshTimeLabel}
        chromeStyle={props.chromeStyle}
        language={props.language}
        isStale={props.isStale}
      />
    </VStack>
  )
}

/** 分支 1b：仅显示通话/短信 */
function VoiceSmsOnlySmall(props: {
  voice: CardItem | null
  sms: CardItem | null
  updatedAt: string
  chromeStyle: WidgetChromeStyle
  language: AppLanguage
  isStale?: boolean
}) {
  const t = getStrings(props.language)
  return (
    <VStack
      alignment="leading"
      spacing={0}
      padding={13}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
    >
      <CUniqBadge size="widget-small" chromeStyle={props.chromeStyle} />
      <Spacer minLength={6} />
      <VoiceSmsTileRow
        voice={props.voice}
        sms={props.sms}
        chromeStyle={props.chromeStyle}
        language={props.language}
        stacked
        includeTotal={false}
      />
      <Spacer minLength={6} />
      <FooterRow
        updatedAt={props.updatedAt}
        label={t.refreshTimeLabel}
        chromeStyle={props.chromeStyle}
        language={props.language}
        isStale={props.isStale}
      />
    </VStack>
  )
}

/** 分支 2：单流量焦点（支持 Bar / Ring） */
function FocusSingleFlowSmall(props: {
  flow: CardItem
  voice: CardItem | null
  sms: CardItem | null
  width: number
  updatedAt: string
  chromeStyle: WidgetChromeStyle
  progressStyle: ProgressStyle
  language: AppLanguage
  isStale?: boolean
}) {
  const t = getStrings(props.language)
  const contentWidth = Math.max(96, props.width - 26)
  const pct = Math.round(Math.max(0, Math.min(100, props.flow.percent)))

  if (props.progressStyle === 'ring') {
    return (
      <VStack
        alignment="leading"
        spacing={0}
        padding={12}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      >
        <CUniqBadge size="widget-small" chromeStyle={props.chromeStyle} />
        <Spacer minLength={4} />
        <HStack alignment="center" spacing={10} frame={{ maxWidth: 'infinity' }}>
          <WidgetRing
            remainingPercent={props.flow.percent}
            size={58}
            lineWidth={6}
            chromeStyle={props.chromeStyle}
            centerFont={14}
          />
          <VStack alignment="leading" spacing={3} frame={{ maxWidth: 'infinity' }}>
            <Text
              font={12.5}
              fontWeight="bold"
              foregroundStyle={C.primary}
              lineLimit={1}
              minScaleFactor={0.7}
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              {props.flow.title}
            </Text>
            <Text
              font={13}
              fontWeight="bold"
              fontDesign="rounded"
              foregroundStyle={C.primary}
              monospacedDigit
              lineLimit={1}
              minScaleFactor={0.75}
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              {props.flow.number} {props.flow.unit}
            </Text>
            {props.flow.total ? (
              <Text
                font={9.5}
                foregroundStyle={C.secondary}
                monospacedDigit
                lineLimit={1}
                minScaleFactor={0.75}
              >
                {t.totalPrefix} {props.flow.total} {props.flow.unit}
              </Text>
            ) : null}
          </VStack>
        </HStack>
        <Spacer minLength={6} />
        <FooterRow
          updatedAt={props.updatedAt}
          label={t.refreshTimeLabel}
          chromeStyle={props.chromeStyle}
          language={props.language}
          voice={props.voice}
          sms={props.sms}
          isStale={props.isStale}
        />
      </VStack>
    )
  }

  return (
    <VStack
      alignment="leading"
      spacing={0}
      padding={13}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
    >
      <CUniqBadge size="widget-small" chromeStyle={props.chromeStyle} />
      <Text
        font={13.5}
        fontWeight="bold"
        foregroundStyle={C.primary}
        lineLimit={1}
        minScaleFactor={0.7}
        padding={{ top: 7 }}
        {...(C.textShadow ? { shadow: C.textShadow } : {})}
      >
        {props.flow.title}
      </Text>

      <HStack alignment="lastTextBaseline" spacing={3} padding={{ top: 2 }}>
        <Text
          font={28}
          fontWeight="bold"
          fontDesign="rounded"
          foregroundStyle={C.primary}
          monospacedDigit
          lineLimit={1}
          minScaleFactor={0.65}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {props.flow.number}
        </Text>
        <Text
          font={12}
          fontWeight="semibold"
          foregroundStyle={C.secondary}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {props.flow.unit}
        </Text>
        <Spacer minLength={4} />
        <Text
          font={11.5}
          fontWeight="semibold"
          foregroundStyle={C.secondary}
          monospacedDigit
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {pct}%
        </Text>
      </HStack>

      <VStack padding={{ top: 6 }}>
        <WidgetProgress
          remainingPercent={props.flow.percent}
          width={contentWidth}
          height={7}
          chromeStyle={props.chromeStyle}
        />
      </VStack>

      <Spacer minLength={6} />
      <VStack spacing={3} frame={{ maxWidth: 'infinity' }}>
        {props.flow.total ? (
          <HStack frame={{ maxWidth: 'infinity' }}>
            <Text font={10} fontWeight="medium" foregroundStyle={C.secondary}>
              {t.planTotal}
            </Text>
            <Spacer />
            <Text
              font={10}
              fontWeight="semibold"
              foregroundStyle={C.primary}
              monospacedDigit
            >
              {props.flow.total} {props.flow.unit}
            </Text>
          </HStack>
        ) : null}
        <FooterRow
          updatedAt={props.updatedAt}
          label={t.refreshTimeLabel}
          chromeStyle={props.chromeStyle}
          language={props.language}
          voice={props.voice}
          sms={props.sms}
          isStale={props.isStale}
        />
      </VStack>
    </VStack>
  )
}

export function SmallLayout(props: {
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
  const contentWidth = Math.max(96, props.width - 24)

  let body: any

  if (balance && flows.length === 0) {
    body = (
      <BalanceOnlySmall
        balance={balance}
        voice={voice}
        sms={sms}
        updatedAt={updatedAt}
        chromeStyle={props.chromeStyle}
        language={props.language}
        isStale={props.isStale}
      />
    )
  } else if (!balance && flows.length === 0) {
    body = (
      <VoiceSmsOnlySmall
        voice={voice}
        sms={sms}
        updatedAt={updatedAt}
        chromeStyle={props.chromeStyle}
        language={props.language}
        isStale={props.isStale}
      />
    )
  } else if (!balance && flows.length === 1) {
    body = (
      <FocusSingleFlowSmall
        flow={flows[0]}
        voice={voice}
        sms={sms}
        width={props.width}
        updatedAt={updatedAt}
        chromeStyle={props.chromeStyle}
        progressStyle={props.progressStyle}
        language={props.language}
        isStale={props.isStale}
      />
    )
  } else if (props.progressStyle === 'ring') {
    // 环形模式：支持 余额+1~4 项 或 无余额+2~4 项
    const shownFlows = flows.slice(0, 4)
    const isFourGrid = shownFlows.length >= 3
    const gridPadV = isFourGrid && hasVoiceSms ? 9 : 12
    const gridPadH = isFourGrid && hasVoiceSms ? 11 : 12
    const ringInnerW = Math.max(96, props.width - gridPadH * 2)
    const cellW = Math.floor((ringInnerW - 8) / 2)

    body = (
      <VStack
        alignment="leading"
        spacing={0}
        padding={{ horizontal: gridPadH, vertical: gridPadV }}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      >
        <HStack alignment="center" frame={{ maxWidth: 'infinity' }}>
          <CUniqBadge size="widget-small" chromeStyle={props.chromeStyle} />
          <Spacer minLength={4} />
          {balance ? (
            <HStack alignment="lastTextBaseline" spacing={1}>
              <Text
                font={9.5}
                fontWeight="semibold"
                foregroundStyle={C.secondary}
                {...(C.textShadow ? { shadow: C.textShadow } : {})}
              >
                S$
              </Text>
              <Text
                font={13.5}
                fontWeight="bold"
                fontDesign="rounded"
                foregroundStyle={C.primary}
                monospacedDigit
                lineLimit={1}
                minScaleFactor={0.75}
                {...(C.textShadow ? { shadow: C.textShadow } : {})}
              >
                {balance.number}
              </Text>
            </HStack>
          ) : (
            <Text
              font={9.5}
              foregroundStyle={C.secondary}
              monospacedDigit
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              {updatedAt}
            </Text>
          )}
        </HStack>

        <Spacer minLength={isFourGrid && hasVoiceSms ? 3 : 4} />

        {shownFlows.length === 1 ? (
          <HStack alignment="center" spacing={10} frame={{ maxWidth: 'infinity' }}>
            <WidgetRing
              remainingPercent={shownFlows[0].percent}
              size={54}
              lineWidth={5.5}
              chromeStyle={props.chromeStyle}
              centerFont={13}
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
                {shownFlows[0].title}
              </Text>
              <Text
                font={12.5}
                fontWeight="semibold"
                fontDesign="rounded"
                foregroundStyle={C.primary}
                monospacedDigit
                lineLimit={1}
              >
                {shownFlows[0].number} {shownFlows[0].unit}
              </Text>
            </VStack>
          </HStack>
        ) : isFourGrid ? (
          <VStack spacing={hasVoiceSms ? 3 : 4} frame={{ maxWidth: 'infinity' }}>
            {[0, 2].map(startIdx => {
              const pair = shownFlows.slice(startIdx, startIdx + 2)
              if (pair.length === 0) return null
              return (
                <HStack key={`sr-${startIdx}`} spacing={8} frame={{ maxWidth: 'infinity' }}>
                  {pair.map(item => (
                    <SmallRingCell
                      key={item.title}
                      item={item}
                      cellWidth={cellW}
                      ringSize={hasVoiceSms ? 31 : 34}
                      chromeStyle={props.chromeStyle}
                      compact
                    />
                  ))}
                  {pair.length === 1 ? <Spacer minLength={cellW} /> : null}
                </HStack>
              )
            })}
          </VStack>
        ) : (
          <HStack spacing={8} frame={{ maxWidth: 'infinity' }}>
            {shownFlows.map(item => (
              <SmallRingCell
                key={item.title}
                item={item}
                cellWidth={cellW}
                ringSize={46}
                chromeStyle={props.chromeStyle}
              />
            ))}
          </HStack>
        )}

        <Spacer minLength={isFourGrid && hasVoiceSms ? 3 : 4} />
        {!isFourGrid || hasVoiceSms ? (
          <FooterRow
            updatedAt={updatedAt}
            label={t.refreshTimeLabel}
            chromeStyle={props.chromeStyle}
            language={props.language}
            voice={voice}
            sms={sms}
            isStale={props.isStale}
          />
        ) : null}
      </VStack>
    )
  } else if (balance && flows.length > 0) {
    // Bar 模式：话费 + 最多 2 个流量地区 + 底栏通话/短信
    const shownFlows = flows.slice(0, 2)
    body = (
      <VStack
        alignment="leading"
        spacing={0}
        padding={12}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      >
        <HStack alignment="center" frame={{ maxWidth: 'infinity' }}>
          <CUniqBadge size="widget-small" chromeStyle={props.chromeStyle} />
          <Spacer minLength={4} />
          <HStack alignment="lastTextBaseline" spacing={1}>
            <Text
              font={10}
              fontWeight="semibold"
              foregroundStyle={C.secondary}
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              S$
            </Text>
            <Text
              font={15}
              fontWeight="bold"
              fontDesign="rounded"
              foregroundStyle={C.primary}
              monospacedDigit
              lineLimit={1}
              minScaleFactor={0.75}
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              {balance.number}
            </Text>
          </HStack>
        </HStack>

        <VStack padding={{ top: 7, bottom: 7 }} frame={{ maxWidth: 'infinity' }}>
          <HStack
            frame={{ maxWidth: 'infinity', height: 1 }}
            background={C.divider}
          />
        </VStack>

        <VStack
          alignment="leading"
          spacing={shownFlows.length === 1 ? 8 : 7}
          frame={{ maxWidth: 'infinity' }}
        >
          {shownFlows.map(item => (
            <CompactBarRow
              key={item.title}
              item={item}
              width={contentWidth}
              chromeStyle={props.chromeStyle}
              barHeight={shownFlows.length === 1 ? 6 : 5}
            />
          ))}
        </VStack>

        <Spacer minLength={6} />
        <FooterRow
          updatedAt={updatedAt}
          label={t.refreshTimeLabel}
          chromeStyle={props.chromeStyle}
          language={props.language}
          voice={voice}
          sms={sms}
          isStale={props.isStale}
        />
      </VStack>
    )
  } else {
    // Bar 模式：无话费、最多 3 个地区 + 底栏通话/短信
    const shownFlows = flows.slice(0, 3)
    body = (
      <VStack
        alignment="leading"
        spacing={0}
        padding={12}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      >
        <CUniqBadge size="widget-small" chromeStyle={props.chromeStyle} />
        <Spacer minLength={6} />
        <VStack
          alignment="leading"
          spacing={shownFlows.length >= 3 ? 6 : 9}
          frame={{ maxWidth: 'infinity' }}
        >
          {shownFlows.map(item => (
            <CompactBarRow
              key={item.title}
              item={item}
              width={contentWidth}
              chromeStyle={props.chromeStyle}
              barHeight={shownFlows.length >= 3 ? 4.5 : 6}
            />
          ))}
        </VStack>
        <Spacer minLength={6} />
        <FooterRow
          updatedAt={updatedAt}
          label={t.refreshTimeLabel}
          chromeStyle={props.chromeStyle}
          language={props.language}
          voice={voice}
          sms={sms}
          isStale={props.isStale}
        />
      </VStack>
    )
  }

  return (
    <ZStack
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={C.bg}
    >
      <Watermark />
      {body}
    </ZStack>
  )
}
