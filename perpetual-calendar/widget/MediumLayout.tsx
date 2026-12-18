// 中号小组件（5 种样式）：周历、双周历、倒数日、卡片、水印
import { HStack, Spacer, Text, VStack, ZStack } from 'scripting'
import type { CalendarData } from '../data'
import { pad2 } from '../lunar'
import type { CalendarSettings, MediumStyleId } from '../settings'
import {
  CalendarHeaderRow,
  CountdownGridView,
  HolidayHighlightCard,
  WeatherStrip,
  WeekGridRow,
  WeekTitlesRow
} from './CalendarPieces'
import { CARD_GREEN, type WidgetPalette } from './theme'

const CAPSULE = { type: 'capsule' as const, style: 'continuous' as const }

/** 1 & 2. 中号 · 周历（本周 + 今明天气） / 双周历（本周 + 下周） */
function MediumWeekOrTwoWeek(props: {
  data: CalendarData
  palette: WidgetPalette
  twoWeeks: boolean
}) {
  const { data, palette: P, twoWeeks } = props
  const weekRows = data.weeks(twoWeeks ? 2 : 1)

  return (
    <VStack
      alignment="leading"
      spacing={0}
      padding={{ horizontal: 12, vertical: 9 }}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={P.bg}
    >
      <CalendarHeaderRow data={data} palette={P} titleSize={18} />
      <Spacer minLength={4} />
      <WeekTitlesRow titles={data.weekTitles} palette={P} fontSize={10.5} />
      <VStack spacing={twoWeeks ? 2 : 0} padding={{ top: 2 }} frame={{ maxWidth: 'infinity' }}>
        {weekRows.map((week, idx) => (
          <WeekGridRow
            key={`mw-${idx}`}
            week={week}
            palette={P}
            numSize={twoWeeks ? 17 : 18.5}
            subSize={9.5}
            compact={twoWeeks}
          />
        ))}
      </VStack>
      {!twoWeeks ? (
        <>
          <Spacer minLength={5} />
          <WeatherStrip weather={data.weather} palette={P} sideBySide />
        </>
      ) : (
        <Spacer minLength={2} />
      )}
    </VStack>
  )
}

/** 3. 中号 · 卡片（左日期/干支/荧光农历，右节假日倒数卡片） */
function MediumCard(props: {
  data: CalendarData
  settings: CalendarSettings
  palette: WidgetPalette
}) {
  const { data, settings, palette: P } = props
  const shadowProp = P.textShadow ? { shadow: P.textShadow } : {}

  return (
    <VStack
      alignment="leading"
      spacing={4}
      padding={{ horizontal: 14, vertical: 10 }}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={P.bg}
    >
      <Text font={9.5} fontWeight="heavy" foregroundStyle={P.primary} lineLimit={1} {...shadowProp}>
        ✦ CALENDAR
      </Text>

      <HStack alignment="center" spacing={12} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
        {/* 左侧信息 */}
        <VStack alignment="leading" spacing={3} padding={{ leading: 6 }} frame={{ maxWidth: 'infinity' }}>
          <HStack alignment="center" spacing={4}>
            <Text
              font={20}
              fontWeight="black"
              fontDesign="rounded"
              foregroundStyle={P.primary}
              monospacedDigit
              {...shadowProp}
            >
              {pad2(data.today.getMonth() + 1)}/{pad2(data.today.getDate())}
            </Text>
            <Text font={18} foregroundStyle={P.clearMode ? P.primary : CARD_GREEN}>
              ✦
            </Text>
          </HStack>
          <Text
            font={12.5}
            fontWeight="medium"
            foregroundStyle={P.secondary}
            lineLimit={1}
            {...shadowProp}
          >
            {settings.showAlmanac ? data.todayInfo.yearText || data.weekdayText : data.weekdayText}
          </Text>
          <Spacer minLength={2} />
          <ZStack alignment="bottomLeading">
            <VStack
              frame={{ width: 58, height: 8 }}
              background={P.clearMode ? P.pillBg : CARD_GREEN}
              opacity={P.clearMode ? 0.45 : 0.78}
              clipShape={CAPSULE}
            />
            <Text
              font={24}
              fontWeight="heavy"
              foregroundStyle={P.primary}
              lineLimit={1}
              minScaleFactor={0.7}
              {...shadowProp}
            >
              {data.todayInfo.lunarText}
            </Text>
          </ZStack>
        </VStack>

        {/* 右侧节日倒数卡 */}
        <VStack frame={{ width: 142, maxHeight: 'infinity' }}>
          <HolidayHighlightCard holiday={data.nextHoliday} palette={P} />
        </VStack>
      </HStack>

      <Text
        font={10}
        fontWeight="heavy"
        foregroundStyle={P.secondary}
        opacity={0.35}
        padding={{ leading: 4 }}
        lineLimit={1}
      >
        //  /////////
      </Text>
    </VStack>
  )
}

/** 4. 中号 · 水印（大号月份水印打底 + 双周日历 + 蓝色今日框） */
function MediumWatermark(props: {
  data: CalendarData
  palette: WidgetPalette
}) {
  const { data, palette: P } = props
  const weekRows = data.weeks(2)

  return (
    <ZStack
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={P.bg}
    >
      {/* 底层超大柔和月份水印 */}
      <Text
        font={118}
        fontWeight="black"
        fontDesign="rounded"
        foregroundStyle={P.watermarkBlue}
        opacity={P.isTransparent ? 0.14 : 0.1}
        monospacedDigit
        allowsHitTesting={false}
      >
        {String(data.today.getMonth() + 1)}
      </Text>

      <VStack
        alignment="leading"
        spacing={0}
        padding={{ horizontal: 11, vertical: 10 }}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      >
        <WeekTitlesRow titles={data.weekTitles} palette={P} fontSize={10.5} />
        <Spacer minLength={3} />
        <VStack spacing={3} frame={{ maxWidth: 'infinity' }}>
          {weekRows.map((week, idx) => (
            <WeekGridRow
              key={`mwm-${idx}`}
              week={week}
              palette={P}
              numSize={17.5}
              subSize={9.5}
              watermarkStyle
              compact
            />
          ))}
        </VStack>
        <Spacer minLength={2} />
      </VStack>
    </ZStack>
  )
}

export function MediumLayout(props: {
  style: MediumStyleId
  data: CalendarData
  settings: CalendarSettings
  palette: WidgetPalette
}) {
  const { style, data, settings, palette } = props

  if (style === 'week') {
    return <MediumWeekOrTwoWeek data={data} palette={palette} twoWeeks={false} />
  }
  if (style === 'card') return <MediumCard data={data} settings={settings} palette={palette} />
  if (style === 'watermark') {
    return <MediumWatermark data={data} palette={palette} />
  }
  if (style === 'countdown') {
    return (
      <VStack
        padding={11}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
        widgetBackground={palette.bg}
      >
        <CountdownGridView
          items={data.countdowns}
          layout={settings.countdownLayout}
          family="medium"
          palette={palette}
        />
      </VStack>
    )
  }
  return <MediumWeekOrTwoWeek data={data} palette={palette} twoWeeks />
}
