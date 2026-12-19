import { Tab, TabView, Widget, useState } from 'scripting'
import { getStrings } from '../i18n'
import { loadSettings, saveSettings, type Settings } from '../settings'
import { FriendsPage } from '../pages/FriendsPage'
import { SettingsPage } from '../pages/SettingsPage'

export function AppRoot(props: { onDismiss?: () => void }) {
  const [settings, setSettings] = useState<Settings>(() => loadSettings())
  const [revision, setRevision] = useState(0)
  const t = getStrings(settings.language)

  function updateSettings(next: Settings) {
    setSettings(next)
    try {
      saveSettings(next)
    } catch {
      console.error('保存设置失败')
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
      <Tab title={t.tabFriends} systemImage="person.2.fill" value="friends">
        <FriendsPage
          settings={settings}
          revision={revision}
          onDismiss={props.onDismiss}
          onDataChanged={bumpRevision}
        />
      </Tab>
      <Tab title={t.tabSettings} systemImage="gearshape.fill" value="settings">
        <SettingsPage
          settings={settings}
          onDismiss={props.onDismiss}
          onUpdateSettings={updateSettings}
          onDataChanged={bumpRevision}
        />
      </Tab>
    </TabView>
  )
}
