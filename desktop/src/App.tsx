/* RozKhata — Roz ka hisaab, saaf nazar. © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001. */
import { Component, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BarChart3, BookOpen, CalendarDays, ChevronLeft, ChevronRight, CircleHelp,
  HandCoins, Home, Landmark, ListPlus, Pencil, PiggyBank, Plus, Receipt,
  Repeat, Scale, Search, Settings as SettingsIcon, Trash2, UtensilsCrossed,
  Wallet, X, Check, Download, Printer, Target, Split, RefreshCcw, Shirt, Sun, Copy, Coffee, Bus, ArrowDownLeft, ArrowUpRight,
  ArrowLeftRight, HeartPulse, ShoppingBag, Dumbbell, Fuel, Wifi, Play, Plane,
  Film, Scissors, Gift, Users, HandHeart, Shapes, GraduationCap, Briefcase,
  Gamepad2, PawPrint, Baby, Wrench, Zap, Droplets, Car, ShoppingCart, Smartphone, Music,
} from "lucide-react";
import { Bar as RBar, BarChart, CartesianGrid, Cell, LabelList, Legend, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ACCOUNT_GROUPS, BrandMark, CURRENCIES, matchBrand, matchBrandStrict } from "./brands";
import {
  accountCurrency, blankState, daysInMonth, findDuplicates, fmtDate, inMainCurrency, isCashAccount,
  contrast, DEFAULT_THEME, loanOutstanding, loanRepaid, loanSettled, monthLabel, monthMath, monthOf, newTx, payMode, readableOn, THEME_PRESETS, themeVars,
  normalize, shiftMonth, subEst, todayISO, uid,
  type Bill, type Category, type Ctx, type Goal, type Loan, type Meal,
  type LaundryEntry, type MessMonth, type Repayment, type Settings, type State, type Sub, type ThemeChoice, type Tx, type TxType, type View,
} from "./domain";
import { api } from "./api";
import { Logo, LOGO_SVG } from "./logo";

/* ---------------- small UI ---------------- */

/* One icon style everywhere: Lucide line icons (open source, MIT) in a plain
   bordered square. No emoji, no coloured blobs, no AI artwork. */
function IconBadge({ icon: Icon, large = false, tint, color }: { icon: typeof Receipt; large?: boolean; tint?: string; color?: string }) {
  return (
    <span aria-hidden="true" style={{ background: tint ?? "#dbe7fb", color: color ?? "var(--accent)", borderColor: color ?? "var(--border)" }}
      className={`flex shrink-0 items-center justify-center rounded-[10px] border-[1.5px] ${large ? "h-12 w-12" : "h-10 w-10"}`}>
      <Icon size={large ? 24 : 20} strokeWidth={2.2} />
    </span>
  );
}
/* Proper category icons like real finance apps: one Lucide line icon
   (open source, MIT) per category, dark icon on a tinted tile,
   consistent size and stroke. No emoji, no AI icons. A category or
   entry named after a real brand shows that brand's original logo
   instead (see BrandMark). */
const CATEGORY_ICONS: Record<string, { icon: typeof Receipt; label: string; tint: string; color: string }> = {
  food: { icon: UtensilsCrossed, label: "Food / Mess", tint: "#c9ecd6", color: "#08663f" },
  chai: { icon: Coffee, label: "Chai / Tea", tint: "#fbd9b8", color: "#9a4a08" },
  gym: { icon: Dumbbell, label: "Gym", tint: "#dbe7fb", color: "#0847b4" },
  laundry: { icon: Shirt, label: "Laundry", tint: "#c4e8e4", color: "#0b5f6e" },
  transport: { icon: Bus, label: "Transport", tint: "#cfe0fb", color: "#0847b4" },
  car: { icon: Car, label: "Car", tint: "#cfe0fb", color: "#0847b4" },
  fuel: { icon: Fuel, label: "Fuel", tint: "#fbd9b8", color: "#9a4a08" },
  shopping: { icon: ShoppingCart, label: "Shopping", tint: "#f6d7d2", color: "#b01e12" },
  bag: { icon: ShoppingBag, label: "Shopping bag", tint: "#f6d7d2", color: "#b01e12" },
  mobile: { icon: Smartphone, label: "Mobile", tint: "#dbe7fb", color: "#0847b4" },
  internet: { icon: Wifi, label: "Internet", tint: "#c4e8e4", color: "#0b5f6e" },
  subscriptions: { icon: Play, label: "Subscriptions", tint: "#fde9b8", color: "#9a6700" },
  repeat: { icon: Repeat, label: "Recurring", tint: "#fde9b8", color: "#9a6700" },
  education: { icon: GraduationCap, label: "Education", tint: "#dbe7fb", color: "#0847b4" },
  book: { icon: BookOpen, label: "Books", tint: "#dbe7fb", color: "#0847b4" },
  health: { icon: HeartPulse, label: "Health", tint: "#f6d7d2", color: "#b01e12" },
  rent: { icon: Home, label: "Rent / Home", tint: "#c9ecd6", color: "#08663f" },
  bills: { icon: Receipt, label: "Bills", tint: "#e8d7b4", color: "#7a4d00" },
  travel: { icon: Plane, label: "Travel", tint: "#cfe0fb", color: "#0847b4" },
  entertainment: { icon: Film, label: "Entertainment", tint: "#fde9b8", color: "#9a6700" },
  music: { icon: Music, label: "Music", tint: "#c9ecd6", color: "#08663f" },
  games: { icon: Gamepad2, label: "Games", tint: "#dbe7fb", color: "#0847b4" },
  personal: { icon: Scissors, label: "Personal care", tint: "#f6d7d2", color: "#b01e12" },
  gifts: { icon: Gift, label: "Gifts", tint: "#fde9b8", color: "#9a6700" },
  family: { icon: Users, label: "Family", tint: "#c9ecd6", color: "#08663f" },
  charity: { icon: HandHeart, label: "Charity", tint: "#c9ecd6", color: "#08663f" },
  savings: { icon: PiggyBank, label: "Savings", tint: "#c4e8e4", color: "#0b5f6e" },
  work: { icon: Briefcase, label: "Work", tint: "#e8d7b4", color: "#7a4d00" },
  pets: { icon: PawPrint, label: "Pets", tint: "#fbd9b8", color: "#9a4a08" },
  kids: { icon: Baby, label: "Kids", tint: "#fde9b8", color: "#9a6700" },
  repair: { icon: Wrench, label: "Repair", tint: "#e8d7b4", color: "#7a4d00" },
  electricity: { icon: Zap, label: "Electricity", tint: "#fde9b8", color: "#9a6700" },
  water: { icon: Droplets, label: "Water", tint: "#cfe0fb", color: "#0847b4" },
  daily: { icon: Sun, label: "Daily", tint: "#fde9b8", color: "#9a6700" },
  other: { icon: Shapes, label: "Other", tint: "#e8d7b4", color: "#5b4a26" },
};
function categoryIconKey(category: string, title = "", type = ""): string {
  const k = `${category} ${title}`.toLowerCase();
  if (/\b(gym|workout|fitness|dumbbell)\b/.test(k)) return "gym";
  if (/\b(chai|tea|coffee|cafe)\b/.test(k)) return "chai";
  if (/\b(mess|food|meal|lunch|dinner|breakfast|restaurant|dhaba|biryani|pizza|burger)\b/.test(k)) return "food";
  if (/\b(laundry|cloth|washing|dhobi)\b/.test(k)) return "laundry";
  if (/\b(fuel|petrol|diesel|cng)\b/.test(k)) return "fuel";
  if (/\b(car|taxi|cab)\b/.test(k)) return "car";
  if (/\b(transport|rickshaw|bus|metro|fare|travel pass)\b/.test(k)) return "transport";
  if (/\b(grocery|groceries|shopping|shop|market|bazaar)\b/.test(k)) return "shopping";
  if (/\b(mobile|phone|sim|recharge|load|package)\b/.test(k)) return "mobile";
  if (/\b(internet|wifi|broadband|ptcl)\b/.test(k)) return "internet";
  if (/\b(subscription|subscriptions|streaming)\b/.test(k)) return "subscriptions";
  if (/\b(education|tuition|course|university|college|school|fees)\b/.test(k)) return "education";
  if (/\b(book|books|stationery)\b/.test(k)) return "book";
  if (/\b(health|medical|doctor|medicine|pharmacy|hospital)\b/.test(k)) return "health";
  if (/\b(rent|hostel|room|home|house)\b/.test(k)) return "rent";
  if (/\b(electricity|bijli|wapda)\b/.test(k)) return "electricity";
  if (/\b(water|pani)\b/.test(k)) return "water";
  if (/\b(bill|bills|utility|utilities)\b/.test(k)) return "bills";
  if (/\b(travel|flight|ticket|trip|tour)\b/.test(k)) return "travel";
  if (/\b(movie|cinema|entertainment|film)\b/.test(k)) return "entertainment";
  if (/\b(music|song)\b/.test(k)) return "music";
  if (/\b(game|games|gaming)\b/.test(k)) return "games";
  if (/\b(salon|haircut|barber|personal care|grooming)\b/.test(k)) return "personal";
  if (/\b(gift|gifts|present)\b/.test(k)) return "gifts";
  if (/\b(family|ghar|parents)\b/.test(k)) return "family";
  if (/\b(charity|zakat|sadqa|donation|donate)\b/.test(k)) return "charity";
  if (/\b(saving|savings|save|buffer)\b/.test(k)) return "savings";
  if (/\b(work|office|job)\b/.test(k)) return "work";
  if (/\b(pet|pets|cat|dog)\b/.test(k)) return "pets";
  if (/\b(kid|kids|baby|child)\b/.test(k)) return "kids";
  if (/\b(repair|mechanic|fix)\b/.test(k)) return "repair";
  if (type === "income" || /\b(income|salary)\b/.test(k)) return "savings";
  if (/\bdaily\b/.test(k)) return "daily";
  return "other";
}
function categoryIcon(category: string, title = "", type = ""): typeof Receipt {
  if (type === "transfer") return ArrowLeftRight;
  if (type === "income") return ArrowDownLeft;
  return CATEGORY_ICONS[categoryIconKey(category, title, type)]?.icon ?? Shapes;
}
/* The mark for a category/entry: original brand logo when the name is
   clearly a brand, otherwise the proper Lucide category icon in its
   tinted tile. `storedIcon` is the icon the user picked for a custom
   category. */
function CategoryMark({ category, title = "", type = "", storedIcon, tileColor, large = false }: {
  category: string; title?: string; type?: string; storedIcon?: string; tileColor?: string; large?: boolean;
}) {
  const brand = matchBrandStrict(title) ?? matchBrandStrict(category);
  if (brand) return <BrandMark name={title || category} brand={brand} size={large ? 48 : 40} />;
  if (type === "transfer" || type === "income") {
    return <IconBadge icon={categoryIcon(category, title, type)} large={large}
      tint={type === "income" ? "#c9ecd6" : "#dbe7fb"} color={type === "income" ? "#08663f" : "#0847b4"} />;
  }
  const def = CATEGORY_ICONS[storedIcon ?? ""] ?? CATEGORY_ICONS[categoryIconKey(category, title, type)] ?? CATEGORY_ICONS["other"];
  if (!def) return <IconBadge icon={Shapes} large={large} />;
  // User-picked category tile colour wins; icon colour auto-adjusts
  // so it stays readable on whatever colour was chosen.
  if (tileColor) return <IconBadge icon={def.icon} large={large} tint={tileColor} color={readableOn(tileColor)} />;
  return <IconBadge icon={def.icon} large={large} tint={def.tint} color={def.color} />;
}
const btn = "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold min-h-9";
const btnPrimary = `${btn} bg-[var(--action)] text-[var(--on-action)] disabled:opacity-50`;
const btnGhost = `${btn} border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]`;
const btnDanger = `${btn} border border-[var(--red)] text-[var(--red)] bg-[var(--surface)]`;

function Section({ title, sub, action, children }: { title: string; sub?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="mt-6">
      <div className="flex flex-wrap items-end justify-between gap-2 px-1">
        <div>
          <h2 className="font-display text-xl font-bold">{title}</h2>
          {sub && <p className="text-sm text-[var(--dim)]">{sub}</p>}
        </div>
        {action}
      </div>
      <div className="mt-3">{children}</div>
    </section>
  );
}
function Empty({ text }: { text: string }) {
  return <div className="ledger px-6 py-8 text-center text-sm text-[var(--dim)]">{text}</div>;
}
function Bar({ pct, color, label }: { pct: number; color?: string; label?: string }) {
  const w = Math.max(0, Math.min(100, pct));
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--surface-alt)]" role="progressbar" aria-label={label}
      aria-valuenow={Math.round(w)} aria-valuemin={0} aria-valuemax={100} aria-valuetext={`${Math.round(pct)}% used`}>
      <div className="bar-anim h-full rounded-full" style={{ width: `${w}%`, background: color ?? "var(--accent)" }} />
    </div>
  );
}

/* ---------------- real charts (Recharts, open source) ----------------
   Every bar is drawn from the logged entries themselves. A day or month
   with nothing logged stays at zero; nothing is smoothed or invented.
   Basic colours only: blue, green, red, amber. Dark labels on cream. */
const CHART = { blue: "#0847b4", green: "#08663f", red: "#b01e12", amber: "#9a6700", grid: "#d9c9a3", tick: "#16213a" };
const tickStyle = { fill: CHART.tick, fontSize: 12, fontWeight: 700 } as const;
const tooltipBox = { background: "#fffdf6", border: "1.5px solid #a98f5f", borderRadius: 10, padding: "8px 10px", color: "#0b1120", fontSize: 13, fontWeight: 600 } as const;

type DayDatum = { d: string; label: string; total: number };
function DailyTip({ active, payload, money, limit }: {
  active?: boolean; payload?: { payload?: DayDatum }[]; money: (n: number) => string; limit: number;
}) {
  const day = payload?.[0]?.payload;
  if (!active || !day) return null;
  return (
    <div style={tooltipBox}>
      <p>{fmtDate(day.d)}</p>
      <p>Spent: {money(day.total)}</p>
      {limit > 0 && <p>{day.total > limit ? `${money(day.total - limit)} over the ${money(limit)} daily limit` : `${money(limit - day.total)} under the ${money(limit)} daily limit`}</p>}
    </div>
  );
}

/* Last 7 days: one bar per day, PKR axis, dashed daily-limit line,
   red bar when a day goes over the limit. Tap a bar (or a day chip
   below, for keyboard) to review that day. */
function DailyBars({ days, dailyLimit, currency, money, selected, onPick }: {
  days: { d: string; total: number }[]; dailyLimit: number; currency: string;
  money: (n: number) => string; selected?: string; onPick: (d: string) => void;
}) {
  const data: DayDatum[] = days.map((w) => ({
    d: w.d, total: Math.round(w.total),
    label: `${new Date(`${w.d}T00:00:00`).toLocaleDateString("en-GB", { weekday: "short" })} ${Number(w.d.slice(8, 10))}`,
  }));
  const top = Math.max(dailyLimit, ...data.map((x) => x.total), 1);
  const allZero = data.every((x) => x.total === 0);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-bold text-[var(--dim)]">
        <span>{currency} spent per day</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="inline-block h-3 w-3 rounded-sm" style={{ background: CHART.blue }} />Spent</span>
        <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="inline-block h-3 w-3 rounded-sm" style={{ background: CHART.red }} />Over limit</span>
        {dailyLimit > 0 && <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className="inline-block h-0 w-5 border-t-2 border-dashed" style={{ borderColor: CHART.amber }} />Daily limit {money(dailyLimit)}</span>}
      </div>
      <div style={{ width: "100%", height: 230 }} className="mt-2">
        <ResponsiveContainer>
          <BarChart data={data} margin={{ top: 22, right: 6, left: 0, bottom: 0 }}
            onClick={(_, i) => { const day = typeof i === "number" ? data[i] : undefined; if (day) onPick(day.d); }}>
            <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" tick={tickStyle} axisLine={{ stroke: "#a98f5f" }} tickLine={false} interval={0} />
            <YAxis domain={[0, Math.ceil(top * 1.18)]} tick={{ ...tickStyle, fontSize: 11 }} axisLine={false} tickLine={false} width={46}
              tickFormatter={(v: number) => v.toLocaleString()} />
            <Tooltip content={<DailyTip money={money} limit={dailyLimit} />} cursor={{ fill: "rgba(8,71,180,0.08)" }} />
            {dailyLimit > 0 && <ReferenceLine y={dailyLimit} stroke={CHART.amber} strokeWidth={2} strokeDasharray="6 4" />}
            <RBar dataKey="total" name="Spent" radius={[4, 4, 0, 0]} maxBarSize={38} animationDuration={400}>
              {data.map((x) => (
                <Cell key={x.d} fill={dailyLimit > 0 && x.total > dailyLimit ? CHART.red : CHART.blue}
                  stroke={x.d === selected ? "#0b1120" : "none"} strokeWidth={x.d === selected ? 2 : 0} />
              ))}
              <LabelList dataKey="total" position="top" formatter={(v: number) => v.toLocaleString()}
                style={{ fill: CHART.tick, fontSize: 11, fontWeight: 800 }} />
            </RBar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      {allZero && <p className="mt-1 text-sm font-semibold text-[var(--dim)]">Nothing logged in these 7 days yet, so every bar is honestly at zero. Add an entry and its day fills in.</p>}
      <div className="mt-2 grid grid-cols-7 gap-1.5">
        {data.map((x) => (
          <button key={x.d} type="button" onClick={() => onPick(x.d)}
            aria-label={`Review ${fmtDate(x.d)}, spent ${money(x.total)}`} aria-pressed={x.d === selected}
            className={`rounded-lg border px-1 py-1.5 text-center text-[11px] font-bold ${x.d === selected ? "border-[var(--accent)] bg-[var(--surface-alt)]" : "border-[var(--border)] bg-[var(--surface)]"}`}>
            {x.label}
          </button>
        ))}
      </div>
    </div>
  );
}
/* Searchable account picker: the user's own accounts first, then
   Pakistani, Indian and international banks/wallets grouped by
   country. Picking a new one adds it to the user's accounts with its
   home currency as the starting label. */
function AccountPicker({ ctx, id, label, value, onChange, onlineOnly = false }: {
  ctx: Ctx; id: string; label: string; value: string;
  onChange: (account: string) => void; onlineOnly?: boolean;
}) {
  const { st } = ctx;
  const [q, setQ] = useState("");
  const needle = q.trim().toLowerCase();
  const own = st.accounts.filter((a) => (!onlineOnly || !isCashAccount(a)) && (!needle || a.toLowerCase().includes(needle)));
  const groups = ACCOUNT_GROUPS.map((g) => ({
    label: g.label,
    options: g.options.filter((o) =>
      !st.accounts.includes(o.name) && (!onlineOnly || !isCashAccount(o.name)) &&
      (!needle || o.name.toLowerCase().includes(needle) || o.country.toLowerCase().includes(needle))),
  })).filter((g) => g.options.length > 0);
  const pick = (name: string) => {
    if (!st.accounts.includes(name)) {
      const found = ACCOUNT_GROUPS.flatMap((g) => g.options).find((o) => o.name === name);
      ctx.update((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          accounts: [...prev.settings.accounts, name],
          accountCurrencies: { ...(prev.settings.accountCurrencies ?? {}), ...(found ? { [name]: found.currency } : {}) },
          accountCountries: { ...(prev.settings.accountCountries ?? {}), ...(found ? { [name]: found.country } : {}) },
        },
      }), `${name} account added`);
    }
    onChange(name);
  };
  return (
    <div>
      <label htmlFor={id} className="flex items-center gap-2">
        <BrandMark name={value} size={22} /> {label}
        <span className="font-semibold text-[var(--dim)]">· {payMode(value)} · {accountCurrency(st, value)}</span>
      </label>
      <input aria-label={`Search accounts for ${label}`} value={q} onChange={(e) => setQ(e.target.value)}
        placeholder="Search bank or wallet, e.g. Meezan, JazzCash, HDFC" className="mb-1.5" />
      <select id={id} value={value} onChange={(e) => pick(e.target.value)}>
        {!st.accounts.includes(value) && <option value={value}>{value}</option>}
        {own.length > 0 && (
          <optgroup label="Your accounts">
            {own.map((a) => <option key={a} value={a}>{a} ({accountCurrency(st, a)})</option>)}
          </optgroup>
        )}
        {groups.map((g) => (
          <optgroup key={g.label} label={g.label}>
            {g.options.map((o) => <option key={o.name} value={o.name}>{o.name} ({o.currency})</option>)}
          </optgroup>
        ))}
        {own.length === 0 && groups.length === 0 && <option value={value}>No account matches “{q}” — add your own in Settings</option>}
      </select>
    </div>
  );
}

/* Cash / Online choice. Cash is physical cash; Online is any bank,
   wallet or card account, picked right below the toggle. */
function ModeToggle({ account, onCash, onOnline }: {
  account: string; onCash: () => void; onOnline: () => void;
}) {
  const mode = account.trim() ? payMode(account) : null;
  const cls = (active: boolean) =>
    `flex-1 rounded-lg border-2 px-3 py-3.5 text-base font-extrabold ${active ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]" : "border-[var(--border)] bg-[var(--surface)]"}`;
  return (
    <div className="flex gap-2" role="group" aria-label="Payment mode">
      <button type="button" aria-pressed={mode === "Cash"} className={cls(mode === "Cash")} onClick={onCash}>
        <Wallet size={18} className="mr-1.5 inline" />Cash
      </button>
      <button type="button" aria-pressed={mode === "Online"} className={cls(mode === "Online")} onClick={onOnline}>
        <Landmark size={18} className="mr-1.5 inline" />Online (bank / wallet)
      </button>
    </div>
  );
}

function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-[var(--surface)] p-5 pb-safe sm:rounded-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold">{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose} className="rounded-full p-2 text-[var(--dim)]"><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

const NAV: { id: View; label: string; icon: typeof Home }[] = [
  { id: "dashboard", label: "Dashboard", icon: Home },
  { id: "today", label: "Today's Spending", icon: Sun },
  { id: "entries", label: "Entries", icon: Receipt },
  { id: "budgets", label: "Budgets", icon: Wallet },
  { id: "subscriptions", label: "Subscriptions", icon: Repeat },
  { id: "mess", label: "Mess", icon: UtensilsCrossed },
  { id: "laundry", label: "Laundry", icon: Shirt },
  { id: "bills", label: "Bills & Plan", icon: CalendarDays },
  { id: "calendar", label: "Calendar", icon: BookOpen },
  { id: "reports", label: "Reports", icon: BarChart3 },
  { id: "goals", label: "Goals & Loans", icon: PiggyBank },
  { id: "tools", label: "Split Calculator", icon: Split },
  { id: "help", label: "Guide", icon: CircleHelp },
  { id: "settings", label: "Settings", icon: SettingsIcon },
];

function AppInner() {
  const queryClient = useQueryClient();
  const query = useQuery({ queryKey: ["state"], queryFn: () => api.getState({}) });
  useEffect(() => {
    const onSync = () => { void queryClient.invalidateQueries({ queryKey: ["state"] }); };
    window.addEventListener("rozkhata-ledger-updated", onSync);
    return () => window.removeEventListener("rozkhata-ledger-updated", onSync);
  }, [queryClient]);
  const [view, setView] = useState<View>("dashboard");
  const [reviewDate, setReviewDate] = useState(todayISO());
  const [month, setMonth] = useState(() => monthOf(todayISO()));
  const [toast, setToast] = useState("");
  const [entryDraft, setEntryDraft] = useState<Tx | null>(null);
  const [confirm, setConfirm] = useState<{ text: string; action: () => void } | null>(null);
  const [moreOpen, setMoreOpen] = useState(false);
  const [undoSnapshot, setUndoSnapshot] = useState<State | null>(null);
  const [pendingSave, setPendingSave] = useState<string | null>(null);
  const [lastSaved, setLastSaved] = useState<string>("");

  const save = useMutation({
    mutationFn: (data: string) => api.saveState({ data }),
    onSuccess: () => { setPendingSave(null); setLastSaved(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })); },
    onError: (error, data) => {
      console.error("[RozKhata RK-MT-2026-001] save failed", error);
      setPendingSave(data);
      setToast("Could not save. Tap Retry below.");
    },
  });

  const state: State | null = useMemo(() => {
    if (!query.data) return null;
    try { return normalize(JSON.parse(query.data.data) as unknown); } catch { return null; }
  }, [query.data]);

  const update = (fn: (s: State) => State, message?: string) => {
    if (!state) return;
    let next = fn(state);
    if (message) {
      next = { ...next, activity: [{ id: uid(), at: new Date().toISOString(), text: message }, ...next.activity].slice(0, 100) };
    }
    queryClient.setQueryData(["state"], { data: JSON.stringify(next), updatedAt: new Date().toISOString() });
    save.mutate(JSON.stringify(next));
    if (message) { setToast(message); window.setTimeout(() => setToast(""), 2600); }
  };
  const askDelete = (text: string, action: () => void) => setConfirm({
    text,
    action: () => {
      if (state) setUndoSnapshot(state);
      action();
      window.setTimeout(() => setUndoSnapshot(null), 8000);
    },
  });

  if (query.isPending) return (
    <div className="mx-auto max-w-3xl px-4 pt-10" aria-busy="true" aria-label="Opening your ledger">
      <div className="flex items-center gap-3"><Logo /><div><p className="font-display text-2xl font-bold leading-none">RozKhata</p><p className="mt-1 text-xs font-semibold text-[var(--dim)]">Roz ka hisaab, saaf nazar</p></div></div>
      {[180, 120, 220].map((h) => (
        <div key={h} className="ledger mt-4 animate-pulse" style={{ height: h }} />
      ))}
      <p className="mt-4 text-center text-sm text-[var(--dim)]">Opening your ledger…</p>
    </div>
  );
  if (query.error || !state) return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[var(--bg)] px-6 text-center">
      <p>Your ledger could not be opened.</p>
      <button type="button" className={btnPrimary} onClick={() => void query.refetch()}>Try again</button>
    </div>
  );

  const st = state.settings;
  const money = (n: number) => `${st.currency} ${Math.round(n).toLocaleString()}`;
  const ctx: Ctx = { state, st, month, setMonth, update, money, askDelete, openEntry: (t) => setEntryDraft(t), go: setView, goDay: (date) => { setReviewDate(date); setView("today"); } };
  const navItems = NAV.filter((n) => (n.id !== "mess" || st.messEnabled) && (n.id !== "laundry" || st.laundryEnabled));

  if (!st.setupDone) return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]" style={themeVars(st.theme) as React.CSSProperties}>
      
      <Setup ctx={ctx} />
      {toast && <div role="status" className="fixed bottom-8 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--on-accent)] shadow-md">{toast}</div>}
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]" style={themeVars(st.theme) as React.CSSProperties}>
      
      <div className="mx-auto flex max-w-6xl">
        {/* desktop left navigation */}
        <aside className="no-print sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-[var(--border)] px-4 py-6 md:flex">
          <div className="flex items-center gap-3 px-1">
            <Logo />
            <div>
              <p className="font-display text-2xl font-bold leading-none">RozKhata</p>
              <p className="mt-1 text-xs font-semibold text-[var(--dim)]">Roz ka hisaab, saaf nazar</p>
              <p className="text-xs text-[var(--dim)]">{st.workspaceName}</p>
            </div>
          </div>
          <nav className="mt-8 flex flex-col gap-1" aria-label="Main">
            {navItems.map((n) => (
              <button key={n.id} type="button" onClick={() => setView(n.id)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold ${view === n.id ? "bg-[var(--accent)] text-[var(--on-accent)]" : "text-[var(--dim)] hover:bg-[var(--surface-alt)]"}`}>
                <n.icon size={20} /> {n.label}
              </button>
            ))}
          </nav>
          <button type="button" className={`${btnPrimary} mt-6 justify-center`} onClick={() => setEntryDraft(newTx(st))}>
            <Plus size={18} /> Add entry
          </button>
          <div className="mt-auto px-1 text-xs text-[var(--dim)]">
            <p className="flex items-center gap-1.5 font-semibold">
              <span className="h-2 w-2 rounded-full" style={{ background: pendingSave ? "var(--red)" : save.isPending ? "var(--amber)" : "var(--green)" }} />
              {pendingSave ? "Save failed" : save.isPending ? "Saving…" : lastSaved ? `Saved ${lastSaved}` : "All changes saved"}
              {pendingSave && <button type="button" className="underline" onClick={() => save.mutate(pendingSave)}>Retry</button>}
            </p>
            <p className="mt-2">Entries are typed in by hand. No bank sync.<br />© 2026 Muhammad Talha. All rights reserved.<br />RK-MT-2026-001</p>
          </div>
        </aside>

        <main className="min-w-0 flex-1 px-4 pb-28 pt-4 md:px-8 md:pb-10 md:pt-6">
          {/* mobile header */}
          <header className="no-print -mx-4 -mt-4 mb-3 flex items-center justify-between bg-[var(--header)] px-4 pb-3 pt-4 text-white md:hidden">
            <div className="flex items-center gap-2.5">
              <Logo size={34} />
              <div>
                <p className="font-display text-xl font-bold leading-none">RozKhata</p>
                <p className="text-[11px] leading-tight font-semibold text-white/95">Roz ka hisaab, saaf nazar</p>
              </div>
            </div>
            <MonthSwitcher ctx={ctx} light />
          </header>
          <div className="no-print mb-2 hidden items-center justify-between md:flex">
            <p className="text-sm text-[var(--dim)]">{st.profileName ? `Hello, ${st.profileName.split(" ")[0] ?? ""}` : "Your money, clearly written down."}</p>
            <MonthSwitcher ctx={ctx} />
          </div>

          {!st.guideSeen && view === "dashboard" && (
            <div className="ledger mt-3 px-6 py-4">
              <div className="flex items-center gap-3"><Logo size={44} /><p className="font-display text-lg font-bold">Welcome to RozKhata</p></div>
              <p className="mt-1 text-sm text-[var(--dim)]">Your ledger is ready. Tap <strong>Add</strong> to record any expense, set budgets for the month, and open the Guide any time you are unsure.</p>
              <div className="mt-3 flex gap-2">
                <button type="button" className={btnPrimary} onClick={() => setView("help")}>Open the guide</button>
                <button type="button" className={btnGhost} onClick={() => update((s) => ({ ...s, settings: { ...s.settings, guideSeen: true } }))}>Got it</button>
              </div>
            </div>
          )}

          {view === "dashboard" && <Dashboard ctx={ctx} />}
          {view === "today" && <TodayView key={reviewDate} ctx={ctx} initialDate={reviewDate} />}
          {view === "entries" && <Entries ctx={ctx} />}
          {view === "budgets" && <Budgets ctx={ctx} />}
          {view === "subscriptions" && <Subscriptions ctx={ctx} />}
          {view === "mess" && <Mess ctx={ctx} />}
          {view === "laundry" && <Laundry ctx={ctx} />}
          {view === "bills" && <Bills ctx={ctx} />}
          {view === "calendar" && <CalendarView ctx={ctx} />}
          {view === "reports" && <Reports ctx={ctx} />}
          {view === "goals" && <GoalsLoans ctx={ctx} />}
          {view === "tools" && <SplitCalc ctx={ctx} />}
          {view === "help" && <Help ctx={ctx} />}
          {view === "settings" && <SettingsView ctx={ctx} />}

          <footer className="mt-10 border-t border-[var(--border)] pt-4 text-center text-xs text-[var(--dim)]">
            RozKhata · Roz ka hisaab, saaf nazar · Entries are typed in by hand, no bank sync · © 2026 Muhammad Talha. All rights reserved. · RK-MT-2026-001
          </footer>
        </main>
      </div>

      {/* mobile bottom navigation */}
      <nav className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--surface)] pb-safe md:hidden" aria-label="Main">
        <div className="grid grid-cols-5">
          {([
            { id: "dashboard" as View, label: "Home", icon: Home },
            { id: "today" as View, label: "Today", icon: Sun },
          ]).map((n) => (
            <button key={n.id} type="button" onClick={() => setView(n.id)} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${view === n.id ? "text-[var(--accent)]" : "text-[var(--dim)]"}`}>
              <n.icon size={22} />{n.label}
            </button>
          ))}
          <div className="flex items-start justify-center">
            <button type="button" aria-label="Add entry" onClick={() => setEntryDraft(newTx(st))}
              className="-mt-6 flex h-16 w-16 items-center justify-center rounded-full bg-[var(--action)] text-[var(--on-action)] shadow-[0_6px_18px_rgba(8,71,180,0.45)] ring-4 ring-[var(--bg)]">
              <Plus size={30} strokeWidth={2.6} />
            </button>
          </div>
          {st.laundryEnabled ? (
            <button type="button" onClick={() => setView("laundry")} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${view === "laundry" ? "text-[var(--accent)]" : "text-[var(--dim)]"}`}>
              <Shirt size={22} />Laundry
            </button>
          ) : (
            <button type="button" onClick={() => setView("entries")} className={`flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${view === "entries" ? "text-[var(--accent)]" : "text-[var(--dim)]"}`}>
              <Receipt size={22} />Entries
            </button>
          )}
          <button type="button" onClick={() => setMoreOpen(true)} className="flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold text-[var(--dim)]">
            <ListPlus size={22} />More
          </button>
        </div>
      </nav>

      {moreOpen && (
        <Modal title="All sections" onClose={() => setMoreOpen(false)}>
          <div className="grid grid-cols-2 gap-2">
            {navItems.map((n) => (
              <button key={n.id} type="button" onClick={() => { setView(n.id); setMoreOpen(false); }}
                className={`flex items-center gap-2.5 rounded-lg border px-3 py-3 text-left text-sm font-semibold ${view === n.id ? "border-[var(--accent)] bg-[var(--surface-alt)]" : "border-[var(--border)]"}`}>
                <n.icon size={20} />{n.label}
              </button>
            ))}
          </div>
        </Modal>
      )}

      {entryDraft && <EntryForm ctx={ctx} initial={entryDraft} onClose={() => setEntryDraft(null)} />}
      {confirm && (
        <Modal title="Are you sure?" onClose={() => setConfirm(null)}>
          <p className="text-sm">{confirm.text}</p>
          <div className="mt-5 flex gap-2">
            <button type="button" className={btnDanger} onClick={() => { confirm.action(); setConfirm(null); }}>Yes, delete</button>
            <button type="button" className={btnGhost} onClick={() => setConfirm(null)}>Cancel</button>
          </div>
        </Modal>
      )}
      {toast && (
        <div role="status" className="fixed bottom-24 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--on-accent)] shadow-md md:bottom-8">
          <Check size={16} />{toast}
          {undoSnapshot && (
            <button type="button" className="ml-1 rounded-full bg-white/20 px-3 py-1 font-bold" onClick={() => {
              const snap = undoSnapshot;
              setUndoSnapshot(null);
              queryClient.setQueryData(["state"], { data: JSON.stringify(snap), updatedAt: new Date().toISOString() });
              save.mutate(JSON.stringify(snap));
              setToast("Undone");
              window.setTimeout(() => setToast(""), 2000);
            }}>Undo</button>
          )}
        </div>
      )}
    </div>
  );
}

function MonthSwitcher({ ctx, light = false }: { ctx: Ctx; light?: boolean }) {
  const btnCls = `rounded-full p-2 ${light ? "text-white" : "text-[var(--dim)]"}`;
  return (
    <div className="flex items-center gap-1">
      <button type="button" aria-label="Previous month" className={btnCls} onClick={() => ctx.setMonth(shiftMonth(ctx.month, -1))}><ChevronLeft size={18} /></button>
      <span className="min-w-28 text-center text-sm font-bold">{monthLabel(ctx.month)}</span>
      <button type="button" aria-label="Next month" className={btnCls} onClick={() => ctx.setMonth(shiftMonth(ctx.month, 1))}><ChevronRight size={18} /></button>
    </div>
  );
}

/* First-run setup: the user's own name, country, currency, income,
   daily limit and accounts. Nothing is pre-filled with anyone's figures;
   mess and laundry stay off unless the user turns them on. */
function Setup({ ctx }: { ctx: Ctx }) {
  const [name, setName] = useState("");
  const [country, setCountry] = useState("Pakistan");
  const [currency, setCurrency] = useState("PKR");
  const [customCurrency, setCustomCurrency] = useState("");
  const [income, setIncome] = useState("");
  const [dailyLimit, setDailyLimit] = useState("");
  const [onlineAccount, setOnlineAccount] = useState("");
  const [ownBank, setOwnBank] = useState("");
  const [mess, setMess] = useState(false);
  const [laundry, setLaundry] = useState(false);
  const [error, setError] = useState("");
  const countryCurrency: Record<string, string> = {
    Pakistan: "PKR", India: "INR", "United Arab Emirates": "AED", "Saudi Arabia": "SAR",
    "United Kingdom": "GBP", "United States": "USD", Other: "USD",
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError("Write your name so the ledger is yours."); return; }
    const cur = (currency === "OTHER" ? customCurrency.trim().toUpperCase().slice(0, 4) : currency) || "PKR";
    const bank = ownBank.trim() || onlineAccount;
    const found = ACCOUNT_GROUPS.flatMap((g) => g.options).find((o) => o.name === bank);
    ctx.update((s) => ({
      ...s,
      settings: {
        ...s.settings,
        profileName: name.trim(),
        workspaceName: `${name.trim().split(" ")[0] ?? "My"}'s Ledger`,
        country, currency: cur, setupDone: true, guideSeen: false,
        income: Number(income) || 0,
        dailyLimit: Number(dailyLimit) || 0,
        accounts: bank ? ["Cash", bank] : ["Cash"],
        accountCurrencies: bank ? { [bank]: found?.currency ?? cur } : {},
        accountCountries: bank ? { [bank]: found?.country ?? country } : {},
        messEnabled: mess, laundryEnabled: laundry,
      },
    }), "Ledger ready");
  };
  return (
    <main className="mx-auto max-w-2xl px-4 pb-16 pt-8">
      <div className="flex items-center gap-3">
        <Logo size={52} />
        <div>
          <p className="font-display text-3xl font-bold leading-none">RozKhata</p>
          <p className="mt-1 text-sm font-semibold text-[var(--dim)]">Roz ka hisaab, saaf nazar</p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-6 text-[var(--dim)]">
        Your own daily ledger. Write a few things once and the app keeps the hisaab:
        cash and online accounts, budgets, subscriptions, bills and udhaar.
        Everything can be changed later in Settings.
      </p>
      <form onSubmit={submit} className="ledger mt-5 grid gap-4 px-6 py-6 sm:grid-cols-2">
        <div><label htmlFor="setup-name">Your name</label>
          <input id="setup-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" /></div>
        <div><label htmlFor="setup-country">Country</label>
          <select id="setup-country" value={country} onChange={(e) => { setCountry(e.target.value); setCurrency(countryCurrency[e.target.value] ?? "USD"); }}>
            {Object.keys(countryCurrency).map((c) => <option key={c} value={c}>{c}</option>)}
          </select></div>
        <div><label htmlFor="setup-currency">Currency</label>
          <select id="setup-currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
            {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
            <option value="OTHER">Other…</option>
          </select></div>
        {currency === "OTHER" && (
          <div><label htmlFor="setup-currency-custom">Currency code</label>
            <input id="setup-currency-custom" value={customCurrency} onChange={(e) => setCustomCurrency(e.target.value.toUpperCase().slice(0, 4))} placeholder="e.g. BDT" /></div>
        )}
        <div><label htmlFor="setup-income">Monthly income ({currency === "OTHER" ? customCurrency || "currency" : currency})</label>
          <input id="setup-income" type="number" min="0" step="any" value={income} onChange={(e) => setIncome(e.target.value)} placeholder="e.g. 50000" /></div>
        <div><label htmlFor="setup-daily">Normal daily spending limit</label>
          <input id="setup-daily" type="number" min="0" step="any" value={dailyLimit} onChange={(e) => setDailyLimit(e.target.value)} placeholder="e.g. 500" /></div>
        <div className="sm:col-span-2">
          <label htmlFor="setup-bank">Online account (bank or wallet, optional)</label>
          <p className="mb-1.5 text-xs font-semibold text-[var(--dim)]">Cash is always there. Pick your bank or wallet for Online payments — Pakistan, India and international lists are inside. You can add more later.</p>
          <select id="setup-bank" value={onlineAccount} onChange={(e) => setOnlineAccount(e.target.value)}>
            <option value="">Cash only for now</option>
            {ACCOUNT_GROUPS.filter((g) => g.label !== "Cash & cards").map((g) => (
              <optgroup key={g.label} label={g.label}>
                {g.options.map((o) => <option key={o.name} value={o.name}>{o.name} ({o.currency})</option>)}
              </optgroup>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2"><label htmlFor="setup-own-bank">Or your own bank / wallet name</label>
          <input id="setup-own-bank" value={ownBank} onChange={(e) => setOwnBank(e.target.value)} placeholder="Not in the list? Write it here" /></div>
        <div className="sm:col-span-2">
          <p className="text-sm font-bold">Optional trackers</p>
          <label className="mt-2 flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" style={{ width: 18 }} className="h-[18px]" checked={mess} onChange={(e) => setMess(e.target.checked)} />
            Mess tracker (hostel meals settled monthly)
          </label>
          <label className="mt-2 flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" style={{ width: 18 }} className="h-[18px]" checked={laundry} onChange={(e) => setLaundry(e.target.checked)} />
            Laundry log (charged per piece)
          </label>
        </div>
        {error && <p role="alert" className="text-sm font-bold text-[var(--red)] sm:col-span-2">{error}</p>}
        <button type="submit" className={`${btnPrimary} justify-center py-3 sm:col-span-2`}>Start my ledger</button>
      </form>
      <footer className="mt-8 text-center text-xs text-[var(--dim)]">
        RozKhata · Roz ka hisaab, saaf nazar · © 2026 Muhammad Talha. All rights reserved. · RK-MT-2026-001
      </footer>
    </main>
  );
}

function Dashboard({ ctx }: { ctx: Ctx }) {
  const { state, st, money } = ctx;
  const m = monthMath(ctx);
  const pacePct = m.income > 0 ? (m.totalOut / m.income) * 100 : 0;
  const timePct = m.dim > 0 ? (m.dayOfMonth / m.dim) * 100 : 0;
  const bankBufferLow = st.bankKeep - m.subsHigh;
  const bankBufferHigh = st.bankKeep - m.subsLow;
  const cashLeft = st.cashWithdraw - m.cashSpent - m.cashBills - m.cashLoanNet - m.messAdvanceCash;
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  // Online breakdown: every bank/wallet/card account sits under Online.
  const onlineAccounts = [...new Set([
    ...st.accounts.filter((a) => !isCashAccount(a)),
    ...state.transactions.map((t) => t.account).filter((a) => !isCashAccount(a)),
    ...state.subscriptions.map((x) => x.account).filter((a) => !isCashAccount(a)),
  ])];
  const onlineRows = onlineAccounts.map((account) => {
    const txs = state.transactions.filter((t) => monthOf(t.date) === ctx.month && inMainCurrency(st, t.account));
    const spent = txs.filter((t) => t.type === "expense" && t.account === account).reduce((a, t) => a + t.amount, 0);
    const earned = txs.filter((t) => t.type === "income" && t.account === account).reduce((a, t) => a + t.amount, 0);
    const subs = state.subscriptions.filter((x) => x.active && x.account === account && inMainCurrency(st, x.account))
      .reduce((a, x) => a + subEst(x, st).high, 0);
    return { account, spent, earned, subs };
  }).sort((a, b) => (b.spent + b.subs) - (a.spent + a.subs));
  const onlineNet = onlineRows.reduce((a, r) => a + r.earned - r.spent, 0);
  const onlineKept = st.bankKeep;
  const onlineBalance = onlineKept + onlineNet - m.messAdvanceOnline;

  const today = todayISO();
  const spentOn = (pred: (d: string) => boolean) => state.transactions
    .filter((t) => t.type === "expense" && pred(t.date)).reduce((a, t) => a + t.amount, 0);
  const todaySpent = spentOn((d) => d === today);
  const monday = (() => {
    const d = new Date(`${today}T00:00:00`);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  })();
  const weekSpent = spentOn((d) => d >= monday && d <= today);
  const monthSpent = spentOn((d) => monthOf(d) === ctx.month);
  const yearSpent = spentOn((d) => d.slice(0, 4) === today.slice(0, 4));
  const summary = [
    { label: "Today", value: todaySpent, go: "today" as View },
    { label: "This week", value: weekSpent, go: "today" as View },
    { label: monthLabel(ctx.month).split(" ")[0] ?? "This month", value: monthSpent, go: "entries" as View },
    { label: "This year", value: yearSpent, go: "reports" as View },
  ];

  const lastAmount = (title: string) => [...state.transactions]
    .filter((t) => t.type === "expense" && t.title.toLowerCase() === title.toLowerCase())
    .sort((a, b) => b.date.localeCompare(a.date))[0]?.amount;
  const monthLaundry = state.laundry.filter((l) => monthOf(l.date) === ctx.month);
  const laundryTotal = monthLaundry.reduce((a, l) => a + l.pieces * l.rate, 0);
  const laundryPieces = monthLaundry.reduce((a, l) => a + l.pieces, 0);
  const messRecord = state.messMonths.find((x) => x.month === ctx.month);
  const messLogged = state.messMeals.filter((x) => monthOf(x.date) === ctx.month).reduce((a, x) => a + x.price, 0);
  const messTotal = Math.max(messLogged, messRecord?.total ?? 0);
  const messDue = Math.max(0, messTotal - (messRecord?.advance ?? 0));
  const tiles: { label: string; sub: string; icon: typeof Coffee; tint: string; color: string; onTap: () => void }[] = [
    { label: "Daily", tint: "#fbe3ae", color: "#8a5a00", sub: `${money(st.dailyLimit)} limit`, icon: Sun,
      onTap: () => ctx.openEntry({ ...newTx(st), title: "Daily spending", amount: st.dailyLimit, category: "Other" }) },
    { label: "Chai", tint: "#fbd9b8", color: "#9a4a08", sub: lastAmount("Chai") ? `last ${money(lastAmount("Chai") ?? 0)}` : "tap to add", icon: Coffee,
      onTap: () => ctx.openEntry({ ...newTx(st), title: "Chai", category: "Food" }) },
    { label: "Transport", tint: "#cfe0fb", color: "#0847b4", sub: lastAmount("Transport") ? `last ${money(lastAmount("Transport") ?? 0)}` : "tap to add", icon: Bus,
      onTap: () => ctx.openEntry({ ...newTx(st), title: "Transport", category: "Transport" }) },
    ...(st.messEnabled ? [{ label: "Mess", tint: "#c9ecd6", color: "#08663f", sub: messTotal > 0 ? `${money(messTotal)} · ${money(messDue)} to pay` : "log a meal", icon: UtensilsCrossed,
      onTap: () => ctx.go("mess" as View) }] : []),
    ...(st.laundryEnabled ? [{ label: "Laundry", tint: "#c4e8e4", color: "#0b5f6e", sub: laundryPieces > 0 ? `${laundryPieces} pcs · ${money(laundryTotal)}` : `${money(st.laundryRate)} per piece`, icon: Shirt,
      onTap: () => ctx.go("laundry" as View) }] : []),
    { label: "Add new", tint: "#0847b4", color: "#ffffff", sub: "any expense", icon: Plus,
      onTap: () => ctx.openEntry(newTx(st)) },
  ];

  const last7 = Array.from({ length: 7 }, (_, i) => shiftDay(today, i - 6)).map((d) => ({
    d, total: spentOn((x) => x === d),
  }));

  const catSpent = m.catSpent;

  return (
    <div>
      {/* blue balance panel */}
      <div className="glass-hero px-5 py-5 sm:px-6">
        <p className="text-sm font-semibold text-white">Balance left · {monthLabel(ctx.month)}</p>
        <p className="money font-display mt-1 text-5xl font-extrabold tracking-tight">{money(m.remaining)}</p>
        <p className="mt-1.5 text-sm text-white">
          {m.remaining >= 0
            ? `Safe to spend ${money(Math.max(0, m.safeToday))} today. ${m.daysLeft} day${m.daysLeft === 1 ? "" : "s"} left in the month, daily limit ${money(st.dailyLimit)}.`
            : `You are ${money(-m.remaining)} over this month's plan. Slow down daily spending to recover.`}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="glass-chip px-4 py-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-white"><ArrowDownLeft size={14} /> Money in</p>
            <p className="money mt-1 text-xl font-bold">{money(m.income)}</p>
            <p className="text-xs text-white/95">monthly income{m.incomeTx > 0 ? ` + ${money(m.incomeTx)} extra` : ""}</p>
          </div>
          <div className="glass-chip px-4 py-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-white"><ArrowUpRight size={14} /> Money out</p>
            <p className="money mt-1 text-xl font-bold">{money(m.totalOut)}</p>
            <p className="text-xs text-white/95">spending, subscriptions and bills</p>
          </div>
        </div>
        <div className="mt-4">
          <div className="flex justify-between text-xs font-semibold text-white">
            <span>Budget used {Math.round(pacePct)}%</span><span>Month passed {Math.round(timePct)}%</span>
          </div>
          <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-white/25" role="progressbar" aria-valuenow={Math.round(Math.min(100, pacePct))} aria-valuemin={0} aria-valuemax={100} aria-label="Budget used">
            <div className="bar-anim h-full rounded-full" style={{ width: `${Math.min(100, pacePct)}%`, background: pacePct > timePct + 15 ? "#ff8a7d" : "#ffffff" }} />
          </div>
          <p className="mt-1.5 text-xs text-white/95">{pacePct > timePct + 15 ? "You are spending faster than the month is passing." : "Spending looks fine for this point in the month."}</p>
        </div>
      </div>

      {/* today / week / month / year boxes */}
      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {summary.map((b, i) => (
          <button key={b.label} type="button" onClick={() => ctx.go(b.go)} style={{ background: ["#fbe3ae", "#cfe0fb", "#c9ecd6", "#fbd0c8"][i % 4] }} className="ledger px-4 py-3.5 text-left">
            <p className="text-xs font-bold uppercase tracking-wide text-[var(--dim)]">{b.label}</p>
            <p className={`money mt-1 text-xl font-bold ${b.value > 0 ? "text-[var(--red)]" : ""}`}>{money(b.value)}</p>
            <p className="text-xs text-[var(--dim)]">spending logged</p>
          </button>
        ))}
      </div>

      {(() => {
        const in7 = new Date(`${today}T00:00:00`); in7.setDate(in7.getDate() + 7);
        const in7iso = in7.toISOString().slice(0, 10);
        const dueBills = state.bills.filter((b) => !b.paid && b.due <= in7iso);
        const dayNow = Number(today.slice(8, 10));
        const renewing = state.subscriptions.filter((x) => x.active && x.renewalDay !== null &&
          ((x.renewalDay - dayNow + 31) % 31) <= 7);
        if (dueBills.length === 0 && renewing.length === 0) return null;
        return (
          <div className="ledger mt-3 px-5 py-3.5" role="alert">
            <p className="text-sm font-bold text-[var(--amber)]">Coming due in the next 7 days</p>
            <ul className="mt-1 text-sm text-[var(--dim)]">
              {dueBills.map((b) => <li key={b.id}>{b.name}: <span className="money font-semibold text-[var(--red)]">{money(b.amount)}</span> by {fmtDate(b.due)}</li>)}
              {renewing.map((x) => <li key={x.id} className="flex items-center gap-2 py-0.5"><BrandMark name={x.name} brand={x.brand} size={22} /><span>{x.name} renews on day {x.renewalDay}. Keep {money(subEst(x, st).high)} in {x.account}</span></li>)}
            </ul>
          </div>
        );
      })()}

      {/* one-tap log */}
      <Section title="One-tap log" sub="Tap, write the amount, done.">
        <div className="grid grid-cols-3 gap-3">
          {tiles.map((t) => (
            <button key={t.label} type="button" onClick={t.onTap} style={{ background: t.label === "Add new" ? "#fffdf6" : t.tint }} className="ledger flex flex-col items-center px-2 py-4 text-center">
              <IconBadge icon={t.icon} large tint={t.tint} color={t.color} />
              <span className="mt-2 text-sm font-bold">{t.label}</span>
              <span className="money mt-0.5 text-xs text-[var(--dim)]">{t.sub}</span>
            </button>
          ))}
        </div>
      </Section>

      {/* last 7 days chart */}
      <Section title="Last 7 days" sub={`Daily spending against your ${money(st.dailyLimit)} limit. Tap a bar or a day to review it.`}>
        <div className="ledger px-4 py-4 sm:px-6">
          <DailyBars days={last7} dailyLimit={st.dailyLimit} currency={st.currency} money={money}
            selected={today} onPick={(d) => ctx.goDay(d)} />
        </div>
      </Section>

      {/* categories */}
      <Section title="Categories" sub={`How each part of the ${money(st.income)} is doing in ${monthLabel(ctx.month)}.`}
        action={<button type="button" className={btnGhost} onClick={() => ctx.go("budgets")}>Budgets</button>}>
        {state.categories.length === 0
          ? <Empty text="No categories yet. Add one in Budgets, for example Food or Transport." />
          : (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
              {state.categories.map((c) => {
                const spent = catSpent(c.name);
                const pct = c.limit > 0 ? (spent / c.limit) * 100 : 0;
                const over = c.limit > 0 && spent > c.limit;
                return (
                  <button key={c.id} type="button" onClick={() => ctx.go("budgets")} className="ledger px-4 py-3.5 text-left"
                    aria-label={`${c.name}: ${money(spent)} of ${money(c.limit)}`}>
                    <span className="flex items-center gap-2">
                      <CategoryMark category={c.name} storedIcon={c.icon} tileColor={c.color} />
                      <span className="text-sm font-bold leading-snug">{c.name}</span>
                    </span>
                    <span className={`money mt-2 block text-lg font-bold ${over ? "text-[var(--red)]" : ""}`}>{money(spent)}</span>
                    <span className="money block text-xs text-[var(--dim)]">of {money(c.limit)}{c.name === "Subscriptions" ? " · est. with tax" : c.name === "Mess" ? " · eaten so far" : c.name === "Laundry" ? " · per piece" : ""}</span>
                    <span className="mt-2 block"><Bar pct={pct} color={over ? "var(--red)" : c.color} /></span>
                  </button>
                );
              })}
            </div>
          )}
      </Section>

      {/* month ledger lines */}
      <Section title="This month's hisaab">
        <div className="ledger px-5 sm:px-6">
          {[
            { label: "Monthly income", value: st.income, sign: "", cls: "text-[var(--green)]" },
            ...(m.incomeTx > 0 ? [{ label: "Extra income logged", value: m.incomeTx, sign: "+", cls: "text-[var(--green)]" }] : []),
            { label: "Subscriptions", value: m.subsLine, sign: "−", cls: "text-[var(--red)]" },
            { label: "Bills to pay", value: m.billsUnpaid, sign: "−", cls: "text-[var(--red)]" },
            ...(m.messAdvanceOut > 0 ? [{ label: "Mess advance paid / due reserved", value: m.messAdvanceOut, sign: "−", cls: "text-[var(--red)]" }] : []),
            { label: "Other spending logged", value: m.spentOther, sign: "−", cls: "text-[var(--red)]" },
          ].map((r) => (
            <div key={r.label} className="ledger-row flex items-center justify-between gap-3 py-3">
              <span className="text-sm">{r.label}</span>
              <span className={`money text-sm font-bold ${r.cls}`}>{r.sign}{money(r.value)}</span>
            </div>
          ))}
          <div className="flex items-center justify-between py-3.5">
            <span className="font-display text-base font-bold">Balance left</span>
            <span className={`money text-lg font-bold ${m.remaining < 0 ? "text-[var(--red)]" : "text-[var(--green)]"}`}>{money(m.remaining)}</span>
          </div>
        </div>
      </Section>

      {/* cash vs bank */}
      <Section title="Cash kharcha vs Online kharcha" sub={`What left your pocket in ${monthLabel(ctx.month)}, by payment mode.`}>
        <div className="grid grid-cols-2 gap-3">
          <div className="ledger px-5 py-4">
            <p className="flex items-center gap-2 text-sm font-bold"><Wallet size={16} className="text-[var(--green)]" /> Cash kharcha</p>
            <p className="money mt-2 text-2xl font-bold">{money(m.cashSpent)}</p>
            <p className="mt-1 text-xs text-[var(--dim)]">Physical cash entries this month</p>
          </div>
          <div className="ledger px-5 py-4">
            <p className="flex items-center gap-2 text-sm font-bold"><Landmark size={16} className="text-[var(--accent)]" /> Online kharcha</p>
            <p className="money mt-2 text-2xl font-bold">{money(m.onlineSpent)}</p>
            <p className="mt-1 text-xs text-[var(--dim)]">Bank, wallet and card entries this month</p>
          </div>
        </div>
        {(m.cashSpent + m.onlineSpent) > 0 && (
          <div className="ledger mt-3 px-5 py-3">
            <div className="flex h-3 overflow-hidden rounded-full" role="img" aria-label={`Cash ${Math.round((m.cashSpent / (m.cashSpent + m.onlineSpent)) * 100)} percent, Online ${Math.round((m.onlineSpent / (m.cashSpent + m.onlineSpent)) * 100)} percent`}>
              <div style={{ width: `${(m.cashSpent / (m.cashSpent + m.onlineSpent)) * 100}%`, background: "var(--green)" }} />
              <div style={{ width: `${(m.onlineSpent / (m.cashSpent + m.onlineSpent)) * 100}%`, background: "var(--accent)" }} />
            </div>
            <p className="mt-1.5 text-xs font-bold text-[var(--dim)]">Cash {Math.round((m.cashSpent / (m.cashSpent + m.onlineSpent)) * 100)}% · Online {Math.round((m.onlineSpent / (m.cashSpent + m.onlineSpent)) * 100)}%</p>
          </div>
        )}
      </Section>

      <Section title="Cash / Online balance" sub="Two clear choices everywhere: Cash in hand, or Online — every bank, wallet and card under it.">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="ledger px-5 py-4 sm:px-6">
            <p className="flex items-center gap-2 text-sm font-extrabold"><Wallet size={17} className="text-[var(--green)]" /> Cash balance</p>
            <p className="money mt-2 text-3xl font-extrabold">{money(cashLeft)}</p>
            <p className="mt-1 text-sm text-[var(--dim)]">{st.cashWithdraw > 0 ? <>Cash in hand. Withdrawn {money(st.cashWithdraw)} · cash spending logged {money(m.cashSpent)} · cash bills due {money(m.cashBills)}{m.messAdvanceCash > 0 ? ` · mess advance ${money(m.messAdvanceCash)}` : ""}{m.cashLoanNet !== 0 ? ` · cash udhaar net ${money(m.cashLoanNet)} out` : ""}.</> : <>Cash spending logged {money(m.cashSpent)} this month. Set a monthly cash amount in Settings to track cash in hand.</>}</p>
          </div>
          <div className="ledger px-5 py-4 sm:px-6">
            <p className="flex items-center gap-2 text-sm font-extrabold"><Landmark size={17} className="text-[var(--accent)]" /> Online balance</p>
            <p className="money mt-2 text-3xl font-extrabold">{money(onlineBalance)}</p>
            <p className="mt-1 text-sm text-[var(--dim)]">All online accounts together{onlineKept > 0 ? `: ${money(onlineKept)} kept in the bank` : ""}{onlineNet !== 0 ? ` plus ${money(onlineNet)} net logged online this month` : ""}.{m.subsHigh > 0 ? <> Estimated subscription charge {money(m.subsLow)}–{money(m.subsHigh)}{onlineKept > 0 ? <>, leaving a buffer of {money(bankBufferLow)}–{money(bankBufferHigh)}</> : null}.</> : null}</p>
            {onlineKept > 0 && bankBufferLow < 200 && <p className="mt-2 rounded-lg bg-[var(--surface-alt)] px-3 py-2 text-sm font-semibold text-[var(--amber)]">Very little spare money here. If you spend from this card, a subscription payment could fail.</p>}
          </div>
        </div>
        <div className="ledger mt-3 px-5 py-3 sm:px-6">
          <p className="text-sm font-extrabold">Online breakdown by account · {monthLabel(ctx.month)}</p>
          {onlineRows.length === 0
            ? <p className="mt-1 text-sm text-[var(--dim)]">No online account yet. Add a bank or wallet in Settings, or pick Online when adding an entry.</p>
            : onlineRows.map((r) => (
              <div key={r.account} className="ledger-row flex items-center gap-2.5 py-2.5">
                <BrandMark name={r.account} size={32} />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold">{r.account}
                    <span className="ml-1.5 rounded-full bg-[#dbe7fb] px-1.5 py-px text-[10px] font-extrabold text-[#0847b4]">Online</span>
                  </p>
                  <p className="text-xs text-[var(--dim)]">
                    Spent {money(r.spent)}{r.earned > 0 ? ` · income ${money(r.earned)}` : ""}{r.subs > 0 ? ` · subscriptions est. ${money(r.subs)}` : ""}
                  </p>
                </div>
                <p className="money text-sm font-bold">{money(r.earned - r.spent)}</p>
              </div>
            ))}
        </div>
      </Section>

      <Section title="Recent entries" action={<button type="button" className={btnGhost} onClick={() => ctx.go("entries")}>See all</button>}>
        {recent.length === 0
          ? <Empty text="Nothing here yet. Tap Add new above and write down your first expense, like chai or a rickshaw ride." />
          : <TxList ctx={ctx} txs={recent} />}
      </Section>
    </div>
  );
}

function TxList({ ctx, txs }: { ctx: Ctx; txs: Tx[] }) {
  const { st } = ctx;
  const amt = (t: Tx) => `${accountCurrency(st, t.account)} ${Math.round(t.amount).toLocaleString()}`;
  return (
    <div className="ledger px-6">
      {txs.map((t) => (
        <div key={t.id} className="ledger-row flex items-center gap-3 py-3">
          <CategoryMark category={t.category} title={t.title} type={t.type} storedIcon={ctx.state.categories.find((c) => c.name === t.category)?.icon} tileColor={ctx.state.categories.find((c) => c.name === t.category)?.color} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{t.title || t.category}{t.recurring ? " · monthly" : ""}</p>
            <p className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-[var(--dim)]">
              <span>{fmtDate(t.date)} · {t.category}</span>
              <BrandMark name={t.account} size={16} />
              <span className="font-bold text-[var(--text)]">{t.type === "transfer" ? `${t.account} → ${t.toAccount}` : t.account}</span>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${payMode(t.account) === "Cash" ? "bg-[#c9ecd6] text-[#08663f]" : "bg-[#dbe7fb] text-[#0847b4]"}`}>{payMode(t.account)}</span>
              {t.tags ? <span>· {t.tags}</span> : null}{t.note ? <span>· {t.note}</span> : null}
            </p>
          </div>
          <span className={`money text-sm font-bold ${t.type === "income" ? "text-[var(--green)]" : t.type === "transfer" ? "text-[var(--dim)]" : "text-[var(--red)]"}`}>
            {t.type === "income" ? "+" : t.type === "expense" ? "−" : ""}{amt(t)}
          </span>
          <button type="button" aria-label={`Edit ${t.title}`} className="p-1.5 text-[var(--dim)]" onClick={() => ctx.openEntry(t)}><Pencil size={16} /></button>
          <button type="button" aria-label={`Delete ${t.title}`} className="p-1.5 text-[var(--dim)]"
            onClick={() => ctx.askDelete(`Delete "${t.title}" (${amt(t)})? This cannot be undone.`, () =>
              ctx.update((s) => ({ ...s, transactions: s.transactions.filter((x) => x.id !== t.id) }), "Entry deleted"))}>
            <Trash2 size={16} />
          </button>
        </div>
      ))}
    </div>
  );
}

function EntryForm({ ctx, initial, onClose }: { ctx: Ctx; initial: Tx; onClose: () => void }) {
  const { state, st } = ctx;
  const [draft, setDraft] = useState<Tx>(initial);
  const [error, setError] = useState("");
  const exists = state.transactions.some((t) => t.id === initial.id);
  const set = (patch: Partial<Tx>) => setDraft((d) => ({ ...d, ...patch }));
  const [dupWarned, setDupWarned] = useState(false);
  const [modeChosen, setModeChosen] = useState(exists || initial.account.trim() !== "");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim()) { setError("Give the entry a name, like Chai or Rickshaw."); return; }
    if (!(draft.amount > 0)) { setError("Enter an amount above zero."); return; }
    if (!modeChosen || !draft.account.trim()) { setError("Cash ya Online? Pehle ye chuno."); return; }
    const duplicate = !exists && state.transactions.some((t) =>
      t.title.trim().toLowerCase() === draft.title.trim().toLowerCase() && t.amount === draft.amount && t.date === draft.date);
    if (duplicate && !dupWarned) {
      setDupWarned(true);
      setError("You already have an entry with this name, amount and date. If this is a second one, tap Add anyway.");
      return;
    }
    ctx.update((s) => ({
      ...s,
      transactions: exists ? s.transactions.map((t) => (t.id === draft.id ? draft : t)) : [draft, ...s.transactions],
    }), exists ? "Entry updated" : "Entry added");
    onClose();
  };
  const cats = [...state.categories.map((c) => c.name), "Income", "Transfer", "Other"].filter((v, i, a) => a.indexOf(v) === i);
  return (
    <Modal title={exists ? "Edit entry" : "Add entry"} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-3">
        <div className="grid grid-cols-3 gap-2" role="group" aria-label="Entry type">
          {(["expense", "income", "transfer"] as TxType[]).map((t) => (
            <button key={t} type="button" onClick={() => set({ type: t })}
              className={`rounded-lg border px-2 py-2.5 text-sm font-bold capitalize ${draft.type === t ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]" : "border-[var(--border)]"}`}>{t}</button>
          ))}
        </div>
        <div><label htmlFor="tx-title">Name</label>
          <input id="tx-title" value={draft.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. Chai, Rickshaw, Salary" /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><label htmlFor="tx-amount">Amount ({accountCurrency(st, draft.account)})</label>
            <input id="tx-amount" type="number" inputMode="decimal" min="0" step="any" value={draft.amount || ""} onChange={(e) => set({ amount: Number(e.target.value) })} placeholder="300" /></div>
          <div><label htmlFor="tx-date">Date</label>
            <input id="tx-date" type="date" value={draft.date} onChange={(e) => set({ date: e.target.value })} /></div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2"><label htmlFor="tx-cat">Category</label>
            <select id="tx-cat" value={draft.category} onChange={(e) => set({ category: e.target.value })}>
              {cats.map((c) => <option key={c} value={c}>{c}</option>)}
            </select></div>
          <div className="col-span-2">
            <span className="mb-1 block text-[13px] font-bold text-[#16213a]">Cash ya Online? {draft.type === "transfer" ? "Paisa kahan se gaya" : "Paisa cash laga ya online"} — lazmi chuno</span>
            <ModeToggle account={modeChosen ? draft.account : ""}
              onCash={() => { set({ account: "Cash" }); setModeChosen(true); setError(""); }}
              onOnline={() => { set({ account: st.accounts.find((a) => !isCashAccount(a)) ?? "Bank" }); setModeChosen(true); setError(""); }} />
          </div>
        </div>
        {modeChosen && payMode(draft.account) === "Online" && (
          <AccountPicker ctx={ctx} id="tx-acc" label={draft.type === "transfer" ? "From account" : "Account"}
            value={draft.account} onChange={(account) => set({ account })} onlineOnly />
        )}
        {draft.type === "transfer" && (
          <AccountPicker ctx={ctx} id="tx-to" label="To account"
            value={draft.toAccount} onChange={(toAccount) => set({ toAccount })} />
        )}
        <div className="grid grid-cols-2 gap-3">
          <div><label htmlFor="tx-tags">Tags (optional)</label>
            <input id="tx-tags" value={draft.tags} onChange={(e) => set({ tags: e.target.value })} placeholder="hostel, friends" /></div>
          <div><label htmlFor="tx-note">Note (optional)</label>
            <input id="tx-note" value={draft.note} onChange={(e) => set({ note: e.target.value })} placeholder="Any detail" /></div>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
          <input type="checkbox" className="h-5 w-5" style={{ width: 20 }} checked={draft.recurring} onChange={(e) => set({ recurring: e.target.checked })} />
          Repeats every month
        </label>
        {error && <p role="alert" className="text-sm font-semibold text-[var(--red)]">{error}</p>}
        <button type="submit" className={`${btnPrimary} justify-center py-3`}>{exists ? "Save changes" : dupWarned ? "Add anyway" : "Add entry"}</button>
      </form>
    </Modal>
  );
}

function Entries({ ctx }: { ctx: Ctx }) {
  const { state, st, money } = ctx;
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [visible, setVisible] = useState(30);
  useEffect(() => {
    const t = window.setTimeout(() => { setDebouncedQ(q); setVisible(30); }, 250);
    return () => window.clearTimeout(t);
  }, [q]);
  const [type, setType] = useState<"all" | TxType>("all");
  const [cat, setCat] = useState("all");
  const [acc, setAcc] = useState("all");
  const [mode, setMode] = useState<"all" | "Cash" | "Online">("all");
  const [scope, setScope] = useState<"month" | "all">("month");
  const filtered = state.transactions
    .filter((t) => scope === "all" || monthOf(t.date) === ctx.month)
    .filter((t) => type === "all" || t.type === type)
    .filter((t) => cat === "all" || t.category === cat)
    .filter((t) => acc === "all" || t.account === acc)
    .filter((t) => mode === "all" || payMode(t.account) === mode)
    .filter((t) => !debouncedQ || `${t.title} ${t.note} ${t.tags} ${t.category}`.toLowerCase().includes(debouncedQ.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date));
  const totalIn = filtered.filter((t) => t.type === "income").reduce((a, t) => a + t.amount, 0);
  const totalOut = filtered.filter((t) => t.type === "expense").reduce((a, t) => a + t.amount, 0);
  const cats = [...new Set(state.transactions.map((t) => t.category))];
  return (
    <div>
      <Section title="Entries" sub="Every income, expense and transfer you have written down."
        action={<button type="button" className={btnPrimary} onClick={() => ctx.openEntry(newTx(st))}><Plus size={16} />Add entry</button>}>
        <div className="ledger px-6 py-4">
          <div className="relative">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--dim)]" />
            <input aria-label="Search entries" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, note or tag…" style={{ paddingLeft: 38 }} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            <select aria-label="Filter by type" value={type} onChange={(e) => setType(e.target.value as "all" | TxType)}>
              <option value="all">All types</option><option value="expense">Expenses</option><option value="income">Income</option><option value="transfer">Transfers</option>
            </select>
            <select aria-label="Filter by category" value={cat} onChange={(e) => setCat(e.target.value)}>
              <option value="all">All categories</option>{cats.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select aria-label="Filter by account" value={acc} onChange={(e) => setAcc(e.target.value)}>
              <option value="all">All accounts</option>{st.accounts.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
            <select aria-label="Filter by payment mode" value={mode} onChange={(e) => setMode(e.target.value as "all" | "Cash" | "Online")}>
              <option value="all">Cash + Online</option><option value="Cash">Cash only</option><option value="Online">Online only</option>
            </select>
            <select aria-label="Filter by period" value={scope} onChange={(e) => setScope(e.target.value as "month" | "all")}>
              <option value="month">{monthLabel(ctx.month)}</option><option value="all">All time</option>
            </select>
          </div>
          <p className="mt-3 text-sm text-[var(--dim)]">{filtered.length} entries · in <strong className="money text-[var(--green)]">{money(totalIn)}</strong> · out <strong className="money">{money(totalOut)}</strong></p>
        </div>
      </Section>
      <div className="mt-4">
        {filtered.length === 0
          ? <Empty text="No entries match. Add one with the Add entry button, or clear the search and filters." />
          : (
            <>
              <TxList ctx={ctx} txs={filtered.slice(0, visible)} />
              {filtered.length > visible && (
                <button type="button" className={`${btnGhost} mt-3 w-full justify-center`} onClick={() => setVisible((v) => v + 30)}>
                  Show more ({filtered.length - visible} remaining)
                </button>
              )}
            </>
          )}
      </div>
    </div>
  );
}

function Budgets({ ctx }: { ctx: Ctx }) {
  const { state, st, money } = ctx;
  const [form, setForm] = useState<Category>({ id: "", name: "", limit: 0, color: "#0b5ed7" });
  const spentBy = monthMath(ctx).catSpent;
  const assigned = state.categories.reduce((a, c) => a + c.limit, 0);
  const unassigned = st.income - assigned;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const cat = { ...form, id: form.id || uid(), name: form.name.trim() };
    ctx.update((s) => ({ ...s, categories: form.id ? s.categories.map((c) => (c.id === cat.id ? cat : c)) : [...s.categories, cat] }),
      form.id ? "Budget updated" : "Budget added");
    setForm({ id: "", name: "", limit: 0, color: "#0b5ed7" });
  };
  return (
    <div>
      <Section title="Budgets" sub="Split your income into parts, like daily spending, mess and laundry, and watch each one through the month.">
        <div className="ledger px-6 py-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm">Income <strong className="money">{money(st.income)}</strong> · Assigned <strong className="money">{money(assigned)}</strong></p>
            <p className={`money text-lg font-bold ${unassigned === 0 ? "text-[var(--green)]" : unassigned < 0 ? "text-[var(--red)]" : "text-[var(--amber)]"}`}>
              {unassigned === 0 ? "Fully assigned" : unassigned > 0 ? `${money(unassigned)} unassigned` : `${money(-unassigned)} over-assigned`}
            </p>
          </div>
          <div className="mt-2"><Bar pct={st.income > 0 ? (assigned / st.income) * 100 : 0} color={unassigned < 0 ? "var(--red)" : "var(--green)"} /></div>
        </div>
      </Section>

      <div className="mt-4 flex flex-col gap-3">
        {state.categories.map((c) => {
          const spent = spentBy(c.name);
          const pct = c.limit > 0 ? (spent / c.limit) * 100 : 0;
          const over = c.limit > 0 && spent > c.limit;
          const near = !over && pct >= 80;
          return (
            <div key={c.id} className="ledger px-6 py-4">
              <div className="flex items-center gap-3">
                <CategoryMark category={c.name} storedIcon={c.icon} tileColor={c.color} />
                <p className="flex-1 font-semibold">{c.name}</p>
                <p className="money text-sm"><strong>{money(spent)}</strong> <span className="text-[var(--dim)]">of {money(c.limit)}</span></p>
                <button type="button" aria-label={`Edit ${c.name} budget`} className="p-1.5 text-[var(--dim)]" onClick={() => setForm(c)}><Pencil size={16} /></button>
                <button type="button" aria-label={`Delete ${c.name} budget`} className="p-1.5 text-[var(--dim)]"
                  onClick={() => ctx.askDelete(`Delete the "${c.name}" budget? Entries in it stay, only the limit is removed.`, () =>
                    ctx.update((s) => ({ ...s, categories: s.categories.filter((x) => x.id !== c.id) }), "Budget deleted"))}><Trash2 size={16} /></button>
              </div>
              <div className="mt-2.5"><Bar pct={pct} label={`${c.name} budget`} color={over ? "var(--red)" : near ? "var(--amber)" : c.color} /></div>
              <p className={`mt-1.5 text-xs font-semibold ${over ? "text-[var(--red)]" : near ? "text-[var(--amber)]" : "text-[var(--dim)]"}`}>
                {c.limit === 0 ? "No limit set. Tap the pencil to add one." : `${Math.round(pct)}% used · ${over ? `${money(spent - c.limit)} over budget this month.` : near ? `nearly at the limit, ${money(c.limit - spent)} left.` : `${money(c.limit - spent)} left this month.`}`}
              </p>
            </div>
          );
        })}
        {state.categories.length === 0 && <Empty text="No budgets yet. Add one below, for example Food or Transport." />}
      </div>

      <Section title={form.id ? "Edit budget" : "Add a budget"}>
        <form onSubmit={submit} className="ledger grid gap-3 px-6 py-4 sm:grid-cols-[1fr_160px_70px_auto] sm:items-end">
          <div>
            <label htmlFor="cat-name">Category name</label>
            <div className="flex items-center gap-2">
              <CategoryMark category={form.name || "Other"} storedIcon={form.icon} tileColor={form.color} />
              <input id="cat-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Gym, Chai, Transport" />
            </div>
          </div>
          <div><label htmlFor="cat-limit">Monthly limit ({st.currency})</label><input id="cat-limit" type="number" min="0" step="any" value={form.limit || ""} onChange={(e) => setForm({ ...form, limit: Number(e.target.value) })} placeholder="3000" /></div>
          <div><label htmlFor="cat-color">Colour</label><input id="cat-color" type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })} className="h-11 p-1" /></div>
          <button type="submit" className={btnPrimary}>{form.id ? "Save" : "Add"}</button>
          <div className="sm:col-span-4">
            <p className="text-[13px] font-bold text-[#16213a]">Icon</p>
            <p className="mb-2 text-xs font-semibold text-[var(--dim)]">
              {form.icon ? "Your picked icon will show for this category." : "Automatic from the name — or pick one yourself."}
              {form.icon && <> <button type="button" className="font-extrabold text-[var(--accent)] underline" onClick={() => setForm({ ...form, icon: undefined })}>Back to automatic</button></>}
            </p>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Pick a category icon">
              {Object.entries(CATEGORY_ICONS).map(([key, def]) => (
                <button key={key} type="button" aria-label={`${def.label} icon`} aria-pressed={form.icon === key}
                  title={def.label} onClick={() => setForm({ ...form, icon: key })}
                  className={`rounded-[10px] ${form.icon === key ? "ring-2 ring-[var(--accent)] ring-offset-1" : ""}`}>
                  <IconBadge icon={def.icon} tint={def.tint} color={def.color} />
                </button>
              ))}
            </div>
          </div>
        </form>
      </Section>
    </div>
  );
}

function Subscriptions({ ctx }: { ctx: Ctx }) {
  const { state, st, money } = ctx;
  const empty: Sub = { id: "", name: "", plan: "", price: 0, account: st.accounts[1] ?? "Bank", renewalDay: null, local: false, active: true };
  const [form, setForm] = useState<Sub>(empty);
  const active = state.subscriptions.filter((s) => s.active);
  const base = active.reduce((a, s) => a + s.price, 0);
  const low = active.reduce((a, s) => a + subEst(s, st).low, 0);
  const high = active.reduce((a, s) => a + subEst(s, st).high, 0);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !(form.price > 0)) return;
    const sub: Sub = { ...form, id: form.id || uid(), name: form.name.trim(), brand: matchBrand(form.name) ?? undefined };
    ctx.update((s) => ({ ...s, subscriptions: form.id ? s.subscriptions.map((x) => (x.id === sub.id ? sub : x)) : [...s.subscriptions, sub] }),
      form.id ? "Subscription updated" : "Subscription added");
    setForm(empty);
  };
  return (
    <div>
      <Section title="Subscriptions" sub="Fixed monthly charges, with bank tax and fees estimated if you set the rates in Settings.">
        <div className="ledger px-6 py-4">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div><p className="text-xs font-semibold text-[var(--dim)]">Base / month</p><p className="money mt-1 text-lg font-bold">{money(base)}</p></div>
            <div><p className="text-xs font-semibold text-[var(--dim)]">With tax & fees</p><p className="money mt-1 text-lg font-bold">{money(low)}–{money(high)}</p></div>
            <div><p className="text-xs font-semibold text-[var(--dim)]">Per year</p><p className="money mt-1 text-lg font-bold">{money(high * 12)}</p></div>
          </div>
          {(st.hblFeePct > 0 || st.tax236yPct > 0 || st.bankKeep > 0) && (
            <p className="mt-3 rounded-lg bg-[var(--surface-alt)] px-3 py-2 text-sm">
              {st.bankKeep > 0 && <>You keep <strong className="money">{money(st.bankKeep)}</strong> in the account, so the buffer after these charges is{" "}
              <strong className="money text-[var(--amber)]">{money(st.bankKeep - high)}–{money(st.bankKeep - low)}</strong>. </>}
              Estimate: bank foreign fee {st.hblFeePct}% + tax on fee {st.taxOnFeePct}% + payment tax {st.tax236yPct}%.
              Some services charge locally at the exact price — check your statement, then set the charge type below.
            </p>
          )}
        </div>
      </Section>

      <div className="mt-4 flex flex-col gap-3">
        {state.subscriptions.map((s) => {
          const est = subEst(s, st);
          return (
            <div key={s.id} className={`ledger px-6 py-4 ${s.active ? "" : "opacity-75"}`}>
              <div className="flex items-start gap-3">
                <BrandMark name={s.name} brand={s.brand} size={44} />
                <div className="min-w-0 flex-1">
                  <p className="font-display text-lg font-bold">{s.name} <span className="text-sm font-normal text-[var(--dim)]">{s.plan}</span></p>
                  <p className="text-sm text-[var(--dim)]">
                    <span className="inline-flex items-center gap-1.5"><BrandMark name={s.account} size={16} /><strong className="text-[var(--text)]">{s.account}</strong>
                    <span className={`rounded-full px-1.5 py-px text-[10px] font-extrabold ${payMode(s.account) === "Cash" ? "bg-[#c9ecd6] text-[#08663f]" : "bg-[#dbe7fb] text-[#0847b4]"}`}>{payMode(s.account)}</span></span>
                    {" · "}{s.renewalDay ? `renews on day ${s.renewalDay} each month` : "renewal day not set yet"} ·{" "}
                    {s.local === true ? "local charge, no foreign fee" : s.local === false ? "international charge" : "local/international not confirmed"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="money font-bold">{accountCurrency(st, s.account)} {Math.round(s.price).toLocaleString()}</p>
                  <p className="money text-xs text-[var(--dim)]">est. {est.low === est.high ? money(est.low) : `${money(est.low)}–${money(est.high)}`}</p>
                </div>
                <button type="button" aria-label={`Edit ${s.name}`} className="p-1.5 text-[var(--dim)]" onClick={() => setForm(s)}><Pencil size={16} /></button>
                <button type="button" aria-label={`Delete ${s.name}`} className="p-1.5 text-[var(--dim)]"
                  onClick={() => ctx.askDelete(`Delete the ${s.name} subscription?`, () =>
                    ctx.update((x) => ({ ...x, subscriptions: x.subscriptions.filter((y) => y.id !== s.id) }), "Subscription deleted"))}><Trash2 size={16} /></button>
              </div>
              <label className="mt-2 flex items-center gap-2 text-sm font-semibold text-[var(--text)]">
                <input type="checkbox" style={{ width: 18 }} className="h-[18px]" checked={s.active}
                  onChange={(e) => ctx.update((x) => ({ ...x, subscriptions: x.subscriptions.map((y) => (y.id === s.id ? { ...y, active: e.target.checked } : y)) }), e.target.checked ? `${s.name} active` : `${s.name} paused`)} />
                Active (counts in the monthly total)
              </label>
            </div>
          );
        })}
        {state.subscriptions.length === 0 && <Empty text="No subscriptions yet. Add Netflix, Spotify or any monthly charge below." />}
      </div>

      <Section title={form.id ? "Edit subscription" : "Add a subscription"}>
        <form onSubmit={submit} className="ledger grid gap-3 px-6 py-4 sm:grid-cols-2">
          <div>
            <label htmlFor="sub-name">Name</label>
            <div className="flex items-center gap-2">
              <BrandMark name={form.name || "?"} size={40} />
              <input id="sub-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Netflix, Spotify, YouTube" />
            </div>
            <p className="mt-1 text-xs font-semibold text-[var(--dim)]">
              {form.name.trim()
                ? matchBrand(form.name)
                  ? "Original logo found — it will show with this subscription."
                  : "No logo in the open icon set for this name, so a clean letter mark will show."
                : "Type a brand name and its original logo appears here automatically."}
            </p>
          </div>
          <div><label htmlFor="sub-plan">Plan</label><input id="sub-plan" value={form.plan} onChange={(e) => setForm({ ...form, plan: e.target.value })} placeholder="e.g. Premium" /></div>
          <div><label htmlFor="sub-price">Price / month ({accountCurrency(st, form.account)})</label><input id="sub-price" type="number" min="0" step="any" value={form.price || ""} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} placeholder="e.g. 500" /></div>
          <div><label htmlFor="sub-day">Renewal day of month (1–31, optional)</label><input id="sub-day" type="number" min="1" max="31" value={form.renewalDay ?? ""} onChange={(e) => setForm({ ...form, renewalDay: e.target.value ? Math.min(31, Math.max(1, Number(e.target.value))) : null })} placeholder="e.g. 15" /></div>
          <div>
            <span className="mb-1 block text-[13px] font-bold text-[#16213a]">Paid by</span>
            <ModeToggle account={form.account}
              onCash={() => setForm({ ...form, account: "Cash" })}
              onOnline={() => setForm({ ...form, account: st.accounts.find((a) => !isCashAccount(a)) ?? "Bank" })} />
          </div>
          {payMode(form.account) === "Online" && (
            <AccountPicker ctx={ctx} id="sub-acc" label="Paid from" value={form.account}
              onChange={(account) => setForm({ ...form, account })} onlineOnly />
          )}
          <div><label htmlFor="sub-local">Charge type</label>
            <select id="sub-local" value={form.local === null ? "unknown" : form.local ? "local" : "intl"}
              onChange={(e) => setForm({ ...form, local: e.target.value === "unknown" ? null : e.target.value === "local" })}>
              <option value="intl">International (fee + tax apply)</option>
              <option value="local">Local (exact price)</option>
              <option value="unknown">Not sure yet</option>
            </select></div>
          <button type="submit" className={`${btnPrimary} justify-center sm:col-span-2`}>{form.id ? "Save subscription" : "Add subscription"}</button>
        </form>
      </Section>
    </div>
  );
}

function Mess({ ctx }: { ctx: Ctx }) {
  const { state, money } = ctx;
  const [meal, setMeal] = useState<Meal>({ id: "", date: todayISO(), type: "Lunch", price: 0, note: "" });
  const [advance, setAdvance] = useState("");
  const [advanceAccount, setAdvanceAccount] = useState("Cash");
  const monthMeals = state.messMeals.filter((x) => monthOf(x.date) === ctx.month).sort((a, b) => b.date.localeCompare(a.date));
  const loggedTotal = monthMeals.reduce((a, x) => a + x.price, 0);
  const record = state.messMonths.find((x) => x.month === ctx.month);
  const monthTotal = Math.max(loggedTotal, record?.total ?? 0);
  const mealCount = Math.max(monthMeals.length, record?.meals ?? 0);
  const adv = record?.advance ?? 0;
  const payable = Math.max(0, monthTotal - adv);
  const nextMonth = monthLabel(shiftMonth(ctx.month, 1));

  const upsertRecord = (patch: Partial<MessMonth>) => {
    ctx.update((s) => {
      const existing = s.messMonths.find((x) => x.month === ctx.month);
      const base: MessMonth = existing ?? { id: uid(), month: ctx.month, total: 0, meals: 0, advance: 0, note: "", paid: false };
      const next = { ...base, ...patch };
      return { ...s, messMonths: existing ? s.messMonths.map((x) => (x.id === existing.id ? next : x)) : [...s.messMonths, next] };
    });
  };
  const submitMeal = (e: FormEvent) => {
    e.preventDefault();
    if (!(meal.price > 0)) return;
    const m = { ...meal, id: meal.id || uid() };
    ctx.update((s) => ({ ...s, messMeals: meal.id ? s.messMeals.map((x) => (x.id === m.id ? m : x)) : [m, ...s.messMeals] }),
      meal.id ? "Meal updated" : "Meal added to mess");
    setMeal({ id: "", date: todayISO(), type: "Lunch", price: 0, note: "" });
  };
  const history = [...state.messMonths].sort((a, b) => b.month.localeCompare(a.month));

  return (
    <div>
      <Section title="Mess tracker" sub="Meals eaten this month are totalled and paid at the start of next month.">
        <div className="ledger px-6 py-5">
          <p className="text-sm font-semibold text-[var(--dim)]">{monthLabel(ctx.month)} mess</p>
          <div className="mt-2 grid grid-cols-3 gap-3 text-center">
            <div><p className="text-xs font-semibold text-[var(--dim)]">Total eaten</p><p className="money mt-1 text-xl font-bold">{money(monthTotal)}</p><p className="text-xs text-[var(--dim)]">{mealCount} meals</p></div>
            <div><p className="text-xs font-semibold text-[var(--dim)]">Advance paid</p><p className="money mt-1 text-xl font-bold">{money(adv)}</p></div>
            <div><p className="text-xs font-semibold text-[var(--dim)]">Pay in {nextMonth.split(" ")[0]}</p><p className="money mt-1 text-xl font-bold text-[var(--amber)]">{money(payable)}</p></div>
          </div>
          {record?.note && <p className="mt-3 text-sm text-[var(--dim)]">{record.note}</p>}
          <p className="mt-2 text-sm text-[var(--dim)]">If the total stays under your advance, nothing more is due. The advance is counted in your balance automatically — do not also log it as an entry.</p>
          <div className="mt-4 flex flex-wrap items-end gap-2">
            <div className="min-w-40 flex-1"><label htmlFor="mess-advance">Advance already paid ({ctx.st.currency})</label>
              <input id="mess-advance" type="number" min="0" step="any" value={advance} onChange={(e) => setAdvance(e.target.value)} placeholder={adv ? String(adv) : "0"} /></div>
            <div className="min-w-40 flex-1">
              <span className="mb-1 block text-[13px] font-bold text-[#16213a]">Advance paid by</span>
              <ModeToggle account={advanceAccount}
                onCash={() => setAdvanceAccount("Cash")}
                onOnline={() => setAdvanceAccount(ctx.st.accounts.find((a) => !isCashAccount(a)) ?? "Bank")} />
            </div>
            <button type="button" className={btnGhost} onClick={() => { upsertRecord({ advance: Number(advance) || 0, advanceAccount }); setAdvance(""); }}>Save advance</button>
            {payable > 0 && !record?.paid && (
              <button type="button" className={btnPrimary} onClick={() => {
                // One atomic update: close the mess month, close any unpaid
                // mess bill for it, and write the payment entry once.
                ctx.update((s) => {
                  const existing = s.messMonths.find((x) => x.month === ctx.month);
                  const base: MessMonth = existing ?? { id: uid(), month: ctx.month, total: 0, meals: 0, advance: 0, note: "", paid: false };
                  if (base.paid) return s;
                  const closed = { ...base, paid: true, total: monthTotal, meals: mealCount };
                  return {
                    ...s,
                    messMonths: existing ? s.messMonths.map((x) => (x.id === existing.id ? closed : x)) : [...s.messMonths, closed],
                    bills: s.bills.map((b) => (!b.paid && b.name.toLowerCase().includes("mess") ? { ...b, paid: true } : b)),
                    transactions: [{ id: uid(), type: "expense" as TxType, title: `${monthLabel(ctx.month)} mess payment`, amount: payable, date: todayISO(), category: "Mess", account: advanceAccount, toAccount: "", note: "Mess payable settled", tags: "mess", recurring: false }, ...s.transactions],
                  };
                }, "Mess payment recorded");
              }}>Mark payable as paid</button>
            )}
            {record?.paid && <span className="rounded-full border border-[#7fbfa3] bg-[#e1f2e9] px-3 py-1.5 text-sm font-bold text-[#0b5c40]">Paid</span>}
          </div>
        </div>
      </Section>

      <Section title={meal.id ? "Edit meal" : "Log a meal"}>
        <form onSubmit={submitMeal} className="ledger grid gap-3 px-6 py-4 sm:grid-cols-4 sm:items-end">
          <div><label htmlFor="meal-date">Date</label><input id="meal-date" type="date" value={meal.date} onChange={(e) => setMeal({ ...meal, date: e.target.value })} /></div>
          <div><label htmlFor="meal-type">Meal</label>
            <select id="meal-type" value={meal.type} onChange={(e) => setMeal({ ...meal, type: e.target.value })}>
              {["Breakfast", "Lunch", "Dinner", "Tea / snack", "Other"].map((t) => <option key={t} value={t}>{t}</option>)}
            </select></div>
          <div><label htmlFor="meal-price">Price ({ctx.st.currency})</label><input id="meal-price" type="number" min="0" step="any" value={meal.price || ""} onChange={(e) => setMeal({ ...meal, price: Number(e.target.value) })} placeholder="220" /></div>
          <button type="submit" className={btnPrimary}>{meal.id ? "Save meal" : "Add meal"}</button>
        </form>
      </Section>

      <Section title={`Meals in ${monthLabel(ctx.month)}`}>
        {monthMeals.length === 0
          ? <Empty text={record ? `This month's total (${money(record.total)}, ${record.meals} meals) was recorded as a summary. Log meals above and they will be tracked day by day.` : "No meals logged this month yet. Add each mess meal above and the payable amount works itself out."} />
          : (
            <div className="ledger px-6">
              {monthMeals.map((x) => (
                <div key={x.id} className="ledger-row flex items-center gap-3 py-3">
                  <IconBadge icon={UtensilsCrossed} />
                  <div className="flex-1"><p className="text-sm font-semibold">{x.type}</p><p className="text-xs text-[var(--dim)]">{fmtDate(x.date)}{x.note ? ` · ${x.note}` : ""}</p></div>
                  <span className="money text-sm font-bold">{money(x.price)}</span>
                  <button type="button" aria-label={`Edit ${x.type} on ${x.date}`} className="p-1.5 text-[var(--dim)]" onClick={() => setMeal(x)}><Pencil size={16} /></button>
                  <button type="button" aria-label={`Delete ${x.type} on ${x.date}`} className="p-1.5 text-[var(--dim)]"
                    onClick={() => ctx.askDelete(`Delete this ${x.type} (${money(x.price)})?`, () =>
                      ctx.update((s) => ({ ...s, messMeals: s.messMeals.filter((y) => y.id !== x.id) }), "Meal deleted"))}><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
          )}
      </Section>

      {history.length > 0 && (
        <Section title="Mess history">
          <div className="ledger px-6">
            {history.map((h) => (
              <div key={h.id} className="ledger-row flex items-center justify-between py-3">
                <div><p className="text-sm font-semibold">{monthLabel(h.month)}</p>
                  <p className="text-xs text-[var(--dim)]">{h.meals} meals · advance {money(h.advance)}{h.paid ? " · paid" : ""}</p></div>
                <p className="money text-sm">Total <strong>{money(h.total)}</strong> · due <strong className="text-[var(--amber)]">{money(Math.max(0, h.total - h.advance))}</strong></p>
              </div>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}

function shiftDay(iso: string, by: number) {
  const d = new Date(`${iso}T00:00:00`);
  d.setDate(d.getDate() + by);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function TodayView({ ctx, initialDate }: { ctx: Ctx; initialDate?: string }) {
  const { state, st, money } = ctx;
  const [date, setDate] = useState(initialDate ?? todayISO());
  const [copied, setCopied] = useState("");
  const isToday = date === todayISO();
  const dayTxs = state.transactions.filter((t) => t.date === date).sort((a, b) => b.amount - a.amount);
  const spent = dayTxs.filter((t) => t.type === "expense").reduce((a, t) => a + t.amount, 0);
  const earned = dayTxs.filter((t) => t.type === "income").reduce((a, t) => a + t.amount, 0);
  const byCat = new Map<string, number>();
  dayTxs.filter((t) => t.type === "expense").forEach((t) => byCat.set(t.category, (byCat.get(t.category) ?? 0) + t.amount));
  const catRows = [...byCat.entries()].sort((a, b) => b[1] - a[1]);
  const dayLaundry = st.laundryEnabled ? state.laundry.filter((l) => l.date === date) : [];
  const dayMeals = st.messEnabled ? state.messMeals.filter((x) => x.date === date) : [];
  const limitLeft = st.dailyLimit - spent;
  const week = Array.from({ length: 7 }, (_, i) => shiftDay(todayISO(), i - 6)).map((d) => ({
    d,
    total: state.transactions.filter((t) => t.type === "expense" && t.date === d).reduce((a, t) => a + t.amount, 0),
  }));

  const copySummary = async () => {
    const lines = [
      "RozKhata — Roz ka hisaab, saaf nazar",
      `${isToday ? "Today's spending" : "Spending"}, ${fmtDate(date)}`,
      ...dayTxs.filter((t) => t.type === "expense").map((t) => `- ${t.title} (${t.category}): ${money(t.amount)}`),
      `Total spent: ${money(spent)}${st.dailyLimit > 0 ? ` of ${money(st.dailyLimit)} daily limit` : ""}`,
      ...(earned > 0 ? [`Income: ${money(earned)}`] : []),
      "© 2026 Muhammad Talha. All rights reserved. RK-MT-2026-001",
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied("Copied. Paste it anywhere.");
    } catch {
      setCopied("Copy is not available here; the summary above is the full day.");
    }
    window.setTimeout(() => setCopied(""), 3000);
  };

  return (
    <div>
      <Section title={isToday ? "Today's spending" : `Spending, ${fmtDate(date)}`}
        sub="The whole day in one place, for the nightly review. Add anything missing and this page updates."
        action={<button type="button" className={btnPrimary} onClick={() => ctx.openEntry({ ...newTx(st), date })}><Plus size={16} />Add for this day</button>}>
        <div className="ledger glass-hero px-6 py-5">
          <div className="flex items-center justify-between gap-2">
            <button type="button" aria-label="Previous day" className="rounded-full p-2 text-[var(--dim)]" onClick={() => setDate(shiftDay(date, -1))}><ChevronLeft size={18} /></button>
            <div className="text-center">
              <p className="text-sm font-semibold text-[var(--dim)]">{fmtDate(date)}{isToday ? " · today" : ""}</p>
              <p className="money font-display mt-1 text-4xl font-bold">{money(spent)}</p>
              <p className="mt-1 text-sm text-[var(--dim)]">
                {st.dailyLimit > 0
                  ? limitLeft >= 0
                    ? `${money(limitLeft)} left of your ${money(st.dailyLimit)} daily limit.`
                    : `${money(-limitLeft)} over your ${money(st.dailyLimit)} daily limit.`
                  : "No daily limit set. You can add one in Settings."}
                {earned > 0 ? ` Income today: ${money(earned)}.` : ""}
              </p>
            </div>
            <button type="button" aria-label="Next day" className="rounded-full p-2 text-[var(--dim)]" disabled={isToday} onClick={() => setDate(shiftDay(date, 1))}><ChevronRight size={18} /></button>
          </div>
          {st.dailyLimit > 0 && (
            <div className="mt-4"><Bar pct={(spent / st.dailyLimit) * 100} color={spent > st.dailyLimit ? "var(--red)" : "var(--green)"} /></div>
          )}
          <div className="mt-4 flex flex-wrap gap-2">
            {!isToday && <button type="button" className={btnGhost} onClick={() => setDate(todayISO())}>Back to today</button>}
            <button type="button" className={btnGhost} onClick={() => void copySummary()}><Copy size={15} />Copy day summary</button>
            {copied && <span role="status" className="self-center text-sm font-semibold text-[var(--green)]">{copied}</span>}
          </div>
        </div>
      </Section>

      {catRows.length > 0 && (
        <Section title="Where it went">
          <div className="ledger px-6">
            {catRows.map(([name, v]) => (
              <div key={name} className="ledger-row flex items-center justify-between py-3">
                <span className="text-sm font-semibold">{name}</span>
                <span className="money text-sm">{money(v)} <span className="text-[var(--dim)]">({spent > 0 ? Math.round((v / spent) * 100) : 0}%)</span></span>
              </div>
            ))}
            {dayLaundry.length > 0 && (
              <p className="py-3 text-sm text-[var(--dim)]">Laundry today: {dayLaundry.map((l) => `${l.pieces} piece${l.pieces === 1 ? "" : "s"} × ${money(l.rate)} = ${money(l.pieces * l.rate)}`).join(", ")}. This is already counted in the total above.</p>
            )}
            {dayMeals.length > 0 && (
              <p className="py-3 text-sm text-[var(--dim)]">Mess meals today: {dayMeals.map((x) => `${x.type} ${money(x.price)}`).join(", ")}. Mess is paid monthly, so this is not in the total above.</p>
            )}
          </div>
        </Section>
      )}

      <Section title={isToday ? "Everything logged today" : "Everything logged that day"}>
        {dayTxs.length === 0
          ? <Empty text={isToday ? "Nothing logged yet today. At night, add each expense with the + button and review it here." : "Nothing was logged on this day."} />
          : <TxList ctx={ctx} txs={dayTxs} />}
      </Section>

      <Section title="Last 7 days" sub="Tap a bar or a day to review it.">
        <div className="ledger px-4 py-4 sm:px-6">
          <DailyBars days={week} dailyLimit={st.dailyLimit} currency={st.currency} money={money}
            selected={date} onPick={setDate} />
        </div>
      </Section>
    </div>
  );
}

function Laundry({ ctx }: { ctx: Ctx }) {
  const { state, st, money } = ctx;
  const emptyForm = (): LaundryEntry => ({ id: "", date: todayISO(), pieces: 0, rate: st.laundryRate, note: "", txId: "" });
  const [form, setForm] = useState<LaundryEntry>(emptyForm);
  const [account, setAccount] = useState(st.accounts[0] ?? "Cash");
  const [error, setError] = useState("");
  const monthEntries = state.laundry.filter((l) => monthOf(l.date) === ctx.month).sort((a, b) => b.date.localeCompare(a.date));
  const monthPieces = monthEntries.reduce((a, l) => a + l.pieces, 0);
  const monthTotal = monthEntries.reduce((a, l) => a + l.pieces * l.rate, 0);
  const estimate = state.categories.find((c) => c.name === "Laundry")?.limit || st.laundryEstimate;
  const formTotal = form.pieces > 0 && form.rate > 0 ? form.pieces * form.rate : 0;
  const history = [...new Set(state.laundry.map((l) => monthOf(l.date)))].sort().reverse()
    .map((ym) => {
      const rows = state.laundry.filter((l) => monthOf(l.date) === ym);
      return { ym, pieces: rows.reduce((a, l) => a + l.pieces, 0), total: rows.reduce((a, l) => a + l.pieces * l.rate, 0), washes: rows.length };
    });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!Number.isInteger(form.pieces) || form.pieces < 1) { setError("How many pieces were washed? For example, 4."); return; }
    if (!(form.rate > 0)) { setError(`What is the rate per piece in ${st.currency}? For example, 40.`); return; }
    setError("");
    const entry: LaundryEntry = { ...form, id: form.id || uid(), txId: form.txId || uid(), note: form.note.trim() };
    const tx: Tx = {
      id: entry.txId, type: "expense",
      title: `Laundry, ${entry.pieces} piece${entry.pieces === 1 ? "" : "s"}`,
      amount: entry.pieces * entry.rate, date: entry.date, category: "Laundry",
      account, toAccount: "", note: entry.note, tags: "laundry", recurring: false,
    };
    ctx.update((s) => ({
      ...s,
      // Remember the latest rate as the default for the next wash.
      settings: form.id ? s.settings : { ...s.settings, laundryRate: entry.rate },
      laundry: form.id ? s.laundry.map((l) => (l.id === entry.id ? entry : l)) : [entry, ...s.laundry],
      transactions: s.transactions.some((t) => t.id === tx.id)
        ? s.transactions.map((t) => (t.id === tx.id ? tx : t))
        : [tx, ...s.transactions],
    }), form.id ? "Laundry updated" : `Laundry added: ${entry.pieces} pieces, ${money(tx.amount)}`);
    setForm(emptyForm());
  };

  return (
    <div>
      <Section title="Laundry" sub={`Charged by the piece, not fixed monthly. At ${money(st.laundryRate)} a piece: 1 piece ${money(st.laundryRate)}, 2 pieces ${money(st.laundryRate * 2)}, 3 pieces ${money(st.laundryRate * 3)}. The rate is editable below and in Settings.`}>
        <div className="ledger glass-hero px-6 py-5">
          <p className="text-sm font-semibold text-[var(--dim)]">{monthLabel(ctx.month)} laundry</p>
          <div className="mt-2 grid grid-cols-3 gap-3 text-center">
            <div><p className="text-xs font-semibold text-[var(--dim)]">Total washed</p><p className="money mt-1 text-xl font-bold">{money(monthTotal)}</p><p className="text-xs text-[var(--dim)]">{monthPieces} pieces · {monthEntries.length} wash{monthEntries.length === 1 ? "" : "es"}</p></div>
            <div><p className="text-xs font-semibold text-[var(--dim)]">Rate per piece</p><p className="money mt-1 text-xl font-bold">{money(st.laundryRate)}</p></div>
            <div><p className="text-xs font-semibold text-[var(--dim)]">Monthly estimate</p><p className="money mt-1 text-xl font-bold">{estimate > 0 ? money(estimate) : "—"}</p><p className="text-xs text-[var(--dim)]">only for comparison</p></div>
          </div>
          {estimate > 0 && (
            <>
              <div className="mt-4"><Bar pct={(monthTotal / estimate) * 100} color={monthTotal > estimate ? "var(--red)" : "var(--green)"} /></div>
              <p className="mt-1.5 text-xs font-semibold text-[var(--dim)]">
                {monthTotal > estimate
                  ? `${money(monthTotal - estimate)} over the ${money(estimate)} estimate this month.`
                  : `${money(estimate - monthTotal)} of the estimate still unused.`}
              </p>
            </>
          )}
          <p className="mt-2 text-sm text-[var(--dim)]">Every wash below is also written into your expenses, so the dashboard and budgets already include it.</p>
        </div>
      </Section>

      <Section title={form.id ? "Edit wash" : "Log a wash"}>
        <form onSubmit={submit} className="ledger grid gap-3 px-6 py-4 sm:grid-cols-2">
          <div><label htmlFor="laundry-date">Date</label><input id="laundry-date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
          <div>
            <label htmlFor="laundry-pieces">Pieces washed</label>
            <div className="flex items-center gap-2">
              <button type="button" aria-label="One piece less" className={btnGhost} onClick={() => setForm({ ...form, pieces: Math.max(0, form.pieces - 1) })}>−</button>
              <input id="laundry-pieces" type="number" min="1" step="1" inputMode="numeric" value={form.pieces || ""} onChange={(e) => setForm({ ...form, pieces: Math.floor(Number(e.target.value)) || 0 })} placeholder="4" className="text-center" />
              <button type="button" aria-label="One piece more" className={btnGhost} onClick={() => setForm({ ...form, pieces: form.pieces + 1 })}>+</button>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[1, 2, 3, 4, 6, 8, 10].map((n) => (
                <button key={n} type="button" onClick={() => setForm({ ...form, pieces: n })}
                  className={`rounded-full border px-2.5 py-1 text-xs font-bold ${form.pieces === n ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]" : "border-[var(--border)]"}`}>
                  {n} pc
                </button>
              ))}
            </div>
          </div>
          <div><label htmlFor="laundry-rate">Rate per piece ({st.currency})</label><input id="laundry-rate" type="number" min="0" step="any" value={form.rate || ""} onChange={(e) => setForm({ ...form, rate: Number(e.target.value) })} placeholder="per piece" /></div>
          <div><AccountPicker ctx={ctx} id="laundry-account" label="Paid from" value={account} onChange={setAccount} /></div>
          <div className="sm:col-span-2"><label htmlFor="laundry-note">What was washed (optional)</label><input id="laundry-note" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} placeholder="e.g. 1 pant, 1 shirt, 2 tees" /></div>
          <div className="flex items-center justify-between rounded-lg bg-[var(--surface-alt)] px-4 py-3 sm:col-span-2">
            <span className="text-sm font-semibold">{form.pieces > 0 ? `${form.pieces} piece${form.pieces === 1 ? "" : "s"} × ${money(form.rate)}` : "Total for this wash"}</span>
            <span className="money text-xl font-bold">{money(formTotal)}</span>
          </div>
          {error && <p role="alert" className="text-sm font-semibold text-[var(--red)] sm:col-span-2">{error}</p>}
          <button type="submit" className={`${btnPrimary} justify-center py-3 sm:col-span-2`}>{form.id ? "Save wash" : "Add wash to expenses"}</button>
          {form.id && <button type="button" className={`${btnGhost} justify-center sm:col-span-2`} onClick={() => setForm(emptyForm())}>Cancel editing</button>}
        </form>
      </Section>

      <Section title={`Washes in ${monthLabel(ctx.month)}`}>
        {monthEntries.length === 0
          ? <Empty text="No laundry this month yet. Next time clothes go for washing, add the pieces above and the cost goes into your expenses." />
          : (
            <div className="ledger px-6">
              {monthEntries.map((l) => (
                <div key={l.id} className="ledger-row flex items-center gap-3 py-3">
                  <IconBadge icon={Shirt} />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold">{l.pieces} piece{l.pieces === 1 ? "" : "s"} × {money(l.rate)}</p>
                    <p className="truncate text-xs text-[var(--dim)]">{fmtDate(l.date)}{l.note ? ` · ${l.note}` : ""}</p>
                  </div>
                  <span className="money text-sm font-bold">{money(l.pieces * l.rate)}</span>
                  <button type="button" aria-label={`Edit laundry on ${l.date}`} className="p-1.5 text-[var(--dim)]"
                    onClick={() => { setForm(l); setAccount(state.transactions.find((t) => t.id === l.txId)?.account ?? st.accounts[0] ?? "Cash"); }}><Pencil size={16} /></button>
                  <button type="button" aria-label={`Delete laundry on ${l.date}`} className="p-1.5 text-[var(--dim)]"
                    onClick={() => ctx.askDelete(`Delete this wash (${l.pieces} pieces, ${money(l.pieces * l.rate)})? Its expense entry is removed too.`, () =>
                      ctx.update((s) => ({
                        ...s,
                        laundry: s.laundry.filter((x) => x.id !== l.id),
                        transactions: s.transactions.filter((t) => t.id !== l.txId),
                      }), "Laundry deleted"))}><Trash2 size={16} /></button>
                </div>
              ))}
            </div>
          )}
      </Section>

      {history.length > 0 && (
        <Section title="Laundry by month">
          <div className="ledger px-6">
            {history.map((h) => (
              <div key={h.ym} className="ledger-row flex items-center justify-between py-3">
                <div><p className="text-sm font-semibold">{monthLabel(h.ym)}</p>
                  <p className="text-xs text-[var(--dim)]">{h.washes} wash{h.washes === 1 ? "" : "es"} · {h.pieces} pieces</p></div>
                <p className="money text-sm font-bold">{money(h.total)}</p>
              </div>
            ))}
          </div>
        </Section>
      )}
    </div>
  );
}

function Bills({ ctx }: { ctx: Ctx }) {
  const { state, st, money } = ctx;
  const empty: Bill = { id: "", name: "", amount: 0, due: todayISO(), account: st.accounts[0] ?? "Cash", recurring: false, paid: false, note: "" };
  const [form, setForm] = useState<Bill>(empty);
  const sorted = [...state.bills].sort((a, b) => Number(a.paid) - Number(b.paid) || a.due.localeCompare(b.due));
  const unpaid = state.bills.filter((b) => !b.paid);
  const forecast = st.income - unpaid.reduce((a, b) => a + b.amount, 0);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !(form.amount > 0)) return;
    const bill = { ...form, id: form.id || uid(), name: form.name.trim() };
    ctx.update((s) => ({ ...s, bills: form.id ? s.bills.map((x) => (x.id === bill.id ? bill : x)) : [...s.bills, bill] }),
      form.id ? "Bill updated" : "Bill added");
    setForm(empty);
  };
  const markPaid = (b: Bill) => {
    // One atomic update: close the bill and write the payment entry once.
    // The bill tag stops a double tap (or a retry) writing it twice.
    ctx.update((s) => {
      const current = s.bills.find((x) => x.id === b.id);
      if (!current || current.paid) return s;
      const tag = `bill:${b.id}:${b.due}`;
      const alreadyWritten = s.transactions.some((x) => x.tags === tag);
      const nextDue = b.recurring ? (() => { const d = new Date(`${b.due}T00:00:00`); d.setMonth(d.getMonth() + 1); return d.toISOString().slice(0, 10); })() : b.due;
      const isMess = b.name.toLowerCase().includes("mess");
      return {
        ...s,
        bills: s.bills.map((x) => (x.id === b.id ? { ...x, paid: !b.recurring, due: nextDue } : x)),
        messMonths: isMess
          ? s.messMonths.map((x) => (!x.paid ? { ...x, paid: true } : x))
          : s.messMonths,
        transactions: alreadyWritten ? s.transactions
          : [{ id: uid(), type: "expense" as TxType, title: b.name, amount: b.amount, date: todayISO(), category: isMess ? "Mess" : b.name.toLowerCase().includes("laundry") ? "Laundry" : "Bills", account: b.account, toAccount: "", note: "Bill paid", tags: tag, recurring: b.recurring }, ...s.transactions],
      };
    }, `${b.name} marked paid`);
  };
  return (
    <div>
      <Section title="Bills & planned payments" sub="What is due, when, and what your balance looks like after paying it all.">
        <div className="ledger px-6 py-4">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div><p className="text-xs font-semibold text-[var(--dim)]">Unpaid bills</p><p className="money mt-1 text-lg font-bold">{money(unpaid.reduce((a, b) => a + b.amount, 0))}</p></div>
            <div><p className="text-xs font-semibold text-[var(--dim)]">Monthly income</p><p className="money mt-1 text-lg font-bold">{money(st.income)}</p></div>
            <div><p className="text-xs font-semibold text-[var(--dim)]">After all bills</p><p className={`money mt-1 text-lg font-bold ${forecast < 0 ? "text-[var(--red)]" : "text-[var(--green)]"}`}>{money(forecast)}</p></div>
          </div>
        </div>
      </Section>
      <div className="mt-4 flex flex-col gap-3">
        {sorted.map((b) => {
          const overdue = !b.paid && b.due < todayISO();
          return (
            <div key={b.id} className={`ledger px-6 py-4 ${b.paid ? "opacity-75" : ""}`}>
              <div className="flex items-start gap-3">
                <IconBadge icon={CalendarDays} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{b.name}{b.recurring ? " · monthly" : ""}</p>
                  <p className={`text-sm ${overdue ? "font-bold text-[var(--red)]" : "text-[var(--dim)]"}`}>
                    {b.paid ? "Paid" : overdue ? `Overdue since ${fmtDate(b.due)}` : `Due ${fmtDate(b.due)}`} · {b.account}{b.note ? ` · ${b.note}` : ""}
                  </p>
                </div>
                <p className="money font-bold">{money(b.amount)}</p>
                <button type="button" aria-label={`Edit ${b.name}`} className="p-1.5 text-[var(--dim)]" onClick={() => setForm(b)}><Pencil size={16} /></button>
                <button type="button" aria-label={`Delete ${b.name}`} className="p-1.5 text-[var(--dim)]"
                  onClick={() => ctx.askDelete(`Delete the bill "${b.name}"?`, () =>
                    ctx.update((s) => ({ ...s, bills: s.bills.filter((x) => x.id !== b.id) }), "Bill deleted"))}><Trash2 size={16} /></button>
              </div>
              {!b.paid && <button type="button" className={`${btnGhost} mt-3`} onClick={() => markPaid(b)}><Check size={15} />Mark paid{b.recurring ? " (moves to next month)" : ""}</button>}
            </div>
          );
        })}
        {sorted.length === 0 && <Empty text="No bills planned. Add rent or any payment with a due date below." />}
      </div>
      <Section title={form.id ? "Edit bill" : "Add a bill"}>
        <form onSubmit={submit} className="ledger grid gap-3 px-6 py-4 sm:grid-cols-2">
          <div><label htmlFor="bill-name">Name</label><input id="bill-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Rent, electricity" /></div>
          <div><label htmlFor="bill-amount">Amount ({st.currency})</label><input id="bill-amount" type="number" min="0" step="any" value={form.amount || ""} onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })} placeholder="e.g. 5000" /></div>
          <div><label htmlFor="bill-due">Due date</label><input id="bill-due" type="date" value={form.due} onChange={(e) => setForm({ ...form, due: e.target.value })} /></div>
          <div><AccountPicker ctx={ctx} id="bill-acc" label="Paid from" value={form.account} onChange={(account) => setForm({ ...form, account })} /></div>
          <label className="flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" style={{ width: 18 }} className="h-[18px]" checked={form.recurring} onChange={(e) => setForm({ ...form, recurring: e.target.checked })} />
            Repeats every month
          </label>
          <button type="submit" className={`${btnPrimary} justify-center`}>{form.id ? "Save bill" : "Add bill"}</button>
        </form>
      </Section>
    </div>
  );
}

function CalendarView({ ctx }: { ctx: Ctx }) {
  const { state, st, money } = ctx;
  const [selected, setSelected] = useState(todayISO());
  const dim = daysInMonth(ctx.month);
  // Monday-first: JS getDay() is Sunday-first, so shift by one.
  const firstDow = (new Date(`${ctx.month}-01T00:00:00`).getDay() + 6) % 7;
  const spentByDay = new Map<number, number>();
  const incomeByDay = new Map<number, number>();
  state.transactions
    .filter((t) => monthOf(t.date) === ctx.month && inMainCurrency(st, t.account))
    .forEach((t) => {
      const d = Number(t.date.slice(8, 10));
      if (t.type === "expense") spentByDay.set(d, (spentByDay.get(d) ?? 0) + t.amount);
      if (t.type === "income") incomeByDay.set(d, (incomeByDay.get(d) ?? 0) + t.amount);
    });
  const cells: (number | null)[] = [
    ...Array.from({ length: firstDow }, () => null),
    ...Array.from({ length: dim }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const today = todayISO();
  const monthSpent = [...spentByDay.values()].reduce((a, b) => a + b, 0);
  const monthIncome = [...incomeByDay.values()].reduce((a, b) => a + b, 0);
  const dayTxs = state.transactions.filter((t) => t.date === selected).sort((a, b) => b.amount - a.amount);
  const daySpent = dayTxs.filter((t) => t.type === "expense" && inMainCurrency(st, t.account)).reduce((a, t) => a + t.amount, 0);
  const dayIncome = dayTxs.filter((t) => t.type === "income" && inMainCurrency(st, t.account)).reduce((a, t) => a + t.amount, 0);
  const pick = (d: number) => setSelected(`${ctx.month}-${String(d).padStart(2, "0")}`);
  return (
    <div>
      <Section title={`Calendar · ${monthLabel(ctx.month)}`}
        sub={`Each day shows what you spent. Red means over your ${money(st.dailyLimit)} daily limit, green is income. Tap a day to see its entries.`}
        action={
          <div className="flex gap-2">
            <button type="button" aria-label="Previous month" className={btnGhost} onClick={() => ctx.setMonth(shiftMonth(ctx.month, -1))}><ChevronLeft size={16} /></button>
            <button type="button" className={btnGhost} onClick={() => { ctx.setMonth(monthOf(today)); setSelected(today); }}>Today</button>
            <button type="button" aria-label="Next month" className={btnGhost} onClick={() => ctx.setMonth(shiftMonth(ctx.month, 1))}><ChevronRight size={16} /></button>
          </div>
        }>
        <div className="ledger px-3 py-4 sm:px-5">
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-extrabold text-[var(--dim)]" aria-hidden="true">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <div key={d} className="py-1">{d}</div>)}
          </div>
          <div className="grid grid-cols-7 gap-1" role="grid" aria-label={`Days in ${monthLabel(ctx.month)}`}>
            {cells.map((d, i) => {
              if (d === null) return <div key={`x${i}`} aria-hidden="true" className="min-h-[68px] rounded-lg bg-[var(--surface-alt)] opacity-40 sm:min-h-[84px]" />;
              const iso = `${ctx.month}-${String(d).padStart(2, "0")}`;
              const spent = spentByDay.get(d) ?? 0;
              const income = incomeByDay.get(d) ?? 0;
              const over = st.dailyLimit > 0 && spent > st.dailyLimit;
              const isToday = iso === today;
              const isSelected = iso === selected;
              return (
                <button key={d} type="button" onClick={() => pick(d)} aria-pressed={isSelected}
                  aria-label={`${fmtDate(iso)}${isToday ? ", today" : ""}: spent ${money(spent)}${income > 0 ? `, income ${money(income)}` : ""}`}
                  className={`min-h-[68px] rounded-lg border-2 p-1.5 text-left align-top sm:min-h-[84px] ${
                    isSelected ? "border-[var(--accent)] bg-[#dbe7fb]" : isToday ? "border-[var(--red)] bg-[var(--surface)]" : "border-[var(--border)] bg-[var(--surface)]"}`}>
                  <span className={`flex items-center gap-1 text-sm font-extrabold ${isToday ? "text-[var(--red)]" : "text-[var(--text)]"}`}>
                    {d}{isToday && <span className="rounded-full bg-[var(--red)] px-1.5 py-px text-[9px] font-extrabold uppercase text-white">Today</span>}
                  </span>
                  {spent > 0 && (
                    <span className={`money mt-0.5 block text-[11px] font-extrabold leading-tight sm:text-xs ${over ? "text-[var(--red)]" : "text-[var(--text)]"}`}>
                      −{Math.round(spent).toLocaleString()}
                    </span>
                  )}
                  {income > 0 && (
                    <span className="money block text-[11px] font-extrabold leading-tight text-[var(--green)] sm:text-xs">
                      +{Math.round(income).toLocaleString()}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold">
            <span>Spent in {monthLabel(ctx.month)}: <strong className="money text-[var(--red)]">{money(monthSpent)}</strong></span>
            {monthIncome > 0 && <span>Income logged: <strong className="money text-[var(--green)]">{money(monthIncome)}</strong></span>}
          </p>
        </div>
      </Section>

      <Section title={`Entries · ${fmtDate(selected)}${selected === today ? " (today)" : ""}`}
        sub={dayTxs.length > 0 ? `Spent ${money(daySpent)}${dayIncome > 0 ? ` · income ${money(dayIncome)}` : ""}` : undefined}>
        {dayTxs.length === 0
          ? <Empty text="Nothing logged on this day. Tap another day, or add an entry with the + button." />
          : <TxList ctx={ctx} txs={dayTxs} />}
      </Section>
    </div>
  );
}

function Reports({ ctx }: { ctx: Ctx }) {
  const { state, st, money } = ctx;
  const expenses = state.transactions.filter((t) => t.type === "expense" && monthOf(t.date) === ctx.month && inMainCurrency(st, t.account));
  const byCat = new Map<string, number>();
  expenses.forEach((t) => byCat.set(t.category, (byCat.get(t.category) ?? 0) + t.amount));
  const catRows = [...byCat.entries()].sort((a, b) => b[1] - a[1]);
  const catTotal = catRows.reduce((a, [, v]) => a + v, 0);
  const months = Array.from({ length: 6 }, (_, i) => shiftMonth(ctx.month, i - 5));
  const trend = months.map((ym) => ({
    ym,
    out: state.transactions.filter((t) => t.type === "expense" && monthOf(t.date) === ym && inMainCurrency(st, t.account)).reduce((a, t) => a + t.amount, 0),
    inc: st.income + state.transactions.filter((t) => t.type === "income" && monthOf(t.date) === ym && inMainCurrency(st, t.account)).reduce((a, t) => a + t.amount, 0),
  }));
  const top = [...expenses].sort((a, b) => b.amount - a.amount).slice(0, 5);
  const m = monthMath(ctx);

  const download = (name: string, content: string, type: string) => {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = document.createElement("a");
    a.href = url; a.download = name; a.click();
    URL.revokeObjectURL(url);
  };
  const exportCsv = () => {
    const rows = [["RozKhata — Roz ka hisaab, saaf nazar"], ["© 2026 Muhammad Talha. All rights reserved. RK-MT-2026-001"], [],
      ["Date", "Type", "Name", "Category", "Account", "Amount", "Tags", "Note"],
      ...state.transactions.map((t) => [t.date, t.type, t.title, t.category, t.account, String(t.amount), t.tags, t.note])];
    download(`rozkhata-entries.csv`, rows.map((r) => r.map((c) => `"${c.replaceAll('"', '""')}"`).join(",")).join("\n"), "text/csv");
  };
  const exportReport = () => {
    const lines = [
      `RozKhata — Roz ka hisaab, saaf nazar`, `${st.workspaceName}`, `Month: ${monthLabel(ctx.month)}`, "",
      `Income: ${money(m.income)}`, `Subscriptions (est.): ${money(m.subsLow)}-${money(m.subsHigh)}`,
      `Bills unpaid: ${money(m.billsUnpaid)}`, `Spending logged: ${money(m.spentOther + m.subsActual)}`,
      `Remaining: ${money(m.remaining)}`, "", "Category breakdown:",
      ...catRows.map(([c, v]) => `  ${c}: ${money(v)}`),
      "", "© 2026 Muhammad Talha. All rights reserved. RK-MT-2026-001",
    ];
    const esc = (s: string) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    const sheet = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>RozKhata report ${esc(ctx.month)}</title></head>`
      + `<body style="font-family:system-ui,sans-serif;margin:32px;color:#12141a">`
      + `<div style="display:flex;align-items:center;gap:14px">${LOGO_SVG}<div>`
      + `<p style="font-size:24px;font-weight:800;margin:0">RozKhata</p>`
      + `<p style="margin:2px 0 0;color:#444">Roz ka hisaab, saaf nazar</p></div></div>`
      + `<pre style="font:15px/1.7 ui-monospace,monospace;white-space:pre-wrap;margin-top:24px">${esc(lines.slice(1).join("\n"))}</pre>`
      + `</body></html>`;
    download(`rozkhata-report-${ctx.month}.html`, sheet, "text/html");
  };

  return (
    <div>
      <Section title="Reports" sub={`Where the money went in ${monthLabel(ctx.month)}.`}
        action={
          <div className="no-print flex gap-2">
            <button type="button" className={btnGhost} onClick={exportCsv}><Download size={15} />CSV</button>
            <button type="button" className={btnGhost} onClick={exportReport}><Printer size={15} />Report sheet</button>
          </div>
        }>
        <div className="ledger px-6 py-4">
          <div className="grid grid-cols-3 gap-3 text-center">
            <div><p className="text-xs font-semibold text-[var(--dim)]">Income</p><p className="money mt-1 text-lg font-bold text-[var(--green)]">{money(m.income)}</p></div>
            <div><p className="text-xs font-semibold text-[var(--dim)]">Spent & committed</p><p className="money mt-1 text-lg font-bold">{money(m.totalOut)}</p></div>
            <div><p className="text-xs font-semibold text-[var(--dim)]">Remaining</p><p className={`money mt-1 text-lg font-bold ${m.remaining < 0 ? "text-[var(--red)]" : "text-[var(--green)]"}`}>{money(m.remaining)}</p></div>
          </div>
        </div>
      </Section>

      <Section title="Spending by category" sub={`Logged spending in ${monthLabel(ctx.month)}, in ${st.currency}.`}>
        {catRows.length === 0
          ? <Empty text="No spending logged this month yet, so there is nothing to break down. Add entries and this chart fills in." />
          : (
            <div className="ledger px-4 py-4 sm:px-6">
              <div style={{ width: "100%", height: Math.max(170, catRows.length * 48 + 36) }}>
                <ResponsiveContainer>
                  <BarChart layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 0 }}
                    data={catRows.map(([name, v], i) => ({
                      name, amount: Math.round(v),
                      pct: catTotal > 0 ? Math.round((v / catTotal) * 100) : 0,
                      label: `${money(v)} (${catTotal > 0 ? Math.round((v / catTotal) * 100) : 0}%)`,
                      fill: [CHART.blue, CHART.green, CHART.amber, CHART.red][i % 4],
                    }))}>
                    <CartesianGrid stroke={CHART.grid} strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" domain={[0, (dataMax: number) => Math.ceil(dataMax * 1.45)]} tick={{ ...tickStyle, fontSize: 11 }} axisLine={{ stroke: "#a98f5f" }} tickLine={false}
                      tickFormatter={(v: number) => v.toLocaleString()} />
                    <YAxis type="category" dataKey="name" tick={tickStyle} axisLine={false} tickLine={false} width={104}
                      tickFormatter={(v: string) => (v.length > 15 ? `${v.slice(0, 14)}…` : v)} />
                    <Tooltip cursor={{ fill: "rgba(8,71,180,0.08)" }}
                      content={({ active, payload }: { active?: boolean; payload?: { payload?: { name: string; amount: number; pct: number } }[] }) => {
                        const row = payload?.[0]?.payload;
                        if (!active || !row) return null;
                        return <div style={tooltipBox}><p>{row.name}</p><p>{money(row.amount)} · {row.pct}% of logged spending</p></div>;
                      }} />
                    <RBar dataKey="amount" name="Spent" radius={[0, 4, 4, 0]} maxBarSize={26} animationDuration={400}>
                      {catRows.map(([name], i) => (
                        <Cell key={name} fill={[CHART.blue, CHART.green, CHART.amber, CHART.red][i % 4]} />
                      ))}
                      <LabelList dataKey="label" position="right" style={{ fill: CHART.tick, fontSize: 12, fontWeight: 800 }} />
                    </RBar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-1 text-sm font-semibold text-[var(--dim)]">Total logged: <strong className="money text-[var(--text)]">{money(catTotal)}</strong></p>
            </div>
          )}
      </Section>

      <Section title="Last 6 months" sub={`Income against spending logged, in ${st.currency}. A month with nothing logged honestly shows zero spent.`}>
        <div className="ledger px-4 py-5 sm:px-6">
          <p className="mb-1 text-xs font-bold text-[var(--dim)]">{st.currency} per month</p>
          <div style={{ width: "100%", height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={trend.map((t) => ({ month: `${monthLabel(t.ym).slice(0, 3)} ’${t.ym.slice(2, 4)}`, full: monthLabel(t.ym), Income: Math.round(t.inc), Spent: Math.round(t.out) }))} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART.grid} vertical={false} />
                <XAxis dataKey="month" tick={tickStyle} axisLine={{ stroke: "#a98f5f" }} tickLine={false} interval={0} />
                <YAxis tick={{ ...tickStyle, fontSize: 11 }} axisLine={false} tickLine={false} width={52}
                  tickFormatter={(v: number) => v.toLocaleString()} />
                <Tooltip cursor={{ fill: "rgba(8,71,180,0.08)" }}
                  content={({ active, payload }: { active?: boolean; payload?: { payload?: { full: string; Income: number; Spent: number } }[] }) => {
                    const row = payload?.[0]?.payload;
                    if (!active || !row) return null;
                    return (
                      <div style={tooltipBox}>
                        <p>{row.full}</p>
                        <p>Income: {money(row.Income)}</p>
                        <p>Spent: {money(row.Spent)}</p>
                      </div>
                    );
                  }} />
                <Legend wrapperStyle={{ color: "#0b1120", fontWeight: 700 }} />
                <RBar dataKey="Income" fill={CHART.green} radius={[4, 4, 0, 0]} maxBarSize={30} animationDuration={400} />
                <RBar dataKey="Spent" fill={CHART.red} radius={[4, 4, 0, 0]} maxBarSize={30} animationDuration={400} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Section>

      <Section title="Biggest expenses this month">
        {top.length === 0 ? <Empty text="Nothing logged yet this month." /> : <TxList ctx={ctx} txs={top} />}
      </Section>
    </div>
  );
}

function GoalsLoans({ ctx }: { ctx: Ctx }) {
  const { state, st, money } = ctx;
  const [goal, setGoal] = useState<Goal>({ id: "", name: "", target: 0, saved: 0, deadline: "" });
  const emptyLoan = (): Loan => ({ id: "", person: "", amount: 0, direction: "lent", date: todayISO(), due: "", settled: false, note: "", account: "Cash", repayments: [] });
  const [loan, setLoan] = useState<Loan>(emptyLoan);
  const [loanSearch, setLoanSearch] = useState("");
  const [repayFor, setRepayFor] = useState("");
  const [repay, setRepay] = useState<Repayment>({ id: "", amount: 0, date: todayISO(), account: "Cash", note: "" });
  const [repayError, setRepayError] = useState("");
  const submitGoal = (e: FormEvent) => {
    e.preventDefault();
    if (!goal.name.trim() || !(goal.target > 0)) return;
    const g = { ...goal, id: goal.id || uid(), name: goal.name.trim() };
    ctx.update((s) => ({ ...s, goals: goal.id ? s.goals.map((x) => (x.id === g.id ? g : x)) : [...s.goals, g] }), goal.id ? "Goal updated" : "Goal added");
    setGoal({ id: "", name: "", target: 0, saved: 0, deadline: "" });
  };
  const submitLoan = (e: FormEvent) => {
    e.preventDefault();
    if (!loan.person.trim() || !(loan.amount > 0)) return;
    const l: Loan = { ...loan, id: loan.id || uid(), person: loan.person.trim(), account: loan.account ?? "Cash", repayments: loan.repayments ?? [] };
    ctx.update((s) => ({ ...s, loans: loan.id ? s.loans.map((x) => (x.id === l.id ? l : x)) : [...s.loans, l] }), loan.id ? "Loan updated" : "Loan recorded");
    setLoan(emptyLoan());
  };
  const owedToMe = state.loans.filter((l) => l.direction === "lent").reduce((a, l) => a + loanOutstanding(l), 0);
  const iOwe = state.loans.filter((l) => l.direction === "borrowed").reduce((a, l) => a + loanOutstanding(l), 0);
  const today = todayISO();
  const dueSoon = state.loans.filter((l) => !loanSettled(l) && l.due && l.due <= (() => { const d = new Date(`${today}T00:00:00`); d.setDate(d.getDate() + 7); return d.toISOString().slice(0, 10); })())
    .sort((a, b) => a.due.localeCompare(b.due));
  const people = [...new Map(state.loans.map((l) => [l.person.trim().toLowerCase(), l.person.trim()])).values()]
    .filter((name) => !loanSearch.trim() || name.toLowerCase().includes(loanSearch.trim().toLowerCase()))
    .map((name) => {
      const loans = state.loans.filter((l) => l.person.trim().toLowerCase() === name.toLowerCase())
        .sort((a, b) => a.date.localeCompare(b.date));
      const balance = loans.reduce((a, l) => a + (l.direction === "lent" ? loanOutstanding(l) : -loanOutstanding(l)), 0);
      const history = loans.flatMap((l) => [
        { key: l.id, date: l.date, text: l.direction === "lent" ? `You gave ${money(l.amount)}` : `You took ${money(l.amount)}`,
          account: l.account ?? "Cash", note: l.note, delta: l.direction === "lent" ? l.amount : -l.amount },
        ...(l.repayments ?? []).map((r) => ({
          key: r.id, date: r.date,
          text: l.direction === "lent" ? `${name} returned ${money(r.amount)}` : `You returned ${money(r.amount)}`,
          account: r.account, note: r.note, delta: l.direction === "lent" ? -r.amount : r.amount,
        })),
      ]).sort((a, b) => a.date.localeCompare(b.date));
      let running = 0;
      const historyWithBalance = history.map((h) => { running += h.delta; return { ...h, running }; });
      return { name, loans, balance, history: historyWithBalance };
    })
    .sort((a, b) => Math.abs(b.balance) - Math.abs(a.balance));
  const submitRepay = (l: Loan) => {
    if (!(repay.amount > 0)) { setRepayError("Kitna wapas aaya? Amount likho."); return; }
    if (repay.amount > loanOutstanding(l)) { setRepayError(`Baqi sirf ${money(loanOutstanding(l))} hai, us se zyada wapas nahi ho sakta.`); return; }
    const r: Repayment = { ...repay, id: uid() };
    ctx.update((s) => ({
      ...s,
      loans: s.loans.map((x) => x.id === l.id
        ? { ...x, repayments: [...(x.repayments ?? []), r], settled: loanOutstanding({ ...x, repayments: [...(x.repayments ?? []), r] }) <= 0 }
        : x),
    }), loanOutstanding(l) - repay.amount <= 0 ? `Settled — ${l.person} ka hisaab barabar` : "Repayment recorded");
    setRepayFor(""); setRepay({ id: "", amount: 0, date: todayISO(), account: "Cash", note: "" }); setRepayError("");
  };
  const renderLoan = (person: { name: string }, l: Loan) => {
  const repaid = loanRepaid(l);
  const baqi = loanOutstanding(l);
  const settled = loanSettled(l);
  return (
    <div key={l.id} className={`rounded-lg border border-[var(--border)] px-3.5 py-3 ${settled ? "opacity-75" : ""}`}>
      <div className="flex items-start gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">
            {l.direction === "lent" ? `You gave ${money(l.amount)}` : `You took ${money(l.amount)}`}
            {settled && <span className="ml-2 rounded-full bg-[#c9ecd6] px-2 py-0.5 text-[11px] font-extrabold text-[#08663f]">Settled</span>}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-xs text-[var(--dim)]">
            <span>{fmtDate(l.date)}</span>
            <BrandMark name={l.account ?? "Cash"} size={15} />
            <span className="font-bold text-[var(--text)]">{l.account ?? "Cash"}</span>
            <span className={`rounded-full px-1.5 py-px text-[10px] font-extrabold ${payMode(l.account ?? "Cash") === "Cash" ? "bg-[#c9ecd6] text-[#08663f]" : "bg-[#dbe7fb] text-[#0847b4]"}`}>{payMode(l.account ?? "Cash")}</span>
            {l.due && <span className={!settled && l.due < today ? "font-extrabold text-[var(--red)]" : ""}>· due {fmtDate(l.due)}{!settled && l.due < today ? " (overdue)" : ""}</span>}
            {l.note && <span className="inline-flex items-center gap-1">· {matchBrandStrict(l.note) && <BrandMark name={l.note} size={15} />}{l.note}</span>}
          </p>
          <p className="money mt-1 text-sm">
            Wapas aaya <strong className="text-[var(--green)]">{money(repaid)}</strong>
            {" · "}Baqi <strong className={baqi > 0 ? "text-[var(--red)]" : "text-[var(--green)]"}>{money(baqi)}</strong>
          </p>
          {l.amount > 0 && <div className="mt-1.5"><Bar pct={(repaid / l.amount) * 100} label={`Repaid to ${person.name}`} color="var(--green)" /></div>}
        </div>
        <button type="button" aria-label={`Edit loan with ${l.person}`} className="p-1.5 text-[var(--dim)]" onClick={() => setLoan({ ...l, account: l.account ?? "Cash", repayments: l.repayments ?? [] })}><Pencil size={16} /></button>
        <button type="button" aria-label={`Delete loan with ${l.person}`} className="p-1.5 text-[var(--dim)]"
          onClick={() => ctx.askDelete(`Delete this loan record with ${l.person}, including its repayments?`, () => ctx.update((prev) => ({ ...prev, loans: prev.loans.filter((x) => x.id !== l.id) }), "Record deleted"))}><Trash2 size={16} /></button>
      </div>
      {!settled && repayFor !== l.id && (
        <button type="button" className={`${btnGhost} mt-2.5`} onClick={() => { setRepayFor(l.id); setRepay({ id: "", amount: baqi, date: todayISO(), account: l.account ?? "Cash", note: "" }); setRepayError(""); }}>
          <HandCoins size={15} />Record repayment
        </button>
      )}
      {repayFor === l.id && (
        <div className="mt-3 grid gap-2 border-t border-[var(--border)] pt-3 sm:grid-cols-2">
          <div><label htmlFor={`repay-amount-${l.id}`}>Kitna wapas aaya ({st.currency})</label>
            <input id={`repay-amount-${l.id}`} type="number" min="0" step="any" value={repay.amount || ""}
              onChange={(e) => setRepay({ ...repay, amount: Number(e.target.value) })} placeholder={String(baqi)} /></div>
          <div><label htmlFor={`repay-date-${l.id}`}>Date</label>
            <input id={`repay-date-${l.id}`} type="date" value={repay.date} onChange={(e) => setRepay({ ...repay, date: e.target.value })} /></div>
          <div className="sm:col-span-2">
            <span className="mb-1 block text-[13px] font-bold text-[#16213a]">Wapas kis mein aaya</span>
            <ModeToggle account={repay.account}
              onCash={() => setRepay({ ...repay, account: "Cash" })}
              onOnline={() => setRepay({ ...repay, account: st.accounts.find((a) => !isCashAccount(a)) ?? "Bank" })} />
          </div>
          {payMode(repay.account) === "Online" && (
            <div className="sm:col-span-2">
              <AccountPicker ctx={ctx} id={`repay-acc-${l.id}`} label="Account" value={repay.account}
                onChange={(account) => setRepay({ ...repay, account })} onlineOnly />
            </div>
          )}
          {repayError && <p role="alert" className="text-sm font-semibold text-[var(--red)] sm:col-span-2">{repayError}</p>}
          <div className="flex gap-2 sm:col-span-2">
            <button type="button" className={btnPrimary} onClick={() => submitRepay(l)}><Check size={15} />Save repayment</button>
            <button type="button" className={btnGhost} onClick={() => setRepayFor("")}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
  };
  return (
    <div>
      <Section title="Savings goals" sub="Name it, set the target, and add to it whenever you save.">
        <div className="flex flex-col gap-3">
          {state.goals.map((g) => {
            const pct = g.target > 0 ? (g.saved / g.target) * 100 : 0;
            return (
              <div key={g.id} className="ledger px-6 py-4">
                <div className="flex items-center gap-3">
                  <IconBadge icon={Target} />
                  <p className="flex-1 font-semibold">{g.name}{g.deadline ? <span className="text-sm font-normal text-[var(--dim)]"> · by {fmtDate(g.deadline)}</span> : ""}</p>
                  <p className="money text-sm"><strong>{money(g.saved)}</strong> <span className="text-[var(--dim)]">of {money(g.target)}</span></p>
                  <button type="button" aria-label={`Edit goal ${g.name}`} className="p-1.5 text-[var(--dim)]" onClick={() => setGoal(g)}><Pencil size={16} /></button>
                  <button type="button" aria-label={`Delete goal ${g.name}`} className="p-1.5 text-[var(--dim)]"
                    onClick={() => ctx.askDelete(`Delete the goal "${g.name}"?`, () => ctx.update((s) => ({ ...s, goals: s.goals.filter((x) => x.id !== g.id) }), "Goal deleted"))}><Trash2 size={16} /></button>
                </div>
                <div className="mt-2.5"><Bar pct={pct} color="var(--green)" /></div>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <p className="text-xs font-semibold text-[var(--dim)]">{Math.round(pct)}% saved · {money(Math.max(0, g.target - g.saved))} to go</p>
                  {[500, 1000].map((amt) => (
                    <button key={amt} type="button" className={btnGhost} onClick={() =>
                      ctx.update((s) => ({ ...s, goals: s.goals.map((x) => (x.id === g.id ? { ...x, saved: x.saved + amt } : x)) }), `${money(amt)} added to ${g.name}`)}>
                      +{money(amt)}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
          {state.goals.length === 0 && <Empty text="No goals yet. If you are saving for something, name it below and add to it when you can." />}
        </div>
        <form onSubmit={submitGoal} className="ledger mt-3 grid gap-3 px-6 py-4 sm:grid-cols-4 sm:items-end">
          <div><label htmlFor="goal-name">Goal name</label><input id="goal-name" value={goal.name} onChange={(e) => setGoal({ ...goal, name: e.target.value })} placeholder="e.g. New phone" /></div>
          <div><label htmlFor="goal-target">Target ({ctx.st.currency})</label><input id="goal-target" type="number" min="0" step="any" value={goal.target || ""} onChange={(e) => setGoal({ ...goal, target: Number(e.target.value) })} placeholder="50000" /></div>
          <div><label htmlFor="goal-saved">Already saved</label><input id="goal-saved" type="number" min="0" step="any" value={goal.saved || ""} onChange={(e) => setGoal({ ...goal, saved: Number(e.target.value) })} placeholder="0" /></div>
          <button type="submit" className={btnPrimary}>{goal.id ? "Save goal" : "Add goal"}</button>
        </form>
      </Section>

      <Section title="Udhaar" sub="Do saaf khane: main ne kis se liya, aur main ne kis ko diya. Loan money is not counted as normal expense or income, but Cash udhaar does move your cash in hand.">
        <div className="ledger px-6 py-4">
          <div className="grid grid-cols-2 gap-3 text-center">
            <div>
              <p className="text-xs font-bold text-[var(--dim)]">Mujhe lene hain</p>
              <p className="money mt-1 text-2xl font-extrabold text-[var(--green)]">{money(owedToMe)}</p>
              <p className="text-xs text-[var(--dim)]">people owe you, baqi total</p>
            </div>
            <div>
              <p className="text-xs font-bold text-[var(--dim)]">Mujhe dene hain</p>
              <p className="money mt-1 text-2xl font-extrabold text-[var(--red)]">{money(iOwe)}</p>
              <p className="text-xs text-[var(--dim)]">you owe people, baqi total</p>
            </div>
          </div>
          {dueSoon.length > 0 && (
            <div className="mt-3 rounded-lg bg-[var(--surface-alt)] px-3 py-2" role="alert">
              <p className="text-sm font-extrabold text-[var(--amber)]">Due-date reminders</p>
              <ul className="mt-1 text-sm">
                {dueSoon.map((l) => (
                  <li key={l.id}>
                    {l.direction === "lent" ? `${l.person} ko ${money(loanOutstanding(l))} wapas karne hain` : `Tumhein ${l.person} ko ${money(loanOutstanding(l))} dene hain`}
                    {" — "}{l.due < today ? <strong className="text-[var(--red)]">overdue since {fmtDate(l.due)}</strong> : `due ${fmtDate(l.due)}`}
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="relative mt-3">
            <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--dim)]" />
            <input aria-label="Search by person" value={loanSearch} onChange={(e) => setLoanSearch(e.target.value)}
              placeholder="Search by person…" style={{ paddingLeft: 38 }} />
          </div>
        </div>

        {/* Udhaar ke do saaf khane: kis se liya, kis ko diya */}
        {([
          { dir: "borrowed" as const, title: "Main ne kis se liya", sub: "Ye paisa mujhe wapas dena hai", baqiLabel: "Baqi dena", kulLabel: "Kul liya", wapasLabel: "Wapas diya", cls: "text-[var(--red)]", empty: "Is khane mein kuch nahi. Kisi se udhaar liya ho to neeche likho." },
          { dir: "lent" as const, title: "Main ne kis ko diya", sub: "Ye paisa mujhe wapas lena hai", baqiLabel: "Baqi lena", kulLabel: "Kul diya", wapasLabel: "Wapas aaya", cls: "text-[var(--green)]", empty: "Is khane mein kuch nahi. Kisi ko udhaar diya ho to neeche likho." },
        ]).map((khana) => {
          const loans = state.loans.filter((l) => l.direction === khana.dir
            && (!loanSearch.trim() || l.person.toLowerCase().includes(loanSearch.trim().toLowerCase())));
          const kul = loans.reduce((a, l) => a + l.amount, 0);
          const wapas = loans.reduce((a, l) => a + loanRepaid(l), 0);
          const baqi = loans.reduce((a, l) => a + loanOutstanding(l), 0);
          const bande = people
            .map((person) => ({ ...person, loans: person.loans.filter((l) => l.direction === khana.dir) }))
            .filter((person) => person.loans.length > 0);
          return (
            <div key={khana.dir} className="mt-3">
              <div className="ledger px-5 py-4 sm:px-6">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div>
                    <p className="font-display text-lg font-extrabold">{khana.title}</p>
                    <p className="text-sm font-semibold text-[var(--dim)]">{khana.sub} · {loans.length} {loans.length === 1 ? "entry" : "entries"}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-[var(--dim)]">{khana.baqiLabel}</p>
                    <p className={`money text-2xl font-extrabold ${khana.cls}`}>{money(baqi)}</p>
                  </div>
                </div>
                <p className="money mt-2 text-sm text-[var(--dim)]">{khana.kulLabel} <strong className="text-[var(--text)]">{money(kul)}</strong> · {khana.wapasLabel} <strong className="text-[var(--text)]">{money(wapas)}</strong> · {khana.baqiLabel} <strong className={khana.cls}>{money(baqi)}</strong></p>
              </div>
              <div className="mt-3 flex flex-col gap-3">
                {bande.map((person) => {
                  const personBaqi = person.loans.reduce((a, l) => a + loanOutstanding(l), 0);
                  return (
                    <div key={`${khana.dir}-${person.name}`} className="ledger px-5 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <BrandMark name={person.name} size={44} />
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-lg font-bold">{person.name}</p>
                          <p className="text-sm font-semibold text-[var(--dim)]">
                            {personBaqi > 0
                              ? khana.dir === "borrowed" ? `${person.name} ko dene hain` : `${person.name} ne dene hain`
                              : "Hisaab barabar · settled"}
                          </p>
                        </div>
                        <p className={`money text-xl font-extrabold ${personBaqi > 0 ? khana.cls : "text-[var(--dim)]"}`}>{money(personBaqi)}</p>
                      </div>
                      <div className="mt-3 flex flex-col gap-2">
                        {person.loans.map((l) => renderLoan(person, l))}
                      </div>
                    </div>
                  );
                })}
                {loans.length === 0 && <Empty text={khana.empty} />}
              </div>
            </div>
          );
        })}
        {state.loans.length > 0 && people.length === 0 && <div className="mt-3"><Empty text={`No person matches "${loanSearch}".`} /></div>}

        <form onSubmit={submitLoan} className="ledger mt-3 grid gap-3 px-6 py-4 sm:grid-cols-2">
          <p className="font-display text-base font-bold sm:col-span-2">{loan.id ? "Edit loan" : "Record a loan"}</p>
          <div><label htmlFor="loan-person">Person</label>
            <input id="loan-person" value={loan.person} onChange={(e) => setLoan({ ...loan, person: e.target.value })}
              placeholder="e.g. Abdullah" list="loan-people" />
            <datalist id="loan-people">
              {[...new Set(state.loans.map((l) => l.person))].map((name) => <option key={name} value={name} />)}
            </datalist></div>
          <div><label htmlFor="loan-amount">Amount ({st.currency})</label>
            <input id="loan-amount" type="number" min="0" step="any" value={loan.amount || ""} onChange={(e) => setLoan({ ...loan, amount: Number(e.target.value) })} placeholder="optional" /></div>
          <div><label htmlFor="loan-dir">Direction</label>
            <select id="loan-dir" value={loan.direction} onChange={(e) => setLoan({ ...loan, direction: e.target.value as Loan["direction"] })}>
              <option value="lent">Main ne diya — kis ko diya wale khane mein</option>
              <option value="borrowed">Main ne liya — kis se liya wale khane mein</option>
            </select></div>
          <div><label htmlFor="loan-date">Date</label>
            <input id="loan-date" type="date" value={loan.date} onChange={(e) => setLoan({ ...loan, date: e.target.value })} /></div>
          <div><label htmlFor="loan-due">Due back (optional, for reminder)</label>
            <input id="loan-due" type="date" value={loan.due} onChange={(e) => setLoan({ ...loan, due: e.target.value })} /></div>
          <div><label htmlFor="loan-note">Reason (optional)</label>
            <input id="loan-note" value={loan.note} onChange={(e) => setLoan({ ...loan, note: e.target.value })} placeholder="e.g. hostel fees, emergency" /></div>
          <div className="sm:col-span-2">
            <span className="mb-1 block text-[13px] font-bold text-[#16213a]">Cash ya Online</span>
            <ModeToggle account={loan.account ?? "Cash"}
              onCash={() => setLoan({ ...loan, account: "Cash" })}
              onOnline={() => setLoan({ ...loan, account: st.accounts.find((a) => !isCashAccount(a)) ?? "Bank" })} />
          </div>
          {payMode(loan.account ?? "Cash") === "Online" && (
            <div className="sm:col-span-2">
              <AccountPicker ctx={ctx} id="loan-acc" label="Account" value={loan.account ?? "Bank"}
                onChange={(account) => setLoan({ ...loan, account })} onlineOnly />
            </div>
          )}
          <button type="submit" className={`${btnPrimary} justify-center sm:col-span-2`}>{loan.id ? "Save loan" : "Record loan"}</button>
        </form>
      </Section>
    </div>
  );
}

function SplitCalc({ ctx }: { ctx: Ctx }) {
  const { money } = ctx;
  const [total, setTotal] = useState("");
  const [people, setPeople] = useState("2");
  const [tip, setTip] = useState("0");
  const t = Number(total) || 0;
  const n = Math.max(1, Math.floor(Number(people) || 1));
  const withTip = t * (1 + (Number(tip) || 0) / 100);
  const each = withTip / n;
  return (
    <Section title="Split calculator" sub="For the bill at the dhaba, the taxi, or anything shared.">
      <div className="ledger px-6 py-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <div><label htmlFor="split-total">Total bill ({ctx.st.currency})</label><input id="split-total" type="number" min="0" step="any" value={total} onChange={(e) => setTotal(e.target.value)} placeholder="2400" /></div>
          <div><label htmlFor="split-people">People</label><input id="split-people" type="number" min="1" step="1" value={people} onChange={(e) => setPeople(e.target.value)} /></div>
          <div><label htmlFor="split-tip">Tip / extra %</label><input id="split-tip" type="number" min="0" step="any" value={tip} onChange={(e) => setTip(e.target.value)} /></div>
        </div>
        <div className="mt-5 text-center">
          <p className="text-sm font-semibold text-[var(--dim)]">Each person pays</p>
          <p className="money font-display mt-1 text-4xl font-bold">{money(each)}</p>
          <p className="mt-2 text-sm text-[var(--dim)]">{money(withTip)} split between {n} {n === 1 ? "person" : "people"}.</p>
        </div>
        {t > 0 && (
          <button type="button" className={`${btnPrimary} mt-4 w-full justify-center`}
            onClick={() => ctx.openEntry({ ...newTx(ctx.st), title: "Shared bill (my share)", amount: Math.round(each), category: "Other", note: `Split ${money(withTip)} between ${n}` })}>
            <Scale size={16} />Log my share as an expense
          </button>
        )}
      </div>
    </Section>
  );
}

function Help({ ctx }: { ctx: Ctx }) {
  const steps: { title: string; body: string; view: View; cta: string }[] = [
    { title: "1. Add an expense", body: "Tap the + button. Write what it was, how much it cost, and whether you paid cash or by card. The dashboard figures update on their own.", view: "entries", cta: "Go to Entries" },
    { title: "2. Add income", body: "Use the same + button and tap Income at the top. Your regular monthly income is set in Settings. Log anything extra, like a gig payment, as an entry.", view: "settings", cta: "Open Settings" },
    { title: "3. Set budgets", body: "Budgets give every part of your income a job: food, transport, bills, subscriptions, savings. The bar turns amber near the limit and red over it.", view: "budgets", cta: "Go to Budgets" },
    { title: "4. Track subscriptions", body: "Add Netflix, Spotify or any monthly charge. Its original logo appears on its own. Add the renewal day from your statement, and set bank fee and tax rates in Settings if your bank charges them.", view: "subscriptions", cta: "Go to Subscriptions" },
    { title: "5. Log mess meals", body: "Each meal you eat in the mess goes in the Mess section with its price. The month totals itself, your advance is subtracted, and the amount to pay next month is shown automatically.", view: "mess", cta: "Go to Mess" },
    { title: "6. Log laundry per piece", body: "Set your per-piece rate in Settings. In the Laundry section, pick the date and the number of pieces. The cost is worked out and added to your expenses.", view: "laundry", cta: "Go to Laundry" },
    { title: "7. Review each night", body: "At night, add everything you spent that day with the + button, then open Today's Spending to check the total against your daily limit. You can copy the day as text if you want to send it to someone.", view: "today", cta: "Go to Today's Spending" },
    { title: "8. Plan bills", body: "Rent, fees, anything with a due date goes in Bills & Plan. When you mark a bill paid, the expense is written for you.", view: "bills", cta: "Go to Bills" },
    { title: "9. Read your reports", body: "Reports shows where money went by category, the last 6 months, and your biggest expenses. Download a CSV or a report sheet any time.", view: "reports", cta: "Go to Reports" },
  ];
  return (
    <div>
      <div className="mb-3 flex items-center gap-3">
        <Logo size={48} />
        <div>
          <p className="font-display text-xl font-bold leading-none">RozKhata</p>
          <p className="mt-1 text-xs font-semibold text-[var(--dim)]">Roz ka hisaab, saaf nazar</p>
        </div>
      </div>
      <Section title="How to use RozKhata" sub="Short version. You type everything in yourself; the app does not connect to your bank.">
        <div className="ledger px-6 py-2">
          {steps.filter((s) => (s.view !== "mess" || ctx.st.messEnabled) && (s.view !== "laundry" || ctx.st.laundryEnabled)).map((s) => (
            <div key={s.title} className="ledger-row py-4">
              <p className="font-display text-lg font-bold">{s.title}</p>
              <p className="mt-1 max-w-prose text-sm text-[var(--dim)]">{s.body}</p>
              <button type="button" className={`${btnGhost} mt-2.5`} onClick={() => ctx.go(s.view)}>{s.cta}</button>
            </div>
          ))}
        </div>
      </Section>
            <Section title="About RozKhata">
        <div className="ledger flex items-start gap-4 px-6 py-4">
          <Logo size={56} />
          <div className="text-sm leading-6">
            <p className="font-display text-xl font-bold leading-none">RozKhata</p>
            <p className="mt-1 font-semibold text-[var(--dim)]">Roz ka hisaab, saaf nazar</p>
            <p className="mt-2">© 2026 Muhammad Talha. All rights reserved.</p>
            <p className="text-[var(--dim)]">Signature RK-MT-2026-001</p>
          </div>
        </div>
      </Section>
      <Section title="About your data">
        <div className="ledger px-6 py-4 text-sm leading-6">
          <p>Your entries are saved in this app, not in your browser, and every save is checked before it is stored. Deleting asks first, and you can undo it. Settings has a backup download if you want a copy of the whole ledger as a file.</p>
          <p className="mt-2">Nothing here connects to your bank. Balances are only right if you write things down, and the subscription tax figures are estimates until your bank statement confirms them.</p>
          <p className="mt-2 font-semibold">RozKhata — Roz ka hisaab, saaf nazar.<br />© 2026 Muhammad Talha. All rights reserved. RK-MT-2026-001</p>
        </div>
      </Section>
      <Section title="How the monthly plan works">
        <div className="ledger px-6 py-4 text-sm leading-6">
          <p>Income is {ctx.money(ctx.st.income)} a month.{ctx.st.bankKeep > 0 ? ` Keep ${ctx.money(ctx.st.bankKeep)} in the bank account for subscriptions.` : ""}{ctx.st.cashWithdraw > 0 ? ` Take out ${ctx.money(ctx.st.cashWithdraw)} in cash for daily spending.` : ""} Change these any time in Settings.</p>
          <p className="mt-2">Safe to spend today is what is left after subscriptions and bills, divided by the days remaining in the month. One heavy day shows up straight away instead of catching you at month end.</p>
        </div>
      </Section>
    </div>
  );
}

function SettingsView({ ctx }: { ctx: Ctx }) {
  const { st } = ctx;
  const [form, setForm] = useState<Settings>(st);
  const [newAccount, setNewAccount] = useState("");
  const [newCountry, setNewCountry] = useState("");
  const [newCurrency, setNewCurrency] = useState("PKR");
  const [customCurrency, setCustomCurrency] = useState("");
  const [cataloguePick, setCataloguePick] = useState("");
  const [catalogueQ, setCatalogueQ] = useState("");
  const [dupCheck, setDupCheck] = useState<{ found: number; details: string[]; removed: number } | null>(null);
  const set = (patch: Partial<Settings>) => setForm((f) => ({ ...f, ...patch }));
  const num = (v: string) => Number(v) || 0;
  const saveAll = (e: FormEvent) => {
    e.preventDefault();
    ctx.update((s) => ({ ...s, settings: { ...form, guideSeen: true,
      accounts: s.settings.accounts,
      accountCurrencies: s.settings.accountCurrencies,
      accountCountries: s.settings.accountCountries,
      theme: s.settings.theme } }), "Settings saved");
  };
  const downloadBackup = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ _app: "RozKhata", _tagline: "Roz ka hisaab, saaf nazar", _copyright: "© 2026 Muhammad Talha. All rights reserved.", _signature: "RK-MT-2026-001", _logo_svg: LOGO_SVG, ...ctx.state }, null, 2)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url; a.download = "rozkhata-backup.json"; a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div>
      <Section title="Settings" sub="Your name, income, currency and accounts. Change anything and tap Save settings.">
        <form onSubmit={saveAll} className="ledger grid gap-3 px-6 py-4 sm:grid-cols-2">
          <div><label htmlFor="set-profile">Your name</label><input id="set-profile" value={form.profileName} onChange={(e) => set({ profileName: e.target.value })} placeholder="Your name" /></div>
          <div><label htmlFor="set-workspace">Ledger name</label><input id="set-workspace" value={form.workspaceName} onChange={(e) => set({ workspaceName: e.target.value })} placeholder="e.g. My Ledger" /></div>
          <div><label htmlFor="set-income">Monthly income</label><input id="set-income" type="number" min="0" step="any" value={form.income || ""} onChange={(e) => set({ income: num(e.target.value) })} /></div>
          <div><label htmlFor="set-daily">Normal daily spending limit</label><input id="set-daily" type="number" min="0" step="any" value={form.dailyLimit || ""} onChange={(e) => set({ dailyLimit: num(e.target.value) })} /></div>
          <div><label htmlFor="set-currency">Currency code</label><input id="set-currency" value={form.currency} onChange={(e) => set({ currency: e.target.value.toUpperCase().slice(0, 4) })} placeholder="PKR" /></div>
          <div><label htmlFor="set-country">Country</label><input id="set-country" value={form.country ?? ""} onChange={(e) => set({ country: e.target.value })} placeholder="e.g. Pakistan" /></div>
          <div><label htmlFor="set-bank">Keep in bank for subscriptions</label><input id="set-bank" type="number" min="0" step="any" value={form.bankKeep || ""} onChange={(e) => set({ bankKeep: num(e.target.value) })} /></div>
          <div><label htmlFor="set-cash">Cash to withdraw each month</label><input id="set-cash" type="number" min="0" step="any" value={form.cashWithdraw || ""} onChange={(e) => set({ cashWithdraw: num(e.target.value) })} /></div>
          <div><label htmlFor="set-laundry-rate">Laundry rate per piece ({form.currency})</label><input id="set-laundry-rate" type="number" min="0" step="any" value={form.laundryRate || ""} onChange={(e) => set({ laundryRate: num(e.target.value) })} placeholder="40" /></div>
          <div><label htmlFor="set-laundry-est">Laundry monthly estimate (for comparison only) ({form.currency})</label><input id="set-laundry-est" type="number" min="0" step="any" value={form.laundryEstimate || ""} onChange={(e) => set({ laundryEstimate: num(e.target.value) })} placeholder="1000" /></div>
          <div><label htmlFor="set-filer">Tax on international payments</label>
            <select id="set-filer" value={form.filer ? "filer" : "non"} onChange={(e) => set({ filer: e.target.value === "filer", tax236yPct: e.target.value === "filer" ? 0.5 : 1 })}>
              <option value="non">Non-filer, 1%</option>
              <option value="filer">Filer, 0.5%</option>
            </select></div>
          <div><label htmlFor="set-fee">Bank foreign fee %</label><input id="set-fee" type="number" min="0" step="any" value={form.hblFeePct} onChange={(e) => set({ hblFeePct: num(e.target.value) })} /></div>
          <div><label htmlFor="set-taxfee">Tax on that fee %</label><input id="set-taxfee" type="number" min="0" step="any" value={form.taxOnFeePct} onChange={(e) => set({ taxOnFeePct: num(e.target.value) })} /></div>
          <div className="sm:col-span-2">
            <p className="text-sm font-bold">Optional modules</p>
            <p className="mt-0.5 text-sm text-[var(--dim)]">Mess and laundry tracking suit hostel life; turn either off and it disappears from the app. Your records are kept if you turn it back on.</p>
            <label className="mt-2 flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" style={{ width: 18 }} className="h-[18px]" checked={form.messEnabled} onChange={(e) => set({ messEnabled: e.target.checked })} />
              Mess tracker (meals settled monthly)
            </label>
            <label className="mt-2 flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" style={{ width: 18 }} className="h-[18px]" checked={form.laundryEnabled} onChange={(e) => set({ laundryEnabled: e.target.checked })} />
              Laundry log (charged per piece)
            </label>
          </div>
          <button type="submit" className={`${btnPrimary} justify-center py-3 sm:col-span-2`}>Save settings</button>
        </form>
      </Section>

      <Section title="Colours" sub="Make it your way. Changes apply at once and stay saved.">
        {(() => {
          const theme: ThemeChoice = { ...DEFAULT_THEME, ...(st.theme ?? {}) };
          const setTheme = (patch: Partial<ThemeChoice>, msg = "Colours updated") =>
            ctx.update((prev) => ({ ...prev, settings: { ...prev.settings, theme: { ...DEFAULT_THEME, ...(prev.settings.theme ?? {}), ...patch } } }), msg);
          const warnings: string[] = [];
          if (contrast(theme.header, readableOn(theme.header)) < 4.5) warnings.push("Header colour is hard to read text on — the text colour was adjusted automatically, but a darker or lighter header will read better.");
          if (contrast(theme.accent, readableOn(theme.accent)) < 4.5) warnings.push("Button colour is hard to read text on — the text colour was adjusted automatically, but a darker or lighter button colour will read better.");
          if (contrast(theme.green, theme.bg) < 3) warnings.push("Income green is close to the background and may be hard to see.");
          if (contrast(theme.red, theme.bg) < 3) warnings.push("Expense red is close to the background and may be hard to see.");
          const pickers: { key: keyof ThemeChoice; label: string }[] = [
            { key: "header", label: "Header / primary" },
            { key: "bg", label: "Background" },
            { key: "accent", label: "Accent / add button" },
            { key: "green", label: "Income green" },
            { key: "red", label: "Expense red" },
          ];
          return (
            <div className="ledger px-6 py-4">
              <p className="text-sm font-extrabold">Ready presets</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {THEME_PRESETS.map((preset) => (
                  <button key={preset.name} type="button" className={btnGhost}
                    aria-label={`Use ${preset.name} colours`}
                    onClick={() => setTheme(preset.theme, `${preset.name} colours applied`)}>
                    <span aria-hidden="true" className="flex overflow-hidden rounded-full border border-[var(--border)]">
                      <span className="h-4 w-4" style={{ background: preset.theme.header }} />
                      <span className="h-4 w-4" style={{ background: preset.theme.bg }} />
                      <span className="h-4 w-4" style={{ background: preset.theme.accent }} />
                    </span>
                    {preset.name}
                  </button>
                ))}
                <button type="button" className={btnGhost} onClick={() =>
                  ctx.update((prev) => ({ ...prev, settings: { ...prev.settings, theme: undefined } }), "Colours reset to default")}>
                  <RefreshCcw size={15} />Reset to default
                </button>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {pickers.map(({ key, label }) => (
                  <div key={key} className="flex items-center gap-3">
                    <input id={`theme-${key}`} type="color" value={theme[key]} style={{ width: 64 }} className="h-11 shrink-0 p-1"
                      aria-label={`${label} colour`}
                      onChange={(e) => setTheme({ [key]: e.target.value })} />
                    <div>
                      <label htmlFor={`theme-${key}`} className="mb-0">{label}</label>
                      <p className="text-xs font-semibold uppercase text-[var(--dim)]">{theme[key]}</p>
                    </div>
                  </div>
                ))}
                <div>
                  <p className="text-[13px] font-bold">Background quick picks</p>
                  <div className="mt-1 flex gap-2">
                    {[["Cream", "#ecdfc4"], ["White", "#ffffff"], ["Dark", "#171a1f"]].map(([name, hex]) => (
                      <button key={name} type="button" className={btnGhost} aria-label={`${name} background`}
                        onClick={() => setTheme({ bg: hex })}>
                        <span aria-hidden="true" className="h-4 w-4 rounded-full border border-[var(--border)]" style={{ background: hex }} />
                        {name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {warnings.length > 0 && (
                <div className="mt-3 rounded-lg bg-[var(--surface-alt)] px-3 py-2" role="alert">
                  {warnings.map((w) => <p key={w} className="text-sm font-semibold text-[var(--amber)]">{w}</p>)}
                </div>
              )}

              <p className="mt-4 text-sm font-extrabold">Live preview</p>
              <div className="mt-2 overflow-hidden rounded-[var(--radius)] border border-[var(--border)]" style={{ background: theme.bg }}>
                <div className="px-4 py-3" style={{ background: theme.header, color: readableOn(theme.header) }}>
                  <p className="text-xs font-semibold">Balance left</p>
                  <p className="money text-2xl font-extrabold">{ctx.money(ctx.st.income || 10000)}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <span className="money font-extrabold" style={{ color: theme.green }}>+{ctx.money(ctx.st.income || 10000)}</span>
                  <span className="money font-extrabold" style={{ color: theme.red }}>−{ctx.money(ctx.st.dailyLimit || 100)}</span>
                  <span className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-sm font-bold"
                    style={{ background: theme.accent, color: readableOn(theme.accent) }}>
                    <Plus size={15} />Add entry
                  </span>
                </div>
              </div>

              <p className="mt-4 text-sm font-extrabold">Category tile colours</p>
              <p className="text-xs font-semibold text-[var(--dim)]">Each category tile takes your colour; the icon adjusts so it stays readable.</p>
              <div className="mt-2 flex flex-col">
                {ctx.state.categories.map((c) => (
                  <div key={c.id} className="ledger-row flex items-center gap-3 py-2">
                    <CategoryMark category={c.name} storedIcon={c.icon} tileColor={c.color} />
                    <span className="flex-1 text-sm font-bold">{c.name}</span>
                    <input type="color" value={c.color} style={{ width: 64 }} className="h-10 shrink-0 p-1" aria-label={`${c.name} tile colour`}
                      onChange={(e) => ctx.update((prev) => ({
                        ...prev,
                        categories: prev.categories.map((x) => x.id === c.id ? { ...x, color: e.target.value } : x),
                      }), `${c.name} colour updated`)} />
                  </div>
                ))}
                {ctx.state.categories.length === 0 && <p className="py-2 text-sm text-[var(--dim)]">No categories yet — add one in Budgets.</p>}
              </div>
            </div>
          );
        })()}
      </Section>

      <Section title="Accounts" sub="Cash is physical cash. Every bank, wallet and card is Online. Pick from Pakistani, Indian and international banks and wallets, or add your own.">
        <div className="ledger px-6 py-4">
          <div className="flex flex-wrap gap-2">
            {st.accounts.map((a) => (
              <span key={a} className="flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-alt)] py-1 pl-1 pr-2.5 text-sm font-semibold text-[var(--text)]">
                <BrandMark name={a} size={24} />
                {a}
                <span className="text-xs font-bold text-[var(--dim)]">{payMode(a)} · {accountCurrency(st, a)}{st.accountCountries?.[a] ? ` · ${st.accountCountries[a]}` : ""}</span>
                {st.accounts.length > 1 && (
                  <button type="button" aria-label={`Remove account ${a}`} className="text-[var(--dim)]"
                    onClick={() => ctx.askDelete(`Remove the "${a}" account? Past entries keep its name.`, () =>
                      ctx.update((prev) => ({ ...prev, settings: { ...prev.settings, accounts: prev.settings.accounts.filter((x) => x !== a) } }), "Account removed"))}>
                    <X size={14} />
                  </button>
                )}
              </span>
            ))}
          </div>
          <p className="mt-3 text-sm text-[var(--dim)]">
            Amounts in a currency other than {st.currency} stay in that currency and are not added into {st.currency} totals — no exchange rate is ever guessed.
          </p>

          <div className="mt-4 border-t border-[var(--border)] pt-4">
            <p className="text-sm font-extrabold">Add a bank or wallet</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
              <input aria-label="Search banks and wallets" value={catalogueQ} onChange={(e) => setCatalogueQ(e.target.value)}
                placeholder="Search, e.g. Meezan, Easypaisa, HDFC, Chase" />
              <select aria-label="Choose a bank or wallet to add" value={cataloguePick} onChange={(e) => setCataloguePick(e.target.value)}>
                <option value="">Choose bank / wallet…</option>
                {ACCOUNT_GROUPS.map((g) => {
                  const opts = g.options.filter((o) => !st.accounts.includes(o.name) &&
                    (!catalogueQ.trim() || o.name.toLowerCase().includes(catalogueQ.trim().toLowerCase()) || o.country.toLowerCase().includes(catalogueQ.trim().toLowerCase())));
                  if (opts.length === 0) return null;
                  return (
                    <optgroup key={g.label} label={g.label}>
                      {opts.map((o) => <option key={o.name} value={o.name}>{o.name} ({o.country} · {o.currency})</option>)}
                    </optgroup>
                  );
                })}
              </select>
              <button type="button" className={btnPrimary} disabled={!cataloguePick} onClick={() => {
                const found = ACCOUNT_GROUPS.flatMap((g) => g.options).find((o) => o.name === cataloguePick);
                if (!found || st.accounts.includes(found.name)) return;
                ctx.update((prev) => ({
                  ...prev,
                  settings: {
                    ...prev.settings,
                    accounts: [...prev.settings.accounts, found.name],
                    accountCurrencies: { ...(prev.settings.accountCurrencies ?? {}), [found.name]: found.currency },
                    accountCountries: { ...(prev.settings.accountCountries ?? {}), [found.name]: found.country },
                  },
                }), `${found.name} account added`);
                setCataloguePick("");
              }}><Plus size={15} />Add</button>
            </div>
            {cataloguePick && (
              <p className="mt-2 flex items-center gap-2 text-sm font-semibold">
                <BrandMark name={cataloguePick} size={28} /> {cataloguePick}
                <span className="text-[var(--dim)]">{matchBrand(cataloguePick) ? "original logo" : "letter mark (no logo in the open set)"}</span>
              </p>
            )}
          </div>

          <div className="mt-4 border-t border-[var(--border)] pt-4">
            <p className="text-sm font-extrabold">Add your own bank or account</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <div>
                <label htmlFor="new-acc-name">Account / bank name</label>
                <div className="flex items-center gap-2">
                  <BrandMark name={newAccount || "?"} size={36} />
                  <input id="new-acc-name" value={newAccount} onChange={(e) => setNewAccount(e.target.value)} placeholder="e.g. My Bank, JazzCash, Wise" />
                </div>
              </div>
              <div><label htmlFor="new-acc-country">Country</label>
                <input id="new-acc-country" value={newCountry} onChange={(e) => setNewCountry(e.target.value)} placeholder="e.g. Pakistan, India, UAE" /></div>
              <div><label htmlFor="new-acc-currency">Currency</label>
                <select id="new-acc-currency" value={newCurrency} onChange={(e) => setNewCurrency(e.target.value)}>
                  {CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  <option value="custom">Other currency…</option>
                </select></div>
              {newCurrency === "custom" && (
                <div><label htmlFor="new-acc-custom-currency">Currency code</label>
                  <input id="new-acc-custom-currency" value={customCurrency} maxLength={4}
                    onChange={(e) => setCustomCurrency(e.target.value.toUpperCase().replace(/[^A-Z]/g, ""))} placeholder="e.g. BDT" /></div>
              )}
            </div>
            <button type="button" className={`${btnPrimary} mt-3`} onClick={() => {
              const name = newAccount.trim();
              const currency = newCurrency === "custom" ? customCurrency.trim() : newCurrency;
              if (!name || st.accounts.includes(name) || !currency) return;
              ctx.update((prev) => ({
                ...prev,
                settings: {
                  ...prev.settings,
                  accounts: [...prev.settings.accounts, name],
                  accountCurrencies: { ...(prev.settings.accountCurrencies ?? {}), [name]: currency },
                  accountCountries: { ...(prev.settings.accountCountries ?? {}), ...(newCountry.trim() ? { [name]: newCountry.trim() } : {}) },
                },
              }), `${name} account added`);
              setNewAccount(""); setNewCountry(""); setCustomCurrency("");
            }}><Plus size={15} />Add my account</button>
          </div>
        </div>
      </Section>

      <Section title="Your data">
        <div className="ledger flex flex-col gap-3 px-6 py-4">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm">Check for duplicate entries, subscriptions, bills, loans and accounts. Only exact copies count, and one copy always stays.</p>
              <button type="button" className={btnGhost} onClick={() => {
                const report = findDuplicates(ctx.state);
                setDupCheck({ found: report.found, details: report.details, removed: 0 });
              }}><Search size={15} />Check duplicates</button>
            </div>
            {dupCheck && (
              <div className="mt-2 text-sm" role="status">
                {dupCheck.removed > 0
                  ? <p className="font-semibold text-[var(--green)]">{dupCheck.removed} duplicate{dupCheck.removed === 1 ? "" : "s"} removed. One copy of each is still in the ledger.</p>
                  : dupCheck.found === 0
                    ? <p className="font-semibold text-[var(--green)]">No duplicates found. Nothing was removed.</p>
                    : (
                      <>
                        <p className="font-semibold text-[var(--red)]">{dupCheck.found} duplicate{dupCheck.found === 1 ? "" : "s"} found:</p>
                        <ul className="mt-1 list-disc pl-5 text-[var(--dim)]">
                          {dupCheck.details.map((d, i) => <li key={`${d}-${i}`}>{d}</li>)}
                        </ul>
                        <button type="button" className={`${btnPrimary} mt-2`} onClick={() => {
                          const report = findDuplicates(ctx.state);
                          ctx.update(() => report.cleaned, `${report.found} duplicates removed`);
                          setDupCheck({ found: report.found, details: report.details, removed: report.found });
                        }}>Remove {dupCheck.found} duplicate{dupCheck.found === 1 ? "" : "s"}</button>
                      </>
                    )}
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
            <p className="text-sm">Download a backup of the whole ledger as a file.</p>
            <button type="button" className={btnGhost} onClick={downloadBackup}><Download size={15} />Download backup</button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
            <p className="text-sm">Restore from a backup file (JSON downloaded from here). This replaces the current ledger.</p>
            <label className={`${btnGhost} cursor-pointer`}>
              <Download size={15} />Restore backup
              <input type="file" accept="application/json,.json" className="hidden" aria-label="Restore backup file"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (!file) return;
                  void file.text().then((text) => {
                    try {
                      const parsed = JSON.parse(text) as Record<string, unknown>;
                      if (typeof parsed !== "object" || parsed === null || !("settings" in parsed) || !Array.isArray(parsed["transactions"])) {
                        throw new Error("shape");
                      }
                      const restored = normalize(parsed);
                      ctx.askDelete("Restore this backup? It replaces everything currently in the ledger.", () =>
                        ctx.update(() => restored, "Backup restored"));
                    } catch {
                      ctx.askDelete("That file is not a RozKhata backup, so nothing was changed. Tap delete to dismiss.", () => undefined);
                    }
                  });
                }} />
            </label>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
            <p className="text-sm">Start fresh. This clears everything and gives you a blank ledger with no figures filled in. Useful for a new person or a new year.</p>
            <button type="button" className={btnDanger} onClick={() =>
              ctx.askDelete("Start fresh? This deletes ALL entries, budgets, subscriptions, mess and laundry records, bills, goals and loans, and resets name, income and rates. Download a backup first if you might want them back.", () => {
                ctx.update(() => blankState(), "Fresh ledger started");
                ctx.go("dashboard");
              })}>
              <RefreshCcw size={15} />Reset / start fresh
            </button>
          </div>
        </div>
      </Section>

      <Section title="Activity log" sub="The last changes made in this ledger, newest first.">
        {ctx.state.activity.length === 0
          ? <Empty text="No changes recorded yet. Add or edit anything and it will be listed here." />
          : (
            <div className="ledger px-6">
              {ctx.state.activity.slice(0, 20).map((a) => (
                <div key={a.id} className="ledger-row flex items-center justify-between py-2.5 text-sm">
                  <span>{a.text}</span>
                  <span className="text-xs text-[var(--dim)]">{new Date(a.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                </div>
              ))}
            </div>
          )}
      </Section>
    </div>
  );
}

/* Friendly recovery if anything unexpected breaks while rendering. */
class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  override componentDidCatch(error: unknown) { console.error("[RozKhata RK-MT-2026-001] render error", error); }
  override render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 px-6 text-center">
        <Logo size={52} />
        <p className="font-display text-xl font-bold">Something went wrong on this screen.</p>
        <p className="max-w-sm text-sm text-[var(--dim)]">Your saved entries are fine. This screen just failed to load, so reload the page.</p>
        <button type="button" className={btnPrimary} onClick={() => window.location.reload()}>Reload RozKhata</button>
      </div>
    );
  }
}
export function App() {
  return <ErrorBoundary><AppInner /></ErrorBoundary>;
}
