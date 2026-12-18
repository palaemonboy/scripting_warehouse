// 主页 Tab 1：交互式万年历（支持翻月、点选任意一天查看详细黄历宜忌与当日日程）
import {
  Button,
  Capsule,
  Divider,
  HStack,
  Image,
  List,
  NavigationStack,
  Spacer,
  Text,
  Toolbar,
  ToolbarItem,
  VStack,
  ZStack,
  useEffect,
  useState
} from 'scripting'
import type { Color } from 'scripting'
import { loadCalendarData, type CalendarData, type DayCell } from '../data'
import { dateKey, pad2, startOfDay, WEEKDAY_NAMES, weekNumber } from '../lunar'
import type { CalendarSettings } from '../settings'
import { CARD_RADIUS } from '../components/GlassList'
import { PageBackground } from '../components/PageBackground'
import {
  AVOID_COLOR,
  hexWithAlpha,
  HK_HOLIDAY_COLOR,
  SG_HOLIDAY_COLOR,
  SUIT_COLOR
} from '../widget/theme'

const CAPSULE = { type: 'capsule' as const, style: 'continuous' as const }
const RECT = (r: number) => ({ type: 'rect' as const, cornerRadius: r, style: 'continuous' as const })

export function CalendarPage(props: {
  settings: CalendarSettings
  revision: number
  onDismiss?: () => void
}) {
  const today = startOfDay(new Date())
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonthIdx, setViewMonthIdx] = useState(today.getMonth()) // 0~11
  const [selectedKey, setSelectedKey] = useState<string>(() => dateKey(today))
  const [data, setData] = useState<CalendarData | null>(null)
  const [loading, setLoading] = useState(false)

  const isCurrentMonth =
    viewYear === today.getFullYear() && viewMonthIdx === today.getMonth()
  const viewMonthDate = isCurrentMonth ? null : new Date(viewYear, viewMonthIdx, 1)

  async function refresh(forceAlmanac = false) {
    if (loading) return
    setLoading(true)
    try {
      const next = await loadCalendarData({
        settings: props.settings,
        needs: ['almanac', 'events', 'countdown'],
        viewMonth: viewMonthDate,
        forceRefreshAlmanac: forceAlmanac
      })
      setData(next)
    } catch (e) {
      console.error('加载万年历数据失败:', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void refresh(false)
  }, [viewYear, viewMonthIdx, props.revision])

  function shiftMonth(delta: number) {
    const d = new Date(viewYear, viewMonthIdx + delta, 1)
    setViewYear(d.getFullYear())
    setViewMonthIdx(d.getMonth())
    if (d.getFullYear() === today.getFullYear() && d.getMonth() === today.getMonth()) {
      setSelectedKey(dateKey(today))
    } else {
      setSelectedKey(dateKey(d))
    }
  }

  function jumpToday() {
    setViewYear(today.getFullYear())
    setViewMonthIdx(today.getMonth())
    setSelectedKey(dateKey(today))
  }

  const accent = props.settings.accentHex as Color
  const selectedDay: DayCell | null =
    (data?.dayLookup[selectedKey] ?? data?.todayInfo) ?? null

  const selectedEvents = selectedDay && data
    ? data.allEvents.filter(ev => {
        const s = startOfDay(ev.start).getTime()
        const e = startOfDay(
          ev.end.getTime() > ev.start.getTime() ? new Date(ev.end.getTime() - 1) : ev.end
        ).getTime()
        const cur = startOfDay(selectedDay.date).getTime()
        return cur >= s && cur <= e
      })
    : []

  return (
    <NavigationStack>
      <List
        navigationTitle="万年历"
        navigationBarTitleDisplayMode="inline"
        scrollContentBackground="hidden"
        listStyle="plain"
        listRowSeparator="hidden"
        background={<PageBackground theme={props.settings.backgroundTheme} />}
        refreshable={() => refresh(true)}
        toolbar={
          <Toolbar>
            {props.onDismiss ? (
              <ToolbarItem placement="topBarLeading">
                <Button
                  title="返回"
                  systemImage="chevron.left"
                  labelStyle="iconOnly"
                  action={props.onDismiss}
                />
              </ToolbarItem>
            ) : null}
            <ToolbarItem placement="topBarTrailing">
              <Button
                title="今天"
                action={jumpToday}
              />
            </ToolbarItem>
          </Toolbar>
        }
      >
        {/* 交互式月历玻璃卡片 */}
        <VStack
          alignment="leading"
          spacing={10}
          padding={14}
          frame={{ maxWidth: 'infinity' }}
          glassEffect={{
            glass: UIGlass.regular(),
            shape: { type: 'rect', cornerRadius: CARD_RADIUS, style: 'continuous' }
          }}
          shadow={{ color: 'rgba(72,88,120,0.14)', radius: 12, y: 5 }}
          listRowBackground={<></>}
          listRowSeparator="hidden"
          listRowInsets={{ top: 8, bottom: 8, leading: 16, trailing: 16 }}
        >
          {/* 顶栏：年月 + 翻月按钮 */}
          <HStack alignment="center" frame={{ maxWidth: 'infinity' }}>
            <HStack alignment="firstTextBaseline" spacing={2}>
              <Text font={22} fontWeight="heavy" fontDesign="rounded" monospacedDigit>
                {String(viewYear)}
              </Text>
              <Text font={22} fontWeight="heavy" foregroundStyle={accent}>
                /
              </Text>
              <Text font={22} fontWeight="heavy" fontDesign="rounded" monospacedDigit>
                {pad2(viewMonthIdx + 1)}
              </Text>
            </HStack>
            {!isCurrentMonth ? (
              <Button buttonStyle="plain" action={jumpToday}>
                <Text
                  font={11.5}
                  fontWeight="semibold"
                  foregroundStyle={accent}
                  padding={{ horizontal: 8, vertical: 3 }}
                  background={hexWithAlpha(props.settings.accentHex, 0.14)}
                  clipShape={CAPSULE}
                >
                  回今天
                </Text>
              </Button>
            ) : null}
            <Spacer />
            <HStack spacing={8}>
              <Button
                buttonStyle="plain"
                action={() => shiftMonth(-1)}
              >
                <ZStack
                  frame={{ width: 28, height: 28 }}
                  background={hexWithAlpha(props.settings.accentHex, 0.14)}
                  clipShape={CAPSULE}
                >
                  <Image systemName="chevron.left" font={12} fontWeight="bold" foregroundStyle={accent} />
                </ZStack>
              </Button>
              <Button
                buttonStyle="plain"
                action={() => shiftMonth(1)}
              >
                <ZStack
                  frame={{ width: 28, height: 28 }}
                  background={hexWithAlpha(props.settings.accentHex, 0.14)}
                  clipShape={CAPSULE}
                >
                  <Image systemName="chevron.right" font={12} fontWeight="bold" foregroundStyle={accent} />
                </ZStack>
              </Button>
            </HStack>
          </HStack>

          {/* 星期标题 */}
          <HStack spacing={0} frame={{ maxWidth: 'infinity' }}>
            {(data?.weekTitles ?? []).map(t => (
              <Text
                key={`app-wt-${t.text}`}
                font={11.5}
                fontWeight="semibold"
                foregroundStyle={t.weekend ? accent : 'secondaryLabel'}
                frame={{ maxWidth: 'infinity' }}
                multilineTextAlignment="center"
              >
                {t.text}
              </Text>
            ))}
          </HStack>

          {/* 整月网格（点击任意日期选中） */}
          {data ? (
            <VStack spacing={4} frame={{ maxWidth: 'infinity' }}>
              {data.monthWeeks.map((week, wIdx) => (
                <HStack key={`app-mw-${wIdx}`} spacing={0} frame={{ maxWidth: 'infinity' }}>
                  {week.map(day => {
                    const isSelected = day.key === selectedKey
                    const badge = day.badgeText
                    const isRegionBadge = day.badgeKind === 'sg' || day.badgeKind === 'hk'
                    const opacity = day.inMonth ? 1 : 0.32
                    const fillBg = day.isToday
                      ? accent
                      : isSelected
                        ? hexWithAlpha(props.settings.accentHex, 0.16)
                        : ('clear' as Color)
                    const numFg: any = day.isToday
                      ? '#FFFFFF'
                      : day.badgeKind === 'sg'
                        ? SG_HOLIDAY_COLOR
                        : day.badgeKind === 'hk'
                          ? HK_HOLIDAY_COLOR
                          : day.rest
                            ? accent
                            : 'label'
                    const subFg: any = day.isToday
                      ? 'rgba(255,255,255,0.92)'
                      : day.subKind === 'sg'
                        ? SG_HOLIDAY_COLOR
                        : day.subKind === 'hk'
                          ? HK_HOLIDAY_COLOR
                          : day.subKind === 'festival'
                            ? { light: '#A83248', dark: '#EC7A8E' }
                            : day.subKind === 'term'
                              ? { light: '#2F5F9E', dark: '#7DB0F2' }
                              : 'secondaryLabel'
                    const badgeFg: any = day.isToday
                      ? '#FFFFFF'
                      : day.badgeKind === 'sg'
                        ? SG_HOLIDAY_COLOR
                        : day.badgeKind === 'hk'
                          ? HK_HOLIDAY_COLOR
                          : day.badgeKind === 'cn_rest'
                            ? accent
                            : 'secondaryLabel'

                    return (
                      <Button
                        key={day.key}
                        buttonStyle="plain"
                        frame={{ maxWidth: 'infinity' }}
                        action={() => setSelectedKey(day.key)}
                      >
                        <VStack
                          alignment="center"
                          spacing={1.5}
                          padding={{ vertical: 6, horizontal: 1 }}
                          frame={{ maxWidth: 'infinity' }}
                          background={fillBg}
                          clipShape={RECT(10)}
                          opacity={opacity}
                        >
                          <ZStack alignment="topTrailing">
                            <Text
                              font={16}
                              fontWeight={day.isToday || isSelected ? 'bold' : 'semibold'}
                              fontDesign="rounded"
                              foregroundStyle={numFg}
                              monospacedDigit
                              padding={{ horizontal: badge ? (isRegionBadge ? 8 : 6) : 2 }}
                            >
                              {day.day}
                            </Text>
                            {badge ? (
                              <Text
                                font={isRegionBadge ? 7 : 7.5}
                                fontWeight="bold"
                                foregroundStyle={badgeFg}
                                lineLimit={1}
                              >
                                {badge}
                              </Text>
                            ) : null}
                          </ZStack>
                          <Text
                            font={9.5}
                            foregroundStyle={subFg}
                            lineLimit={1}
                            minScaleFactor={0.65}
                          >
                            {day.sub || ' '}
                          </Text>
                        </VStack>
                      </Button>
                    )
                  })}
                </HStack>
              ))}
            </VStack>
          ) : (
            <HStack alignment="center" padding={{ vertical: 24 }} frame={{ maxWidth: 'infinity' }}>
              <Spacer />
              <Text font={13} foregroundStyle="secondaryLabel">
                正在加载万年历…
              </Text>
              <Spacer />
            </HStack>
          )}
        </VStack>

        {/* 选中日期的黄历与日程详情卡片 */}
        {selectedDay ? (
          <VStack
            alignment="leading"
            spacing={11}
            padding={16}
            frame={{ maxWidth: 'infinity' }}
            glassEffect={{
              glass: UIGlass.regular(),
              shape: { type: 'rect', cornerRadius: CARD_RADIUS, style: 'continuous' }
            }}
            shadow={{ color: 'rgba(72,88,120,0.14)', radius: 12, y: 5 }}
            listRowBackground={<></>}
            listRowSeparator="hidden"
            listRowInsets={{ top: 6, bottom: 8, leading: 16, trailing: 16 }}
          >
            <HStack alignment="center" frame={{ maxWidth: 'infinity' }}>
              <VStack alignment="leading" spacing={3}>
                <HStack alignment="center" spacing={6}>
                  <Text font={18} fontWeight="bold">
                    农历{selectedDay.lunarText}
                  </Text>
                  {selectedDay.status === 1 ? (
                    <Text
                      font={10.5}
                      fontWeight="bold"
                      foregroundStyle="#FFFFFF"
                      padding={{ horizontal: 6, vertical: 2 }}
                      background={accent}
                      clipShape={CAPSULE}
                    >
                      休假
                    </Text>
                  ) : selectedDay.status === 2 ? (
                    <Text
                      font={10.5}
                      fontWeight="bold"
                      foregroundStyle="secondaryLabel"
                      padding={{ horizontal: 6, vertical: 2 }}
                      background={{ light: 'rgba(120,120,128,0.16)', dark: 'rgba(255,255,255,0.14)' }}
                      clipShape={CAPSULE}
                    >
                      调休上班
                    </Text>
                  ) : null}
                </HStack>
                {selectedDay.sgHoliday || selectedDay.hkHoliday ? (
                  <HStack spacing={6} alignment="center">
                    {selectedDay.sgHoliday ? (
                      <Text
                        font={10.5}
                        fontWeight="bold"
                        foregroundStyle="#FFFFFF"
                        padding={{ horizontal: 7, vertical: 2 }}
                        background={SG_HOLIDAY_COLOR}
                        clipShape={CAPSULE}
                        lineLimit={1}
                      >
                        sg · {selectedDay.sgHoliday.name}
                      </Text>
                    ) : null}
                    {selectedDay.hkHoliday ? (
                      <Text
                        font={10.5}
                        fontWeight="bold"
                        foregroundStyle="#FFFFFF"
                        padding={{ horizontal: 7, vertical: 2 }}
                        background={HK_HOLIDAY_COLOR}
                        clipShape={CAPSULE}
                        lineLimit={1}
                      >
                        hk · {selectedDay.hkHoliday.name}
                      </Text>
                    ) : null}
                  </HStack>
                ) : null}
                <Text font={12.5} foregroundStyle="secondaryLabel">
                  {selectedDay.date.getFullYear()}年{selectedDay.date.getMonth() + 1}月
                  {selectedDay.date.getDate()}日 周{WEEKDAY_NAMES[selectedDay.date.getDay()]} · 第
                  {weekNumber(selectedDay.date, props.settings.sundayFirst)}周
                </Text>
              </VStack>
              <Spacer />
              {selectedDay.subKind !== 'lunar' && selectedDay.sub ? (
                <Text
                  font={12}
                  fontWeight="semibold"
                  foregroundStyle={
                    selectedDay.subKind === 'term'
                      ? { light: '#2F5F9E', dark: '#7DB0F2' }
                      : { light: '#A83248', dark: '#EC7A8E' }
                  }
                  padding={{ horizontal: 9, vertical: 4 }}
                  background={{ light: 'rgba(120,120,128,0.09)', dark: 'rgba(255,255,255,0.09)' }}
                  clipShape={CAPSULE}
                >
                  {selectedDay.sub}
                </Text>
              ) : null}
            </HStack>

            {props.settings.showAlmanac ? (
              <>
                <Text font={13} fontWeight="medium" foregroundStyle="secondaryLabel">
                  {selectedDay.yearText ? `${selectedDay.yearText} · ` : ''}
                  {selectedDay.ganzhiText}
                </Text>

                <Divider />

                {/* 宜 / 忌 */}
                <VStack alignment="leading" spacing={8}>
                  <HStack alignment="top" spacing={8}>
                    <ZStack frame={{ width: 20, height: 20 }} background={SUIT_COLOR} clipShape={RECT(5)}>
                      <Text font={11.5} fontWeight="bold" foregroundStyle="#FFFFFF">
                        宜
                      </Text>
                    </ZStack>
                    <Text font={13.5} lineLimit={3}>
                      {selectedDay.suit.length > 0 ? selectedDay.suit.join(' · ') : '诸事平顺'}
                    </Text>
                  </HStack>
                  <HStack alignment="top" spacing={8}>
                    <ZStack frame={{ width: 20, height: 20 }} background={AVOID_COLOR} clipShape={RECT(5)}>
                      <Text font={11.5} fontWeight="bold" foregroundStyle="#FFFFFF">
                        忌
                      </Text>
                    </ZStack>
                    <Text font={13.5} foregroundStyle="secondaryLabel" lineLimit={3}>
                      {selectedDay.avoid.length > 0 ? selectedDay.avoid.join(' · ') : '无特别忌讳'}
                    </Text>
                  </HStack>
                </VStack>
              </>
            ) : null}

            {/* 节日 / 节气预告 */}
            {data ? (
              <>
                <Divider />
                <HStack spacing={10} frame={{ maxWidth: 'infinity' }}>
                  <HStack
                    spacing={6}
                    padding={{ horizontal: 10, vertical: 7 }}
                    frame={{ maxWidth: 'infinity' }}
                    background={{ light: 'rgba(120,120,128,0.08)', dark: 'rgba(255,255,255,0.08)' }}
                    clipShape={RECT(10)}
                  >
                    <Image systemName="sparkles" font={11} foregroundStyle={accent} />
                    <Text font={12} fontWeight="medium" lineLimit={1}>
                      {data.nextHoliday.name}
                    </Text>
                    <Spacer />
                    <Text font={12.5} fontWeight="bold" foregroundStyle={accent} monospacedDigit>
                      {data.nextHoliday.days === 0 ? '今天' : `${data.nextHoliday.days}天`}
                    </Text>
                  </HStack>
                  {data.upcoming.term ? (
                    <HStack
                      spacing={6}
                      padding={{ horizontal: 10, vertical: 7 }}
                      frame={{ maxWidth: 'infinity' }}
                      background={{ light: 'rgba(120,120,128,0.08)', dark: 'rgba(255,255,255,0.08)' }}
                      clipShape={RECT(10)}
                    >
                      <Image systemName="leaf.fill" font={11} foregroundStyle="#2F5F9E" />
                      <Text font={12} fontWeight="medium" lineLimit={1}>
                        {data.upcoming.term.name}
                      </Text>
                      <Spacer />
                      <Text font={12.5} fontWeight="bold" foregroundStyle="#2F5F9E" monospacedDigit>
                        {data.upcoming.term.days === 0 ? '今天' : `${data.upcoming.term.days}天`}
                      </Text>
                    </HStack>
                  ) : null}
                </HStack>
              </>
            ) : null}

            {/* 当日日程 */}
            {selectedEvents.length > 0 ? (
              <>
                <Divider />
                <VStack alignment="leading" spacing={6}>
                  <HStack alignment="center" spacing={6} frame={{ maxWidth: 'infinity' }}>
                    <Capsule fill={accent} frame={{ width: 3, height: 12 }} />
                    <Text font={11.5} fontWeight="bold" foregroundStyle="secondaryLabel" lineLimit={1}>
                      Event
                    </Text>
                    <Text font={11.5} fontWeight="medium" foregroundStyle="tertiaryLabel" lineLimit={1}>
                      · 当日日程 ({selectedEvents.length})
                    </Text>
                    <Spacer minLength={0} />
                  </HStack>
                  {selectedEvents.map((ev, i) => (
                    <HStack key={`sel-ev-${i}`} alignment="center" spacing={8}>
                      <Capsule fill={ev.color as Color} frame={{ width: 3.5, height: 22 }} />
                      <VStack alignment="leading" spacing={1}>
                        <Text font={13.5} fontWeight="semibold" lineLimit={1}>
                          {ev.title}
                        </Text>
                        <Text font={11.5} foregroundStyle="secondaryLabel" monospacedDigit lineLimit={1}>
                          {ev.allDay
                            ? '全天'
                            : `${pad2(ev.start.getHours())}:${pad2(ev.start.getMinutes())} - ${pad2(ev.end.getHours())}:${pad2(ev.end.getMinutes())}`}
                        </Text>
                      </VStack>
                      <Spacer />
                    </HStack>
                  ))}
                </VStack>
              </>
            ) : null}
          </VStack>
        ) : null}
      </List>
    </NavigationStack>
  )
}
