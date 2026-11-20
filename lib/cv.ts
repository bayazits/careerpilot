import pdf from "pdf-parse/lib/pdf-parse.js";
import mammoth from "mammoth";

export const MAX_CV_FILE_SIZE = 10 * 1024 * 1024;

const SUPPORTED_CV_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export function validateCvFile(file: File): string | null {
  if (file.size > MAX_CV_FILE_SIZE) {
    return "CV file must be smaller than 10 MB.";
  }

  if (!SUPPORTED_CV_TYPES.includes(file.type)) {
    return "Only PDF and DOCX files are supported.";
  }

  return null;
}

export async function extractCvText(file: File): Promise<string> {
  const buffer = Buffer.from(await file.arrayBuffer());

  if (file.type === "application/pdf") {
    const result = await pdf(buffer);
    return result.text;
  }

  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}