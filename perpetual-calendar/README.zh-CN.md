# 万年历 (Perpetual Calendar)

[English](./README.md) | **简体中文** · [← 返回脚本仓库首页](../README.zh-CN.md)

适用于 iOS [Scripting](https://scripting.fun) 应用的全尺寸中国万年历、黄历宜忌、法定调休、日程与倒数日小组件套件。

---

## 效果预览

<table>
  <tr>
    <th align="center">主题</th>
    <th align="center">小号 (Small)</th>
    <th align="center">中号 (Medium)</th>
    <th align="center">大号 (Large)</th>
  </tr>
  <tr>
    <td align="center" valign="middle"><strong>深色</strong></td>
    <td align="center" valign="middle"><img src="../assets/perpetual-calendar/small-dark.png" width="160" alt="万年历小号小组件（深色）" /></td>
    <td align="center" valign="middle"><img src="../assets/perpetual-calendar/medium-dark.png" width="330" alt="万年历中号小组件（深色）" /></td>
    <td align="center" valign="middle"><img src="../assets/perpetual-calendar/large-dark.jpg" width="230" alt="万年历大号小组件（深色）" /></td>
  </tr>
  <tr>
    <td align="center" valign="middle"><strong>浅色</strong></td>
    <td align="center" valign="middle"><img src="../assets/perpetual-calendar/small-light.png" width="160" alt="万年历小号小组件（浅色）" /></td>
    <td align="center" valign="middle"><img src="../assets/perpetual-calendar/medium-light.png" width="330" alt="万年历中号小组件（浅色）" /></td>
    <td align="center" valign="middle"><img src="../assets/perpetual-calendar/large-light.jpg" width="230" alt="万年历大号小组件（浅色）" /></td>
  </tr>
</table>

---

## 功能特点

- **20 款桌面小组件样式 + 14 款锁屏小组件样式**
  - **小号 (8 款)**：`月历`、`日期`、`天气`、`倒数日`、`卡片`、`生日`、`荧光`、`日签`
  - **中号 (5 款)**：`周历`、`双周历`、`倒数日`、`卡片`、`水印`
  - **大号 (7 款)**：`月历`（可翻月，支持按比例叠加天气与日程）、`黄历`、`周历`、`综合`、`简约`（可翻月）、`水印`、`倒数日`
  - **锁屏 (14 款，纯离线)**：圆形 6 款（节气倒计日 / 周末倒计日 / 节气轮盘 / 下个节气 / 农历小圆历 / 周末微光）+ 矩形 8 款（今日双历 / 月度轨迹 / 农历日期 / 年历星轨 / 双历日期 / 农历主角 / 节日航线 / 双历翻页）
- **交互式桌面翻月 & 大号月历自由组合**：大号「月历」「简约」右上角支持直接点击 `<` `>` 翻月与 `回今天`（通过原生 `AppIntent` 实现，10 分钟后自动回当月）。大号选「月历」时，可在设置中自由勾选 **显示天气**（在今天所在周下方对齐 7 列展示本周每天天气图标与温度，已过去天数轻微变淡）和/或 **显示日程**：均不勾选保持原大月历尺寸，勾选后月历网格按比例缩放。
- **免费免 Key 天气（Open-Meteo）**：内置免费开源的 Open-Meteo 天气接口（30 分钟缓存，无需注册或付费 Key），支持自动定位或地图手动选城市。
- **纯净 Apple 日历日程 & 黄历统一开关**：直接读取系统 **Apple 日历**（含已同步的 iCloud / Google 日历），日程区顶部统一以 `Event` 标记分组，每条日程仅展示名称与持续时间（`HH:mm - HH:mm` / `全天`），不显示日历邮箱名；设置页提供 **显示黄历（宜忌 / 干支）** 总开关，可一键关闭 App 与全部小组件中的黄历信息。
- **离线历法 + 在线黄历双引擎**：内置 1900~2100 农历表与 VSOP87 天文 24 节气算法，断网也能准确显示农历/节气/干支/传统节日；联网时自动补充每日黄历 `宜`/`忌`。
- **中 / 新 / 港三地公共假期独立切换**：设置页支持分别或同时开启 **中国大陆假期**（主题色 `休`/`班`）、**新加坡公共假期**（翠绿色 `sg` 角标，官方 MOM / `data.gov.sg` 数据源，自动包含周日顺延至周一的补假）与 **香港公众假期**（清雅紫 `hk` 角标，官方 `1823.gov.hk` 数据源），三地角标与配色清晰区分。
- **三栏液态玻璃 App**：
  - **日历页**：点选任意一天查看完整农历、干支、宜忌与当日系统日程；
  - **倒数日页**：支持公历与农历（含闰月）生日、纪念日、倒数日与正数日（天数/岁数/年月日），小组件支持 `列表` / `海报` / `相册` 三种排版；
  - **设置页**：一键预览小/中/大号与锁屏圆形/矩形效果，支持 6 种主题强调色与 Clear 简约透明模式。
- **同尺寸多样式共存**：在 iOS「编辑小组件 → 参数 (Parameter)」中填写样式名（如 `月历`、`黄历`、`倒数日`、`荧光`、`日签`、`双周历`、`综合`、`简约`、`水印`，或锁屏编号 `1`~`8`），即可在桌面同时放多个不同样式的万年历。

---

## 安装与更新

- **一键导入（请在 iOS Safari 中打开）**：[点击一键导入 万年历](https://scripting.fun/import_scripts?urls=%5B%22https%3A%2F%2Fgithub.com%2Fpalaemonboy%2Fscripting_warehouse%2Ftree%2Fmain%2Fperpetual-calendar%22%5D)
- **手动 URL 导入**：复制下方地址，在 Scripting 内选择「从 URL 导入」：
  ```text
  https://github.com/palaemonboy/scripting_warehouse/tree/main/perpetual-calendar
  ```
- **后续更新**：在 Scripting 中进入脚本的 **设置 → 远程来源（Remote Resource）**，可手动更新或开启自动更新。

---

## 使用配置

1. 在 Scripting 中打开 **万年历**，即可在 App 内浏览月历黄历、添加公历/农历倒数日，并在 **设置** 页为各尺寸挑选样式与主题色。
2. *（可选）* 授予系统 **日历** 权限后，小组件会在黄历/周历/综合及大号月历（开启日程开关）中以「日程名称 + 时间段」形式列出 Apple 日历日程。
3. *（可选）* 授权 **定位** 或在设置页使用 **地图手动选择城市**，即可通过免费免 Key 的 **Open-Meteo** 加载天气（用于 `小号·天气`、`中号·周历`、`大号·综合` 及开启天气开关的大号 `月历`）。
4. 在桌面或锁屏添加 **Scripting** 小组件 → 长按 **编辑小组件** → 选择 **万年历**。
