// 小组件交互刷新 AppIntent：点击小/中/大号小组件刷新按钮时触发，带超时熔断地拉取最新订阅好友状态并刷新所有小组件。
import { AppIntentManager, AppIntentProtocol, Widget } from 'scripting'
import { createSafeAbortController, loadFriendsSnapshot } from './api'

async function refreshWithBudget(ms: number): Promise<void> {
  const controller = createSafeAbortController()
  let timer: any = null
  try {
    await Promise.race([
      loadFriendsSnapshot({ isWidget: true, signal: controller?.signal }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          if (controller) {
            try {
              controller.abort()
            } catch {
              // ignore
            }
          }
          reject(new Error('INTENT_TIMEOUT'))
        }, ms)
      })
    ])
  } finally {
    if (timer !== null) clearTimeout(timer)
  }
}

export const RefreshLolFriendsIntent = AppIntentManager.register({
  name: 'RefreshLolFriendsIntent',
  protocol: AppIntentProtocol.AppIntent,
  perform: async () => {
    try {
      await refreshWithBudget(14500)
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
