import { createWorker } from "tesseract.js";

export interface OcrProgress {
  status: string;
  progress: number;
}

export interface OcrResult {
  text: string;
  confidence: number;
}

/**
 * Extracts text from an image file using client-side Tesseract.js Web Worker.
 * Supports real-time progress callbacks.
 */
export async function extractTextFromImage(
  imageFile: File | Blob,
  onProgress?: (progress: OcrProgress) => void
): Promise<OcrResult> {
  const worker = await createWorker("eng", 1, {
    logger: (m) => {
      if (onProgress) {
        onProgress({
          status: m.status || "processing",
          progress: typeof m.progress === "number" ? Math.round(m.progress * 100) : 0,
        });
      }
    },
  });

  try {
    const ret = await worker.recognize(imageFile);
    return {
      text: ret.data.text,
      confidence: ret.data.confidence || 0,
    };
  } finally {
    await worker.terminate();
  }
}
