"use client";

import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type ButtonVariant = "primary" | "emerald" | "rose" | "amber" | "secondary" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-bold shadow-lg shadow-emerald-500/20 hover:brightness-110 active:scale-[0.98]",
  emerald:
    "bg-emerald-500 text-slate-950 font-bold shadow-md shadow-emerald-500/20 hover:bg-emerald-400 active:scale-[0.98]",
  rose: "bg-rose-500 text-white font-bold shadow-md shadow-rose-500/20 hover:bg-rose-400 active:scale-[0.98]",
  amber:
    "bg-amber-400 text-slate-950 font-bold shadow-md shadow-amber-500/20 hover:bg-amber-300 active:scale-[0.98]",
  secondary:
    "bg-slate-800 text-slate-100 font-semibold border border-slate-700 hover:bg-slate-700/80 active:scale-[0.98]",
  outline:
    "bg-transparent text-slate-200 font-semibold border border-slate-700 hover:border-slate-500 hover:bg-slate-800/60",
  ghost: "bg-transparent text-slate-300 font-medium hover:bg-slate-800/70 hover:text-white",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-xs rounded-lg gap-1.5",
  md: "px-4 py-2.5 text-sm rounded-xl gap-2",
  lg: "px-6 py-3.5 text-base rounded-2xl gap-2.5",
};

export function Button({
  children,
  className,
  variant = "primary",
  size = "md",
  loading = false,
  fullWidth = false,
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth && "w-full",
        className
      )}
      {...props}
    >
      {loading && <Loader2 className="w-4 h-4 animate-spin shrink-0" />}
      {children}
    </button>
  );
}
