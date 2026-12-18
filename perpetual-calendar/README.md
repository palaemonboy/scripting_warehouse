# Perpetual Calendar (万年历)

**English** | [简体中文](./README.zh-CN.md) · [← Back to Scripting Warehouse](../README.md)

A comprehensive Chinese Lunar Calendar, Huangli Almanac, Holiday, Schedule & Countdown widget suite for iOS [Scripting](https://scripting.fun), ported from Scriptable to native SwiftUI TSX.

---

## Preview

<table>
  <tr>
    <th align="center">Theme</th>
    <th align="center">Small</th>
    <th align="center">Medium</th>
    <th align="center">Large</th>
  </tr>
  <tr>
    <td align="center" valign="middle"><strong>Dark</strong></td>
    <td align="center" valign="middle"><img src="../assets/perpetual-calendar/small-dark.png" width="160" alt="Perpetual Calendar Small Widget (Dark)" /></td>
    <td align="center" valign="middle"><img src="../assets/perpetual-calendar/medium-dark.png" width="330" alt="Perpetual Calendar Medium Widget (Dark)" /></td>
    <td align="center" valign="middle"><img src="../assets/perpetual-calendar/large-dark.jpg" width="230" alt="Perpetual Calendar Large Widget (Dark)" /></td>
  </tr>
  <tr>
    <td align="center" valign="middle"><strong>Light</strong></td>
    <td align="center" valign="middle"><img src="../assets/perpetual-calendar/small-light.png" width="160" alt="Perpetual Calendar Small Widget (Light)" /></td>
    <td align="center" valign="middle"><img src="../assets/perpetual-calendar/medium-light.png" width="330" alt="Perpetual Calendar Medium Widget (Light)" /></td>
    <td align="center" valign="middle"><img src="../assets/perpetual-calendar/large-light.jpg" width="230" alt="Perpetual Calendar Large Widget (Light)" /></td>
  </tr>
</table>

---

## Features

- **20 Home Screen Widget Styles + 14 Lock Screen Styles**
  - **Small (8)**: Month (`月历`), Big Date (`日期`), Weather (`天气`), Countdown (`倒数日`), Holiday Card (`卡片`), Birthday (`生日`), Neon Dark (`荧光`), Daily Flip (`日签`)
  - **Medium (5)**: Week + Weather (`周历`), Two Weeks (`双周历`), Countdown (`倒数日`), Holiday Card (`卡片`), Month Watermark (`水印`)
  - **Large (7)**: Interactive Month (`月历`, optional proportional Weather & Events panels), Daily Huangli (`黄历`), Week + Huangli (`周历`), All-in-One Combo (`综合`), Minimalist Month (`简约`), Month Watermark (`水印`), Countdown (`倒数日`)
  - **Lock Screen (14, 100% Offline)**: 6 Circular styles + 8 Rectangular styles
- **Interactive Month Flipping & Modular Large Month**: Tap `<`, `>`, and `回今天` directly on Large **Month** and **Minimal** widgets via native `AppIntent`. When Large **Month** is selected, independently toggle **Weather** (displays a 7-column daily icon + temperature row right below today's week, with past days of the week slightly dimmed) and/or **Calendar Events** in Settings — the calendar grid stays full size when neither is checked, and scales down proportionally when either or both are enabled.
- **Free Weather via Open-Meteo (No API Key)**: Automatic GPS location or manual map city picker (`Location.pickFromMap()`), cached every 30 minutes — zero registration or paid API key required.
- **Clean Apple Calendar Integration & Unified Huangli Toggle**: Reads events directly from iOS **Apple Calendar** (including synced iCloud / Google calendars) under a clear `Event` section header, displaying only title and time range (`HH:mm - HH:mm` / All-Day) without exposing calendar email addresses. A single **Show Huangli** master switch in Settings hides `宜`/`忌` and GanZhi across the app and all widgets.
- **Offline Lunar & 24 Solar Terms Engine**: Built-in Hong Kong Observatory-verified 1900–2100 lunar table & VSOP87 astronomical 24 solar terms calculator — works even completely offline, enriched with Baidu OpenData daily `宜`/`忌` when online.
- **Multi-Region Public Holidays (CN / SG / HK)**: Independently toggle **Mainland China** (`休`/`班` in accent color), **Singapore** (`sg` badge in emerald teal via MOM / `data.gov.sg`, automatically including Sunday-to-Monday observed holidays), and **Hong Kong** (`hk` badge in violet via `1823.gov.hk`) in Settings — each visually distinct on both calendar widgets and the companion app.
- **Full Companion App**: Interactive monthly calendar with tap-to-inspect Huangli & events, Solar/Lunar Countdown Manager (supporting leap months & 3 widget layouts: List / Poster / Album), accent presets, Clear/Transparent mode, and live preview for every widget family.
- **Multi-Widget Support**: Set `Parameter` when editing a Home Screen widget (e.g., `月历`, `黄历`, `倒数日`, `荧光`, `日签`, `双周历`, `综合`, `简约`, `水印`, or `1`–`8` for Lock Screen) to show different styles simultaneously.

---

## Install & Update

- **One-Click Import (open in iOS Safari)**: [Import 万年历 into Scripting](https://scripting.fun/import_scripts?urls=%5B%22https%3A%2F%2Fgithub.com%2Fpalaemonboy%2Fscripting_warehouse%2Ftree%2Fmain%2Fperpetual-calendar%22%5D)
- **Manual URL Import**: Copy the URL below and import directly inside Scripting:
  ```text
  https://github.com/palaemonboy/scripting_warehouse/tree/main/perpetual-calendar
  ```
- **Updates**: Open the script's **Settings → Remote Resource** inside Scripting to check for updates or enable automatic updates.

---

## Setup

1. Open **万年历** in Scripting to explore the calendar, add Solar/Lunar birthdays or countdowns, and pick your favorite styles per widget size in **Settings**.
2. *(Optional)* Grant **Calendar** access to show Apple Calendar agenda rows (title + time range only).
3. *(Optional)* Grant **Location** access — or tap **Pick City on Map** in Settings — to load free **Open-Meteo** weather (no API key needed) for `小号·天气`, `中号·周历`, `大号·综合`, and Large `月历` with Weather enabled.
4. Add a **Scripting** widget on your Home Screen or Lock Screen → **Edit Widget** → select **万年历**.
