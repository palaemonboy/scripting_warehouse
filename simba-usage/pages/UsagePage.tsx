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
import { loadUsageData, SIMBA_BRAND_HEX, type UsageData } from '../api'
import { getStrings } from '../i18n'
import {
  filterUsage,
  getCachedUsage,
  getCredentials,
  getScheduleWindow,
  type Settings
} from '../settings'
import { CARD_RADIUS } from '../components/GlassList'
import { LoginSheetView } from '../components/LoginSheetView'
import { PageBackground } from '../components/PageBackground'
import { UsageCardView } from '../components/UsageCardView'

function reloadWidgetsSafely() {
  try {
    Widget.reloadAll()
  } catch {
    // ignore
  }
}

export function UsagePage(props: {
  settings: Settings
  revision: number
  onDismiss?: () => void
  onAccountChanged: () => void
}) {
  const t = getStrings(props.settings.language)
  const credentials = getCredentials()
  const [rawUsage, setRawUsage] = useState<UsageData | null>(
    () => getCachedUsage()?.data ?? null
  )
  const [source, setSource] = useState<'live' | 'cache' | 'empty' | 'error'>(() =>
    getCachedUsage() ? 'cache' : 'empty'
  )
  const [errorMessage, setErrorMessage] = useState<string | undefined>(undefined)
  const [refreshing, setRefreshing] = useState(false)
  const [refreshStatus, setRefreshStatus] = useState<'success' | 'failure' | undefined>(
    undefined
  )
  const [showLogin, setShowLogin] = useState(false)

  useEffect(() => {
    const cached = getCachedUsage()
    setRawUsage(cached?.data ?? null)
    setSource(cached ? 'cache' : 'empty')
    setErrorMessage(undefined)
  }, [props.revision])

  async function refreshUsage(mode: 'auto' | 'manual') {
    if (refreshing) return
    if (!getCredentials()) {
      if (mode === 'manual') setShowLogin(true)
      return
    }
    setRefreshing(true)
    setRefreshStatus(undefined)
    setErrorMessage(undefined)
    try {
      const res = await loadUsageData({ mode })
      setRawUsage(res.data)
      setSource(res.source)
      setRefreshStatus('success')
      if (res.source === 'live') {
        reloadWidgetsSafely()
        props.onAccountChanged()
      }
    } catch (e: any) {
      setRefreshStatus('failure')
      setErrorMessage(String(e?.message ?? e))
      if (!rawUsage) setSource('error')
    } finally {
      setRefreshing(false)
      setTimeout(() => setRefreshStatus(undefined), 1800)
    }
  }

  // On launch: use valid JWT if active; otherwise respect scheduled OTP slots (never spam OTPs just by opening the app)
  useEffect(() => {
    if (credentials) {
      void refreshUsage('auto')
    }
  }, [])

  if (showLogin) {
    return (
      <LoginSheetView
        initialEmail={credentials?.email ?? ''}
        initialOtpUrl={credentials?.otpUrl ?? ''}
        hasExistingAccount={credentials != null}
        backgroundTheme={props.settings.backgroundTheme}
        language={props.settings.language}
        onClose={() => setShowLogin(false)}
        onSaved={() => {
          props.onAccountChanged()
          const cached = getCachedUsage()
          if (cached) {
            setRawUsage(cached.data)
            setSource('live')
          } else {
            setRawUsage(null)
            setSource('empty')
          }
        }}
      />
    )
  }

  const { nextSlotTimeLabel } = getScheduleWindow(props.settings.schedulePreset)
  const visibleUsage = rawUsage
    ? filterUsage(rawUsage, props.settings, { nextSyncLabel: nextSlotTimeLabel })
    : null

  return (
    <NavigationStack>
      <List
        navigationTitle={t.navUsage}
        navigationBarTitleDisplayMode="inline"
        scrollContentBackground="hidden"
        listStyle="plain"
        listRowSeparator="hidden"
        background={<PageBackground theme={props.settings.backgroundTheme} />}
        refreshable={() => refreshUsage('manual')}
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
                title={credentials ? t.account : t.login}
                systemImage={credentials ? 'person.crop.circle' : 'plus'}
                labelStyle="iconOnly"
                action={() => setShowLogin(true)}
              />
            </ToolbarItem>
          </Toolbar>
        }
      >
        {credentials ? (
          <UsageCardView
            email={credentials.email}
            maskEmail={props.settings.maskEmail}
            progressStyle={props.settings.progressStyle}
            language={props.settings.language}
            usage={visibleUsage}
            source={source}
            errorMessage={errorMessage}
            refreshing={refreshing}
            refreshStatus={refreshStatus}
            onRefresh={() => {
              void refreshUsage('manual')
            }}
          />
        ) : (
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
            shadow={{ color: 'rgba(120,64,38,0.12)', radius: 12, y: 5 }}
            listRowBackground={<></>}
            listRowSeparator="hidden"
            listRowInsets={{ top: 24, bottom: 16, leading: 16, trailing: 16 }}
          >
            <Image
              systemName="dot.radiowaves.left.and.right"
              font={36}
              foregroundStyle={SIMBA_BRAND_HEX}
            />
            <VStack spacing={6}>
              <Text font={18} fontWeight="bold" multilineTextAlignment="center">
                {t.connectTitle}
              </Text>
              <Text
                font={13}
                foregroundStyle="secondaryLabel"
                multilineTextAlignment="center"
              >
                {t.connectDesc}
              </Text>
            </VStack>
            <Button
              buttonStyle="glassProminent"
              tint={SIMBA_BRAND_HEX}
              action={() => setShowLogin(true)}
            >
              <HStack spacing={6} padding={{ horizontal: 16, vertical: 6 }}>
                <Image systemName="envelope.badge.shield.half.filled" font={14} />
                <Text font={15} fontWeight="semibold">
                  {t.connectBtn}
                </Text>
              </HStack>
            </Button>
          </VStack>
        )}
      </List>
    </NavigationStack>
  )
}
