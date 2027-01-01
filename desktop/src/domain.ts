/* RozKhata — Roz ka hisaab, saaf nazar. © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001. */
// Domain layer: typed models and pure money logic, separated from UI
// components (App.tsx) and from data actions (server/src/actions.ts).
// Everything here is deterministic and unit-testable: no React, no I/O.

/* ---------------- types ---------------- */
export type TxType = "expense" | "income" | "transfer";
export interface Tx { id: string; type: TxType; title: string; amount: number; date: string; category: string; account: string; toAccount: string; note: string; tags: string; recurring: boolean; }
export interface Category { id: string; name: string; limit: number; color: string; icon?: string; }
export interface Sub { id: string; name: string; plan: string; price: number; account: string; renewalDay: number | null; local: boolean | null; active: boolean; brand?: string; }
export interface Meal { id: string; date: string; type: string; price: number; note: string; }
export interface LaundryEntry { id: string; date: string; pieces: number; rate: number; note: string; txId: string; }
export interface MessMonth { id: string; month: string; total: number; meals: number; advance: number; advanceAccount?: string; note: string; paid: boolean; }
export interface Bill { id: string; name: string; amount: number; due: string; account: string; recurring: boolean; paid: boolean; note: string; }
export interface Goal { id: string; name: string; target: number; saved: number; deadline: string; }
export interface Repayment { id: string; amount: number; date: string; account: string; note: string; }
export interface Loan { id: string; person: string; amount: number; direction: "lent" | "borrowed"; date: string; due: string; settled: boolean; note: string; account?: string; repayments?: Repayment[]; }
/* Loan maths: how much came back, how much is left. A loan is settled when
   the amount left reaches zero (or it was marked settled before repayments
   existed). Loans are never counted as normal expense/income. */
export const loanRepaid = (l: Loan) => (l.repayments ?? []).reduce((a, r) => a + r.amount, 0);
export const loanOutstanding = (l: Loan) => l.settled && !(l.repayments?.length) ? 0 : Math.max(0, l.amount - loanRepaid(l));
export const loanSettled = (l: Loan) => loanOutstanding(l) <= 0;
/* Taken/given and returned on the same day: settled automatically,
   nothing left, in both loan sections. */
export const loanSameDaySettled = (l: Loan) => loanSettled(l) && (l.repayments ?? []).some((r) => r.date === l.date);
export interface Settings {
  profileName: string; workspaceName: string; income: number; dailyLimit: number;
  currency: string; bankKeep: number; cashWithdraw: number; filer: boolean;
  hblFeePct: number; taxOnFeePct: number; tax236yPct: number;
  accounts: string[]; accountCurrencies?: Record<string, string>; accountCountries?: Record<string, string>; guideSeen: boolean;
  country?: string; setupDone?: boolean;
  theme?: ThemeChoice; laundryRate: number; laundryEstimate: number;
  messEnabled: boolean; laundryEnabled: boolean;
}
/* User colour choices. Defaults: blue khata header on deep cream,
   no purple. The user may pick anything, purple included. */
export interface ThemeChoice { header: string; bg: string; accent: string; green: string; red: string; }
export const DEFAULT_THEME: ThemeChoice = { header: "#0847b4", bg: "#ecdfc4", accent: "#0847b4", green: "#08663f", red: "#b01e12" };
export const THEME_PRESETS: { name: string; theme: ThemeChoice }[] = [
  { name: "Blue Khata", theme: { ...DEFAULT_THEME } },
  { name: "Green", theme: { header: "#08663f", bg: "#e6efe2", accent: "#08663f", green: "#08663f", red: "#b01e12" } },
  { name: "Maroon", theme: { header: "#7a1f2b", bg: "#f3e7dd", accent: "#7a1f2b", green: "#08663f", red: "#b01e12" } },
  { name: "Charcoal", theme: { header: "#23272e", bg: "#e9e7e1", accent: "#23272e", green: "#08663f", red: "#b01e12" } },
  { name: "Orange", theme: { header: "#c2510a", bg: "#f7ead9", accent: "#c2510a", green: "#08663f", red: "#b01e12" } },
  { name: "White", theme: { header: "#0847b4", bg: "#ffffff", accent: "#0847b4", green: "#08663f", red: "#b01e12" } },
  { name: "Dark", theme: { header: "#0b3d91", bg: "#171a1f", accent: "#2f7de1", green: "#3ecf8e", red: "#ff8a7d" } },
];
const hexRgb = (hex: string): [number, number, number] => {
  const h = hex.replace("#", "");
  const v = h.length === 3 ? h.split("").map((c) => c + c).join("") : h.padEnd(6, "0").slice(0, 6);
  return [parseInt(v.slice(0, 2), 16) || 0, parseInt(v.slice(2, 4), 16) || 0, parseInt(v.slice(4, 6), 16) || 0];
};
export const luminance = (hex: string) => {
  const [r, g, b] = hexRgb(hex).map((c) => { const x = c / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};
/* Readable text colour on a chosen background: whichever of near-black
   or white contrasts better. */
export const readableOn = (bg: string) => contrast(bg, "#ffffff") >= contrast(bg, "#0b1120") ? "#ffffff" : "#0b1120";
const mix = (hex: string, other: string, amt: number) => {
  const a = hexRgb(hex); const b = hexRgb(other);
  return `#${a.map((c, i) => Math.round(c + ((b[i] ?? c) - c) * amt).toString(16).padStart(2, "0")).join("")}`;
};
/* CSS variables for the chosen theme. Surface/text/border are derived
   from the background so cream, white, dark and custom backgrounds all
   stay readable. */
export function themeVars(theme: ThemeChoice | undefined): Record<string, string> {
  const t = { ...DEFAULT_THEME, ...(theme ?? {}) };
  const dark = luminance(t.bg) < 0.18;
  return {
    "--bg": t.bg,
    "--surface": dark ? mix(t.bg, "#ffffff", 0.08) : mix(t.bg, "#ffffff", 0.72),
    "--surface-alt": dark ? mix(t.bg, "#ffffff", 0.16) : mix(t.bg, "#8a6d2f", 0.16),
    "--text": dark ? "#f5f1e8" : "#0b1120",
    "--dim": dark ? "#cfd6e4" : "#27324a",
    "--border": dark ? mix(t.bg, "#ffffff", 0.34) : mix(t.bg, "#6d5a38", 0.42),
    "--accent": t.accent,
    "--on-accent": readableOn(t.accent),
    "--action": t.accent,
    "--on-action": readableOn(t.accent),
    "--header": t.header,
    "--on-header": readableOn(t.header),
    "--green": t.green,
    "--red": t.red,
    "--blue": t.accent,
  };
}
export interface State {
  version: number; settings: Settings; transactions: Tx[]; categories: Category[];
  subscriptions: Sub[]; messMeals: Meal[]; messMonths: MessMonth[]; laundry: LaundryEntry[]; bills: Bill[];
  goals: Goal[]; loans: Loan[]; activity: ActivityItem[];
}
export interface ActivityItem { id: string; at: string; text: string; }

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
export const todayISO = () => new Intl.DateTimeFormat("en-CA").format(new Date());
export const monthOf = (iso: string) => iso.slice(0, 7);
export const daysInMonth = (ym: string) => { const [y = 2026, m = 1] = ym.split("-").map(Number); return new Date(y, m, 0).getDate(); };
export const monthLabel = (ym: string) => new Date(`${ym}-15T00:00:00`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
export const shiftMonth = (ym: string, by: number) => {
  const [y = 2026, m = 1] = ym.split("-").map(Number);
  const d = new Date(y, m - 1 + by, 15);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};
export const fmtDate = (iso: string) => iso ? new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";

export function normalize(raw: unknown): State {
  const s = raw as Partial<State> & { settings?: Partial<Settings> };
  return {
    version: 1,
    settings: {
      profileName: "", workspaceName: "My Ledger", country: "", setupDone: false,
      income: 0, dailyLimit: 0, currency: "PKR", bankKeep: 0, cashWithdraw: 0,
      filer: false, hblFeePct: 0, taxOnFeePct: 0, tax236yPct: 0,
      accounts: ["Cash"], guideSeen: false, laundryRate: 0, laundryEstimate: 0,
      messEnabled: false, laundryEnabled: false,
      ...(s.settings ?? {}),
    },
    transactions: s.transactions ?? [],
    categories: s.categories ?? [],
    subscriptions: s.subscriptions ?? [], messMeals: s.messMeals ?? [],
    messMonths: s.messMonths ?? [], laundry: s.laundry ?? [], bills: s.bills ?? [],
    goals: s.goals ?? [], loans: s.loans ?? [], activity: s.activity ?? [],
  };
}

export function blankState(): State {
  return normalize({
    settings: { profileName: "", workspaceName: "My Ledger", country: "", setupDone: false, income: 0, dailyLimit: 0, currency: "PKR", bankKeep: 0, cashWithdraw: 0, filer: false, hblFeePct: 0, taxOnFeePct: 0, tax236yPct: 0, accounts: ["Cash"], guideSeen: false, laundryRate: 0, laundryEstimate: 0, messEnabled: false, laundryEnabled: false },
    categories: [
      { id: uid(), name: "Food", limit: 0, color: "#12805c" },
      { id: uid(), name: "Transport", limit: 0, color: "#0b5ed7" },
      { id: uid(), name: "Bills", limit: 0, color: "#9a6700" },
      { id: uid(), name: "Shopping", limit: 0, color: "#5b6b82" },
      { id: uid(), name: "Subscriptions", limit: 0, color: "#0e7490" },
      { id: uid(), name: "Other", limit: 0, color: "#5b6b82" },
    ],
  });
}

/* subscription tax estimate: bank foreign fee + tax on the fee + payment tax (rates set in Settings, zero until the user fills them) */
export function subEst(sub: Sub, st: Settings): { low: number; high: number } {
  const uplift = (st.hblFeePct * (1 + st.taxOnFeePct / 100) + st.tax236yPct) / 100;
  const international = sub.price * (1 + uplift);
  if (sub.local === true) return { low: sub.price, high: sub.price };
  if (sub.local === false) return { low: international, high: international };
  return { low: sub.price, high: international }; // unknown: local..international range
}

export type View = "dashboard" | "today" | "entries" | "laundry" | "budgets" | "subscriptions" | "mess" | "bills" | "calendar" | "reports" | "goals" | "tools" | "help" | "settings";
export interface Ctx {
  state: State; st: Settings; month: string; setMonth: (m: string) => void;
  update: (fn: (s: State) => State, message?: string) => void;
  money: (n: number) => string;
  askDelete: (text: string, action: () => void) => void;
  openEntry: (t: Tx) => void; go: (v: View) => void; goDay: (date: string) => void;
}
export function newTx(st: Settings): Tx {
  return { id: uid(), type: "expense", title: "", amount: 0, date: todayISO(), category: "Other", account: "", toAccount: st.accounts[1] ?? "Cash", note: "", tags: "", recurring: false };
}
/* Cash vs Online: the Cash account is physical cash; every bank,
   wallet and card account is Online. Derived from the account name,
   so existing entries get the right mode automatically. */
export const isCashAccount = (account: string) => account.trim().toLowerCase() === "cash";
export const payMode = (account: string): "Cash" | "Online" => isCashAccount(account) ? "Cash" : "Online";
/* An account's own currency. Amounts in a currency other than the main
   one stay in that currency and are never converted at an invented
   rate, so they are left out of the main-currency totals. */
export const accountCurrency = (st: Settings, account: string) => st.accountCurrencies?.[account] ?? st.currency;
export const inMainCurrency = (st: Settings, account: string) => accountCurrency(st, account) === st.currency;

/* shared month maths */
export function monthMath(ctx: Ctx) {
  const { state, st, month } = ctx;
  const txs = state.transactions.filter((t) => monthOf(t.date) === month);
  const mainTxs = txs.filter((t) => inMainCurrency(st, t.account));
  const incomeTx = mainTxs.filter((t) => t.type === "income").reduce((a, t) => a + t.amount, 0);
  const expenses = mainTxs.filter((t) => t.type === "expense");
  const subsActual = expenses.filter((t) => t.category === "Subscriptions").reduce((a, t) => a + t.amount, 0);
  const spentOther = expenses.filter((t) => t.category !== "Subscriptions").reduce((a, t) => a + t.amount, 0);
  const activeSubs = state.subscriptions.filter((s) => s.active && inMainCurrency(st, s.account));
  const subsBase = activeSubs.reduce((a, s) => a + s.price, 0);
  const subsLow = activeSubs.reduce((a, s) => a + subEst(s, st).low, 0);
  const subsHigh = activeSubs.reduce((a, s) => a + subEst(s, st).high, 0);
  const subsLine = Math.max(subsHigh, subsActual);
  const reserveUntil = (() => { const d = new Date(`${todayISO()}T00:00:00`); d.setDate(d.getDate() + 31); return d.toISOString().slice(0, 10); })();
  const billsDue = state.bills.filter((b) => !b.paid && (monthOf(b.due) === month || (month === monthOf(todayISO()) && b.due > `${month}-31` && b.due <= reserveUntil)));
  const billsUnpaid = billsDue.filter((b) => !b.name.toLowerCase().includes("mess") && inMainCurrency(st, b.account)).reduce((a, b) => a + b.amount, 0);
  // Mess: the advance is money already paid out, so it counts in the
  // balance. The unpaid remainder counts too, unless an unpaid mess bill
  // already reserves it (then the bill line counts it, once) or the month
  // is marked paid (then the payment entry counts it, once).
  const messRecord = state.messMonths.find((x) => x.month === month);
  const messLogged = state.messMeals.filter((x) => monthOf(x.date) === month).reduce((a, x) => a + x.price, 0);
  const messTotal = Math.max(messLogged, messRecord?.total ?? 0);
  const messAdvance = messRecord?.advance ?? 0;
  const messDue = Math.max(0, messTotal - messAdvance);
  // Mess only adds up during the month it is eaten: the unpaid total is
  // NOT taken out of that month's budget and does not show as taken out.
  // Only an advance already paid out counts. At the start of next month
  // total minus advance shows as payable (messPayable), and paying it
  // writes one payment entry in the payment month, so it is cut once.
  const messAdvanceOut = messAdvance;
  const messPayable = state.messMonths
    .filter((x) => x.month < month && !x.paid)
    .reduce((sum, x) => {
      const logged = state.messMeals.filter((m) => monthOf(m.date) === x.month).reduce((t, m) => t + m.price, 0);
      return sum + Math.max(0, Math.max(logged, x.total) - x.advance);
    }, 0);
  const messAdvanceCash = isCashAccount(messRecord?.advanceAccount ?? "Cash") ? messAdvance : 0;
  const messAdvanceOnline = messAdvance - messAdvanceCash;
  const laundryTotal = state.laundry.filter((l) => monthOf(l.date) === month)
    .reduce((a, l) => a + l.pieces * l.rate, 0);
  const income = st.income + incomeTx;
  const totalOut = spentOther + subsLine + billsUnpaid + messAdvanceOut;
  const remaining = income - totalOut;
  const dim = daysInMonth(month);
  const today = todayISO();
  const isCurrent = monthOf(today) === month;
  const dayOfMonth = isCurrent ? Number(today.slice(8, 10)) : month < monthOf(today) ? dim : 0;
  const daysLeft = Math.max(1, dim - dayOfMonth + (isCurrent ? 1 : 0));
  const safeRaw = month < monthOf(today) ? 0 : remaining / daysLeft;
  const safeToday = st.dailyLimit > 0 ? Math.min(safeRaw, st.dailyLimit) : safeRaw;
  const cashSpent = expenses.filter((t) => isCashAccount(t.account)).reduce((a, t) => a + t.amount, 0);
  const onlineSpent = expenses.filter((t) => !isCashAccount(t.account)).reduce((a, t) => a + t.amount, 0);
  const cashBills = billsDue.filter((b) => b.account === "Cash").reduce((a, b) => a + b.amount, 0);
  // Cash loans move cash in hand but is not spending/income.
  const cashLoanNet = state.loans.reduce((net, l) => {
    let n = net;
    if (monthOf(l.date) === month && isCashAccount(l.account ?? "Cash")) {
      n += l.direction === "lent" ? l.amount : -l.amount;
    }
    for (const r of l.repayments ?? []) {
      if (monthOf(r.date) === month && isCashAccount(r.account)) {
        n += l.direction === "lent" ? -r.amount : r.amount;
      }
    }
    return n;
  }, 0);
  // One spent-per-category calculation for Dashboard AND Budgets, so the
  // two screens can never disagree.
  const catSpent = (name: string): number => {
    if (name === "Subscriptions") return subsLine;
    if (name === "Mess") return expenses.filter((t) => t.category === "Mess").reduce((a, t) => a + t.amount, 0); // only mess paid, not mess eaten
    if (name === "Laundry") return laundryTotal;
    return expenses.filter((t) => t.category === name).reduce((a, t) => a + t.amount, 0);
  };
  return { txs, incomeTx, expenses, subsActual, spentOther, subsBase, subsLow, subsHigh, subsLine, billsDue, billsUnpaid, income, totalOut, remaining, dim, dayOfMonth, daysLeft, safeToday, cashSpent, onlineSpent, cashBills, cashLoanNet, isCurrent, messRecord, messTotal, messAdvance, messDue, messAdvanceOut, messPayable, messAdvanceCash, messAdvanceOnline, laundryTotal, catSpent };
}


/* Duplicate check: exact copies only — every field the same except the
   id. One copy is always kept, so real figures can never
   be deleted by this; only extra identical copies go. Entries the
   user deliberately added twice after the duplicate warning are
   exact copies too, so Settings shows what was found and asks before
   removing anything. */
export interface DuplicateReport {
  found: number;
  details: string[];
  cleaned: State;
}
const normText = (v: string | undefined) => (v ?? "").trim().toLowerCase();
function dedupeList<T>(items: T[], key: (item: T) => string, label: (item: T) => string, details: string[]): T[] {
  const seen = new Set<string>();
  const kept: T[] = [];
  for (const item of items) {
    const k = key(item);
    if (seen.has(k)) { details.push(label(item)); continue; }
    seen.add(k);
    kept.push(item);
  }
  return kept;
}
export function findDuplicates(state: State): DuplicateReport {
  const details: string[] = [];
  const transactions = dedupeList(state.transactions,
    (t) => [t.type, normText(t.title), t.amount, t.date, normText(t.category), normText(t.account), normText(t.toAccount), normText(t.note), normText(t.tags), t.recurring].join("|"),
    (t) => `Entry: ${t.title} · ${t.amount} · ${t.date} · ${t.account}`, details);
  const subscriptions = dedupeList(state.subscriptions,
    (s) => [normText(s.name), normText(s.plan), s.price, normText(s.account), s.renewalDay ?? "", String(s.local), s.active].join("|"),
    (s) => `Subscription: ${s.name} ${s.plan} · ${s.price} · ${s.account}`, details);
  const bills = dedupeList(state.bills,
    (b) => [normText(b.name), b.amount, b.due, normText(b.account), b.recurring, b.paid, normText(b.note)].join("|"),
    (b) => `Bill: ${b.name} · ${b.amount} · due ${b.due} · ${b.account}`, details);
  const loans = dedupeList(state.loans,
    (l) => [normText(l.person), l.amount, l.direction, l.date, l.due, l.settled, normText(l.note), normText(l.account),
      (l.repayments ?? []).map((r) => [r.amount, r.date, normText(r.account), normText(r.note)].join(":")).join(";")].join("|"),
    (l) => `Loan: ${l.person} · ${l.amount} · ${l.direction}`, details);
  const accounts = dedupeList(state.settings.accounts,
    (a) => normText(a),
    (a) => `Account: ${a}`, details);
  return {
    found: details.length,
    details,
    cleaned: {
      ...state,
      transactions, subscriptions, bills, loans,
      settings: { ...state.settings, accounts },
    },
  };
}
