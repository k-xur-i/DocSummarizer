import { extractTextFromImage, OcrProgress } from "./ocr";

export interface ExtractionMetadata {
  method: "pdf-parse" | "tesseract-ocr";
  filename: string;
  fileSize: number;
  wordCount: number;
  charCount: number;
  pageCount?: number;
  confidence?: number;
  durationMs: number;
}

export interface ExtractionResult {
  text: string;
  metadata: ExtractionMetadata;
}

export async function extractDocumentText(
  file: File,
  onProgress?: (progress: { status: string; percent: number }) => void
): Promise<ExtractionResult> {
  const startTime = performance.now();
  const isPdf =
    file.type === "application/pdf" ||
    file.name.toLowerCase().endsWith(".pdf");

  if (isPdf) {
    if (onProgress) {
      onProgress({ status: "Uploading & parsing PDF document...", percent: 20 });
    }

    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("/api/parse-pdf", {
      method: "POST",
      body: formData,
    });

    if (onProgress) {
      onProgress({ status: "Finalizing PDF text extraction...", percent: 80 });
    }

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Failed to extract text from PDF document.");
    }

    const durationMs = Math.round(performance.now() - startTime);
    const rawText = data.text || "";
    const words = rawText.trim() ? rawText.trim().split(/\s+/).length : 0;

    if (onProgress) {
      onProgress({ status: "Extraction complete", percent: 100 });
    }

    return {
      text: rawText,
      metadata: {
        method: "pdf-parse",
        filename: file.name,
        fileSize: file.size,
        wordCount: words,
        charCount: rawText.length,
        pageCount: data.numpages || 1,
        durationMs,
      },
    };
  } else {
    // Image OCR via client-side Tesseract.js
    if (onProgress) {
      onProgress({ status: "Initializing Tesseract OCR worker...", percent: 10 });
    }

    const ocrResult = await extractTextFromImage(file, (ocrProg: OcrProgress) => {
      if (onProgress) {
        const friendlyStatus =
          ocrProg.status === "loading tesseract core"
            ? "Loading OCR core..."
            : ocrProg.status === "initializing api"
            ? "Initializing OCR engine..."
            : ocrProg.status === "recognizing text"
            ? `Recognizing characters: ${ocrProg.progress}%`
            : `Processing OCR (${ocrProg.status})...`;

        onProgress({
          status: friendlyStatus,
          percent: ocrProg.progress,
        });
      }
    });

    const durationMs = Math.round(performance.now() - startTime);
    const rawText = ocrResult.text || "";
    const words = rawText.trim() ? rawText.trim().split(/\s+/).length : 0;

    if (onProgress) {
      onProgress({ status: "OCR extraction complete", percent: 100 });
    }

    return {
      text: rawText,
      metadata: {
        method: "tesseract-ocr",
        filename: file.name,
        fileSize: file.size,
        wordCount: words,
        charCount: rawText.length,
        confidence: Math.round(ocrResult.confidence),
        durationMs,
      },
    };
  }
}
