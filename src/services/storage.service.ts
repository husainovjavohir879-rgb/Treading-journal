import type { Locale } from "@/types/i18n";
import type { GameState } from "@/types/user";
import type { SimulatorState } from "@/types/simulator";

const STORAGE_KEYS = {
  LOCALE: "tradequest_locale",
  GAME_STATE: "tradequest_game_state",
  SIMULATOR_STATE: "tradequest_simulator_state",
  OPENAI_KEY: "tradequest_openai_key",
} as const;

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export class StorageService {
  static getItem<T>(key: string, fallback: T): T {
    if (!isBrowser()) return fallback;
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }

  static setItem<T>(key: string, value: T): void {
    if (!isBrowser()) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Ignore quota errors gracefully
    }
  }

  static removeItem(key: string): void {
    if (!isBrowser()) return;
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore errors
    }
  }

  static getLocale(): Locale {
    if (!isBrowser()) return "uz";
    try {
      const raw = window.localStorage.getItem(STORAGE_KEYS.LOCALE);
      if (raw === "uz" || raw === "en" || raw === "ru") return raw;
      // Handle JSON-serialized fallback
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed === "uz" || parsed === "en" || parsed === "ru") return parsed;
      }
      return "uz";
    } catch {
      return "uz";
    }
  }

  static setLocale(locale: Locale): void {
    if (!isBrowser()) return;
    try {
      window.localStorage.setItem(STORAGE_KEYS.LOCALE, locale);
    } catch {
      // Ignore
    }
  }

  static getOpenAIKey(): string {
    if (!isBrowser()) return "";
    try {
      return window.localStorage.getItem(STORAGE_KEYS.OPENAI_KEY) ?? "";
    } catch {
      return "";
    }
  }

  static setOpenAIKey(apiKey: string): void {
    if (!isBrowser()) return;
    try {
      const trimmed = apiKey.trim();
      if (!trimmed) {
        window.localStorage.removeItem(STORAGE_KEYS.OPENAI_KEY);
      } else {
        window.localStorage.setItem(STORAGE_KEYS.OPENAI_KEY, trimmed);
      }
    } catch {
      // Ignore
    }
  }

  static clearOpenAIKey(): void {
    this.removeItem(STORAGE_KEYS.OPENAI_KEY);
  }

  static getGameState(fallback: GameState): GameState {
    return this.getItem<GameState>(STORAGE_KEYS.GAME_STATE, fallback);
  }

  static setGameState(state: GameState): void {
    this.setItem(STORAGE_KEYS.GAME_STATE, state);
  }

  static getSimulatorState(fallback: SimulatorState): SimulatorState {
    return this.getItem<SimulatorState>(STORAGE_KEYS.SIMULATOR_STATE, fallback);
  }

  static setSimulatorState(state: SimulatorState): void {
    this.setItem(STORAGE_KEYS.SIMULATOR_STATE, state);
  }

  static resetProgressData(): void {
    this.removeItem(STORAGE_KEYS.GAME_STATE);
    this.removeItem(STORAGE_KEYS.SIMULATOR_STATE);
  }
}
