import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
export const drafts = sqliteTable("drafts", {
  owner: text("owner").primaryKey(),
  data: text("data").notNull(),
  updatedAt: text("updated_at").notNull(),
});
export const profiles = sqliteTable("profiles", {
  owner: text("owner").primaryKey(),
  data: text("data").notNull(),
  updatedAt: text("updated_at").notNull(),
});
export const citizens = sqliteTable("citizens", {
  id: text("id").primaryKey(),
  phone: text("phone").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  createdAt: text("created_at").notNull(),
});
export const sessions = sqliteTable("citizen_sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: text("user_id").notNull().references(()=>citizens.id),
  expiresAt: integer("expires_at").notNull(),
});
export const authAttempts = sqliteTable("auth_attempts", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  expiresAt: integer("expires_at").notNull(),
});
export const answerCache = sqliteTable("answer_cache", {
  key: text("key").primaryKey(),
  data: text("data").notNull(),
  createdAt: integer("created_at").notNull(),
  expiresAt: integer("expires_at").notNull(),
});
