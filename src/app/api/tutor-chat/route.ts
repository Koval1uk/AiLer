import { NextRequest, NextResponse } from "next/server";
import { anthropic, MODEL } from "@/lib/anthropic";
import { tutorSystemPrompt, type Language } from "@/lib/prompts";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function POST(request: NextRequest) {
  try {
    const { text, language, messages } = (await request.json()) as {
      text: string;
      language: Language;
      messages: ChatMessage[];
    };

    if (!text) {
      return NextResponse.json(
        { error: "No document text provided." },
        { status: 400 }
      );
    }

    if (!messages || messages.length === 0) {
      return NextResponse.json(
        { error: "No messages provided." },
        { status: 400 }
      );
    }

    const response = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system: tutorSystemPrompt(language, text),
      messages,
    });

    const reply =
      response.content[0].type === "text" ? response.content[0].text : "";

    return NextResponse.json({ reply });
  } catch (error) {
    const msg =
      error instanceof Error ? error.message : "Failed to get tutor response.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
