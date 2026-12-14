# SIMBA Usage

[English](./README.md) | **简体中文** · [← 返回脚本仓库首页](../README.zh-CN.md)

适用于 iOS [Scripting](https://scripting.fun) 应用的 **新加坡 SIMBA Telecom** 流量与余额小组件。

---

## 效果预览

<table>
  <tr>
    <th align="center">小号 (Small)</th>
    <th align="center">中号 (Medium)</th>
    <th align="center">大号 (Large)</th>
  </tr>
  <tr>
    <td align="center" valign="middle"><img src="../assets/simba-usage/small.png" width="170" alt="SIMBA Usage 小号小组件" /></td>
    <td align="center" valign="middle"><img src="../assets/simba-usage/medium.png" width="350" alt="SIMBA Usage 中号小组件" /></td>
    <td align="center" valign="middle"><img src="../assets/simba-usage/large.jpg" width="230" alt="SIMBA Usage 大号小组件" /></td>
  </tr>
</table>

---

## 功能特点

- **突出流量（Data）的精致小组件（小 / 中 / 大号）**
  - 主区域聚焦展示 **Main Data**、**APAC**、**Global**（以及套餐内其他流量项），支持 **直线条（Linear Bar）** 与 **圆环形（Circular Ring）** 两种样式。
  - **钱包余额**、**通话时长** 与 **短信余量** 收纳为紧凑角标，不占用主数据区域。
  - 支持 **SIMBA 彩色**、**Clear 简约**、iOS **透明 / 着色桌面** 与深浅色模式自适应。
- **智能定时刷新与 Token 复用**
  - **JWT 有效期内（约 1 小时）**：每 **30 分钟**（支持 15 / 30 / 60 分钟）直接刷新数据，不发送验证码邮件。
  - **JWT 过期后**：小组件保持展示本地缓存，仅在每日固定时段（默认 **`00:00 · 12:00 · 18:00`**，可在设置页调整）或手动点击刷新按钮时，才会发邮件重新登录。
- **本地安全与自托管**
  - 登录邮箱、取码脚本地址与会话 Token 均仅保存在本机 iOS **Keychain**。

---

## 第一步：部署个人 Gmail 取码脚本（Google Apps Script）

由于 SIMBA 使用邮箱 6 位验证码登录，Gmail 用户需先在自己的 Google 账号下部署附带的 Apps Script，让小组件自动读取最新验证码。

> **使用非 Gmail 邮箱注册 SIMBA？**  
> 可以在原邮箱中将发件人为 `notifications@my.simba.sg` 的邮件自动转发到 Gmail 后按下面步骤部署；或者填写任何返回 `{ "ok": true, "code": "123456" }` 格式 JSON 的自定义接口地址。

1. 使用接收 SIMBA 验证码的 Gmail 账号打开 [Google Apps Script](https://script.google.com)。
2. 点击 **新建项目**，命名为 `SIMBA OTP Reader`。
3. 复制 [`apps-script/simba-otp.gs`](./apps-script/simba-otp.gs) 中的全部代码粘贴到 `Code.gs`。
4. 将其中的 `API_TOKEN` 修改为你自定义的随机密钥：
   ```javascript
   const API_TOKEN = 'your-own-random-secret-token';
   ```
5. 点击右上角 **部署** → **新建部署** → 选择类型 **Web 应用**：
   - **执行身份**：`我`（Me）
   - **谁可以访问**：`所有人`（Anyone）
6. 按提示授权 Gmail 读取权限（若提示个人脚本未验证，点击 **高级 → 转至 SIMBA OTP Reader（不安全）** 继续即可）。
7. 复制生成的 Web 应用 URL，并在末尾拼上 `?token=你的密钥`：
   ```text
   https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec?token=your-own-random-secret-token
   ```
   *（后续如果修改了脚本代码，请点击 **部署 → 管理部署 → 编辑 → 选择「新版本」** 保存，改动才会生效到原 URL。）*

---

## 第二步：导入与更新

- **一键导入（请在 iOS Safari 中打开）**：[点击一键导入 SIMBA Usage](https://scripting.fun/import_scripts?urls=%5B%22https%3A%2F%2Fgithub.com%2Fpalaemonboy%2Fscripting_warehouse%2Ftree%2Fmain%2Fsimba-usage%22%5D)
- **手动 URL 导入**：复制下方地址，在 Scripting 内选择「从 URL 导入」：
  ```text
  https://github.com/palaemonboy/scripting_warehouse/tree/main/simba-usage
  ```
- **后续更新**：在 Scripting 中进入脚本的 **设置 → 远程来源（Remote Resource）**，可手动更新或开启自动更新（不会清除本地 Keychain 配置）。

---

## 第三步：配置与添加桌面小组件

1. 在 Scripting 中打开 **SIMBA Usage**，点击 **Configure SIMBA Account**（配置账号）。
2. 填入 **Email**（SIMBA 登录邮箱）和 **OTP Script URL**（第一步拼接好的带 `?token=...` 地址），点击 **Verify Login & Save** 完成验证。
3. 在 **Settings（设置）** 页中可自定义：
   - **每日定时发码时段**（`00:00 · 12:00 · 18:00` / `00:00 · 12:00 · 20:00` / `00:00 · 08:00 · 16:00` / `00:00 · 12:00`）
   - **JWT 有效期内 API 刷新间隔**（15 分钟 / 30 分钟 / 1 小时）
   - **流量样式**（直线条 / 圆环形）与 **小组件风格**（彩色 / Clear 简约）
   - **显示项开关**、**隐私模式**、**语言（English / 中文）** 及 **小组件预览**
4. 在桌面添加 **Scripting** 小组件 → 长按 **编辑小组件** → 选择 **SIMBA Usage** 即可。
