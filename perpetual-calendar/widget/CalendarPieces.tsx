// 万年历小组件通用构建块：年月标题、翻月按钮、星期行、日期行、天气条、节日卡、倒数日三排版
import { Button, HStack, Image, Spacer, Text, VStack, ZStack } from 'scripting'
import type { Color } from 'scripting'
import {
  CalendarNextMonthIntent,
  CalendarPrevMonthIntent,
  CalendarTodayIntent
} from '../app_intents'
import {
  COUNTDOWN_GRADIENTS,
  COUNTDOWN_SYMBOLS,
  COUNTDOWN_TONES,
  countdownDisplay,
  type ComputedCountdown
} from '../countdown'
import type { CalendarData, DayCell, WeatherDay } from '../data'
import { pad2 } from '../lunar'
import type { CountdownLayoutId } from '../settings'
import {
  CARD_GREEN,
  hexWithAlpha,
  WEATHER_BAR_COLOR,
  type WidgetPalette
} from './theme'

const CAPSULE = { type: 'capsule' as const, style: 'continuous' as const }
const RECT = (r: number) => ({ type: 'rect' as const, cornerRadius: r, style: 'continuous' as const })

/** 年月标题：「2026/12」斜杠为主题色 */
export function YearMonthTitle(props: {
  date: Date
  size: number
  palette: WidgetPalette
  slashColor?: Color
}) {
  const P = props.palette
  const shadowProp = P.textShadow ? { shadow: P.textShadow } : {}
  return (
    <HStack alignment="firstTextBaseline" spacing={1}>
      <Text
        font={props.size}
        fontWeight="heavy"
        fontDesign="rounded"
        foregroundStyle={P.primary}
        monospacedDigit
        lineLimit={1}
        {...shadowProp}
      >
        {String(props.date.getFullYear())}
      </Text>
      <Text
        font={props.size}
        fontWeight="heavy"
        foregroundStyle={props.slashColor ?? P.accent}
        lineLimit={1}
        {...shadowProp}
      >
        /
      </Text>
      <Text
        font={props.size}
        fontWeight="heavy"
        fontDesign="rounded"
        foregroundStyle={P.primary}
        monospacedDigit
        lineLimit={1}
        {...shadowProp}
      >
        {pad2(props.date.getMonth() + 1)}
      </Text>
    </HStack>
  )
}

/** 翻月按钮组（上一月 / 下一月） */
export function MonthFlipButtons(props: {
  palette: WidgetPalette
  buttonSize?: number
  color?: Color
}) {
  const P = props.palette
  const side = props.buttonSize ?? 22
  const bg = props.color ?? P.accent
  const fg = P.todayText

  return (
    <HStack alignment="center" spacing={7}>
      <Button intent={CalendarPrevMonthIntent(undefined)} buttonStyle="plain">
        <ZStack frame={{ width: side, height: side }} background={bg} clipShape={CAPSULE}>
          <Image
            systemName="chevron.left"
            font={side * 0.45}
            fontWeight="bold"
            foregroundStyle={fg}
          />
        </ZStack>
      </Button>
      <Button intent={CalendarNextMonthIntent(undefined)} buttonStyle="plain">
        <ZStack frame={{ width: side, height: side }} background={bg} clipShape={CAPSULE}>
          <Image
            systemName="chevron.right"
            font={side * 0.45}
            fontWeight="bold"
            foregroundStyle={fg}
          />
        </ZStack>
      </Button>
    </HStack>
  )
}

/** 回今天胶囊按钮 */
export function BackTodayButton(props: {
  palette: WidgetPalette
  accentHex?: string
  accentColor?: Color
}) {
  const P = props.palette
  const hex = props.accentHex ?? P.accentHex
  const color = props.accentColor ?? P.accent
  return (
    <Button intent={CalendarTodayIntent(undefined)} buttonStyle="plain">
      <Text
        font={11}
        fontWeight="semibold"
        foregroundStyle={color}
        padding={{ horizontal: 8, vertical: 3 }}
        background={P.clearMode ? P.pillBg : hexWithAlpha(hex, 0.15)}
        clipShape={CAPSULE}
        lineLimit={1}
      >
        回今天
      </Text>
    </Button>
  )
}

/** 日历顶栏：「2026/12 18 十一月初十」 + 可选交互翻月按钮 */
export function CalendarHeaderRow(props: {
  data: CalendarData
  palette: WidgetPalette
  titleSize: number
  monthButtons?: boolean
}) {
  const { data, palette: P, titleSize, monthButtons = false } = props
  const shadowProp = P.textShadow ? { shadow: P.textShadow } : {}

  return (
    <HStack alignment="center" spacing={6} frame={{ maxWidth: 'infinity' }}>
      {data.viewMonth ? (
        <>
          <YearMonthTitle date={data.viewMonth} size={titleSize} palette={P} />
          {monthButtons ? <BackTodayButton palette={P} /> : null}
        </>
      ) : (
        <>
          <YearMonthTitle date={data.today} size={titleSize} palette={P} />
          <Text
            font={titleSize}
            fontWeight="heavy"
            fontDesign="rounded"
            foregroundStyle={P.accent}
            monospacedDigit
            lineLimit={1}
            {...shadowProp}
          >
            {pad2(data.today.getDate())}
          </Text>
          <Text
            font={Math.max(11, Math.round(titleSize * 0.62))}
            fontWeight="medium"
            foregroundStyle={P.secondary}
            lineLimit={1}
            minScaleFactor={0.75}
            padding={{ leading: 2 }}
            {...shadowProp}
          >
            {data.todayInfo.lunarText}
          </Text>
        </>
      )}
      <Spacer minLength={4} />
      {monthButtons ? <MonthFlipButtons palette={P} buttonSize={23} /> : null}
    </HStack>
  )
}

/** 星期标题行 */
export function WeekTitlesRow(props: {
  titles: Array<{ text: string; weekend: boolean }>
  palette: WidgetPalette
  fontSize?: number
  weekendAsSub?: boolean
}) {
  const P = props.palette
  const shadowProp = P.textShadow ? { shadow: P.textShadow } : {}
  const fs = props.fontSize ?? 11
  return (
    <HStack alignment="center" spacing={0} frame={{ maxWidth: 'infinity' }}>
      {props.titles.map(t => (
        <Text
          key={t.text}
          font={fs}
          fontWeight="semibold"
          foregroundStyle={
            t.weekend ? (props.weekendAsSub ? P.secondary : P.accent) : P.secondary
          }
          frame={{ maxWidth: 'infinity' }}
          multilineTextAlignment="center"
          lineLimit={1}
          {...shadowProp}
        >
          {t.text}
        </Text>
      ))}
    </HStack>
  )
}

/** 一周的 7 天网格行（支持 sg/hk/休/班 角标、农历/节日/节气着色、今日整格或数字高亮） */
export function WeekGridRow(props: {
  week: DayCell[]
  palette: WidgetPalette
  numSize: number
  subSize: number
  fillToday?: boolean
  fadeOutside?: boolean
  compact?: boolean
  ultraCompact?: boolean
  watermarkStyle?: boolean
}) {
  const {
    week,
    palette: P,
    numSize,
    subSize,
    fillToday = false,
    fadeOutside = false,
    compact = false,
    ultraCompact = false,
    watermarkStyle = false
  } = props
  const shadowProp = P.textShadow ? { shadow: P.textShadow } : {}

  return (
    <HStack alignment="center" spacing={0} frame={{ maxWidth: 'infinity' }}>
      {week.map(day => {
        const opacity = fadeOutside && !day.inMonth ? 0.3 : 1
        const filled = fillToday && day.isToday && !watermarkStyle
        const wmToday = watermarkStyle && day.isToday
        const badge = day.badgeText
        const isRegionBadge = day.badgeKind === 'sg' || day.badgeKind === 'hk'

        const numColor = filled
          ? P.todayText
          : wmToday
            ? P.watermarkBlue
            : day.badgeKind === 'sg'
              ? P.sgHoliday
              : day.badgeKind === 'hk'
                ? P.hkHoliday
                : day.rest
                  ? P.accent
                  : P.primary

        const subColor = filled
          ? P.todayText
          : wmToday
            ? P.watermarkBlue
            : day.subKind === 'sg'
              ? P.sgHoliday
              : day.subKind === 'hk'
                ? P.hkHoliday
                : day.subKind === 'festival'
                  ? P.festival
                  : day.subKind === 'term'
                    ? P.term
                    : P.secondary

        const badgeColor = filled
          ? P.todayText
          : wmToday
            ? P.watermarkBlue
            : day.badgeKind === 'sg'
              ? P.sgHoliday
              : day.badgeKind === 'hk'
                ? P.hkHoliday
                : day.badgeKind === 'cn_rest'
                  ? P.accent
                  : P.secondary

        const cellInner = (
          <VStack
            alignment="center"
            spacing={ultraCompact ? 0.5 : compact ? 1 : 1.5}
            padding={{ vertical: ultraCompact ? 1 : compact ? 2 : 3, horizontal: 1 }}
            frame={{ maxWidth: 'infinity' }}
          >
            {/* 公历日期 + 右上角 sg / hk / 休 / 班 角标 */}
            <ZStack alignment="topTrailing">
              {day.isToday && !filled && !wmToday ? (
                <Text
                  font={numSize}
                  fontWeight="bold"
                  fontDesign="rounded"
                  foregroundStyle={P.todayText}
                  monospacedDigit
                  lineLimit={1}
                  padding={{ horizontal: ultraCompact ? 4 : 5, vertical: ultraCompact ? 0.5 : 1 }}
                  background={P.accent}
                  clipShape={RECT(6)}
                >
                  {day.day}
                </Text>
              ) : (
                <Text
                  font={numSize}
                  fontWeight={day.isToday ? 'bold' : 'semibold'}
                  fontDesign="rounded"
                  foregroundStyle={numColor}
                  monospacedDigit
                  lineLimit={1}
                  padding={{
                    horizontal: badge ? (isRegionBadge ? (ultraCompact ? 6.5 : 7.5) : 6) : 2
                  }}
                  {...shadowProp}
                >
                  {day.day}
                </Text>
              )}
              {badge ? (
                <Text
                  font={ultraCompact ? 5.5 : isRegionBadge ? 6.5 : 7}
                  fontWeight="bold"
                  foregroundStyle={badgeColor}
                  lineLimit={1}
                  minScaleFactor={0.75}
                >
                  {badge}
                </Text>
              ) : null}
            </ZStack>

            {/* 农历 / 节日 / 节气 */}
            <Text
              font={subSize}
              fontWeight={day.subKind === 'lunar' ? 'regular' : 'medium'}
              foregroundStyle={subColor}
              lineLimit={1}
              minScaleFactor={0.6}
              {...shadowProp}
            >
              {day.sub || ' '}
            </Text>
          </VStack>
        )

        if (filled) {
          return (
            <VStack
              key={day.key}
              frame={{ maxWidth: 'infinity' }}
              padding={{ horizontal: 1.5 }}
              opacity={opacity}
            >
              <VStack background={P.accent} clipShape={RECT(9)} frame={{ maxWidth: 'infinity' }}>
                {cellInner}
              </VStack>
            </VStack>
          )
        }

        if (wmToday) {
          return (
            <VStack
              key={day.key}
              frame={{ maxWidth: 'infinity' }}
              padding={{ horizontal: 1.5 }}
              opacity={opacity}
            >
              <VStack
                frame={{ maxWidth: 'infinity' }}
                background={P.clearMode ? P.pillBg : 'rgba(83, 113, 234, 0.10)'}
                clipShape={RECT(9)}
                border={{ style: P.watermarkBlue, width: 1.2 }}
              >
                {cellInner}
              </VStack>
            </VStack>
          )
        }

        return (
          <VStack key={day.key} frame={{ maxWidth: 'infinity' }} opacity={opacity}>
            {cellInner}
          </VStack>
        )
      })}
    </HStack>
  )
}

/** 天气条（小号上下排、中号左右并排） */
export function WeatherStrip(props: {
  weather: WeatherDay[] | { error: string } | null
  palette: WidgetPalette
  sideBySide?: boolean
}) {
  const P = props.palette
  const shadowProp = P.textShadow ? { shadow: P.textShadow } : {}

  if (!Array.isArray(props.weather) || props.weather.length === 0) {
    const err =
      props.weather && 'error' in props.weather
        ? props.weather.error
        : '请在设置中授权定位或选择城市'
    return (
      <HStack alignment="center" spacing={6} frame={{ maxWidth: 'infinity' }}>
        <VStack
          frame={{ width: 3, height: 22 }}
          background={P.clearMode ? P.secondary : WEATHER_BAR_COLOR}
          clipShape={CAPSULE}
        />
        <Text
          font={10.5}
          foregroundStyle={P.secondary}
          lineLimit={2}
          minScaleFactor={0.8}
          {...shadowProp}
        >
          {err}
        </Text>
        <Spacer minLength={0} />
      </HStack>
    )
  }

  const renderItem = (item: WeatherDay) => (
    <HStack key={item.label} alignment="center" spacing={7} frame={{ maxWidth: 'infinity' }}>
      <VStack
        frame={{ width: 3, height: 28 }}
        background={P.clearMode ? P.secondary : WEATHER_BAR_COLOR}
        clipShape={CAPSULE}
      />
      <VStack alignment="leading" spacing={1.5}>
        <HStack alignment="center" spacing={4}>
          <Text font={13} lineLimit={1}>
            {item.emoji}
          </Text>
          <Text
            font={14.5}
            fontWeight="semibold"
            fontDesign="rounded"
            foregroundStyle={P.primary}
            monospacedDigit
            lineLimit={1}
            minScaleFactor={0.8}
            {...shadowProp}
          >
            {item.min}°/{item.max}°
          </Text>
        </HStack>
        <Text
          font={10.5}
          foregroundStyle={P.secondary}
          lineLimit={1}
          {...shadowProp}
        >
          {item.label} · {item.text}
        </Text>
      </VStack>
      <Spacer minLength={0} />
    </HStack>
  )

  if (props.sideBySide) {
    return (
      <HStack alignment="center" spacing={10} frame={{ maxWidth: 'infinity' }}>
        {props.weather.slice(0, 2).map(renderItem)}
      </HStack>
    )
  }

  return (
    <VStack alignment="leading" spacing={7} frame={{ maxWidth: 'infinity' }}>
      {props.weather.slice(0, 2).map(renderItem)}
    </VStack>
  )
}

/** 节假日倒数高亮卡片（小号/中号「卡片」样式共用） */
export function HolidayHighlightCard(props: {
  holiday: { name: string; days: number }
  palette: WidgetPalette
  compact?: boolean
}) {
  const P = props.palette
  const compact = props.compact ?? false
  const shadowProp = P.textShadow ? { shadow: P.textShadow } : {}

  return (
    <HStack
      alignment="center"
      spacing={compact ? 7 : 9}
      padding={{ horizontal: compact ? 11 : 14, vertical: compact ? 8 : 11 }}
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      background={P.surface}
      clipShape={RECT(compact ? 13 : 15)}
      border={{ style: P.cardBorder, width: 1 }}
    >
      <Text
        font={compact ? 12.5 : 15}
        foregroundStyle={P.clearMode ? P.primary : CARD_GREEN}
        lineLimit={1}
      >
        ✦
      </Text>
      <VStack alignment="leading" spacing={compact ? 1 : 2.5}>
        <Text
          font={compact ? 14 : 16.5}
          fontWeight="semibold"
          foregroundStyle={P.primary}
          lineLimit={1}
          minScaleFactor={0.75}
          {...shadowProp}
        >
          {props.holiday.name}
        </Text>
        <HStack alignment="lastTextBaseline" spacing={3}>
          {props.holiday.days === 0 ? (
            <Text
              font={compact ? 15 : 21}
              fontWeight="bold"
              foregroundStyle={P.primary}
              {...shadowProp}
            >
              今天
            </Text>
          ) : (
            <>
              <Text
                font={compact ? 17 : 23}
                fontWeight="bold"
                fontDesign="rounded"
                foregroundStyle={P.primary}
                monospacedDigit
                lineLimit={1}
                {...shadowProp}
              >
                {String(props.holiday.days)}
              </Text>
              <Text
                font={compact ? 12 : 14}
                foregroundStyle={P.secondary}
                {...shadowProp}
              >
                天
              </Text>
            </>
          )}
        </HStack>
      </VStack>
      <Spacer minLength={0} />
    </HStack>
  )
}

/** 倒数日卡片集合（支持 列表 / 海报 / 相册 三种排版，适配小/中/大号） */
export function CountdownGridView(props: {
  items: ComputedCountdown[]
  layout: CountdownLayoutId
  family: 'small' | 'medium' | 'large'
  palette: WidgetPalette
}) {
  const { items, layout, family, palette: P } = props
  const shadowProp = P.textShadow ? { shadow: P.textShadow } : {}

  if (items.length === 0) {
    return (
      <VStack
        alignment="center"
        spacing={5}
        padding={12}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      >
        <Image
          systemName="hourglass"
          font={22}
          foregroundStyle={P.accent}
        />
        <Text font={13.5} fontWeight="semibold" foregroundStyle={P.primary} {...shadowProp}>
          还没有倒数日
        </Text>
        <Text
          font={10.5}
          foregroundStyle={P.secondary}
          multilineTextAlignment="center"
          lineLimit={2}
          {...shadowProp}
        >
          打开「万年历」在倒数日页添加
        </Text>
      </VStack>
    )
  }

  const limits: Record<CountdownLayoutId, Record<'small' | 'medium' | 'large', number>> = {
    list: { small: 2, medium: 4, large: 6 },
    poster: { small: 1, medium: 2, large: 4 },
    album: { small: 1, medium: 2, large: 4 }
  }
  const shown = items.slice(0, limits[layout][family])

  // 1. 列表排版
  if (layout === 'list') {
    const renderListCard = (item: ComputedCountdown) => {
      const tone = (P.clearMode ? P.primary : COUNTDOWN_TONES[item.kind]) as Color
      return (
        <HStack
          key={item.id}
          alignment="center"
          spacing={8}
          padding={{ horizontal: 10, vertical: family === 'small' ? 7 : 8 }}
          frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
          background={P.surface}
          clipShape={RECT(13)}
          border={{ style: P.cardBorder, width: 0.7 }}
        >
          <VStack
            frame={{ width: 3.5, height: family === 'small' ? 24 : 28 }}
            background={tone}
            clipShape={CAPSULE}
          />
          <VStack alignment="leading" spacing={2} frame={{ maxWidth: 'infinity' }}>
            <Text
              font={family === 'small' ? 12 : 13.5}
              fontWeight="bold"
              foregroundStyle={P.primary}
              lineLimit={1}
              minScaleFactor={0.72}
              {...shadowProp}
            >
              {item.name}
            </Text>
            <Text
              font={family === 'small' ? 9.5 : 10.5}
              foregroundStyle={P.secondary}
              lineLimit={1}
              minScaleFactor={0.72}
              {...shadowProp}
            >
              {item.detailText}
            </Text>
          </VStack>
          <Spacer minLength={2} />
          {item.kind === 'today' ? (
            <Text font={14} fontWeight="heavy" foregroundStyle={tone} lineLimit={1}>
              今天
            </Text>
          ) : (
            <HStack alignment="lastTextBaseline" spacing={2}>
              <Text
                font={family === 'small' ? 17 : 20}
                fontWeight="bold"
                fontDesign="rounded"
                foregroundStyle={tone}
                monospacedDigit
                lineLimit={1}
                minScaleFactor={0.65}
              >
                {item.number}
              </Text>
              {item.unit ? (
                <Text font={9.5} fontWeight="semibold" foregroundStyle={tone} lineLimit={1}>
                  {item.unit}
                </Text>
              ) : null}
            </HStack>
          )}
        </HStack>
      )
    }

    if (family === 'medium' && shown.length > 2) {
      const pairs = [shown.slice(0, 2), shown.slice(2, 4)]
      return (
        <VStack spacing={8} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
          {pairs.map((row, rIdx) => (
            <HStack key={`cd-mr-${rIdx}`} spacing={8} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
              {row.map(renderListCard)}
              {row.length === 1 ? <VStack frame={{ maxWidth: 'infinity' }} /> : null}
            </HStack>
          ))}
        </VStack>
      )
    }

    return (
      <VStack spacing={7} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
        {shown.map(renderListCard)}
      </VStack>
    )
  }

  // 2. 海报排版
  if (layout === 'poster') {
    const renderPosterCard = (item: ComputedCountdown) => {
      const disp = countdownDisplay(item)
      const [c1, c2] = COUNTDOWN_GRADIENTS[item.kind]
      return (
        <VStack
          key={item.id}
          alignment="leading"
          spacing={3}
          padding={family === 'small' ? 12 : 13}
          frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
          background={
            P.clearMode
              ? P.surface
              : {
                  gradient: [
                    { color: c1 as Color, location: 0 },
                    { color: c2 as Color, location: 1 }
                  ],
                  startPoint: { x: 0, y: 0 },
                  endPoint: { x: 1, y: 1 }
                }
          }
          clipShape={RECT(16)}
        >
          <HStack alignment="center" frame={{ maxWidth: 'infinity' }}>
            <Text
              font={family === 'small' ? 11.5 : 12.5}
              fontWeight="bold"
              foregroundStyle={P.clearMode ? P.primary : '#FFFFFF'}
              lineLimit={1}
              minScaleFactor={0.7}
            >
              {disp.title}
            </Text>
            <Spacer minLength={4} />
            <Image
              systemName={COUNTDOWN_SYMBOLS[item.type]}
              font={11}
              foregroundStyle={P.clearMode ? P.secondary : 'rgba(255,255,255,0.85)'}
            />
          </HStack>
          <Spacer minLength={2} />
          <Text
            font={10}
            fontWeight="medium"
            foregroundStyle={P.clearMode ? P.secondary : 'rgba(255,255,255,0.85)'}
            lineLimit={1}
          >
            {disp.subtitle}
          </Text>
          <HStack alignment="lastTextBaseline" spacing={3}>
            <Text
              font={family === 'small' ? 32 : 28}
              fontWeight="heavy"
              fontDesign="rounded"
              foregroundStyle={P.clearMode ? P.primary : '#FFFFFF'}
              monospacedDigit
              lineLimit={1}
              minScaleFactor={0.55}
            >
              {disp.big}
            </Text>
            {disp.unit ? (
              <Text
                font={12}
                fontWeight="semibold"
                foregroundStyle={P.clearMode ? P.secondary : 'rgba(255,255,255,0.92)'}
              >
                {disp.unit}
              </Text>
            ) : null}
          </HStack>
          <Text
            font={10}
            foregroundStyle={P.clearMode ? P.secondary : 'rgba(255,255,255,0.82)'}
            lineLimit={1}
            minScaleFactor={0.75}
          >
            {disp.note}
          </Text>
        </VStack>
      )
    }

    if (family === 'large' && shown.length > 2) {
      return (
        <VStack spacing={8} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
          {[0, 2].map(start => {
            const pair = shown.slice(start, start + 2)
            if (pair.length === 0) return null
            return (
              <HStack key={`cd-lp-${start}`} spacing={8} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
                {pair.map(renderPosterCard)}
                {pair.length === 1 ? <VStack frame={{ maxWidth: 'infinity' }} /> : null}
              </HStack>
            )
          })}
        </VStack>
      )
    }

    return (
      <HStack spacing={8} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
        {shown.map(renderPosterCard)}
      </HStack>
    )
  }

  // 3. 相册排版（上方彩卡图标 + 下方浅色数字面板）
  const renderAlbumCard = (item: ComputedCountdown) => {
    const disp = countdownDisplay(item)
    const [c1, c2] = COUNTDOWN_GRADIENTS[item.kind]
    return (
      <VStack
        key={item.id}
        spacing={0}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
        clipShape={RECT(15)}
        border={{ style: P.cardBorder, width: 0.7 }}
      >
        <VStack
          alignment="center"
          spacing={3}
          padding={8}
          frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
          background={
            P.clearMode
              ? P.surface
              : {
                  gradient: [
                    { color: c1 as Color, location: 0 },
                    { color: c2 as Color, location: 1 }
                  ],
                  startPoint: { x: 0, y: 0 },
                  endPoint: { x: 1, y: 1 }
                }
          }
        >
          <Image
            systemName={COUNTDOWN_SYMBOLS[item.type]}
            font={family === 'small' ? 22 : 20}
            foregroundStyle={P.clearMode ? P.primary : '#FFFFFF'}
          />
          <Text
            font={11}
            fontWeight="bold"
            foregroundStyle={P.clearMode ? P.primary : '#FFFFFF'}
            lineLimit={1}
            minScaleFactor={0.72}
          >
            {item.name}
          </Text>
        </VStack>
        <HStack
          alignment="center"
          spacing={5}
          padding={{ horizontal: 10, vertical: 7 }}
          frame={{ maxWidth: 'infinity' }}
          background={
            P.isTransparent
              ? P.surface
              : { light: '#FBFAF3', dark: '#2A2A2C' }
          }
        >
          <Text
            font={family === 'small' ? 22 : 20}
            fontWeight="heavy"
            fontDesign="rounded"
            foregroundStyle={P.primary}
            monospacedDigit
            lineLimit={1}
            minScaleFactor={0.6}
          >
            {disp.big}
          </Text>
          <VStack alignment="leading" spacing={0.5}>
            <Text font={9.5} fontWeight="semibold" foregroundStyle={P.primary} lineLimit={1}>
              {disp.unit || disp.subtitle}
            </Text>
            <Text
              font={9}
              foregroundStyle={P.secondary}
              lineLimit={1}
              minScaleFactor={0.72}
            >
              {disp.note}
            </Text>
          </VStack>
          <Spacer minLength={0} />
        </HStack>
      </VStack>
    )
  }

  if (family === 'large' && shown.length > 2) {
    return (
      <VStack spacing={8} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
        {[0, 2].map(start => {
          const pair = shown.slice(start, start + 2)
          if (pair.length === 0) return null
          return (
            <HStack key={`cd-la-${start}`} spacing={8} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
              {pair.map(renderAlbumCard)}
              {pair.length === 1 ? <VStack frame={{ maxWidth: 'infinity' }} /> : null}
            </HStack>
          )
        })}
      </VStack>
    )
  }

  return (
    <HStack spacing={8} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
      {shown.map(renderAlbumCard)}
    </HStack>
  )
}
