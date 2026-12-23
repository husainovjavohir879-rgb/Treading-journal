import type { LocalizedText } from "./i18n";

export interface CandleData {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
}

export type QuizType = "predict_move" | "pattern_id" | "risk_calc";

export interface QuizOption {
  id: string;
  label: LocalizedText;
}

export interface QuizQuestion {
  id: string;
  type: QuizType;
  prompt: LocalizedText;
  candles?: CandleData[];
  revealCandles?: CandleData[];
  supportLevel?: number;
  resistanceLevel?: number;
  options: QuizOption[];
  correctOptionId: string;
  explanation: LocalizedText;
  patternTag?: string;
}

export interface LessonNode {
  id: string;
  moduleId: string;
  order: number;
  title: LocalizedText;
  description: LocalizedText;
  xpReward: number;
  icon: string;
  questions: QuizQuestion[];
}

export interface ModuleInfo {
  id: string;
  order: number;
  title: LocalizedText;
  subtitle: LocalizedText;
  themeColor: "cyan" | "emerald" | "amber" | "rose";
  lessons: LessonNode[];
}
