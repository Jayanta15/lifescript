import { pgTable, text, integer, boolean, serial, timestamp } from "drizzle-orm/pg-core";

export const analyticsSessionsTable = pgTable("analytics_sessions", {
  sessionId: text("session_id").primaryKey(),
  playerHash: text("player_hash").notNull(),
  profile: text("profile").notNull(),
  chapterId: text("chapter_id").notNull(),
  berneGame: text("berne_game").notNull(),
  status: text("status").notNull().default("playing"),
  finalAutonomy: integer("final_autonomy").notNull().default(20),
  turnCount: integer("turn_count").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const analyticsTurnsTable = pgTable("analytics_turns", {
  id: serial("id").primaryKey(),
  sessionId: text("session_id")
    .notNull()
    .references(() => analyticsSessionsTable.sessionId, { onDelete: "cascade" }),
  turnNumber: integer("turn_number").notNull(),
  detectedEgoState: text("detected_ego_state").notNull(),
  autonomyDelta: integer("autonomy_delta").notNull(),
  autonomyAfter: integer("autonomy_after").notNull(),
  scriptBroken: boolean("script_broken").notNull(),
  inputMode: text("input_mode").notNull(),
  wordCount: integer("word_count").notNull(),
  apologyCount: integer("apology_count").notNull(),
  fillerCount: integer("filler_count").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const benchmarkSubscribersTable = pgTable("benchmark_subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  profile: text("profile").notNull(),
  chapterId: text("chapter_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type AnalyticsSessionRow = typeof analyticsSessionsTable.$inferSelect;
export type AnalyticsTurnRow = typeof analyticsTurnsTable.$inferSelect;
export type BenchmarkSubscriberRow = typeof benchmarkSubscribersTable.$inferSelect;
