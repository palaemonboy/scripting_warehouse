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
import { loadUsageData } from '../api'
import { formatMinutesLabel, getStrings } from '../i18n'
import {
  getCredentials,
  getKnownRegions,
  maskEmailAddress,
  REFRESH_OPTIONS,
  type AppLanguage,
  type BackgroundThemeId,
  type ProgressStyle,
  type Settings,
  type WidgetChromeStyle
} from '../settings'
import {
  GlassDivider,
  GlassGroup,
  GlassNoteRow,
  GlassSectionHeader,
  glassRowBackground
} from '../components/GlassList'
import { LoginSheetView } from '../components/LoginSheetView'
import { PageBackground } from '../components/PageBackground'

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
  onAccountChanged: () => void
}) {
  const t = getStrings(props.settings.language)
  const credentials = getCredentials()
  const [regions, setRegions] = useState<string[]>(() => getKnownRegions())
  const [busy, setBusy] = useState(false)
  const [showLogin, setShowLogin] = useState(false)

  const regionList = [
    ...regions,
    ...props.settings.hiddenRegions.filter(r => !regions.includes(r))
  ]

  function setRegionVisible(name: string, visible: boolean) {
    const rest = props.settings.hiddenRegions.filter(r => r !== name)
    props.onUpdateSettings({
      ...props.settings,
      hiddenRegions: visible ? rest : [...rest, name]
    })
  }

  async function onRefreshRegions() {
    if (busy) return
    setBusy(true)
    try {
      if (!getCredentials()) throw new Error(t.needLoginFirst)
      const data = await loadUsageData()
      setRegions(getKnownRegions())
      reloadWidgetsSafely()
      props.onAccountChanged()
      await Dialog.alert({
        title: t.refreshedTitle,
        message:
          data.flows.length > 0
            ? props.settings.language === 'en'
              ? `Synced ${data.flows.length} data region(s).`
              : `同步成功，共获取到 ${data.flows.length} 个流量地区。`
            : t.noRegionsFetched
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
          setRegions(getKnownRegions())
          props.onAccountChanged()
        }}
      />
    )
  }

  const accountSummary = credentials
    ? props.settings.maskEmail
      ? maskEmailAddress(credentials.username)
      : credentials.username
    : t.notLoggedIn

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
        {/* 账号分组 */}
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title={t.sectionAccount} />}
        >
          <GlassGroup>
            <Button
              buttonStyle="plain"
              frame={{ maxWidth: 'infinity' }}
              action={() => setShowLogin(true)}
            >
              <HStack
                padding={{ vertical: true }}
                frame={{ minHeight: 44, maxWidth: 'infinity' }}
                contentShape="rect"
              >
                <Text>{t.cuniqAccount}</Text>
                <Spacer />
                <Text
                  foregroundStyle={credentials ? 'secondaryLabel' : 'accentColor'}
                  lineLimit={1}
                >
                  {accountSummary}
                </Text>
                <Image
                  systemName="chevron.right"
                  foregroundStyle="tertiaryLabel"
                />
              </HStack>
            </Button>
            <GlassDivider />
            <Toggle
              title={t.privacyMode}
              value={props.settings.maskEmail}
              onChanged={(v: boolean) =>
                props.onUpdateSettings({ ...props.settings, maskEmail: v })
              }
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            />
          </GlassGroup>
        </Section>

        {/* 显示项分组 */}
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title={t.sectionDisplay} />}
        >
          <GlassGroup>
            <Toggle
              title={t.balanceTitle}
              value={!props.settings.hideBalance}
              onChanged={(v: boolean) =>
                props.onUpdateSettings({ ...props.settings, hideBalance: !v })
              }
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            />
            <GlassDivider />
            <Toggle
              title={t.voiceTitle}
              value={!props.settings.hideVoice}
              onChanged={(v: boolean) =>
                props.onUpdateSettings({ ...props.settings, hideVoice: !v })
              }
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            />
            <GlassDivider />
            <Toggle
              title={t.smsTitle}
              value={!props.settings.hideSms}
              onChanged={(v: boolean) =>
                props.onUpdateSettings({ ...props.settings, hideSms: !v })
              }
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            />
            {regionList.map(name => (
              <VStack key={name} spacing={0} frame={{ maxWidth: 'infinity' }}>
                <GlassDivider />
                <Toggle
                  title={name}
                  value={!props.settings.hiddenRegions.includes(name)}
                  onChanged={(v: boolean) => setRegionVisible(name, v)}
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
              action={onRefreshRegions}
            >
              <HStack
                padding={{ vertical: true }}
                frame={{ minHeight: 44, maxWidth: 'infinity' }}
                contentShape="rect"
              >
                <Text foregroundStyle="accentColor">
                  {busy ? t.refreshingRegions : t.refreshRegions}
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
              title={t.progressStyle}
              value={props.settings.progressStyle}
              onChanged={(v: string) =>
                props.onUpdateSettings({
                  ...props.settings,
                  progressStyle: (v === 'ring' ? 'ring' : 'bar') as ProgressStyle
                })
              }
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              <Text tag="bar">{t.progressBar}</Text>
              <Text tag="ring">{t.progressRing}</Text>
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
              action={onReloadNow}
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
              <Text foregroundStyle="secondaryLabel">2.2.0</Text>
            </HStack>
          </GlassGroup>
        </Section>
      </List>
    </NavigationStack>
  )
}
