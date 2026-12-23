"use client";

import React, { useState } from "react";
import {
  Activity,
  BarChart2,
  Brain,
  Check,
  Compass,
  Flame,
  Hammer,
  Layers,
  Lock,
  Play,
  Scale,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingDown,
  Zap,
} from "lucide-react";
import { LEARNING_MODULES } from "@/data/lessons";
import type { LessonNode, ModuleInfo } from "@/types/lesson";
import { useTranslation } from "@/i18n";
import { useGameState } from "@/components/layout/GameStateProvider";
import { GamificationService } from "@/services/gamification.service";
import { QuizModal } from "./QuizModal";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Compass,
  Scale,
  TrendingDown,
  BarChart2,
  Hammer,
  Flame,
  Layers,
  Zap,
  Activity,
  ShieldCheck,
  Target,
  Brain,
};

const MODULE_THEMES: Record<
  ModuleInfo["themeColor"],
  {
    banner: string;
    ring: string;
    activeNode: string;
    badge: "cyan" | "emerald" | "amber" | "rose";
  }
> = {
  cyan: {
    banner: "from-cyan-500/20 via-slate-900 to-slate-900 border-cyan-500/35",
    ring: "border-cyan-400/60",
    activeNode: "bg-gradient-to-br from-cyan-400 to-emerald-400 text-slate-950 shadow-cyan-500/30",
    badge: "cyan",
  },
  emerald: {
    banner: "from-emerald-500/20 via-slate-900 to-slate-900 border-emerald-500/35",
    ring: "border-emerald-400/60",
    activeNode:
      "bg-gradient-to-br from-emerald-400 to-teal-400 text-slate-950 shadow-emerald-500/30",
    badge: "emerald",
  },
  amber: {
    banner: "from-amber-500/20 via-slate-900 to-slate-900 border-amber-500/35",
    ring: "border-amber-400/60",
    activeNode: "bg-gradient-to-br from-amber-400 to-orange-400 text-slate-950 shadow-amber-500/30",
    badge: "amber",
  },
  rose: {
    banner: "from-rose-500/20 via-slate-900 to-slate-900 border-rose-500/35",
    ring: "border-rose-400/60",
    activeNode: "bg-gradient-to-br from-rose-400 to-pink-500 text-white shadow-rose-500/30",
    badge: "rose",
  },
};

const WINDING_OFFSETS = ["sm:-translate-x-10", "sm:translate-x-0", "sm:translate-x-10"];

export function SkillTree() {
  const { lt, t } = useTranslation();
  const { gameState } = useGameState();
  const [activeLesson, setActiveLesson] = useState<LessonNode | null>(null);

  return (
    <div className="max-w-3xl mx-auto space-y-10 pb-10">
      {LEARNING_MODULES.map((mod) => {
        const theme = MODULE_THEMES[mod.themeColor];
        const completedInModule = mod.lessons.filter((l) =>
          gameState.completedLessonIds.includes(l.id)
        ).length;
        const moduleProgress = Math.round((completedInModule / mod.lessons.length) * 100);

        return (
          <section key={mod.id} className="space-y-6">
            {/* Module Header Banner */}
            <div
              className={cn(
                "rounded-3xl bg-gradient-to-r border p-5 sm:p-6 shadow-xl",
                theme.banner
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <Badge variant={theme.badge}>
                  {t.learn.moduleLabel} {mod.order}
                </Badge>
                <span className="text-xs font-bold text-slate-300">
                  {completedInModule}/{mod.lessons.length} {t.dashboard.lessonsCount}
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">{lt(mod.title)}</h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">{lt(mod.subtitle)}</p>
              <div className="mt-4">
                <ProgressBar
                  value={moduleProgress}
                  color={mod.themeColor}
                  height="sm"
                />
              </div>
            </div>

            {/* Winding Skill Path */}
            <div className="relative flex flex-col items-center gap-6 py-2">
              {mod.lessons.map((lesson, idx) => {
                const isCompleted = gameState.completedLessonIds.includes(lesson.id);
                const isUnlocked = GamificationService.isLessonUnlocked(
                  lesson.id,
                  gameState.completedLessonIds
                );
                const isNextActive = isUnlocked && !isCompleted;
                const Icon = ICON_MAP[lesson.icon] ?? Compass;
                const offsetClass = WINDING_OFFSETS[idx % WINDING_OFFSETS.length];

                return (
                  <div
                    key={lesson.id}
                    className={cn(
                      "relative flex flex-col items-center text-center transition-transform",
                      offsetClass
                    )}
                  >
                    {/* Vertical connector line */}
                    {idx > 0 && (
                      <div
                        className={cn(
                          "w-0.5 h-6 -mt-6 mb-2",
                          isUnlocked ? "bg-emerald-500/40" : "bg-slate-800"
                        )}
                      />
                    )}

                    {/* Node Button */}
                    <div className="relative group">
                      {isNextActive && (
                        <span
                          className={cn(
                            "absolute -inset-2.5 rounded-full border-2 animate-pulse-ring pointer-events-none",
                            theme.ring
                          )}
                        />
                      )}

                      <button
                        type="button"
                        disabled={!isUnlocked}
                        onClick={() => isUnlocked && setActiveLesson(lesson)}
                        title={!isUnlocked ? t.learn.lockedTooltip : lt(lesson.title)}
                        className={cn(
                          "relative w-20 h-20 rounded-full flex items-center justify-center border-4 transition-all duration-200 shadow-xl",
                          isCompleted
                            ? "bg-emerald-500 border-emerald-300 text-slate-950 shadow-emerald-500/25 hover:scale-105 cursor-pointer"
                            : isUnlocked
                            ? cn(
                                theme.activeNode,
                                "border-white/80 hover:scale-105 cursor-pointer"
                              )
                            : "bg-slate-900 border-slate-800 text-slate-600 cursor-not-allowed"
                        )}
                      >
                        {isCompleted ? (
                          <Check className="w-9 h-9 stroke-[3]" />
                        ) : isUnlocked ? (
                          <Icon className="w-8 h-8" />
                        ) : (
                          <Lock className="w-7 h-7" />
                        )}

                        {/* Small XP badge */}
                        <span
                          className={cn(
                            "absolute -bottom-2 px-2 py-0.5 rounded-full text-[10px] font-extrabold border",
                            isUnlocked
                              ? "bg-slate-950 border-slate-700 text-amber-300"
                              : "bg-slate-950 border-slate-800 text-slate-600"
                          )}
                        >
                          +{lesson.xpReward} XP
                        </span>
                      </button>
                    </div>

                    {/* Lesson Title & Action Pill */}
                    <div className="mt-4 max-w-[230px] space-y-1">
                      <h3
                        className={cn(
                          "text-sm font-bold",
                          isUnlocked ? "text-white" : "text-slate-500"
                        )}
                      >
                        {lt(lesson.title)}
                      </h3>
                      <p className="text-xs text-slate-400 line-clamp-2">
                        {lt(lesson.description)}
                      </p>

                      {isUnlocked && (
                        <button
                          type="button"
                          onClick={() => setActiveLesson(lesson)}
                          className={cn(
                            "mt-1.5 inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold transition-colors cursor-pointer",
                            isCompleted
                              ? "bg-slate-800 text-emerald-300 hover:bg-slate-700"
                              : "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25"
                          )}
                        >
                          {isCompleted ? (
                            <>
                              <Sparkles className="w-3 h-3" />
                              {t.learn.reviewLesson}
                            </>
                          ) : (
                            <>
                              <Play className="w-3 h-3 fill-current" />
                              {t.learn.startLesson}
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      <QuizModal lesson={activeLesson} onClose={() => setActiveLesson(null)} />
    </div>
  );
}
