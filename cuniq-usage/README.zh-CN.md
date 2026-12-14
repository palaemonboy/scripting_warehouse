# CUniq Usage

[English](./README.md) | **简体中文** · [← 返回脚本仓库首页](../README.zh-CN.md)

适用于 iOS [Scripting](https://scripting.fun) 应用的 **CUniq（新加坡联通）** 话费余额、流量、通话与短信余量小组件。

---

## 效果预览

<table>
  <tr>
    <th align="center">小号 (Small)</th>
    <th align="center">中号 (Medium)</th>
    <th align="center">大号 (Large)</th>
  </tr>
  <tr>
    <td align="center" valign="middle"><img src="../assets/cuniq-usage/small.png" width="170" alt="CUniq Usage 小号小组件" /></td>
    <td align="center" valign="middle"><img src="../assets/cuniq-usage/medium.png" width="350" alt="CUniq Usage 中号小组件" /></td>
    <td align="center" valign="middle"><img src="../assets/cuniq-usage/large.png" width="230" alt="CUniq Usage 大号小组件" /></td>
  </tr>
</table>

---

## 功能特点

- 在玻璃质感 iOS 卡片中一站查看 **话费余额**、**各地区流量用量**、**通话剩余分钟数** 与 **短信剩余条数**。
- 完整支持 **小号 / 中号 / 大号** 桌面小组件，并将通话与短信余量合理排布在各尺寸的留白位置（小号底栏、中号余额左栏或顶栏、大号底部汇总条），不挤压流量主区。
- 支持 **直线条（Bar）** 与 **圆环形（Ring）** 进度样式，以及 **彩色** 与 **Clear（简约 / 透明桌面）** 风格。
- 支持 **中文 / English** 切换、隐私模式（隐藏邮箱）、按项自定义隐藏（余额 / 通话 / 短信 / 各地区流量），以及中/大号小组件右上角快捷刷新。
- 账号密码与缓存 Token 仅保存在本机 iOS **Keychain**。

---

## 安装与更新

- **一键导入（请在 iOS Safari 中打开）**：[点击一键导入 CUniq Usage](https://scripting.fun/import_scripts?urls=%5B%22https%3A%2F%2Fgithub.com%2Fpalaemonboy%2Fscripting_warehouse%2Ftree%2Fmain%2Fcuniq-usage%22%5D)
- **手动 URL 导入**：复制下方地址，在 Scripting 内选择「从 URL 导入」：
  ```text
  https://github.com/palaemonboy/scripting_warehouse/tree/main/cuniq-usage
  ```
- **后续更新**：在 Scripting 中进入脚本的 **设置 → 远程来源（Remote Resource）**，可手动更新或开启自动更新（不会清除本地 Keychain 账号和缓存）。

---

## 使用配置

1. 在 Scripting 中打开 **CUniq Usage**，使用你的新加坡联通 CUniq 邮箱与密码登录。
2. 在 **设置** 页中按需调整显示项（话费余额、通话、短信及各地区流量）、进度样式、小组件风格、刷新间隔与语言。
3. 在桌面添加 **Scripting** 小组件 → 长按 **编辑小组件** → 选择 **CUniq Usage** 即可。
