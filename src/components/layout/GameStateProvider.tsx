"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { BadgeId, GameState } from "@/types/user";
import type { SimulatorState } from "@/types/simulator";
import { GamificationService, INITIAL_GAME_STATE } from "@/services/gamification.service";
import { createInitialSimulatorState, SimulatorService } from "@/services/simulator.service";
import { StorageService } from "@/services/storage.service";

interface GameStateContextValue {
  gameState: GameState;
  simulatorState: SimulatorState;
  hasApiKey: boolean;
  isSettingsOpen: boolean;
  openSettings: () => void;
  closeSettings: () => void;
  refreshApiKeyStatus: () => void;
  completeLesson: (
    lessonId: string,
    xpEarned: number,
    correctCount: number,
    totalCount: number
  ) => { newlyUnlockedBadges: BadgeId[] };
  loseHeart: () => void;
  refillHearts: () => void;
  setSimulatorState: React.Dispatch<React.SetStateAction<SimulatorState>>;
  syncTradeBadges: (equity: number, hasProfitableTrade: boolean) => void;
  resetAllProgress: () => void;
}

const GameStateContext = createContext<GameStateContextValue | null>(null);

export function GameStateProvider({ children }: { children: React.ReactNode }) {
  const [gameState, setGameState] = useState<GameState>(INITIAL_GAME_STATE);
  const [simulatorState, setSimulatorState] = useState<SimulatorState>(() =>
    createInitialSimulatorState()
  );
  const [hydrated, setHydrated] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Hydrate from localStorage on mount
  useEffect(() => {
    const savedGame = StorageService.getGameState(INITIAL_GAME_STATE);
    const regenGame = GamificationService.regenerateHeartsIfNeeded(savedGame);
    const withStreak = GamificationService.updateDailyStreak(regenGame);
    setGameState(withStreak);

    const savedSim = StorageService.getSimulatorState(createInitialSimulatorState());
    setSimulatorState(savedSim);

    setHasApiKey(Boolean(StorageService.getOpenAIKey()));
    setHydrated(true);
  }, []);

  // Persist gameState changes
  useEffect(() => {
    if (!hydrated) return;
    StorageService.setGameState(gameState);
  }, [gameState, hydrated]);

  // Persist simulatorState changes
  useEffect(() => {
    if (!hydrated) return;
    StorageService.setSimulatorState(simulatorState);
  }, [simulatorState, hydrated]);

  // Periodically check heart regeneration
  useEffect(() => {
    const timer = setInterval(() => {
      setGameState((prev) => GamificationService.regenerateHeartsIfNeeded(prev));
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  const refreshApiKeyStatus = useCallback(() => {
    setHasApiKey(Boolean(StorageService.getOpenAIKey()));
  }, []);

  const openSettings = useCallback(() => setIsSettingsOpen(true), []);
  const closeSettings = useCallback(() => setIsSettingsOpen(false), []);

  const completeLesson = useCallback(
    (lessonId: string, xpEarned: number, correctCount: number, totalCount: number) => {
      let unlocked: BadgeId[] = [];
      setGameState((prev) => {
        const { nextState, newlyUnlockedBadges } = GamificationService.completeLesson(
          prev,
          lessonId,
          xpEarned,
          correctCount,
          totalCount
        );
        unlocked = newlyUnlockedBadges;
        return nextState;
      });
      return { newlyUnlockedBadges: unlocked };
    },
    []
  );

  const loseHeart = useCallback(() => {
    setGameState((prev) => GamificationService.loseHeart(prev));
  }, []);

  const refillHearts = useCallback(() => {
    setGameState((prev) => GamificationService.refillHearts(prev));
  }, []);

  const syncTradeBadges = useCallback((equity: number, hasProfitableTrade: boolean) => {
    setGameState((prev) => {
      const { nextState } = GamificationService.evaluateBadges(prev, equity, hasProfitableTrade);
      return nextState;
    });
  }, []);

  const resetAllProgress = useCallback(() => {
    StorageService.resetProgressData();
    const freshGame = GamificationService.updateDailyStreak(INITIAL_GAME_STATE);
    const freshSim = createInitialSimulatorState();
    setGameState(freshGame);
    setSimulatorState(freshSim);
    StorageService.setGameState(freshGame);
    StorageService.setSimulatorState(freshSim);
  }, []);

  // Re-evaluate simulator equity badges if trades already exist
  useEffect(() => {
    if (!hydrated) return;
    const { equity } = SimulatorService.calculateTotalEquity(simulatorState);
    const hasProfit = simulatorState.tradeHistory.some((t) => t.pnl > 0);
    if (hasProfit || equity >= 11000) {
      syncTradeBadges(equity, hasProfit);
    }
  }, [hydrated, simulatorState.tradeHistory.length, simulatorState, syncTradeBadges]);

  return (
    <GameStateContext.Provider
      value={{
        gameState,
        simulatorState,
        hasApiKey,
        isSettingsOpen,
        openSettings,
        closeSettings,
        refreshApiKeyStatus,
        completeLesson,
        loseHeart,
        refillHearts,
        setSimulatorState,
        syncTradeBadges,
        resetAllProgress,
      }}
    >
      {children}
    </GameStateContext.Provider>
  );
}

export function useGameState(): GameStateContextValue {
  const ctx = useContext(GameStateContext);
  if (!ctx) {
    throw new Error("useGameState must be used within a GameStateProvider");
  }
  return ctx;
}
