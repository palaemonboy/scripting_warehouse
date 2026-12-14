import { Tab, TabView, Widget, useState } from 'scripting'
import { getStrings } from '../i18n'
import { loadSettings, saveSettings, type Settings } from '../settings'
import { SettingsPage } from '../pages/SettingsPage'
import { UsagePage } from '../pages/UsagePage'

export function AppRoot(props: { onDismiss?: () => void }) {
  const [settings, setSettings] = useState<Settings>(() => loadSettings())
  const [revision, setRevision] = useState(0)
  const t = getStrings(settings.language)

  function updateSettings(next: Settings) {
    setSettings(next)
    try {
      saveSettings(next)
    } catch {
      console.error('Failed to save SIMBA settings')
    }
    try {
      Widget.reloadAll()
    } catch {
      // ignore
    }
  }

  function bumpRevision() {
    setRevision(v => v + 1)
  }

  return (
    <TabView>
      <Tab title={t.tabUsage} systemImage="antenna.radiowaves.left.and.right" value="usage">
        <UsagePage
          settings={settings}
          revision={revision}
          onDismiss={props.onDismiss}
          onAccountChanged={bumpRevision}
        />
      </Tab>
      <Tab title={t.tabSettings} systemImage="gearshape.fill" value="settings">
        <SettingsPage
          settings={settings}
          onDismiss={props.onDismiss}
          onUpdateSettings={updateSettings}
          onAccountChanged={bumpRevision}
        />
      </Tab>
    </TabView>
  )
}
