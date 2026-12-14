// Widget interactive refresh AppIntent: triggered when tapping the refresh button on Medium/Large widgets.
import { AppIntentManager, AppIntentProtocol, Widget } from 'scripting'
import { loadUsageData } from './api'

export const RefreshSimbaUsageIntent = AppIntentManager.register({
  name: 'RefreshSimbaUsageIntent',
  protocol: AppIntentProtocol.AppIntent,
  perform: async () => {
    try {
      await loadUsageData({ mode: 'manual', widgetBudget: true })
    } catch (e) {
      console.error('SIMBA widget quick refresh failed:', e)
    }
    try {
      Widget.reloadAll()
    } catch {
      // ignore
    }
  }
})
