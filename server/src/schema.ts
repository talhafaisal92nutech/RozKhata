/* RozKhata — Roz ka hisaab, saaf nazar. © 2026 Muhammad Talha. All rights reserved. Signature: RK-MT-2026-001. */
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

// Single-row JSON document holding the whole ledger state (settings,
// transactions, categories, subscriptions, mess, bills, goals, loans).
// The client owns the shape; the server stores it durably.
export const appState = sqliteTable("app_state", {
  id: integer("id").primaryKey(),
  data: text("data").notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});
