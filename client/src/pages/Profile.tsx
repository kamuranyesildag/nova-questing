import { useProfile } from "@/hooks/use-profile";
import { CyberButton } from "@/components/ui/CyberButton";
import { LevelBadge } from "@/components/ui/LevelBadge";
import { Edit2, Loader2, LogOut, Settings, Share2, Shield } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";

export default function Profile() {
  const { data: profile, isLoading } = useProfile();
  const { logout } = useAuth();

  if (isLoading || !profile) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;
  }

  const stats = [
    { label: "Toplam Puan", value: profile.points },
    { label: "Level", value: profile.level },
    { label: "Başarımlar", value: "0" }, // Placeholder for future feature
  ];

  return (
    <div className="p-4 pt-8 pb-24">
      <div className="relative mb-20">
        {/* Cover Image Placeholder */}
        <div className="h-32 bg-gradient-to-r from-primary/20 via-purple-900/40 to-primary/20 rounded-2xl border border-white/10 overflow-hidden relative">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-30"></div>
          
          <button onClick={() => logout()} className="absolute top-2 right-2 p-2 bg-black/50 rounded-full text-white hover:text-red-500 transition-colors">
            <LogOut size={16} />
          </button>
        </div>

        {/* Profile Avatar */}
        <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2">
           <div className="relative">
             <div className="w-24 h-24 rounded-2xl bg-black border-2 border-primary overflow-hidden shadow-[0_0_20px_rgba(57,255,20,0.3)]">
               <div className="w-full h-full flex items-center justify-center bg-zinc-900 text-white font-orbitron text-4xl">
                 {profile.username.charAt(0).toUpperCase()}
               </div>
             </div>
             <LevelBadge level={profile.level} className="absolute -bottom-3 -right-3" />
           </div>
        </div>
      </div>

      <div className="text-center mb-8">
        <h1 className="text-2xl font-black font-orbitron text-white">{profile.username}</h1>
        <p className="text-primary font-bold text-sm uppercase tracking-widest mt-1">{profile.title}</p>
        {profile.bio && <p className="text-muted-foreground text-sm mt-3 max-w-xs mx-auto">{profile.bio}</p>}
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white/5 border border-white/5 rounded-xl p-3 text-center backdrop-blur-sm">
            <div className="text-lg font-bold font-mono text-white">{stat.value}</div>
            <div className="text-[10px] text-muted-foreground uppercase">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Actions */}
      <div className="space-y-3">
        <button className="w-full p-4 rounded-xl bg-card border border-white/10 flex items-center justify-between group hover:border-primary/50 transition-all">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400 group-hover:text-purple-300">
              <Edit2 size={18} />
            </div>
            <span className="font-medium">Profili Düzenle</span>
          </div>
          <span className="text-muted-foreground text-xs">Yakında</span>
        </button>

        <button className="w-full p-4 rounded-xl bg-card border border-white/10 flex items-center justify-between group hover:border-primary/50 transition-all">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400 group-hover:text-blue-300">
              <Share2 size={18} />
            </div>
            <span className="font-medium">Profilini Paylaş</span>
          </div>
        </button>
        
        <button className="w-full p-4 rounded-xl bg-card border border-white/10 flex items-center justify-between group hover:border-primary/50 transition-all">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gray-500/10 rounded-lg text-gray-400 group-hover:text-gray-300">
              <Settings size={18} />
            </div>
            <span className="font-medium">Ayarlar</span>
          </div>
        </button>
      </div>

      <div className="mt-8 text-center">
        <p className="text-[10px] text-muted-foreground">
          Nova Quest v1.0.0 <br/>
          Deneyap Öğrencileri İçin Geliştirildi
        </p>
      </div>
    </div>
  );
}
