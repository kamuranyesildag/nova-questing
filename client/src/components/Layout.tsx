import { ReactNode } from "react";
import { BottomNav } from "./ui/BottomNav";
import { useLocation } from "wouter";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const isAuthPage = location === "/auth" || location === "/onboarding";

  return (
    <div className="min-h-screen bg-background text-foreground pb-20 md:pb-0 relative overflow-x-hidden">
      {/* Background Grid Effect */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-20"
        style={{
          backgroundImage: `
            linear-gradient(rgba(57, 255, 20, 0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(57, 255, 20, 0.1) 1px, transparent 1px)
          `,
          backgroundSize: '40px 40px',
          maskImage: 'linear-gradient(to bottom, black 40%, transparent 100%)'
        }}
      />
      
      <main className="relative z-10 max-w-md mx-auto w-full min-h-screen flex flex-col">
        {children}
      </main>
      
      {!isAuthPage && <BottomNav />}
    </div>
  );
}
