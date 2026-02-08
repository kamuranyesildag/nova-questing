import { useTasks, useCompleteTask } from "@/hooks/use-tasks";
import { CyberButton } from "@/components/ui/CyberButton";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, Circle, Clock, Loader2, Star, Zap } from "lucide-react";
import confetti from "canvas-confetti";
import { useToast } from "@/hooks/use-toast";

export default function Tasks() {
  const { data: tasks, isLoading } = useTasks();
  const { mutate: completeTask, isPending } = useCompleteTask();
  const { toast } = useToast();

  const handleComplete = (taskId: number, reward: number) => {
    completeTask(taskId, {
      onSuccess: () => {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#39ff14', '#bc13fe', '#ffffff']
        });
        toast({
          title: "Görev Tamamlandı!",
          description: `+${reward} XP kazandın. Harika gidiyorsun!`,
          className: "bg-black border-primary text-primary font-exo"
        });
      },
      onError: (err) => {
        toast({
          title: "Hata",
          description: err.message,
          variant: "destructive"
        });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-primary">
        <Loader2 className="w-10 h-10 animate-spin" />
        <p className="font-exo animate-pulse">Görevler Yükleniyor...</p>
      </div>
    );
  }

  const activeTasks = tasks?.filter(t => !t.isCompleted) || [];
  const completedTasks = tasks?.filter(t => t.isCompleted) || [];

  return (
    <div className="p-4 pt-8 pb-24 space-y-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-black font-orbitron text-white">GÖREVLER</h1>
        <div className="bg-primary/10 px-3 py-1 rounded-full border border-primary/20 flex items-center gap-2">
          <Clock className="w-4 h-4 text-primary" />
          <span className="text-xs font-bold text-primary">Yenilenme: 14s</span>
        </div>
      </div>

      {/* Active Tasks */}
      <div className="space-y-4">
        <h2 className="text-sm text-muted-foreground uppercase tracking-wider font-bold ml-1">Yapılacaklar</h2>
        <AnimatePresence mode="popLayout">
          {activeTasks.map((task) => (
            <motion.div
              key={task.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, x: 50 }}
              className="cyber-card p-5 rounded-2xl group"
            >
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="px-2 py-0.5 rounded bg-primary/20 text-primary text-[10px] font-bold uppercase border border-primary/30">
                      {task.type === 'daily' ? 'Günlük' : 'Tek Seferlik'}
                    </span>
                    <div className="flex items-center gap-1 text-yellow-500 font-bold text-xs">
                      <Star size={12} fill="currentColor" />
                      <span>{task.pointsReward} XP</span>
                    </div>
                  </div>
                  <h3 className="font-bold text-lg leading-tight mb-1 font-exo text-white group-hover:text-primary transition-colors">
                    {task.title}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {task.description}
                  </p>
                </div>
                
                <CyberButton
                  variant="filled"
                  className="h-10 w-10 p-0 rounded-lg flex-shrink-0"
                  onClick={() => handleComplete(task.id, task.pointsReward)}
                  disabled={isPending}
                >
                  <CheckCircle2 size={20} />
                </CyberButton>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {activeTasks.length === 0 && (
          <div className="text-center py-12 bg-white/5 rounded-2xl border-2 border-dashed border-white/10">
            <Zap className="w-12 h-12 text-yellow-500 mx-auto mb-3 opacity-50" />
            <h3 className="text-lg font-bold">Her şey tamam!</h3>
            <p className="text-sm text-muted-foreground">Tüm görevleri bitirdin. Yarın tekrar gel.</p>
          </div>
        )}
      </div>

      {/* Completed History */}
      {completedTasks.length > 0 && (
        <div className="space-y-4 pt-4 border-t border-white/5">
          <h2 className="text-sm text-muted-foreground uppercase tracking-wider font-bold ml-1">Tamamlananlar</h2>
          {completedTasks.map((task) => (
            <div key={task.id} className="p-4 rounded-xl bg-black/20 border border-white/5 flex items-center gap-3 opacity-60">
              <CheckCircle2 className="text-green-500" size={18} />
              <div className="flex-1">
                <h4 className="text-sm font-medium line-through text-muted-foreground">{task.title}</h4>
              </div>
              <span className="text-xs font-mono text-green-500/70">+{task.pointsReward} XP</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
