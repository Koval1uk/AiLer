import mammoth from "mammoth";
import { parseOffice } from "officeparser";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const WARN_CHAR_LIMIT = 50_000;
const HARD_CHAR_LIMIT = 100_000;

export interface ExtractionResult {
  text: string;
  wordCount: number;
  charCount: number;
  truncated: boolean;
  warning?: string;
}

export async function extractTextFromDocx(
  buffer: Buffer
): Promise<ExtractionResult> {
  const result = await mammoth.extractRawText({ buffer });
  return processText(result.value);
}

export async function extractTextFromPptx(
  buffer: Buffer
): Promise<ExtractionResult> {
  const ast = await parseOffice(buffer);
  const text = ast.toText();
  return processText(text);
}

function processText(raw: string): ExtractionResult {
  const charCount = raw.length;
  let text = raw;
  let truncated = false;
  let warning: string | undefined;

  if (charCount > HARD_CHAR_LIMIT) {
    text = raw.slice(0, HARD_CHAR_LIMIT);
    truncated = true;
    warning = `Document exceeded ${HARD_CHAR_LIMIT.toLocaleString()} characters and was truncated.`;
  } else if (charCount > WARN_CHAR_LIMIT) {
    warning = `Document is large (${charCount.toLocaleString()} characters). AI processing may be slower.`;
  }

  const wordCount = text.split(/\s+/).filter(Boolean).length;

  return { text, wordCount, charCount, truncated, warning };
}

export function validateFileSize(size: number): void {
  if (size > MAX_FILE_SIZE) {
    throw new Error(
      `File size exceeds maximum of ${MAX_FILE_SIZE / 1024 / 1024}MB.`
    );
  }
}

export function getFileExtension(filename: string): string {
  return filename.split(".").pop()?.toLowerCase() ?? "";
}
