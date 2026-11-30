import { pgTable, text, jsonb, timestamp } from "drizzle-orm/pg-core";

/** Satu baris per bagian presentasi (key = nama bagian, value = JSON tervalidasi di API). */
export const siteContentTable = pgTable("site_content", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type SiteContentRow = typeof siteContentTable.$inferSelect;
