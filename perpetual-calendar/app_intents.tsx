// 万年历小组件交互 AppIntent：支持大号「月历」「简约」右上角翻月（上一月 / 下一月 / 回今天）及快速刷新
import { AppIntentManager, AppIntentProtocol, Widget } from 'scripting'
import { clearWidgetViewMonth, shiftWidgetViewMonth } from './settings'

function reloadAllSafely() {
  try {
    Widget.reloadAll()
  } catch {
    // ignore
  }
}

export const CalendarPrevMonthIntent = AppIntentManager.register({
  name: 'PerpetualCalendarPrevMonthIntent',
  protocol: AppIntentProtocol.AppIntent,
  perform: async () => {
    shiftWidgetViewMonth(-1)
    reloadAllSafely()
  }
})

export const CalendarNextMonthIntent = AppIntentManager.register({
  name: 'PerpetualCalendarNextMonthIntent',
  protocol: AppIntentProtocol.AppIntent,
  perform: async () => {
    shiftWidgetViewMonth(1)
    reloadAllSafely()
  }
})

export const CalendarTodayIntent = AppIntentManager.register({
  name: 'PerpetualCalendarTodayIntent',
  protocol: AppIntentProtocol.AppIntent,
  perform: async () => {
    clearWidgetViewMonth()
    reloadAllSafely()
  }
})

export const CalendarRefreshIntent = AppIntentManager.register({
  name: 'PerpetualCalendarRefreshIntent',
  protocol: AppIntentProtocol.AppIntent,
  perform: async () => {
    reloadAllSafely()
  }
})
