"use client";

import React, { useEffect, useRef, useState } from "react";
import { Activity, CandlestickChart, TrendingUp, Wallet } from "lucide-react";
import type { ClosedTrade, MarketSymbol, OrderSide, SimulationSpeed } from "@/types/simulator";
import { SimulatorService } from "@/services/simulator.service";
import { useTranslation } from "@/i18n";
import { useGameState } from "@/components/layout/GameStateProvider";
import { LiveChartSVG } from "@/components/features/simulator/LiveChartSVG";
import { OrderPanel } from "@/components/features/simulator/OrderPanel";
import { PositionsTable } from "@/components/features/simulator/PositionsTable";
import { Leaderboard } from "@/components/features/simulator/Leaderboard";
import { AITutorDrawer } from "@/components/features/ai-tutor/AITutorDrawer";
import { Card } from "@/components/ui/Card";
import { cn, formatCurrency, formatPercent, formatSignedCurrency } from "@/lib/utils";

const SPEED_INTERVAL_MS: Record<SimulationSpeed, number> = {
  1: 1200,
  2: 600,
  5: 240,
};

export default function SimulatorPage() {
  const { t } = useTranslation();
  const { simulatorState, setSimulatorState, syncTradeBadges } = useGameState();

  const [isRunning, setIsRunning] = useState(true);
  const [speed, setSpeed] = useState<SimulationSpeed>(1);
  const [analyzingTrade, setAnalyzingTrade] = useState<ClosedTrade | null>(null);
  const tickCountRef = useRef(0);

  // Live Market Tick Loop
  useEffect(() => {
    if (!isRunning) return;

    const intervalMs = SPEED_INTERVAL_MS[speed];
    const timer = setInterval(() => {
      tickCountRef.current += 1;
      setSimulatorState((prev) => {
        const { nextState } = SimulatorService.stepMarketTick(prev, tickCountRef.current);
        return nextState;
      });
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isRunning, speed, setSimulatorState]);

  const { equity, floatingPnl, realizedPnl, roiPercent } =
    SimulatorService.calculateTotalEquity(simulatorState);

  const handleSelectSymbol = (symbol: MarketSymbol) => {
    setSimulatorState((prev) => ({
      ...prev,
      activeSymbol: symbol,
    }));
  };

  const handleExecuteOrder = (params: {
    symbol: MarketSymbol;
    side: OrderSide;
    size: number;
    stopLoss?: number;
    takeProfit?: number;
  }): { ok: boolean; error?: string } => {
    const result = SimulatorService.executeOrder(simulatorState, params);
    if (!result.ok) {
      if (result.errorCode === "INSUFFICIENT_BALANCE") {
        return { ok: false, error: t.simulator.insufficientBalance };
      }
      if (result.errorCode === "INVALID_SL_TP") {
        return { ok: false, error: t.simulator.invalidSlTp };
      }
      return { ok: false, error: t.simulator.invalidSize };
    }

    setSimulatorState(result.nextState);
    return { ok: true };
  };

  const handleClosePosition = (positionId: string) => {
    const { nextState, closedTrade } = SimulatorService.closePosition(simulatorState, positionId);
    setSimulatorState(nextState);

    if (closedTrade) {
      const nextTotals = SimulatorService.calculateTotalEquity(nextState);
      const hasProfit =
        closedTrade.pnl > 0 || nextState.tradeHistory.some((trade) => trade.pnl > 0);
      syncTradeBadges(nextTotals.equity, hasProfit);
    }
  };

  const activeMarket = simulatorState.markets[simulatorState.activeSymbol];

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
            <CandlestickChart className="w-4 h-4" />
            <span>{t.nav.simulator}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{t.simulator.title}</h1>
          <p className="text-sm text-slate-400">{t.simulator.subtitle}</p>
        </div>
      </div>

      {/* Top Account KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <Card padding="sm" className="space-y-1">
          <div className="text-[11px] text-slate-400 flex items-center justify-between">
            <span>{t.simulator.virtualBalance}</span>
            <Wallet className="w-3.5 h-3.5 text-slate-400" />
          </div>
          <div className="text-base sm:text-lg font-extrabold font-mono text-white">
            {formatCurrency(simulatorState.balance)}
          </div>
        </Card>

        <Card padding="sm" className="space-y-1">
          <div className="text-[11px] text-slate-400 flex items-center justify-between">
            <span>{t.simulator.totalEquity}</span>
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
          </div>
          <div className="text-base sm:text-lg font-extrabold font-mono text-cyan-300">
            {formatCurrency(equity)}
          </div>
        </Card>

        <Card padding="sm" className="space-y-1">
          <div className="text-[11px] text-slate-400">{t.simulator.floatingPnl}</div>
          <div
            className={cn(
              "text-base sm:text-lg font-extrabold font-mono",
              floatingPnl >= 0 ? "text-emerald-400" : "text-rose-400"
            )}
          >
            {formatSignedCurrency(floatingPnl)}
          </div>
        </Card>

        <Card padding="sm" className="space-y-1">
          <div className="text-[11px] text-slate-400">{t.simulator.realizedPnl}</div>
          <div
            className={cn(
              "text-base sm:text-lg font-extrabold font-mono",
              realizedPnl >= 0 ? "text-emerald-400" : "text-rose-400"
            )}
          >
            {formatSignedCurrency(realizedPnl)}
          </div>
        </Card>

        <Card padding="sm" className="col-span-2 lg:col-span-1 space-y-1">
          <div className="text-[11px] text-slate-400 flex items-center justify-between">
            <span>{t.simulator.roi}</span>
            <TrendingUp
              className={cn("w-3.5 h-3.5", roiPercent >= 0 ? "text-emerald-400" : "text-rose-400")}
            />
          </div>
          <div
            className={cn(
              "text-base sm:text-lg font-extrabold font-mono",
              roiPercent >= 0 ? "text-emerald-400" : "text-rose-400"
            )}
          >
            {formatPercent(roiPercent)}
          </div>
        </Card>
      </div>

      {/* Main Trading Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <div className="xl:col-span-2 space-y-6">
          <LiveChartSVG
            activeSymbol={simulatorState.activeSymbol}
            onSelectSymbol={handleSelectSymbol}
            markets={simulatorState.markets}
            openPositions={simulatorState.openPositions}
            isRunning={isRunning}
            onToggleRunning={() => setIsRunning((prev) => !prev)}
            speed={speed}
            onChangeSpeed={setSpeed}
          />

          <PositionsTable
            openPositions={simulatorState.openPositions}
            tradeHistory={simulatorState.tradeHistory}
            markets={simulatorState.markets}
            onClosePosition={handleClosePosition}
            onAnalyzeTrade={(trade) => setAnalyzingTrade(trade)}
          />
        </div>

        <div className="space-y-6">
          <OrderPanel
            activeSymbol={simulatorState.activeSymbol}
            currentPrice={activeMarket.currentPrice}
            availableBalance={simulatorState.balance}
            onExecuteOrder={handleExecuteOrder}
          />

          <Leaderboard userRoiPercent={roiPercent} />
        </div>
      </div>

      <AITutorDrawer
        isOpen={Boolean(analyzingTrade)}
        onClose={() => setAnalyzingTrade(null)}
        mode="trade"
        tradeContext={analyzingTrade ? { trade: analyzingTrade } : undefined}
      />
    </div>
  );
}
