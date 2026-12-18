// 大号小组件（7 种样式）：月历（支持翻月）、黄历、周历、综合、简约（支持翻月）、水印、倒数日
import { Capsule, HStack, Image, Rectangle, Spacer, Text, VStack, ZStack } from 'scripting'
import type { Color, ShapeStyle } from 'scripting'
import { COUNTDOWN_TONES } from '../countdown'
import type { AgendaItem, CalendarData } from '../data'
import { addDays, diffDays, pad2, WEEKDAY_NAMES } from '../lunar'
import type { CalendarSettings, LargeStyleId } from '../settings'
import {
  BackTodayButton,
  CalendarHeaderRow,
  CountdownGridView,
  MonthFlipButtons,
  WeekGridRow,
  WeekTitlesRow,
  YearMonthTitle
} from './CalendarPieces'
import {
  AVOID_COLOR,
  hexWithAlpha,
  MINIMAL_RED,
  SUIT_COLOR,
  type WidgetPalette
} from './theme'

const CAPSULE = { type: 'capsule' as const, style: 'continuous' as const }
const RECT = (r: number) => ({ type: 'rect' as const, cornerRadius: r, style: 'continuous' as const })

/** 1. 大号 · 月历（支持右上角交互翻月 < / > 与 回今天；可选在今天所在周下方显示本周 7 天天气，底部显示带 Event 标记的日程） */
function LargeMonth(props: {
  data: CalendarData
  settings: CalendarSettings
  palette: WidgetPalette
}) {
  const { data, settings, palette: P } = props
  const shadowProp = P.textShadow ? { shadow: P.textShadow } : {}
  const weeks = data.monthWeeks
  const dense = weeks.length >= 6
  const showWeather = settings.largeMonthShowWeather
  const showEvents = settings.largeMonthShowEvents
  const hasTodayWeek = showWeather && weeks.some(w => w.some(d => d.isToday))
  const extraCount = (hasTodayWeek ? 1 : 0) + (showEvents ? 1 : 0)

  // 按已选扩展项数量等比例缩放字号与间距；未选任何扩展时保持原始大号尺寸
  const titleSize = extraCount === 2 ? 20 : extraCount === 1 ? 21.5 : 23
  const padV = extraCount === 2 ? 9 : extraCount === 1 ? 10 : dense ? 10 : 12
  const numSize =
    extraCount === 2
      ? dense
        ? 15
        : 16.5
      : extraCount === 1
        ? dense
          ? 16
          : 18
        : dense
          ? 18
          : 19.5
  const subSize =
    extraCount === 2
      ? dense
        ? 8
        : 8.5
      : extraCount === 1
        ? dense
          ? 8.5
          : 9
        : dense
          ? 9.5
          : 10
  const rowSpacing =
    extraCount === 2
      ? dense
        ? 0.5
        : 2
      : extraCount === 1
        ? dense
          ? 1
          : 3.5
        : dense
          ? 1.5
          : 5
  const ultraCompact = extraCount === 2 || (extraCount === 1 && dense)

  const fc = data.forecast && !('error' in data.forecast) ? data.forecast : null
  const weatherErr =
    data.forecast && 'error' in data.forecast ? data.forecast.error : null
  const shownAgenda: AgendaItem[] = showEvents ? data.agenda.slice(0, 2) : []

  return (
    <VStack
      alignment="leading"
      spacing={0}
      padding={{ horizontal: 12, vertical: padV }}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={P.bg}
    >
      <CalendarHeaderRow data={data} palette={P} titleSize={titleSize} monthButtons />

      <VStack
        padding={{ top: extraCount > 0 ? 5 : dense ? 5 : 8, bottom: extraCount > 0 ? 2 : dense ? 3 : 4 }}
        frame={{ maxWidth: 'infinity' }}
      >
        <WeekTitlesRow
          titles={data.weekTitles}
          palette={P}
          fontSize={extraCount === 2 ? 10 : extraCount === 1 ? 10.5 : 11.5}
        />
      </VStack>

      <VStack
        spacing={rowSpacing}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      >
        {weeks.map((week, wIdx) => {
          const isTodayWeek = showWeather && week.some(d => d.isToday)
          return (
            <VStack key={`lm-w-${wIdx}`} spacing={isTodayWeek ? 2.5 : 0} frame={{ maxWidth: 'infinity' }}>
              <WeekGridRow
                week={week}
                palette={P}
                numSize={numSize}
                subSize={subSize}
                fillToday
                fadeOutside
                compact={dense || extraCount >= 1}
                ultraCompact={ultraCompact}
              />

              {/* 可选：今天所在周下方对齐 7 列的本周每日天气（图标 + 温度，已过去天数轻微变淡） */}
              {isTodayWeek ? (
                fc ? (
                  <HStack
                    alignment="center"
                    spacing={0}
                    padding={{ vertical: 2.5 }}
                    frame={{ maxWidth: 'infinity' }}
                    background={P.surface}
                    clipShape={RECT(9)}
                  >
                    {week.map(day => {
                      const w = fc.dailyByKey?.[day.key]
                      const isPast = diffDays(day.date, data.today) < 0
                      const emoji = day.isToday ? fc.emoji : (w?.emoji ?? '—')
                      const tempText = w ? `${w.min}/${w.max}°` : '—'
                      return (
                        <VStack
                          key={`lm-wx-${day.key}`}
                          alignment="center"
                          spacing={0.5}
                          padding={{ vertical: 1.5, horizontal: 1 }}
                          frame={{ maxWidth: 'infinity' }}
                          background={
                            day.isToday
                              ? P.clearMode
                                ? P.pillBg
                                : hexWithAlpha(P.accentHex, 0.14)
                              : 'clear'
                          }
                          clipShape={RECT(7)}
                          opacity={isPast ? 0.48 : 1}
                        >
                          <Text font={extraCount === 2 ? 10.5 : 11.5} lineLimit={1}>
                            {emoji}
                          </Text>
                          <Text
                            font={extraCount === 2 ? 8 : 8.5}
                            fontWeight={day.isToday ? 'bold' : 'medium'}
                            foregroundStyle={day.isToday ? P.accent : P.secondary}
                            monospacedDigit
                            lineLimit={1}
                            minScaleFactor={0.62}
                            {...shadowProp}
                          >
                            {tempText}
                          </Text>
                        </VStack>
                      )
                    })}
                  </HStack>
                ) : (
                  <HStack
                    alignment="center"
                    spacing={5}
                    padding={{ horizontal: 9, vertical: 4 }}
                    frame={{ maxWidth: 'infinity' }}
                    background={P.surface}
                    clipShape={RECT(8)}
                  >
                    <Text font={10} foregroundStyle={P.secondary} lineLimit={1}>
                      ☁️ {weatherErr || '请在设置中授权定位或选择城市以显示本周天气'}
                    </Text>
                  </HStack>
                )
              ) : null}
            </VStack>
          )
        })}
      </VStack>

      {/* 可选：底部紧凑日程区域（顶部统一 Event 标记，下方仅显示日程名称 + 持续时间，不显示邮箱） */}
      {showEvents ? (
        <VStack
          alignment="leading"
          spacing={3.5}
          padding={{ top: 5 }}
          frame={{ maxWidth: 'infinity' }}
        >
          <HStack alignment="center" spacing={5} frame={{ maxWidth: 'infinity' }}>
            <Capsule
              fill={P.clearMode ? P.primary : P.accent}
              frame={{ width: 3, height: 11 }}
            />
            <Text
              font={10}
              fontWeight="bold"
              foregroundStyle={P.secondary}
              lineLimit={1}
              layoutPriority={1}
              {...shadowProp}
            >
              Event
            </Text>
            <Rectangle fill={P.divider} frame={{ maxWidth: 'infinity', height: 1 }} />
          </HStack>
          {shownAgenda.length > 0 ? (
            shownAgenda.map((ev, idx) => (
              <HStack
                key={`lm-ev-${idx}-${ev.title}`}
                alignment="center"
                spacing={6}
                padding={{ horizontal: 8, vertical: 3.5 }}
                frame={{ maxWidth: 'infinity' }}
                background={P.surface}
                clipShape={RECT(8)}
              >
                <Capsule
                  fill={P.clearMode ? P.secondary : (ev.color as Color)}
                  frame={{ width: 3, height: 13 }}
                />
                <Text
                  font={11.5}
                  fontWeight="semibold"
                  foregroundStyle={P.primary}
                  lineLimit={1}
                  minScaleFactor={0.75}
                  {...shadowProp}
                >
                  {ev.title}
                </Text>
                <Spacer minLength={4} />
                <Text
                  font={10.5}
                  fontWeight="medium"
                  foregroundStyle={P.secondary}
                  monospacedDigit
                  lineLimit={1}
                  layoutPriority={1}
                  {...shadowProp}
                >
                  {ev.dayText ? `${ev.dayText} ` : ''}
                  {ev.durationText}
                </Text>
              </HStack>
            ))
          ) : (
            <HStack alignment="center" padding={{ vertical: 2 }} frame={{ maxWidth: 'infinity' }}>
              <Spacer />
              <Text font={10.5} foregroundStyle={P.secondary}>
                近期没有日程
              </Text>
              <Spacer />
            </HStack>
          )}
        </VStack>
      ) : null}
    </VStack>
  )
}

/** 2 & 3. 大号 · 黄历 / 周历（日期头 + 可选本周日历 + 干支宜忌 + 节气节日 + 倒数日与日程卡） */
function LargeAlmanac(props: {
  data: CalendarData
  settings: CalendarSettings
  palette: WidgetPalette
  withWeek: boolean
}) {
  const { data, settings, palette: P, withWeek } = props
  const shadowProp = P.textShadow ? { shadow: P.textShadow } : {}
  const info = data.todayInfo
  const showAlmanac = settings.showAlmanac
  const nextCountdown =
    data.countdowns.find(c => c.days >= 0) ?? data.countdowns[0] ?? null
  const baseMax = withWeek ? (nextCountdown ? 1 : 2) : nextCountdown ? 2 : 3
  const maxAgenda = showAlmanac ? baseMax : baseMax + 2
  const shownAgenda: AgendaItem[] = data.agenda.slice(0, maxAgenda)

  const cardBg: ShapeStyle = P.clearMode
    ? P.surface
    : hexWithAlpha(P.accentHex, P.isTransparent ? 0.14 : 0.05)
  const cardBorder = P.clearMode ? P.cardBorder : hexWithAlpha(P.accentHex, 0.16)

  const upcomingItems = [
    data.upcoming.festival
      ? {
          name: data.upcoming.festival.name,
          days: data.upcoming.festival.days,
          color: P.festival
        }
      : null,
    data.upcoming.term
      ? {
          name: data.upcoming.term.name,
          days: data.upcoming.term.days,
          color: P.term
        }
      : null
  ].filter(Boolean) as Array<{ name: string; days: number; color: any }>

  return (
    <VStack
      alignment="leading"
      spacing={0}
      padding={{ horizontal: 13, vertical: withWeek ? 10 : 12 }}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={P.bg}
    >
      {/* 顶部大日期头 */}
      <HStack alignment="lastTextBaseline" spacing={6} frame={{ maxWidth: 'infinity' }}>
        <Text
          font={withWeek ? 38 : 42}
          fontWeight="black"
          fontDesign="rounded"
          foregroundStyle={P.accent}
          monospacedDigit
          lineLimit={1}
          {...shadowProp}
        >
          {pad2(data.today.getDate())}
        </Text>
        <YearMonthTitle date={data.today} size={16.5} palette={P} />
        <Text font={14} fontWeight="bold" foregroundStyle={P.primary} lineLimit={1} {...shadowProp}>
          {data.weekdayText}
        </Text>
        <Spacer minLength={4} />
        <Text
          font={11.5}
          foregroundStyle={P.secondary}
          lineLimit={1}
          minScaleFactor={0.75}
          {...shadowProp}
        >
          {info.lunarText} · 第{data.weekNumber}周
        </Text>
      </HStack>

      {/* 周历模式：插入本周 7 天 */}
      {withWeek ? (
        <VStack spacing={3} padding={{ top: 5, bottom: 5 }} frame={{ maxWidth: 'infinity' }}>
          <Rectangle fill={P.divider} frame={{ maxWidth: 'infinity', height: 1 }} />
          <WeekTitlesRow titles={data.weekTitles} palette={P} fontSize={10.5} />
          <WeekGridRow
            week={data.weeks(1)[0]}
            palette={P}
            numSize={18}
            subSize={9.5}
            fillToday
            compact
          />
        </VStack>
      ) : (
        <VStack padding={{ top: 7, bottom: 7 }} frame={{ maxWidth: 'infinity' }}>
          <Rectangle fill={P.divider} frame={{ maxWidth: 'infinity', height: 1 }} />
        </VStack>
      )}

      {/* 干支 + 宜 + 忌（受统一黄历开关控制） + 近期节日节气 */}
      <VStack alignment="leading" spacing={withWeek ? 4 : 6} frame={{ maxWidth: 'infinity' }}>
        {showAlmanac ? (
          <>
            <HStack alignment="center" spacing={6} frame={{ maxWidth: 'infinity' }}>
              {info.sgHoliday ? (
                <>
                  <Text
                    font={12}
                    fontWeight="bold"
                    foregroundStyle={P.sgHoliday}
                    lineLimit={1}
                  >
                    sg {info.sgHoliday.shortName}
                  </Text>
                  <Text font={11} foregroundStyle={P.secondary} opacity={0.6}>
                    |
                  </Text>
                </>
              ) : info.hkHoliday ? (
                <>
                  <Text
                    font={12}
                    fontWeight="bold"
                    foregroundStyle={P.hkHoliday}
                    lineLimit={1}
                  >
                    hk {info.hkHoliday.shortName}
                  </Text>
                  <Text font={11} foregroundStyle={P.secondary} opacity={0.6}>
                    |
                  </Text>
                </>
              ) : info.sub && info.subKind !== 'lunar' ? (
                <>
                  <Text
                    font={12.5}
                    fontWeight="semibold"
                    foregroundStyle={info.subKind === 'term' ? P.term : P.festival}
                    lineLimit={1}
                  >
                    {info.sub}
                  </Text>
                  <Text font={11} foregroundStyle={P.secondary} opacity={0.6}>
                    |
                  </Text>
                </>
              ) : null}
              <Text
                font={12.5}
                fontWeight="medium"
                foregroundStyle={P.primary}
                lineLimit={1}
                minScaleFactor={0.75}
                {...shadowProp}
              >
                {info.ganzhiText || info.yearText}
              </Text>
              <Spacer minLength={0} />
            </HStack>

            {/* 宜 */}
            <HStack alignment="center" spacing={7} frame={{ maxWidth: 'infinity' }}>
              <ZStack
                frame={{ width: 16, height: 16 }}
                background={P.clearMode ? P.pillBg : SUIT_COLOR}
                clipShape={RECT(4)}
              >
                <Text font={10} fontWeight="bold" foregroundStyle={P.clearMode ? P.primary : '#FFFFFF'}>
                  宜
                </Text>
              </ZStack>
              <Text
                font={12.5}
                foregroundStyle={P.primary}
                lineLimit={1}
                {...shadowProp}
              >
                {info.suit.length > 0 ? info.suit.join(' ') : '诸事平顺'}
              </Text>
              <Spacer minLength={0} />
            </HStack>

            {/* 忌 */}
            <HStack alignment="center" spacing={7} frame={{ maxWidth: 'infinity' }}>
              <ZStack
                frame={{ width: 16, height: 16 }}
                background={P.clearMode ? P.pillBg : AVOID_COLOR}
                clipShape={RECT(4)}
              >
                <Text font={10} fontWeight="bold" foregroundStyle={P.clearMode ? P.primary : '#FFFFFF'}>
                  忌
                </Text>
              </ZStack>
              <Text
                font={12.5}
                foregroundStyle={P.primary}
                lineLimit={1}
                {...shadowProp}
              >
                {info.avoid.length > 0 ? info.avoid.join(' ') : '—'}
              </Text>
              <Spacer minLength={0} />
            </HStack>
          </>
        ) : null}

        {/* 近期节日 / 节气 */}
        {upcomingItems.length > 0 ? (
          <HStack alignment="center" spacing={10} padding={{ top: 1 }} frame={{ maxWidth: 'infinity' }}>
            {upcomingItems.map(u => (
              <HStack key={u.name} alignment="center" spacing={6} frame={{ maxWidth: 'infinity' }}>
                <Capsule fill={u.color} frame={{ width: 3, height: 12 }} />
                <Text font={12} fontWeight="semibold" foregroundStyle={u.color} lineLimit={1}>
                  {u.name}
                </Text>
                <Text font={12} foregroundStyle={P.primary} monospacedDigit lineLimit={1} {...shadowProp}>
                  {u.days === 0 ? '今天' : `${u.days}天后`}
                </Text>
                <Spacer minLength={0} />
              </HStack>
            ))}
          </HStack>
        ) : null}
      </VStack>

      {nextCountdown || shownAgenda.length === 0 ? (
        <VStack
          padding={{ top: withWeek ? 6 : 9, bottom: withWeek ? 6 : 9 }}
          frame={{ maxWidth: 'infinity' }}
        >
          <Rectangle fill={P.divider} frame={{ maxWidth: 'infinity', height: 1 }} />
        </VStack>
      ) : (
        <Rectangle fill="clear" frame={{ maxWidth: 'infinity', height: withWeek ? 6 : 8 }} />
      )}

      {/* 倒数日 + 日程卡片 */}
      <VStack alignment="leading" spacing={6} frame={{ maxWidth: 'infinity' }}>
        {nextCountdown ? (
          <HStack
            alignment="center"
            spacing={8}
            padding={{ horizontal: 12, vertical: 7 }}
            frame={{ maxWidth: 'infinity' }}
            background={cardBg}
            clipShape={RECT(13)}
            border={{ style: cardBorder, width: 0.8 }}
          >
            <Image
              systemName="hourglass"
              font={12}
              foregroundStyle={P.clearMode ? P.secondary : '#4A7BE8'}
            />
            <Text
              font={13}
              fontWeight="bold"
              foregroundStyle={P.primary}
              lineLimit={1}
              minScaleFactor={0.75}
              {...shadowProp}
            >
              {nextCountdown.name}
            </Text>
            <Spacer minLength={4} />
            <HStack alignment="lastTextBaseline" spacing={2}>
              <Text
                font={16}
                fontWeight="bold"
                fontDesign="rounded"
                foregroundStyle={
                  P.clearMode ? P.primary : (COUNTDOWN_TONES[nextCountdown.kind] as Color)
                }
                monospacedDigit
              >
                {nextCountdown.kind === 'today' ? '今天' : nextCountdown.number}
              </Text>
              {nextCountdown.kind !== 'today' && nextCountdown.unit ? (
                <Text
                  font={10}
                  fontWeight="semibold"
                  foregroundStyle={
                    P.clearMode ? P.secondary : (COUNTDOWN_TONES[nextCountdown.kind] as Color)
                  }
                >
                  {nextCountdown.unit}
                </Text>
              ) : null}
            </HStack>
          </HStack>
        ) : null}

        {shownAgenda.length > 0 ? (
          <HStack alignment="center" spacing={5} frame={{ maxWidth: 'infinity' }}>
            <Capsule
              fill={P.clearMode ? P.primary : P.accent}
              frame={{ width: 3, height: 11 }}
            />
            <Text
              font={10}
              fontWeight="bold"
              foregroundStyle={P.secondary}
              lineLimit={1}
              layoutPriority={1}
              {...shadowProp}
            >
              Event
            </Text>
            <Rectangle fill={P.divider} frame={{ maxWidth: 'infinity', height: 1 }} />
          </HStack>
        ) : null}

        {shownAgenda.map((ev, idx) => (
          <HStack
            key={`ag-${idx}-${ev.title}`}
            alignment="center"
            spacing={9}
            padding={{ horizontal: 12, vertical: 7 }}
            frame={{ maxWidth: 'infinity' }}
            background={cardBg}
            clipShape={RECT(13)}
            border={{ style: cardBorder, width: 0.8 }}
          >
            <Capsule
              fill={P.clearMode ? P.secondary : (ev.color as Color)}
              frame={{ width: 3.5, height: 26 }}
            />
            <VStack alignment="leading" spacing={2} frame={{ maxWidth: 'infinity' }}>
              <Text
                font={13}
                fontWeight="bold"
                foregroundStyle={P.primary}
                lineLimit={1}
                {...shadowProp}
              >
                {ev.title}
              </Text>
              <HStack spacing={6} alignment="center">
                {ev.dayText ? (
                  <Text
                    font={10}
                    fontWeight="medium"
                    foregroundStyle={P.primary}
                    padding={{ horizontal: 5, vertical: 1 }}
                    background={P.pillBg}
                    clipShape={CAPSULE}
                    lineLimit={1}
                  >
                    {ev.dayText}
                  </Text>
                ) : null}
                <Text
                  font={11.5}
                  fontWeight="medium"
                  foregroundStyle={P.secondary}
                  monospacedDigit
                  lineLimit={1}
                  {...shadowProp}
                >
                  {ev.durationText}
                </Text>
              </HStack>
            </VStack>
            <Spacer minLength={0} />
          </HStack>
        ))}

        {!nextCountdown && shownAgenda.length === 0 ? (
          <HStack alignment="center" frame={{ maxWidth: 'infinity' }} padding={{ top: 10 }}>
            <Spacer />
            <Text font={12} foregroundStyle={P.secondary}>
              近期没有日程
            </Text>
            <Spacer />
          </HStack>
        ) : null}
      </VStack>

      <Spacer minLength={0} />
    </VStack>
  )
}

/** 4. 大号 · 综合（青琥珀渐变仪表盘：年月日程 + 大日期问候 + 本周日历 + 5 日天气预报） */
function LargeCombo(props: {
  data: CalendarData
  settings: CalendarSettings
  palette: WidgetPalette
}) {
  const { data, palette: P } = props
  const today = data.today
  const hour = data.now.getHours()
  const greeting =
    hour < 6
      ? '夜深了'
      : hour < 11
        ? '早上好'
        : hour < 14
          ? '中午好'
          : hour < 18
            ? '下午好'
            : '晚上好'

  const comboBg: ShapeStyle = P.isTransparent
    ? ('clear' as Color as ShapeStyle)
    : {
        gradient: [
          { color: '#12303B' as Color, location: 0 },
          { color: '#1F5562' as Color, location: 0.45 },
          { color: '#2C6670' as Color, location: 0.72 },
          { color: '#8A5530' as Color, location: 1 }
        ],
        startPoint: { x: 0, y: 0 },
        endPoint: { x: 1, y: 1 }
      }

  const gold = '#F2B93B' as Color
  const soft = 'rgba(255, 255, 255, 0.74)' as Color

  // 近期日程（无日程时自动展示最近的节日/节气）
  const fallbackEvents = [data.upcoming.festival, data.upcoming.term]
    .filter(Boolean)
    .map(item => {
      const d = addDays(today, item!.days)
      return {
        title: item!.name,
        color: '#F2B93B',
        detail: `${pad2(d.getMonth() + 1)}/${pad2(d.getDate())} 周${WEEKDAY_NAMES[d.getDay()]} · ${item!.days === 0 ? '今天' : `${item!.days}天后`}`
      }
    })

  const topEvents =
    data.agenda.length > 0
      ? data.agenda.slice(0, 2).map(ev => ({
          title: ev.title,
          color: ev.color,
          detail: [ev.dayText || '今天', ev.durationText].filter(Boolean).join(' · ')
        }))
      : fallbackEvents

  const week = data.weeks(1)[0]
  const fc = data.forecast && !('error' in data.forecast) ? data.forecast : null

  return (
    <VStack
      alignment="leading"
      spacing={0}
      padding={{ horizontal: 14, vertical: 12 }}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={comboBg}
    >
      {/* 上半部分：左年月+日程，右大号日期+农历问候 */}
      <HStack alignment="top" spacing={10} frame={{ maxWidth: 'infinity' }}>
        <VStack alignment="leading" spacing={4} frame={{ maxWidth: 'infinity' }}>
          <HStack alignment="center" spacing={6}>
            <Capsule fill="#3D6BF0" frame={{ width: 3.5, height: 14 }} />
            <Text font={17} fontWeight="bold" foregroundStyle="#FFFFFF">
              {today.getMonth() + 1}月
            </Text>
            <Text font={17} fontWeight="bold" foregroundStyle={gold} monospacedDigit>
              {today.getFullYear()}.
            </Text>
          </HStack>

          <HStack alignment="center" spacing={5} frame={{ maxWidth: 'infinity' }}>
            <Capsule fill="#A855F7" frame={{ width: 3, height: 11 }} />
            <Text font={10} fontWeight="bold" foregroundStyle={soft} lineLimit={1} layoutPriority={1}>
              Event
            </Text>
            <Rectangle fill="rgba(255,255,255,0.16)" frame={{ maxWidth: 'infinity', height: 1 }} />
          </HStack>

          <VStack alignment="leading" spacing={4} padding={{ top: 2 }}>
            {topEvents.map((ev, i) => (
              <HStack key={`ce-${i}`} alignment="center" spacing={5}>
                <Capsule fill={ev.color as Color} frame={{ width: 2.5, height: 22 }} />
                <VStack alignment="leading" spacing={0.5}>
                  <Text font={11.5} fontWeight="semibold" foregroundStyle="#FFFFFF" lineLimit={1}>
                    {ev.title}
                  </Text>
                  <Text font={9.5} foregroundStyle={soft} lineLimit={1} minScaleFactor={0.75}>
                    {ev.detail}
                  </Text>
                </VStack>
              </HStack>
            ))}
          </VStack>
        </VStack>

        {/* 右上：大号日期 + 问候语 */}
        <VStack alignment="trailing" spacing={2} frame={{ width: 112 }}>
          <Text
            font={48}
            fontWeight="black"
            fontDesign="rounded"
            foregroundStyle="#FFFFFF"
            monospacedDigit
            lineLimit={1}
          >
            {pad2(today.getDate())}
          </Text>
          <Text font={12} fontWeight="semibold" foregroundStyle={gold} lineLimit={1}>
            {data.weekdayText} · {greeting}
          </Text>
          <Text font={11} foregroundStyle={soft} lineLimit={1}>
            {data.todayInfo.lunarText}
          </Text>
        </VStack>
      </HStack>

      <VStack padding={{ top: 8, bottom: 7 }} frame={{ maxWidth: 'infinity' }}>
        <Rectangle fill="rgba(255,255,255,0.16)" frame={{ maxWidth: 'infinity', height: 1 }} />
      </VStack>

      {/* 中间：本周日历 */}
      <VStack spacing={3} frame={{ maxWidth: 'infinity' }}>
        <HStack spacing={0} frame={{ maxWidth: 'infinity' }}>
          {data.weekTitles.map(t => (
            <Text
              key={`cb-t-${t.text}`}
              font={10}
              fontWeight="semibold"
              foregroundStyle={t.weekend ? gold : soft}
              frame={{ maxWidth: 'infinity' }}
              multilineTextAlignment="center"
            >
              {t.text}
            </Text>
          ))}
        </HStack>
        <HStack spacing={0} frame={{ maxWidth: 'infinity' }}>
          {week.map(day => (
            <VStack
              key={`cb-d-${day.key}`}
              alignment="center"
              spacing={1}
              padding={{ vertical: 3 }}
              frame={{ maxWidth: 'infinity' }}
              background={day.isToday ? 'rgba(242, 185, 59, 0.28)' : 'clear'}
              clipShape={RECT(8)}
            >
              <Text
                font={16}
                fontWeight={day.isToday ? 'heavy' : 'semibold'}
                fontDesign="rounded"
                foregroundStyle={day.isToday ? gold : '#FFFFFF'}
                monospacedDigit
              >
                {day.day}
              </Text>
              <Text font={9} foregroundStyle={day.isToday ? '#FFFFFF' : soft} lineLimit={1}>
                {day.sub}
              </Text>
            </VStack>
          ))}
        </HStack>
      </VStack>

      <Spacer minLength={8} />

      {/* 底部：Open-Meteo 5 日天气面板（未获取定位时退化为今日摘要面板） */}
      {fc ? (
        <VStack
          alignment="leading"
          spacing={7}
          padding={{ horizontal: 11, vertical: 9 }}
          frame={{ maxWidth: 'infinity' }}
          background="rgba(255, 255, 255, 0.10)"
          clipShape={RECT(14)}
        >
          <HStack alignment="center" frame={{ maxWidth: 'infinity' }}>
            <Text font={13} fontWeight="bold" foregroundStyle={gold} lineLimit={1}>
              {fc.emoji} {fc.location} · {fc.skyText}
            </Text>
            <Spacer />
            <Text
              font={20}
              fontWeight="heavy"
              fontDesign="rounded"
              foregroundStyle={gold}
              monospacedDigit
            >
              {fc.currentTemp}°
            </Text>
          </HStack>

          <HStack spacing={4} frame={{ maxWidth: 'infinity' }}>
            {fc.days.slice(0, 5).map(d => (
              <VStack key={d.label} alignment="center" spacing={2} frame={{ maxWidth: 'infinity' }}>
                <Text font={9.5} foregroundStyle={soft} lineLimit={1}>
                  {d.weekday}
                </Text>
                <Text font={13}>{d.emoji}</Text>
                <HStack spacing={2}>
                  <Text font={9.5} fontWeight="semibold" foregroundStyle="#7CC4FF" monospacedDigit>
                    {d.min}°
                  </Text>
                  <Text font={9.5} fontWeight="semibold" foregroundStyle="#FF6B57" monospacedDigit>
                    {d.max}°
                  </Text>
                </HStack>
              </VStack>
            ))}
          </HStack>
        </VStack>
      ) : (
        <VStack
          alignment="leading"
          spacing={5}
          padding={{ horizontal: 11, vertical: 9 }}
          frame={{ maxWidth: 'infinity' }}
          background="rgba(255, 255, 255, 0.10)"
          clipShape={RECT(14)}
        >
          <HStack alignment="center" frame={{ maxWidth: 'infinity' }}>
            <Text font={11.5} fontWeight="semibold" foregroundStyle={gold} lineLimit={1}>
              {props.settings.showAlmanac
                ? data.todayInfo.ganzhiText || data.todayInfo.yearText
                : `农历${data.todayInfo.lunarText}`}
            </Text>
            <Spacer />
            <Text font={10} foregroundStyle={soft} lineLimit={1}>
              授权定位即可显天气
            </Text>
          </HStack>
          {props.settings.showAlmanac ? (
            <>
              <Text font={11} foregroundStyle="#FFFFFF" lineLimit={1}>
                宜：{data.todayInfo.suit.length > 0 ? data.todayInfo.suit.join(' ') : '诸事平顺'}
              </Text>
              <Text font={11} foregroundStyle={soft} lineLimit={1}>
                忌：{data.todayInfo.avoid.length > 0 ? data.todayInfo.avoid.join(' ') : '—'}
              </Text>
            </>
          ) : (
            <Text font={11} foregroundStyle="#FFFFFF" lineLimit={1}>
              下一假期：{data.nextHoliday.name}（
              {data.nextHoliday.days === 0 ? '今天' : `${data.nextHoliday.days}天后`}）
            </Text>
          )}
        </VStack>
      )}
    </VStack>
  )
}

/** 5. 大号 · 简约（粗圆年月 + 红色斜杠与今日下划线 + 交互翻月） */
function LargeMinimal(props: {
  data: CalendarData
  settings: CalendarSettings
  palette: WidgetPalette
}) {
  const { data, settings, palette: P } = props
  const shadowProp = P.textShadow ? { shadow: P.textShadow } : {}
  const monthDate = data.viewMonth ?? data.today
  const red = P.clearMode ? P.primary : MINIMAL_RED
  const weeks = data.monthWeeks
  const dense = weeks.length >= 6
  const lunarTitle = settings.showAlmanac
    ? [data.todayInfo.yearText, data.todayInfo.lunarMonth].filter(Boolean).join(' ')
    : data.todayInfo.lunarText

  return (
    <VStack
      alignment="leading"
      spacing={0}
      padding={{ horizontal: 14, vertical: dense ? 11 : 13 }}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={P.bg}
    >
      <HStack alignment="center" spacing={6} frame={{ maxWidth: 'infinity' }}>
        <YearMonthTitle date={monthDate} size={27} palette={P} slashColor={red} />
        <Spacer minLength={4} />
        {data.viewMonth ? (
          <BackTodayButton palette={P} accentHex="#DC5760" accentColor={red} />
        ) : (
          <Text
            font={11.5}
            fontWeight="medium"
            foregroundStyle={P.secondary}
            lineLimit={1}
            minScaleFactor={0.75}
            {...shadowProp}
          >
            {lunarTitle}
          </Text>
        )}
        <MonthFlipButtons palette={P} buttonSize={22} color={red} />
      </HStack>

      <VStack padding={{ top: dense ? 7 : 10, bottom: 4 }} frame={{ maxWidth: 'infinity' }}>
        <WeekTitlesRow titles={data.weekTitles} palette={P} fontSize={11.5} weekendAsSub />
      </VStack>

      <VStack spacing={dense ? 2 : 6} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
        {weeks.map((week, wIdx) => (
          <HStack key={`min-w-${wIdx}`} alignment="center" spacing={0} frame={{ maxWidth: 'infinity' }}>
            {week.map(day => {
              if (!day.inMonth) {
                return <VStack key={day.key} frame={{ maxWidth: 'infinity', height: dense ? 34 : 38 }} />
              }
              const isPast = diffDays(day.date, data.today) < 0
              const badge = day.badgeText
              const isRegionBadge = day.badgeKind === 'sg' || day.badgeKind === 'hk'
              const badgeColor =
                day.badgeKind === 'sg'
                  ? P.sgHoliday
                  : day.badgeKind === 'hk'
                    ? P.hkHoliday
                    : day.badgeKind === 'cn_rest'
                      ? red
                      : P.secondary
              const numColor =
                day.badgeKind === 'sg'
                  ? P.sgHoliday
                  : day.badgeKind === 'hk'
                    ? P.hkHoliday
                    : isPast
                      ? P.secondary
                      : P.primary

              return (
                <VStack
                  key={day.key}
                  alignment="center"
                  spacing={1.5}
                  frame={{ maxWidth: 'infinity', height: dense ? 34 : 38 }}
                >
                  <ZStack alignment="topTrailing">
                    <Text
                      font={day.isToday ? 21 : 18}
                      fontWeight={day.isToday ? 'black' : 'semibold'}
                      fontDesign="rounded"
                      foregroundStyle={numColor}
                      opacity={isPast && !isRegionBadge ? 0.55 : 1}
                      monospacedDigit
                      padding={{ horizontal: badge ? (isRegionBadge ? 7.5 : 6) : 2 }}
                      {...shadowProp}
                    >
                      {day.day}
                    </Text>
                    {badge ? (
                      <Text
                        font={isRegionBadge ? 6.5 : 7}
                        fontWeight="bold"
                        foregroundStyle={badgeColor}
                        opacity={isPast ? 0.65 : 1}
                        lineLimit={1}
                      >
                        {badge}
                      </Text>
                    ) : null}
                  </ZStack>
                  {day.isToday ? (
                    <Capsule fill={red} frame={{ width: 18, height: 2.5 }} />
                  ) : (
                    <Text
                      font={9.5}
                      foregroundStyle={
                        day.subKind === 'sg'
                          ? P.sgHoliday
                          : day.subKind === 'hk'
                            ? P.hkHoliday
                            : P.secondary
                      }
                      opacity={isPast && !isRegionBadge ? 0.5 : 0.88}
                      lineLimit={1}
                      minScaleFactor={0.68}
                      {...shadowProp}
                    >
                      {isRegionBadge ? day.sub : day.lunarDay}
                    </Text>
                  )}
                </VStack>
              )
            })}
          </HStack>
        ))}
      </VStack>
    </VStack>
  )
}

/** 6. 大号 · 水印（居中超大蓝色月份水印 + 整月日历 + 蓝色今日边框） */
function LargeWatermark(props: {
  data: CalendarData
  palette: WidgetPalette
}) {
  const { data, palette: P } = props
  const weeks = data.monthWeeks
  const dense = weeks.length >= 6

  return (
    <ZStack
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={P.bg}
    >
      <Text
        font={205}
        fontWeight="black"
        fontDesign="rounded"
        foregroundStyle={P.watermarkBlue}
        opacity={P.isTransparent ? 0.14 : 0.095}
        monospacedDigit
        allowsHitTesting={false}
      >
        {String(data.today.getMonth() + 1)}
      </Text>

      <VStack
        alignment="leading"
        spacing={0}
        padding={{ horizontal: 11, vertical: dense ? 10 : 13 }}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      >
        <WeekTitlesRow titles={data.weekTitles} palette={P} fontSize={12} />
        <Spacer minLength={dense ? 4 : 7} />
        <VStack spacing={dense ? 2.5 : 7} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
          {weeks.map((week, wIdx) => (
            <WeekGridRow
              key={`lwm-w-${wIdx}`}
              week={week}
              palette={P}
              numSize={dense ? 18 : 19}
              subSize={9.5}
              fadeOutside
              watermarkStyle
              compact={dense}
            />
          ))}
        </VStack>
      </VStack>
    </ZStack>
  )
}

export function LargeLayout(props: {
  style: LargeStyleId
  data: CalendarData
  settings: CalendarSettings
  palette: WidgetPalette
}) {
  const { style, data, settings, palette } = props

  if (style === 'day') {
    return <LargeAlmanac data={data} settings={settings} palette={palette} withWeek={false} />
  }
  if (style === 'week') {
    return <LargeAlmanac data={data} settings={settings} palette={palette} withWeek />
  }
  if (style === 'combo') {
    return <LargeCombo data={data} settings={settings} palette={palette} />
  }
  if (style === 'minimal') return <LargeMinimal data={data} settings={settings} palette={palette} />
  if (style === 'watermark') {
    return <LargeWatermark data={data} palette={palette} />
  }
  if (style === 'countdown') {
    return (
      <VStack
        padding={12}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
        widgetBackground={palette.bg}
      >
        <CountdownGridView
          items={data.countdowns}
          layout={settings.countdownLayout}
          family="large"
          palette={palette}
        />
      </VStack>
    )
  }
  return <LargeMonth data={data} settings={settings} palette={palette} />
}
