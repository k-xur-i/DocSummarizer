"use client";

import React, { useState } from "react";
import {
  Sparkles,
  Copy,
  Check,
  FileText,
  ImageIcon,
  Clock,
  Layers,
  AlertCircle,
  RotateCcw,
  Download,
  Terminal,
  FileCheck2,
  BookOpen,
  Zap,
  AlignLeft,
  Key,
  Hourglass,
  RefreshCw,
  Cpu,
} from "lucide-react";
import { SummaryLength } from "./LengthSelector";
import { ExtractionMetadata } from "@/lib/extractor";
import { MarkdownRenderer } from "./MarkdownRenderer";

interface SummaryOutputProps {
  summaryLength: SummaryLength;
  hasFile: boolean;
  isProcessing: boolean;
  processingStage: "idle" | "extracting" | "summarizing";
  progressStatus: string;
  progressPercent: number;
  extractedText: string | null;
  summaryText: string | null;
  metadata: ExtractionMetadata | null;
  error: string | null;
  errorType?: string | null;
  onClear?: () => void;
  onRetry?: () => void;
}

export function SummaryOutput({
  summaryLength,
  hasFile,
  isProcessing,
  processingStage,
  progressStatus,
  progressPercent,
  extractedText,
  summaryText,
  metadata,
  error,
  errorType,
  onClear,
  onRetry,
}: SummaryOutputProps) {
  const [activeTab, setActiveTab] = useState<"summary" | "raw">("summary");
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const textToCopy =
      activeTab === "summary" && summaryText ? summaryText : extractedText;
    if (!textToCopy) return;

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text:", err);
    }
  };

  const handleDownload = () => {
    if (!summaryText) return;
    const blob = new Blob([summaryText], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const baseName = metadata?.filename
      ? metadata.filename.replace(/\.[^/.]+$/, "")
      : "document";
    link.href = url;
    link.download = `${baseName}-summary.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const tierMeta: Record<
    SummaryLength,
    { label: string; icon: React.ComponentType<{ className?: string }> }
  > = {
    short: { label: "Executive TL;DR", icon: Zap },
    medium: { label: "Standard Summary", icon: AlignLeft },
    long: { label: "Deep Dive Analysis", icon: BookOpen },
  };

  const TierIcon = tierMeta[summaryLength].icon;
  const summaryWordCount = summaryText
    ? summaryText.trim().split(/\s+/).length
    : 0;

  const isRateLimit =
    errorType === "RATE_LIMIT" ||
    (error &&
      (error.toLowerCase().includes("rate limit") ||
        error.toLowerCase().includes("429") ||
        error.toLowerCase().includes("quota") ||
        error.toLowerCase().includes("resource_exhausted")));

  const isApiKeyError =
    errorType === "AUTH_ERROR" ||
    (error && error.toLowerCase().includes("gemini_api_key"));

  return (
    <div className="flex h-full min-h-[580px] flex-col rounded-2xl border border-border bg-card shadow-sm transition-all overflow-hidden">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 px-6 py-4 bg-card/70 backdrop-blur-sm">
        {/* Left Header Title / Tabs */}
        <div className="flex items-center gap-3">
          {summaryText && extractedText && !isProcessing ? (
            <div className="inline-flex rounded-xl bg-secondary/80 p-1 border border-border/60">
              <button
                type="button"
                onClick={() => setActiveTab("summary")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  activeTab === "summary"
                    ? "bg-card text-foreground shadow-sm shadow-black/5"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                <span>AI Summary</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("raw")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  activeTab === "raw"
                    ? "bg-card text-foreground shadow-sm shadow-black/5"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>Raw Text</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-foreground">
                    {summaryText && !isProcessing
                      ? tierMeta[summaryLength].label
                      : isProcessing
                      ? processingStage === "extracting"
                        ? "Document Text Extraction"
                        : "Gemini AI Synthesis"
                      : "Summary & Insights"}
                  </h3>
                </div>
                <p className="text-xs text-muted-foreground">
                  Powered by Google Gemini 3.6 Flash
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Action Toolbar */}
        <div className="flex items-center gap-2">
          {(summaryText || extractedText) && !isProcessing && (
            <>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-foreground transition-all hover:bg-secondary/80 hover:border-indigo-500/40 active:scale-95 shadow-sm cursor-pointer"
                title="Copy content"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                    <span className="text-emerald-600 dark:text-emerald-400">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>

              {summaryText && activeTab === "summary" && (
                <button
                  type="button"
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-foreground transition-all hover:bg-secondary/80 hover:border-indigo-500/40 active:scale-95 shadow-sm cursor-pointer"
                  title="Download Markdown Summary"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Export .md</span>
                </button>
              )}

              {onClear && (
                <button
                  type="button"
                  onClick={onClear}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground hover:bg-secondary cursor-pointer"
                  title="Clear output"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {/* Main Container Body */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Dynamic Visual Loading State */}
        {isProcessing && (
          <div className="flex flex-1 flex-col p-6 sm:p-8 overflow-y-auto space-y-6">
            {/* Top Progress Card */}
            <div className="rounded-2xl border border-indigo-500/20 bg-indigo-50/40 dark:bg-indigo-950/20 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-500/30">
                    <Sparkles className="h-5 w-5 animate-pulse" />
                    <span className="absolute -top-1 -right-1 flex h-3 w-3">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                      <span className="relative inline-flex rounded-full h-3 w-3 bg-indigo-500" />
                    </span>
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                      <span>
                        {processingStage === "extracting"
                          ? "Extracting Document Content..."
                          : "Generating AI Summary..."}
                      </span>
                    </h4>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {progressStatus || "Analyzing structure and key ideas..."}
                    </p>
                  </div>
                </div>

                <span className="font-mono text-sm font-bold text-indigo-600 dark:text-indigo-400">
                  {progressPercent}%
                </span>
              </div>

              {/* Animated Progress Bar */}
              <div className="h-2 w-full overflow-hidden rounded-full bg-secondary/80">
                <div
                  className="h-full bg-gradient-to-r from-indigo-600 to-purple-600 transition-all duration-300 rounded-full"
                  style={{ width: `${Math.max(progressPercent, 12)}%` }}
                />
              </div>
            </div>

            {/* Stepper Status Indicators */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div
                className={`rounded-xl border p-3 flex items-center gap-2.5 transition-all ${
                  processingStage === "extracting"
                    ? "border-indigo-500/50 bg-indigo-50/60 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300"
                    : "border-border bg-secondary/30 text-muted-foreground"
                }`}
              >
                <div
                  className={`h-2 w-2 rounded-full ${
                    processingStage === "extracting"
                      ? "bg-indigo-600 animate-ping"
                      : "bg-emerald-500"
                  }`}
                />
                <span className="font-medium">1. Text Extraction</span>
              </div>

              <div
                className={`rounded-xl border p-3 flex items-center gap-2.5 transition-all ${
                  processingStage === "summarizing"
                    ? "border-indigo-500/50 bg-indigo-50/60 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300"
                    : "border-border bg-secondary/30 text-muted-foreground"
                }`}
              >
                <div
                  className={`h-2 w-2 rounded-full ${
                    processingStage === "summarizing"
                      ? "bg-indigo-600 animate-ping"
                      : "bg-slate-300 dark:bg-slate-700"
                  }`}
                />
                <span className="font-medium">2. Gemini 3.6 Synthesis</span>
              </div>
            </div>

            {/* Skeleton Shimmer Preview to Prevent Blank Screen */}
            <div className="space-y-4 pt-2 animate-pulse">
              <div className="h-7 w-3/5 bg-secondary/70 rounded-lg" />
              <div className="space-y-2">
                <div className="h-4 w-full bg-secondary/60 rounded" />
                <div className="h-4 w-11/12 bg-secondary/60 rounded" />
                <div className="h-4 w-4/5 bg-secondary/60 rounded" />
              </div>

              <div className="pt-3 space-y-2.5">
                <div className="h-5 w-2/5 bg-secondary/70 rounded-lg" />
                <div className="h-3.5 w-full bg-secondary/50 rounded" />
                <div className="h-3.5 w-5/6 bg-secondary/50 rounded" />
                <div className="h-3.5 w-4/5 bg-secondary/50 rounded" />
              </div>

              <div className="pt-3 space-y-2.5">
                <div className="h-5 w-1/3 bg-secondary/70 rounded-lg" />
                <div className="h-3.5 w-full bg-secondary/50 rounded" />
                <div className="h-3.5 w-3/4 bg-secondary/50 rounded" />
              </div>
            </div>
          </div>
        )}

        {/* Error States with Graceful Rate Limit & Auth Handling */}
        {!isProcessing && error && (
          <div className="flex flex-1 flex-col items-center justify-center p-6 sm:p-10 text-center overflow-y-auto">
            {isRateLimit ? (
              /* Rate Limit Alert Container */
              <div className="max-w-md w-full rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 text-left shadow-sm space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400">
                    <Hourglass className="h-5 w-5 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-amber-900 dark:text-amber-200">
                      Rate Limit / Quota Reached
                    </h4>
                    <p className="text-xs text-amber-700/80 dark:text-amber-400/80">
                      Google Gemini API (429 Too Many Requests)
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-foreground/90 leading-relaxed">
                  You have hit the request quota limit for Gemini API. This typically
                  resets after a few moments.
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  {onRetry && (
                    <button
                      type="button"
                      onClick={onRetry}
                      className="inline-flex items-center gap-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 text-xs font-semibold shadow-sm transition-all active:scale-95 cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Retry Now</span>
                    </button>
                  )}
                  {onClear && (
                    <button
                      type="button"
                      onClick={onClear}
                      className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
                    >
                      Dismiss
                    </button>
                  )}
                </div>
              </div>
            ) : isApiKeyError ? (
              /* Missing or Invalid API Key Alert */
              <div className="max-w-md w-full rounded-2xl border border-indigo-500/30 bg-indigo-50/40 dark:bg-indigo-950/20 p-6 text-left shadow-sm space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/20 text-indigo-600 dark:text-indigo-400">
                    <Key className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-foreground">
                      Gemini API Key Required
                    </h4>
                    <p className="text-xs text-muted-foreground">
                      Configuration setup
                    </p>
                  </div>
                </div>

                <p className="text-xs text-muted-foreground leading-relaxed">
                  Please set your <code className="font-semibold text-foreground">GEMINI_API_KEY</code> in{" "}
                  <code className="font-semibold text-foreground">.env.local</code> to enable AI summarization.
                </p>

                <div className="rounded-xl border border-border bg-secondary/80 p-3 font-mono text-xs text-foreground/90 select-all">
                  GEMINI_API_KEY=your_key_here
                </div>

                {onRetry && (
                  <button
                    type="button"
                    onClick={onRetry}
                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-xs font-semibold shadow-sm transition-all active:scale-95 cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Try Again</span>
                  </button>
                )}
              </div>
            ) : (
              /* Generic Error Alert */
              <div className="max-w-md w-full rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-left shadow-sm space-y-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-500/20 text-red-600 dark:text-red-400">
                    <AlertCircle className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-red-900 dark:text-red-200">
                      Summarization Request Failed
                    </h4>
                    <p className="text-xs text-red-700/80 dark:text-red-400/80">
                      {errorType || "Error"}
                    </p>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-red-700 dark:text-red-300 leading-relaxed">
                  {error}
                </p>

                <div className="flex items-center gap-2.5 pt-1">
                  {onRetry && (
                    <button
                      type="button"
                      onClick={onRetry}
                      className="inline-flex items-center gap-2 rounded-xl bg-red-600 hover:bg-red-700 text-white px-4 py-2 text-xs font-semibold shadow-sm transition-all active:scale-95 cursor-pointer"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>Retry</span>
                    </button>
                  )}
                  {onClear && (
                    <button
                      type="button"
                      onClick={onClear}
                      className="rounded-xl border border-border bg-card px-3 py-2 text-xs font-medium text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Rendered Summary Tab */}
        {!isProcessing && !error && summaryText && activeTab === "summary" && (
          <div className="flex flex-1 flex-col overflow-hidden">
            {/* Metadata Badges */}
            <div className="flex flex-wrap items-center gap-3 border-b border-border/60 bg-secondary/30 px-6 py-2.5 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1 font-semibold text-indigo-600 dark:text-indigo-400">
                <TierIcon className="h-3.5 w-3.5" />
                {tierMeta[summaryLength].label}
              </span>

              <span>•</span>

              <span>
                <strong className="text-foreground">{summaryWordCount.toLocaleString()}</strong> words
              </span>

              {metadata && (
                <>
                  <span>•</span>
                  <span className="truncate max-w-[200px]">
                    Source: <strong className="text-foreground">{metadata.filename}</strong>
                  </span>
                </>
              )}

              <span className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-2 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400 ml-auto">
                <FileCheck2 className="h-3 w-3" />
                Synthesized
              </span>
            </div>

            {/* Markdown Body */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-8">
              <MarkdownRenderer content={summaryText} />
            </div>
          </div>
        )}

        {/* Raw Extracted Text View */}
        {!isProcessing &&
          !error &&
          ((extractedText && !summaryText) ||
            (extractedText && activeTab === "raw")) && (
            <div className="flex flex-1 flex-col overflow-hidden">
              {/* Metadata Badges Bar */}
              {metadata && (
                <div className="flex flex-wrap items-center gap-3 border-b border-border/60 bg-secondary/30 px-6 py-2.5 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    {metadata.method === "pdf-parse" ? (
                      <FileText className="h-3.5 w-3.5 text-red-500" />
                    ) : (
                      <ImageIcon className="h-3.5 w-3.5 text-blue-500" />
                    )}
                    <strong className="text-foreground">{metadata.filename}</strong>
                  </span>

                  {metadata.pageCount && (
                    <span className="inline-flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5" />
                      {metadata.pageCount} {metadata.pageCount === 1 ? "page" : "pages"}
                    </span>
                  )}

                  {metadata.confidence !== undefined && (
                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium">
                      {metadata.confidence}% OCR confidence
                    </span>
                  )}

                  <span>
                    <strong className="text-foreground">{metadata.wordCount.toLocaleString()}</strong> words
                  </span>

                  <span className="inline-flex items-center gap-1 ml-auto">
                    <Clock className="h-3 w-3" />
                    {(metadata.durationMs / 1000).toFixed(2)}s
                  </span>
                </div>
              )}

              {/* Raw Text Output Container */}
              <div className="flex-1 overflow-y-auto p-6">
                <pre className="font-mono text-xs sm:text-sm text-foreground/90 whitespace-pre-wrap leading-relaxed select-text bg-secondary/20 p-4 rounded-xl border border-border/50">
                  {extractedText}
                </pre>
              </div>
            </div>
          )}

        {/* Empty Placeholder State */}
        {!isProcessing && !error && !summaryText && !extractedText && (
          <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
            <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 blur-xl animate-pulse-glow" />
              <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-500/20 bg-gradient-to-b from-card to-secondary/80 text-indigo-500 shadow-md">
                <Sparkles className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
              </div>
            </div>

            <h4 className="text-base font-semibold text-foreground">
              {hasFile ? "Ready to Summarize" : "No Document Selected"}
            </h4>
            <p className="mt-2 max-w-md text-sm text-muted-foreground leading-relaxed">
              {hasFile
                ? "Click 'Generate AI Summary' on the left. Gemini 3.6 Flash will analyze the text, extract key ideas, and provide improvement suggestions."
                : "Drag & drop your PDF or image (max 4MB) on the left. Your structured Markdown summary, core findings, and actionable recommendations will appear here."}
            </p>
          </div>
        )}
      </div>

      {/* Status Bar */}
      <div className="border-t border-border/60 bg-secondary/20 px-6 py-3 text-xs text-muted-foreground flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Cpu className="h-3.5 w-3.5 text-indigo-500" />
          <span>Gemini 3.6 Flash & Tesseract OCR</span>
        </div>
        <span className="inline-flex items-center gap-1.5">
          <span
            className={`h-2 w-2 rounded-full ${
              isProcessing
                ? "bg-indigo-500 animate-pulse"
                : summaryText
                ? "bg-emerald-500"
                : extractedText
                ? "bg-blue-500"
                : "bg-amber-400"
            }`}
          />
          {isProcessing
            ? processingStage === "extracting"
              ? "Extracting Text..."
              : "Generating Summary..."
            : summaryText
            ? "Summary Ready"
            : extractedText
            ? "Extracted (Ready for AI)"
            : "Awaiting Document"}
        </span>
      </div>
    </div>
  );
}
