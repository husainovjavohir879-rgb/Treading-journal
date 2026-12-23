export type BadgeId =
  | "first_lesson"
  | "streak_3"
  | "pattern_master"
  | "risk_guardian"
  | "first_profit"
  | "high_roller"
  | "module_1_complete"
  | "module_4_complete";

export interface BadgeDefinition {
  id: BadgeId;
  icon: string;
  color: "emerald" | "amber" | "cyan" | "rose";
}

export interface GameState {
  xp: number;
  hearts: number;
  maxHearts: number;
  lastHeartLostAt: number | null;
  streak: number;
  lastActiveDate: string | null; // YYYY-MM-DD
  completedLessonIds: string[];
  unlockedBadges: BadgeId[];
  totalCorrectAnswers: number;
  totalQuestionsAnswered: number;
}

export interface LevelInfo {
  level: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
}
