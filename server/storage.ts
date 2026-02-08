import { db } from "./db";
import { eq, desc, and, gte } from "drizzle-orm";
import { 
  users, profiles, tasks, userTasks, shopItems, purchases,
  type User, type Profile, type Task, type UserTask, type ShopItem, type Purchase,
  type InsertProfile, type InsertTask, type InsertUserTask, type InsertShopItem, type InsertPurchase
} from "@shared/schema";

export interface IStorage {
  // Auth & Profile
  getUser(id: string): Promise<User | undefined>;
  getProfile(userId: string): Promise<Profile | undefined>;
  getProfileByUsername(username: string): Promise<Profile | undefined>;
  createProfile(profile: InsertProfile): Promise<Profile>;
  updateProfile(userId: string, updates: Partial<InsertProfile>): Promise<Profile>;
  
  // Tasks
  getTasks(): Promise<Task[]>;
  getTask(id: number): Promise<Task | undefined>;
  getUserTasks(userId: string): Promise<UserTask[]>;
  getUserTask(userId: string, taskId: number): Promise<UserTask | undefined>;
  getCompletedTasksToday(userId: string): Promise<UserTask[]>;
  completeTask(userTask: InsertUserTask): Promise<UserTask>;
  
  // Shop
  getShopItems(): Promise<ShopItem[]>;
  getItem(id: number): Promise<ShopItem | undefined>;
  getPurchases(userId: string): Promise<Purchase[]>;
  createPurchase(purchase: InsertPurchase): Promise<Purchase>;
  
  // Leaderboard
  getLeaderboard(): Promise<Profile[]>;
  
  // Seeding
  createTask(task: InsertTask): Promise<Task>;
  createShopItem(item: InsertShopItem): Promise<ShopItem>;
}

export class DatabaseStorage implements IStorage {
  // Auth & Profile
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getProfile(userId: string): Promise<Profile | undefined> {
    const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
    return profile;
  }

  async getProfileByUsername(username: string): Promise<Profile | undefined> {
    const [profile] = await db.select().from(profiles).where(eq(profiles.username, username));
    return profile;
  }

  async createProfile(insertProfile: InsertProfile): Promise<Profile> {
    const [profile] = await db.insert(profiles).values(insertProfile).returning();
    return profile;
  }

  async updateProfile(userId: string, updates: Partial<InsertProfile>): Promise<Profile> {
    const [updated] = await db.update(profiles)
      .set(updates)
      .where(eq(profiles.userId, userId))
      .returning();
    return updated;
  }

  // Tasks
  async getTasks(): Promise<Task[]> {
    return await db.select().from(tasks).orderBy(tasks.id);
  }

  async getTask(id: number): Promise<Task | undefined> {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
    return task;
  }

  async getUserTasks(userId: string): Promise<UserTask[]> {
    return await db.select().from(userTasks).where(eq(userTasks.userId, userId));
  }

  async getUserTask(userId: string, taskId: number): Promise<UserTask | undefined> {
    // Get the most recent completion for this task
    const [userTask] = await db.select()
      .from(userTasks)
      .where(and(eq(userTasks.userId, userId), eq(userTasks.taskId, taskId)))
      .orderBy(desc(userTasks.completedAt))
      .limit(1);
    return userTask;
  }

  async getCompletedTasksToday(userId: string): Promise<UserTask[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    return await db.select()
      .from(userTasks)
      .where(
        and(
          eq(userTasks.userId, userId),
          gte(userTasks.completedAt, today)
        )
      );
  }

  async completeTask(insertUserTask: InsertUserTask): Promise<UserTask> {
    const [userTask] = await db.insert(userTasks).values(insertUserTask).returning();
    return userTask;
  }

  // Shop
  async getShopItems(): Promise<ShopItem[]> {
    return await db.select().from(shopItems).orderBy(shopItems.cost);
  }

  async getItem(id: number): Promise<ShopItem | undefined> {
    const [item] = await db.select().from(shopItems).where(eq(shopItems.id, id));
    return item;
  }

  async getPurchases(userId: string): Promise<Purchase[]> {
    return await db.select().from(purchases).where(eq(purchases.userId, userId));
  }

  async createPurchase(insertPurchase: InsertPurchase): Promise<Purchase> {
    const [purchase] = await db.insert(purchases).values(insertPurchase).returning();
    return purchase;
  }

  // Leaderboard
  async getLeaderboard(): Promise<Profile[]> {
    return await db.select()
      .from(profiles)
      .orderBy(desc(profiles.points))
      .limit(100);
  }

  // Seeding
  async createTask(insertTask: InsertTask): Promise<Task> {
    const [task] = await db.insert(tasks).values(insertTask).returning();
    return task;
  }

  async createShopItem(insertItem: InsertShopItem): Promise<ShopItem> {
    const [item] = await db.insert(shopItems).values(insertItem).returning();
    return item;
  }
}

export const storage = new DatabaseStorage();
