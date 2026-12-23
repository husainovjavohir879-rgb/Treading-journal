"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { Locale, LocalizedText, TranslationDictionary } from "@/types/i18n";
import { StorageService } from "@/services/storage.service";
import { uz } from "./uz";
import { en } from "./en";
import { ru } from "./ru";

const DICTIONARIES: Record<Locale, TranslationDictionary> = {
  uz,
  en,
  ru,
};

interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: TranslationDictionary;
  lt: (text: LocalizedText) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("uz");

  useEffect(() => {
    const saved = StorageService.getLocale();
    setLocaleState(saved);
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const setLocale = useCallback((nextLocale: Locale) => {
    setLocaleState(nextLocale);
    StorageService.setLocale(nextLocale);
  }, []);

  const lt = useCallback(
    (text: LocalizedText) => {
      return text[locale] ?? text.uz ?? text.en;
    },
    [locale]
  );

  const value: LanguageContextValue = {
    locale,
    setLocale,
    t: DICTIONARIES[locale],
    lt,
  };

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useTranslation(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useTranslation must be used within a LanguageProvider");
  }
  return ctx;
}
