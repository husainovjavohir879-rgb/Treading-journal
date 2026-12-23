"use client";

import React, { useState } from "react";
import type { CandleData } from "@/types/lesson";
import { useTranslation } from "@/i18n";

interface CandlestickSVGProps {
  candles: CandleData[];
  revealCandles?: CandleData[];
  showReveal?: boolean;
  supportLevel?: number;
  resistanceLevel?: number;
  height?: number;
}

export function CandlestickSVG({
  candles,
  revealCandles = [],
  showReveal = false,
  supportLevel,
  resistanceLevel,
  height = 240,
}: CandlestickSVGProps) {
  const { t } = useTranslation();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const visibleCandles = showReveal ? [...candles, ...revealCandles] : candles;
  const totalSlots = candles.length + (revealCandles.length > 0 ? revealCandles.length : 0);

  const prices: number[] = [];
  for (const c of visibleCandles) {
    prices.push(c.high, c.low);
  }
  if (supportLevel !== undefined) prices.push(supportLevel);
  if (resistanceLevel !== undefined) prices.push(resistanceLevel);

  const rawMin = Math.min(...prices);
  const rawMax = Math.max(...prices);
  const padding = Math.max(0.5, (rawMax - rawMin) * 0.14);
  const minPrice = rawMin - padding;
  const maxPrice = rawMax + padding;
  const priceSpan = Math.max(0.0001, maxPrice - minPrice);

  const width = 620;
  const padLeft = 14;
  const padRight = 56;
  const padTop = 18;
  const padBottom = 26;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const yForPrice = (p: number) => padTop + ((maxPrice - p) / priceSpan) * plotH;
  const slotWidth = plotW / Math.max(1, totalSlots);
  const candleBodyWidth = Math.min(28, Math.max(10, slotWidth * 0.56));

  const gridLines = 4;
  const hoveredCandle = hoveredIdx !== null ? visibleCandles[hoveredIdx] : null;

  return (
    <div className="rounded-2xl bg-slate-950/95 border border-slate-800 p-3 select-none">
      {/* Header legend & hover OHLC */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2 px-1 text-[11px]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" />
            {t.learn.chartLegendBull}
          </span>
          <span className="inline-flex items-center gap-1.5 text-rose-400 font-semibold">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-500 inline-block" />
            {t.learn.chartLegendBear}
          </span>
        </div>

        {hoveredCandle ? (
          <div className="flex items-center gap-2.5 font-mono text-slate-300 bg-slate-900 px-2.5 py-0.5 rounded-lg border border-slate-800">
            <span className="text-slate-400">{hoveredCandle.time}</span>
            <span>O:{hoveredCandle.open}</span>
            <span className="text-emerald-400">H:{hoveredCandle.high}</span>
            <span className="text-rose-400">L:{hoveredCandle.low}</span>
            <span className="font-bold text-white">C:{hoveredCandle.close}</span>
          </div>
        ) : (
          <div className="text-slate-500 font-mono">OHLC</div>
        )}
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        {/* Horizontal Gridlines & Price Axis */}
        {Array.from({ length: gridLines + 1 }).map((_, idx) => {
          const ratio = idx / gridLines;
          const y = padTop + ratio * plotH;
          const priceVal = maxPrice - ratio * priceSpan;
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
                {priceVal.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Future/Outcome placeholder or revealed zone */}
        {revealCandles.length > 0 && (
          <g>
            <rect
              x={padLeft + candles.length * slotWidth}
              y={padTop}
              width={revealCandles.length * slotWidth}
              height={plotH}
              fill={showReveal ? "rgba(16, 185, 129, 0.06)" : "rgba(51, 65, 85, 0.22)"}
              rx={6}
            />
            <line
              x1={padLeft + candles.length * slotWidth}
              y1={padTop}
              x2={padLeft + candles.length * slotWidth}
              y2={padTop + plotH}
              stroke="#475569"
              strokeDasharray="4 4"
              strokeWidth={1.5}
            />
            {!showReveal ? (
              <text
                x={padLeft + (candles.length + revealCandles.length / 2) * slotWidth}
                y={padTop + plotH / 2 + 6}
                textAnchor="middle"
                fill="#94a3b8"
                fontSize="22"
                fontWeight="bold"
              >
                ?
              </text>
            ) : (
              <text
                x={padLeft + (candles.length + revealCandles.length / 2) * slotWidth}
                y={padTop + 12}
                textAnchor="middle"
                fill="#34d399"
                fontSize="10"
                fontWeight="bold"
              >
                {t.learn.chartRevealedZone}
              </text>
            )}
          </g>
        )}

        {/* Support Level Line */}
        {supportLevel !== undefined && (
          <g>
            <line
              x1={padLeft}
              y1={yForPrice(supportLevel)}
              x2={width - padRight}
              y2={yForPrice(supportLevel)}
              stroke="#10b981"
              strokeDasharray="5 4"
              strokeWidth={1.5}
            />
            <rect
              x={padLeft + 4}
              y={yForPrice(supportLevel) - 15}
              width={56}
              height={13}
              rx={4}
              fill="#064e3b"
            />
            <text
              x={padLeft + 8}
              y={yForPrice(supportLevel) - 6}
              fill="#6ee7b7"
              fontSize="9"
              fontWeight="bold"
            >
              SUP {supportLevel}
            </text>
          </g>
        )}

        {/* Resistance Level Line */}
        {resistanceLevel !== undefined && (
          <g>
            <line
              x1={padLeft}
              y1={yForPrice(resistanceLevel)}
              x2={width - padRight}
              y2={yForPrice(resistanceLevel)}
              stroke="#f43f5e"
              strokeDasharray="5 4"
              strokeWidth={1.5}
            />
            <rect
              x={padLeft + 4}
              y={yForPrice(resistanceLevel) + 3}
              width={58}
              height={13}
              rx={4}
              fill="#4c0519"
            />
            <text
              x={padLeft + 8}
              y={yForPrice(resistanceLevel) + 12}
              fill="#fda4af"
              fontSize="9"
              fontWeight="bold"
            >
              RES {resistanceLevel}
            </text>
          </g>
        )}

        {/* Candlesticks */}
        {visibleCandles.map((c, idx) => {
          const isBull = c.close >= c.open;
          const color = isBull ? "#10b981" : "#f43f5e";
          const cx = padLeft + idx * slotWidth + slotWidth / 2;
          const yHigh = yForPrice(c.high);
          const yLow = yForPrice(c.low);
          const yOpen = yForPrice(c.open);
          const yClose = yForPrice(c.close);
          const bodyTop = Math.min(yOpen, yClose);
          const bodyHeight = Math.max(2.5, Math.abs(yClose - yOpen));
          const isHovered = hoveredIdx === idx;
          const isRevealed = idx >= candles.length;

          return (
            <g
              key={`${c.time}-${idx}`}
              onMouseEnter={() => setHoveredIdx(idx)}
              className="cursor-crosshair"
              opacity={isRevealed ? 0.98 : 1}
            >
              {/* Hover highlight band */}
              {isHovered && (
                <rect
                  x={cx - slotWidth / 2}
                  y={padTop}
                  width={slotWidth}
                  height={plotH}
                  fill="rgba(148, 163, 184, 0.09)"
                />
              )}
              {/* Wick */}
              <line
                x1={cx}
                y1={yHigh}
                x2={cx}
                y2={yLow}
                stroke={color}
                strokeWidth={isHovered ? 2.5 : 2}
              />
              {/* Body */}
              <rect
                x={cx - candleBodyWidth / 2}
                y={bodyTop}
                width={candleBodyWidth}
                height={bodyHeight}
                rx={2.5}
                fill={color}
                stroke={isHovered ? "#ffffff" : "none"}
                strokeWidth={isHovered ? 1 : 0}
              />
              {/* Time label */}
              <text
                x={cx}
                y={height - 6}
                textAnchor="middle"
                fill={isHovered ? "#e2e8f0" : "#64748b"}
                fontSize="9"
                fontFamily="monospace"
              >
                {c.time}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
