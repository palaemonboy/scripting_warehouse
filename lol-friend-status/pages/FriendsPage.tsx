import {
  Button,
  HStack,
  Image,
  List,
  NavigationStack,
  Text,
  Toolbar,
  ToolbarItem,
  VStack,
  Widget,
  useEffect,
  useState
} from 'scripting'
import {
  isCredsReady,
  loadFriendsSnapshot,
  type FriendsSnapshot
} from '../api'
import { FriendsCardView } from '../components/FriendsCardView'
import { CARD_RADIUS } from '../components/GlassList'
import { LoonBridgeSheetView } from '../components/LoonBridgeSheetView'
import { PageBackground } from '../components/PageBackground'
import { getStrings } from '../i18n'
import {
  filterFriends,
  getCachedSnapshot,
  loadCreds,
  type Settings
} from '../settings'

function reloadWidgetsSafely() {
  try {
    Widget.reloadAll()
  } catch {
    // ignore
  }
}

export function FriendsPage(props: {
  settings: Settings
  revision: number
  onDismiss?: () => void
  onDataChanged: () => void
}) {
  const t = getStrings(props.settings.language)
  const [rawSnapshot, setRawSnapshot] = useState<FriendsSnapshot | null>(
    () => getCachedSnapshot()?.data ?? null
  )
  const [source, setSource] = useState<'live' | 'cache' | 'empty' | 'error'>(() =>
    getCachedSnapshot() ? 'cache' : 'empty'
  )
  const [errorMessage, setErrorMessage] = useState<string | undefined>(undefined)
  const [needSetup, setNeedSetup] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [refreshStatus, setRefreshStatus] = useState<'success' | 'failure' | undefined>(
    undefined
  )
  const [showBridge, setShowBridge] = useState(false)

  useEffect(() => {
    const cached = getCachedSnapshot()
    setRawSnapshot(cached?.data ?? null)
    setSource(cached ? 'cache' : 'empty')
    setErrorMessage(undefined)
  }, [props.revision])

  async function refreshNow() {
    if (refreshing) return
    setRefreshing(true)
    setRefreshStatus(undefined)
    setErrorMessage(undefined)
    setNeedSetup(false)
    try {
      const snap = await loadFriendsSnapshot({ settings: props.settings })
      setRawSnapshot(snap)
      setSource('live')
      setRefreshStatus('success')
      reloadWidgetsSafely()
      props.onDataChanged()
    } catch (e: any) {
      setRefreshStatus('failure')
      setErrorMessage(String(e?.message ?? e))
      if (e?.name === 'NoCredentialsError') {
        setNeedSetup(true)
      }
      if (!rawSnapshot) setSource('error')
    } finally {
      setRefreshing(false)
      setTimeout(() => setRefreshStatus(undefined), 1800)
    }
  }

  useEffect(() => {
    void refreshNow()
  }, [])

  if (showBridge) {
    return (
      <LoonBridgeSheetView
        backgroundTheme={props.settings.backgroundTheme}
        language={props.settings.language}
        onClose={() => setShowBridge(false)}
        onChanged={() => {
          props.onDataChanged()
          void refreshNow()
        }}
      />
    )
  }

  const credsReady = isCredsReady(loadCreds(), props.settings.zone)
  const visibleData = rawSnapshot
    ? filterFriends(rawSnapshot, props.settings)
    : null

  return (
    <NavigationStack>
      <List
        navigationTitle={t.navFriends}
        navigationBarTitleDisplayMode="inline"
        scrollContentBackground="hidden"
        listStyle="plain"
        listRowSeparator="hidden"
        background={<PageBackground theme={props.settings.backgroundTheme} />}
        refreshable={refreshNow}
        toolbar={
          <Toolbar>
            {props.onDismiss ? (
              <ToolbarItem placement="topBarLeading">
                <Button
                  title={t.back}
                  systemImage="chevron.left"
                  labelStyle="iconOnly"
                  action={props.onDismiss}
                />
              </ToolbarItem>
            ) : null}
            <ToolbarItem placement="topBarTrailing">
              <Button
                title={t.bridge}
                systemImage={credsReady ? 'link.circle' : 'exclamationmark.circle'}
                labelStyle="iconOnly"
                action={() => setShowBridge(true)}
              />
            </ToolbarItem>
          </Toolbar>
        }
      >
        {needSetup && !visibleData ? (
          <VStack
            alignment="center"
            spacing={14}
            padding={24}
            frame={{ maxWidth: 'infinity' }}
            glassEffect={{
              glass: UIGlass.regular(),
              shape: {
                type: 'rect',
                cornerRadius: CARD_RADIUS,
                style: 'continuous'
              }
            }}
            shadow={{ color: 'rgba(72,88,120,0.14)', radius: 12, y: 5 }}
            listRowBackground={<></>}
            listRowSeparator="hidden"
            listRowInsets={{ top: 24, bottom: 16, leading: 16, trailing: 16 }}
          >
            <Image
              systemName="gamecontroller.fill"
              font={34}
              foregroundStyle="#0C8CE9"
            />
            <VStack spacing={6}>
              <Text font={18} fontWeight="semibold" multilineTextAlignment="center">
                {t.connectTitle}
              </Text>
              <Text
                font={13}
                foregroundStyle="secondaryLabel"
                multilineTextAlignment="center"
              >
                {errorMessage || t.connectDesc}
              </Text>
            </VStack>
            <Button
              buttonStyle="glassProminent"
              action={() => setShowBridge(true)}
            >
              <HStack spacing={6} padding={{ horizontal: 16, vertical: 6 }}>
                <Image systemName="link.circle.fill" font={14} />
                <Text font={15} fontWeight="semibold">
                  {t.connectBtn}
                </Text>
              </HStack>
            </Button>
          </VStack>
        ) : (
          <FriendsCardView
            data={visibleData}
            showLastMatch={props.settings.showLastMatch}
            showTier={props.settings.showTier}
            showLocation={props.settings.showLocation}
            language={props.settings.language}
            source={source}
            errorMessage={errorMessage}
            refreshing={refreshing}
            refreshStatus={refreshStatus}
            onRefresh={() => {
              void refreshNow()
            }}
          />
        )}
      </List>
    </NavigationStack>
  )
}
