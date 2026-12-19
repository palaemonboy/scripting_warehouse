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
      padding={{ trailing: -10, bottom: -10 }}
    >
      <Image
        systemName="gamecontroller.fill"
        font={74}
        fontWeight="ultraLight"
        foregroundStyle={C.watermark}
      />
    </HStack>
  )
}

function SmallFriendRow(props: {
  friend: FriendStatusItem
  showLastMatch: boolean
  showLocation: boolean
  chromeStyle: WidgetChromeStyle
  language: AppLanguage
}) {
  const t = getStrings(props.language)
  const f = props.friend
  const clearMode = props.chromeStyle === 'clear'
  const isInGame = f.isOnline && f.onlineTag !== '游戏在线'
  const dotColor = !f.isOnline
    ? C.tertiary
    : clearMode
      ? C.primary
      : isInGame
        ? C.inGame
        : C.ok

  const statusText = f.onlineTag.replace('游戏', '')
  const statusColor = !f.isOnline
    ? C.tertiary
    : clearMode
      ? C.primary
      : isInGame
        ? C.inGame
        : C.ok

  // 第二行：优先展示公开战绩（模式 · 结束时间 + 胜/负）；隐私/无公开战绩且离线时回退展示本地记录的「最后在线」；不显示「战绩隐私」文案
  const hasPublicMatch = Boolean(
    props.showLastMatch && f.lastMatch && !f.lastMatch.hidden && f.lastMatch.endTimeSec
  )
  const matchEndText = hasPublicMatch
    ? formatMatchEndTime(f.lastMatch!.endTimeSec!, props.language, true)
    : ''
  const matchLeftText = hasPublicMatch
    ? [f.lastMatch?.modeName || '', matchEndText].filter(Boolean).join(' · ')
    : ''
  const resultLabel = hasPublicMatch
    ? formatMatchResultLabel(f.lastMatch!, props.language, true)
    : ''
  const showResultBadge = Boolean(resultLabel)
  const isWin = Boolean(f.lastMatch?.win)

  const lastSeenText =
    !hasPublicMatch && !f.isOnline && f.lastSeenOnlineSec
      ? `${t.lastSeenPrefix} ${formatMatchEndTime(f.lastSeenOnlineSec, props.language, true)}`
      : ''

  const locPlate = props.showLocation ? formatLocationPlate(f.location) : ''

  return (
    <VStack alignment="leading" spacing={1.5} frame={{ maxWidth: 'infinity' }}>
      <HStack alignment="center" spacing={4} frame={{ maxWidth: 'infinity' }}>
        <Image systemName="circle.fill" font={5.5} foregroundStyle={dotColor} />
        <Text
          font={11.5}
          fontWeight={f.isOnline ? 'semibold' : 'medium'}
          foregroundStyle={f.isOnline ? C.primary : C.secondary}
          lineLimit={1}
          minScaleFactor={0.72}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {f.shortName}
        </Text>
        {locPlate ? (
          clearMode ? (
            <Text
              font={8}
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
              font={8}
              fontWeight="medium"
              foregroundStyle={C.secondary}
              padding={{ horizontal: 3, vertical: 0.5 }}
              background={C.pillBg}
              clipShape={{ type: 'rect', cornerRadius: 3, style: 'continuous' }}
              lineLimit={1}
              layoutPriority={1}
            >
              {locPlate}
            </Text>
          )
        ) : null}
        <Spacer minLength={3} />
        <Text
          font={9.5}
          fontWeight={f.isOnline ? 'semibold' : 'medium'}
          foregroundStyle={statusColor}
          lineLimit={1}
          layoutPriority={1}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {statusText}
        </Text>
      </HStack>

      {hasPublicMatch ? (
        <HStack
          alignment="center"
          spacing={3}
          padding={{ leading: 10 }}
          frame={{ maxWidth: 'infinity' }}
        >
          <Text
            font={9}
            fontWeight="medium"
            foregroundStyle={C.secondary}
            monospacedDigit
            lineLimit={1}
            minScaleFactor={0.74}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {matchLeftText}
          </Text>
          <Spacer minLength={3} />
          {showResultBadge ? (
            clearMode ? (
              <Text
                font={8.5}
                fontWeight="bold"
                foregroundStyle={isWin ? C.ok : C.loss}
                lineLimit={1}
                layoutPriority={1}
                {...(C.textShadow ? { shadow: C.textShadow } : {})}
              >
                {resultLabel}
              </Text>
            ) : (
              <Text
                font={8.5}
                fontWeight="bold"
                foregroundStyle={isWin ? C.ok : C.loss}
                padding={{ horizontal: 4, vertical: 0.5 }}
                background={isWin ? C.onlinePillBg : C.lossPillBg}
                clipShape={{ type: 'rect', cornerRadius: 4, style: 'continuous' }}
                lineLimit={1}
                layoutPriority={1}
              >
                {resultLabel}
              </Text>
            )
          ) : null}
        </HStack>
      ) : lastSeenText ? (
        <Text
          font={9}
          foregroundStyle={C.tertiary}
          monospacedDigit
          lineLimit={1}
          minScaleFactor={0.78}
          padding={{ leading: 10 }}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {lastSeenText}
        </Text>
      ) : null}
    </VStack>
  )
}

export function SmallLayout(props: {
  data: VisibleFriendsData
  chromeStyle: WidgetChromeStyle
  showLastMatch: boolean
  showLocation: boolean
  language: AppLanguage
  isStale?: boolean
}) {
  const t = getStrings(props.language)
  const { friends, onlineCount, totalSubscribed, updatedAt, zone } = props.data
  const shown = friends.slice(0, 3)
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
        padding={{ top: 11, leading: 11, trailing: 11, bottom: 9.5 }}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      >
        {/* 顶栏：胶囊徽标 + 右上角在线人数比 */}
        <HStack alignment="center" frame={{ maxWidth: 'infinity' }}>
          <LolBadge
            label={badgeLabel}
            size="widget-small"
            chromeStyle={props.chromeStyle}
          />
          <Spacer minLength={4} />
          <HStack alignment="lastTextBaseline" spacing={1}>
            <Text
              font={14.5}
              fontWeight="bold"
              fontDesign="rounded"
              foregroundStyle={onlineCount > 0 ? C.primary : C.secondary}
              monospacedDigit
              lineLimit={1}
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              {String(onlineCount)}
            </Text>
            <Text
              font={10}
              fontWeight="semibold"
              foregroundStyle={C.secondary}
              monospacedDigit
              lineLimit={1}
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              /{totalSubscribed}
            </Text>
          </HStack>
        </HStack>

        <VStack padding={{ top: 6, bottom: 6 }} frame={{ maxWidth: 'infinity' }}>
          <HStack frame={{ maxWidth: 'infinity', height: 1 }} background={C.divider} />
        </VStack>

        {/* 订阅好友列表（3人紧凑双行，垂直居中排布） */}
        <Spacer minLength={2} />
        <VStack
          alignment="leading"
          spacing={shown.length >= 3 ? 6.5 : 9}
          frame={{ maxWidth: 'infinity' }}
        >
          {shown.map(item => (
            <SmallFriendRow
              key={item.id}
              friend={item}
              showLastMatch={props.showLastMatch}
              showLocation={props.showLocation}
              chromeStyle={props.chromeStyle}
              language={props.language}
            />
          ))}
        </VStack>
        <Spacer minLength={4} />

        {/* 底栏：去掉左下角在线提示，仅保留右下角刷新时间 + 一键刷新图标 */}
        <HStack alignment="center" spacing={4} frame={{ maxWidth: 'infinity' }}>
          <Spacer minLength={4} />
          {props.isStale ? (
            <Image
              systemName="exclamationmark.triangle.fill"
              font={8.5}
              foregroundStyle={C.warn}
            />
          ) : null}
          <Text
            font={9}
            fontWeight="medium"
            foregroundStyle={C.secondary}
            monospacedDigit
            lineLimit={1}
            layoutPriority={1}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {updatedAt}
          </Text>
          <Button intent={RefreshLolFriendsIntent(undefined)} buttonStyle="plain">
            <Image
              systemName="arrow.triangle.2.circlepath"
              font={9.5}
              fontWeight="semibold"
              foregroundStyle={props.chromeStyle === 'clear' ? C.secondary : C.accent}
            />
          </Button>
        </HStack>
      </VStack>
    </ZStack>
  )
}
