"use client";

import React from "react";
import { Crown, Trophy } from "lucide-react";
import { SimulatorService } from "@/services/simulator.service";
import { useTranslation } from "@/i18n";
import { useGameState } from "@/components/layout/GameStateProvider";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { cn, formatPercent } from "@/lib/utils";

interface LeaderboardProps {
  userRoiPercent: number;
}

export function Leaderboard({ userRoiPercent }: LeaderboardProps) {
  const { t } = useTranslation();
  const { gameState } = useGameState();

  const entries = SimulatorService.getLeaderboard(t.common.you, gameState.xp, userRoiPercent);

  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-extrabold text-white flex items-center gap-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>{t.simulator.leaderboardTitle}</span>
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">{t.simulator.leaderboardSubtitle}</p>
        </div>
      </div>

      <div className="space-y-2">
        {entries.map((entry, idx) => {
          const rank = idx + 1;
          const isPositive = entry.roiPercent >= 0;

          return (
            <div
              key={entry.id}
              className={cn(
                "flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl border transition-colors",
                entry.isUser
                  ? "bg-emerald-500/10 border-emerald-500/40"
                  : "bg-slate-950/60 border-slate-800/80"
              )}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={cn(
                    "w-6 h-6 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0",
                    rank === 1
                      ? "bg-amber-400 text-slate-950"
                      : rank === 2
                      ? "bg-slate-300 text-slate-950"
                      : rank === 3
                      ? "bg-amber-700 text-white"
                      : "bg-slate-800 text-slate-400"
                  )}
                >
                  {rank === 1 ? <Crown className="w-3.5 h-3.5" /> : rank}
                </div>

                <div
                  className={cn(
                    "w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-slate-950 shrink-0",
                    entry.avatarColor
                  )}
                >
                  {entry.name.slice(0, 2).toUpperCase()}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-white truncate">{entry.name}</span>
                    {entry.isUser && <Badge variant="emerald">{t.common.you}</Badge>}
                  </div>
                  <div className="text-[10px] text-slate-400">{entry.xp} XP</div>
                </div>
              </div>

              <div
                className={cn(
                  "text-xs font-mono font-extrabold shrink-0",
                  isPositive ? "text-emerald-400" : "text-rose-400"
                )}
              >
                {formatPercent(entry.roiPercent)}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
