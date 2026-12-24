import { sqliteTable, integer, text } from 'drizzle-orm/sqlite-core';
export const products = sqliteTable('products', {
  id: text().primaryKey(),
  name: text().notNull(),
  archived: integer({ mode: 'boolean' }).notNull().default(false),
  normalized: text().notNull().unique(),
});
export const events = sqliteTable('events', {
  id: integer().primaryKey(),
  day: text().notNull(),
  product: text().notNull(),
  qty: integer().notNull(),
  price: integer().notNull(),
  market: text({ enum: ['', 'WB', 'Ozon'] }).notNull(),
  commission: integer().notNull(),
  shipping: integer().notNull(),
  ads: integer().notNull(),
  cost: integer().notNull().default(0),
});
