import { cn } from "@/lib/utils";

interface LevelBadgeProps {
  level: number;
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function LevelBadge({ level, className, size = "md" }: LevelBadgeProps) {
  const sizeClasses = {
    sm: "h-6 w-6 text-xs",
    md: "h-8 w-8 text-sm",
    lg: "h-12 w-12 text-lg border-2",
  };

  return (
    <div className={cn(
      "relative flex items-center justify-center rounded-full bg-black border border-primary text-primary font-orbitron font-bold shadow-[0_0_10px_rgba(57,255,20,0.3)]",
      sizeClasses[size],
      className
    )}>
      <span className="z-10">{level}</span>
      <div className="absolute inset-0 rounded-full bg-primary/20 blur-[2px]" />
    </div>
  );
}
