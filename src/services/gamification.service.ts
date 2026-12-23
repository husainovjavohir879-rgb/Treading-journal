import type { BadgeDefinition, BadgeId, GameState, LevelInfo } from "@/types/user";
import { getTodayDateString, getYesterdayDateString } from "@/lib/utils";
import { LEARNING_MODULES } from "@/data/lessons";

export const MAX_HEARTS = 5;
export const HEART_REGEN_MS = 15 * 60 * 1000; // 15 minutes per heart

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  { id: "first_lesson", icon: "Award", color: "emerald" },
  { id: "streak_3", icon: "Flame", color: "amber" },
  { id: "pattern_master", icon: "CandlestickChart", color: "cyan" },
  { id: "risk_guardian", icon: "ShieldCheck", color: "rose" },
  { id: "first_profit", icon: "TrendingUp", color: "emerald" },
  { id: "high_roller", icon: "Crown", color: "amber" },
  { id: "module_1_complete", icon: "Compass", color: "cyan" },
  { id: "module_4_complete", icon: "Brain", color: "rose" },
];

export const INITIAL_GAME_STATE: GameState = {
  xp: 0,
  hearts: MAX_HEARTS,
  maxHearts: MAX_HEARTS,
  lastHeartLostAt: null,
  streak: 1,
  lastActiveDate: null,
  completedLessonIds: [],
  unlockedBadges: [],
  totalCorrectAnswers: 0,
  totalQuestionsAnswered: 0,
};

export class GamificationService {
  static getLevelInfo(xp: number): LevelInfo {
    const safeXp = Math.max(0, xp);
    // Level 1: 0-99, Level 2: 100-249, Level 3: 250-449, etc.
    const level = Math.floor(Math.sqrt(safeXp / 50)) + 1;
    const currentLevelFloor = (level - 1) * (level - 1) * 50;
    const nextLevelFloor = level * level * 50;
    const span = Math.max(1, nextLevelFloor - currentLevelFloor);
    const progressPercent = Math.min(
      100,
      Math.max(0, Math.round(((safeXp - currentLevelFloor) / span) * 100))
    );

    return {
      level,
      currentLevelXp: safeXp - currentLevelFloor,
      nextLevelXp: nextLevelFloor - safeXp,
      progressPercent,
    };
  }

  static regenerateHeartsIfNeeded(state: GameState, now = Date.now()): GameState {
    if (state.hearts >= MAX_HEARTS || !state.lastHeartLostAt) {
      return state;
    }

    const elapsed = now - state.lastHeartLostAt;
    const recovered = Math.floor(elapsed / HEART_REGEN_MS);
    if (recovered <= 0) return state;

    const nextHearts = Math.min(MAX_HEARTS, state.hearts + recovered);
    return {
      ...state,
      hearts: nextHearts,
      lastHeartLostAt: nextHearts >= MAX_HEARTS ? null : state.lastHeartLostAt + recovered * HEART_REGEN_MS,
    };
  }

  static loseHeart(state: GameState, now = Date.now()): GameState {
    const nextHearts = Math.max(0, state.hearts - 1);
    return {
      ...state,
      hearts: nextHearts,
      lastHeartLostAt: state.lastHeartLostAt ?? now,
    };
  }

  static refillHearts(state: GameState): GameState {
    return {
      ...state,
      hearts: MAX_HEARTS,
      lastHeartLostAt: null,
    };
  }

  static updateDailyStreak(state: GameState): GameState {
    const today = getTodayDateString();
    const yesterday = getYesterdayDateString();

    if (state.lastActiveDate === today) {
      return state;
    }

    if (state.lastActiveDate === yesterday) {
      return {
        ...state,
        streak: state.streak + 1,
        lastActiveDate: today,
      };
    }

    return {
      ...state,
      streak: Math.max(1, state.lastActiveDate ? 1 : state.streak),
      lastActiveDate: today,
    };
  }

  static isLessonUnlocked(lessonId: string, completedLessonIds: string[]): boolean {
    const allLessons = LEARNING_MODULES.flatMap((m) => m.lessons);
    const idx = allLessons.findIndex((l) => l.id === lessonId);
    if (idx <= 0) return true;
    const prevLesson = allLessons[idx - 1];
    return completedLessonIds.includes(prevLesson.id);
  }

  static completeLesson(
    state: GameState,
    lessonId: string,
    xpEarned: number,
    correctCount: number,
    totalCount: number
  ): { nextState: GameState; newlyUnlockedBadges: BadgeId[] } {
    const withStreak = this.updateDailyStreak(state);
    const isAlreadyCompleted = withStreak.completedLessonIds.includes(lessonId);
    const completedLessonIds = isAlreadyCompleted
      ? withStreak.completedLessonIds
      : [...withStreak.completedLessonIds, lessonId];

    // Give full XP first time, 35% XP on review
    const actualXp = isAlreadyCompleted ? Math.round(xpEarned * 0.35) : xpEarned;

    const updated: GameState = {
      ...withStreak,
      xp: withStreak.xp + actualXp,
      completedLessonIds,
      totalCorrectAnswers: withStreak.totalCorrectAnswers + correctCount,
      totalQuestionsAnswered: withStreak.totalQuestionsAnswered + totalCount,
    };

    const { nextState, newlyUnlockedBadges } = this.evaluateBadges(updated);
    return { nextState, newlyUnlockedBadges };
  }

  static evaluateBadges(
    state: GameState,
    simulatorEquity?: number,
    hasProfitableTrade?: boolean
  ): { nextState: GameState; newlyUnlockedBadges: BadgeId[] } {
    const existing = new Set<BadgeId>(state.unlockedBadges);
    const newlyUnlocked: BadgeId[] = [];

    const unlock = (id: BadgeId) => {
      if (!existing.has(id)) {
        existing.add(id);
        newlyUnlocked.push(id);
      }
    };

    if (state.completedLessonIds.length >= 1) unlock("first_lesson");
    if (state.streak >= 3) unlock("streak_3");

    const mod1Lessons = LEARNING_MODULES[0]?.lessons.map((l) => l.id) ?? [];
    if (mod1Lessons.length > 0 && mod1Lessons.every((id) => state.completedLessonIds.includes(id))) {
      unlock("module_1_complete");
    }

    const mod2Lessons = LEARNING_MODULES[1]?.lessons.map((l) => l.id) ?? [];
    if (mod2Lessons.length > 0 && mod2Lessons.every((id) => state.completedLessonIds.includes(id))) {
      unlock("pattern_master");
    }

    const mod4Lessons = LEARNING_MODULES[3]?.lessons.map((l) => l.id) ?? [];
    if (mod4Lessons.some((id) => state.completedLessonIds.includes(id))) {
      unlock("risk_guardian");
    }
    if (mod4Lessons.length > 0 && mod4Lessons.every((id) => state.completedLessonIds.includes(id))) {
      unlock("module_4_complete");
    }

    if (hasProfitableTrade) unlock("first_profit");
    if (typeof simulatorEquity === "number" && simulatorEquity >= 11000) unlock("high_roller");

    return {
      nextState: {
        ...state,
        unlockedBadges: Array.from(existing),
      },
      newlyUnlockedBadges: newlyUnlocked,
    };
  }
}
