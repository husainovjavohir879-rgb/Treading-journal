import React from "react";
import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number; // 0-100
  color?: "emerald" | "cyan" | "amber" | "rose";
  height?: "sm" | "md" | "lg";
  className?: string;
}

const COLOR_CLASSES = {
  emerald: "bg-gradient-to-r from-emerald-500 to-cyan-400",
  cyan: "bg-gradient-to-r from-cyan-500 to-sky-400",
  amber: "bg-gradient-to-r from-amber-500 to-yellow-400",
  rose: "bg-gradient-to-r from-rose-500 to-pink-400",
};

const HEIGHT_CLASSES = {
  sm: "h-1.5",
  md: "h-2.5",
  lg: "h-3.5",
};

export function ProgressBar({
  value,
  color = "emerald",
  height = "md",
  className,
}: ProgressBarProps) {
  const clamped = Math.min(100, Math.max(0, value));
  return (
    <div
      className={cn(
        "w-full rounded-full bg-slate-800/90 overflow-hidden",
        HEIGHT_CLASSES[height],
        className
      )}
    >
      <div
        className={cn(
          "h-full rounded-full transition-all duration-500 ease-out",
          COLOR_CLASSES[color]
        )}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
