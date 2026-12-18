// 万年历 App 入口：三栏原生液态玻璃界面（日历黄历 · 倒数日 · 设置与小组件预览）
import { Navigation, Script } from 'scripting'
import { AppRoot } from './components/AppRoot'

async function main() {
  await Navigation.present({
    element: <AppRoot />
  })
  Script.exit()
}

main()
