/* RozKhata desktop — © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001. */
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("rozkhata", {
  getState: () => ipcRenderer.invoke("ledger:get"),
  saveState: (data) => ipcRenderer.invoke("ledger:save", data),
  getSyncConfig: () => ipcRenderer.invoke("sync:get-config"),
  saveSyncConfig: (cfg) => ipcRenderer.invoke("sync:save-config", cfg),
  syncNow: () => ipcRenderer.invoke("sync:now"),
});

ipcRenderer.on("ledger-updated", () => {
  window.dispatchEvent(new Event("rozkhata-ledger-updated"));
});
