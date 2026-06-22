import { pgTable, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { usersTable } from "./users";

export const matchesTable = pgTable("matches", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  matchedUserId: integer("matched_user_id")
    .notNull()
    .references(() => usersTable.id, { onDelete: "cascade" }),
  matchedAt: timestamp("matched_at").defaultNow().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
});

export type Match = typeof matchesTable.$inferSelect;
