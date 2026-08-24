import "pdf-parse/worker";
import { NextRequest, NextResponse } from "next/server";
import { PDFParse } from "pdf-parse";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE_SIZE = 4 * 1024 * 1024; // 4 MB

export async function POST(req: NextRequest) {
  let parser: PDFParse | null = null;
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No PDF file provided in request." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          error:
            "PDF file exceeds the 4MB limit. Please upload a smaller document.",
        },
        { status: 413 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    if (arrayBuffer.byteLength === 0) {
      return NextResponse.json(
        { success: false, error: "Uploaded PDF file is empty (0 bytes)." },
        { status: 400 }
      );
    }

    const uint8Data = new Uint8Array(arrayBuffer);
    parser = new PDFParse({ data: uint8Data });

    const textResult = await parser.getText();
    const numPages =
      textResult.total || (textResult.pages ? textResult.pages.length : 1);

    return NextResponse.json({
      success: true,
      text: textResult.text || "",
      numpages: numPages,
    });
  } catch (error: any) {
    console.error("PDF Parsing error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error?.message ||
          "Failed to parse PDF document. The file may be password-protected or corrupted.",
      },
      { status: 500 }
    );
  } finally {
    if (parser) {
      try {
        await parser.destroy();
      } catch (cleanupError) {
        console.warn("Failed to destroy PDF parser:", cleanupError);
      }
    }
  }
}
