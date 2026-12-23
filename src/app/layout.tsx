import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { LanguageProvider } from "@/i18n";
import { GameStateProvider } from "@/components/layout/GameStateProvider";
import { Navbar } from "@/components/layout/Navbar";
import { ApiKeySettingsModal } from "@/components/features/settings/ApiKeySettingsModal";

export const metadata: Metadata = {
  title: "TradeQuest — Gamified Trading Academy & Paper Simulator",
  description:
    "Duolingo-style trading education platform with interactive candlestick quizzes, $10,000 paper trading simulator, and multilingual AI Tutor.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="uz" className="dark">
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased selection:bg-emerald-500/30 selection:text-emerald-200">
        <LanguageProvider>
          <GameStateProvider>
            <div className="min-h-screen flex flex-col bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-slate-950 to-slate-950">
              <Navbar />
              <main className="flex-1 w-full max-w-7xl mx-auto px-3 sm:px-6 py-6 sm:py-8">
                {children}
              </main>
              <ApiKeySettingsModal />
            </div>
          </GameStateProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
