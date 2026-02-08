import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface CyberButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "outline" | "filled";
  isLoading?: boolean;
}

export const CyberButton = React.forwardRef<HTMLButtonElement, CyberButtonProps>(
  ({ className, variant = "filled", isLoading, children, disabled, ...props }, ref) => {
    const baseClass = variant === "filled" ? "cyber-button-filled" : "cyber-button";
    
    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseClass, "flex items-center justify-center gap-2", className)}
        {...props}
      >
        {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  }
);
CyberButton.displayName = "CyberButton";
