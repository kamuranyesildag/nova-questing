import { useShopItems, useBuyItem } from "@/hooks/use-shop";
import { useProfile } from "@/hooks/use-profile";
import { CyberButton } from "@/components/ui/CyberButton";
import { motion } from "framer-motion";
import { Loader2, Lock, ShoppingBag, Sparkles, User, Tag } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function Shop() {
  const { data: items, isLoading } = useShopItems();
  const { data: profile } = useProfile();
  const { mutate: buyItem, isPending } = useBuyItem();
  const { toast } = useToast();
  const [filter, setFilter] = useState<'all' | 'frame' | 'title'>('all');

  const handleBuy = (item: any) => {
    if (!profile) return;
    if (profile.points < item.cost) {
      toast({
        title: "Yetersiz Puan",
        description: `Bu ürünü almak için ${item.cost - profile.points} puana daha ihtiyacın var.`,
        variant: "destructive"
      });
      return;
    }

    buyItem(item.id, {
      onSuccess: () => {
        toast({
          title: "Satın Alındı!",
          description: `${item.name} envanterine eklendi.`,
          className: "bg-black border-secondary text-secondary font-exo"
        });
      },
      onError: (err) => {
        toast({
          title: "İşlem Başarısız",
          description: err.message,
          variant: "destructive"
        });
      }
    });
  };

  const filteredItems = items?.filter(i => filter === 'all' || i.type === filter);

  if (isLoading || !profile) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-primary" /></div>;
  }

  return (
    <div className="p-4 pt-8 pb-24">
      {/* Header */}
      <div className="mb-6 sticky top-0 z-20 bg-background/80 backdrop-blur-md pb-4 pt-2 -mx-4 px-4 border-b border-white/5">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-black font-orbitron text-white">MAĞAZA</h1>
          <div className="px-3 py-1.5 bg-gradient-to-r from-primary/20 to-emerald-500/20 rounded-lg border border-primary/30 flex items-center gap-2">
            <span className="text-xs text-primary font-bold tracking-wider">BAKİYE</span>
            <span className="text-lg font-mono font-bold text-white">{profile.points}</span>
            <span className="text-xs text-primary">XP</span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          {[
            { id: 'all', label: 'Tümü', icon: ShoppingBag },
            { id: 'frame', label: 'Çerçeveler', icon: User },
            { id: 'title', label: 'Unvanlar', icon: Tag },
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id as any)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                filter === f.id 
                  ? 'bg-secondary text-white shadow-[0_0_10px_rgba(188,19,254,0.4)]' 
                  : 'bg-white/5 text-muted-foreground hover:bg-white/10'
              }`}
            >
              <f.icon size={12} />
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 gap-4">
        {filteredItems?.map((item, idx) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.05 }}
            className={`cyber-card p-4 rounded-2xl flex flex-col justify-between group ${item.isOwned ? 'opacity-60 grayscale-[0.5]' : ''}`}
          >
            <div className="text-center mb-4">
              <div className="w-16 h-16 mx-auto mb-3 rounded-full bg-white/5 flex items-center justify-center relative">
                {item.type === 'title' ? (
                  <Tag className="w-8 h-8 text-secondary" />
                ) : (
                  <div className={`w-14 h-14 rounded-full border-2 border-dashed border-primary flex items-center justify-center text-xs text-primary/50`}>
                    IMG
                  </div>
                )}
                {item.type === 'frame' && <div className="absolute inset-0 rounded-full border-2 border-secondary animate-pulse" />}
              </div>
              <h3 className="font-bold text-white text-sm mb-1 line-clamp-1">{item.name}</h3>
              <p className="text-[10px] text-muted-foreground line-clamp-2 h-8 leading-tight">
                {item.description}
              </p>
            </div>

            {item.isOwned ? (
              <button disabled className="w-full py-2 bg-white/10 text-white/50 text-xs font-bold rounded-lg cursor-not-allowed uppercase">
                Envanterde
              </button>
            ) : (
              <CyberButton 
                variant="outline" 
                className={`w-full text-xs h-9 py-0 ${profile.points < item.cost ? 'opacity-50' : ''}`}
                onClick={() => handleBuy(item)}
                disabled={isPending || profile.points < item.cost}
              >
                {profile.points < item.cost && <Lock size={12} className="mr-1" />}
                {item.cost} XP
              </CyberButton>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
