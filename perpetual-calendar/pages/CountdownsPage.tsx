// 主页 Tab 2：倒数日管理（支持公历/农历生日、纪念日、倒数日、正数日，以及小组件排版切换）
import {
  Button,
  HStack,
  Image,
  List,
  NavigationStack,
  Picker,
  Section,
  Spacer,
  Text,
  Toolbar,
  ToolbarItem,
  VStack,
  useEffect,
  useState
} from 'scripting'
import type { Color } from 'scripting'
import {
  buildCountdown,
  COUNTDOWN_SYMBOLS,
  COUNTDOWN_TONES,
  sortCountdowns,
  type CountdownItem
} from '../countdown'
import { startOfDay } from '../lunar'
import {
  COUNTDOWN_LAYOUT_OPTIONS,
  loadSavedCountdowns,
  saveCountdowns,
  type CalendarSettings,
  type CountdownLayoutId
} from '../settings'
import { CountdownEditorSheet } from '../components/CountdownEditorSheet'
import {
  CARD_RADIUS,
  GlassDivider,
  GlassGroup,
  GlassNoteRow,
  GlassSectionHeader,
  glassRowBackground
} from '../components/GlassList'
import { PageBackground } from '../components/PageBackground'

const CAPSULE = { type: 'capsule' as const, style: 'continuous' as const }

export function CountdownsPage(props: {
  settings: CalendarSettings
  revision: number
  onDismiss?: () => void
  onUpdateSettings: (next: CalendarSettings) => void
  onChanged: () => void
}) {
  const [items, setItems] = useState<CountdownItem[]>(() => loadSavedCountdowns())
  const [editing, setEditing] = useState<CountdownItem | 'new' | null>(null)

  useEffect(() => {
    setItems(loadSavedCountdowns())
  }, [props.revision])

  const today = startOfDay(new Date())
  const computed = sortCountdowns(items.map(i => buildCountdown(i, today)))

  function handleSaveItem(nextItem: CountdownItem) {
    const exists = items.some(i => i.id === nextItem.id)
    const updated = exists
      ? items.map(i => (i.id === nextItem.id ? nextItem : i))
      : [...items, nextItem]
    setItems(updated)
    saveCountdowns(updated)
    setEditing(null)
    props.onChanged()
  }

  function handleDeleteItem(id: string) {
    const updated = items.filter(i => i.id !== id)
    setItems(updated)
    saveCountdowns(updated)
    setEditing(null)
    props.onChanged()
  }

  if (editing !== null) {
    return (
      <CountdownEditorSheet
        initial={editing === 'new' ? null : editing}
        backgroundTheme={props.settings.backgroundTheme}
        accentHex={props.settings.accentHex}
        onCancel={() => setEditing(null)}
        onSave={handleSaveItem}
        onDelete={handleDeleteItem}
      />
    )
  }

  return (
    <NavigationStack>
      <List
        navigationTitle="倒数日"
        navigationBarTitleDisplayMode="inline"
        scrollContentBackground="hidden"
        listStyle="plain"
        listRowSeparator="hidden"
        listRowSpacing={12}
        listSectionSpacing={12}
        contentMargins={{ edges: 'horizontal', insets: 16, placement: 'scrollContent' }}
        background={<PageBackground theme={props.settings.backgroundTheme} />}
        toolbar={
          <Toolbar>
            {props.onDismiss ? (
              <ToolbarItem placement="topBarLeading">
                <Button
                  title="返回"
                  systemImage="chevron.left"
                  labelStyle="iconOnly"
                  action={props.onDismiss}
                />
              </ToolbarItem>
            ) : null}
            <ToolbarItem placement="topBarTrailing">
              <Button
                title="新增"
                systemImage="plus"
                labelStyle="iconOnly"
                action={() => setEditing('new')}
              />
            </ToolbarItem>
          </Toolbar>
        }
      >
        {/* 倒数日列表 */}
        {computed.length > 0 ? (
          <Section
            listRowBackground={glassRowBackground}
            header={<GlassSectionHeader title={`全部日程 (${computed.length})`} />}
          >
            <GlassGroup>
              {computed.map((item, idx) => {
                const rawItem = items.find(x => x.id === item.id)
                const tone = COUNTDOWN_TONES[item.kind] as Color
                return (
                  <VStack key={item.id} spacing={0} frame={{ maxWidth: 'infinity' }}>
                    {idx > 0 ? <GlassDivider /> : null}
                    <Button
                      buttonStyle="plain"
                      frame={{ maxWidth: 'infinity' }}
                      action={() => {
                        if (rawItem) setEditing(rawItem)
                      }}
                    >
                      <HStack
                        alignment="center"
                        spacing={10}
                        padding={{ vertical: 10 }}
                        frame={{ minHeight: 54, maxWidth: 'infinity' }}
                        contentShape="rect"
                      >
                        <VStack
                          frame={{ width: 4, height: 30 }}
                          background={tone}
                          clipShape={CAPSULE}
                        />
                        <Image
                          systemName={COUNTDOWN_SYMBOLS[item.type]}
                          font={15}
                          foregroundStyle={tone}
                        />
                        <VStack alignment="leading" spacing={2}>
                          <Text font={15.5} fontWeight="semibold" lineLimit={1}>
                            {item.name}
                          </Text>
                          <Text font={12} foregroundStyle="secondaryLabel" lineLimit={1}>
                            {item.detailText}
                          </Text>
                        </VStack>
                        <Spacer minLength={6} />
                        {item.kind === 'today' ? (
                          <Text font={16} fontWeight="heavy" foregroundStyle={tone}>
                            今天
                          </Text>
                        ) : (
                          <HStack alignment="lastTextBaseline" spacing={2}>
                            <Text
                              font={22}
                              fontWeight="bold"
                              fontDesign="rounded"
                              foregroundStyle={tone}
                              monospacedDigit
                            >
                              {item.number}
                            </Text>
                            {item.unit ? (
                              <Text font={11.5} fontWeight="semibold" foregroundStyle={tone}>
                                {item.unit}
                              </Text>
                            ) : null}
                          </HStack>
                        )}
                        <Image
                          systemName="chevron.right"
                          font={12}
                          foregroundStyle="tertiaryLabel"
                        />
                      </HStack>
                    </Button>
                  </VStack>
                )
              })}
            </GlassGroup>
          </Section>
        ) : (
          <VStack
            alignment="center"
            spacing={12}
            padding={24}
            frame={{ maxWidth: 'infinity' }}
            glassEffect={{
              glass: UIGlass.regular(),
              shape: { type: 'rect', cornerRadius: CARD_RADIUS, style: 'continuous' }
            }}
            shadow={{ color: 'rgba(72,88,120,0.14)', radius: 12, y: 5 }}
            listRowBackground={<></>}
            listRowSeparator="hidden"
            listRowInsets={{ top: 18, bottom: 12, leading: 0, trailing: 0 }}
          >
            <Image
              systemName="hourglass"
              font={32}
              foregroundStyle={props.settings.accentHex as Color}
            />
            <VStack spacing={4}>
              <Text font={17} fontWeight="semibold" multilineTextAlignment="center">
                还没有添加倒数日
              </Text>
              <Text
                font={13}
                foregroundStyle="secondaryLabel"
                multilineTextAlignment="center"
              >
                支持公历与农历生日（含闰月）、纪念日、倒数日与正数日，添加后会同步展示在小组件中。
              </Text>
            </VStack>
            <Button buttonStyle="glassProminent" action={() => setEditing('new')}>
              <HStack spacing={6} padding={{ horizontal: 16, vertical: 6 }}>
                <Image systemName="plus" font={14} />
                <Text font={15} fontWeight="semibold">
                  添加第一条倒数日
                </Text>
              </HStack>
            </Button>
          </VStack>
        )}

        {/* 小组件排版设置 */}
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title="小组件展示样式" />}
        >
          <GlassGroup>
            <Picker
              title="倒数日排版"
              value={props.settings.countdownLayout}
              onChanged={(v: string) =>
                props.onUpdateSettings({
                  ...props.settings,
                  countdownLayout: v as CountdownLayoutId
                })
              }
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              {COUNTDOWN_LAYOUT_OPTIONS.map(opt => (
                <Text key={opt.value} tag={opt.value}>
                  {opt.label}
                </Text>
              ))}
            </Picker>
            <GlassDivider />
            <GlassNoteRow
              text={
                COUNTDOWN_LAYOUT_OPTIONS.find(o => o.value === props.settings.countdownLayout)
                  ?.desc ?? ''
              }
            />
          </GlassGroup>
        </Section>
      </List>
    </NavigationStack>
  )
}
