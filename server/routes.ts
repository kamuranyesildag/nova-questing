import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Set up Replit Auth
  await setupAuth(app);
  registerAuthRoutes(app);

  // Helper middleware to get authenticated user ID
  // Note: Replit Auth populates req.user.claims.sub with the user ID
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  // --- Profiles ---

  app.get(api.profiles.me.path, requireAuth, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const profile = await storage.getProfile(userId);
    if (!profile) {
      return res.status(404).json({ message: "Profil bulunamadı. Lütfen oluşturun." });
    }
    res.json(profile);
  });

  app.post(api.profiles.create.path, requireAuth, async (req: any, res) => {
    const userId = req.user.claims.sub;
    
    // Check if profile exists
    const existing = await storage.getProfile(userId);
    if (existing) {
      return res.status(400).json({ message: "Profil zaten mevcut." });
    }

    try {
      const input = api.profiles.create.input.parse(req.body);
      
      // Check if username taken
      const taken = await storage.getProfileByUsername(input.username);
      if (taken) {
        return res.status(400).json({ message: "Bu kullanıcı adı alınmış.", field: "username" });
      }

      const profile = await storage.createProfile({
        ...input,
        userId,
        points: 0,
        level: 1,
        title: "Çaylak",
        avatarFrame: "default",
        isAdmin: false
      });
      res.status(201).json(profile);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ message: err.errors[0].message });
      } else {
        res.status(500).json({ message: "Internal Server Error" });
      }
    }
  });

  app.put(api.profiles.update.path, requireAuth, async (req: any, res) => {
    const userId = req.user.claims.sub;
    try {
      const input = api.profiles.update.input.parse(req.body);
      // Prevent updating immutable fields like points/level directly here if needed
      // But for now we stick to schema
      const updated = await storage.updateProfile(userId, input);
      res.json(updated);
    } catch (err) {
      res.status(400).json({ message: "Invalid input" });
    }
  });

  // --- Tasks ---

  app.get(api.tasks.list.path, requireAuth, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const tasks = await storage.getTasks();
    
    // Need to determine if tasks are completed
    // For daily tasks: completed TODAY?
    // For one_time: completed EVER?
    const todayTasks = await storage.getCompletedTasksToday(userId);
    const allUserTasks = await storage.getUserTasks(userId);
    
    const tasksWithStatus = tasks.map(task => {
      let isCompleted = false;
      if (task.type === 'daily') {
        isCompleted = todayTasks.some(ut => ut.taskId === task.id);
      } else {
        isCompleted = allUserTasks.some(ut => ut.taskId === task.id);
      }
      return { ...task, isCompleted };
    });

    res.json(tasksWithStatus);
  });

  app.post(api.tasks.complete.path, requireAuth, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const taskId = parseInt(req.params.id);

    const task = await storage.getTask(taskId);
    if (!task) return res.status(404).json({ message: "Görev bulunamadı" });

    // Check completion status
    if (task.type === 'one_time') {
      const existing = await storage.getUserTask(userId, taskId);
      if (existing) return res.status(400).json({ message: "Bu görev zaten tamamlandı." });
    } else if (task.type === 'daily') {
      const today = await storage.getCompletedTasksToday(userId);
      const existing = today.find(ut => ut.taskId === taskId);
      if (existing) return res.status(400).json({ message: "Bu görev bugün zaten yapıldı." });
    }

    // Complete task
    await storage.completeTask({ userId, taskId });

    // Award points
    const profile = await storage.getProfile(userId);
    if (!profile) return res.status(404).json({ message: "Profil bulunamadı" });

    const newPoints = profile.points + task.pointsReward;
    
    // Level Logic: Level 1 starts at 0. Level 2 at 100, Level 3 at 300...
    // Simple logic: Level = floor(points / 100) + 1
    const newLevel = Math.floor(newPoints / 100) + 1;

    await storage.updateProfile(userId, { points: newPoints, level: newLevel });

    res.json({ 
      message: `Tebrikler! ${task.pointsReward} puan kazandın!`, 
      newPoints, 
      newLevel 
    });
  });

  // --- Shop ---

  app.get(api.shop.list.path, requireAuth, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const items = await storage.getShopItems();
    const purchases = await storage.getPurchases(userId);

    const itemsWithStatus = items.map(item => ({
      ...item,
      isOwned: purchases.some(p => p.itemId === item.id)
    }));

    res.json(itemsWithStatus);
  });

  app.post(api.shop.buy.path, requireAuth, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const itemId = parseInt(req.params.id);

    const item = await storage.getItem(itemId);
    if (!item) return res.status(404).json({ message: "Ürün bulunamadı" });

    const purchases = await storage.getPurchases(userId);
    if (purchases.some(p => p.itemId === itemId)) {
      return res.status(400).json({ message: "Bu ürüne zaten sahipsin." });
    }

    const profile = await storage.getProfile(userId);
    if (!profile) return res.status(404).json({ message: "Profil bulunamadı" });

    if (profile.points < item.cost) {
      return res.status(400).json({ message: "Yetersiz puan." });
    }

    // Deduct points
    const remainingPoints = profile.points - item.cost;
    await storage.updateProfile(userId, { points: remainingPoints });

    // Create purchase
    await storage.createPurchase({ userId, itemId });

    res.json({ message: `${item.name} satın alındı!`, remainingPoints });
  });

  // --- Leaderboard ---

  app.get(api.leaderboard.list.path, async (req, res) => {
    const leaders = await storage.getLeaderboard();
    res.json(leaders);
  });

  // Seeding Data (Simple check)
  const existingTasks = await storage.getTasks();
  if (existingTasks.length === 0) {
    console.log("Seeding Database...");
    await storage.createTask({
      title: "Giriş Yap",
      description: "Bugün uygulamaya giriş yaptın.",
      pointsReward: 10,
      type: "daily",
      icon: "log-in"
    });
    await storage.createTask({
      title: "10 Satır Kod Yaz",
      description: "Bugün en az 10 satır kod yazdım.",
      pointsReward: 50,
      type: "daily",
      icon: "code"
    });
    await storage.createTask({
      title: "Bir Sensör Tanı",
      description: "Yeni bir sensörün çalışma prensibini öğrendim.",
      pointsReward: 30,
      type: "daily",
      icon: "cpu"
    });
    await storage.createTask({
      title: "İlk Proje",
      description: "İlk projenizi tamamlayın.",
      pointsReward: 500,
      type: "one_time",
      icon: "rocket"
    });

    await storage.createShopItem({
      name: "Altın Çerçeve",
      description: "Profil resmin için havalı bir altın çerçeve.",
      type: "frame",
      cost: 500,
      assetUrl: "border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.5)]" // Tailwind classes as assetUrl for simplicity
    });
    await storage.createShopItem({
      name: "Robotik Ustası",
      description: "Bu unvanı profilinde taşı.",
      type: "title",
      cost: 1000,
      assetUrl: "Robotik Ustası"
    });
    await storage.createShopItem({
      name: "Neon Çerçeve",
      description: "Siberpunk tarzı neon yeşil çerçeve.",
      type: "frame",
      cost: 300,
      assetUrl: "border-[#39ff14] shadow-[0_0_10px_#39ff14]"
    });
  }

  return httpServer;
}
