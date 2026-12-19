# 掌盟好友状态 (LOL Friend Status)

[English](./README.md) | **简体中文** · [← 返回脚本仓库首页](../README.zh-CN.md)

适用于 iOS [Scripting](https://scripting.fun) 应用的 **英雄联盟（掌上英雄联盟）& 端游云顶之弈** 订阅好友实时在线状态与上次对局结束时间小组件，配合 **Loon** 纯本机静默捕获登录态（无第三方服务器、不做推送）。

---

## 效果预览

<table>
  <tr>
    <th align="center">小号 (Small)</th>
  </tr>
  <tr>
    <td align="center" valign="middle"><img src="../assets/lol-friend-status/small.jpg" width="170" alt="掌盟好友状态小号小组件" /></td>
  </tr>
</table>

---

## 功能特点

- **专注订阅好友的精致全尺寸小组件（小 / 中 / 大号 & 锁屏）**
  - 仅展示你在掌盟中**已订阅的好友**，默认每 **15 分钟实时查询**一次在线状态（支持 5 / 15 / 30 / 60 / 120 分钟可调）。
  - 支持 **默认彩色**、**Clear 简约**、iOS **透明 / 着色桌面** 与深浅色模式自适应；小 / 中 / 大号小组件均支持点击 `↻` 立即主动刷新。
  - 支持单组件 **Parameter** 参数：填入好友昵称关键字可只盯特定好友，填入 `tft` 可切换仅看云顶分区。
- **LOL + 端游云顶之弈最近对局自动合并**
  - 在默认 `LOL` 分区下自动并行对比好友的 **LOL 常规对局** 与 **端游云顶之弈对局**，谁结束时间更新就展示哪一局：
    - **LOL**：展示模式名 · 精确结束时间 + `胜` / `负` 徽标（如 `海克斯大乱斗 · 00:40 胜`）。
    - **端游云顶**：展示模式名 · 精确结束时间 + `第1` ~ `第8` 徽标（前四绿标、后四红标，如 `云顶排位 · 昨天 21:35 第2`）。
  - 开了**战绩隐私**的好友不显示多余的「战绩隐私」文案，离线时自动回退显示本地记录的 **「最后在线」** 时间（1 小时内 `X分前`，当天 `HH:mm`，昨天 `昨天 HH:mm`，2~10 天 `N天前`，超过 10 天 `MM-DD`）。
- **跨海高延迟与 iOS 小组件 30 MB 内存专项优化**
  - **日常 1 请求快通道**：小组件取消每 27 分钟主动续期，仅在服务端真正返回 `1001` 时单飞懒续期；订阅名单（6h）、好友资料（72h）、隐私好友（12h）、持续离线战绩（2h）智能缓存，平时 95% 的 15 分钟唤醒仅发 **1 个请求**。
  - **两阶段预算隔离 + 真实 `AbortController`**：阶段一优先用 10.5s 宽裕超时拿在线状态（瞬断自动快重试 1 次）并立即落盘；阶段二战绩在独立子预算内尽力而为，超时即中止底层连接，绝不丢弃新鲜在线态或触发系统强杀掉「未绑定」。
  - **纯本机安全存储**：掌盟凭据同步保存在本机 iOS **Keychain**（`first_unlock_this_device`，锁屏后台刷新稳定可读）与 **Loon** 本地存储中，本地桥接地址 `https://mlol.qt.qq.com/__loon_creds__` 仅在手机内拦截响应，不发往任何外部服务器。

---

## 第一步：在掌上英雄联盟订阅好友并一键安装 Loon 插件

> **重要前提**：本小组件**仅展示已在掌上英雄联盟中订阅的好友**。请务必先在 **掌上英雄联盟 App → 好友** 列表中，为你想关注的好友点击 **「订阅 / 上线提醒」**，未订阅的好友不会出现在小组件里。

Loon 插件仅用于在打开掌盟时静默捕获最新 `ct` / `tid` / `access_token` / `gh-header` / `scene`，并通过本机虚拟接口提供给 Scripting 读取（不做推送、不跑定时任务）。

- **一键导入 Loon（请在 iOS Safari 中打开）**：[点击一键安装 Loon 插件](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Fpalaemonboy%2Fscripting_warehouse%2Fmain%2Flol-friend-status%2Floon%2Fmlol_friend.plugin)
- **手动 URL 导入**：在 Loon 内进入 **配置 → 插件 → `+` → 从 URL 下载**，粘贴下方地址：
  ```text
  https://raw.githubusercontent.com/palaemonboy/scripting_warehouse/main/lol-friend-status/loon/mlol_friend.plugin
  ```
- 确认 Loon 已开启 **MITM** 并安装信任证书（插件已自动声明主机名 `mlol.qt.qq.com` 与远程脚本地址，无需手动复制 `.js` 文件）。
- 打开一次 **掌上英雄联盟 App → 好友 → 订阅**，确认想关注的好友都已添加订阅并下拉刷新一次，让 Loon 自动捕获登录态。

*（海外网络如新加坡使用建议：可在 Loon 分流规则里为 `DOMAIN,mlol.qt.qq.com` 指定直连 `DIRECT` 或低延迟回国/香港节点，小组件刷新体验会更丝滑。）*

---

## 第二步：一键导入与更新 Scripting 小组件

- **一键导入（请在 iOS Safari 中打开）**：[点击一键导入掌盟好友状态](https://scripting.fun/import_scripts?urls=%5B%22https%3A%2F%2Fgithub.com%2Fpalaemonboy%2Fscripting_warehouse%2Ftree%2Fmain%2Flol-friend-status%22%5D)
- **手动 URL 导入**：复制下方地址，在 Scripting 内选择「从 URL 导入」：
  ```text
  https://github.com/palaemonboy/scripting_warehouse/tree/main/lol-friend-status
  ```
- **后续更新**：在 Scripting 中进入脚本的 **设置 → 远程来源（Remote Resource）** 即可检查更新或开启自动更新（不会清除本地 Keychain 凭据、「最后在线」记录与显示设置）。

---

## 第三步：配置与添加桌面小组件

1. 在 Scripting 中打开 **掌盟好友状态（LolFriendStatus）**，App 会自动从 Loon 本地桥接拉取凭据并加载订阅好友。
2. 点击右上角链接图标可随时查看 `ct` / `tid` / `scene` 捕获状态或手动换票。
3. 在 **设置** 页中可自定义：
   - **刷新间隔**（5 / 15 / 30 / 60 / 120 分钟，默认 15 分钟）
   - **游戏分区**（`LOL` 自动合并展示 LOL + 端游云顶最近对局；`TFT` 仅展示云顶）
   - **显示项开关**（离线好友 / 上次对局结束时间 / 段位 / 按好友单独隐藏）
   - **小组件风格**（默认彩色 / Clear 简约）、**语言（中文 / English）**、**背景主题** 与 **小组件预览**
4. 在桌面或锁屏添加 **Scripting** 小组件 → 长按 **编辑小组件** → 选择 **掌盟好友状态（LolFriendStatus）** 即可。
