/* RozKhata — Roz ka hisaab, saaf nazar. © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001. */
import { defineAction, z } from "@hatch/space-sdk";
import { eq } from "drizzle-orm";
import * as schema from "./schema";

// The ledger state is one JSON document. Seeded once, on first read, as an
// EMPTY general ledger: no income, no accounts beyond Cash, no
// subscriptions, bills or mess figures. The first-run setup in the app
// fills in the user's own name, country, currency, income and accounts.
// After that the stored document is authoritative and is never rewritten
// from code.
const SEED = {
  version: 1,
  settings: {
    profileName: "",
    workspaceName: "My Ledger",
    country: "",
    setupDone: false,
    income: 0,
    dailyLimit: 0,
    currency: "PKR",
    bankKeep: 0,
    cashWithdraw: 0,
    filer: false,
    hblFeePct: 0,
    taxOnFeePct: 0,
    tax236yPct: 0,
    accounts: ["Cash"],
    guideSeen: false,
    laundryRate: 0,
    laundryEstimate: 0,
    messEnabled: false,
    laundryEnabled: false,
  },
  transactions: [] as unknown[],
  categories: [
    { id: "cat-food", name: "Food", limit: 0, color: "#12805c" },
    { id: "cat-transport", name: "Transport", limit: 0, color: "#0b5ed7" },
    { id: "cat-bills", name: "Bills", limit: 0, color: "#9a6700" },
    { id: "cat-shopping", name: "Shopping", limit: 0, color: "#5b6b82" },
    { id: "cat-subs", name: "Subscriptions", limit: 0, color: "#0e7490" },
    { id: "cat-other", name: "Other", limit: 0, color: "#5b6b82" },
  ],
  subscriptions: [] as unknown[],
  messMeals: [] as unknown[],
  laundry: [] as unknown[],
  messMonths: [] as unknown[],
  bills: [] as unknown[],
  goals: [] as unknown[],
  loans: [] as unknown[],
  activity: [] as unknown[],
};


// ---- server-side validation of the whole ledger document ----
// Every save is checked here, not just in the UI: shapes, enums, date
// formats, amount ranges and text lengths. A bad write is rejected with a
// readable message and the stored ledger is left untouched.
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_RE = /^\d{4}-\d{2}$/;
function fail(msg: string): never { throw new Error(`Invalid ledger data: ${msg}`); }
function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
function num(v: unknown, field: string, min = 0, max = 100_000_000): number {
  if (typeof v !== "number" || !Number.isFinite(v) || v < min || v > max) fail(`${field} must be a number between ${min} and ${max}`);
  return v;
}
function str(v: unknown, field: string, max = 200): string {
  if (typeof v !== "string" || v.length > max) fail(`${field} must be text up to ${max} characters`);
  return v;
}
function arr(v: unknown, field: string, max = 5000): unknown[] {
  if (!Array.isArray(v) || v.length > max) fail(`${field} must be a list of at most ${max} items`);
  return v;
}
function validateState(root: unknown): void {
  if (!isObj(root)) fail("root must be an object");
  const st = root["settings"];
  if (!isObj(st)) fail("settings missing");
  num(st["income"], "income"); num(st["dailyLimit"], "dailyLimit");
  num(st["bankKeep"], "bankKeep"); num(st["cashWithdraw"], "cashWithdraw");
  num(st["hblFeePct"], "hblFeePct", 0, 100); num(st["taxOnFeePct"], "taxOnFeePct", 0, 100);
  num(st["tax236yPct"], "tax236yPct", 0, 100);
  str(st["currency"], "currency", 4);
  if (st["country"] !== undefined) str(st["country"], "country", 60);
  if (st["profileName"] !== undefined) str(st["profileName"], "profile name", 80);
  if (st["workspaceName"] !== undefined) str(st["workspaceName"], "ledger name", 80);
  if (st["laundryRate"] !== undefined) num(st["laundryRate"], "laundry rate", 0, 100000);
  if (st["laundryEstimate"] !== undefined) num(st["laundryEstimate"], "laundry estimate");
  for (const a of arr(st["accounts"], "accounts", 120)) str(a, "account name", 60);
  if (st["theme"] !== undefined) {
    if (!isObj(st["theme"])) fail("theme must be an object");
    for (const key of ["header", "bg", "accent", "green", "red"]) {
      const v = (st["theme"] as Record<string, unknown>)[key];
      if (v !== undefined && !/^#[0-9a-fA-F]{6}$/.test(String(v))) fail(`theme ${key} must be a hex colour`);
    }
  }
  for (const key of ["accountCurrencies", "accountCountries"]) {
    const rec = st[key];
    if (rec === undefined) continue;
    if (!isObj(rec)) fail(`${key} must be an object`);
    for (const [k, v] of Object.entries(rec)) { str(k, "account name", 60); str(v, key, 40); }
  }
  for (const t of arr(root["transactions"], "transactions")) {
    if (!isObj(t)) fail("transaction must be an object");
    if (!["expense", "income", "transfer"].includes(String(t["type"]))) fail("transaction type");
    str(t["title"], "title", 120); num(t["amount"], "amount", 0.01);
    if (!DATE_RE.test(String(t["date"]))) fail("transaction date");
    str(t["category"], "category", 60); str(t["account"], "account", 40);
    str(t["note"] ?? "", "note", 500); str(t["tags"] ?? "", "tags", 200);
  }
  for (const c of arr(root["categories"], "categories", 100)) {
    if (!isObj(c)) fail("category must be an object");
    str(c["name"], "category name", 60); num(c["limit"], "category limit");
    if (c["icon"] !== undefined) str(c["icon"], "category icon", 40);
  }
  for (const sub of arr(root["subscriptions"], "subscriptions", 200)) {
    if (!isObj(sub)) fail("subscription must be an object");
    str(sub["name"], "subscription name", 80); num(sub["price"], "subscription price", 0.01);
    if (sub["brand"] !== undefined) str(sub["brand"], "subscription brand", 60);
    const day = sub["renewalDay"];
    if (day !== null && day !== undefined) num(day, "renewal day", 1, 31);
  }
  for (const meal of arr(root["messMeals"], "messMeals")) {
    if (!isObj(meal)) fail("meal must be an object");
    if (!DATE_RE.test(String(meal["date"]))) fail("meal date");
    num(meal["price"], "meal price", 0.01);
  }
  for (const mm of arr(root["messMonths"], "messMonths", 240)) {
    if (!isObj(mm)) fail("mess month must be an object");
    if (!MONTH_RE.test(String(mm["month"]))) fail("mess month format");
    num(mm["total"], "mess total"); num(mm["advance"], "mess advance");
    if (mm["advanceAccount"] !== undefined) str(mm["advanceAccount"], "mess advance account", 60);
  }
  if (root["laundry"] !== undefined) {
    for (const l of arr(root["laundry"], "laundry")) {
      if (!isObj(l)) fail("laundry entry must be an object");
      if (!DATE_RE.test(String(l["date"]))) fail("laundry date");
      const pieces = num(l["pieces"], "laundry pieces", 1, 500);
      if (!Number.isInteger(pieces)) fail("laundry pieces must be a whole number");
      num(l["rate"], "laundry rate per piece", 0.01, 100000);
      str(l["note"] ?? "", "laundry note", 200);
    }
  }
  for (const b of arr(root["bills"], "bills", 500)) {
    if (!isObj(b)) fail("bill must be an object");
    str(b["name"], "bill name", 120); num(b["amount"], "bill amount", 0.01);
    if (!DATE_RE.test(String(b["due"]))) fail("bill due date");
  }
  for (const g of arr(root["goals"], "goals", 200)) {
    if (!isObj(g)) fail("goal must be an object");
    str(g["name"], "goal name", 120); num(g["target"], "goal target", 0.01); num(g["saved"], "goal saved");
  }
  for (const l of arr(root["loans"], "loans", 500)) {
    if (!isObj(l)) fail("loan must be an object");
    str(l["person"], "loan person", 80); num(l["amount"], "loan amount", 0.01);
    if (!["lent", "borrowed"].includes(String(l["direction"]))) fail("loan direction");
    if (l["account"] !== undefined) str(l["account"], "loan account", 60);
    if (l["date"] !== undefined && l["date"] !== "" && !DATE_RE.test(String(l["date"]))) fail("loan date");
    if (l["due"] !== undefined && l["due"] !== "" && !DATE_RE.test(String(l["due"]))) fail("loan due date");
    str(l["note"] ?? "", "loan note", 300);
    if (l["repayments"] !== undefined) {
      for (const r of arr(l["repayments"], "repayments", 1000)) {
        if (!isObj(r)) fail("repayment must be an object");
        num(r["amount"], "repayment amount", 0.01);
        if (!DATE_RE.test(String(r["date"]))) fail("repayment date");
        str(r["account"] ?? "Cash", "repayment account", 60);
        str(r["note"] ?? "", "repayment note", 300);
      }
    }
  }
  if (root["activity"] !== undefined) arr(root["activity"], "activity", 200);
}

let saveTimestamps: number[] = [];

const stateResponse = z.object({
  data: z.string(),
  updatedAt: z.string().nullable(),
});

export const Actions = {
  getState: defineAction({
    description: "Read the saved expense ledger state, seeding an empty general ledger on first use.",
    request: z.object({}),
    response: stateResponse,
    handler: async (ctx): Promise<z.infer<typeof stateResponse>> => {
      const db = ctx.db<typeof schema>();
      const rows = await db.select().from(schema.appState).where(eq(schema.appState.id, 1));
      const row = rows[0];
      if (row) {
        return { data: row.data, updatedAt: row.updatedAt.toISOString() };
      }
      const data = JSON.stringify(SEED);
      await db.insert(schema.appState).values({ id: 1, data, updatedAt: new Date() });
      return { data, updatedAt: new Date().toISOString() };
    },
  }),

  saveState: defineAction({
    description: "Save the full expense ledger state after any change made in the app.",
    request: z.object({ data: z.string().min(2).max(2_000_000) }),
    response: z.object({ ok: z.literal(true), updatedAt: z.string() }),
    handler: async (ctx, args) => {
      // Lightweight write rate limit (single-owner ledger): protects the
      // store from a runaway client loop without affecting normal use.
      const nowMs = Date.now();
      saveTimestamps = saveTimestamps.filter((t) => nowMs - t < 60_000);
      if (saveTimestamps.length >= 240) throw new Error("Too many saves in a minute — wait a moment and retry.");
      saveTimestamps.push(nowMs);
      let parsed: unknown;
      try { parsed = JSON.parse(args.data); } catch { throw new Error("Ledger data is not valid JSON."); }
      validateState(parsed);
      // Idempotency: a retried save can never write the same entry twice —
      // duplicate ids in any list are collapsed, first copy wins.
      const root = parsed as Record<string, unknown>;
      for (const key of ["transactions", "messMeals", "laundry", "bills", "goals", "loans", "subscriptions", "categories"]) {
        const list = root[key];
        if (Array.isArray(list)) {
          const seen = new Set<string>();
          root[key] = list.filter((item) => {
            const id = isObj(item) ? String(item["id"] ?? "") : "";
            if (!id || seen.has(id)) return !id;
            seen.add(id);
            return true;
          });
        }
      }
      const cleanData = JSON.stringify(root);
      const db = ctx.db<typeof schema>();
      const now = new Date();
      await db
        .insert(schema.appState)
        .values({ id: 1, data: cleanData, updatedAt: now })
        .onConflictDoUpdate({
          target: schema.appState.id,
          set: { data: cleanData, updatedAt: now },
        });
      ctx.invalidateQueries();
      return { ok: true as const, updatedAt: now.toISOString() };
    },
  }),
};
