import {
  Button,
  Divider,
  HStack,
  Image,
  Spacer,
  Text,
  VStack
} from 'scripting'
import type { Color } from 'scripting'
import type { FriendStatusItem } from '../api'
import {
  formatLocationPlate,
  formatMatchEndTime,
  formatMatchResultLabel,
  formatRelativeTime,
  getStrings
} from '../i18n'
import type { AppLanguage, VisibleFriendsData } from '../settings'
import { CARD_RADIUS } from './GlassList'
import { LolBadge } from './LolBadge'

function buildLastMatchLine(
  friend: FriendStatusItem,
  lang: AppLanguage
): { text: string; color: Color; icon: string } | null {
  const t = getStrings(lang)
  const m = friend.lastMatch
  if (m && !m.hidden && m.endTimeSec) {
    const timeText = formatMatchEndTime(m.endTimeSec, lang, false)
    const parts: string[] = []
    if (m.modeName) parts.push(m.modeName)
    parts.push(`${timeText} ${t.endSuffix}`)
    const resLabel = formatMatchResultLabel(m, lang, false)
    if (resLabel) {
      parts.push(resLabel)
    }
    if (m.kda) parts.push(m.kda)
    return {
      text: parts.join(' · '),
      color: 'secondaryLabel',
      icon: 'clock.arrow.circlepath'
    }
  }
  if (!friend.isOnline && friend.lastSeenOnlineSec) {
    return {
      text: `${t.lastSeenPrefix} ${formatMatchEndTime(friend.lastSeenOnlineSec, lang, false)}`,
      color: 'tertiaryLabel',
      icon: 'clock'
    }
  }
  return null
}

function FriendDetailRow(props: {
  friend: FriendStatusItem
  showLastMatch: boolean
  showTier: boolean
  showLocation: boolean
  language: AppLanguage
}) {
  const t = getStrings(props.language)
  const f = props.friend
  const matchLine = props.showLastMatch ? buildLastMatchLine(f, props.language) : null
  const isInGame = f.isOnline && f.onlineTag !== '游戏在线'
  const statusColor: Color = !f.isOnline
    ? 'secondaryLabel'
    : isInGame
      ? '#0C8CE9'
      : 'systemGreen'

  const locPlate = props.showLocation ? formatLocationPlate(f.location) : ''
  const metaParts = [
    f.nickName && f.nickName !== f.shortName ? f.nickName : '',
    f.areaName,
    props.showTier ? f.tier : '',
    props.showLocation ? f.location || '' : '',
    f.recentTeam ? t.recentTeamTag : ''
  ].filter(Boolean)

  return (
    <VStack alignment="leading" spacing={4} frame={{ maxWidth: 'infinity' }}>
      <HStack alignment="center" spacing={6} frame={{ maxWidth: 'infinity' }}>
        <Image
          systemName="circle.fill"
          font={7}
          foregroundStyle={f.isOnline ? statusColor : 'tertiaryLabel'}
        />
        <Text
          font={15}
          fontWeight={f.isOnline ? 'semibold' : 'medium'}
          foregroundStyle={f.isOnline ? 'label' : 'secondaryLabel'}
          lineLimit={1}
          minScaleFactor={0.8}
        >
          {f.displayName}
        </Text>
        {locPlate ? (
          <Text
            font={10}
            fontWeight="medium"
            foregroundStyle="secondaryLabel"
            padding={{ horizontal: 4.5, vertical: 1 }}
            background={{
              light: 'rgba(120, 120, 128, 0.12)',
              dark: 'rgba(255, 255, 255, 0.10)'
            }}
            clipShape={{ type: 'rect', cornerRadius: 4, style: 'continuous' }}
            lineLimit={1}
            layoutPriority={1}
          >
            {locPlate}
          </Text>
        ) : null}
        <Spacer minLength={6} />
        <Text
          font={11.5}
          fontWeight={f.isOnline ? 'semibold' : 'medium'}
          foregroundStyle={statusColor}
          padding={{ horizontal: 8, vertical: 3 }}
          background={{
            light: f.isOnline
              ? isInGame
                ? 'rgba(12, 140, 233, 0.12)'
                : 'rgba(52, 199, 89, 0.14)'
              : 'rgba(120, 120, 128, 0.10)',
            dark: f.isOnline
              ? isInGame
                ? 'rgba(12, 140, 233, 0.22)'
                : 'rgba(48, 209, 88, 0.20)'
              : 'rgba(255, 255, 255, 0.08)'
          }}
          clipShape={{ type: 'capsule', style: 'continuous' }}
          lineLimit={1}
          layoutPriority={1}
        >
          {f.onlineTag}
        </Text>
      </HStack>

      {metaParts.length > 0 ? (
        <Text
          font={12}
          foregroundStyle="secondaryLabel"
          lineLimit={1}
          padding={{ leading: 14 }}
        >
          {metaParts.join(' · ')}
        </Text>
      ) : null}

      {matchLine ? (
        <HStack alignment="center" spacing={4} padding={{ leading: 14 }}>
          <Image
            systemName={matchLine.icon}
            font={10}
            foregroundStyle={matchLine.color}
          />
          <Text
            font={12}
            foregroundStyle={matchLine.color}
            monospacedDigit
            lineLimit={1}
            minScaleFactor={0.8}
          >
            {matchLine.text}
          </Text>
        </HStack>
      ) : null}
    </VStack>
  )
}

export function FriendsCardView(props: {
  data: VisibleFriendsData | null
  showLastMatch: boolean
  showTier: boolean
  showLocation: boolean
  language: AppLanguage
  source: 'live' | 'cache' | 'empty' | 'error'
  errorMessage?: string
  refreshing: boolean
  refreshStatus?: 'success' | 'failure'
  onRefresh: () => void
}) {
  const t = getStrings(props.language)

  const refreshIcon = props.refreshing
    ? 'arrow.triangle.2.circlepath'
    : props.refreshStatus === 'success'
      ? 'checkmark'
      : props.refreshStatus === 'failure'
        ? 'exclamationmark.triangle'
        : 'arrow.clockwise'

  let footerText: string = t.noData
  let footerColor: Color = 'secondaryLabel'
  if (props.errorMessage) {
    footerText = props.errorMessage
    footerColor = 'systemRed'
  } else if (props.data) {
    const srcLabel = props.source === 'live' ? t.sourceLive : t.sourceCache
    const bridgeLabel = props.data.loonConnected ? t.loonTag : t.localTag
    const rel = formatRelativeTime(props.data.fetchedAt, props.language)
    footerText = rel
      ? `${srcLabel} · ${bridgeLabel} · ${rel}`
      : `${srcLabel} · ${bridgeLabel} · ${props.data.updatedAt} ${t.updatedSuffix}`
  }

  const friends = props.data?.friends ?? []
  const onlineCount = props.data?.onlineCount ?? 0
  const totalSubscribed = props.data?.totalSubscribed ?? 0
  const hasOnline = onlineCount > 0

  return (
    <VStack
      alignment="leading"
      spacing={14}
      padding={16}
      frame={{ maxWidth: 'infinity' }}
      glassEffect={{
        glass: UIGlass.regular().interactive(true),
        shape: { type: 'rect', cornerRadius: CARD_RADIUS, style: 'continuous' }
      }}
      shadow={{ color: 'rgba(72,88,120,0.16)', radius: 12, y: 5 }}
      listRowBackground={<></>}
      listRowSeparator="hidden"
      listRowInsets={{ top: 8, bottom: 8, leading: 16, trailing: 16 }}
    >
      {/* 头部：品牌 + 徽标 + 分区 + 玻璃刷新按钮 */}
      <HStack alignment="top">
        <VStack alignment="leading" spacing={4}>
          <HStack spacing={6} alignment="center">
            <Image
              systemName="gamecontroller.fill"
              font={15}
              fontWeight="semibold"
              foregroundStyle="#0C8CE9"
            />
            <Text font={17} fontWeight="semibold">
              {t.brandTitle}
            </Text>
            <LolBadge label={props.data?.zone === 'tft' ? 'TFT' : 'LOL'} size="regular" />
          </HStack>
          <Text font={13} foregroundStyle="secondaryLabel" lineLimit={1}>
            {props.data?.loonConnected ? `Loon · ${t.bridgeReady}` : t.localTag}
          </Text>
        </VStack>
        <Spacer />
        <Button
          title={t.refreshLabel}
          systemImage={refreshIcon}
          labelStyle="iconOnly"
          action={props.onRefresh}
          buttonStyle="glass"
          disabled={props.refreshing}
          frame={{ width: 42, height: 42 }}
        />
      </HStack>

      {/* 在线人数 Hero 区 */}
      {props.data ? (
        <VStack alignment="leading" spacing={4}>
          <HStack alignment="center">
            <Text font={13} fontWeight="medium" foregroundStyle="secondaryLabel">
              {t.onlineHeroTitle}
            </Text>
            <Spacer />
            <HStack spacing={4} alignment="center">
              <Image
                systemName="circle.fill"
                font={6}
                foregroundStyle={hasOnline ? 'systemGreen' : 'tertiaryLabel'}
              />
              <Text font={12} foregroundStyle="secondaryLabel">
                {hasOnline ? t.statusHasOnline : t.statusAllOffline}
              </Text>
            </HStack>
          </HStack>
          <HStack alignment="lastTextBaseline" spacing={4}>
            <Text
              font={34}
              fontWeight="bold"
              fontDesign="rounded"
              monospacedDigit
              lineLimit={1}
            >
              {String(onlineCount)}
            </Text>
            <Text
              font={17}
              fontWeight="semibold"
              foregroundStyle="secondaryLabel"
              monospacedDigit
            >
              / {totalSubscribed}
            </Text>
            <Text font={13} fontWeight="medium" foregroundStyle="secondaryLabel">
              {t.subscribedUnit}
            </Text>
          </HStack>
        </VStack>
      ) : null}

      {/* 双胶囊汇总条 */}
      {props.data ? (
        <HStack alignment="center" spacing={10} frame={{ maxWidth: 'infinity' }}>
          <HStack
            alignment="center"
            spacing={6}
            padding={{ horizontal: 11, vertical: 8 }}
            frame={{ maxWidth: 'infinity' }}
            background={{
              light: 'rgba(120, 120, 128, 0.08)',
              dark: 'rgba(255, 255, 255, 0.08)'
            }}
            clipShape={{ type: 'rect', cornerRadius: 11, style: 'continuous' }}
          >
            <Image
              systemName="circle.fill"
              font={8}
              foregroundStyle={hasOnline ? 'systemGreen' : 'secondaryLabel'}
            />
            <Text font={12.5} fontWeight="medium" foregroundStyle="secondaryLabel" lineLimit={1}>
              {t.summaryOnline}
            </Text>
            <Spacer minLength={4} />
            <Text font={13.5} fontWeight="semibold" fontDesign="rounded" monospacedDigit>
              {String(onlineCount)}
            </Text>
          </HStack>

          <HStack
            alignment="center"
            spacing={6}
            padding={{ horizontal: 11, vertical: 8 }}
            frame={{ maxWidth: 'infinity' }}
            background={{
              light: 'rgba(120, 120, 128, 0.08)',
              dark: 'rgba(255, 255, 255, 0.08)'
            }}
            clipShape={{ type: 'rect', cornerRadius: 11, style: 'continuous' }}
          >
            <Image
              systemName="bell.fill"
              font={11}
              fontWeight="semibold"
              foregroundStyle="#0C8CE9"
            />
            <Text font={12.5} fontWeight="medium" foregroundStyle="secondaryLabel" lineLimit={1}>
              {t.summaryTotal}
            </Text>
            <Spacer minLength={4} />
            <Text font={13.5} fontWeight="semibold" fontDesign="rounded" monospacedDigit>
              {String(totalSubscribed)}
            </Text>
          </HStack>
        </HStack>
      ) : null}

      {props.data ? <Divider /> : null}

      {/* 订阅好友明细列表 */}
      {friends.length > 0 ? (
        <VStack alignment="leading" spacing={13} frame={{ maxWidth: 'infinity' }}>
          {friends.map(f => (
            <FriendDetailRow
              key={f.id}
              friend={f}
              showLastMatch={props.showLastMatch}
              showTier={props.showTier}
              showLocation={props.showLocation}
              language={props.language}
            />
          ))}
        </VStack>
      ) : props.data ? (
        <Text font={13} foregroundStyle="secondaryLabel">
          {totalSubscribed === 0 ? t.noSubsDesc : t.allOfflineHiddenNote}
        </Text>
      ) : (
        <Text font={13} foregroundStyle="secondaryLabel">
          {props.refreshing ? t.fetchingData : t.tapToRefresh}
        </Text>
      )}

      {/* 底部状态栏 */}
      <VStack spacing={8}>
        <Divider />
        <Text
          font={12}
          foregroundStyle={footerColor}
          lineLimit={2}
          multilineTextAlignment="center"
          frame={{ maxWidth: 'infinity' }}
        >
          {footerText}
        </Text>
      </VStack>
    </VStack>
  )
}
