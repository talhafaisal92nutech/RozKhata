/* RozKhata — Roz ka hisaab, saaf nazar. © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001. */
import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { widgetId } from "./spaceTarget";
import { Glance, WidgetFrame } from "./widget-kit";
import { Logo } from "./logo";

/* Glance: safe-to-spend today, from the same saved ledger state. */
export function Widget() {
  const query = useQuery({ queryKey: ["state"], queryFn: () => api.getState({}) });
  let label = "RozKhata";
  let value = "–";
  let caption = "Roz ka hisaab, saaf nazar";
  let rows: { id: string; title: string; detail?: string }[] | undefined;
  if (query.data) {
    try {
      const s = JSON.parse(query.data.data) as {
        settings: { income: number; currency: string; dailyLimit: number; hblFeePct: number; taxOnFeePct: number; tax236yPct: number };
        transactions: { type: string; amount: number; date: string; category: string }[];
        subscriptions: { price: number; active: boolean; local: boolean | null }[];
        bills: { id?: string; name: string; amount: number; due: string; paid: boolean }[];
        messMonths?: { month: string; total: number; advance: number; paid: boolean }[];
      };
      const st = s.settings;
      const today = new Intl.DateTimeFormat("en-CA").format(new Date());
      const month = today.slice(0, 7);
      const dim = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0).getDate();
      const daysLeft = Math.max(1, dim - Number(today.slice(8, 10)) + 1);
      const uplift = (st.hblFeePct * (1 + st.taxOnFeePct / 100) + st.tax236yPct) / 100;
      const subs = s.subscriptions.filter((x) => x.active)
        .reduce((a, x) => a + (x.local === true ? x.price : x.price * (1 + uplift)), 0);
      const spent = s.transactions
        .filter((t) => t.type === "expense" && t.date.startsWith(month) && t.category !== "Subscriptions")
        .reduce((a, t) => a + t.amount, 0);
      const reserveUntil = new Date(`${today}T00:00:00`); reserveUntil.setDate(reserveUntil.getDate() + 31);
      const bills = s.bills.filter((b) => !b.paid && b.due <= reserveUntil.toISOString().slice(0, 10)).reduce((a, b) => a + b.amount, 0);
      const mess = (s.messMonths ?? []).find((x) => x.month === month);
      const messOut = mess ? mess.advance + (mess.paid ? 0 : Math.max(0, Math.max(0, mess.total - mess.advance) - s.bills.filter((b) => !b.paid && b.name.toLowerCase().includes("mess")).reduce((a, b) => a + b.amount, 0))) : 0;
      const remaining = st.income - subs - spent - bills - messOut;
      const safe = Math.min(Math.max(0, remaining / daysLeft), st.dailyLimit > 0 ? st.dailyLimit : Number.MAX_SAFE_INTEGER);
      const fmt = (n: number) => `${st.currency} ${Math.round(n).toLocaleString()}`;
      label = "RozKhata";
      value = fmt(safe);
      caption = "Safe today";
      rows = [
        { id: "income", title: `Income ${fmt(st.income)}` },
        { id: "subs", title: `Subs ${fmt(subs)}` },
        { id: "spent", title: `Spent ${fmt(spent)}` },
        { id: "remaining", title: `Remaining ${fmt(remaining)}` },
        { id: "copyright", title: "© 2026 Muhammad Talha · RK-MT-2026-001" },
      ];
    } catch {
      caption = "Ledger could not be read";
    }
  }
  return (
    <WidgetFrame surface>
      <div data-widget={widgetId ?? "default"} style={{ display: "contents" }}>
        <Glance icon={<Logo size={20} />} label={label} value={value} caption={caption} rows={rows} />
      </div>
    </WidgetFrame>
  );
}
