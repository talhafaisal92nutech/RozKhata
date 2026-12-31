/* RozKhata desktop — © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001. */
// Ledger access for the desktop app. The main process owns the ledger
// file on this computer and the optional private-repo sync; the UI only
// ever sees getState/saveState, exactly like the web version.

interface LedgerBridge {
  getState: () => Promise<{ data: string; updatedAt: string }>;
  saveState: (data: string) => Promise<{ ok: true; updatedAt: string }>;
}

declare global {
  interface Window { rozkhata?: LedgerBridge }
}

const LOCAL_KEY = "rozkhata-ledger";

export const api = {
  async getState(_args: Record<string, never>): Promise<{ data: string; updatedAt: string }> {
    if (window.rozkhata) return window.rozkhata.getState();
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) return JSON.parse(raw) as { data: string; updatedAt: string };
    return { data: JSON.stringify({ version: 1, settings: { setupDone: false, accounts: ["Cash"] }, transactions: [], categories: [], subscriptions: [], messMeals: [], messMonths: [], laundry: [], bills: [], goals: [], loans: [], activity: [] }), updatedAt: new Date().toISOString() };
  },
  async saveState(args: { data: string }): Promise<{ ok: true; updatedAt: string }> {
    if (window.rozkhata) return window.rozkhata.saveState(args.data);
    const updatedAt = new Date().toISOString();
    localStorage.setItem(LOCAL_KEY, JSON.stringify({ data: args.data, updatedAt }));
    return { ok: true, updatedAt };
  },
};
