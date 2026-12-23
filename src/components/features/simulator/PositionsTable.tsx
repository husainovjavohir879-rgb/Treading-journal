"use client";

import React, { useState } from "react";
import { Bot, History, Layers, X } from "lucide-react";
import type { ClosedTrade, MarketSeries, MarketSymbol, Position } from "@/types/simulator";
import { MARKET_CONFIGS, SimulatorService } from "@/services/simulator.service";
import { useTranslation } from "@/i18n";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { cn, formatCurrency, formatPercent, formatPrice, formatSignedCurrency } from "@/lib/utils";

interface PositionsTableProps {
  openPositions: Position[];
  tradeHistory: ClosedTrade[];
  markets: Record<MarketSymbol, MarketSeries>;
  onClosePosition: (positionId: string) => void;
  onAnalyzeTrade: (trade: ClosedTrade) => void;
}

export function PositionsTable({
  openPositions,
  tradeHistory,
  markets,
  onClosePosition,
  onAnalyzeTrade,
}: PositionsTableProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<"open" | "history">("open");

  const getCloseReasonLabel = (reason: ClosedTrade["closeReason"]) => {
    if (reason === "SL") return t.simulator.closedReasonSl;
    if (reason === "TP") return t.simulator.closedReasonTp;
    return t.simulator.closedReasonManual;
  };

  return (
    <Card padding="none" className="overflow-hidden">
      {/* Tabs Header */}
      <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-800 bg-slate-900/95">
        <button
          type="button"
          onClick={() => setActiveTab("open")}
          className={cn(
            "inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer",
            activeTab === "open"
              ? "bg-slate-800 text-cyan-300"
              : "text-slate-400 hover:text-white"
          )}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>{t.simulator.openPositions}</span>
          <span className="px-1.5 py-0.2 rounded-full bg-slate-950 text-[10px] text-slate-300">
            {openPositions.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("history")}
          className={cn(
            "inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer",
            activeTab === "history"
              ? "bg-slate-800 text-emerald-300"
              : "text-slate-400 hover:text-white"
          )}
        >
          <History className="w-3.5 h-3.5" />
          <span>{t.simulator.tradeHistory}</span>
          <span className="px-1.5 py-0.2 rounded-full bg-slate-950 text-[10px] text-slate-300">
            {tradeHistory.length}
          </span>
        </button>
      </div>

      {/* Content */}
      <div className="overflow-x-auto">
        {activeTab === "open" ? (
          openPositions.length === 0 ? (
            <div className="py-10 px-4 text-center text-sm text-slate-400">
              {t.simulator.noOpenPositions}
            </div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800/80">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">{t.simulator.asset}</th>
                  <th className="py-2.5 px-3 font-semibold">{t.simulator.side}</th>
                  <th className="py-2.5 px-3 font-semibold">{t.simulator.size}</th>
                  <th className="py-2.5 px-3 font-semibold">{t.simulator.entryPrice}</th>
                  <th className="py-2.5 px-3 font-semibold">{t.simulator.currentPrice}</th>
                  <th className="py-2.5 px-3 font-semibold">SL / TP</th>
                  <th className="py-2.5 px-3 font-semibold">{t.simulator.pnl}</th>
                  <th className="py-2.5 px-4 text-right font-semibold" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {openPositions.map((pos) => {
                  const cfg = MARKET_CONFIGS[pos.symbol];
                  const curr = markets[pos.symbol].currentPrice;
                  const { pnl, pnlPercent } = SimulatorService.calculatePositionPnL(pos, curr);
                  const isWin = pnl >= 0;

                  return (
                    <tr key={pos.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 px-4 font-bold text-white">{pos.symbol}</td>
                      <td className="py-3 px-3">
                        <Badge variant={pos.side === "LONG" ? "emerald" : "rose"}>
                          {pos.side}
                        </Badge>
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-200">
                        {formatCurrency(pos.size)}
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-300">
                        {formatPrice(pos.entryPrice, cfg.decimals)}
                      </td>
                      <td className="py-3 px-3 font-mono text-white">
                        {formatPrice(curr, cfg.decimals)}
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-400">
                        <span className="text-rose-400">
                          {pos.stopLoss !== undefined ? formatPrice(pos.stopLoss, cfg.decimals) : "—"}
                        </span>
                        {" / "}
                        <span className="text-emerald-400">
                          {pos.takeProfit !== undefined
                            ? formatPrice(pos.takeProfit, cfg.decimals)
                            : "—"}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono font-bold">
                        <div className={isWin ? "text-emerald-400" : "text-rose-400"}>
                          {formatSignedCurrency(pnl)}
                        </div>
                        <div
                          className={cn(
                            "text-[10px]",
                            isWin ? "text-emerald-300/80" : "text-rose-300/80"
                          )}
                        >
                          {formatPercent(pnlPercent)}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => onClosePosition(pos.id)}
                        >
                          <X className="w-3.5 h-3.5" />
                          {t.simulator.closeTrade}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )
        ) : tradeHistory.length === 0 ? (
          <div className="py-10 px-4 text-center text-sm text-slate-400">
            {t.simulator.noTradeHistory}
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-950/60 text-slate-400 border-b border-slate-800/80">
              <tr>
                <th className="py-2.5 px-4 font-semibold">{t.simulator.asset}</th>
                <th className="py-2.5 px-3 font-semibold">{t.simulator.side}</th>
                <th className="py-2.5 px-3 font-semibold">{t.simulator.size}</th>
                <th className="py-2.5 px-3 font-semibold">{t.simulator.entryPrice}</th>
                <th className="py-2.5 px-3 font-semibold">{t.simulator.exitPrice}</th>
                <th className="py-2.5 px-3 font-semibold">{t.simulator.pnl}</th>
                <th className="py-2.5 px-4 text-right font-semibold">AI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {tradeHistory.map((trade) => {
                const cfg = MARKET_CONFIGS[trade.symbol];
                const isWin = trade.pnl >= 0;

                return (
                  <tr key={trade.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-bold text-white">{trade.symbol}</div>
                      <div className="text-[10px] text-slate-400">
                        {getCloseReasonLabel(trade.closeReason)}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <Badge variant={trade.side === "LONG" ? "emerald" : "rose"}>
                        {trade.side}
                      </Badge>
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-200">
                      {formatCurrency(trade.size)}
                    </td>
                    <td className="py-3 px-3 font-mono text-slate-300">
                      {formatPrice(trade.entryPrice, cfg.decimals)}
                    </td>
                    <td className="py-3 px-3 font-mono text-white">
                      {formatPrice(trade.exitPrice, cfg.decimals)}
                    </td>
                    <td className="py-3 px-3 font-mono font-bold">
                      <div className={isWin ? "text-emerald-400" : "text-rose-400"}>
                        {formatSignedCurrency(trade.pnl)}
                      </div>
                      <div
                        className={cn(
                          "text-[10px]",
                          isWin ? "text-emerald-300/80" : "text-rose-300/80"
                        )}
                      >
                        {formatPercent(trade.pnlPercent)}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => onAnalyzeTrade(trade)}
                        className="border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/15"
                      >
                        <Bot className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{t.simulator.analyzeTradeBtn}</span>
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </Card>
  );
}
