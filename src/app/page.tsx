"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  Bot,
  CandlestickChart,
  CheckCircle2,
  Flame,
  GraduationCap,
  KeyRound,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useTranslation } from "@/i18n";
import { useGameState } from "@/components/layout/GameStateProvider";
import { ALL_LESSONS, LEARNING_MODULES } from "@/data/lessons";
import { BADGE_DEFINITIONS, GamificationService } from "@/services/gamification.service";
import { SimulatorService } from "@/services/simulator.service";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { Badge } from "@/components/ui/Badge";
import { cn, formatCurrency, formatPercent } from "@/lib/utils";

export default function DashboardPage() {
  const { lt, t } = useTranslation();
  const { gameState, simulatorState, hasApiKey, openSettings } = useGameState();

  const levelInfo = GamificationService.getLevelInfo(gameState.xp);
  const { equity, roiPercent } = SimulatorService.calculateTotalEquity(simulatorState);
  const completedCount = gameState.completedLessonIds.length;
  const totalLessons = ALL_LESSONS.length;
  const coursePercent = Math.round((completedCount / Math.max(1, totalLessons)) * 100);

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/60 border border-slate-800/90 p-6 sm:p-8 shadow-2xl">
        <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -left-16 -bottom-16 w-64 h-64 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <Badge variant="emerald">
              <Sparkles className="w-3.5 h-3.5" />
              {t.meta.appName} • {t.nav.level} {levelInfo.level}
            </Badge>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              {t.dashboard.welcomeTitle}
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              {t.dashboard.welcomeSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link href="/learn">
                <Button variant="primary" size="lg">
                  <GraduationCap className="w-5 h-5" />
                  {t.dashboard.continueLearning}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/simulator">
                <Button variant="secondary" size="lg">
                  <CandlestickChart className="w-5 h-5 text-cyan-400" />
                  {t.dashboard.openSimulator}
                </Button>
              </Link>
            </div>
          </div>

          {/* Level & Daily Streak Highlight Card */}
          <Card glow="emerald" className="lg:w-80 shrink-0 bg-slate-950/75 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center">
                  <Flame className="w-5 h-5 text-amber-400 fill-amber-400" />
                </div>
                <div>
                  <div className="text-xs text-slate-400">{t.dashboard.dailyGoalTitle}</div>
                  <div className="text-lg font-extrabold text-amber-300">
                    {gameState.streak} {t.common.days}
                  </div>
                </div>
              </div>
              <Badge variant="cyan">{gameState.xp} XP</Badge>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-300">
                  {t.dashboard.currentLevel} {levelInfo.level}
                </span>
                <span className="text-slate-400">
                  {levelInfo.nextLevelXp} XP {t.dashboard.nextLevelXp}
                </span>
              </div>
              <ProgressBar value={levelInfo.progressPercent} color="emerald" height="md" />
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">{t.dashboard.dailyGoalDesc}</p>
          </Card>
        </div>
      </section>

      {/* Key Metrics Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{t.dashboard.completedLessons}</span>
            <GraduationCap className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-extrabold text-white">
            {completedCount} <span className="text-sm font-semibold text-slate-500">/ {totalLessons}</span>
          </div>
          <ProgressBar value={coursePercent} color="cyan" height="sm" />
        </Card>

        <Card className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{t.dashboard.virtualEquity}</span>
            <Wallet className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-extrabold font-mono text-white">
            {formatCurrency(equity)}
          </div>
          <div className="text-xs text-slate-400">
            {simulatorState.openPositions.length} {t.simulator.openPositions.toLowerCase()}
          </div>
        </Card>

        <Card className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>{t.dashboard.portfolioReturn}</span>
            <TrendingUp
              className={cn("w-4 h-4", roiPercent >= 0 ? "text-emerald-400" : "text-rose-400")}
            />
          </div>
          <div
            className={cn(
              "text-2xl font-extrabold font-mono",
              roiPercent >= 0 ? "text-emerald-400" : "text-rose-400"
            )}
          >
            {formatPercent(roiPercent)}
          </div>
          <div className="text-xs text-slate-400">
            {simulatorState.tradeHistory.length} {t.simulator.tradeHistory.toLowerCase()}
          </div>
        </Card>

        {/* AI Tutor BYOK Status Card */}
        <Card
          glow={hasApiKey ? "cyan" : "amber"}
          className="flex flex-col justify-between space-y-3"
        >
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Bot className="w-4 h-4 text-cyan-400" />
                {t.dashboard.aiCoachCardTitle}
              </span>
              <Badge variant={hasApiKey ? "emerald" : "amber"}>
                {hasApiKey ? t.dashboard.aiKeyReady : t.nav.byokMissing}
              </Badge>
            </div>
            <p className="text-[11px] text-slate-400 line-clamp-2">
              {t.dashboard.aiCoachCardDesc}
            </p>
          </div>
          <Button
            variant={hasApiKey ? "secondary" : "amber"}
            size="sm"
            fullWidth
            onClick={openSettings}
          >
            <KeyRound className="w-3.5 h-3.5" />
            {hasApiKey ? t.nav.settings : t.dashboard.configureAiKey}
          </Button>
        </Card>
      </section>

      {/* Modules Quick Overview & Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Modules Grid */}
        <section className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-extrabold text-white">{t.dashboard.quickModulesTitle}</h2>
              <p className="text-xs text-slate-400">{t.dashboard.quickModulesSubtitle}</p>
            </div>
            <Link
              href="/learn"
              className="text-xs font-bold text-emerald-400 hover:text-emerald-300 inline-flex items-center gap-1"
            >
              {t.common.continue}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {LEARNING_MODULES.map((mod) => {
              const done = mod.lessons.filter((l) =>
                gameState.completedLessonIds.includes(l.id)
              ).length;
              const pct = Math.round((done / mod.lessons.length) * 100);
              const isDone = done === mod.lessons.length;

              return (
                <Link key={mod.id} href="/learn" className="group">
                  <Card className="h-full space-y-3 group-hover:border-slate-700 transition-all">
                    <div className="flex items-center justify-between">
                      <Badge variant={mod.themeColor}>
                        {t.learn.moduleLabel} {mod.order}
                      </Badge>
                      {isDone ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {t.dashboard.moduleCompleted}
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400 font-semibold">
                          {done}/{mod.lessons.length} {t.dashboard.lessonsCount}
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                        {lt(mod.title)}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 line-clamp-2">{lt(mod.subtitle)}</p>
                    </div>
                    <ProgressBar value={pct} color={mod.themeColor} height="sm" />
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Badges Showcase */}
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <h2 className="text-lg font-extrabold text-white">{t.dashboard.unlockedBadges}</h2>
          </div>

          <Card className="space-y-3">
            {gameState.unlockedBadges.length === 0 && (
              <p className="text-xs text-slate-400 pb-1">{t.dashboard.noBadgesYet}</p>
            )}
            <div className="grid grid-cols-1 gap-2.5">
              {BADGE_DEFINITIONS.map((badge) => {
                const unlocked = gameState.unlockedBadges.includes(badge.id);
                const info = t.badges[badge.id];

                return (
                  <div
                    key={badge.id}
                    className={cn(
                      "flex items-center gap-3 p-2.5 rounded-xl border transition-colors",
                      unlocked
                        ? "bg-slate-950/80 border-amber-500/30"
                        : "bg-slate-950/30 border-slate-800/60 opacity-45"
                    )}
                  >
                    <div
                      className={cn(
                        "w-9 h-9 rounded-xl flex items-center justify-center shrink-0",
                        unlocked
                          ? "bg-amber-400/15 text-amber-300 border border-amber-400/30"
                          : "bg-slate-800 text-slate-500"
                      )}
                    >
                      <Award className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white truncate">{info.name}</div>
                      <div className="text-[11px] text-slate-400 truncate">{info.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </section>
      </div>
    </div>
  );
}
