# LOL Friend Status (掌盟好友状态)

**English** | [简体中文](./README.zh-CN.md) · [← Back to Scripting Warehouse](../README.md)

An iOS Home Screen & Lock Screen widget for **League of Legends (CN / 掌上英雄联盟)** and **PC Teamfight Tactics (云顶之弈)** subscribed friends, built for the [Scripting](https://scripting.fun) app with a passive local **Loon** credential bridge.

---

## Preview

<table>
  <tr>
    <th align="center">Small</th>
  </tr>
  <tr>
    <td align="center" valign="middle"><img src="../assets/lol-friend-status/small.jpg" width="170" alt="LOL Friend Status Small Widget" /></td>
  </tr>
</table>

---

## Features

- **Live Subscribed Friends Status (Small / Medium / Large / Lock Screen)**
  - Displays only your **subscribed friends** (`/go/relation/subscribe/list`) with live online/offline status every **15 minutes** (configurable: 5 / 15 / 30 / 60 / 120 min).
  - Supports **Color (Accent Pill)**, **Clear (Minimal Monochrome)**, iOS **Transparent / Tinted** Home Screen modes, Light/Dark Mode, and **tap-to-refresh** right on Small / Medium / Large widgets.
  - Supports per-widget **Parameter** filtering (enter a friend's nickname keyword to watch specific friends, or `tft` to focus solely on TFT).
- **Merged LOL + PC TFT Last Match End Time**
  - Automatically compares your friend's latest **LOL** match and **PC TFT** match and shows whichever ended more recently:
    - **LOL**: Mode + exact end time + `W` / `L` (`胜` / `负`) badge.
    - **PC TFT**: Mode (`云顶排位` / `云顶匹配`, etc.) + exact end time + `#1`–`#8` (`第1`–`第8`) badge (Top 4 green, 5–8 red).
  - For friends with **private match history**, hides noisy privacy labels and automatically falls back to locally tracked **"Last seen"** time (`X分前`, `HH:mm`, `Yesterday HH:mm`, `2–10d ago`, or `MM-DD` after 10 days).
- **High-Latency & WidgetKit 30 MB Hardened**
  - **1-request routine refresh**: Lazily refreshes `tid` with `ct` only when the server rejects an expired ticket (no unnecessary 30-min round-trips), caches static metadata (subscriptions 6h, profiles 72h, privacy 12h, offline matches 2h), and isolates match queries into a non-blocking Phase 2 with real `AbortController` budgets.
  - **Local-only security**: Credentials live strictly on your iPhone in iOS **Keychain** (`first_unlock_this_device`) and **Loon** local storage (`https://mlol.qt.qq.com/__loon_creds__` is intercepted locally on-device and never leaves your phone).

---

## Step 1: Subscribe to Friends in LOL Helper & Install the Loon Plugin

> **Prerequisite**: This widget **only displays friends you have subscribed to** inside the **掌上英雄联盟 (LOL Helper)** app. Open **Friends** in the LOL Helper app and turn on **Subscribe / Online Alert (订阅 / 上线提醒)** for every friend you want to track first, otherwise they will not appear in the widget.

The Loon plugin only passively captures your LOL helper session (`ct`, `tid`, `access_token`, `gh-header`, `scene`) and serves it locally to Scripting — no push notifications, no cron jobs, and no third-party servers.

- **One-Click Import into Loon (open in iOS Safari)**: [Install Loon Plugin](https://www.nsloon.com/openloon/import?plugin=https%3A%2F%2Fraw.githubusercontent.com%2Fpalaemonboy%2Fscripting_warehouse%2Fmain%2Flol-friend-status%2Floon%2Fmlol_friend.plugin)
- **Manual URL Import**: In Loon, go to **Configure → Plugin → `+` → Download from URL** and paste:
  ```text
  https://raw.githubusercontent.com/palaemonboy/scripting_warehouse/main/lol-friend-status/loon/mlol_friend.plugin
  ```
- Make sure **MITM** is enabled in Loon (with CA certificate installed & trusted) and `mlol.qt.qq.com` is included (declared automatically by the plugin).
- Open the **掌上英雄联盟 (LOL Helper)** app → go to **Friends → Subscribed**, make sure the friends you want to track are subscribed, and pull down once so Loon captures your credentials.

*(Tip for overseas networks such as Singapore: routing `DOMAIN,mlol.qt.qq.com` via `DIRECT` or a stable low-latency CN/HK route in Loon makes 15-minute widget refreshes noticeably faster.)*

---

## Step 2: Install & Update in Scripting

- **One-Click Import (open in iOS Safari)**: [Import LOL Friend Status into Scripting](https://scripting.fun/import_scripts?urls=%5B%22https%3A%2F%2Fgithub.com%2Fpalaemonboy%2Fscripting_warehouse%2Ftree%2Fmain%2Flol-friend-status%22%5D)
- **Manual URL Import**: Copy the URL below and import it directly inside Scripting:
  ```text
  https://github.com/palaemonboy/scripting_warehouse/tree/main/lol-friend-status
  ```
- **Updates**: Open the script's **Settings → Remote Resource** inside Scripting to check for updates or enable automatic updates (your Keychain credentials, `lastSeenOnline` history, and settings stay intact).

---

## Step 3: Configure & Add Widgets

1. Open **LOL Friend Status (掌盟好友状态)** in Scripting — it will automatically pull credentials from the local Loon bridge and load your subscribed friends.
2. Tap the top-right link icon anytime to inspect `ct` / `tid` / `scene` status or manually refresh tickets.
3. Open the **Settings** tab to customize:
   - **Refresh Interval** (`5 / 15 / 30 / 60 / 120 min`, default `15 min`)
   - **Game Zone** (`LOL` — merges LOL & PC TFT matches; or `TFT` — TFT only)
   - **Display Items** (show offline friends, show last match end time, show rank tier, hide individual friends)
   - **Widget Style** (`Color` / `Clear`), **Language (`中文` / `English`)**, **Background Theme**, and **Preview Widget**
4. Add a **Scripting** widget on your Home Screen or Lock Screen → **Edit Widget** → select **LolFriendStatus** (`掌盟好友状态`).
