import React from "react";
import { cn } from "@/lib/utils";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glow?: "emerald" | "cyan" | "amber" | "rose" | "none";
  padding?: "none" | "sm" | "md" | "lg";
}

const GLOW_CLASSES = {
  none: "",
  emerald: "border-emerald-500/30 shadow-lg shadow-emerald-500/5",
  cyan: "border-cyan-500/30 shadow-lg shadow-cyan-500/5",
  amber: "border-amber-500/30 shadow-lg shadow-amber-500/5",
  rose: "border-rose-500/30 shadow-lg shadow-rose-500/5",
};

const PADDING_CLASSES = {
  none: "",
  sm: "p-3.5",
  md: "p-5",
  lg: "p-6 sm:p-7",
};

export function Card({
  children,
  className,
  glow = "none",
  padding = "md",
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-slate-900/80 backdrop-blur-md border border-slate-800/90 transition-colors",
        GLOW_CLASSES[glow],
        PADDING_CLASSES[padding],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
