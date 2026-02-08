import { Link, useLocation } from "wouter";
import { Home, ListTodo, ShoppingBag, Trophy, User } from "lucide-react";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: Home, label: "Ana Sayfa" },
    { href: "/tasks", icon: ListTodo, label: "Görevler" },
    { href: "/shop", icon: ShoppingBag, label: "Mağaza" },
    { href: "/leaderboard", icon: Trophy, label: "Sıralama" },
    { href: "/profile", icon: User, label: "Profil" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-t border-white/10 pb-safe">
      <div className="flex justify-around items-center h-16 max-w-md mx-auto px-2">
        {navItems.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.href} href={item.href} className="flex-1">
              <div
                className={cn(
                  "flex flex-col items-center justify-center py-2 transition-all duration-300 cursor-pointer group",
                  isActive ? "text-primary" : "text-muted-foreground hover:text-white"
                )}
              >
                <div className={cn(
                  "relative p-1.5 rounded-xl transition-all duration-300",
                  isActive && "bg-primary/10 shadow-[0_0_10px_rgba(57,255,20,0.2)]"
                )}>
                  <item.icon 
                    size={24} 
                    className={cn(
                      "transition-transform duration-300",
                      isActive && "scale-110"
                    )} 
                  />
                  {isActive && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full animate-pulse shadow-[0_0_5px_#39ff14]" />
                  )}
                </div>
                <span className={cn(
                  "text-[10px] mt-1 font-medium font-exo",
                  isActive ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                )}>
                  {item.label}
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
