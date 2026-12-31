# RozKhata

**Roz ka hisaab, saaf nazar.** A daily expense ledger that keeps cash and
online money in one place, so at the end of the month you can see where
the money actually went.

This is the general version. It starts empty: the first-run setup asks
for your name, country, currency, monthly income and your bank, and the
ledger is yours from there. No sample data is bundled.

## Features

- **Dashboard** — balance, money in and out for the month, daily limit,
  and how much is safe to spend for the rest of the month.
- **Entries** — expenses, income and transfers between accounts, each
  with date, category, account, note and tags. Every payment is marked
  **Cash** or **Online**.
- **Accounts** — Cash plus your own banks and wallets. Bank lists cover
  Pakistan, India and international banks, and you can add your own.
  Accounts can carry their own currency.
- **Budgets** — a monthly limit per category, with bars that warn before
  you cross it.
- **Subscriptions** — monthly charges with renewal day and the account
  they are paid from. When you add one, its brand logo is matched
  automatically (see the note on logos below). Optional bank-fee and
  tax percentages can be set in Settings so the real charged amount is
  estimated, not just the sticker price.
- **Loans (udhaar)** — who you lent to and who you borrowed from, with
  partial repayments tracked until the balance reaches zero.
- **Bills & goals** — upcoming bills with due dates, and savings goals
  with target and saved amounts.
- **Calendar** — spending laid out by day.
- **Reports** — spending by category, the last six months, biggest
  expenses, and CSV / report-sheet downloads.
- **Optional trackers** — a mess (hostel food) tracker with meals,
  monthly totals and advances, and a per-piece laundry tracker. Both
  are off by default; turn them on in Settings if you need them.
- **Colour customisation** — header, background, accent and in/out
  colours can be changed in Settings, with presets and a contrast check
  so text stays readable.
- **Backup** — export and import your whole ledger as JSON, and a
  duplicate check that finds and removes copied entries.
- **Widget** — a small glanceable view of today's spending and the
  month's balance.

## Honest limits

- **Manual entry only.** You type every entry yourself. There is **no
  bank sync**, no statement import and no automatic transaction feed.
- **Brand logos** come from the open-source
  [Simple Icons](https://simpleicons.org) set. Brands that Simple Icons
  does not carry — including Pakistani banks — are shown with a clean
  letter mark in the brand's colour instead of a copied logo.
- **One ledger, one owner.** This is a personal ledger, not shared or
  multi-user accounting. There are no invoices, no double-entry books
  and no tax filing.
- Subscription fee/tax figures are estimates from the percentages you
  enter; the bank statement is the final word.

## Tech

- React 19 + TypeScript, Tailwind CSS 4, Recharts for graphs,
  Lucide icons, Simple Icons for brand marks.
- Server actions in TypeScript with Drizzle ORM over SQLite. The whole
  ledger is one validated JSON document; every save is checked on the
  server (shapes, dates, amount ranges) before it is stored.
- Money logic lives in `client/src/domain.ts` as pure functions,
  separate from the UI in `client/src/App.tsx`.

## Setup and run

RozKhata was built as a Muse Space and uses the `@hatch/space-sdk`
runtime for its server actions, database and widget host. That SDK is
provided by the Muse Spaces platform and is not published on the
public npm registry, so a plain `bun install` outside that platform
will stop at that one dependency. Everything else is standard.

Inside a Muse Space (or with the SDK available):

```bash
bun install
bun run typecheck
bun run build
```

- `client/` — the React app (`client/src/App.tsx` is the main UI,
  `client/src/domain.ts` the money logic, `client/src/brands.tsx` the
  logo matching, `client/src/Widget.tsx` the widget).
- `server/src/actions.ts` — the two actions, `getState` and
  `saveState`, with full server-side validation.
- `server/src/schema.ts` + `drizzle/` — the SQLite schema and
  migrations.
- `space.json` — the Space manifest (name, entry, targets).

To run it as a plain standalone web app you would need to replace the
two SDK actions with your own small API and storage; the client and
domain code carry over unchanged.

## Privacy

Your ledger data stays in the app's own database. This repository
contains no personal data, no sample ledger and no credentials —
`.gitignore` keeps databases and `.env` files out of git.

## Copyright

© 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001.
See [LICENSE](LICENSE). Brand names and logos belong to their owners.
