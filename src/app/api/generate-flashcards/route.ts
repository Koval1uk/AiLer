import { NextRequest, NextResponse } from "next/server";
import { anthropic, MODEL } from "@/lib/anthropic";
import { flashcardsPrompt, type Language } from "@/lib/prompts";

export async function POST(request: NextRequest) {
  try {
    const { text, language } = (await request.json()) as {
      text: string;
      language: Language;
    };

    if (!text) {
      return NextResponse.json(
        { error: "No document text provided." },
        { status: 400 }
      );
    }

    const message = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 4096,
      system: flashcardsPrompt(language),
      messages: [
        {
          role: "user",
          content: text,
        },
      ],
    });

    const raw =
      message.content[0].type === "text" ? message.content[0].text : "[]";

    const flashcards = JSON.parse(raw);

    return NextResponse.json({ flashcards });
  } catch (error) {
    const msg =
      error instanceof Error
        ? error.message
        : "Failed to generate flashcards.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
