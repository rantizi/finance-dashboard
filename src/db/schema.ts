import { pgTable, serial, varchar, integer, timestamp, numeric } from "drizzle-orm/pg-core";

export const accounts = pgTable("accounts", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull()
});

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull()
});

export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  type: varchar("type", { length: 20 }).notNull(), // "income" | "expense" | "asset" | "investment"
  amount: numeric("amount", { precision: 14, scale: 2 }).notNull(),
  accountId: integer("account_id").notNull(),
  categoryId: integer("category_id"),
  note: varchar("note", { length: 255 }),
  occurredAt: timestamp("occurred_at", { withTimezone: false }).defaultNow()
});
