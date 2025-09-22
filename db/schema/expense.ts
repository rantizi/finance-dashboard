import { pgTable, serial, text, integer, decimal, timestamp, varchar } from "drizzle-orm/pg-core";
import { user } from "./auth";

export const expense = pgTable("expense", {
  id: serial("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  date: timestamp("date").notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  vendor: varchar("vendor", { length: 255 }).notNull(),
  categoryId: integer("category_id").notNull(),
  paymentMethod: varchar("payment_method", { length: 50 }).notNull(),
  description: text("description"),
  receiptPath: varchar("receipt_path", { length: 500 }),
  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull(),
});

export const expenseCategory = pgTable("expense_category", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  createdAt: timestamp("created_at")
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .notNull(),
});