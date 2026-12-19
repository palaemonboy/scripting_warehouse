import {
  Button,
  HStack,
  Image,
  List,
  Menu,
  NavigationStack,
  Picker,
  Section,
  Spacer,
  Text,
  Toggle,
  Toolbar,
  ToolbarItem,
  VStack,
  Widget,
  useState
} from 'scripting'
import { isCredsReady, loadFriendsSnapshot } from '../api'
import {
  GlassDivider,
  GlassGroup,
  GlassNoteRow,
  GlassSectionHeader,
  glassRowBackground
} from '../components/GlassList'
import { LoonBridgeSheetView } from '../components/LoonBridgeSheetView'
import { PageBackground } from '../components/PageBackground'
import { formatMinutesLabel, getStrings } from '../i18n'
import {
  REFRESH_OPTIONS,
  clearAllDataCaches,
  getKnownFriends,
  loadCreds,
  type AppLanguage,
  type BackgroundThemeId,
  type GameZone,
  type KnownFriendEntry,
  type Settings,
  type WidgetChromeStyle
} from '../settings'

function reloadWidgetsSafely() {
  try {
    Widget.reloadAll()
  } catch {
    console.error('刷新小组件失败')
  }
}

export function SettingsPage(props: {
  settings: Settings
  onDismiss?: () => void
  onUpdateSettings: (next: Settings) => void
  onDataChanged: () => void
}) {
  const t = getStrings(props.settings.language)
  const creds = loadCreds()
  const credsReady = isCredsReady(creds, props.settings.zone)
  const [knownFriends, setKnownFriends] = useState<KnownFriendEntry[]>(() =>
    getKnownFriends()
  )
  const [busy, setBusy] = useState(false)
  const [showBridge, setShowBridge] = useState(false)

  function setFriendVisible(id: string, visible: boolean) {
    const rest = props.settings.hiddenFriendIds.filter(x => x !== id)
    props.onUpdateSettings({
      ...props.settings,
      hiddenFriendIds: visible ? rest : [...rest, id]
    })
  }

  async function onSyncSubscribed() {
    if (busy) return
    setBusy(true)
    try {
      const snap = await loadFriendsSnapshot({ settings: props.settings })
      setKnownFriends(getKnownFriends())
      reloadWidgetsSafely()
      props.onDataChanged()
      await Dialog.alert({
        title: t.refreshedTitle,
        message:
          props.settings.language === 'en'
            ? `Synced ${snap.totalSubscribed} subscribed friend(s), ${snap.onlineCount} online.`
            : `同步成功，共获取到 ${snap.totalSubscribed} 位订阅好友（当前在线 ${snap.onlineCount} 人）。`
      })
    } catch (e: any) {
      await Dialog.alert({
        title: t.refreshFailedTitle,
        message: String(e?.message ?? e)
      })
    } finally {
      setBusy(false)
    }
  }

  async function onPreview(family: 'systemSmall' | 'systemMedium' | 'systemLarge') {
    try {
      await Widget.preview({ family })
    } catch (e: any) {
      await Dialog.alert({
        title: t.previewFailedTitle,
        message: String(e?.message ?? e)
      })
    }
  }

  async function onReloadNow() {
    reloadWidgetsSafely()
    await Dialog.alert({
      title: t.reloadRequestedTitle,
      message: t.reloadRequestedMsg
    })
  }

  async function onClearCaches() {
    clearAllDataCaches()
    reloadWidgetsSafely()
    props.onDataChanged()
    await Dialog.alert({
      title: t.cacheClearedTitle,
      message: t.cacheClearedMsg
    })
  }

  if (showBridge) {
    return (
      <LoonBridgeSheetView
        backgroundTheme={props.settings.backgroundTheme}
        language={props.settings.language}
        onClose={() => setShowBridge(false)}
        onChanged={() => {
          setKnownFriends(getKnownFriends())
          props.onDataChanged()
        }}
      />
    )
  }

  const themeOptions: Array<{ id: BackgroundThemeId; title: string }> = [
    { id: 'mist_haze', title: t.themeMist },
    { id: 'warm_paper', title: t.themeWarm },
    { id: 'cool_blue', title: t.themeBlue },
    { id: 'system_default', title: t.themeSystem }
  ]

  return (
    <NavigationStack>
      <List
        navigationTitle={t.navSettings}
        navigationBarTitleDisplayMode="inline"
        scrollContentBackground="hidden"
        listStyle="plain"
        listRowSeparator="hidden"
        listRowSpacing={12}
        listSectionSpacing={12}
        contentMargins={{
          edges: 'horizontal',
          insets: 16,
          placement: 'scrollContent'
        }}
        background={<PageBackground theme={props.settings.backgroundTheme} />}
        toolbar={
          props.onDismiss ? (
            <Toolbar>
              <ToolbarItem placement="topBarLeading">
                <Button
                  title={t.back}
                  systemImage="chevron.left"
                  labelStyle="iconOnly"
                  action={props.onDismiss}
                />
              </ToolbarItem>
            </Toolbar>
          ) : undefined
        }
      >
        {/* Loon 凭据分组 */}
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title={t.sectionBridge} />}
        >
          <GlassGroup>
            <Button
              buttonStyle="plain"
              frame={{ maxWidth: 'infinity' }}
              action={() => setShowBridge(true)}
            >
              <HStack
                padding={{ vertical: true }}
                frame={{ minHeight: 44, maxWidth: 'infinity' }}
                contentShape="rect"
              >
                <Text>{t.loonBridgeRow}</Text>
                <Spacer />
                <Text
                  foregroundStyle={credsReady ? 'systemGreen' : 'accentColor'}
                  lineLimit={1}
                >
                  {credsReady ? t.bridgeReady : t.bridgeNotReady}
                </Text>
                <Image
                  systemName="chevron.right"
                  foregroundStyle="tertiaryLabel"
                />
              </HStack>
            </Button>
            <GlassDivider />
            <Toggle
              title={t.autoRefreshCt}
              value={props.settings.autoRefreshCt}
              onChanged={(v: boolean) =>
                props.onUpdateSettings({ ...props.settings, autoRefreshCt: v })
              }
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            />
            <GlassDivider />
            <GlassNoteRow text={t.bridgeSettingsNote} />
          </GlassGroup>
        </Section>

        {/* 显示项分组 */}
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title={t.sectionDisplay} />}
        >
          <GlassGroup>
            <Toggle
              title={t.showOffline}
              value={props.settings.showOffline}
              onChanged={(v: boolean) =>
                props.onUpdateSettings({ ...props.settings, showOffline: v })
              }
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            />
            <GlassDivider />
            <Toggle
              title={t.showLastMatch}
              value={props.settings.showLastMatch}
              onChanged={(v: boolean) =>
                props.onUpdateSettings({ ...props.settings, showLastMatch: v })
              }
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            />
            <GlassDivider />
            <Toggle
              title={t.showTier}
              value={props.settings.showTier}
              onChanged={(v: boolean) =>
                props.onUpdateSettings({ ...props.settings, showTier: v })
              }
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            />
            <GlassDivider />
            <Toggle
              title={t.showLocation}
              value={props.settings.showLocation}
              onChanged={(v: boolean) =>
                props.onUpdateSettings({ ...props.settings, showLocation: v })
              }
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            />
            {knownFriends.map(item => (
              <VStack key={item.id} spacing={0} frame={{ maxWidth: 'infinity' }}>
                <GlassDivider />
                <Toggle
                  title={item.name}
                  value={!props.settings.hiddenFriendIds.includes(item.id)}
                  onChanged={(v: boolean) => setFriendVisible(item.id, v)}
                  padding={{ vertical: true }}
                  frame={{ minHeight: 44, maxWidth: 'infinity' }}
                />
              </VStack>
            ))}
            <GlassDivider />
            <Button
              buttonStyle="plain"
              frame={{ maxWidth: 'infinity' }}
              disabled={busy}
              action={() => {
                void onSyncSubscribed()
              }}
            >
              <HStack
                padding={{ vertical: true }}
                frame={{ minHeight: 44, maxWidth: 'infinity' }}
                contentShape="rect"
              >
                <Text foregroundStyle="accentColor">
                  {busy ? t.syncingSubscribed : t.syncSubscribed}
                </Text>
                <Spacer />
                <Image
                  systemName="arrow.clockwise"
                  foregroundStyle="accentColor"
                />
              </HStack>
            </Button>
            <GlassDivider />
            <GlassNoteRow text={t.displayNote} />
          </GlassGroup>
        </Section>

        {/* 小组件分组 */}
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title={t.sectionWidget} />}
        >
          <GlassGroup>
            <Picker
              title={t.gameZone}
              value={props.settings.zone}
              onChanged={(v: string) =>
                props.onUpdateSettings({
                  ...props.settings,
                  zone: (v === 'tft' ? 'tft' : 'lol') as GameZone
                })
              }
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              <Text tag="lol">{t.zoneLol}</Text>
              <Text tag="tft">{t.zoneTft}</Text>
            </Picker>
            <GlassDivider />
            <Picker
              title={t.widgetStyle}
              value={props.settings.widgetChromeStyle}
              onChanged={(v: string) =>
                props.onUpdateSettings({
                  ...props.settings,
                  widgetChromeStyle: (v === 'clear' ? 'clear' : 'color') as WidgetChromeStyle
                })
              }
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              <Text tag="color">{t.styleColor}</Text>
              <Text tag="clear">{t.styleClear}</Text>
            </Picker>
            <GlassDivider />
            <Picker
              title={t.refreshInterval}
              value={String(props.settings.refreshMinutes)}
              onChanged={(v: string) =>
                props.onUpdateSettings({
                  ...props.settings,
                  refreshMinutes: Number(v)
                })
              }
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              {REFRESH_OPTIONS.map(m => (
                <Text key={m} tag={String(m)}>
                  {formatMinutesLabel(m, props.settings.language)}
                </Text>
              ))}
            </Picker>
            <GlassDivider />
            <HStack
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              <Text>{t.previewWidget}</Text>
              <Spacer />
              <Menu title={t.chooseSize}>
                <Button
                  title={t.sizeSmall}
                  systemImage="square"
                  action={() => {
                    void onPreview('systemSmall')
                  }}
                />
                <Button
                  title={t.sizeMedium}
                  systemImage="rectangle"
                  action={() => {
                    void onPreview('systemMedium')
                  }}
                />
                <Button
                  title={t.sizeLarge}
                  systemImage="square.grid.2x2"
                  action={() => {
                    void onPreview('systemLarge')
                  }}
                />
              </Menu>
            </HStack>
            <GlassDivider />
            <Button
              buttonStyle="plain"
              frame={{ maxWidth: 'infinity' }}
              action={() => {
                void onReloadNow()
              }}
            >
              <HStack
                padding={{ vertical: true }}
                frame={{ minHeight: 44, maxWidth: 'infinity' }}
                contentShape="rect"
              >
                <Text foregroundStyle="accentColor">{t.reloadNow}</Text>
                <Spacer />
                <Image
                  systemName="arrow.triangle.2.circlepath"
                  foregroundStyle="accentColor"
                />
              </HStack>
            </Button>
            <GlassDivider />
            <GlassNoteRow text={t.widgetNote} />
          </GlassGroup>
        </Section>

        {/* 外观与语言分组 */}
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title={t.sectionAppearance} />}
        >
          <GlassGroup>
            <Picker
              title={t.language}
              value={props.settings.language}
              onChanged={(v: string) =>
                props.onUpdateSettings({
                  ...props.settings,
                  language: (v === 'en' ? 'en' : 'zh') as AppLanguage
                })
              }
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              <Text tag="zh">{t.langZh}</Text>
              <Text tag="en">{t.langEn}</Text>
            </Picker>
            <GlassDivider />
            <Picker
              title={t.backgroundTheme}
              value={props.settings.backgroundTheme}
              onChanged={(v: string) =>
                props.onUpdateSettings({
                  ...props.settings,
                  backgroundTheme: v as BackgroundThemeId
                })
              }
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              {themeOptions.map(theme => (
                <Text key={theme.id} tag={theme.id}>
                  {theme.title}
                </Text>
              ))}
            </Picker>
          </GlassGroup>
        </Section>

        {/* 关于分组 */}
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title={t.sectionAbout} />}
        >
          <GlassGroup>
            <HStack
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              <Text>{t.version}</Text>
              <Spacer />
              <Text foregroundStyle="secondaryLabel">2.4.1</Text>
            </HStack>
            <GlassDivider />
            <Button
              buttonStyle="plain"
              frame={{ maxWidth: 'infinity' }}
              action={() => {
                void onClearCaches()
              }}
            >
              <HStack
                padding={{ vertical: true }}
                frame={{ minHeight: 44, maxWidth: 'infinity' }}
                contentShape="rect"
              >
                <Text foregroundStyle="systemRed">{t.clearCacheBtn}</Text>
                <Spacer />
                <Image systemName="trash" foregroundStyle="systemRed" />
              </HStack>
            </Button>
          </GlassGroup>
        </Section>
      </List>
    </NavigationStack>
  )
}
