import { pgTable, serial, text } from "drizzle-orm/pg-core";

export const interestsTable = pgTable("interests", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  emoji: text("emoji").notNull(),
  category: text("category").notNull(),
});

export type Interest = typeof interestsTable.$inferSelect;
