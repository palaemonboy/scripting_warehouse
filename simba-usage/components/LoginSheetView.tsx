import {
  Button,
  HStack,
  Image,
  List,
  NavigationStack,
  Section,
  Spacer,
  Text,
  TextField,
  Toolbar,
  ToolbarItem,
  Widget,
  useState
} from 'scripting'
import { loadUsageData } from '../api'
import { getStrings } from '../i18n'
import {
  clearCredentials,
  getCredentials,
  saveCredentials,
  type AppLanguage,
  type BackgroundThemeId
} from '../settings'
import {
  GlassDivider,
  GlassGroup,
  GlassNoteRow,
  GlassSectionHeader,
  glassRowBackground
} from './GlassList'
import { PageBackground } from './PageBackground'

function reloadWidgetsSafely() {
  try {
    Widget.reloadAll()
  } catch {
    // ignore
  }
}

export function LoginSheetView(props: {
  initialEmail?: string
  initialOtpUrl?: string
  hasExistingAccount: boolean
  backgroundTheme: BackgroundThemeId
  language: AppLanguage
  onClose: () => void
  onSaved: () => void
}) {
  const t = getStrings(props.language)
  const stored = getCredentials()
  const [email, setEmail] = useState(
    () => stored?.email || props.initialEmail || ''
  )
  const [otpUrl, setOtpUrl] = useState(
    () => stored?.otpUrl || props.initialOtpUrl || ''
  )
  const [busy, setBusy] = useState(false)
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [statusError, setStatusError] = useState(false)

  async function onTestAndSave() {
    if (busy) return
    setBusy(true)
    setStatusError(false)
    setStatusMessage(t.verifyingLogin)
    try {
      saveCredentials(email, otpUrl)
      const res = await loadUsageData({ mode: 'manual', forceLogin: true })
      reloadWidgetsSafely()
      const line = res.data.lines[0]
      const bal = line?.balance ? `S$${line.balance.amount}` : 'N/A'
      const dataCount = line?.dataItems.length ?? 0
      setStatusMessage(
        props.language === 'zh'
          ? `登录成功：余额 ${bal}，共 ${dataCount} 个流量套餐。`
          : `Signed in: Wallet ${bal}, ${dataCount} data plan(s).`
      )
      props.onSaved()
      props.onClose()
    } catch (e: any) {
      setStatusError(true)
      setStatusMessage(String(e?.message ?? e))
    } finally {
      setBusy(false)
    }
  }

  async function onSaveOnly() {
    if (busy) return
    try {
      saveCredentials(email, otpUrl)
      reloadWidgetsSafely()
      props.onSaved()
      props.onClose()
    } catch (e: any) {
      setStatusError(true)
      setStatusMessage(String(e?.message ?? e))
    }
  }

  async function onLogout() {
    if (busy) return
    const confirmed = await Dialog.confirm({
      title: t.logoutConfirmTitle,
      message: t.logoutConfirmMsg,
      confirmLabel: t.logout,
      cancelLabel: t.cancel
    })
    if (!confirmed) return
    clearCredentials()
    reloadWidgetsSafely()
    props.onSaved()
    props.onClose()
  }

  return (
    <NavigationStack>
      <List
        navigationTitle={props.hasExistingAccount ? t.manageAccount : t.loginSimba}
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
        background={<PageBackground theme={props.backgroundTheme} />}
        toolbar={
          <Toolbar>
            <ToolbarItem placement="topBarLeading">
              <Button title={t.cancel} action={props.onClose} disabled={busy} />
            </ToolbarItem>
          </Toolbar>
        }
      >
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title={t.credentialsHeader} />}
        >
          <GlassGroup>
            <TextField
              title={t.emailTitle}
              value={email}
              onChanged={setEmail}
              prompt={t.emailPrompt}
              keyboardType="emailAddress"
              textInputAutocapitalization="never"
              autocorrectionDisabled
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            />
            <GlassDivider />
            <TextField
              title={t.otpUrlTitle}
              value={otpUrl}
              onChanged={setOtpUrl}
              prompt={t.otpUrlPrompt}
              keyboardType="URL"
              textInputAutocapitalization="never"
              autocorrectionDisabled
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            />
            <GlassDivider />
            <GlassNoteRow text={t.credentialsNote} />
          </GlassGroup>
        </Section>

        {statusMessage ? (
          <Section listRowBackground={glassRowBackground}>
            <GlassGroup>
              <HStack
                spacing={8}
                alignment="center"
                padding={{ vertical: true }}
                frame={{ minHeight: 44, maxWidth: 'infinity' }}
              >
                <Image
                  systemName={
                    statusError
                      ? 'exclamationmark.triangle.fill'
                      : 'arrow.triangle.2.circlepath'
                  }
                  foregroundStyle={statusError ? 'systemRed' : '#FF5A1F'}
                />
                <Text
                  font={13}
                  foregroundStyle={statusError ? 'systemRed' : 'secondaryLabel'}
                  frame={{ maxWidth: 'infinity', alignment: 'leading' }}
                >
                  {statusMessage}
                </Text>
              </HStack>
            </GlassGroup>
          </Section>
        ) : null}

        <Section listRowBackground={glassRowBackground}>
          <GlassGroup>
            <Button
              buttonStyle="plain"
              frame={{ maxWidth: 'infinity' }}
              disabled={busy}
              action={onTestAndSave}
            >
              <HStack
                padding={{ vertical: true }}
                frame={{ minHeight: 44, maxWidth: 'infinity' }}
                contentShape="rect"
              >
                <Text fontWeight="semibold" foregroundStyle="#FF5A1F">
                  {busy ? t.testingLogin : t.testAndSave}
                </Text>
                <Spacer />
                <Image
                  systemName="checkmark.circle.fill"
                  foregroundStyle="#FF5A1F"
                />
              </HStack>
            </Button>
            <GlassDivider />
            <Button
              buttonStyle="plain"
              frame={{ maxWidth: 'infinity' }}
              disabled={busy}
              action={onSaveOnly}
            >
              <HStack
                padding={{ vertical: true }}
                frame={{ minHeight: 44, maxWidth: 'infinity' }}
                contentShape="rect"
              >
                <Text>{t.saveOnly}</Text>
                <Spacer />
                <Image
                  systemName="square.and.arrow.down"
                  foregroundStyle="tertiaryLabel"
                />
              </HStack>
            </Button>
          </GlassGroup>
        </Section>

        {props.hasExistingAccount ? (
          <Section listRowBackground={glassRowBackground}>
            <GlassGroup>
              <Button
                buttonStyle="plain"
                frame={{ maxWidth: 'infinity' }}
                disabled={busy}
                action={onLogout}
              >
                <HStack
                  padding={{ vertical: true }}
                  frame={{ minHeight: 44, maxWidth: 'infinity' }}
                  contentShape="rect"
                >
                  <Text foregroundStyle="systemRed">{t.logout}</Text>
                  <Spacer />
                  <Image
                    systemName="rectangle.portrait.and.arrow.right"
                    foregroundStyle="systemRed"
                  />
                </HStack>
              </Button>
            </GlassGroup>
          </Section>
        ) : null}
      </List>
    </NavigationStack>
  )
}
