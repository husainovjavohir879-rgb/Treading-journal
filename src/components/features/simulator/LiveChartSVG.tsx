"use client";

import React, { useState } from "react";
import { Pause, Play, Zap } from "lucide-react";
import type { MarketSeries, MarketSymbol, Position, SimulationSpeed } from "@/types/simulator";
import { MARKET_CONFIGS, MARKET_SYMBOLS } from "@/services/simulator.service";
import { useTranslation } from "@/i18n";
import { cn, formatPercent, formatPrice } from "@/lib/utils";
import { Card } from "@/components/ui/Card";

interface LiveChartSVGProps {
  activeSymbol: MarketSymbol;
  onSelectSymbol: (symbol: MarketSymbol) => void;
  markets: Record<MarketSymbol, MarketSeries>;
  openPositions: Position[];
  isRunning: boolean;
  onToggleRunning: () => void;
  speed: SimulationSpeed;
  onChangeSpeed: (speed: SimulationSpeed) => void;
}

const SPEEDS: SimulationSpeed[] = [1, 2, 5];

export function LiveChartSVG({
  activeSymbol,
  onSelectSymbol,
  markets,
  openPositions,
  isRunning,
  onToggleRunning,
  speed,
  onChangeSpeed,
}: LiveChartSVGProps) {
  const { t } = useTranslation();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const series = markets[activeSymbol];
  const config = MARKET_CONFIGS[activeSymbol];
  const candles = series.candles.slice(-42);
  const symbolPositions = openPositions.filter((p) => p.symbol === activeSymbol);

  const changePercent =
    series.open24h > 0 ? ((series.currentPrice - series.open24h) / series.open24h) * 100 : 0;

  // Compute Y range including candles + active SL/TP/Entry lines
  const prices: number[] = [series.currentPrice];
  for (const c of candles) {
    prices.push(c.high, c.low);
  }
  for (const p of symbolPositions) {
    prices.push(p.entryPrice);
    if (p.stopLoss !== undefined) prices.push(p.stopLoss);
    if (p.takeProfit !== undefined) prices.push(p.takeProfit);
  }

  const rawMin = Math.min(...prices);
  const rawMax = Math.max(...prices);
  const pad = Math.max(config.basePrice * 0.0005, (rawMax - rawMin) * 0.12);
  const minPrice = rawMin - pad;
  const maxPrice = rawMax + pad;
  const priceSpan = Math.max(0.00001, maxPrice - minPrice);

  const width = 760;
  const height = 340;
  const padLeft = 12;
  const padRight = 72;
  const padTop = 18;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const yForPrice = (p: number) => padTop + ((maxPrice - p) / priceSpan) * plotH;
  const slotWidth = plotW / Math.max(1, candles.length);
  const bodyWidth = Math.min(14, Math.max(5, slotWidth * 0.62));

  const hoveredCandle = hoveredIdx !== null ? candles[hoveredIdx] : candles[candles.length - 1];
  const currentY = yForPrice(series.currentPrice);
  const isPriceUp = series.currentPrice >= series.open24h;

  return (
    <Card padding="none" className="overflow-hidden">
      {/* Top Toolbar: Asset Tabs + Simulation Playback Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-800/90 bg-slate-900/95">
        {/* Market Asset Selector */}
        <div className="flex flex-wrap items-center gap-1.5">
          {MARKET_SYMBOLS.map((sym) => {
            const m = markets[sym];
            const cfg = MARKET_CONFIGS[sym];
            const pct = m.open24h > 0 ? ((m.currentPrice - m.open24h) / m.open24h) * 100 : 0;
            const active = sym === activeSymbol;
            return (
              <button
                key={sym}
                type="button"
                onClick={() => onSelectSymbol(sym)}
                className={cn(
                  "px-3 py-1.5 rounded-xl border text-left transition-all cursor-pointer",
                  active
                    ? "bg-slate-800 border-cyan-500/50 shadow-sm"
                    : "bg-slate-950/60 border-slate-800 hover:border-slate-700"
                )}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold text-white">{sym}</span>
                  <span
                    className={cn(
                      "text-[10px] font-bold font-mono",
                      pct >= 0 ? "text-emerald-400" : "text-rose-400"
                    )}
                  >
                    {formatPercent(pct)}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-slate-300">
                  {formatPrice(m.currentPrice, cfg.decimals)}
                </div>
              </button>
            );
          })}
        </div>

        {/* Play/Pause & Speed Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleRunning}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer",
              isRunning
                ? "bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25"
                : "bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25"
            )}
          >
            {isRunning ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>{t.simulator.pause}</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{t.simulator.play}</span>
              </>
            )}
          </button>

          <div className="flex items-center bg-slate-950 border border-slate-800 rounded-xl p-0.5">
            <span className="px-1.5 text-[10px] text-slate-500 font-semibold hidden sm:inline">
              <Zap className="w-3 h-3 inline mr-0.5 text-cyan-400" />
              {t.simulator.speed}
            </span>
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onChangeSpeed(s)}
                className={cn(
                  "px-2 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer",
                  speed === s
                    ? "bg-cyan-500 text-slate-950"
                    : "text-slate-400 hover:text-white"
                )}
              >
                {s}x
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Active Pair Info & OHLC Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 bg-slate-950/70 border-b border-slate-800/60 text-xs">
        <div className="flex items-center gap-3">
          <span className="font-bold text-white">{config.name}</span>
          <span className="font-mono text-base font-extrabold text-white">
            {formatPrice(series.currentPrice, config.decimals)}
          </span>
          <span
            className={cn(
              "font-mono font-bold text-xs px-2 py-0.5 rounded-md",
              isPriceUp
                ? "bg-emerald-500/15 text-emerald-300"
                : "bg-rose-500/15 text-rose-300"
            )}
          >
            {formatPercent(changePercent)}
          </span>
        </div>

        {hoveredCandle && (
          <div className="flex flex-wrap items-center gap-2.5 font-mono text-[11px] text-slate-400">
            <span>{hoveredCandle.time}</span>
            <span>
              O:<b className="text-slate-200">{formatPrice(hoveredCandle.open, config.decimals)}</b>
            </span>
            <span>
              H:<b className="text-emerald-400">{formatPrice(hoveredCandle.high, config.decimals)}</b>
            </span>
            <span>
              L:<b className="text-rose-400">{formatPrice(hoveredCandle.low, config.decimals)}</b>
            </span>
            <span>
              C:<b className="text-white">{formatPrice(hoveredCandle.close, config.decimals)}</b>
            </span>
          </div>
        )}
      </div>

      {/* SVG Candlestick Canvas */}
      <div className="p-3 bg-slate-950/90 select-none">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto overflow-visible"
          onMouseLeave={() => setHoveredIdx(null)}
        >
          {/* Horizontal Price Gridlines */}
          {Array.from({ length: 6 }).map((_, idx) => {
            const ratio = idx / 5;
            const y = padTop + ratio * plotH;
            const val = maxPrice - ratio * priceSpan;
            return (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#1e293b"
                  strokeDasharray="3 3"
                  strokeWidth={1}
                />
                <text
                  x={width - padRight + 6}
                  y={y + 3.5}
                  fill="#64748b"
                  fontSize="10"
                  fontFamily="monospace"
                >
                  {formatPrice(val, config.decimals)}
                </text>
              </g>
            );
          })}

          {/* Open Position Lines (Entry / SL / TP) */}
          {symbolPositions.map((pos) => {
            const entryY = yForPrice(pos.entryPrice);
            return (
              <g key={pos.id}>
                <line
                  x1={padLeft}
                  y1={entryY}
                  x2={width - padRight}
                  y2={entryY}
                  stroke="#38bdf8"
                  strokeDasharray="4 4"
                  strokeWidth={1.2}
                />
                <text
                  x={padLeft + 6}
                  y={entryY - 4}
                  fill="#38bdf8"
                  fontSize="9"
                  fontWeight="bold"
                >
                  {pos.side} @ {formatPrice(pos.entryPrice, config.decimals)}
                </text>

                {pos.stopLoss !== undefined && (
                  <>
                    <line
                      x1={padLeft}
                      y1={yForPrice(pos.stopLoss)}
                      x2={width - padRight}
                      y2={yForPrice(pos.stopLoss)}
                      stroke="#f43f5e"
                      strokeDasharray="3 3"
                      strokeWidth={1.2}
                    />
                    <text
                      x={padLeft + 6}
                      y={yForPrice(pos.stopLoss) - 4}
                      fill="#fda4af"
                      fontSize="9"
                      fontWeight="bold"
                    >
                      SL {formatPrice(pos.stopLoss, config.decimals)}
                    </text>
                  </>
                )}

                {pos.takeProfit !== undefined && (
                  <>
                    <line
                      x1={padLeft}
                      y1={yForPrice(pos.takeProfit)}
                      x2={width - padRight}
                      y2={yForPrice(pos.takeProfit)}
                      stroke="#10b981"
                      strokeDasharray="3 3"
                      strokeWidth={1.2}
                    />
                    <text
                      x={padLeft + 6}
                      y={yForPrice(pos.takeProfit) - 4}
                      fill="#6ee7b7"
                      fontSize="9"
                      fontWeight="bold"
                    >
                      TP {formatPrice(pos.takeProfit, config.decimals)}
                    </text>
                  </>
                )}
              </g>
            );
          })}

          {/* Candlesticks */}
          {candles.map((c, idx) => {
            const isBull = c.close >= c.open;
            const color = isBull ? "#10b981" : "#f43f5e";
            const cx = padLeft + idx * slotWidth + slotWidth / 2;
            const yHigh = yForPrice(c.high);
            const yLow = yForPrice(c.low);
            const yOpen = yForPrice(c.open);
            const yClose = yForPrice(c.close);
            const top = Math.min(yOpen, yClose);
            const bodyH = Math.max(2, Math.abs(yClose - yOpen));
            const isHovered = hoveredIdx === idx;

            return (
              <g
                key={`${idx}-${c.time}`}
                onMouseEnter={() => setHoveredIdx(idx)}
                className="cursor-crosshair"
              >
                {isHovered && (
                  <rect
                    x={cx - slotWidth / 2}
                    y={padTop}
                    width={slotWidth}
                    height={plotH}
                    fill="rgba(148, 163, 184, 0.08)"
                  />
                )}
                <line
                  x1={cx}
                  y1={yHigh}
                  x2={cx}
                  y2={yLow}
                  stroke={color}
                  strokeWidth={1.6}
                />
                <rect
                  x={cx - bodyWidth / 2}
                  y={top}
                  width={bodyWidth}
                  height={bodyH}
                  rx={1.5}
                  fill={color}
                />
                {idx % 7 === 0 && (
                  <text
                    x={cx}
                    y={height - 6}
                    textAnchor="middle"
                    fill="#64748b"
                    fontSize="9"
                    fontFamily="monospace"
                  >
                    {c.time.slice(0, 5)}
                  </text>
                )}
              </g>
            );
          })}

          {/* Live Price Line & Tag */}
          <g>
            <line
              x1={padLeft}
              y1={currentY}
              x2={width - padRight}
              y2={currentY}
              stroke={isPriceUp ? "#10b981" : "#f43f5e"}
              strokeDasharray="2 2"
              strokeWidth={1.2}
            />
            <rect
              x={width - padRight + 2}
              y={currentY - 9}
              width={66}
              height={18}
              rx={4}
              fill={isPriceUp ? "#10b981" : "#f43f5e"}
            />
            <text
              x={width - padRight + 35}
              y={currentY + 3.5}
              textAnchor="middle"
              fill="#020617"
              fontSize="10"
              fontWeight="bold"
              fontFamily="monospace"
            >
              {formatPrice(series.currentPrice, config.decimals)}
            </text>
          </g>
        </svg>
      </div>
    </Card>
  );
}
