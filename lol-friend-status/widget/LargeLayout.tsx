import { Button, HStack, Image, Spacer, Text, VStack, ZStack } from 'scripting'
import type { FriendStatusItem } from '../api'
import { RefreshLolFriendsIntent } from '../app_intents'
import { LolBadge } from '../components/LolBadge'
import {
  formatLocationPlate,
  formatMatchEndTime,
  formatMatchResultLabel,
  getStrings
} from '../i18n'
import type {
  AppLanguage,
  VisibleFriendsData,
  WidgetChromeStyle
} from '../settings'
import { widgetTheme as C } from './transparent'

function Watermark() {
  if (C.isTransparent) return null
  return (
    <HStack
      frame={{
        maxWidth: 'infinity',
        maxHeight: 'infinity',
        alignment: 'bottomTrailing'
      }}
      padding={{ trailing: -16, bottom: -16 }}
    >
      <Image
        systemName="gamecontroller.fill"
        font={136}
        fontWeight="ultraLight"
        foregroundStyle={C.watermark}
      />
    </HStack>
  )
}

function LargeFriendRow(props: {
  friend: FriendStatusItem
  showLastMatch: boolean
  showTier: boolean
  showLocation: boolean
  chromeStyle: WidgetChromeStyle
  language: AppLanguage
  compact?: boolean
}) {
  const t = getStrings(props.language)
  const f = props.friend
  const isInGame = f.isOnline && f.onlineTag !== '游戏在线'
  const clearMode = props.chromeStyle === 'clear'
  const dotColor = !f.isOnline
    ? C.tertiary
    : clearMode
      ? C.primary
      : isInGame
        ? C.inGame
        : C.ok

  const statusFg = !f.isOnline
    ? C.secondary
    : clearMode
      ? C.primary
      : isInGame
        ? C.inGame
        : C.ok

  let subText = ''
  let subIcon = ''
  let subMuted = false
  if (props.showLastMatch && f.lastMatch && !f.lastMatch.hidden && f.lastMatch.endTimeSec) {
    const endStr = formatMatchEndTime(f.lastMatch.endTimeSec, props.language, false)
    const parts = [f.lastMatch.modeName || '', `${endStr} ${t.endSuffix}`].filter(Boolean)
    const resLabel = formatMatchResultLabel(f.lastMatch, props.language, false)
    if (resLabel) {
      parts.push(resLabel)
    }
    if (f.lastMatch.kda) parts.push(f.lastMatch.kda)
    subText = parts.join(' · ')
    subIcon = 'clock.arrow.circlepath'
  } else if (!f.isOnline && f.lastSeenOnlineSec) {
    subText = [
      `${t.lastSeenPrefix} ${formatMatchEndTime(f.lastSeenOnlineSec, props.language, false)}`,
      f.areaName
    ]
      .filter(Boolean)
      .join(' · ')
    subIcon = 'clock'
    subMuted = true
  }
  if (!subText) {
    subText = [f.areaName, props.showTier ? f.tier : '', f.recentTeam ? t.recentTeamTag : '']
      .filter(Boolean)
      .join(' · ')
  }

  const locPlate = props.showLocation ? formatLocationPlate(f.location) : ''

  return (
    <HStack alignment="center" spacing={8} frame={{ maxWidth: 'infinity' }}>
      <Image systemName="circle.fill" font={6.5} foregroundStyle={dotColor} />
      <VStack alignment="leading" spacing={2} frame={{ maxWidth: 'infinity' }}>
        <HStack alignment="center" spacing={5}>
          <Text
            font={props.compact ? 12.5 : 13.5}
            fontWeight={f.isOnline ? 'semibold' : 'medium'}
            foregroundStyle={f.isOnline ? C.primary : C.secondary}
            lineLimit={1}
            minScaleFactor={0.75}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {f.displayName}
          </Text>
          {locPlate ? (
            clearMode ? (
              <Text
                font={9}
                fontWeight="medium"
                foregroundStyle={C.tertiary}
                lineLimit={1}
                layoutPriority={1}
                {...(C.textShadow ? { shadow: C.textShadow } : {})}
              >
                {locPlate}
              </Text>
            ) : (
              <Text
                font={9}
                fontWeight="medium"
                foregroundStyle={C.secondary}
                padding={{ horizontal: 4, vertical: 0.5 }}
                background={C.pillBg}
                clipShape={{ type: 'rect', cornerRadius: 4, style: 'continuous' }}
                lineLimit={1}
                layoutPriority={1}
              >
                {locPlate}
              </Text>
            )
          ) : null}
          {props.showTier && f.tier ? (
            <Text
              font={10}
              fontWeight="medium"
              foregroundStyle={C.tertiary}
              lineLimit={1}
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              {f.tier}
            </Text>
          ) : null}
        </HStack>
        {subText ? (
          <HStack alignment="center" spacing={4}>
            {subIcon ? (
              <Image
                systemName={subIcon}
                font={9}
                foregroundStyle={subMuted ? C.tertiary : C.secondary}
              />
            ) : null}
            <Text
              font={10.5}
              foregroundStyle={subMuted ? C.tertiary : C.secondary}
              monospacedDigit
              lineLimit={1}
              minScaleFactor={0.78}
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              {subText}
            </Text>
          </HStack>
        ) : null}
      </VStack>
      <Spacer minLength={6} />
      {clearMode ? (
        <Text
          font={10.5}
          fontWeight={f.isOnline ? 'semibold' : 'medium'}
          foregroundStyle={statusFg}
          lineLimit={1}
          layoutPriority={1}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {f.onlineTag}
        </Text>
      ) : (
        <Text
          font={10.5}
          fontWeight={f.isOnline ? 'semibold' : 'medium'}
          foregroundStyle={statusFg}
          padding={{ horizontal: 8, vertical: 3 }}
          background={!f.isOnline ? C.pillBg : isInGame ? C.inGamePillBg : C.onlinePillBg}
          clipShape={{ type: 'capsule', style: 'continuous' }}
          lineLimit={1}
          layoutPriority={1}
        >
          {f.onlineTag}
        </Text>
      )}
    </HStack>
  )
}

export function LargeLayout(props: {
  data: VisibleFriendsData
  chromeStyle: WidgetChromeStyle
  showLastMatch: boolean
  showTier: boolean
  showLocation: boolean
  language: AppLanguage
  isStale?: boolean
}) {
  const t = getStrings(props.language)
  const { friends, onlineCount, totalSubscribed, updatedAt, zone } = props.data
  const shown = friends.slice(0, 6)
  const dense = shown.length >= 5
  const badgeLabel = zone === 'tft' ? t.badgeTextTft : t.badgeText

  return (
    <ZStack
      frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      widgetBackground={C.bg}
    >
      <Watermark />
      <VStack
        alignment="leading"
        spacing={0}
        padding={{ horizontal: 16, vertical: dense ? 12 : 14 }}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      >
        {/* 顶部 Header */}
        <HStack alignment="center" frame={{ maxWidth: 'infinity' }}>
          <LolBadge
            label={badgeLabel}
            size="widget"
            chromeStyle={props.chromeStyle}
          />
          <Spacer minLength={8} />
          <HStack alignment="center" spacing={6}>
            {props.isStale ? (
              <Image
                systemName="exclamationmark.triangle.fill"
                font={10.5}
                foregroundStyle={C.warn}
              />
            ) : null}
            <Text
              font={11}
              fontWeight="medium"
              foregroundStyle={C.secondary}
              monospacedDigit
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              {updatedAt} {t.refreshedAtSuffix}
            </Text>
            <Button intent={RefreshLolFriendsIntent(undefined)} buttonStyle="plain">
              <Image
                systemName="arrow.triangle.2.circlepath"
                font={12}
                fontWeight="semibold"
                foregroundStyle={props.chromeStyle === 'clear' ? C.secondary : C.accent}
              />
            </Button>
          </HStack>
        </HStack>

        {/* Hero 在线概览横栏（对照 cuniq-usage 余额 Hero 排版） */}
        <VStack alignment="leading" spacing={0} padding={{ top: dense ? 9 : 12 }}>
          <HStack alignment="lastTextBaseline" frame={{ maxWidth: 'infinity' }}>
            <VStack alignment="leading" spacing={3}>
              <Text
                font={12.5}
                fontWeight="semibold"
                foregroundStyle={C.secondary}
                {...(C.textShadow ? { shadow: C.textShadow } : {})}
              >
                {t.onlineHeroTitle}
              </Text>
              <HStack spacing={4} alignment="center">
                <Image
                  systemName="circle.fill"
                  font={6}
                  foregroundStyle={onlineCount > 0 ? C.ok : C.tertiary}
                />
                <Text font={10.5} foregroundStyle={C.secondary}>
                  {onlineCount > 0 ? t.statusHasOnline : t.statusAllOffline}
                </Text>
              </HStack>
            </VStack>
            <Spacer />
            <HStack alignment="lastTextBaseline" spacing={3}>
              <Text
                font={dense ? 29 : 32}
                fontWeight="bold"
                fontDesign="rounded"
                foregroundStyle={C.primary}
                monospacedDigit
                lineLimit={1}
                {...(C.textShadow ? { shadow: C.textShadow } : {})}
              >
                {String(onlineCount)}
              </Text>
              <Text
                font={17}
                fontWeight="semibold"
                foregroundStyle={C.secondary}
                monospacedDigit
                {...(C.textShadow ? { shadow: C.textShadow } : {})}
              >
                / {totalSubscribed}
              </Text>
            </HStack>
          </HStack>

          <VStack
            padding={{ top: dense ? 8 : 10, bottom: dense ? 8 : 10 }}
            frame={{ maxWidth: 'infinity' }}
          >
            <HStack frame={{ maxWidth: 'infinity', height: 1 }} background={C.divider} />
          </VStack>
        </VStack>

        {/* 订阅好友列表（最多 6 人） */}
        <VStack
          alignment="leading"
          spacing={dense ? 8 : 11}
          frame={{ maxWidth: 'infinity' }}
        >
          {shown.map(item => (
            <LargeFriendRow
              key={item.id}
              friend={item}
              showLastMatch={props.showLastMatch}
              showTier={props.showTier}
              showLocation={props.showLocation}
              chromeStyle={props.chromeStyle}
              language={props.language}
              compact={dense}
            />
          ))}
        </VStack>

        <Spacer minLength={8} />

        {/* 底部双汇总胶囊条（锚定底部空间，与 cuniq-usage 底部双卡片一致） */}
        <HStack alignment="center" spacing={10} frame={{ maxWidth: 'infinity' }}>
          <HStack
            alignment="center"
            spacing={6}
            padding={{ horizontal: 11, vertical: 7 }}
            frame={{ maxWidth: 'infinity' }}
            background={props.chromeStyle === 'clear' ? 'clear' : C.pillBg}
            clipShape={{ type: 'rect', cornerRadius: 11, style: 'continuous' }}
          >
            <Image
              systemName="circle.fill"
              font={7}
              foregroundStyle={onlineCount > 0 ? C.ok : C.tertiary}
            />
            <Text font={11.5} fontWeight="medium" foregroundStyle={C.secondary} lineLimit={1}>
              {t.summaryOnline}
            </Text>
            <Spacer minLength={4} />
            <Text
              font={12.5}
              fontWeight="bold"
              fontDesign="rounded"
              foregroundStyle={C.primary}
              monospacedDigit
            >
              {`${onlineCount} / ${totalSubscribed}`}
            </Text>
          </HStack>

          <HStack
            alignment="center"
            spacing={6}
            padding={{ horizontal: 11, vertical: 7 }}
            frame={{ maxWidth: 'infinity' }}
            background={props.chromeStyle === 'clear' ? 'clear' : C.pillBg}
            clipShape={{ type: 'rect', cornerRadius: 11, style: 'continuous' }}
          >
            <Image
              systemName="link.circle.fill"
              font={11.5}
              foregroundStyle={props.chromeStyle === 'clear' ? C.secondary : C.accent}
            />
            <Text font={11.5} fontWeight="medium" foregroundStyle={C.secondary} lineLimit={1}>
              {friends.length > shown.length
                ? `+${friends.length - shown.length}`
                : props.data.loonConnected
                  ? t.loonTag
                  : t.localTag}
            </Text>
            <Spacer minLength={4} />
            <Text
              font={11.5}
              fontWeight="semibold"
              foregroundStyle={C.primary}
              monospacedDigit
            >
              {zone.toUpperCase()}
            </Text>
          </HStack>
        </HStack>
      </VStack>
    </ZStack>
  )
}
