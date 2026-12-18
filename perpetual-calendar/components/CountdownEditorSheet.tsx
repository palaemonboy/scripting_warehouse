// 倒数日添加/编辑页面：支持公历与农历（含闰月）、四种类型、正数日格式与实时倒数预览
import {
  Button,
  HStack,
  List,
  NavigationStack,
  Picker,
  Section,
  Spacer,
  Text,
  TextField,
  Toggle,
  Toolbar,
  ToolbarItem,
  VStack,
  useState
} from 'scripting'
import type { Color } from 'scripting'
import {
  buildCountdown,
  COUNTDOWN_TONES,
  COUNTDOWN_TYPES,
  COUNTUP_FORMATS,
  type CountdownItem,
  type CountdownType,
  type CountupFormat
} from '../countdown'
import {
  LUNAR_DAY_NAMES,
  LUNAR_MONTH_NAMES,
  lunarMonths,
  lunarToSolar,
  pad2,
  solarToLunar,
  startOfDay
} from '../lunar'
import type { BackgroundThemeId } from '../settings'
import {
  GlassDivider,
  GlassGroup,
  GlassNoteRow,
  GlassSectionHeader,
  glassRowBackground
} from './GlassList'
import { PageBackground } from './PageBackground'

export function CountdownEditorSheet(props: {
  initial?: CountdownItem | null
  backgroundTheme: BackgroundThemeId
  accentHex: string
  onCancel: () => void
  onSave: (item: CountdownItem) => void
  onDelete?: (id: string) => void
}) {
  const today = startOfDay(new Date())
  const init = props.initial

  const initParts = (init?.date ?? '').split('-').map(Number)
  const initSolarYear = initParts[0] || today.getFullYear()
  const initSolarMonth = initParts[1] || today.getMonth() + 1
  const initSolarDay = initParts[2] || today.getDate()

  const initLunar = init?.lunar ?? solarToLunar(new Date(initSolarYear, initSolarMonth - 1, initSolarDay))

  const [type, setType] = useState<CountdownType>(init?.type ?? 'birthday')
  const [name, setName] = useState(init?.name ?? '')
  const [format, setFormat] = useState<CountupFormat>(init?.format ?? 'days')
  const [isLunar, setIsLunar] = useState<boolean>(init?.lunar != null)

  const [year, setYear] = useState<number>(isLunar ? (initLunar?.year ?? today.getFullYear()) : initSolarYear)
  const [month, setMonth] = useState<number>(isLunar ? (initLunar?.month ?? 1) : initSolarMonth)
  const [day, setDay] = useState<number>(isLunar ? (initLunar?.day ?? 1) : initSolarDay)
  const [leap, setLeap] = useState<boolean>(initLunar?.leap ?? false)

  const yearList: number[] = []
  for (let y = 1940; y <= 2050; y++) yearList.push(y)

  const monthList = Array.from({ length: 12 }, (_, i) => i + 1)

  // 计算当前可选最大天数及是否含该闰月
  const lMonths = isLunar ? lunarMonths(year) : []
  const hasLeapForMonth = isLunar && lMonths.some(m => m.month === month && m.leap)
  const effectiveLeap = hasLeapForMonth && leap
  const maxDay = isLunar
    ? (lMonths.find(m => m.month === month && m.leap === effectiveLeap)?.days ?? 29)
    : new Date(year, month, 0).getDate()
  const clampedDay = Math.min(Math.max(1, day), maxDay)
  const dayList = Array.from({ length: maxDay }, (_, i) => i + 1)

  // 组装预览对象
  let solarDateStr = `${year}-${pad2(month)}-${pad2(clampedDay)}`
  let lunarPayload: CountdownItem['lunar'] = null
  if (isLunar) {
    const conv = lunarToSolar(year, month, clampedDay, effectiveLeap)
    if (conv) {
      solarDateStr = `${conv.date.getFullYear()}-${pad2(conv.date.getMonth() + 1)}-${pad2(conv.date.getDate())}`
      lunarPayload = { year, month: conv.month, day: conv.day, leap: conv.leap }
    }
  }

  const draftItem: CountdownItem = {
    id: init?.id ?? `cd_${Date.now()}`,
    name: name.trim() || (COUNTDOWN_TYPES.find(t => t.value === type)?.label ?? '倒数日'),
    type,
    date: solarDateStr,
    lunar: lunarPayload,
    format: type === 'countup' ? format : undefined
  }

  const preview = buildCountdown(draftItem, today)
  const typeMeta = COUNTDOWN_TYPES.find(t => t.value === type) ?? COUNTDOWN_TYPES[0]

  async function handleSave() {
    if (!name.trim()) {
      await Dialog.alert({ title: '请输入名称', message: '请给这条倒数日取个名字' })
      return
    }
    props.onSave({ ...draftItem, name: name.trim() })
  }

  async function handleDelete() {
    if (!init || !props.onDelete) return
    const ok = await Dialog.confirm({
      title: '删除倒数日',
      message: `确定删除「${init.name}」吗？`
    })
    if (ok) props.onDelete(init.id)
  }

  return (
    <NavigationStack>
      <List
        navigationTitle={init ? '编辑倒数日' : '新增倒数日'}
        navigationBarTitleDisplayMode="inline"
        scrollContentBackground="hidden"
        listStyle="plain"
        listRowSeparator="hidden"
        listRowSpacing={12}
        listSectionSpacing={12}
        contentMargins={{ edges: 'horizontal', insets: 16, placement: 'scrollContent' }}
        background={<PageBackground theme={props.backgroundTheme} />}
        toolbar={
          <Toolbar>
            <ToolbarItem placement="topBarLeading">
              <Button title="取消" action={props.onCancel} />
            </ToolbarItem>
            <ToolbarItem placement="topBarTrailing">
              <Button
                title="保存"
                action={() => {
                  void handleSave()
                }}
              />
            </ToolbarItem>
          </Toolbar>
        }
      >
        {/* 实时预览 */}
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title="效果预览" />}
        >
          <GlassGroup>
            <HStack
              alignment="center"
              padding={{ vertical: 12 }}
              frame={{ maxWidth: 'infinity' }}
            >
              <VStack alignment="leading" spacing={3}>
                <Text font={16} fontWeight="bold">
                  {preview.name}
                </Text>
                <Text font={12.5} foregroundStyle="secondaryLabel">
                  {preview.detailText}
                </Text>
              </VStack>
              <Spacer />
              <HStack alignment="lastTextBaseline" spacing={2}>
                <Text
                  font={24}
                  fontWeight="bold"
                  fontDesign="rounded"
                  foregroundStyle={COUNTDOWN_TONES[preview.kind] as Color}
                  monospacedDigit
                >
                  {preview.kind === 'today' ? '今天' : preview.number}
                </Text>
                {preview.kind !== 'today' && preview.unit ? (
                  <Text
                    font={12}
                    fontWeight="semibold"
                    foregroundStyle={COUNTDOWN_TONES[preview.kind] as Color}
                  >
                    {preview.unit}
                  </Text>
                ) : null}
              </HStack>
            </HStack>
          </GlassGroup>
        </Section>

        {/* 基本信息 */}
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title="基本信息" />}
        >
          <GlassGroup>
            <Picker
              title="类型"
              value={type}
              onChanged={(v: string) => setType(v as CountdownType)}
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              {COUNTDOWN_TYPES.map(t => (
                <Text key={t.value} tag={t.value}>
                  {t.label}
                </Text>
              ))}
            </Picker>
            <GlassDivider />
            <TextField
              title="名称"
              prompt={typeMeta.placeholder}
              value={name}
              onChanged={setName}
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            />
            {type === 'countup' ? (
              <>
                <GlassDivider />
                <Picker
                  title="显示格式"
                  value={format}
                  onChanged={(v: string) => setFormat(v as CountupFormat)}
                  pickerStyle="menu"
                  padding={{ vertical: true }}
                  frame={{ minHeight: 44, maxWidth: 'infinity' }}
                >
                  {COUNTUP_FORMATS.map(f => (
                    <Text key={f.value} tag={f.value}>
                      {f.label}
                    </Text>
                  ))}
                </Picker>
              </>
            ) : null}
            <GlassDivider />
            <GlassNoteRow text={typeMeta.hint} />
          </GlassGroup>
        </Section>

        {/* 日期选择（公历 / 农历） */}
        <Section
          listRowBackground={glassRowBackground}
          header={<GlassSectionHeader title="日期选择" />}
        >
          <GlassGroup>
            <Toggle
              title="使用农历日期"
              value={isLunar}
              onChanged={(v: boolean) => {
                setIsLunar(v)
                if (v) {
                  const l = solarToLunar(new Date(year, month - 1, clampedDay))
                  if (l) {
                    setYear(l.year)
                    setMonth(l.month)
                    setDay(l.day)
                    setLeap(l.leap)
                  }
                } else {
                  const s = lunarToSolar(year, month, clampedDay, effectiveLeap)
                  if (s) {
                    setYear(s.date.getFullYear())
                    setMonth(s.date.getMonth() + 1)
                    setDay(s.date.getDate())
                    setLeap(false)
                  }
                }
              }}
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            />
            <GlassDivider />
            <Picker
              title="年份"
              value={String(year)}
              onChanged={(v: string) => setYear(Number(v))}
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              {yearList.map(y => (
                <Text key={y} tag={String(y)}>
                  {y} 年
                </Text>
              ))}
            </Picker>
            <GlassDivider />
            <Picker
              title="月份"
              value={String(month)}
              onChanged={(v: string) => setMonth(Number(v))}
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              {monthList.map(m => (
                <Text key={m} tag={String(m)}>
                  {isLunar ? `${LUNAR_MONTH_NAMES[m - 1]}月` : `${m} 月`}
                </Text>
              ))}
            </Picker>
            {hasLeapForMonth ? (
              <>
                <GlassDivider />
                <Toggle
                  title={`闰${LUNAR_MONTH_NAMES[month - 1]}月`}
                  value={effectiveLeap}
                  onChanged={setLeap}
                  padding={{ vertical: true }}
                  frame={{ minHeight: 44, maxWidth: 'infinity' }}
                />
              </>
            ) : null}
            <GlassDivider />
            <Picker
              title="日期"
              value={String(clampedDay)}
              onChanged={(v: string) => setDay(Number(v))}
              pickerStyle="menu"
              padding={{ vertical: true }}
              frame={{ minHeight: 44, maxWidth: 'infinity' }}
            >
              {dayList.map(d => (
                <Text key={d} tag={String(d)}>
                  {isLunar ? LUNAR_DAY_NAMES[d - 1] : `${d} 日`}
                </Text>
              ))}
            </Picker>
          </GlassGroup>
        </Section>

        {/* 删除按钮 */}
        {init && props.onDelete ? (
          <Section listRowBackground={glassRowBackground}>
            <GlassGroup>
              <Button
                buttonStyle="plain"
                frame={{ maxWidth: 'infinity' }}
                action={() => {
                  void handleDelete()
                }}
              >
                <HStack
                  alignment="center"
                  padding={{ vertical: true }}
                  frame={{ minHeight: 44, maxWidth: 'infinity' }}
                  contentShape="rect"
                >
                  <Spacer />
                  <Text foregroundStyle="systemRed" fontWeight="semibold">
                    删除这条倒数日
                  </Text>
                  <Spacer />
                </HStack>
              </Button>
            </GlassGroup>
          </Section>
        ) : null}
      </List>
    </NavigationStack>
  )
}
