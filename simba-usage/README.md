# SIMBA Usage

**English** | [简体中文](./README.zh-CN.md) · [← Back to Scripting Warehouse](../README.md)

An iOS Home Screen widget and companion viewer for **SIMBA Telecom Singapore**, built for the [Scripting](https://scripting.fun) app.

---

## Preview

<table>
  <tr>
    <th align="center">Small</th>
    <th align="center">Medium</th>
    <th align="center">Large</th>
  </tr>
  <tr>
    <td align="center" valign="middle"><img src="../assets/simba-usage/small.png" width="170" alt="SIMBA Usage Small Widget" /></td>
    <td align="center" valign="middle"><img src="../assets/simba-usage/medium.png" width="350" alt="SIMBA Usage Medium Widget" /></td>
    <td align="center" valign="middle"><img src="../assets/simba-usage/large.jpg" width="230" alt="SIMBA Usage Large Widget" /></td>
  </tr>
</table>

---

## Features

- **Data-First Widgets (Small / Medium / Large)**
  - Focuses the main area on **Main Data**, **APAC**, **Global** (and any other data allowances on your plan), supporting both **Linear Bar** and **Circular Ring** styles.
  - Displays **Wallet Balance**, **Voice & IDD Minutes**, and **SMS** cleanly as compact corner indicators.
  - Supports **Color (SIMBA Coral Accent)**, **Clear (Minimal Monochrome)**, iOS **Transparent / Tinted** Home Screen modes, and Light/Dark Mode.
- **Smart Scheduled Refresh**
  - **While session token is active (~1h)**: Widgets refresh automatically every **30 min** (configurable: 15 / 30 / 60 min) without sending OTP emails.
  - **After session expires**: Widgets display cached data and only request a new email OTP at fixed daily time slots (default **`00:00 · 12:00 · 18:00`**, configurable in Settings) — or when you manually tap Refresh.
- **Private & Self-Hosted**
  - Your email, OTP script URL, and cached session live strictly in your device's local iOS **Keychain**.

---

## Step 1: Deploy Gmail OTP Reader (Google Apps Script)

Because SIMBA signs in via 6-digit email OTP, Gmail users should deploy the included self-hosted Google Apps Script under their own Google account so the widget can read your OTP automatically.

> **Using a non-Gmail email for SIMBA?**  
> Either auto-forward emails from `notifications@my.simba.sg` to a Gmail address and follow the steps below, or point the widget to any endpoint returning JSON `{ "ok": true, "code": "123456" }`.

1. Open [Google Apps Script](https://script.google.com) using the Gmail account that receives SIMBA OTP emails.
2. Click **New project** and name it `SIMBA OTP Reader`.
3. Copy the code from [`apps-script/simba-otp.gs`](./apps-script/simba-otp.gs) into `Code.gs`.
4. Replace `API_TOKEN` with your own random secret string:
   ```javascript
   const API_TOKEN = 'your-own-random-secret-token';
   ```
5. Click **Deploy** → **New deployment** → **Web app**:
   - **Execute as**: `Me`
   - **Who has access**: `Anyone`
6. Authorize Gmail read access when prompted (for your own script, click **Advanced → Go to SIMBA OTP Reader (unsafe)**).
7. Copy the Web app URL and append `?token=your-own-random-secret-token`:
   ```text
   https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec?token=your-own-random-secret-token
   ```
   *(If you update the script code later, choose **Deploy → Manage deployments → Edit → New version** so the same URL serves the latest version.)*

---

## Step 2: Install & Update in Scripting

- **One-Click Import (open in iOS Safari)**: [Import SIMBA Usage into Scripting](https://scripting.fun/import_scripts?urls=%5B%22https%3A%2F%2Fgithub.com%2Fpalaemonboy%2Fscripting_warehouse%2Ftree%2Fmain%2Fsimba-usage%22%5D)
- **Manual URL Import**: Copy the URL below and import it directly inside Scripting:
  ```text
  https://github.com/palaemonboy/scripting_warehouse/tree/main/simba-usage
  ```
- **Updates**: Open the script's **Settings → Remote Resource** inside Scripting to check for updates or enable automatic updates (your Keychain credentials and settings remain intact).

---

## Step 3: Configure & Add Widgets

1. Open **SIMBA Usage** in Scripting and tap **Configure SIMBA Account**.
2. Enter your **Email** and **OTP Script URL** (from Step 1), then tap **Verify Login & Save**.
3. Open the **Settings** tab to customize:
   - **Daily OTP Sync Slots** (`00:00 · 12:00 · 18:00`, `00:00 · 12:00 · 20:00`, `00:00 · 08:00 · 16:00`, or `00:00 · 12:00`)
   - **Active JWT Refresh** (`15 min` / `30 min` / `1 hr`)
   - **Data Style** (`Linear Bar` / `Circular Ring`) & **Widget Theme** (`Color` / `Clear`)
   - **Display Items**, **Privacy Mode**, **Language (EN / 中文)**, and **Preview Widget**
4. Add a **Scripting** widget on your Home Screen → **Edit Widget** → select **SIMBA Usage**.
