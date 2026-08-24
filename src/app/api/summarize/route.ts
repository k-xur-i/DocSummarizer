import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey.trim() === "") {
      return NextResponse.json(
        {
          success: false,
          errorType: "AUTH_ERROR",
          error:
            "GEMINI_API_KEY is not configured on the server. Please add your Gemini API key to .env.local.",
        },
        { status: 500 }
      );
    }

    let body: any;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          errorType: "INVALID_REQUEST",
          error: "Invalid JSON payload in request body.",
        },
        { status: 400 }
      );
    }

    const { text, length } = body;

    if (!text || typeof text !== "string" || text.trim().length === 0) {
      return NextResponse.json(
        {
          success: false,
          errorType: "EMPTY_TEXT",
          error: "No document text provided for summarization.",
        },
        { status: 400 }
      );
    }

    const targetLength: "short" | "medium" | "long" =
      length === "short" || length === "long" ? length : "medium";

    const ai = new GoogleGenAI({ apiKey });

    const lengthInstructions = {
      short: `
- Deliver a concise, fast-to-read executive TL;DR summary.
- Provide 3 to 5 high-impact bullet points capturing the document's core essence.
- Provide a brief "Key Ideas" section.
- Provide 2 to 3 practical "Improvement Suggestions".
- Target total length: around 150 - 250 words.
      `.trim(),
      medium: `
- Deliver a structured, well-balanced summary with clear context and rationale.
- Provide 5 to 8 detailed bullet points organized thematically.
- Provide a thorough "Key Ideas & Findings" section explaining critical concepts.
- Provide 3 to 5 concrete "Improvement Suggestions & Next Steps".
- Target total length: around 350 - 550 words.
      `.trim(),
      long: `
- Deliver an exhaustive, comprehensive deep-dive summary.
- Provide detailed thematic sections with thorough analysis and evidence/data points.
- Provide an extensive "Key Ideas & Core Concepts" section exploring all nuances, definitions, and conclusions.
- Provide an expansive "Improvement Suggestions, Critical Observations & Actionable Recommendations" section.
- Target total length: 700+ words.
      `.trim(),
    };

    const systemInstruction = `
You are an expert executive document analyst and summarization specialist.
Your task is to analyze the provided document text and generate a structured, highly readable summary in clean GitHub-Flavored Markdown.

Strict Formatting & Structure Rules:
1. Always format output cleanly using standard Markdown elements (headings, bold lead-ins for bullet points, callouts).
2. The summary MUST strictly adhere to the following section structure:
   - # 📄 Executive Overview (1-2 crisp paragraphs establishing the document's purpose, scope, and primary conclusion)
   - ## 📌 Core Summary & Takeaways (Bullet points with bold lead-in titles for each point)
   - ## 💡 Key Ideas & Findings (Categorized or numbered insights detailing core arguments, data points, or logic)
   - ## 🚀 Improvement Suggestions (Actionable recommendations, potential blind spots, areas to clarify, or next steps based on the document content)
3. Strict Length Constraint: ${lengthInstructions[targetLength]}
4. Tone & Style: Objective, professional, articulate, and information-dense. Avoid fluff, meta-introductions (do NOT say "Here is the summary of the document:"), and do not repeat identical points.
5. If the extracted text appears to be OCR with minor scanning typos, intelligently infer the intended meaning without altering factual statements.
    `.trim();

    // Call Gemini API inside safe block
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: `Document Content to Summarize:\n\n"""\n${text.slice(0, 100000)}\n"""`,
        config: {
          systemInstruction,
          temperature: 0.3,
        },
      });

      const summaryText = response.text || "";

      if (!summaryText || summaryText.trim().length === 0) {
        return NextResponse.json(
          {
            success: false,
            errorType: "EMPTY_RESPONSE",
            error:
              "The AI model returned an empty response. The document might have triggered content safety filters or contained unsupported tokens.",
          },
          { status: 502 }
        );
      }

      return NextResponse.json({
        success: true,
        summary: summaryText,
        model: "gemini-3.6-flash",
        length: targetLength,
      });
    } catch (apiError: any) {
      console.error("Gemini Model Invocation Error:", apiError);

      const errorMessage = (apiError?.message || "").toLowerCase();
      const status = apiError?.status || apiError?.statusCode;

      // Rate limit / Quota exceeded handling
      if (
        status === 429 ||
        errorMessage.includes("429") ||
        errorMessage.includes("quota") ||
        errorMessage.includes("resource_exhausted") ||
        errorMessage.includes("rate limit") ||
        errorMessage.includes("too many requests")
      ) {
        return NextResponse.json(
          {
            success: false,
            errorType: "RATE_LIMIT",
            error:
              "Google Gemini API rate limit or quota exceeded. Please wait a few seconds and try again.",
          },
          { status: 429 }
        );
      }

      // Authentication / Invalid key
      if (
        status === 401 ||
        status === 403 ||
        errorMessage.includes("api key") ||
        errorMessage.includes("unauthenticated") ||
        errorMessage.includes("permission_denied")
      ) {
        return NextResponse.json(
          {
            success: false,
            errorType: "AUTH_ERROR",
            error:
              "Gemini API authentication failed. Please verify that your GEMINI_API_KEY is valid and has access to Gemini 3.6 Flash.",
          },
          { status: 401 }
        );
      }

      // Overloaded / Temporary unavailability
      if (
        status === 503 ||
        errorMessage.includes("unavailable") ||
        errorMessage.includes("overloaded")
      ) {
        return NextResponse.json(
          {
            success: false,
            errorType: "SERVICE_UNAVAILABLE",
            error:
              "Google Gemini service is temporarily busy or experiencing high traffic. Please retry in a few moments.",
          },
          { status: 503 }
        );
      }

      return NextResponse.json(
        {
          success: false,
          errorType: "API_ERROR",
          error:
            apiError?.message ||
            "An error occurred while communicating with the Gemini API. Please try again.",
        },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error("Unhandled Summarization Route Error:", error);
    return NextResponse.json(
      {
        success: false,
        errorType: "INTERNAL_ERROR",
        error:
          error?.message || "Internal server error occurred while summarizing document.",
      },
      { status: 500 }
    );
  }
}
