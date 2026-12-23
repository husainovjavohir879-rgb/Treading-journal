"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Bot, KeyRound, RefreshCw, Sparkles, X } from "lucide-react";
import { useTranslation } from "@/i18n";
import { useGameState } from "@/components/layout/GameStateProvider";
import {
  AIService,
  type QuizTutorContext,
  type TradeTutorContext,
  type TutorResponsePayload,
} from "@/services/ai.service";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

interface FeedbackCardProps {
  mode: "quiz" | "trade";
  quizContext?: QuizTutorContext;
  tradeContext?: TradeTutorContext;
  onClose?: () => void;
}

export function FeedbackCard({ mode, quizContext, tradeContext, onClose }: FeedbackCardProps) {
  const { locale, t } = useTranslation();
  const { openSettings, hasApiKey } = useGameState();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState<TutorResponsePayload | null>(null);

  const fetchCoaching = useCallback(async () => {
    setLoading(true);
    const res = await AIService.requestTutor({
      mode,
      language: locale,
      quizContext,
      tradeContext,
    });
    setResult(res);
    setLoading(false);
  }, [mode, locale, quizContext, tradeContext]);

  useEffect(() => {
    void fetchCoaching();
  }, [fetchCoaching, hasApiKey]);

  return (
    <div className="rounded-2xl bg-slate-950/90 border border-cyan-500/30 p-4 space-y-3 shadow-lg shadow-cyan-500/5 animate-slide-up">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-500/20 to-emerald-500/20 border border-cyan-400/30 flex items-center justify-center">
            <Bot className="w-4 h-4 text-cyan-300" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
              {t.aiTutor.title}
              <Badge variant="cyan" className="text-[10px] py-0">
                <Sparkles className="w-2.5 h-2.5" />
                AI
              </Badge>
            </h4>
            <p className="text-[11px] text-slate-400">
              {mode === "quiz" ? t.aiTutor.quizContextLabel : t.aiTutor.tradeContextLabel}
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {loading ? (
        <div className="flex items-center gap-2.5 py-4 text-sm text-cyan-300">
          <RefreshCw className="w-4 h-4 animate-spin" />
          <span>{t.aiTutor.thinking}</span>
        </div>
      ) : result?.ok && result.reply ? (
        <div className="space-y-2.5">
          <div className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">
            {result.reply}
          </div>
          <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
            <span>{t.aiTutor.poweredBy}</span>
            <button
              type="button"
              onClick={() => void fetchCoaching()}
              className="text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              {t.aiTutor.retryBtn}
            </button>
          </div>
        </div>
      ) : result?.error === "NO_API_KEY" ? (
        <div className="rounded-xl bg-amber-500/10 border border-amber-500/30 p-3.5 space-y-2.5">
          <div className="flex items-center gap-2 text-amber-300 font-semibold text-sm">
            <KeyRound className="w-4 h-4 shrink-0" />
            <span>{t.aiTutor.missingKeyTitle}</span>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">{t.aiTutor.missingKeyDesc}</p>
          <Button variant="amber" size="sm" onClick={openSettings}>
            <KeyRound className="w-3.5 h-3.5" />
            {t.aiTutor.openSettingsBtn}
          </Button>
        </div>
      ) : (
        <div className="rounded-xl bg-rose-500/10 border border-rose-500/30 p-3.5 space-y-2.5">
          <div className="text-sm font-semibold text-rose-300">{t.aiTutor.errorTitle}</div>
          <p className="text-xs text-slate-300">{result?.message}</p>
          <div className="flex items-center gap-2">
            <Button variant="secondary" size="sm" onClick={() => void fetchCoaching()}>
              <RefreshCw className="w-3.5 h-3.5" />
              {t.aiTutor.retryBtn}
            </Button>
            {result?.error === "INVALID_API_KEY" && (
              <Button variant="amber" size="sm" onClick={openSettings}>
                {t.common.goToSettings}
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

interface AITutorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "quiz" | "trade";
  quizContext?: QuizTutorContext;
  tradeContext?: TradeTutorContext;
}

export function AITutorDrawer({
  isOpen,
  onClose,
  mode,
  quizContext,
  tradeContext,
}: AITutorDrawerProps) {
  const { t } = useTranslation();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-950/75 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="relative z-10 w-full max-w-md bg-slate-900 border-l border-slate-800 h-full flex flex-col shadow-2xl animate-slide-up">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 border border-cyan-500/30 flex items-center justify-center">
              <Bot className="w-5 h-5 text-cyan-300" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">{t.aiTutor.title}</h3>
              <p className="text-xs text-slate-400">{t.aiTutor.subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {tradeContext && (
            <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3.5 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white">{tradeContext.trade.symbol}</span>
                <Badge variant={tradeContext.trade.side === "LONG" ? "emerald" : "rose"}>
                  {tradeContext.trade.side}
                </Badge>
              </div>
              <div className="grid grid-cols-2 gap-2 text-slate-400 pt-1">
                <div>
                  {t.simulator.entryPrice}:{" "}
                  <span className="text-slate-200 font-mono">{tradeContext.trade.entryPrice}</span>
                </div>
                <div>
                  {t.simulator.exitPrice}:{" "}
                  <span className="text-slate-200 font-mono">{tradeContext.trade.exitPrice}</span>
                </div>
                <div>
                  {t.simulator.size}:{" "}
                  <span className="text-slate-200 font-mono">${tradeContext.trade.size}</span>
                </div>
                <div>
                  {t.simulator.pnl}:{" "}
                  <span
                    className={`font-mono font-semibold ${
                      tradeContext.trade.pnl >= 0 ? "text-emerald-400" : "text-rose-400"
                    }`}
                  >
                    {tradeContext.trade.pnl >= 0 ? "+" : ""}${tradeContext.trade.pnl} (
                    {tradeContext.trade.pnlPercent >= 0 ? "+" : ""}
                    {tradeContext.trade.pnlPercent}%)
                  </span>
                </div>
              </div>
            </div>
          )}

          <FeedbackCard mode={mode} quizContext={quizContext} tradeContext={tradeContext} />
        </div>
      </aside>
    </div>
  );
}
