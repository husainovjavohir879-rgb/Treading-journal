"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CandlestickChart,
  Flame,
  GraduationCap,
  Heart,
  LayoutDashboard,
  Settings,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { useTranslation } from "@/i18n";
import type { Locale } from "@/types/i18n";
import { useGameState } from "./GameStateProvider";
import { GamificationService } from "@/services/gamification.service";
import { cn } from "@/lib/utils";

const LANGS: Locale[] = ["uz", "en", "ru"];

export function Navbar() {
  const pathname = usePathname();
  const { locale, setLocale, t } = useTranslation();
  const { gameState, hasApiKey, openSettings } = useGameState();
  const levelInfo = GamificationService.getLevelInfo(gameState.xp);

  const navItems = [
    { href: "/", label: t.nav.dashboard, icon: LayoutDashboard },
    { href: "/learn", label: t.nav.learn, icon: GraduationCap },
    { href: "/simulator", label: t.nav.simulator, icon: CandlestickChart },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-2">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
            <TrendingUp className="w-5 h-5 text-slate-950 stroke-[2.5]" />
          </div>
          <div className="hidden sm:block">
            <span className="text-lg font-extrabold tracking-tight text-white">
              Trade<span className="text-emerald-400">Quest</span>
            </span>
          </div>
        </Link>

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all",
                  active
                    ? "bg-slate-800 text-emerald-300 shadow-sm"
                    : "text-slate-400 hover:text-white hover:bg-slate-800/40"
                )}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Right Gamification Stats + Lang + Settings */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Streak */}
          <div
            title={t.nav.streak}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-300 text-xs font-bold"
          >
            <Flame className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
            <span>{gameState.streak}</span>
          </div>

          {/* Hearts */}
          <div
            title={t.nav.hearts}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs font-bold"
          >
            <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
            <span>
              {gameState.hearts}/{gameState.maxHearts}
            </span>
          </div>

          {/* XP + Level */}
          <div
            title={`${t.nav.level} ${levelInfo.level}`}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-bold"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Lv.{levelInfo.level}</span>
            <span className="text-slate-500">•</span>
            <span>{gameState.xp} XP</span>
          </div>

          {/* Language Switcher */}
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-0.5">
            {LANGS.map((code) => {
              const active = locale === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLocale(code)}
                  className={cn(
                    "px-2 py-1 rounded-lg text-[11px] font-bold uppercase transition-colors cursor-pointer",
                    active
                      ? "bg-cyan-500 text-slate-950"
                      : "text-slate-400 hover:text-white"
                  )}
                >
                  {code}
                </button>
              );
            })}
          </div>

          {/* Settings Trigger */}
          <button
            type="button"
            onClick={openSettings}
            title={t.nav.settings}
            className="relative p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            <span
              className={cn(
                "absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-slate-950",
                hasApiKey ? "bg-emerald-400" : "bg-amber-400"
              )}
            />
          </button>
        </div>
      </div>

      {/* Mobile Navigation Bar */}
      <div className="flex md:hidden border-t border-slate-800/80 bg-slate-950/90 px-2 py-1.5 justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all",
                active ? "bg-slate-800 text-emerald-300" : "text-slate-400"
              )}
            >
              <Icon className="w-4 h-4" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
