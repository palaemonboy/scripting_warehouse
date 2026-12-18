// 主页 Tab 3：小组件样式、锁屏样式、实时预览、日历/天气数据源与主题外观设置
import {
  Button,
  HStack,
  Image,
  List,
  Menu,
  NavigationStack,
  Picker,
  Section,
  Spacer,
  Text,
  Toggle,
  Toolbar,
  ToolbarItem,
  Widget,
  useState
} from 'scripting'
import { loadOpenMeteoBundle } from '../data'
import { startOfDay } from '../lunar'
import {
  ACCENT_PRESETS,
  clearManualLocation,
  getSavedLocation,
  LARGE_STYLES,
  LOCK_CIRCULAR_STYLES,
  LOCK_RECT_STYLES,
  MEDIUM_STYLES,
  REFRESH_OPTIONS,
  saveManualLocation,
  SMALL_STYLES,
  type BackgroundThemeId,
  type CalendarSettings,
  type LargeStyleId,
  type LockCircularStyleId,
  type LockRectStyleId,
  type MediumStyleId,
  type SavedLocation,
  type SmallStyleId,
  type WidgetChromeStyle
} from '../settings'
import {
  GlassDivider,
  GlassGroup,
  GlassNoteRow,
  GlassSectionHeader,
  glassRowBackground
} from '../components/GlassList'
import { PageBackground } from '../components/PageBackground'

function formatMinutes(m: number): string {
  return m >= 60 ? `${m / 60} 小时` : `${m} 分钟`
}

export function SettingsPage(props: {
  settings: CalendarSettings
  onDismiss?: () => void
  onUpdateSettings: (next: CalendarSettings) => void
}) {
  const [locState, setLocState] = useState<SavedLocation | null>(() => getSavedLocation())
  const [weatherBusy, setWeatherBusy] = useState(false)
  const [calName, setCalName] = useState<string>(() => props.settings.countdownCalendarName)

  async function onPreview(
    family:
      | 'systemSmall'
      | 'systemMedium'
      | 'systemLarge'
      | 'accessoryCircular'
      | 'accessoryRectangular'
  ) {
    try {
      await Widget.preview({ family })
    } catch (e: any) {
      await Dialog.alert({
        title: '预览失败',
        message: String(e?.message ?? e)
      })
    }
  }

  async function onReloadNow() {
    try {
      Widget.reloadAll()
      await Dialog.alert({
        title: '已请求刷新',
        message: '已通知系统更新所有万年历桌面与锁屏小组件。'
      })
    } catch (e: any) {
      await Dialog.alert({ title: '刷新失败', message: String(e?.message ?? e) })
    }
  }

  async function onRefreshWeather() {
    if (weatherBusy) return
    setWeatherBusy(true)
    try {
      const res = await loadOpenMeteoBundle(startOfDay(new Date()), true)
      setLocState(getSavedLocation())
      try {
        Widget.reloadAll()
      } catch {
        // ignore
      }
      if ('error' in res) {
        await Dialog.alert({ title: '天气刷新失败', message: res.error })
      } else {
        const fc = res.forecast
        const todayW = fc.days[0]
        await Dialog.alert({
          title: '天气已更新',
          message: `${fc.location} · ${fc.emoji} ${fc.skyText} ${fc.currentTemp}°C${
            todayW ? `（${todayW.min}° ~ ${todayW.max}°）` : ''
          }`
        })
      }
    } catch (e: any) {
      await Dialog.alert({ title: '天气刷新失败', message: String(e?.message ?? e) })
    } finally {
      setWeatherBusy(false)
    }
  }

  async function onPickMapLocation() {
    try {
      const picked = await Location.pickFromMap()
      if (!picked || !Number.isFinite(picked.latitude) || !Number.isFinite(picked.longitude)) {
        return
      }
      let label = `${picked.latitude.toFixed(2)}, ${picked.longitude.toFixed(2)}`
      try {
        const marks = await Location.reverseGeocode({
          latitude: picked.latitude,
          longitude: picked.longitude,
          locale: 'zh-CN'
        })
        const first = marks?.[0]
        label =
          first?.subLocality ||
          first?.locality ||
          first?.administrativeArea ||
          first?.country ||
          label
      } catch {
        // ignore geocode failure
      }
      saveManualLocation({
        latitude: picked.latitude,
        longitude: picked.longitude,
        label
      })
      setLocState(getSavedLocation())
      const res = await loadOpenMeteoBundle(startOfDay(new Date()), true)
      try {
        Widget.reloadAll()
      } catch {
        // ignore
      }
      if ('error' in res) {
        await Dialog.alert({
          title: '城市已保存',
          message: `已固定天气位置为「${label}」，稍后重试拉取天气：${res.error}`
        })
      } else {
        await Dialog.alert({
          title: '城市已更新',
          message: `${label} · ${res.forecast.emoji} ${res.forecast.skyText} ${res.forecast.currentTemp}°C`
        })
      }
    } catch (e: any) {
      await Dialog.alert({ title: '地图选点失败', message: String(e?.message ?? e) })
    }
  }

  async function onResetAutoLocation() {
    clearManualLocation()
    setLocState(null)
    await onRefreshWeather()
  }

  async function onChooseCalendar() {
    try {
      const picked = await Calendar.presentChooser(false)
      const first = picked?.[0]
      if (first?.title) {
        setCalName(first.title)
        props.onUpdateSettings({ ...props.settings, countdownCalendarName: first.title })
      }
    } catch (e: any) {
      await Dialog.alert({
        title: '读取日历失败',
        message: String(e?.message ?? '请在系统设置中授予日历权限')
      })
    }
  }

  const themeOptions: Array<{ id: BackgroundThemeId; title: string }> = [
    { id: 'mist_haze', title: '雾霭（默认）' },
    { id: 'warm_paper', title: '暖纸' },
    { id: 'cool_blue', title: '冷静蓝' },
    { id: 'system_default', title: '系统默认' }
  ]

  return (
    <NavigationStack>
      <List
        navigationTitle="设置"
        navigationBarTitleDisplayMode="inline"
        scrollContentBackground="hidden"
        listStyle="plain"
        listRowSeparator="hidden"
        listRowSpacing={12}
        listSectionSpacing={12}
        contentMargins={{ edges: 'horizontal', insets: 16, placement: 'scrollContent' }}
        background={<PageBackground theme={props.settings.backgroundTheme} />}
        toolbar={
          props.onDismiss ? (
            <Toolbar>
              <ToolbarItem placement="topBarLeading">
                <Button
                  title="返回"
                  systemImage="chevron.left"
                  labelStyle="iconOnly"
                  action={props.onDismiss}
                />
              </ToolbarItem>
            </Toolbar>
          ) : undefined
        }
      >
        {/* 桌面小组件样式 */}
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title="桌面小组件样式" />}
        >
          <GlassGroup>
            <Picker
              title="小号样式 (Small)"
              value={props.settings.smallStyle}
              onChanged={(v: string) =>
                props.onUpdateSettings({ ...props.settings, smallStyle: v as SmallStyleId })
              }
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              {SMALL_STYLES.map(s => (
                <Text key={s.value} tag={s.value}>
                  {s.label}
                </Text>
              ))}
            </Picker>
            <GlassDivider />
            <Picker
              title="中号样式 (Medium)"
              value={props.settings.mediumStyle}
              onChanged={(v: string) =>
                props.onUpdateSettings({ ...props.settings, mediumStyle: v as MediumStyleId })
              }
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              {MEDIUM_STYLES.map(s => (
                <Text key={s.value} tag={s.value}>
                  {s.label}
                </Text>
              ))}
            </Picker>
            <GlassDivider />
            <Picker
              title="大号样式 (Large)"
              value={props.settings.largeStyle}
              onChanged={(v: string) =>
                props.onUpdateSettings({ ...props.settings, largeStyle: v as LargeStyleId })
              }
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              {LARGE_STYLES.map(s => (
                <Text key={s.value} tag={s.value}>
                  {s.label}
                </Text>
              ))}
            </Picker>
            {props.settings.largeStyle === 'month' ? (
              <>
                <GlassDivider />
                <Toggle
                  title="大号月历显示天气"
                  value={props.settings.largeMonthShowWeather}
                  onChanged={(v: boolean) =>
                    props.onUpdateSettings({ ...props.settings, largeMonthShowWeather: v })
                  }
                  padding={{ vertical: true }}
                  frame={{ minHeight: 44, maxWidth: 'infinity' }}
                />
                <GlassDivider />
                <Toggle
                  title="大号月历显示日程"
                  value={props.settings.largeMonthShowEvents}
                  onChanged={(v: boolean) =>
                    props.onUpdateSettings({ ...props.settings, largeMonthShowEvents: v })
                  }
                  padding={{ vertical: true }}
                  frame={{ minHeight: 44, maxWidth: 'infinity' }}
                />
              </>
            ) : null}
            <GlassDivider />
            <GlassNoteRow text="大号选「月历」时可自由叠加天气与日程：均不勾选保持原大月历尺寸；开启天气会在今天所在周下方对齐显示本周 7 天天气图标与温度，开启日程会在底部展示带 Event 标记的近期日程，月历网格自动按比例缩放。桌面添加多个同尺寸小组件时，可在「编辑小组件 → 参数」填写样式名独立显示。" />
          </GlassGroup>
        </Section>

        {/* 锁屏小组件样式 */}
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title="锁屏小组件（纯离线）" />}
        >
          <GlassGroup>
            <Picker
              title="锁屏圆形"
              value={props.settings.lockCircularStyle}
              onChanged={(v: string) =>
                props.onUpdateSettings({
                  ...props.settings,
                  lockCircularStyle: v as LockCircularStyleId
                })
              }
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              {LOCK_CIRCULAR_STYLES.map(s => (
                <Text key={s.value} tag={s.value}>
                  {s.label}
                </Text>
              ))}
            </Picker>
            <GlassDivider />
            <Picker
              title="锁屏矩形"
              value={props.settings.lockRectStyle}
              onChanged={(v: string) =>
                props.onUpdateSettings({
                  ...props.settings,
                  lockRectStyle: v as LockRectStyleId
                })
              }
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              {LOCK_RECT_STYLES.map(s => (
                <Text key={s.value} tag={s.value}>
                  {s.label}
                </Text>
              ))}
            </Picker>
          </GlassGroup>
        </Section>

        {/* 实时预览与刷新 */}
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title="预览与刷新" />}
        >
          <GlassGroup>
            <HStack padding={{ vertical: true }} frame={{ minHeight: 44, maxWidth: 'infinity' }}>
              <Text>预览小组件</Text>
              <Spacer />
              <Menu title="选择尺寸">
                <Button
                  title="小号 (Small)"
                  systemImage="square"
                  action={() => {
                    void onPreview('systemSmall')
                  }}
                />
                <Button
                  title="中号 (Medium)"
                  systemImage="rectangle"
                  action={() => {
                    void onPreview('systemMedium')
                  }}
                />
                <Button
                  title="大号 (Large)"
                  systemImage="square.grid.2x2"
                  action={() => {
                    void onPreview('systemLarge')
                  }}
                />
                <Button
                  title="锁屏圆形"
                  systemImage="circle"
                  action={() => {
                    void onPreview('accessoryCircular')
                  }}
                />
                <Button
                  title="锁屏矩形"
                  systemImage="rectangle.roundedtop"
                  action={() => {
                    void onPreview('accessoryRectangular')
                  }}
                />
              </Menu>
            </HStack>
            <GlassDivider />
            <Picker
              title="刷新间隔"
              value={String(props.settings.refreshMinutes)}
              onChanged={(v: string) =>
                props.onUpdateSettings({ ...props.settings, refreshMinutes: Number(v) })
              }
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              {REFRESH_OPTIONS.map(m => (
                <Text key={m} tag={String(m)}>
                  {formatMinutes(m)}
                </Text>
              ))}
            </Picker>
            <GlassDivider />
            <Button
              buttonStyle="plain"
              frame={{ maxWidth: 'infinity' }}
              action={() => {
                void onReloadNow()
              }}
            >
              <HStack
                padding={{ vertical: true }}
                frame={{ minHeight: 44, maxWidth: 'infinity' }}
                contentShape="rect"
              >
                <Text foregroundStyle="accentColor">立即刷新小组件</Text>
                <Spacer />
                <Image systemName="arrow.triangle.2.circlepath" foregroundStyle="accentColor" />
              </HStack>
            </Button>
          </GlassGroup>
        </Section>

        {/* 公共假期地区 */}
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title="公共假期显示" />}
        >
          <GlassGroup>
            <Toggle
              title="中国大陆假期（休 / 班）"
              value={props.settings.showCnHolidays}
              onChanged={(v: boolean) =>
                props.onUpdateSettings({ ...props.settings, showCnHolidays: v })
              }
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            />
            <GlassDivider />
            <Toggle
              title="新加坡公共假期（sg 角标）"
              value={props.settings.showSgHolidays}
              onChanged={(v: boolean) =>
                props.onUpdateSettings({ ...props.settings, showSgHolidays: v })
              }
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            />
            <GlassDivider />
            <Toggle
              title="香港公众假期（hk 角标）"
              value={props.settings.showHkHolidays}
              onChanged={(v: boolean) =>
                props.onUpdateSettings({ ...props.settings, showHkHolidays: v })
              }
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            />
            <GlassDivider />
            <GlassNoteRow text="三个地区可单独或同时开启，角标与配色各自区分：中国大陆用主题色「休/班」，新加坡用翠绿色「sg」（含周日顺延至周一补假，数据源 MOM / data.gov.sg），香港用清雅紫「hk」（数据源 1823.gov.hk）。" />
          </GlassGroup>
        </Section>

        {/* 日历与日程 */}
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title="日历与日程" />}
        >
          <GlassGroup>
            <Toggle
              title="显示黄历（宜忌 / 干支）"
              value={props.settings.showAlmanac}
              onChanged={(v: boolean) =>
                props.onUpdateSettings({ ...props.settings, showAlmanac: v })
              }
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            />
            <GlassDivider />
            <Toggle
              title="每周从周日开始"
              value={props.settings.sundayFirst}
              onChanged={(v: boolean) =>
                props.onUpdateSettings({ ...props.settings, sundayFirst: v })
              }
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            />
            <GlassDivider />
            <Button
              buttonStyle="plain"
              frame={{ maxWidth: 'infinity' }}
              action={() => {
                void onChooseCalendar()
              }}
            >
              <HStack
                padding={{ vertical: true }}
                frame={{ minHeight: 44, maxWidth: 'infinity' }}
                contentShape="rect"
              >
                <Text>同步系统倒数日日历（可选）</Text>
                <Spacer />
                <Text foregroundStyle="secondaryLabel" lineLimit={1}>
                  {calName || '未指定'}
                </Text>
                <Image systemName="chevron.right" foregroundStyle="tertiaryLabel" />
              </HStack>
            </Button>
            <GlassDivider />
            <GlassNoteRow text="日程直接读取 Apple 系统日历（含已同步的 Google / iCloud 日历），展示时仅显示日程名称与时间段，不显示邮箱或日历名。关闭「显示黄历」将统一隐藏 App 与全部小组件中的宜忌及干支。" />
          </GlassGroup>
        </Section>

        {/* 天气数据（Open-Meteo 免费免 Key） */}
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title="天气数据（Open-Meteo 免费）" />}
        >
          <GlassGroup>
            <HStack padding={{ vertical: true }} frame={{ minHeight: 44, maxWidth: 'infinity' }}>
              <Text>当前天气位置</Text>
              <Spacer />
              <Text foregroundStyle="secondaryLabel" lineLimit={1}>
                {locState?.label
                  ? locState.manual
                    ? `${locState.label}（手动）`
                    : locState.label
                  : '自动定位'}
              </Text>
            </HStack>
            <GlassDivider />
            <Button
              buttonStyle="plain"
              frame={{ maxWidth: 'infinity' }}
              action={() => {
                void onRefreshWeather()
              }}
            >
              <HStack
                padding={{ vertical: true }}
                frame={{ minHeight: 44, maxWidth: 'infinity' }}
                contentShape="rect"
              >
                <Text foregroundStyle="accentColor">
                  {weatherBusy ? '正在更新天气…' : locState?.manual ? '立即刷新天气' : '刷新定位与天气'}
                </Text>
                <Spacer />
                <Image systemName="cloud.sun.fill" foregroundStyle="accentColor" />
              </HStack>
            </Button>
            <GlassDivider />
            <Button
              buttonStyle="plain"
              frame={{ maxWidth: 'infinity' }}
              action={() => {
                void onPickMapLocation()
              }}
            >
              <HStack
                padding={{ vertical: true }}
                frame={{ minHeight: 44, maxWidth: 'infinity' }}
                contentShape="rect"
              >
                <Text>地图手动选择城市</Text>
                <Spacer />
                <Image systemName="map.fill" foregroundStyle="secondaryLabel" />
              </HStack>
            </Button>
            {locState?.manual ? (
              <>
                <GlassDivider />
                <Button
                  buttonStyle="plain"
                  frame={{ maxWidth: 'infinity' }}
                  action={() => {
                    void onResetAutoLocation()
                  }}
                >
                  <HStack
                    padding={{ vertical: true }}
                    frame={{ minHeight: 44, maxWidth: 'infinity' }}
                    contentShape="rect"
                  >
                    <Text foregroundStyle="accentColor">恢复自动定位</Text>
                    <Spacer />
                    <Image systemName="location.fill" foregroundStyle="accentColor" />
                  </HStack>
                </Button>
              </>
            ) : null}
            <GlassDivider />
            <GlassNoteRow text="已接入免费开源的 Open-Meteo 天气接口，无需注册或填写 API Key，每 30 分钟自动缓存。用于小号天气、中号周历、大号综合，以及开启天气开关的大号月历。" />
          </GlassGroup>
        </Section>

        {/* 外观与配色 */}
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title="外观与配色" />}
        >
          <GlassGroup>
            <Picker
              title="主题强调色"
              value={props.settings.accentHex}
              onChanged={(v: string) =>
                props.onUpdateSettings({ ...props.settings, accentHex: v })
              }
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              {ACCENT_PRESETS.map(p => (
                <Text key={p.hex} tag={p.hex}>
                  {p.name}
                </Text>
              ))}
            </Picker>
            <GlassDivider />
            <Picker
              title="小组件风格"
              value={props.settings.widgetChromeStyle}
              onChanged={(v: string) =>
                props.onUpdateSettings({
                  ...props.settings,
                  widgetChromeStyle: (v === 'clear' ? 'clear' : 'color') as WidgetChromeStyle
                })
              }
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              <Text tag="color">默认（彩色）</Text>
              <Text tag="clear">Clear（简约 / 透明桌面）</Text>
            </Picker>
            <GlassDivider />
            <Picker
              title="App 背景主题"
              value={props.settings.backgroundTheme}
              onChanged={(v: string) =>
                props.onUpdateSettings({
                  ...props.settings,
                  backgroundTheme: v as BackgroundThemeId
                })
              }
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              {themeOptions.map(th => (
                <Text key={th.id} tag={th.id}>
                  {th.title}
                </Text>
              ))}
            </Picker>
          </GlassGroup>
        </Section>

        {/* 关于 */}
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title="关于" />}
        >
          <GlassGroup>
            <HStack padding={{ vertical: true }} frame={{ minHeight: 44, maxWidth: 'infinity' }}>
              <Text>版本</Text>
              <Spacer />
              <Text foregroundStyle="secondaryLabel">1.2.0</Text>
            </HStack>
          </GlassGroup>
        </Section>
      </List>
    </NavigationStack>
  )
}
