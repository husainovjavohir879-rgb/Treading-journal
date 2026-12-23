import type { CandleData } from "./lesson";

export type MarketSymbol = "BTC/USDT" | "XAU/USD" | "EUR/USD";

export type OrderSide = "LONG" | "SHORT";

export type SimulationSpeed = 1 | 2 | 5;

export interface MarketConfig {
  symbol: MarketSymbol;
  name: string;
  basePrice: number;
  volatility: number;
  decimals: number;
  unitLabel: string;
}

export interface Position {
  id: string;
  symbol: MarketSymbol;
  side: OrderSide;
  size: number; // USD margin / position size
  entryPrice: number;
  stopLoss?: number;
  takeProfit?: number;
  openedAt: number;
}

export type CloseReason = "MANUAL" | "SL" | "TP";

export interface ClosedTrade {
  id: string;
  symbol: MarketSymbol;
  side: OrderSide;
  size: number;
  entryPrice: number;
  exitPrice: number;
  pnl: number;
  pnlPercent: number;
  openedAt: number;
  closedAt: number;
  closeReason: CloseReason;
}

export interface MarketSeries {
  candles: CandleData[];
  currentPrice: number;
  open24h: number;
}

export interface SimulatorState {
  balance: number;
  initialBalance: number;
  markets: Record<MarketSymbol, MarketSeries>;
  openPositions: Position[];
  tradeHistory: ClosedTrade[];
  activeSymbol: MarketSymbol;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  xp: number;
  roiPercent: number;
  isUser?: boolean;
  avatarColor: string;
}
