import type { Locale } from "@/types/i18n";
import type { ClosedTrade } from "@/types/simulator";
import { StorageService } from "./storage.service";

export type TutorMode = "quiz" | "trade" | "test";

export interface QuizTutorContext {
  questionPrompt: string;
  userAnswer: string;
  correctAnswer: string;
  explanation: string;
  patternTag?: string;
}

export interface TradeTutorContext {
  trade: ClosedTrade;
}

export interface TutorRequestPayload {
  mode: TutorMode;
  language: Locale;
  quizContext?: QuizTutorContext;
  tradeContext?: TradeTutorContext;
}

export interface TutorResponsePayload {
  ok: boolean;
  reply?: string;
  error?: "NO_API_KEY" | "INVALID_API_KEY" | "OPENAI_ERROR" | "BAD_REQUEST";
  message?: string;
}

const LANGUAGE_INSTRUCTIONS: Record<Locale, string> = {
  uz: "Respond strictly in natural Uzbek (Latin script). Use clear, beginner-friendly trading terminology.",
  en: "Respond strictly in clear, encouraging English suitable for beginner-to-intermediate traders.",
  ru: "Respond strictly in natural Russian suitable for beginner-to-intermediate traders.",
};

export class AIService {
  // Client-side helper: calls /api/ai/tutor with x-openai-key header from StorageService
  static async requestTutor(payload: TutorRequestPayload, overrideKey?: string): Promise<TutorResponsePayload> {
    const key = (overrideKey ?? StorageService.getOpenAIKey()).trim();
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (key) {
      headers["x-openai-key"] = key;
    }

    try {
      const res = await fetch("/api/ai/tutor", {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as TutorResponsePayload;
      return data;
    } catch {
      return {
        ok: false,
        error: "OPENAI_ERROR",
        message: "Network error while contacting AI Tutor.",
      };
    }
  }

  static async testConnection(apiKey: string, language: Locale): Promise<TutorResponsePayload> {
    return this.requestTutor(
      {
        mode: "test",
        language,
      },
      apiKey
    );
  }

  // Server-side prompt builder & OpenAI API caller
  static buildPrompts(payload: TutorRequestPayload): { systemPrompt: string; userPrompt: string } {
    const langInstruction = LANGUAGE_INSTRUCTIONS[payload.language] ?? LANGUAGE_INSTRUCTIONS.en;

    const systemPrompt = [
      "You are TradeQuest AI Tutor — an encouraging, practical, and sharp trading coach.",
      langInstruction,
      "Keep your response concise (max 150 words), well-structured with 2-3 short bullet points, and actionable. Never give financial advice guarantees; focus on price action, candlestick logic, and risk management.",
    ].join(" ");

    if (payload.mode === "quiz" && payload.quizContext) {
      const q = payload.quizContext;
      const userPrompt = [
        `The student answered a trading quiz question incorrectly and asked why.`,
        q.patternTag ? `Pattern/Concept: ${q.patternTag}` : "",
        `Question: ${q.questionPrompt}`,
        `Student selected: ${q.userAnswer}`,
        `Correct answer: ${q.correctAnswer}`,
        `Base explanation: ${q.explanation}`,
        `Explain clearly why their choice was wrong, what visual or risk clue they missed, and 1 quick tip to remember next time.`,
      ]
        .filter(Boolean)
        .join("\n");

      return { systemPrompt, userPrompt };
    }

    if (payload.mode === "trade" && payload.tradeContext) {
      const t = payload.tradeContext.trade;
      const userPrompt = [
        `Analyze this paper trading simulator trade:`,
        `Asset: ${t.symbol}`,
        `Direction: ${t.side}`,
        `Position Size: $${t.size}`,
        `Entry Price: ${t.entryPrice}`,
        `Exit Price: ${t.exitPrice}`,
        `Close Reason: ${t.closeReason}`,
        `Result PnL: ${t.pnl >= 0 ? "+" : ""}$${t.pnl} (${t.pnlPercent >= 0 ? "+" : ""}${t.pnlPercent}%)`,
        `Give concise coaching: evaluate their entry/exit outcome, risk discipline (whether SL/TP or manual exit worked well), and 1 specific improvement for their next trade.`,
      ].join("\n");

      return { systemPrompt, userPrompt };
    }

    return {
      systemPrompt,
      userPrompt: "Reply with a short 5-word greeting confirming the AI connection works.",
    };
  }

  static async callOpenAI(params: {
    apiKey: string;
    systemPrompt: string;
    userPrompt: string;
    maxTokens?: number;
  }): Promise<TutorResponsePayload> {
    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${params.apiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: params.systemPrompt },
            { role: "user", content: params.userPrompt },
          ],
          temperature: 0.6,
          max_tokens: params.maxTokens ?? 320,
        }),
      });

      if (response.status === 401) {
        return {
          ok: false,
          error: "INVALID_API_KEY",
          message: "Invalid OpenAI API key.",
        };
      }

      if (!response.ok) {
        const errText = await response.text().catch(() => "");
        return {
          ok: false,
          error: "OPENAI_ERROR",
          message: `OpenAI API returned ${response.status}${errText ? `: ${errText.slice(0, 140)}` : ""}`,
        };
      }

      const json = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const reply = json.choices?.[0]?.message?.content?.trim();

      if (!reply) {
        return {
          ok: false,
          error: "OPENAI_ERROR",
          message: "Empty response from OpenAI.",
        };
      }

      return {
        ok: true,
        reply,
      };
    } catch {
      return {
        ok: false,
        error: "OPENAI_ERROR",
        message: "Failed to connect to OpenAI API.",
      };
    }
  }
}
