import { CyberButton } from "@/components/ui/CyberButton";
import { motion } from "framer-motion";
import { Gamepad2, Rocket, Trophy, Users } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      {/* Ambient Glows */}
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/20 rounded-full blur-[100px]" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-secondary/20 rounded-full blur-[100px]" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="relative z-10 max-w-md w-full"
      >
        <div className="mb-8 flex justify-center">
          <div className="relative">
            <Gamepad2 className="w-24 h-24 text-primary drop-shadow-[0_0_15px_rgba(57,255,20,0.6)]" />
            <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
          </div>
        </div>

        <h1 className="text-5xl font-black mb-2 text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary drop-shadow-sm font-orbitron">
          NOVA QUEST
        </h1>
        <p className="text-xl text-muted-foreground mb-12 font-exo font-light tracking-wide">
          Deneyap'ta Geleceği Kodla, <br/>
          <span className="text-white font-medium">Oyunun Kahramanı Ol.</span>
        </p>

        <div className="grid grid-cols-2 gap-4 mb-12">
          <FeatureCard icon={Rocket} title="Görevler" desc="Günlük hedeflerini tamamla" delay={0.2} />
          <FeatureCard icon={Trophy} title="Sıralama" desc="En iyiler arasına gir" delay={0.4} />
        </div>

        <CyberButton 
          onClick={handleLogin} 
          className="w-full text-lg py-6 shadow-[0_0_20px_rgba(57,255,20,0.4)] animate-pulse"
        >
          Maceraya Başla
        </CyberButton>
      </motion.div>
    </div>
  );
}

function FeatureCard({ icon: Icon, title, desc, delay }: { icon: any, title: string, desc: string, delay: number }) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay, duration: 0.5 }}
      className="bg-white/5 border border-white/10 rounded-xl p-4 backdrop-blur-sm"
    >
      <Icon className="w-8 h-8 text-secondary mb-2 mx-auto" />
      <h3 className="text-white font-bold font-exo">{title}</h3>
      <p className="text-xs text-muted-foreground">{desc}</p>
    </motion.div>
  );
}
