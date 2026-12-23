"use client";

import React, { useState } from "react";
import { ShieldCheck, TrendingDown, TrendingUp } from "lucide-react";
import type { MarketSymbol, OrderSide } from "@/types/simulator";
import { MARKET_CONFIGS } from "@/services/simulator.service";
import { useTranslation } from "@/i18n";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn, formatCurrency, formatPrice } from "@/lib/utils";

interface OrderPanelProps {
  activeSymbol: MarketSymbol;
  currentPrice: number;
  availableBalance: number;
  onExecuteOrder: (params: {
    symbol: MarketSymbol;
    side: OrderSide;
    size: number;
    stopLoss?: number;
    takeProfit?: number;
  }) => { ok: boolean; error?: string };
}

export function OrderPanel({
  activeSymbol,
  currentPrice,
  availableBalance,
  onExecuteOrder,
}: OrderPanelProps) {
  const { t } = useTranslation();
  const config = MARKET_CONFIGS[activeSymbol];

  const [side, setSide] = useState<OrderSide>("LONG");
  const [sizeInput, setSizeInput] = useState("500");
  const [slInput, setSlInput] = useState("");
  const [tpInput, setTpInput] = useState("");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const applyPercentSize = (pct: number) => {
    const val = Math.floor(availableBalance * pct * 100) / 100;
    setSizeInput(val > 0 ? String(val) : "0");
    setFeedback(null);
  };

  const applyPresetSlTp = () => {
    const slFactor = side === "LONG" ? 0.98 : 1.02;
    const tpFactor = side === "LONG" ? 1.04 : 0.96;
    setSlInput((currentPrice * slFactor).toFixed(config.decimals));
    setTpInput((currentPrice * tpFactor).toFixed(config.decimals));
    setFeedback(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const size = parseFloat(sizeInput);
    const stopLoss = slInput.trim() ? parseFloat(slInput) : undefined;
    const takeProfit = tpInput.trim() ? parseFloat(tpInput) : undefined;

    if (
      (slInput.trim() && !Number.isFinite(stopLoss)) ||
      (tpInput.trim() && !Number.isFinite(takeProfit))
    ) {
      setFeedback({ type: "error", text: t.simulator.invalidSlTp });
      return;
    }

    const res = onExecuteOrder({
      symbol: activeSymbol,
      side,
      size,
      stopLoss,
      takeProfit,
    });

    if (res.ok) {
      setFeedback({ type: "success", text: t.simulator.orderExecuted });
      setSlInput("");
      setTpInput("");
    } else {
      setFeedback({ type: "error", text: res.error ?? t.common.error });
    }
  };

  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-base font-extrabold text-white">{t.simulator.placeOrder}</h3>
        <span className="text-xs font-mono text-slate-400">
          {activeSymbol} @ {formatPrice(currentPrice, config.decimals)}
        </span>
      </div>

      {/* LONG / SHORT Tabs */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-950 border border-slate-800">
        <button
          type="button"
          onClick={() => {
            setSide("LONG");
            setFeedback(null);
          }}
          className={cn(
            "flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer",
            side === "LONG"
              ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
              : "text-slate-400 hover:text-emerald-300"
          )}
        >
          <TrendingUp className="w-4 h-4" />
          <span>{t.simulator.long}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSide("SHORT");
            setFeedback(null);
          }}
          className={cn(
            "flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer",
            side === "SHORT"
              ? "bg-rose-500 text-white shadow-md shadow-rose-500/20"
              : "text-slate-400 hover:text-rose-300"
          )}
        >
          <TrendingDown className="w-4 h-4" />
          <span>{t.simulator.short}</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Position Size */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <label className="font-semibold text-slate-300">{t.simulator.positionSize}</label>
            <span className="text-slate-400 font-mono">
              {t.simulator.available}: {formatCurrency(availableBalance)}
            </span>
          </div>
          <input
            type="number"
            step="any"
            min="10"
            value={sizeInput}
            onChange={(e) => setSizeInput(e.target.value)}
            className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-sm font-mono text-white focus:outline-none focus:border-cyan-500"
          />
          <div className="grid grid-cols-4 gap-1.5">
            {[
              { label: "10%", pct: 0.1 },
              { label: "25%", pct: 0.25 },
              { label: "50%", pct: 0.5 },
              { label: "MAX", pct: 1 },
            ].map((chip) => (
              <button
                key={chip.label}
                type="button"
                onClick={() => applyPercentSize(chip.pct)}
                className="py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-[11px] font-bold text-slate-300 transition-colors cursor-pointer"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        {/* Stop-Loss & Take-Profit */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-rose-300 flex items-center justify-between">
              <span>{t.simulator.stopLoss}</span>
              <span className="text-slate-500">{t.simulator.optional}</span>
            </label>
            <input
              type="number"
              step="any"
              value={slInput}
              onChange={(e) => setSlInput(e.target.value)}
              placeholder={
                side === "LONG"
                  ? (currentPrice * 0.98).toFixed(config.decimals)
                  : (currentPrice * 1.02).toFixed(config.decimals)
              }
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs font-mono text-white placeholder:text-slate-600 focus:outline-none focus:border-rose-500"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[11px] font-semibold text-emerald-300 flex items-center justify-between">
              <span>{t.simulator.takeProfit}</span>
              <span className="text-slate-500">{t.simulator.optional}</span>
            </label>
            <input
              type="number"
              step="any"
              value={tpInput}
              onChange={(e) => setTpInput(e.target.value)}
              placeholder={
                side === "LONG"
                  ? (currentPrice * 1.04).toFixed(config.decimals)
                  : (currentPrice * 0.96).toFixed(config.decimals)
              }
              className="w-full rounded-xl bg-slate-950 border border-slate-800 px-3 py-2 text-xs font-mono text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={applyPresetSlTp}
          className="w-full py-1.5 rounded-xl border border-slate-800 bg-slate-950/60 hover:bg-slate-800/60 text-[11px] font-semibold text-cyan-300 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>{t.simulator.presetRisk}</span>
        </button>

        {feedback && (
          <div
            className={cn(
              "px-3 py-2 rounded-xl text-xs font-semibold border",
              feedback.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : "bg-rose-500/10 border-rose-500/30 text-rose-300"
            )}
          >
            {feedback.text}
          </div>
        )}

        <Button
          type="submit"
          variant={side === "LONG" ? "emerald" : "rose"}
          size="lg"
          fullWidth
        >
          {side === "LONG" ? t.simulator.executeLong : t.simulator.executeShort}
        </Button>
      </form>
    </Card>
  );
}
