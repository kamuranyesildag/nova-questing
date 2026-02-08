import { useProfile } from "@/hooks/use-profile";
import { useTasks } from "@/hooks/use-tasks";
import { LevelBadge } from "@/components/ui/LevelBadge";
import { Progress } from "@/components/ui/progress";
import { motion } from "framer-motion";
import { CheckCircle2, Circle, Flame, Star, Trophy } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: profile } = useProfile();
  const { data: tasks } = useTasks();

  if (!profile) return null;

  // Calculate stats
  const nextLevelPoints = profile.level * 1000;
  const progressPercent = Math.min((profile.points / nextLevelPoints) * 100, 100);
  const completedToday = tasks?.filter(t => t.isCompleted && t.type === 'daily').length || 0;
  const totalDaily = tasks?.filter(t => t.type === 'daily').length || 0;

  return (
    <div className="p-4 space-y-6 pt-8 pb-24">
      {/* Header Profile Section */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h2 className="text-sm text-primary font-bold uppercase tracking-widest font-exo mb-1">Hoş Geldin</h2>
          <h1 className="text-3xl font-black font-orbitron text-white text-glow truncate max-w-[200px]">
            {profile.username}
          </h1>
          <div className="flex items-center gap-2 mt-2">
            <span className="px-2 py-0.5 rounded bg-secondary/20 text-secondary text-xs font-bold border border-secondary/50">
              {profile.title}
            </span>
          </div>
        </div>
        <div className="relative">
          <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary to-secondary p-[2px]">
            <div className="w-full h-full bg-black rounded-[10px] overflow-hidden">
               {/* Avatar placeholder - in real app, use profile.avatarFrame logic */}
               <div className="w-full h-full flex items-center justify-center bg-zinc-900 text-white font-orbitron text-2xl">
                 {profile.username.charAt(0).toUpperCase()}
               </div>
            </div>
          </div>
          <LevelBadge level={profile.level} className="absolute -bottom-2 -right-2" />
        </div>
      </motion.div>

      {/* Level Progress */}
      <div className="bg-white/5 border border-white/10 rounded-2xl p-5 backdrop-blur-md">
        <div className="flex justify-between items-end mb-2">
          <span className="text-sm text-muted-foreground">Seviye İlerlemesi</span>
          <span className="text-primary font-mono font-bold">{profile.points} / {nextLevelPoints} XP</span>
        </div>
        <Progress value={progressPercent} className="h-3 bg-black/50 border border-white/5" indicatorClassName="bg-gradient-to-r from-primary to-emerald-400" />
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-card/50 border border-primary/20 rounded-xl p-4 flex flex-col items-center justify-center text-center gap-2">
          <Flame className="w-8 h-8 text-orange-500 fill-orange-500/20" />
          <div>
            <div className="text-2xl font-bold font-orbitron">{completedToday}/{totalDaily}</div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Günlük Görev</div>
          </div>
        </div>
        <div className="bg-card/50 border border-secondary/20 rounded-xl p-4 flex flex-col items-center justify-center text-center gap-2">
          <Trophy className="w-8 h-8 text-secondary fill-secondary/20" />
          <div>
            <div className="text-2xl font-bold font-orbitron">#{profile.id}</div>
            <div className="text-xs text-muted-foreground uppercase tracking-wider">Sıralama</div>
          </div>
        </div>
      </div>

      {/* Daily Tasks Preview */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-orbitron font-bold text-lg">Günün Görevleri</h3>
          <Link href="/tasks" className="text-xs text-primary hover:underline">Tümünü Gör</Link>
        </div>
        
        <div className="space-y-3">
          {tasks?.slice(0, 3).map((task, idx) => (
            <motion.div 
              key={task.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={`p-4 rounded-xl border flex items-center gap-4 transition-all ${
                task.isCompleted 
                  ? 'bg-black/40 border-white/5 opacity-60' 
                  : 'bg-card border-white/10 hover:border-primary/50'
              }`}
            >
              <div className={`p-2 rounded-lg ${task.isCompleted ? 'bg-white/5 text-muted-foreground' : 'bg-primary/10 text-primary'}`}>
                {task.isCompleted ? <CheckCircle2 size={20} /> : <Circle size={20} />}
              </div>
              <div className="flex-1">
                <h4 className={`font-bold text-sm ${task.isCompleted && 'line-through text-muted-foreground'}`}>{task.title}</h4>
                <div className="flex items-center gap-1 mt-1 text-xs text-yellow-500">
                  <Star size={12} fill="currentColor" />
                  <span>+{task.pointsReward} XP</span>
                </div>
              </div>
            </motion.div>
          ))}
          {(!tasks || tasks.length === 0) && (
            <div className="text-center py-8 text-muted-foreground text-sm">
              Bugün için görev kalmadı!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
