"use client";

import React from "react";
import { GraduationCap, Heart } from "lucide-react";
import { useTranslation } from "@/i18n";
import { useGameState } from "@/components/layout/GameStateProvider";
import { SkillTree } from "@/components/features/learn/SkillTree";
import { Button } from "@/components/ui/Button";

export default function LearnPage() {
  const { t } = useTranslation();
  const { gameState, refillHearts } = useGameState();

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Page Header */}
      <div className="max-w-3xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
            <GraduationCap className="w-4 h-4" />
            <span>{t.nav.learn}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{t.learn.title}</h1>
          <p className="text-sm text-slate-400">{t.learn.subtitle}</p>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-1.5">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800">
            {Array.from({ length: gameState.maxHearts }).map((_, idx) => {
              const active = idx < gameState.hearts;
              return (
                <Heart
                  key={idx}
                  className={
                    active
                      ? "w-4 h-4 fill-rose-500 text-rose-500"
                      : "w-4 h-4 text-slate-700"
                  }
                />
              );
            })}
          </div>
          <span className="text-[11px] text-slate-500">{t.learn.heartRegenNote}</span>
          {gameState.hearts < gameState.maxHearts && (
            <Button variant="ghost" size="sm" onClick={refillHearts} className="text-rose-300 px-2 py-1">
              {t.learn.refillHearts}
            </Button>
          )}
        </div>
      </div>

      <SkillTree />
    </div>
  );
}
