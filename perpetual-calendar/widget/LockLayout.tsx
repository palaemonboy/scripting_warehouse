// 锁屏小组件（纯本地离线历法计算，不联网）：支持 圆形 6 款 + 矩形 8 款
import {
  AccessoryWidgetBackground,
  Circle,
  HStack,
  Image,
  Spacer,
  Text,
  VStack,
  ZStack
} from 'scripting'
import {
  dayOfYear,
  daysToWeekend,
  getNextLockFestival,
  getOfflineDayMeta,
  getTermContext,
  pad2,
  SOLAR_TERMS,
  startOfDay,
  WEEKDAY_NAMES
} from '../lunar'
import type { LockCircularStyleId, LockRectStyleId } from '../settings'

const CAPSULE = { type: 'capsule' as const, style: 'continuous' as const }

function CircularRing(props: { progress: number; size?: number; lineWidth?: number }) {
  const clamped = Math.max(0, Math.min(1, props.progress))
  const sz = props.size ?? 58
  const lw = props.lineWidth ?? 4.5
  const d = sz - lw
  return (
    <ZStack frame={{ width: sz, height: sz }}>
      <Circle
        stroke={{ shapeStyle: 'rgba(255,255,255,0.24)', strokeStyle: { lineWidth: lw } }}
        frame={{ width: d, height: d }}
      />
      {clamped > 0 ? (
        <Circle
          trim={{ from: 0, to: clamped }}
          stroke={{
            shapeStyle: '#FFFFFF',
            strokeStyle: { lineWidth: lw, lineCap: 'round' }
          }}
          rotationEffect={-90}
          frame={{ width: d, height: d }}
        />
      ) : null}
    </ZStack>
  )
}

/** 锁屏圆形（6 款） */
export function LockCircularLayout(props: { style: LockCircularStyleId }) {
  const today = startOfDay(new Date())
  const meta = getOfflineDayMeta(today)
  const { currentTerm, nextTerm } = getTermContext(today)
  const weekendDays = daysToWeekend(today)
  const wd = `周${WEEKDAY_NAMES[today.getDay()]}`

  let inner: any

  if (props.style === 'termCountdown' || props.style === 'nextTerm') {
    const name = nextTerm?.name ?? '节气'
    const days = nextTerm?.days ?? 0
    const progress = Math.max(0.08, Math.min(1, (15 - Math.min(days, 15)) / 15))
    inner = (
      <ZStack>
        <CircularRing progress={progress} size={56} lineWidth={4} />
        <VStack alignment="center" spacing={0}>
          <Text font={10} fontWeight="medium" opacity={0.85} lineLimit={1}>
            {name}
          </Text>
          <Text font={16} fontWeight="bold" fontDesign="rounded" monospacedDigit lineLimit={1}>
            {days === 0 ? '今' : `${days}天`}
          </Text>
        </VStack>
      </ZStack>
    )
  } else if (props.style === 'weekend' || props.style === 'weekendGlow') {
    const progress = weekendDays === 0 ? 1 : (5 - Math.min(weekendDays, 5)) / 5
    inner = (
      <ZStack>
        <CircularRing progress={progress} size={56} lineWidth={props.style === 'weekendGlow' ? 5 : 4} />
        <VStack alignment="center" spacing={0}>
          <Text font={9.5} opacity={0.85} lineLimit={1}>
            周末
          </Text>
          <Text font={16} fontWeight="bold" fontDesign="rounded" monospacedDigit lineLimit={1}>
            {weekendDays === 0 ? '今' : `${weekendDays}天`}
          </Text>
        </VStack>
      </ZStack>
    )
  } else if (props.style === 'termDial') {
    const idx = Math.max(0, SOLAR_TERMS.indexOf((currentTerm?.name ?? '小寒') as any))
    const progress = (idx + 1) / 24
    inner = (
      <ZStack>
        <CircularRing progress={progress} size={56} lineWidth={4} />
        <VStack alignment="center" spacing={0}>
          <Text font={13} fontWeight="bold" lineLimit={1}>
            {currentTerm?.name ?? '节气'}
          </Text>
          <Text font={8.5} opacity={0.78} monospacedDigit>
            {idx + 1}/24
          </Text>
        </VStack>
      </ZStack>
    )
  } else {
    // lunarCircle（默认）：农历小圆历
    inner = (
      <VStack alignment="center" spacing={1}>
        <Text font={9.5} fontWeight="semibold" opacity={0.8} lineLimit={1}>
          {wd}
        </Text>
        <Text font={20} fontWeight="heavy" fontDesign="rounded" monospacedDigit lineLimit={1}>
          {String(today.getDate())}
        </Text>
        <Text font={9.5} fontWeight="medium" opacity={0.9} lineLimit={1} minScaleFactor={0.75}>
          {meta.lunarDay}
        </Text>
      </VStack>
    )
  }

  return (
    <ZStack frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
      <AccessoryWidgetBackground />
      {inner}
    </ZStack>
  )
}

/** 锁屏矩形（8 款） */
export function LockRectLayout(props: { style: LockRectStyleId; showAlmanac?: boolean }) {
  const showAlmanac = props.showAlmanac !== false
  const today = startOfDay(new Date())
  const meta = getOfflineDayMeta(today)
  const { nextTerm } = getTermContext(today)
  const nextFest = getNextLockFestival(today)
  const wd = `周${WEEKDAY_NAMES[today.getDay()]}`
  const { day: doy, total: yearDays } = dayOfYear(today)
  const monthTotal = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate()
  const monthPct = Math.round((today.getDate() / monthTotal) * 100)
  const yearPct = Math.round((doy / yearDays) * 100)

  if (props.style === 'monthProgress') {
    return (
      <VStack alignment="leading" spacing={4} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
        <HStack alignment="firstTextBaseline" frame={{ maxWidth: 'infinity' }}>
          <Text font={14} fontWeight="bold" monospacedDigit>
            {today.getMonth() + 1}月 · 第{today.getDate()}天
          </Text>
          <Spacer />
          <Text font={12} fontWeight="semibold" monospacedDigit opacity={0.85}>
            {monthPct}%
          </Text>
        </HStack>
        <ZStack alignment="leading" frame={{ maxWidth: 'infinity', height: 5 }}>
          <HStack
            frame={{ maxWidth: 'infinity', height: 5 }}
            background="rgba(255,255,255,0.24)"
            clipShape={CAPSULE}
          />
          <HStack
            frame={{ width: Math.max(8, Math.round((140 * monthPct) / 100)), height: 5 }}
            background="#FFFFFF"
            clipShape={CAPSULE}
          />
        </ZStack>
        <Text font={11} opacity={0.85} lineLimit={1}>
          {meta.lunarText} · 余{monthTotal - today.getDate()}天
        </Text>
      </VStack>
    )
  }

  if (props.style === 'lunarDate' || props.style === 'lunarHero') {
    return (
      <VStack alignment="leading" spacing={2} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
        <HStack spacing={4} alignment="center">
          <Image systemName="moon.stars.fill" font={10} opacity={0.85} />
          <Text font={10.5} fontWeight="semibold" opacity={0.85} lineLimit={1}>
            {showAlmanac ? `农历 · ${meta.gzYear}${meta.animal}年` : '农历'}
          </Text>
        </HStack>
        <Text font={22} fontWeight="heavy" lineLimit={1} minScaleFactor={0.75}>
          {meta.lunarText}
        </Text>
        <Text font={11} opacity={0.82} monospacedDigit lineLimit={1}>
          {today.getFullYear()}/{pad2(today.getMonth() + 1)}/{pad2(today.getDate())} {wd}
        </Text>
      </VStack>
    )
  }

  if (props.style === 'yearOrbit') {
    return (
      <HStack alignment="center" spacing={9} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
        <ZStack>
          <CircularRing progress={doy / yearDays} size={46} lineWidth={4} />
          <Text font={11} fontWeight="bold" monospacedDigit>
            {yearPct}%
          </Text>
        </ZStack>
        <VStack alignment="leading" spacing={2}>
          <Text font={13} fontWeight="bold" monospacedDigit lineLimit={1}>
            {today.getFullYear()} 年进度
          </Text>
          <Text font={11} opacity={0.85} monospacedDigit lineLimit={1}>
            第 {doy}/{yearDays} 天
          </Text>
          <Text font={10.5} opacity={0.8} lineLimit={1}>
            {meta.lunarText}
          </Text>
        </VStack>
      </HStack>
    )
  }

  if (props.style === 'festival') {
    return (
      <VStack alignment="leading" spacing={2} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
        <HStack spacing={4} alignment="center">
          <Image systemName="sparkles" font={10} opacity={0.85} />
          <Text font={10.5} fontWeight="semibold" opacity={0.85} lineLimit={1}>
            节日航线
          </Text>
          <Spacer />
          <Text font={10.5} opacity={0.8} monospacedDigit>
            {pad2(today.getMonth() + 1)}/{pad2(today.getDate())}
          </Text>
        </HStack>
        <HStack alignment="lastTextBaseline" spacing={4}>
          <Text font={19} fontWeight="heavy" lineLimit={1}>
            {nextFest.name}
          </Text>
          <Text font={12} fontWeight="semibold" opacity={0.9} monospacedDigit>
            {nextFest.days === 0 ? '就是今天' : `还有 ${nextFest.days} 天`}
          </Text>
        </HStack>
        <Text font={10.5} opacity={0.8} lineLimit={1}>
          {nextTerm
            ? nextTerm.days === 0
              ? `今日节气：${nextTerm.name}`
              : `距${nextTerm.name} ${nextTerm.days} 天`
            : meta.lunarText}
        </Text>
      </VStack>
    )
  }

  // today / dualDate / page：今日双历
  return (
    <HStack alignment="center" spacing={10} frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}>
      <VStack alignment="center" spacing={0}>
        <Text font={10} fontWeight="semibold" opacity={0.8}>
          {today.getMonth() + 1}月
        </Text>
        <Text font={30} fontWeight="black" fontDesign="rounded" monospacedDigit lineLimit={1}>
          {pad2(today.getDate())}
        </Text>
      </VStack>
      <VStack alignment="leading" spacing={2} frame={{ maxWidth: 'infinity' }}>
        <Text font={13} fontWeight="bold" lineLimit={1}>
          {wd} · {meta.lunarText}
        </Text>
        <Text font={11} opacity={0.85} lineLimit={1}>
          {showAlmanac
            ? `${meta.gzYear}${meta.animal}年 ${meta.gzDay}日`
            : `${today.getFullYear()}/${pad2(today.getMonth() + 1)}/${pad2(today.getDate())}`}
        </Text>
        <Text font={10.5} opacity={0.8} lineLimit={1}>
          {nextTerm
            ? nextTerm.days === 0
              ? `今天 · ${nextTerm.name}`
              : `${nextTerm.name}还有 ${nextTerm.days} 天`
            : `${nextFest.name}还有 ${nextFest.days} 天`}
        </Text>
      </VStack>
    </HStack>
  )
}
