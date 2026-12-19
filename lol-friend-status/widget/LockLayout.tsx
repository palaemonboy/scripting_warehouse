import { Image, Text, VStack } from 'scripting'
import { formatMatchEndTime, formatMatchResultLabel, getStrings } from '../i18n'
import type { AppLanguage, VisibleFriendsData } from '../settings'

export function AccessoryRectangularLayout(props: {
  data?: VisibleFriendsData
  error?: string
  showLastMatch: boolean
  language: AppLanguage
}) {
  const t = getStrings(props.language)
  if (!props.data) {
    return (
      <VStack alignment="leading" spacing={2}>
        <Text font="headline" lineLimit={1}>
          {t.brandTitle}
        </Text>
        <Text font="caption2" lineLimit={2}>
          {props.error || t.widgetLoadFailedMsg}
        </Text>
      </VStack>
    )
  }

  const top2 = props.data.friends.slice(0, 2)
  return (
    <VStack alignment="leading" spacing={2}>
      <Text font="headline" lineLimit={1} monospacedDigit>
        {`${t.badgeText} ${props.data.onlineCount}/${props.data.totalSubscribed}`}
      </Text>
      {top2.length > 0 ? (
        top2.map(f => {
          const resLabel =
            f.lastMatch && !f.lastMatch.hidden
              ? formatMatchResultLabel(f.lastMatch, props.language, true)
              : ''
          const right =
            !f.isOnline && props.showLastMatch && f.lastMatch && !f.lastMatch.hidden && f.lastMatch.endTimeSec
              ? `${formatMatchEndTime(f.lastMatch.endTimeSec, props.language, true)}${resLabel ? ` ${resLabel}` : ''}`
              : !f.isOnline && f.lastSeenOnlineSec
                ? `${t.lastSeenPrefix} ${formatMatchEndTime(f.lastSeenOnlineSec, props.language, true)}`
                : f.onlineTag.replace('游戏', '')
          return (
            <Text key={f.id} font="caption2" lineLimit={1} monospacedDigit>
              {`${f.isOnline ? '●' : '○'} ${f.shortName} · ${right}`}
            </Text>
          )
        })
      ) : (
        <Text font="caption2" lineLimit={1}>
          {t.statusAllOffline}
        </Text>
      )}
    </VStack>
  )
}

export function AccessoryCircularLayout(props: { data?: VisibleFriendsData }) {
  return (
    <VStack alignment="center" spacing={1}>
      <Image systemName="gamecontroller.fill" font="caption" />
      <Text font="headline" fontWeight="bold" fontDesign="rounded" monospacedDigit lineLimit={1}>
        {props.data ? `${props.data.onlineCount}/${props.data.totalSubscribed}` : '!'}
      </Text>
    </VStack>
  )
}
