import {
  Button,
  HStack,
  Image,
  List,
  NavigationStack,
  Section,
  Spacer,
  Text,
  Toolbar,
  ToolbarItem,
  Widget,
  useState
} from 'scripting'
import {
  LOON_BRIDGE_URL,
  pullCredsFromLoon,
  refreshSession,
  type MlolCreds
} from '../api'
import { getStrings } from '../i18n'
import {
  clearCreds,
  loadCreds,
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

function maskSecret(val: string, emptyText: string): string {
  if (!val) return emptyText
  if (val.length <= 10) return `${val.slice(0, 3)}***`
  return `${val.slice(0, 6)}… (${val.length})`
}

export function LoonBridgeSheetView(props: {
  backgroundTheme: BackgroundThemeId
  language: AppLanguage
  onClose: () => void
  onChanged: () => void
}) {
  const t = getStrings(props.language)
  const [creds, setCreds] = useState<MlolCreds>(() => loadCreds())
  const [busy, setBusy] = useState(false)
  const [tip, setTip] = useState('')

  async function onPullFromLoon() {
    if (busy) return
    setBusy(true)
    setTip(t.pullingFromLoon)
    try {
      const pull = await pullCredsFromLoon()
      setCreds(pull.creds)
      if (pull.connected) {
        setTip(pull.ready ? t.bridgeReady : t.connectDesc)
        props.onChanged()
        try {
          Widget.reloadAll()
        } catch {
          // ignore
        }
      } else {
        setTip(pull.error || t.refreshFailedTitle)
      }
    } catch (e: any) {
      setTip(String(e?.message ?? e))
    } finally {
      setBusy(false)
    }
  }

  async function onRefreshTicket() {
    if (busy) return
    setBusy(true)
    setTip(t.refreshingTicket)
    try {
      const updated = await refreshSession()
      setCreds(updated)
      setTip(t.refreshedTitle)
      props.onChanged()
      try {
        Widget.reloadAll()
      } catch {
        // ignore
      }
    } catch (e: any) {
      setTip(String(e?.message ?? e))
    } finally {
      setBusy(false)
    }
  }

  async function onClearLocal() {
    const ok = await Dialog.confirm({
      title: t.clearCredsConfirmTitle,
      message: t.clearCredsConfirmMsg
    })
    if (!ok) return
    clearCreds()
    setCreds(loadCreds())
    setTip('')
    props.onChanged()
    try {
      Widget.reloadAll()
    } catch {
      // ignore
    }
  }

  return (
    <NavigationStack>
      <List
        navigationTitle={t.bridgeSheetTitle}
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
              <Button
                title={t.close}
                systemImage="chevron.left"
                labelStyle="iconOnly"
                action={props.onClose}
              />
            </ToolbarItem>
          </Toolbar>
        }
      >
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title={t.bridgeSectionStatus} />}
        >
          <GlassGroup>
            <HStack padding={{ vertical: true }} frame={{ minHeight: 44, maxWidth: 'infinity' }}>
              <Text>{t.bridgeCtLabel}</Text>
              <Spacer />
              <Text foregroundStyle="secondaryLabel" font={13} monospacedDigit>
                {maskSecret(creds.ct, t.bridgeUncaptured)}
              </Text>
            </HStack>
            <GlassDivider />
            <HStack padding={{ vertical: true }} frame={{ minHeight: 44, maxWidth: 'infinity' }}>
              <Text>{t.bridgeTidLabel}</Text>
              <Spacer />
              <Text foregroundStyle="secondaryLabel" font={13} monospacedDigit>
                {maskSecret(creds.tid, t.bridgeUncaptured)}
              </Text>
            </HStack>
            <GlassDivider />
            <HStack padding={{ vertical: true }} frame={{ minHeight: 44, maxWidth: 'infinity' }}>
              <Text>{t.bridgeTokenLabel}</Text>
              <Spacer />
              <Text foregroundStyle="secondaryLabel" font={13} monospacedDigit>
                {maskSecret(creds.access_token, t.bridgeUncaptured)}
              </Text>
            </HStack>
            <GlassDivider />
            <HStack padding={{ vertical: true }} frame={{ minHeight: 44, maxWidth: 'infinity' }}>
              <Text>{t.bridgeSceneLabel}</Text>
              <Spacer />
              <Text foregroundStyle="secondaryLabel" font={13}>
                {Object.keys(creds.scenes || {}).join(', ') || t.bridgeUncaptured}
              </Text>
            </HStack>
            <GlassDivider />
            <GlassNoteRow text={tip || t.bridgeNote} />
          </GlassGroup>
        </Section>

        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title={t.bridgeSectionActions} />}
        >
          <GlassGroup>
            <Button
              buttonStyle="plain"
              frame={{ maxWidth: 'infinity' }}
              disabled={busy}
              action={() => {
                void onPullFromLoon()
              }}
            >
              <HStack
                padding={{ vertical: true }}
                frame={{ minHeight: 44, maxWidth: 'infinity' }}
                contentShape="rect"
              >
                <Text foregroundStyle="accentColor">{t.pullFromLoonBtn}</Text>
                <Spacer />
                <Image systemName="arrow.down.circle" foregroundStyle="accentColor" />
              </HStack>
            </Button>
            <GlassDivider />
            <Button
              buttonStyle="plain"
              frame={{ maxWidth: 'infinity' }}
              disabled={busy || !creds.ct}
              action={() => {
                void onRefreshTicket()
              }}
            >
              <HStack
                padding={{ vertical: true }}
                frame={{ minHeight: 44, maxWidth: 'infinity' }}
                contentShape="rect"
              >
                <Text foregroundStyle={creds.ct ? 'accentColor' : 'tertiaryLabel'}>
                  {t.refreshTicketBtn}
                </Text>
                <Spacer />
                <Image
                  systemName="arrow.triangle.2.circlepath"
                  foregroundStyle={creds.ct ? 'accentColor' : 'tertiaryLabel'}
                />
              </HStack>
            </Button>
            <GlassDivider />
            <Button
              buttonStyle="plain"
              frame={{ maxWidth: 'infinity' }}
              disabled={busy}
              action={() => {
                void onClearLocal()
              }}
            >
              <HStack
                padding={{ vertical: true }}
                frame={{ minHeight: 44, maxWidth: 'infinity' }}
                contentShape="rect"
              >
                <Text foregroundStyle="systemRed">{t.clearCredsBtn}</Text>
                <Spacer />
                <Image systemName="trash" foregroundStyle="systemRed" />
              </HStack>
            </Button>
            <GlassDivider />
            <GlassNoteRow text={`${t.bridgeUrlLabel}: ${LOON_BRIDGE_URL}`} />
          </GlassGroup>
        </Section>
      </List>
    </NavigationStack>
  )
}
