/**
 * 掌盟（mlol.qt.qq.com）凭据抓取 + 本地桥接接口（Loon 专用，不做推送）
 *
 * 作用：
 * 1. 自动从掌盟流量中捕获最新 ct / tid(wt) / access_token / gh-header / user-agent / scenes(lol, tft)
 *    并保存到 Loon 本地 $persistentStore["mlol_friend_creds"]
 * 2. 在本地虚拟拦截 https://mlol.qt.qq.com/__loon_creds__（不发往外网）：
 *    - GET  : 供 iOS Scripting 小组件直接读取最新凭据 JSON
 *    - POST : 供 Scripting 续期 ct/tid/access_token 后回写同步给 Loon
 */

const STORE_KEY = "mlol_friend_creds";
const FP_KEY = "mlol_friend_creds_fp";
const BRIDGE_PATH = "/__loon_creds__";

function getArg(name, fallback) {
  if (typeof $argument === "object" && $argument !== null) {
    return $argument[name] !== undefined ? $argument[name] : fallback;
  }
  if (typeof $argument === "string" && $argument) {
    try {
      const parsed = JSON.parse($argument);
      if (parsed && parsed[name] !== undefined) return parsed[name];
    } catch (_) {
      for (const part of $argument.split("&")) {
        const idx = part.indexOf("=");
        if (idx > 0) {
          const k = decodeURIComponent(part.slice(0, idx).trim());
          const v = decodeURIComponent(part.slice(idx + 1).trim());
          if (k === name) return v;
        }
      }
    }
  }
  return fallback;
}

function toBool(v, fallback = false) {
  if (typeof v === "boolean") return v;
  if (typeof v === "string") return v.toLowerCase() === "true" || v === "1";
  return fallback;
}

function getHeaderCI(headers, key) {
  if (!headers) return "";
  const target = key.toLowerCase();
  for (const k of Object.keys(headers)) {
    if (k.toLowerCase() === target) return headers[k] || "";
  }
  return "";
}

function parseCookie(cookieStr) {
  const map = {};
  if (!cookieStr) return map;
  for (const part of String(cookieStr).split(";")) {
    const idx = part.indexOf("=");
    if (idx > 0) {
      map[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
    }
  }
  return map;
}

function loadStore() {
  const raw = $persistentStore.read(STORE_KEY);
  if (!raw) {
    return {
      user_id: "",
      openid: "",
      uin: "",
      appid: "100543809",
      acctype: "qc",
      client_type: "10",
      account_type: "5",
      ct: "",
      tid: "",
      access_token: "",
      gh_header: "",
      user_agent: "QTL/12.11.0 (iPhone; IOS 27.3; Scale/3.00)",
      scenes: {},
      refresh_wt_span: 1800,
      refresh_ct_span: 604800,
      ct_expires: 2592000,
      ct_updated_at: 0,
      tid_updated_at: 0,
      updated_at: 0,
    };
  }
  try {
    const obj = JSON.parse(raw);
    if (!obj.scenes || typeof obj.scenes !== "object") obj.scenes = {};
    return obj;
  } catch (_) {
    return { scenes: {} };
  }
}

function saveStore(creds, allowNotify) {
  const fp = [
    creds.ct || "",
    creds.tid || "",
    creds.access_token || "",
    creds.gh_header || "",
    (creds.scenes && creds.scenes.lol) || "",
    (creds.scenes && creds.scenes.tft) || "",
  ].join("|");

  const prevFp = $persistentStore.read(FP_KEY) || "";
  if (fp === prevFp) return false;

  creds.updated_at = Math.floor(Date.now() / 1000);
  $persistentStore.write(JSON.stringify(creds), STORE_KEY);
  $persistentStore.write(fp, FP_KEY);

  if (allowNotify && toBool(getArg("notify", false), false)) {
    $notification.post(
      "掌盟凭据已更新",
      "Scripting 小组件现在可自动读取",
      `tid=${creds.tid ? creds.tid.slice(0, 6) + "..." : "无"} | ct=${creds.ct ? "已就绪" : "无"} | scenes=${Object.keys(creds.scenes || {}).join(",")}`
    );
  }
  return true;
}

function jsonResponse(status, obj) {
  $done({
    response: {
      status,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store",
      },
      body: JSON.stringify(obj),
    },
  });
}

function handleLocalBridge() {
  const method = String(($request && $request.method) || "GET").toUpperCase();
  const creds = loadStore();

  if (method === "GET") {
    const ready = Boolean(creds.user_id && (creds.tid || creds.ct) && creds.scenes && creds.scenes.lol);
    jsonResponse(200, {
      ok: true,
      ready,
      creds,
    });
    return;
  }

  if (method === "POST") {
    let patch = null;
    try {
      patch = JSON.parse(($request && $request.body) || "{}");
    } catch (e) {
      jsonResponse(400, { ok: false, error: "invalid json" });
      return;
    }

    const now = Math.floor(Date.now() / 1000);
    const scalarKeys = [
      "user_id",
      "openid",
      "uin",
      "appid",
      "acctype",
      "client_type",
      "account_type",
      "ct",
      "tid",
      "access_token",
      "gh_header",
      "user_agent",
      "refresh_wt_span",
      "refresh_ct_span",
      "ct_expires",
      "ct_updated_at",
      "tid_updated_at",
    ];
    for (const key of scalarKeys) {
      if (patch[key] !== undefined && patch[key] !== null && patch[key] !== "") {
        if (key === "gh_header" && String(patch[key]).endsWith("-0")) continue;
        creds[key] = patch[key];
      }
    }
    if (patch.scenes && typeof patch.scenes === "object") {
      for (const [k, v] of Object.entries(patch.scenes)) {
        if (k && v) creds.scenes[k] = v;
      }
    }
    if (!creds.tid_updated_at && patch.tid) creds.tid_updated_at = now;
    if (!creds.ct_updated_at && patch.ct) creds.ct_updated_at = now;
    creds.source = "scripting:syncback";

    saveStore(creds, false);
    jsonResponse(200, { ok: true, updated_at: creds.updated_at });
    return;
  }

  jsonResponse(405, { ok: false, error: "method not allowed" });
}

(function main() {
  const url = ($request && $request.url) || "";

  // 1. 本地虚拟桥接接口（Scripting 小组件读取/回写凭据，请求不会发往腾讯服务器）
  if (url.includes(BRIDGE_PATH)) {
    handleLocalBridge();
    return;
  }

  // 2. 从真实掌盟请求/响应中静默抓取凭据
  const creds = loadStore();
  const now = Math.floor(Date.now() / 1000);
  let changed = false;

  const reqHeaders = ($request && $request.headers) || {};
  const ua = getHeaderCI(reqHeaders, "user-agent");
  if (ua && ua !== creds.user_agent) {
    creds.user_agent = ua;
    changed = true;
  }
  const gh = getHeaderCI(reqHeaders, "gh-header");
  if (gh && !gh.endsWith("-0") && gh !== creds.gh_header) {
    creds.gh_header = gh;
    changed = true;
  }

  const cookieMap = parseCookie(getHeaderCI(reqHeaders, "cookie"));
  const cookieFields = {
    openid: "openid",
    access_token: "access_token",
    appid: "appid",
    acctype: "acctype",
    uin: "uin",
    userId: "user_id",
    tid: "tid",
    clientType: "client_type",
    accountType: "account_type",
  };
  for (const [ckKey, storeKey] of Object.entries(cookieFields)) {
    if (cookieMap[ckKey] && cookieMap[ckKey] !== creds[storeKey]) {
      creds[storeKey] = cookieMap[ckKey];
      if (storeKey === "tid") creds.tid_updated_at = now;
      changed = true;
    }
  }

  // http-request：捕获 scene
  if (typeof $response === "undefined") {
    if ($request && $request.body) {
      try {
        const body = JSON.parse($request.body);
        if (body && typeof body.ct === "string" && body.ct.length >= 100 && body.ct !== creds.ct) {
          creds.ct = body.ct;
          creds.ct_updated_at = now;
          changed = true;
        }
        if (body && typeof body.user_id === "string" && body.user_id && !creds.user_id) {
          creds.user_id = body.user_id;
          changed = true;
        }
        if (body && typeof body.scene === "string" && body.scene.startsWith("v3_")) {
          const zone = body.game_zone || "lol";
          if (creds.scenes[zone] !== body.scene) {
            creds.scenes[zone] = body.scene;
            changed = true;
          }
        }
        if (body && body.uuid && !creds.user_id) {
          creds.user_id = body.uuid;
          changed = true;
        }
      } catch (_) {}
    }
    if (changed) {
      creds.source = "loon:http-request";
      saveStore(creds, true);
    }
    $done({});
    return;
  }

  // http-response：捕获 refresh_client_ticket / refresh_third_token / getallgameroles
  let resJson = null;
  try {
    resJson = JSON.parse(($response && $response.body) || "{}");
  } catch (_) {}

  if (!resJson || resJson.result !== 0) {
    $done({});
    return;
  }

  const data = resJson.data || {};
  if (url.includes("/go/auth/refresh_client_ticket")) {
    const ctInfo = data.ct_info || {};
    if (ctInfo.ct && ctInfo.ct !== creds.ct) {
      creds.ct = ctInfo.ct;
      creds.ct_updated_at = now;
      changed = true;
    }
    if (ctInfo.wt && ctInfo.wt !== creds.tid) {
      creds.tid = ctInfo.wt;
      creds.tid_updated_at = now;
      changed = true;
    }
    if (ctInfo.user_id) creds.user_id = ctInfo.user_id;
    if (ctInfo.uin) creds.uin = "o" + String(ctInfo.uin);
    if (ctInfo.refresh_wt_span) creds.refresh_wt_span = Number(ctInfo.refresh_wt_span);
    if (ctInfo.refresh_ct_span) creds.refresh_ct_span = Number(ctInfo.refresh_ct_span);
    if (ctInfo.expires) creds.ct_expires = Number(ctInfo.expires);
    const bind = (data.bind_info && data.bind_info[0]) || null;
    if (bind && bind.openid) {
      creds.openid = bind.openid;
      if (!creds.gh_header) creds.gh_header = "1-2-105-12110-" + bind.openid.slice(0, 6);
    }
    creds.source = "loon:refresh_client_ticket";
  } else if (url.includes("/go/auth/refresh_third_token")) {
    if (data.access_token && data.access_token !== creds.access_token) {
      creds.access_token = data.access_token;
      changed = true;
    }
    creds.source = "loon:refresh_third_token";
  } else if (url.includes("/go/account/getallgameroles")) {
    for (const role of data.mainRoleList || []) {
      if (role.gameId && role.scene && creds.scenes[role.gameId] !== role.scene) {
        creds.scenes[role.gameId] = role.scene;
        changed = true;
      }
    }
    creds.source = "loon:getallgameroles";
  }

  if (changed) {
    saveStore(creds, true);
  }
  $done({});
})();
