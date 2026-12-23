import type { CandleData } from "@/types/lesson";
import type {
  ClosedTrade,
  CloseReason,
  LeaderboardEntry,
  MarketConfig,
  MarketSeries,
  MarketSymbol,
  OrderSide,
  Position,
  SimulatorState,
} from "@/types/simulator";
import { generateId } from "@/lib/utils";

export const INITIAL_VIRTUAL_BALANCE = 10000;

export const MARKET_CONFIGS: Record<MarketSymbol, MarketConfig> = {
  "BTC/USDT": {
    symbol: "BTC/USDT",
    name: "Bitcoin / Tether",
    basePrice: 67450,
    volatility: 0.0024,
    decimals: 2,
    unitLabel: "USDT",
  },
  "XAU/USD": {
    symbol: "XAU/USD",
    name: "Gold / US Dollar",
    basePrice: 2742.5,
    volatility: 0.0009,
    decimals: 2,
    unitLabel: "USD",
  },
  "EUR/USD": {
    symbol: "EUR/USD",
    name: "Euro / US Dollar",
    basePrice: 1.0845,
    volatility: 0.00045,
    decimals: 4,
    unitLabel: "USD",
  },
};

export const MARKET_SYMBOLS: MarketSymbol[] = ["BTC/USDT", "XAU/USD", "EUR/USD"];

const MOCK_LEADERBOARD_TRADERS: Omit<LeaderboardEntry, "isUser">[] = [
  { id: "m1", name: "Azizbek_FX", xp: 1420, roiPercent: 24.8, avatarColor: "bg-emerald-500" },
  { id: "m2", name: "Elena_Quant", xp: 1280, roiPercent: 18.4, avatarColor: "bg-cyan-500" },
  { id: "m3", name: "SardorCrypto", xp: 940, roiPercent: 11.2, avatarColor: "bg-amber-500" },
  { id: "m4", name: "Marcus_PA", xp: 710, roiPercent: 6.5, avatarColor: "bg-indigo-500" },
  { id: "m5", name: "MadinaTrade", xp: 520, roiPercent: 2.9, avatarColor: "bg-rose-500" },
  { id: "m6", name: "Alex_Scalp", xp: 340, roiPercent: -1.8, avatarColor: "bg-slate-600" },
];

function roundToDecimals(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals);
  return Math.round(value * factor) / factor;
}

function generateInitialCandles(config: MarketConfig, count = 42): MarketSeries {
  const candles: CandleData[] = [];
  let price = config.basePrice * (1 - config.volatility * 6);
  const now = Date.now();
  let momentum = 0;

  for (let i = count - 1; i >= 0; i--) {
    const t = new Date(now - i * 60000);
    const label = `${String(t.getHours()).padStart(2, "0")}:${String(t.getMinutes()).padStart(2, "0")}`;
    const open = price;

    // Smooth wave + noise
    momentum = momentum * 0.55 + (Math.random() - 0.48) * config.volatility;
    const change = open * (momentum + (Math.random() - 0.5) * config.volatility * 1.4);
    const close = Math.max(open * 0.5, open + change);

    const wickUp = Math.abs(open * config.volatility * (0.3 + Math.random() * 0.9));
    const wickDown = Math.abs(open * config.volatility * (0.3 + Math.random() * 0.9));

    const high = Math.max(open, close) + wickUp;
    const low = Math.min(open, close) - wickDown;

    candles.push({
      time: label,
      open: roundToDecimals(open, config.decimals),
      high: roundToDecimals(high, config.decimals),
      low: roundToDecimals(low, config.decimals),
      close: roundToDecimals(close, config.decimals),
    });

    price = close;
  }

  return {
    candles,
    currentPrice: candles[candles.length - 1].close,
    open24h: candles[0].open,
  };
}

export function createInitialSimulatorState(): SimulatorState {
  return {
    balance: INITIAL_VIRTUAL_BALANCE,
    initialBalance: INITIAL_VIRTUAL_BALANCE,
    activeSymbol: "BTC/USDT",
    openPositions: [],
    tradeHistory: [],
    markets: {
      "BTC/USDT": generateInitialCandles(MARKET_CONFIGS["BTC/USDT"]),
      "XAU/USD": generateInitialCandles(MARKET_CONFIGS["XAU/USD"]),
      "EUR/USD": generateInitialCandles(MARKET_CONFIGS["EUR/USD"]),
    },
  };
}

export class SimulatorService {
  static calculatePositionPnL(position: Position, currentPrice: number): { pnl: number; pnlPercent: number } {
    if (position.entryPrice <= 0) return { pnl: 0, pnlPercent: 0 };
    const priceDiffRatio = (currentPrice - position.entryPrice) / position.entryPrice;
    const directionalRatio = position.side === "LONG" ? priceDiffRatio : -priceDiffRatio;
    const pnl = position.size * directionalRatio;
    const pnlPercent = directionalRatio * 100;
    return {
      pnl: Math.round(pnl * 100) / 100,
      pnlPercent: Math.round(pnlPercent * 100) / 100,
    };
  }

  static calculateTotalEquity(state: SimulatorState): {
    equity: number;
    floatingPnl: number;
    lockedMargin: number;
    realizedPnl: number;
    roiPercent: number;
  } {
    let lockedMargin = 0;
    let floatingPnl = 0;

    for (const pos of state.openPositions) {
      lockedMargin += pos.size;
      const marketPrice = state.markets[pos.symbol]?.currentPrice ?? pos.entryPrice;
      const { pnl } = this.calculatePositionPnL(pos, marketPrice);
      floatingPnl += pnl;
    }

    const realizedPnl = state.tradeHistory.reduce((acc, t) => acc + t.pnl, 0);
    const equity = state.balance + lockedMargin + floatingPnl;
    const roiPercent = ((equity - state.initialBalance) / state.initialBalance) * 100;

    return {
      equity: Math.round(equity * 100) / 100,
      floatingPnl: Math.round(floatingPnl * 100) / 100,
      lockedMargin: Math.round(lockedMargin * 100) / 100,
      realizedPnl: Math.round(realizedPnl * 100) / 100,
      roiPercent: Math.round(roiPercent * 100) / 100,
    };
  }

  static stepMarketTick(state: SimulatorState, tickCount: number): {
    nextState: SimulatorState;
    autoClosedTrades: ClosedTrade[];
  } {
    const startNewCandle = tickCount % 4 === 0;
    const nextMarkets = { ...state.markets };

    for (const symbol of MARKET_SYMBOLS) {
      const config = MARKET_CONFIGS[symbol];
      const series = state.markets[symbol];
      const lastCandle = series.candles[series.candles.length - 1];

      // Mean reversion pull toward basePrice so prices stay realistic
      const driftFromBase = (config.basePrice - series.currentPrice) / config.basePrice;
      const meanPull = driftFromBase * 0.04;
      const randomShock = (Math.random() - 0.5) * config.volatility * 1.65;
      const nextRaw = series.currentPrice * (1 + meanPull + randomShock);
      const nextPrice = roundToDecimals(Math.max(config.basePrice * 0.3, nextRaw), config.decimals);

      let nextCandles: CandleData[];
      if (startNewCandle) {
        const now = new Date();
        const label = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
        const newCandle: CandleData = {
          time: label,
          open: series.currentPrice,
          high: Math.max(series.currentPrice, nextPrice),
          low: Math.min(series.currentPrice, nextPrice),
          close: nextPrice,
        };
        nextCandles = [...series.candles.slice(-49), newCandle];
      } else {
        const updatedLast: CandleData = {
          ...lastCandle,
          high: Math.max(lastCandle.high, nextPrice),
          low: Math.min(lastCandle.low, nextPrice),
          close: nextPrice,
        };
        nextCandles = [...series.candles.slice(0, -1), updatedLast];
      }

      nextMarkets[symbol] = {
        ...series,
        candles: nextCandles,
        currentPrice: nextPrice,
      };
    }

    // Check Stop-Loss & Take-Profit triggers across open positions
    const remainingPositions: Position[] = [];
    const autoClosedTrades: ClosedTrade[] = [];
    let balanceDelta = 0;

    for (const pos of state.openPositions) {
      const currentPrice = nextMarkets[pos.symbol].currentPrice;
      let closeReason: CloseReason | null = null;

      if (pos.side === "LONG") {
        if (pos.stopLoss !== undefined && currentPrice <= pos.stopLoss) {
          closeReason = "SL";
        } else if (pos.takeProfit !== undefined && currentPrice >= pos.takeProfit) {
          closeReason = "TP";
        }
      } else {
        if (pos.stopLoss !== undefined && currentPrice >= pos.stopLoss) {
          closeReason = "SL";
        } else if (pos.takeProfit !== undefined && currentPrice <= pos.takeProfit) {
          closeReason = "TP";
        }
      }

      if (closeReason) {
        const { pnl, pnlPercent } = this.calculatePositionPnL(pos, currentPrice);
        balanceDelta += Math.max(0, pos.size + pnl);
        autoClosedTrades.push({
          id: pos.id,
          symbol: pos.symbol,
          side: pos.side,
          size: pos.size,
          entryPrice: pos.entryPrice,
          exitPrice: currentPrice,
          pnl,
          pnlPercent,
          openedAt: pos.openedAt,
          closedAt: Date.now(),
          closeReason,
        });
      } else {
        remainingPositions.push(pos);
      }
    }

    const nextState: SimulatorState = {
      ...state,
      balance: Math.round((state.balance + balanceDelta) * 100) / 100,
      markets: nextMarkets,
      openPositions: remainingPositions,
      tradeHistory:
        autoClosedTrades.length > 0
          ? [...autoClosedTrades, ...state.tradeHistory].slice(0, 50)
          : state.tradeHistory,
    };

    return { nextState, autoClosedTrades };
  }

  static executeOrder(
    state: SimulatorState,
    params: {
      symbol: MarketSymbol;
      side: OrderSide;
      size: number;
      stopLoss?: number;
      takeProfit?: number;
    }
  ): { ok: true; nextState: SimulatorState } | { ok: false; errorCode: "INVALID_SIZE" | "INSUFFICIENT_BALANCE" | "INVALID_SL_TP" } {
    const { symbol, side, size, stopLoss, takeProfit } = params;

    if (!Number.isFinite(size) || size < 10) {
      return { ok: false, errorCode: "INVALID_SIZE" };
    }
    if (size > state.balance) {
      return { ok: false, errorCode: "INSUFFICIENT_BALANCE" };
    }

    const entryPrice = state.markets[symbol].currentPrice;

    if (side === "LONG") {
      if (stopLoss !== undefined && stopLoss >= entryPrice) {
        return { ok: false, errorCode: "INVALID_SL_TP" };
      }
      if (takeProfit !== undefined && takeProfit <= entryPrice) {
        return { ok: false, errorCode: "INVALID_SL_TP" };
      }
    } else {
      if (stopLoss !== undefined && stopLoss <= entryPrice) {
        return { ok: false, errorCode: "INVALID_SL_TP" };
      }
      if (takeProfit !== undefined && takeProfit >= entryPrice) {
        return { ok: false, errorCode: "INVALID_SL_TP" };
      }
    }

    const newPosition: Position = {
      id: generateId("pos"),
      symbol,
      side,
      size: Math.round(size * 100) / 100,
      entryPrice,
      stopLoss,
      takeProfit,
      openedAt: Date.now(),
    };

    return {
      ok: true,
      nextState: {
        ...state,
        balance: Math.round((state.balance - size) * 100) / 100,
        openPositions: [newPosition, ...state.openPositions],
      },
    };
  }

  static closePosition(
    state: SimulatorState,
    positionId: string
  ): { nextState: SimulatorState; closedTrade: ClosedTrade | null } {
    const pos = state.openPositions.find((p) => p.id === positionId);
    if (!pos) return { nextState: state, closedTrade: null };

    const exitPrice = state.markets[pos.symbol].currentPrice;
    const { pnl, pnlPercent } = this.calculatePositionPnL(pos, exitPrice);

    const closedTrade: ClosedTrade = {
      id: pos.id,
      symbol: pos.symbol,
      side: pos.side,
      size: pos.size,
      entryPrice: pos.entryPrice,
      exitPrice,
      pnl,
      pnlPercent,
      openedAt: pos.openedAt,
      closedAt: Date.now(),
      closeReason: "MANUAL",
    };

    const returnedCapital = Math.max(0, pos.size + pnl);

    return {
      closedTrade,
      nextState: {
        ...state,
        balance: Math.round((state.balance + returnedCapital) * 100) / 100,
        openPositions: state.openPositions.filter((p) => p.id !== positionId),
        tradeHistory: [closedTrade, ...state.tradeHistory].slice(0, 50),
      },
    };
  }

  static getLeaderboard(userName: string, userXp: number, userRoiPercent: number): LeaderboardEntry[] {
    const userEntry: LeaderboardEntry = {
      id: "user_self",
      name: userName,
      xp: userXp,
      roiPercent: Math.round(userRoiPercent * 100) / 100,
      isUser: true,
      avatarColor: "bg-gradient-to-br from-emerald-400 to-cyan-500",
    };

    return [...MOCK_LEADERBOARD_TRADERS, userEntry].sort((a, b) => {
      if (b.roiPercent !== a.roiPercent) return b.roiPercent - a.roiPercent;
      return b.xp - a.xp;
    });
  }
}
