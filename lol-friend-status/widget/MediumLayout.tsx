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
      padding={{ trailing: -12, bottom: -14 }}
    >
      <Image
        systemName="gamecontroller.fill"
        font={108}
        fontWeight="ultraLight"
        foregroundStyle={C.watermark}
      />
    </HStack>
  )
}

function StatusPill(props: {
  friend: FriendStatusItem
  chromeStyle: WidgetChromeStyle
  compact?: boolean
}) {
  const f = props.friend
  const isInGame = f.isOnline && f.onlineTag !== '游戏在线'
  const clearMode = props.chromeStyle === 'clear'

  const fg = !f.isOnline
    ? C.secondary
    : clearMode
      ? C.primary
      : isInGame
        ? C.inGame
        : C.ok

  const text = props.compact ? f.onlineTag.replace('游戏', '') : f.onlineTag

  if (clearMode) {
    return (
      <Text
        font={props.compact ? 9.5 : 10.5}
        fontWeight={f.isOnline ? 'semibold' : 'medium'}
        foregroundStyle={fg}
        lineLimit={1}
        layoutPriority={1}
        {...(C.textShadow ? { shadow: C.textShadow } : {})}
      >
        {text}
      </Text>
    )
  }

  return (
    <Text
      font={props.compact ? 9.5 : 10}
      fontWeight={f.isOnline ? 'semibold' : 'medium'}
      foregroundStyle={fg}
      padding={{
        horizontal: props.compact ? 5.5 : 7,
        vertical: props.compact ? 1.5 : 2.5
      }}
      background={!f.isOnline ? C.pillBg : isInGame ? C.inGamePillBg : C.onlinePillBg}
      clipShape={{ type: 'capsule', style: 'continuous' }}
      lineLimit={1}
      layoutPriority={1}
    >
      {text}
    </Text>
  )
}

/** 1~3 位订阅好友：宽舒单列，完整显示名称、段位与上次对局结束时间 */
function MediumFullRow(props: {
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
  const dotColor = !f.isOnline
    ? C.tertiary
    : props.chromeStyle === 'clear'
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
    subText = parts.join(' · ')
    subIcon = 'clock.arrow.circlepath'
  } else if (!f.isOnline && f.lastSeenOnlineSec) {
    subText = `${t.lastSeenPrefix} ${formatMatchEndTime(f.lastSeenOnlineSec, props.language, false)}`
    subIcon = 'clock'
    subMuted = true
  }

  const locPlate = props.showLocation ? formatLocationPlate(f.location) : ''

  return (
    <HStack alignment="center" spacing={7} frame={{ maxWidth: 'infinity' }}>
      <Image systemName="circle.fill" font={6} foregroundStyle={dotColor} />
      <VStack alignment="leading" spacing={1.5} frame={{ maxWidth: 'infinity' }}>
        <HStack alignment="center" spacing={4.5}>
          <Text
            font={props.compact ? 12 : 13}
            fontWeight={f.isOnline ? 'semibold' : 'medium'}
            foregroundStyle={f.isOnline ? C.primary : C.secondary}
            lineLimit={1}
            minScaleFactor={0.75}
            {...(C.textShadow ? { shadow: C.textShadow } : {})}
          >
            {f.shortName}
          </Text>
          {locPlate ? (
            props.chromeStyle === 'clear' ? (
              <Text
                font={8.5}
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
                font={8.5}
                fontWeight="medium"
                foregroundStyle={C.secondary}
                padding={{ horizontal: 3.5, vertical: 0.5 }}
                background={C.pillBg}
                clipShape={{ type: 'rect', cornerRadius: 3.5, style: 'continuous' }}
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
          <HStack alignment="center" spacing={3.5}>
            {subIcon ? (
              <Image
                systemName={subIcon}
                font={8.5}
                foregroundStyle={subMuted ? C.tertiary : C.secondary}
              />
            ) : null}
            <Text
              font={10}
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
      <StatusPill friend={f} chromeStyle={props.chromeStyle} />
    </HStack>
  )
}

/** 4~6 位订阅好友：2 列 × 3 行紧凑网格（对应 cuniq-usage Medium 网格风格） */
function MediumGridCell(props: {
  friend: FriendStatusItem
  width: number
  showLastMatch: boolean
  showLocation: boolean
  chromeStyle: WidgetChromeStyle
  language: AppLanguage
}) {
  const t = getStrings(props.language)
  const f = props.friend
  const isInGame = f.isOnline && f.onlineTag !== '游戏在线'
  const dotColor = !f.isOnline
    ? C.tertiary
    : props.chromeStyle === 'clear'
      ? C.primary
      : isInGame
        ? C.inGame
        : C.ok

  const hasMatch = Boolean(
    props.showLastMatch && f.lastMatch && !f.lastMatch.hidden && f.lastMatch.endTimeSec
  )
  const gridResLabel = hasMatch
    ? formatMatchResultLabel(f.lastMatch!, props.language, true)
    : ''
  const subGridText = hasMatch
    ? `${f.lastMatch?.modeName ? `${f.lastMatch.modeName} · ` : ''}${formatMatchEndTime(f.lastMatch!.endTimeSec!, props.language, true)}${gridResLabel ? ` ${gridResLabel}` : ''}`
    : !f.isOnline && f.lastSeenOnlineSec
      ? `${t.lastSeenPrefix} ${formatMatchEndTime(f.lastSeenOnlineSec, props.language, true)}`
      : ''

  const locPlate = props.showLocation ? formatLocationPlate(f.location) : ''

  return (
    <VStack alignment="leading" spacing={2} frame={{ width: props.width }}>
      <HStack alignment="center" spacing={4} frame={{ width: props.width }}>
        <Image systemName="circle.fill" font={5.5} foregroundStyle={dotColor} />
        <Text
          font={11.5}
          fontWeight={f.isOnline ? 'semibold' : 'medium'}
          foregroundStyle={f.isOnline ? C.primary : C.secondary}
          lineLimit={1}
          minScaleFactor={0.7}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {f.shortName}
        </Text>
        {locPlate ? (
          props.chromeStyle === 'clear' ? (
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
        <StatusPill friend={f} chromeStyle={props.chromeStyle} compact />
      </HStack>
      {subGridText ? (
        <Text
          font={9}
          foregroundStyle={C.tertiary}
          monospacedDigit
          lineLimit={1}
          padding={{ leading: 10 }}
          {...(C.textShadow ? { shadow: C.textShadow } : {})}
        >
          {subGridText}
        </Text>
      ) : null}
    </VStack>
  )
}

export function MediumLayout(props: {
  data: VisibleFriendsData
  width: number
  chromeStyle: WidgetChromeStyle
  showLastMatch: boolean
  showTier: boolean
  showLocation: boolean
  language: AppLanguage
  isStale?: boolean
}) {
  const t = getStrings(props.language)
  const { friends, onlineCount, totalSubscribed, updatedAt, zone } = props.data
  const horizontalPadding = 14
  const innerWidth = Math.max(240, props.width - horizontalPadding * 2)
  const shown = friends.slice(0, 6)
  const useGrid = shown.length > 3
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
        padding={{ horizontal: horizontalPadding, vertical: 11 }}
        frame={{ maxWidth: 'infinity', maxHeight: 'infinity' }}
      >
        {/* 顶栏：品牌徽标 + 在线比值胶囊 + 刷新时间 + 一键刷新按钮 */}
        <HStack alignment="center" frame={{ maxWidth: 'infinity' }}>
          <HStack alignment="center" spacing={7}>
            <LolBadge
              label={badgeLabel}
              size="widget"
              chromeStyle={props.chromeStyle}
            />
            <HStack
              alignment="center"
              spacing={3.5}
              padding={{ horizontal: 7, vertical: 2.5 }}
              background={props.chromeStyle === 'clear' ? 'clear' : C.pillBg}
              clipShape={{ type: 'capsule', style: 'continuous' }}
            >
              <Image
                systemName="circle.fill"
                font={5.5}
                foregroundStyle={onlineCount > 0 ? C.ok : C.tertiary}
              />
              <Text
                font={10.5}
                fontWeight="bold"
                fontDesign="rounded"
                foregroundStyle={C.primary}
                monospacedDigit
                lineLimit={1}
                {...(C.textShadow ? { shadow: C.textShadow } : {})}
              >
                {`${onlineCount}/${totalSubscribed}`}
              </Text>
              <Text
                font={9.5}
                fontWeight="medium"
                foregroundStyle={C.secondary}
                lineLimit={1}
                {...(C.textShadow ? { shadow: C.textShadow } : {})}
              >
                {t.onlineUnit}
              </Text>
            </HStack>
          </HStack>
          <Spacer minLength={4} />
          <HStack alignment="center" spacing={4.5}>
            {props.isStale ? (
              <Image
                systemName="exclamationmark.triangle.fill"
                font={10}
                foregroundStyle={C.warn}
              />
            ) : null}
            <Text
              font={10}
              fontWeight="medium"
              foregroundStyle={C.secondary}
              monospacedDigit
              lineLimit={1}
              layoutPriority={1}
              {...(C.textShadow ? { shadow: C.textShadow } : {})}
            >
              {`${updatedAt} ${t.refreshedAtSuffix}`}
            </Text>
            <Button intent={RefreshLolFriendsIntent(undefined)} buttonStyle="plain">
              <Image
                systemName="arrow.triangle.2.circlepath"
                font={11.5}
                fontWeight="semibold"
                foregroundStyle={props.chromeStyle === 'clear' ? C.secondary : C.accent}
              />
            </Button>
          </HStack>
        </HStack>

        <Spacer minLength={7} />

        {/* 主内容区 */}
        {useGrid ? (
          (() => {
            const gap = 14
            const colW = Math.floor((innerWidth - gap) / 2)
            return (
              <VStack spacing={7} frame={{ maxWidth: 'infinity' }}>
                {[0, 2, 4].map(startIdx => {
                  const pair = shown.slice(startIdx, startIdx + 2)
                  if (pair.length === 0) return null
                  return (
                    <HStack
                      key={`mg-${startIdx}`}
                      alignment="top"
                      spacing={gap}
                      frame={{ maxWidth: 'infinity' }}
                    >
                      {pair.map(item => (
                        <MediumGridCell
                          key={item.id}
                          friend={item}
                          width={colW}
                          showLastMatch={props.showLastMatch}
                          showLocation={props.showLocation}
                          chromeStyle={props.chromeStyle}
                          language={props.language}
                        />
                      ))}
                      {pair.length === 1 ? <VStack frame={{ width: colW }} /> : null}
                    </HStack>
                  )
                })}
              </VStack>
            )
          })()
        ) : (
          <VStack
            alignment="leading"
            spacing={shown.length >= 3 ? 7 : 10}
            frame={{ maxWidth: 'infinity' }}
          >
            {shown.map(item => (
              <MediumFullRow
                key={item.id}
                friend={item}
                showLastMatch={props.showLastMatch}
                showTier={props.showTier}
                showLocation={props.showLocation}
                chromeStyle={props.chromeStyle}
                language={props.language}
                compact={shown.length >= 3}
              />
            ))}
          </VStack>
        )}

        <Spacer minLength={2} />
      </VStack>
    </ZStack>
  )
}
