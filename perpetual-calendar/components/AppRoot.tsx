import { Navigation, Tab, TabView, Widget, useState } from 'scripting'
import { loadSettings, saveSettings, type CalendarSettings } from '../settings'
import { CalendarPage } from '../pages/CalendarPage'
import { CountdownsPage } from '../pages/CountdownsPage'
import { SettingsPage } from '../pages/SettingsPage'

function reloadWidgetsSafely() {
  try {
    Widget.reloadAll()
  } catch {
    // ignore
  }
}

export function AppRoot() {
  const dismiss = Navigation.useDismiss()
  const [tab, setTab] = useState(0)
  const [settings, setSettings] = useState<CalendarSettings>(() => loadSettings())
  const [revision, setRevision] = useState(0)

  function handleUpdateSettings(next: CalendarSettings) {
    setSettings(next)
    saveSettings(next)
    setRevision(r => r + 1)
    reloadWidgetsSafely()
  }

  function handleDataChanged() {
    setRevision(r => r + 1)
    reloadWidgetsSafely()
  }

  return (
    <TabView
      tabIndex={tab}
      onTabIndexChanged={setTab}
      tint={settings.accentHex as any}
      tabViewStyle="sidebarAdaptable"
    >
      <Tab title="日历" systemImage="calendar" value={0}>
        <CalendarPage
          settings={settings}
          revision={revision}
          onDismiss={dismiss}
        />
      </Tab>
      <Tab title="倒数日" systemImage="hourglass" value={1}>
        <CountdownsPage
          settings={settings}
          revision={revision}
          onDismiss={dismiss}
          onUpdateSettings={handleUpdateSettings}
          onChanged={handleDataChanged}
        />
      </Tab>
      <Tab title="设置" systemImage="gearshape" value={2}>
        <SettingsPage
          settings={settings}
          onDismiss={dismiss}
          onUpdateSettings={handleUpdateSettings}
        />
      </Tab>
    </TabView>
  )
}
