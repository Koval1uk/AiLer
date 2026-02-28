import { NextRequest, NextResponse } from "next/server";
import { anthropic, MODEL } from "@/lib/anthropic";
import { notesPrompt, type Language } from "@/lib/prompts";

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
      system: notesPrompt(language),
      messages: [
        {
          role: "user",
          content: text,
        },
      ],
    });

    const notes =
      message.content[0].type === "text" ? message.content[0].text : "";

    return NextResponse.json({ notes });
  } catch (error) {
    const msg =
      error instanceof Error ? error.message : "Failed to generate notes.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
