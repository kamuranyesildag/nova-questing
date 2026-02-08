import { pgTable, text, serial, integer, boolean, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Export auth models so they are available
export * from "./models/auth";
import { users } from "./models/auth";

// Profiles table (extends basic auth user with game data)
export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  username: text("username").notNull().unique(), // Gamer tag
  points: integer("points").default(0).notNull(),
  level: integer("level").default(1).notNull(),
  title: text("title").default("Çaylak").notNull(),
  avatarFrame: text("avatar_frame").default("default").notNull(),
  bio: text("bio"),
  isAdmin: boolean("is_admin").default(false).notNull(),
  lastLoginDate: timestamp("last_login_date"),
});

// Tasks (Daily or One-time)
export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  pointsReward: integer("points_reward").notNull(),
  type: text("type", { enum: ["daily", "one_time"] }).notNull(),
  icon: text("icon").default("star"), // Icon name from lucide-react
});

// User Completed Tasks
export const userTasks = pgTable("user_tasks", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  taskId: integer("task_id").notNull().references(() => tasks.id),
  completedAt: timestamp("completed_at").defaultNow().notNull(),
});

// Shop Items
export const shopItems = pgTable("shop_items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").notNull(),
  type: text("type", { enum: ["frame", "title"] }).notNull(),
  cost: integer("cost").notNull(),
  assetUrl: text("asset_url").notNull(), // CSS class or URL
});

// Purchases
export const purchases = pgTable("purchases", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id),
  itemId: integer("item_id").notNull().references(() => shopItems.id),
  purchasedAt: timestamp("purchased_at").defaultNow().notNull(),
});

// Relations
export const profilesRelations = relations(profiles, ({ one }) => ({
  user: one(users, {
    fields: [profiles.userId],
    references: [users.id],
  }),
}));

export const userTasksRelations = relations(userTasks, ({ one }) => ({
  user: one(users, {
    fields: [userTasks.userId],
    references: [users.id],
  }),
  task: one(tasks, {
    fields: [userTasks.taskId],
    references: [tasks.id],
  }),
}));

export const purchasesRelations = relations(purchases, ({ one }) => ({
  user: one(users, {
    fields: [purchases.userId],
    references: [users.id],
  }),
  item: one(shopItems, {
    fields: [purchases.itemId],
    references: [shopItems.id],
  }),
}));

// Schemas
export const insertProfileSchema = createInsertSchema(profiles).omit({ id: true, points: true, level: true });
export const insertTaskSchema = createInsertSchema(tasks).omit({ id: true });
export const insertUserTaskSchema = createInsertSchema(userTasks).omit({ id: true, completedAt: true });
export const insertShopItemSchema = createInsertSchema(shopItems).omit({ id: true });
export const insertPurchaseSchema = createInsertSchema(purchases).omit({ id: true, purchasedAt: true });

// Types
export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = z.infer<typeof insertProfileSchema>;
export type Task = typeof tasks.$inferSelect;
export type UserTask = typeof userTasks.$inferSelect;
export type ShopItem = typeof shopItems.$inferSelect;
export type Purchase = typeof purchases.$inferSelect;

// Custom Response Types
export type LeaderboardEntry = {
  username: string;
  points: number;
  level: number;
  title: string;
  avatarFrame: string;
};

export type UserTaskWithDetails = UserTask & {
  task: Task;
};

export type TaskStatus = {
  taskId: number;
  isCompleted: boolean;
  completedAt?: string;
};
