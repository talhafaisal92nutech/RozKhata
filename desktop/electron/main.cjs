/* RozKhata desktop — © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001. */
// Main process: window, local ledger file, private-repo sync, auto-update.
//
// Sync design (one ledger, two writers):
//   The ledger lives in a PRIVATE GitHub repository as ledger.json:
//     { app, signature, updatedAt, deletedIds: [...], data: { ...state } }
//   This desktop app reads/writes it with a fine-grained token the user
//   pastes once (Contents read/write on that one private repo only).
//   The same file is what the assistant reads/writes through its GitHub
//   connection, so an entry added on either side appears on the other.
//   Merging is by item id (union), deletions travel as tombstone ids,
//   settings come from whichever side saved last. Offline, the local
//   file is authoritative and sync catches up when the network returns.
const { app, BrowserWindow, Menu, dialog, ipcMain, safeStorage, shell } = require("electron");
const fs = require("node:fs");
const path = require("node:path");

const SIGNATURE = "RK-MT-2026-001";
const ARRAY_KEYS = ["transactions", "categories", "subscriptions", "messMeals", "messMonths", "laundry", "bills", "goals", "loans", "activity"];

let win = null;
let pushTimer = null;
let syncing = false;

const userFile = (name) => path.join(app.getPath("userData"), name);

function readJson(file, fallback) {
  try { return JSON.parse(fs.readFileSync(file, "utf8")); } catch { return fallback; }
}
function writeJsonAtomic(file, value) {
  const tmp = `${file}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2));
  fs.renameSync(tmp, file);
}

// Local store: { data: "<state json>", updatedAt, deletedIds: [], lastSha }
function localStore() {
  return readJson(userFile("ledger.json"), null);
}
function saveLocal(store) { writeJsonAtomic(userFile("ledger.json"), store); }

function blankState() {
  return {
    version: 1,
    settings: { profileName: "", workspaceName: "My Ledger", country: "", setupDone: false, income: 0, dailyLimit: 0, currency: "PKR", bankKeep: 0, cashWithdraw: 0, filer: false, hblFeePct: 0, taxOnFeePct: 0, tax236yPct: 0, accounts: ["Cash"], guideSeen: false, laundryRate: 0, laundryEstimate: 0, messEnabled: false, laundryEnabled: false },
    transactions: [],
    categories: [
      { id: "cat-food", name: "Food", limit: 0, color: "#12805c" },
      { id: "cat-transport", name: "Transport", limit: 0, color: "#0b5ed7" },
      { id: "cat-bills", name: "Bills", limit: 0, color: "#9a6700" },
      { id: "cat-shopping", name: "Shopping", limit: 0, color: "#5b6b82" },
      { id: "cat-subs", name: "Subscriptions", limit: 0, color: "#0e7490" },
      { id: "cat-other", name: "Other", limit: 0, color: "#5b6b82" },
    ],
    subscriptions: [], messMeals: [], messMonths: [], laundry: [], bills: [], goals: [], loans: [], activity: [],
  };
}

/* ---------------- sync config (token encrypted at rest) ---------------- */
function syncConfig() {
  const raw = readJson(userFile("sync-config.json"), null);
  if (!raw || !raw.owner || !raw.repo || !raw.tokenEnc) return null;
  try {
    const token = safeStorage.isEncryptionAvailable()
      ? safeStorage.decryptString(Buffer.from(raw.tokenEnc, "base64"))
      : Buffer.from(raw.tokenEnc, "base64").toString("utf8");
    return { owner: raw.owner, repo: raw.repo, branch: raw.branch || "main", filePath: raw.filePath || "ledger.json", token };
  } catch { return null; }
}
function saveSyncConfig(cfg) {
  const tokenEnc = safeStorage.isEncryptionAvailable()
    ? safeStorage.encryptString(cfg.token).toString("base64")
    : Buffer.from(cfg.token, "utf8").toString("base64");
  writeJsonAtomic(userFile("sync-config.json"), { owner: cfg.owner, repo: cfg.repo, branch: cfg.branch || "main", filePath: cfg.filePath || "ledger.json", tokenEnc });
}

async function gh(cfg, method, urlPath, body) {
  const res = await fetch(`https://api.github.com${urlPath}`, {
    method,
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "RozKhata-Desktop",
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  return res;
}

async function pullRemote(cfg) {
  const res = await gh(cfg, "GET", `/repos/${cfg.owner}/${cfg.repo}/contents/${cfg.filePath}?ref=${cfg.branch}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`GitHub read failed (${res.status})`);
  const json = await res.json();
  const text = Buffer.from(json.content.replace(/\n/g, ""), "base64").toString("utf8");
  return { wrapper: JSON.parse(text), sha: json.sha };
}

async function pushRemote(cfg, wrapper, sha) {
  const body = {
    message: `RozKhata ledger update ${wrapper.updatedAt}`,
    content: Buffer.from(JSON.stringify(wrapper, null, 2), "utf8").toString("base64"),
    branch: cfg.branch,
    ...(sha ? { sha } : {}),
  };
  const res = await gh(cfg, "PUT", `/repos/${cfg.owner}/${cfg.repo}/contents/${cfg.filePath}`, body);
  if (!res.ok) throw new Error(`GitHub write failed (${res.status})`);
  const json = await res.json();
  return json.content.sha;
}

/* ---------------- merge ---------------- */
function mergeStates(local, remote, localNewer, deletedIds) {
  const dead = new Set(deletedIds);
  const out = { ...(localNewer ? remote : local), ...(localNewer ? local : remote) };
  out.settings = localNewer ? local.settings : remote.settings;
  for (const key of ARRAY_KEYS) {
    const byId = new Map();
    for (const item of remote[key] ?? []) if (item && item.id && !dead.has(item.id)) byId.set(item.id, item);
    for (const item of local[key] ?? []) {
      if (!item || !item.id || dead.has(item.id)) continue;
      // Same id on both sides: the side that saved last wins that item.
      if (!byId.has(item.id) || localNewer) byId.set(item.id, item);
    }
    out[key] = [...byId.values()];
  }
  out.activity = (out.activity ?? []).sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 100);
  return out;
}

function idsOf(state) {
  const ids = new Set();
  for (const key of ARRAY_KEYS) for (const item of state[key] ?? []) if (item && item.id) ids.add(item.id);
  return ids;
}

async function syncNow(reason) {
  const cfg = syncConfig();
  if (!cfg || syncing) return { ok: false, reason: cfg ? "busy" : "not-configured" };
  syncing = true;
  try {
    let store = localStore();
    if (!store) {
      store = { data: JSON.stringify(blankState()), updatedAt: new Date(0).toISOString(), deletedIds: [], lastSha: null, lastSyncedIds: [] };
    }
    const remote = await pullRemote(cfg);
    const localState = JSON.parse(store.data);
    if (!remote) {
      // First sync: seed the private repo from this computer.
      const wrapper = { app: "RozKhata", signature: SIGNATURE, updatedAt: store.updatedAt, deletedIds: store.deletedIds ?? [], data: localState };
      store.lastSha = await pushRemote(cfg, wrapper, null);
      store.lastSyncedIds = [...idsOf(localState)];
      saveLocal(store);
      return { ok: true, seeded: true };
    }
    const remoteState = remote.wrapper.data ?? blankState();
    const deletedIds = [...new Set([...(store.deletedIds ?? []), ...(remote.wrapper.deletedIds ?? [])])];
    const localNewer = String(store.updatedAt) >= String(remote.wrapper.updatedAt ?? "");
    const merged = mergeStates(localState, remoteState, localNewer, deletedIds);
    const mergedJson = JSON.stringify(merged);
    const changedLocally = mergedJson !== JSON.stringify(localState);
    const updatedAt = localNewer ? store.updatedAt : remote.wrapper.updatedAt;
    store = { data: mergedJson, updatedAt, deletedIds, lastSha: remote.sha, lastSyncedIds: [...idsOf(merged)] };
    saveLocal(store);
    if (mergedJson !== JSON.stringify(remoteState) || deletedIds.length !== (remote.wrapper.deletedIds ?? []).length) {
      const wrapper = { app: "RozKhata", signature: SIGNATURE, updatedAt, deletedIds, data: merged };
      store.lastSha = await pushRemote(cfg, wrapper, remote.sha);
      saveLocal(store);
    }
    if (changedLocally && win && !win.isDestroyed()) {
      win.webContents.send("ledger-updated");
    }
    return { ok: true, changedLocally, reason };
  } catch (err) {
    console.error("[RozKhata] sync failed:", err.message);
    return { ok: false, error: err.message };
  } finally {
    syncing = false;
  }
}

function schedulePush() {
  if (!syncConfig()) return;
  clearTimeout(pushTimer);
  pushTimer = setTimeout(() => { void syncNow("save"); }, 2000);
}

/* ---------------- IPC ---------------- */
ipcMain.handle("ledger:get", async () => {
  await syncNow("open");
  const store = localStore();
  if (store) return { data: store.data, updatedAt: store.updatedAt };
  const data = JSON.stringify(blankState());
  const updatedAt = new Date().toISOString();
  saveLocal({ data, updatedAt, deletedIds: [], lastSha: null, lastSyncedIds: [] });
  return { data, updatedAt };
});

ipcMain.handle("ledger:save", async (_event, data) => {
  const prev = localStore();
  const nextState = JSON.parse(data);
  // Anything that was synced before and is gone now is a deletion:
  // record its id as a tombstone so the other side drops it too.
  const nextIds = idsOf(nextState);
  const deleted = new Set(prev?.deletedIds ?? []);
  for (const id of prev?.lastSyncedIds ?? []) if (!nextIds.has(id)) deleted.add(id);
  for (const id of nextIds) deleted.delete(id);
  const updatedAt = new Date().toISOString();
  saveLocal({ data, updatedAt, deletedIds: [...deleted], lastSha: prev?.lastSha ?? null, lastSyncedIds: prev?.lastSyncedIds ?? [] });
  schedulePush();
  return { ok: true, updatedAt };
});

ipcMain.handle("sync:get-config", () => {
  const cfg = syncConfig();
  return cfg ? { owner: cfg.owner, repo: cfg.repo, branch: cfg.branch, filePath: cfg.filePath, hasToken: true } : null;
});

ipcMain.handle("sync:save-config", async (_event, cfg) => {
  saveSyncConfig(cfg);
  const result = await syncNow("setup");
  return result;
});

ipcMain.handle("sync:now", () => syncNow("manual"));

/* ---------------- window / menu / updates ---------------- */
function openSyncSetup() {
  const setup = new BrowserWindow({
    width: 560, height: 640, parent: win ?? undefined, modal: false,
    title: "RozKhata — Sync setup",
    webPreferences: { preload: path.join(__dirname, "preload.cjs"), contextIsolation: true, nodeIntegration: false },
  });
  setup.setMenuBarVisibility(false);
  void setup.loadFile(path.join(__dirname, "sync-setup.html"));
}

function createWindow() {
  win = new BrowserWindow({
    width: 1180, height: 820, minWidth: 380, minHeight: 560,
    title: "RozKhata",
    icon: path.join(__dirname, "..", "build", "icon.png"),
    backgroundColor: "#ecdfc4",
    webPreferences: { preload: path.join(__dirname, "preload.cjs"), contextIsolation: true, nodeIntegration: false },
  });
  void win.loadFile(path.join(__dirname, "..", "dist-renderer", "index.html"));
  win.webContents.setWindowOpenHandler(({ url }) => { void shell.openExternal(url); return { action: "deny" }; });

  const menu = Menu.buildFromTemplate([
    {
      label: "RozKhata",
      submenu: [
        { label: "Sync now", click: () => { void syncNow("menu").then((r) => dialog.showMessageBox(win, { message: r.ok ? "Sync complete. Your ledger is up to date." : `Sync did not run: ${r.error ?? r.reason ?? "unknown"}` })); } },
        { label: "Sync setup…", click: openSyncSetup },
        { label: "Check for updates", click: () => { void checkForUpdates(true); } },
        { type: "separator" },
        { role: "quit" },
      ],
    },
    { role: "editMenu" },
    { role: "viewMenu" },
    { role: "windowMenu" },
  ]);
  Menu.setApplicationMenu(menu);
}

async function checkForUpdates(manual) {
  if (!app.isPackaged) {
    if (manual) await dialog.showMessageBox(win, { message: "Updates run in the installed app. This is a development build." });
    return;
  }
  try {
    const { autoUpdater } = require("electron-updater");
    autoUpdater.autoDownload = true;
    autoUpdater.autoInstallOnAppQuit = true;
    autoUpdater.removeAllListeners();
    autoUpdater.on("update-downloaded", async (info) => {
      const { response } = await dialog.showMessageBox(win, {
        type: "info",
        message: `RozKhata ${info.version} is ready.`,
        detail: "Restart now to finish updating? Your ledger stays on this computer and in your private sync repo.",
        buttons: ["Restart now", "Later"],
        defaultId: 0,
      });
      if (response === 0) autoUpdater.quitAndInstall();
    });
    autoUpdater.on("error", (err) => { console.error("[RozKhata] update error:", err.message); });
    const result = await autoUpdater.checkForUpdates();
    if (manual && (!result || !result.updateInfo || result.updateInfo.version === app.getVersion())) {
      await dialog.showMessageBox(win, { message: `RozKhata ${app.getVersion()} is the latest version.` });
    }
  } catch (err) {
    console.error("[RozKhata] update check failed:", err.message);
    if (manual) await dialog.showMessageBox(win, { message: `Update check failed: ${err.message}` });
  }
}

app.whenReady().then(() => {
  createWindow();
  void syncNow("start");
  setInterval(() => { void syncNow("poll"); }, 60_000);
  void checkForUpdates(false);
  setInterval(() => { void checkForUpdates(false); }, 4 * 60 * 60 * 1000);
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
