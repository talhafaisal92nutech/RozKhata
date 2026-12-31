CREATE TABLE app_state (
  id INTEGER PRIMARY KEY,
  data TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);
--> statement-breakpoint
DROP TABLE entries;
--> statement-breakpoint
DROP TABLE entry_details;
