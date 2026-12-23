import { NextRequest, NextResponse } from "next/server";
import { AIService, type TutorRequestPayload, type TutorResponsePayload } from "@/services/ai.service";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest): Promise<NextResponse<TutorResponsePayload>> {
  try {
    const headerKey = req.headers.get("x-openai-key")?.trim() ?? "";
    const envKey = process.env.OPENAI_API_KEY?.trim() ?? "";
    const apiKey = headerKey || envKey;

    if (!apiKey) {
      return NextResponse.json(
        {
          ok: false,
          error: "NO_API_KEY",
          message: "No OpenAI API key provided. Please configure your key in Settings.",
        },
        { status: 401 }
      );
    }

    const body = (await req.json().catch(() => null)) as TutorRequestPayload | null;
    if (!body || !body.mode || !body.language) {
      return NextResponse.json(
        {
          ok: false,
          error: "BAD_REQUEST",
          message: "Missing required fields: mode and language.",
        },
        { status: 400 }
      );
    }

    const { systemPrompt, userPrompt } = AIService.buildPrompts(body);
    const result = await AIService.callOpenAI({
      apiKey,
      systemPrompt,
      userPrompt,
      maxTokens: body.mode === "test" ? 30 : 320,
    });

    if (!result.ok) {
      const status = result.error === "INVALID_API_KEY" ? 401 : 502;
      return NextResponse.json(result, { status });
    }

    return NextResponse.json(result, { status: 200 });
  } catch {
    return NextResponse.json(
      {
        ok: false,
        error: "OPENAI_ERROR",
        message: "Unexpected error in AI Tutor endpoint.",
      },
      { status: 500 }
    );
  }
}
