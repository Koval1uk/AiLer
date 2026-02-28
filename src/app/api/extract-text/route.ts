import { NextRequest, NextResponse } from "next/server";
import {
  extractTextFromDocx,
  extractTextFromPptx,
  validateFileSize,
  getFileExtension,
} from "@/lib/extract-text";
import { anthropic, MODEL } from "@/lib/anthropic";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    validateFileSize(file.size);

    const extension = getFileExtension(file.name);
    const buffer = Buffer.from(await file.arrayBuffer());

    if (extension === "docx") {
      const result = await extractTextFromDocx(buffer);
      return NextResponse.json({
        fileName: file.name,
        ...result,
      });
    }

    if (extension === "pptx") {
      const result = await extractTextFromPptx(buffer);
      return NextResponse.json({
        fileName: file.name,
        ...result,
      });
    }

    if (extension === "pdf") {
      // Send PDF as base64 document to Claude
      const base64 = buffer.toString("base64");

      const message = await anthropic.messages.create({
        model: MODEL,
        max_tokens: 4096,
        messages: [
          {
            role: "user",
            content: [
              {
                type: "document",
                source: {
                  type: "base64",
                  media_type: "application/pdf",
                  data: base64,
                },
              },
              {
                type: "text",
                text: "Extract ALL the text content from this PDF document. Return only the extracted text, preserving the structure (headings, paragraphs, lists) as much as possible. Do not add any commentary.",
              },
            ],
          },
        ],
      });

      const extractedText =
        message.content[0].type === "text" ? message.content[0].text : "";

      const charCount = extractedText.length;
      const wordCount = extractedText.split(/\s+/).filter(Boolean).length;

      return NextResponse.json({
        fileName: file.name,
        text: extractedText,
        wordCount,
        charCount,
        truncated: false,
      });
    }

    return NextResponse.json(
      { error: `Unsupported file type: .${extension}` },
      { status: 400 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to extract text.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
