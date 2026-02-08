import { useLeaderboard } from "@/hooks/use-leaderboard";
import { useProfile } from "@/hooks/use-profile";
import { LevelBadge } from "@/components/ui/LevelBadge";
import { motion } from "framer-motion";
import { Crown, Loader2, Shield } from "lucide-react";

export default function Leaderboard() {
  const { data: leaderboard, isLoading } = useLeaderboard();
  const { data: me } = useProfile();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;
  }

  return (
    <div className="p-4 pt-8 pb-24">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-black font-orbitron text-white text-glow">LİDERLİK</h1>
        <p className="text-sm text-primary font-bold tracking-[0.2em] mt-1 uppercase">Deneyap Efsaneleri</p>
      </div>

      <div className="space-y-3">
        {/* Top 3 Podium could go here visually, keeping it list for now for simplicity */}
        
        {leaderboard?.map((entry, idx) => {
          const isMe = entry.username === me?.username;
          const rank = idx + 1;
          
          let rankColor = "text-muted-foreground";
          let borderColor = "border-white/5";
          let Icon = null;

          if (rank === 1) {
            rankColor = "text-yellow-400";
            borderColor = "border-yellow-400/50 shadow-[0_0_15px_rgba(250,204,21,0.2)]";
            Icon = Crown;
          } else if (rank === 2) {
            rankColor = "text-gray-300";
            borderColor = "border-gray-300/50";
          } else if (rank === 3) {
            rankColor = "text-amber-700";
            borderColor = "border-amber-700/50";
          }

          return (
            <motion.div
              key={entry.username}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className={`relative flex items-center p-3 rounded-xl border bg-card/60 backdrop-blur-sm ${borderColor} ${isMe ? 'bg-primary/10 border-primary' : ''}`}
            >
              <div className={`w-8 font-black font-orbitron text-xl text-center mr-3 ${rankColor}`}>
                {rank}
              </div>
              
              <div className="relative mr-3">
                <div className={`w-10 h-10 rounded-lg bg-black flex items-center justify-center text-sm font-bold text-white overflow-hidden border ${isMe ? 'border-primary' : 'border-white/10'}`}>
                  {entry.username.slice(0, 1)}
                </div>
                {Icon && <Icon className="absolute -top-2 -left-1 w-4 h-4 text-yellow-400 transform -rotate-12 drop-shadow-lg" fill="currentColor" />}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className={`font-bold text-sm truncate ${isMe ? 'text-primary' : 'text-white'}`}>
                    {entry.username}
                  </h3>
                  {entry.title !== 'Çaylak' && (
                    <span className="px-1.5 py-0.5 rounded bg-white/5 text-[9px] text-muted-foreground border border-white/5">
                      {entry.title}
                    </span>
                  )}
                </div>
                <div className="text-xs text-muted-foreground">Level {entry.level}</div>
              </div>

              <div className="text-right">
                <div className="font-mono font-bold text-white">{entry.points}</div>
                <div className="text-[10px] text-primary">XP</div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
