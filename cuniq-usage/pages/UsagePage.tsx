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
import { loadUsageData, type UsageData } from '../api'
import { getStrings } from '../i18n'
import {
  filterUsage,
  getCachedUsage,
  getCredentials,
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

  async function refreshNow() {
    if (refreshing) return
    if (!getCredentials()) {
      setShowLogin(true)
      return
    }
    setRefreshing(true)
    setRefreshStatus(undefined)
    setErrorMessage(undefined)
    try {
      const data = await loadUsageData()
      setRawUsage(data)
      setSource('live')
      setRefreshStatus('success')
      reloadWidgetsSafely()
      props.onAccountChanged()
    } catch (e: any) {
      setRefreshStatus('failure')
      setErrorMessage(String(e?.message ?? e))
      if (!rawUsage) setSource('error')
    } finally {
      setRefreshing(false)
      setTimeout(() => setRefreshStatus(undefined), 1800)
    }
  }

  // 启动时自动检查 Keychain：有账号直接自动拉取，无需重新输入
  useEffect(() => {
    if (credentials) {
      void refreshNow()
    }
  }, [])

  if (showLogin) {
    return (
      <LoginSheetView
        initialUsername={credentials?.username ?? ''}
        initialPassword={credentials?.password ?? ''}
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

  const visibleUsage = rawUsage ? filterUsage(rawUsage, props.settings) : null

  return (
    <NavigationStack>
      <List
        navigationTitle={t.navUsage}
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
            email={credentials.username}
            maskEmail={props.settings.maskEmail}
            progressStyle={props.settings.progressStyle}
            language={props.settings.language}
            usage={visibleUsage}
            source={source}
            errorMessage={errorMessage}
            refreshing={refreshing}
            refreshStatus={refreshStatus}
            onRefresh={() => {
              void refreshNow()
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
            shadow={{ color: 'rgba(72,88,120,0.14)', radius: 12, y: 5 }}
            listRowBackground={<></>}
            listRowSeparator="hidden"
            listRowInsets={{ top: 24, bottom: 16, leading: 16, trailing: 16 }}
          >
            <Image
              systemName="antenna.radiowaves.left.and.right"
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
                {t.connectDesc}
              </Text>
            </VStack>
            <Button
              buttonStyle="glassProminent"
              action={() => setShowLogin(true)}
            >
              <HStack spacing={6} padding={{ horizontal: 16, vertical: 6 }}>
                <Image systemName="person.badge.key.fill" font={14} />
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
