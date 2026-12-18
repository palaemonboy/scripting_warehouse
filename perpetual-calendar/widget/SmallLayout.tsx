// 小号小组件（8 种样式）：月历、日期、天气、倒数日、卡片、生日、荧光、日签
import { HStack, Image, Spacer, Text, VStack, ZStack } from 'scripting'
import type { Color, ShapeStyle } from 'scripting'
import type { CalendarData } from '../data'
import { addDays, MONTHS_EN, pad2, WEEKDAY_NAMES, WEEKDAYS_SHORT } from '../lunar'
import type { CalendarSettings, SmallStyleId } from '../settings'
import {
  CountdownGridView,
  HolidayHighlightCard,
  WeatherStrip,
  WeekTitlesRow,
  YearMonthTitle
} from './CalendarPieces'
import { CARD_GREEN, NEON_GREEN, type WidgetPalette } from './theme'

const CAPSULE = { type: 'capsule' as const, style: 'continuous' as const }
const RECT = (r: number) => ({ type: 'rect' as const, cornerRadius: r, style: 'continuous' as const })

/** 1. 小号 · 月历 */
function SmallMonth(props: { data: CalendarData; palette: WidgetPalette }) {
  const { data, palette: P } = props
  const shadowProp = P.textShadow ? { shadow: P.textShadow } : {}
  const weeks = data.monthWeeks
  const dense = weeks.length >= 6

  return (
    <VStack
      alignment="leading"
      spacing={0}
      padding={{ horizontal: 11, vertical: dense ? 9 : 10 }}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={P.bg}
    >
      <HStack alignment="firstTextBaseline" frame={{ maxWidth: 'infinity' }}>
        <YearMonthTitle date={data.today} size={15.5} palette={P} />
        <Spacer minLength={4} />
        <Text
          font={10.5}
          fontWeight="medium"
          foregroundStyle={P.secondary}
          lineLimit={1}
          minScaleFactor={0.75}
          {...shadowProp}
        >
          {data.todayInfo.lunarText}
        </Text>
      </HStack>

      <VStack padding={{ top: dense ? 4 : 5, bottom: 2 }} frame={{ maxWidth: 'infinity' }}>
        <WeekTitlesRow titles={data.weekTitles} palette={P} fontSize={9.5} weekendAsSub />
      </VStack>

      <VStack
        spacing={dense ? 1.5 : 3}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      >
        {weeks.map((week, wIdx) => (
          <HStack key={`sm-w-${wIdx}`} alignment="center" spacing={0} frame={{ maxWidth: 'infinity' }}>
            {week.map(day => (
              <ZStack key={day.key} frame={{ maxWidth: 'infinity', height: dense ? 16 : 18 }}>
                {day.inMonth ? (
                  day.isToday ? (
                    <ZStack
                      frame={{ width: dense ? 16 : 18, height: dense ? 16 : 18 }}
                      background={P.accent}
                      clipShape={CAPSULE}
                    >
                      <Text
                        font={10}
                        fontWeight="bold"
                        fontDesign="rounded"
                        foregroundStyle={P.todayText}
                        monospacedDigit
                      >
                        {day.day}
                      </Text>
                    </ZStack>
                  ) : (
                    <VStack alignment="center" spacing={0.5}>
                      <Text
                        font={10.5}
                        fontWeight={
                          day.badgeKind === 'sg' || day.badgeKind === 'hk' ? 'bold' : 'medium'
                        }
                        fontDesign="rounded"
                        foregroundStyle={
                          day.badgeKind === 'sg'
                            ? P.sgHoliday
                            : day.badgeKind === 'hk'
                              ? P.hkHoliday
                              : day.rest
                                ? P.secondary
                                : P.primary
                        }
                        monospacedDigit
                        {...shadowProp}
                      >
                        {day.day}
                      </Text>
                      {day.badgeKind === 'sg' || day.badgeKind === 'hk' ? (
                        <Text
                          font={5.5}
                          fontWeight="bold"
                          foregroundStyle={
                            day.badgeKind === 'sg' ? P.sgHoliday : P.hkHoliday
                          }
                          lineLimit={1}
                        >
                          {day.badgeText}
                        </Text>
                      ) : null}
                    </VStack>
                  )
                ) : (
                  <Text font={10.5} opacity={0}>
                    {day.day}
                  </Text>
                )}
              </ZStack>
            ))}
          </HStack>
        ))}
      </VStack>
    </VStack>
  )
}

/** 2. 小号 · 日期 */
function SmallDate(props: { data: CalendarData; palette: WidgetPalette }) {
  const { data, palette: P } = props
  const shadowProp = P.textShadow ? { shadow: P.textShadow } : {}
  return (
    <VStack
      alignment="center"
      spacing={2}
      padding={12}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={P.bg}
    >
      <Spacer minLength={2} />
      <Text
        font={13}
        fontWeight="medium"
        foregroundStyle={P.secondary}
        lineLimit={1}
        {...shadowProp}
      >
        {data.todayInfo.lunarText}
      </Text>
      <Text
        font={62}
        fontWeight="black"
        fontDesign="rounded"
        foregroundStyle={P.accent}
        monospacedDigit
        lineLimit={1}
        minScaleFactor={0.6}
        {...shadowProp}
      >
        {String(data.today.getDate())}
      </Text>
      <HStack alignment="firstTextBaseline" spacing={5}>
        <YearMonthTitle date={data.today} size={15.5} palette={P} />
        <Text
          font={14}
          fontWeight="bold"
          foregroundStyle={P.primary}
          lineLimit={1}
          {...shadowProp}
        >
          {data.weekdayText}
        </Text>
      </HStack>
      <Spacer minLength={2} />
    </VStack>
  )
}

/** 3. 小号 · 天气 */
function SmallWeather(props: { data: CalendarData; palette: WidgetPalette }) {
  const { data, palette: P } = props
  const shadowProp = P.textShadow ? { shadow: P.textShadow } : {}
  return (
    <VStack
      alignment="leading"
      spacing={0}
      padding={{ horizontal: 12, vertical: 10 }}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={P.bg}
    >
      <HStack alignment="center" spacing={9} frame={{ maxWidth: 'infinity' }}>
        <Text
          font={40}
          fontWeight="black"
          fontDesign="rounded"
          foregroundStyle={P.accent}
          monospacedDigit
          lineLimit={1}
          minScaleFactor={0.7}
          {...shadowProp}
        >
          {String(data.today.getDate())}
        </Text>
        <VStack alignment="leading" spacing={2}>
          <Text
            font={12}
            fontWeight="medium"
            foregroundStyle={P.secondary}
            lineLimit={1}
            {...shadowProp}
          >
            {data.todayInfo.lunarText}
          </Text>
          <Text
            font={12.5}
            fontWeight="bold"
            foregroundStyle={P.primary}
            lineLimit={1}
            {...shadowProp}
          >
            {data.weekdayText}
          </Text>
        </VStack>
        <Spacer minLength={0} />
      </HStack>

      <Spacer minLength={6} />
      <WeatherStrip weather={data.weather} palette={P} sideBySide={false} />
    </VStack>
  )
}

/** 4. 小号 · 卡片 */
function SmallCard(props: { data: CalendarData; palette: WidgetPalette }) {
  const { data, palette: P } = props
  const shadowProp = P.textShadow ? { shadow: P.textShadow } : {}
  return (
    <VStack
      alignment="leading"
      spacing={6}
      padding={{ horizontal: 12, vertical: 11 }}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={P.bg}
    >
      <Text
        font={9}
        fontWeight="heavy"
        foregroundStyle={P.primary}
        lineLimit={1}
        {...shadowProp}
      >
        ✦ CALENDAR
      </Text>

      <HolidayHighlightCard holiday={data.nextHoliday} palette={P} compact />

      <VStack alignment="leading" spacing={1}>
        <ZStack alignment="bottomLeading">
          <VStack
            frame={{ width: 34, height: 5 }}
            background={P.clearMode ? P.pillBg : CARD_GREEN}
            opacity={P.clearMode ? 0.5 : 0.75}
            clipShape={CAPSULE}
          />
          <Text
            font={12.5}
            fontWeight="medium"
            foregroundStyle={P.secondary}
            lineLimit={1}
            {...shadowProp}
          >
            {data.todayInfo.lunarText}
          </Text>
        </ZStack>
        <Text
          font={16}
          fontWeight="black"
          fontDesign="rounded"
          foregroundStyle={P.primary}
          monospacedDigit
          lineLimit={1}
          {...shadowProp}
        >
          {data.today.getFullYear()}/{pad2(data.today.getMonth() + 1)}/{pad2(data.today.getDate())}
        </Text>
      </VStack>
    </VStack>
  )
}

/** 5. 小号 · 生日 */
function SmallBirthday(props: { data: CalendarData; palette: WidgetPalette }) {
  const { data, palette: P } = props
  const shadowProp = P.textShadow ? { shadow: P.textShadow } : {}
  const upcoming = data.countdowns.filter(i => i.kind === 'today' || i.kind === 'future')
  const item =
    upcoming.find(i => i.type === 'birthday') ??
    upcoming.find(i => i.type === 'anniversary') ??
    data.countdowns[0]

  if (!item) {
    return (
      <VStack
        alignment="center"
        spacing={5}
        padding={12}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
        widgetBackground={P.bg}
      >
        <Image systemName="gift.fill" font={22} foregroundStyle={P.accent} />
        <Text font={13} fontWeight="semibold" foregroundStyle={P.primary} {...shadowProp}>
          还没有生日/纪念日
        </Text>
        <Text
          font={10}
          foregroundStyle={P.secondary}
          multilineTextAlignment="center"
          lineLimit={2}
        >
          打开「万年历」在倒数日页添加
        </Text>
      </VStack>
    )
  }

  const countup = item.kind === 'countup'
  const labelMap = { today: '就是', future: '剩余', past: '已过', countup: '已经' }

  return (
    <VStack
      alignment="center"
      spacing={2}
      padding={{ horizontal: 11, vertical: 10 }}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={P.bg}
    >
      <Text
        font={10}
        foregroundStyle={P.secondary}
        lineLimit={1}
        minScaleFactor={0.68}
        {...shadowProp}
      >
        {countup ? `💗 ${item.name}` : `🎁 ${item.name}倒计时`}
      </Text>

      {item.years > 0 ? (
        <HStack alignment="lastTextBaseline" spacing={3}>
          <Text
            font={26}
            fontWeight="heavy"
            fontDesign="rounded"
            foregroundStyle={P.primary}
            monospacedDigit
            {...shadowProp}
          >
            {String(item.years)}
          </Text>
          <Text font={10.5} foregroundStyle={P.secondary}>
            {item.type === 'birthday' ? '岁' : '周年'}
          </Text>
        </HStack>
      ) : (
        <Text
          font={16}
          fontWeight="heavy"
          foregroundStyle={P.primary}
          lineLimit={1}
          minScaleFactor={0.65}
          {...shadowProp}
        >
          {item.dateText}
        </Text>
      )}

      <Text
        font={10.5}
        foregroundStyle={P.secondary}
        lineLimit={1}
        minScaleFactor={0.7}
        {...shadowProp}
      >
        {item.years > 0 ? item.originText : item.detailText}
      </Text>

      <Spacer minLength={4} />

      <VStack
        alignment="center"
        spacing={1}
        padding={{ horizontal: 10, vertical: 7 }}
        frame={{ maxWidth: 'infinity' }}
        background={
          P.clearMode
            ? P.surface
            : {
                gradient: [
                  { color: '#F6B36A' as Color, location: 0 },
                  { color: '#F08F8A' as Color, location: 0.42 },
                  { color: '#7C6CF2' as Color, location: 0.82 },
                  { color: '#4F63F0' as Color, location: 1 }
                ],
                startPoint: { x: 0.85, y: 0 },
                endPoint: { x: 0.15, y: 1 }
              }
        }
        clipShape={RECT(16)}
      >
        <Text
          font={9.5}
          fontWeight="medium"
          foregroundStyle={P.clearMode ? P.secondary : 'rgba(255,255,255,0.9)'}
        >
          {labelMap[item.kind]}
        </Text>
        {item.kind === 'today' ? (
          <Text
            font={24}
            fontWeight="heavy"
            foregroundStyle={P.clearMode ? P.primary : '#FFFFFF'}
          >
            今天
          </Text>
        ) : (
          <HStack alignment="lastTextBaseline" spacing={4}>
            <Text
              font={28}
              fontWeight="heavy"
              fontDesign="rounded"
              foregroundStyle={P.clearMode ? P.primary : '#FFFFFF'}
              monospacedDigit
              lineLimit={1}
              minScaleFactor={0.6}
            >
              {item.number}
            </Text>
            <Text
              font={11}
              fontWeight="semibold"
              foregroundStyle={P.clearMode ? P.secondary : 'rgba(255,255,255,0.92)'}
            >
              {countup ? item.unit || '' : '天'}
            </Text>
          </HStack>
        )}
      </VStack>
    </VStack>
  )
}

/** 6. 小号 · 荧光（经典黑底 + 荧光绿月进度条 + 迷你月历 + 竖排大数字） */
function SmallNeon(props: { data: CalendarData; palette: WidgetPalette }) {
  const { data, palette: P } = props
  const today = data.today
  const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
  const remainDays = Math.max(0, lastDay - today.getDate())
  const pct = Math.round((today.getDate() / lastDay) * 100)
  const weeks = data.monthWeeks
  const dense = weeks.length >= 6

  const neonBg: ShapeStyle = P.isTransparent
    ? ('clear' as Color as ShapeStyle)
    : {
        gradient: [
          { color: '#050505' as Color, location: 0 },
          { color: '#0B100D' as Color, location: 1 }
        ],
        startPoint: { x: 0, y: 0 },
        endPoint: { x: 0, y: 1 }
      }

  const barBg: ShapeStyle = {
    gradient: [
      { color: NEON_GREEN, location: 0 },
      { color: '#7CF7E4' as Color, location: 1 }
    ],
    startPoint: { x: 0, y: 0.5 },
    endPoint: { x: 1, y: 0.5 }
  }

  return (
    <VStack
      alignment="leading"
      spacing={dense ? 5 : 7}
      padding={{ horizontal: 11, vertical: 10 }}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={neonBg}
    >
      {/* 荧光进度胶囊 */}
      <VStack
        alignment="leading"
        spacing={3}
        padding={{ horizontal: 9, vertical: 5 }}
        frame={{ maxWidth: 'infinity' }}
        background={barBg}
        clipShape={RECT(10)}
        shadow={{ color: 'rgba(108, 245, 140, 0.45)', radius: 8, x: 0, y: 0 }}
      >
        <HStack alignment="center" frame={{ maxWidth: 'infinity' }}>
          <Text font={9} fontWeight="bold" foregroundStyle="#0B1A10">
            本月剩余
          </Text>
          <Spacer minLength={2} />
          <Text font={9} fontWeight="bold" foregroundStyle="#0B1A10" monospacedDigit>
            {remainDays}天
          </Text>
          <Spacer minLength={2} />
          <Text font={9} fontWeight="bold" foregroundStyle="#0B1A10" monospacedDigit>
            {pct}%
          </Text>
        </HStack>
        <HStack alignment="center" spacing={5} frame={{ maxWidth: 'infinity' }}>
          <Text font={7} fontWeight="heavy" foregroundStyle="rgba(11,26,16,0.72)">
            &gt;&gt;&gt;
          </Text>
          <ZStack alignment="leading" frame={{ maxWidth: 'infinity', height: 3 }}>
            <HStack
              frame={{ maxWidth: 'infinity', height: 3 }}
              background="rgba(11, 26, 16, 0.2)"
              clipShape={CAPSULE}
            />
            <HStack
              frame={{ width: Math.max(6, Math.round((86 * pct) / 100)), height: 3 }}
              background="#0B1A10"
              clipShape={CAPSULE}
            />
          </ZStack>
        </HStack>
      </VStack>

      {/* 左：迷你月历  右：大号月/日 */}
      <HStack alignment="center" spacing={4} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
        <VStack spacing={dense ? 1.5 : 2.5} frame={{ maxWidth: 'infinity' }}>
          <HStack spacing={0} frame={{ maxWidth: 'infinity' }}>
            {data.weekTitles.map(t => {
              const wd = WEEKDAY_NAMES.indexOf(t.text as any)
              const isTodayWd = wd === today.getDay()
              return (
                <Text
                  key={`ne-t-${t.text}`}
                  font={7.5}
                  fontWeight={isTodayWd ? 'bold' : 'medium'}
                  foregroundStyle={isTodayWd ? NEON_GREEN : '#E6E6E6'}
                  frame={{ maxWidth: 'infinity' }}
                  multilineTextAlignment="center"
                >
                  {WEEKDAYS_SHORT[wd] ?? t.text}
                </Text>
              )
            })}
          </HStack>

          {weeks.map((week, wIdx) => (
            <HStack key={`ne-w-${wIdx}`} spacing={0} frame={{ maxWidth: 'infinity' }}>
              {week.map(day => (
                <ZStack key={day.key} frame={{ maxWidth: 'infinity', height: dense ? 13 : 15 }}>
                  {day.isToday ? (
                    <ZStack
                      frame={{ width: 14, height: 13 }}
                      background={barBg}
                      clipShape={RECT(3.5)}
                      shadow={{ color: 'rgba(108, 245, 140, 0.65)', radius: 4, x: 0, y: 0 }}
                    >
                      <Text font={8.5} fontWeight="bold" foregroundStyle="#0B1A10" monospacedDigit>
                        {day.day}
                      </Text>
                    </ZStack>
                  ) : (
                    <Text
                      font={8.5}
                      fontWeight="medium"
                      foregroundStyle="#F2F2F2"
                      opacity={day.inMonth ? 1 : 0.3}
                      monospacedDigit
                    >
                      {day.day}
                    </Text>
                  )}
                </ZStack>
              ))}
            </HStack>
          ))}
        </VStack>

        <VStack alignment="center" spacing={2} frame={{ width: 27 }}>
          <Text
            font={23}
            fontWeight="black"
            fontDesign="rounded"
            foregroundStyle="#7A7A7A"
            monospacedDigit
            lineLimit={1}
            minScaleFactor={0.6}
          >
            {pad2(today.getMonth() + 1)}
          </Text>
          <Text font={6} foregroundStyle={NEON_GREEN} lineLimit={1}>
            •••
          </Text>
          <Text
            font={23}
            fontWeight="black"
            fontDesign="rounded"
            foregroundStyle="#7A7A7A"
            monospacedDigit
            lineLimit={1}
            minScaleFactor={0.6}
          >
            {pad2(today.getDate())}
          </Text>
        </VStack>
      </HStack>
    </VStack>
  )
}

/** 7. 小号 · 日签（柔和渐变 + 立体日历徽章 + 农历英文月 + 昨/今/明三日纵列） */
function SmallFlip(props: { data: CalendarData; palette: WidgetPalette }) {
  const { data, palette: P } = props
  const shadowProp = P.textShadow ? { shadow: P.textShadow } : {}
  const flipBg: ShapeStyle = P.isTransparent
    ? ('clear' as Color as ShapeStyle)
    : {
        gradient: [
          { color: '#F3D6BD' as Color, location: 0 },
          { color: '#A9CDF2' as Color, location: 1 }
        ],
        startPoint: { x: 0, y: 0 },
        endPoint: { x: 1, y: 1 }
      }

  const cardSurface: ShapeStyle = P.isTransparent
    ? P.surface
    : { light: 'rgba(255,255,255,0.88)', dark: 'rgba(40,40,44,0.88)' }

  return (
    <HStack
      alignment="center"
      spacing={0}
      padding={10}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={flipBg}
    >
      {/* 左列：日历图标 + 农历 + 英文月 */}
      <VStack alignment="leading" spacing={0} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
        <ZStack
          frame={{ width: 54, height: 54 }}
          background={P.clearMode ? P.surface : P.accent}
          clipShape={RECT(15)}
          shadow={{ color: 'rgba(0,0,0,0.12)', radius: 6, x: 0, y: 3 }}
        >
          <Image
            systemName="calendar"
            font={26}
            fontWeight="semibold"
            foregroundStyle={P.clearMode ? P.primary : '#FFFFFF'}
          />
        </ZStack>
        <Spacer minLength={6} />
        <VStack
          alignment="leading"
          spacing={1}
          padding={{ horizontal: 8, vertical: 6 }}
          frame={{ maxWidth: 'infinity' }}
          background={cardSurface}
          clipShape={RECT(12)}
        >
          <Text
            font={9}
            fontWeight="medium"
            foregroundStyle={P.secondary}
            lineLimit={1}
            minScaleFactor={0.7}
            {...shadowProp}
          >
            {data.todayInfo.lunarText ? `农历${data.todayInfo.lunarText}` : data.weekdayText}
          </Text>
          <Text
            font={23}
            fontWeight="bold"
            fontDesign="rounded"
            foregroundStyle={P.accent}
            lineLimit={1}
            minScaleFactor={0.65}
            {...shadowProp}
          >
            {MONTHS_EN[data.today.getMonth()]}
          </Text>
        </VStack>
      </VStack>

      {/* 右列：昨 / 今 / 明 */}
      <VStack
        alignment="center"
        spacing={6}
        padding={{ vertical: 8, horizontal: 6 }}
        frame={{ width: 52, maxHeight: 'infinity' }}
        background={cardSurface}
        clipShape={RECT(15)}
      >
        {[-1, 0, 1].map(offset => {
          const d = addDays(data.today, offset).getDate()
          if (offset === 0) {
            return (
              <ZStack
                key="flip-0"
                frame={{ width: 34, height: 34 }}
                background={P.accent}
                clipShape={CAPSULE}
              >
                <Text
                  font={18}
                  fontWeight="bold"
                  fontDesign="rounded"
                  foregroundStyle={P.todayText}
                  monospacedDigit
                >
                  {String(d)}
                </Text>
              </ZStack>
            )
          }
          return (
            <Text
              key={`flip-${offset}`}
              font={17}
              fontWeight="medium"
              fontDesign="rounded"
              foregroundStyle={P.primary}
              opacity={0.62}
              monospacedDigit
            >
              {String(d)}
            </Text>
          )
        })}
      </VStack>
    </HStack>
  )
}

export function SmallLayout(props: {
  style: SmallStyleId
  data: CalendarData
  settings: CalendarSettings
  palette: WidgetPalette
}) {
  const { style, data, settings, palette } = props

  if (style === 'date') return <SmallDate data={data} palette={palette} />
  if (style === 'weather') return <SmallWeather data={data} palette={palette} />
  if (style === 'card') return <SmallCard data={data} palette={palette} />
  if (style === 'birthday') return <SmallBirthday data={data} palette={palette} />
  if (style === 'neon') return <SmallNeon data={data} palette={palette} />
  if (style === 'flip') return <SmallFlip data={data} palette={palette} />
  if (style === 'countdown') {
    return (
      <VStack
        padding={10}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
        widgetBackground={palette.bg}
      >
        <CountdownGridView
          items={data.countdowns}
          layout={settings.countdownLayout}
          family="small"
          palette={palette}
        />
      </VStack>
    )
  }
  return <SmallMonth data={data} palette={palette} />
}
