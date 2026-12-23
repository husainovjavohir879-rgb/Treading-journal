"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Trash2,
  XCircle,
} from "lucide-react";
import { useTranslation } from "@/i18n";
import type { Locale } from "@/types/i18n";
import { StorageService } from "@/services/storage.service";
import { AIService } from "@/services/ai.service";
import { useGameState } from "@/components/layout/GameStateProvider";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { maskApiKey } from "@/lib/utils";

const LOCALE_OPTIONS: Array<{ code: Locale; label: string; flag: string }> = [
  { code: "uz", label: "O'zbekcha", flag: "🇺🇿" },
  { code: "en", label: "English", flag: "🇬🇧" },
  { code: "ru", label: "Русский", flag: "🇷🇺" },
];

export function ApiKeySettingsModal() {
  const { locale, setLocale, t } = useTranslation();
  const { isSettingsOpen, closeSettings, refreshApiKeyStatus, resetAllProgress } = useGameState();

  const [apiKeyInput, setApiKeyInput] = useState("");
  const [savedKeyPreview, setSavedKeyPreview] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (isSettingsOpen) {
      const existing = StorageService.getOpenAIKey();
      setApiKeyInput(existing);
      setSavedKeyPreview(existing ? maskApiKey(existing) : "");
      setStatusBanner(null);
      setConfirmReset(false);
    }
  }, [isSettingsOpen]);

  const handleSaveKey = () => {
    const trimmed = apiKeyInput.trim();
    StorageService.setOpenAIKey(trimmed);
    setSavedKeyPreview(trimmed ? maskApiKey(trimmed) : "");
    refreshApiKeyStatus();
    setStatusBanner({
      type: "success",
      text: trimmed ? t.settings.keySaved : t.settings.keyCleared,
    });
  };

  const handleClearKey = () => {
    StorageService.clearOpenAIKey();
    setApiKeyInput("");
    setSavedKeyPreview("");
    refreshApiKeyStatus();
    setStatusBanner({
      type: "success",
      text: t.settings.keyCleared,
    });
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setStatusBanner(null);
    const keyToTest = apiKeyInput.trim();
    const res = await AIService.testConnection(keyToTest, locale);
    setTesting(false);

    if (res.ok) {
      if (keyToTest) {
        StorageService.setOpenAIKey(keyToTest);
        setSavedKeyPreview(maskApiKey(keyToTest));
        refreshApiKeyStatus();
      }
      setStatusBanner({
        type: "success",
        text: t.settings.connectionSuccess,
      });
    } else {
      setStatusBanner({
        type: "error",
        text:
          res.error === "NO_API_KEY"
            ? t.aiTutor.missingKeyDesc
            : `${t.settings.connectionFailed}${res.message ? ` (${res.message})` : ""}`,
      });
    }
  };

  const handleResetProgress = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      return;
    }
    resetAllProgress();
    setConfirmReset(false);
    setStatusBanner({
      type: "success",
      text: t.settings.resetSuccess,
    });
  };

  return (
    <Modal
      isOpen={isSettingsOpen}
      onClose={closeSettings}
      title={t.settings.title}
      subtitle={t.settings.subtitle}
      maxWidth="lg"
    >
      <div className="space-y-6">
        {statusBanner && (
          <div
            className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-sm ${
              statusBanner.type === "success"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : "bg-rose-500/10 border-rose-500/30 text-rose-300"
            }`}
          >
            {statusBanner.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0" />
            ) : (
              <XCircle className="w-4 h-4 mt-0.5 shrink-0" />
            )}
            <span>{statusBanner.text}</span>
          </div>
        )}

        {/* Language Section */}
        <section className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Globe className="w-4 h-4 text-cyan-400" />
            <span>{t.settings.languageSection}</span>
          </div>
          <p className="text-xs text-slate-400">{t.settings.languageDesc}</p>
          <div className="grid grid-cols-3 gap-2.5">
            {LOCALE_OPTIONS.map((opt) => {
              const active = locale === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLocale(opt.code)}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                    active
                      ? "bg-cyan-500/15 border-cyan-400 text-cyan-200 shadow-md shadow-cyan-500/10"
                      : "bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700 hover:bg-slate-800/50"
                  }`}
                >
                  <span>{opt.flag}</span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </section>

        <div className="border-t border-slate-800" />

        {/* BYOK OpenAI Key Section */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-white">
              <KeyRound className="w-4 h-4 text-emerald-400" />
              <span>{t.settings.apiKeySection}</span>
            </div>
            {savedKeyPreview ? (
              <Badge variant="emerald">{savedKeyPreview}</Badge>
            ) : (
              <Badge variant="slate">{t.nav.byokMissing}</Badge>
            )}
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">{t.settings.apiKeyDesc}</p>

          <div className="relative">
            <input
              type={showKey ? "text" : "password"}
              value={apiKeyInput}
              onChange={(e) => setApiKeyInput(e.target.value)}
              placeholder={t.settings.apiKeyPlaceholder}
              autoComplete="off"
              spellCheck={false}
              className="w-full rounded-xl bg-slate-950 border border-slate-700/80 px-3.5 py-2.5 pr-20 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-emerald-500 transition-colors font-mono"
            />
            <button
              type="button"
              onClick={() => setShowKey((prev) => !prev)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1 text-xs text-slate-400 hover:text-white px-2 py-1 rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showKey ? t.settings.hideKey : t.settings.showKey}</span>
            </button>
          </div>

          <p className="text-[11px] text-slate-500">{t.settings.envFallbackNote}</p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Button variant="emerald" size="sm" onClick={handleSaveKey}>
              {t.settings.saveKey}
            </Button>
            <Button
              variant="secondary"
              size="sm"
              loading={testing}
              onClick={handleTestConnection}
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              {testing ? t.settings.testingConnection : t.settings.testConnection}
            </Button>
            {savedKeyPreview && (
              <Button variant="ghost" size="sm" onClick={handleClearKey} className="text-rose-400 hover:text-rose-300">
                <Trash2 className="w-3.5 h-3.5" />
                {t.settings.clearKey}
              </Button>
            )}
          </div>
        </section>

        <div className="border-t border-slate-800" />

        {/* Reset Progress Section */}
        <section className="rounded-2xl bg-rose-950/20 border border-rose-500/20 p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-semibold text-rose-300">
            <ShieldAlert className="w-4 h-4" />
            <span>{t.settings.dangerZone}</span>
          </div>
          <p className="text-xs text-slate-400">{t.settings.resetDesc}</p>
          <div className="flex items-center gap-2.5">
            <Button variant="rose" size="sm" onClick={handleResetProgress}>
              <RotateCcw className="w-3.5 h-3.5" />
              {confirmReset ? t.settings.resetConfirm : t.settings.resetButton}
            </Button>
            {confirmReset && (
              <Button variant="ghost" size="sm" onClick={() => setConfirmReset(false)}>
                {t.common.cancel}
              </Button>
            )}
          </div>
        </section>
      </div>
    </Modal>
  );
}
