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
import { getJwtRemainingMinutes, loadUsageData, SIMBA_BRAND_HEX } from '../api'
import { formatMinutesLabel, getStrings } from '../i18n'
import {
  API_REFRESH_OPTIONS,
  getCachedUsage,
  getCredentials,
  getKnownAllowances,
  getScheduleWindow,
  maskEmailAddress,
  SCHEDULE_PRESETS,
  type AppLanguage,
  type BackgroundThemeId,
  type ProgressStyle,
  type SchedulePresetId,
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
    console.error('Failed to reload SIMBA widgets')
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
  const cachedUsage = getCachedUsage()?.data ?? null
  const availableLines = cachedUsage?.lines ?? []

  const [allowances, setAllowances] = useState<string[]>(() => getKnownAllowances())
  const [busy, setBusy] = useState(false)
  const [showLogin, setShowLogin] = useState(false)

  const allowanceList = [
    ...allowances,
    ...props.settings.hiddenAllowances.filter(a => !allowances.includes(a))
  ]

  function setAllowanceVisible(name: string, visible: boolean) {
    const rest = props.settings.hiddenAllowances.filter(a => a !== name)
    props.onUpdateSettings({
      ...props.settings,
      hiddenAllowances: visible ? rest : [...rest, name]
    })
  }

  async function onRefreshPlans() {
    if (busy) return
    setBusy(true)
    try {
      if (!getCredentials()) throw new Error(t.needLoginFirst)
      const res = await loadUsageData({ mode: 'manual' })
      setAllowances(getKnownAllowances())
      reloadWidgetsSafely()
      props.onAccountChanged()
      const dataCount = res.data.lines[0]?.dataItems.length ?? 0
      await Dialog.alert({
        title: t.refreshedTitle,
        message:
          dataCount > 0
            ? props.settings.language === 'zh'
              ? `同步成功，共获取到 ${dataCount} 个流量套餐项。`
              : `Synced ${dataCount} data allowance(s).`
            : t.noPlansFetched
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
        initialEmail={credentials?.email ?? ''}
        initialOtpUrl={credentials?.otpUrl ?? ''}
        hasExistingAccount={credentials != null}
        backgroundTheme={props.settings.backgroundTheme}
        language={props.settings.language}
        onClose={() => setShowLogin(false)}
        onSaved={() => {
          setAllowances(getKnownAllowances())
          props.onAccountChanged()
        }}
      />
    )
  }

  const accountSummary = credentials
    ? props.settings.maskEmail
      ? maskEmailAddress(credentials.email)
      : credentials.email
    : t.notLoggedIn

  const jwtLeftMin = credentials ? getJwtRemainingMinutes(credentials.email) : 0
  const { nextSlotTimeLabel } = getScheduleWindow(props.settings.schedulePreset)
  const jwtStatusValue =
    jwtLeftMin > 0
      ? `${jwtLeftMin} ${t.jwtValidSuffix}`
      : `${t.jwtExpiredLabel} (${nextSlotTimeLabel})`

  const themeOptions: Array<{ id: BackgroundThemeId; title: string }> = [
    { id: 'warm_paper', title: t.themeWarm },
    { id: 'mist_haze', title: t.themeMist },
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
        {/* Account Section */}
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
                <Text>{t.simbaAccount}</Text>
                <Spacer />
                <Text
                  foregroundStyle={credentials ? 'secondaryLabel' : SIMBA_BRAND_HEX}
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

            {availableLines.length > 1 ? (
              <VStack spacing={0} frame={{ maxWidth: 'infinity' }}>
                <GlassDivider />
                <Picker
                  title={t.lineSelection}
                  value={props.settings.selectedMsisdn || availableLines[0].msisdn}
                  onChanged={(v: string) =>
                    props.onUpdateSettings({ ...props.settings, selectedMsisdn: v })
                  }
                  pickerStyle="menu"
                  padding={{ vertical: true }}
                  frame={{ minHeight: 44, maxWidth: 'infinity' }}
                >
                  {availableLines.map(line => (
                    <Text key={line.msisdn} tag={line.msisdn}>
                      {line.msisdn}
                    </Text>
                  ))}
                </Picker>
              </VStack>
            ) : null}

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

        {/* Sync Schedule & Token Section */}
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title={t.sectionSchedule} />}
        >
          <GlassGroup>
            <Picker
              title={t.otpScheduleTitle}
              value={props.settings.schedulePreset}
              onChanged={(v: string) =>
                props.onUpdateSettings({
                  ...props.settings,
                  schedulePreset: v as SchedulePresetId
                })
              }
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              {SCHEDULE_PRESETS.map(p => (
                <Text key={p.id} tag={p.id}>
                  {props.settings.language === 'zh' ? p.labelZh : p.labelEn}
                </Text>
              ))}
            </Picker>
            <GlassDivider />
            <Picker
              title={t.apiRefreshTitle}
              value={String(props.settings.apiRefreshMinutes)}
              onChanged={(v: string) =>
                props.onUpdateSettings({
                  ...props.settings,
                  apiRefreshMinutes: Number(v)
                })
              }
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              {API_REFRESH_OPTIONS.map(m => (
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
              <Text>{t.jwtStatusTitle}</Text>
              <Spacer />
              <Text
                font={13}
                foregroundStyle={jwtLeftMin > 0 ? 'systemGreen' : 'secondaryLabel'}
                monospacedDigit
                lineLimit={1}
              >
                {jwtStatusValue}
              </Text>
            </HStack>
            <GlassDivider />
            <GlassNoteRow text={t.scheduleNote} />
          </GlassGroup>
        </Section>

        {/* Display Items Section */}
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title={t.sectionDisplay} />}
        >
          <GlassGroup>
            <Toggle
              title={t.showBalance}
              value={!props.settings.hideBalance}
              onChanged={(v: boolean) =>
                props.onUpdateSettings({ ...props.settings, hideBalance: !v })
              }
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            />
            <GlassDivider />
            <Toggle
              title={t.showVoice}
              value={!props.settings.hideVoice}
              onChanged={(v: boolean) =>
                props.onUpdateSettings({ ...props.settings, hideVoice: !v })
              }
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            />
            <GlassDivider />
            <Toggle
              title={t.showSms}
              value={!props.settings.hideSms}
              onChanged={(v: boolean) =>
                props.onUpdateSettings({ ...props.settings, hideSms: !v })
              }
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            />

            {allowanceList.map(name => (
              <VStack key={name} spacing={0} frame={{ maxWidth: 'infinity' }}>
                <GlassDivider />
                <Toggle
                  title={name}
                  value={!props.settings.hiddenAllowances.includes(name)}
                  onChanged={(v: boolean) => setAllowanceVisible(name, v)}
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
              action={onRefreshPlans}
            >
              <HStack
                padding={{ vertical: true }}
                frame={{ minHeight: 44, maxWidth: 'infinity' }}
                contentShape="rect"
              >
                <Text foregroundStyle={SIMBA_BRAND_HEX}>
                  {busy ? t.refreshingPlans : t.refreshPlans}
                </Text>
                <Spacer />
                <Image
                  systemName="arrow.clockwise"
                  foregroundStyle={SIMBA_BRAND_HEX}
                />
              </HStack>
            </Button>
            <GlassDivider />
            <GlassNoteRow text={t.displayNote} />
          </GlassGroup>
        </Section>

        {/* Widget Style Section */}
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
                <Text foregroundStyle={SIMBA_BRAND_HEX}>{t.reloadNow}</Text>
                <Spacer />
                <Image
                  systemName="arrow.triangle.2.circlepath"
                  foregroundStyle={SIMBA_BRAND_HEX}
                />
              </HStack>
            </Button>
            <GlassDivider />
            <GlassNoteRow text={t.widgetNote} />
          </GlassGroup>
        </Section>

        {/* Appearance & Language Section */}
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
                  language: (v === 'zh' ? 'zh' : 'en') as AppLanguage
                })
              }
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              <Text tag="en">{t.langEn}</Text>
              <Text tag="zh">{t.langZh}</Text>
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

        {/* About Section */}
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
              <Text foregroundStyle="secondaryLabel">1.0.0</Text>
            </HStack>
          </GlassGroup>
        </Section>
      </List>
    </NavigationStack>
  )
}
