// 小组件交互刷新 AppIntent：点击中/大号小组件右上角刷新按钮时触发，拉取最新数据并刷新所有小组件。
import { AppIntentManager, AppIntentProtocol, Widget } from 'scripting'
import { loadUsageData } from './api'

export const RefreshCUniqUsageIntent = AppIntentManager.register({
  name: 'RefreshCUniqUsageIntent',
  protocol: AppIntentProtocol.AppIntent,
  perform: async () => {
    try {
      await loadUsageData()
    } catch (e) {
      console.error('小组件快捷刷新失败:', e)
    }
    try {
      Widget.reloadAll()
    } catch {
      // ignore
    }
  }
})
