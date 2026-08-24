"use client";

import React, { useState } from "react";
import { Navbar } from "@/components/Navbar";
import { UploadZone } from "@/components/UploadZone";
import { LengthSelector, SummaryLength } from "@/components/LengthSelector";
import { SummaryOutput } from "@/components/SummaryOutput";
import { extractDocumentText, ExtractionMetadata } from "@/lib/extractor";
import { Sparkles, ArrowRight, FileText, Zap, Loader2, RefreshCw } from "lucide-react";

export default function Home() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [summaryLength, setSummaryLength] = useState<SummaryLength>("medium");

  // Processing & Output State
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStage, setProcessingStage] = useState<
    "idle" | "extracting" | "summarizing"
  >("idle");
  const [progressStatus, setProgressStatus] = useState("");
  const [progressPercent, setProgressPercent] = useState(0);

  const [extractedText, setExtractedText] = useState<string | null>(null);
  const [extractionMetadata, setExtractionMetadata] =
    useState<ExtractionMetadata | null>(null);
  const [summaryText, setSummaryText] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorType, setErrorType] = useState<string | null>(null);

  const handleFileSelect = (file: File | null) => {
    setSelectedFile(file);
    setExtractedText(null);
    setExtractionMetadata(null);
    setSummaryText(null);
    setErrorMessage(null);
    setErrorType(null);
    setProgressPercent(0);
    setProgressStatus("");
    setProcessingStage("idle");
  };

  const handleGenerateSummary = async () => {
    if (!selectedFile || isProcessing) return;

    setIsProcessing(true);
    setErrorMessage(null);
    setErrorType(null);

    try {
      let currentExtractedText = extractedText;
      let currentMetadata = extractionMetadata;

      // Step 1: Extract document text if not already extracted
      if (!currentExtractedText) {
        setProcessingStage("extracting");
        setProgressPercent(15);
        setProgressStatus("Extracting text from document...");

        const extractionResult = await extractDocumentText(
          selectedFile,
          ({ status, percent }) => {
            setProgressStatus(status);
            // Map extraction progress to 10-50%
            setProgressPercent(Math.min(50, Math.max(10, Math.round(percent * 0.5))));
          }
        );

        currentExtractedText = extractionResult.text;
        currentMetadata = extractionResult.metadata;
        setExtractedText(currentExtractedText);
        setExtractionMetadata(currentMetadata);
      }

      if (!currentExtractedText || currentExtractedText.trim().length === 0) {
        throw new Error(
          "No readable text could be found in the uploaded file. Please try another document."
        );
      }

      // Step 2: Call Gemini Summarization API with progressive status updates
      setProcessingStage("summarizing");
      setProgressPercent(60);
      setProgressStatus(
        `Synthesizing ${summaryLength} summary with Gemini 2.5 Flash...`
      );

      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: currentExtractedText,
          length: summaryLength,
        }),
      });

      setProgressPercent(85);
      setProgressStatus("Analyzing key concepts & improvement suggestions...");

      const data = await response.json();

      if (!response.ok || !data.success) {
        setErrorType(data.errorType || "API_ERROR");
        throw new Error(
          data.error || "Failed to generate summary from Google Gemini API."
        );
      }

      setProgressPercent(100);
      setProgressStatus("Summary complete!");
      setSummaryText(data.summary);
    } catch (err: any) {
      console.error("Summarization workflow error:", err);
      setErrorMessage(
        err.message ||
          "An unexpected error occurred during summarization. Please try again."
      );
    } finally {
      setIsProcessing(false);
      setProcessingStage("idle");
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Top Navigation */}
      <Navbar />

      {/* Main Container */}
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        {/* Header Hero Section */}
        <div className="mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-50/50 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-300 mb-3">
            <Zap className="h-3.5 w-3.5" />
            Production-Ready AI Summarization
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-foreground">
            Document Summary Assistant
          </h1>
          <p className="mt-2 text-sm sm:text-base text-muted-foreground max-w-2xl">
            Upload PDFs or images up to 4MB to generate structured, 3-tier Markdown summaries
            with executive takeaways, key ideas, and actionable improvement suggestions.
          </p>
        </div>

        {/* Dashboard Grid (2-Column Layout) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Upload & Controls (5 cols on lg) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Upload Card */}
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm">
              <UploadZone
                selectedFile={selectedFile}
                onFileSelect={handleFileSelect}
                disabled={isProcessing}
              />
            </div>

            {/* Controls Card */}
            <div className="rounded-2xl border border-border bg-card p-5 sm:p-6 shadow-sm space-y-5">
              <LengthSelector
                value={summaryLength}
                onChange={(newLength) => {
                  setSummaryLength(newLength);
                }}
                disabled={isProcessing}
              />

              {/* Generate / Re-generate Action Button */}
              <button
                type="button"
                onClick={handleGenerateSummary}
                disabled={!selectedFile || isProcessing}
                className={`w-full flex items-center justify-center gap-2 rounded-xl py-3.5 px-4 font-semibold text-sm shadow-md transition-all ${
                  selectedFile && !isProcessing
                    ? "bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/25 active:scale-[0.99] cursor-pointer"
                    : "bg-secondary text-muted-foreground border border-border cursor-not-allowed opacity-60"
                }`}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>
                      {processingStage === "extracting"
                        ? "Extracting Text..."
                        : "Generating Summary..."}
                    </span>
                  </>
                ) : summaryText ? (
                  <>
                    <RefreshCw className="h-4 w-4" />
                    <span>Regenerate Summary</span>
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Generate AI Summary</span>
                    <ArrowRight className="h-4 w-4 ml-1" />
                  </>
                )}
              </button>

              {/* Quick Info hint */}
              <div className="flex items-center gap-2 text-xs text-muted-foreground justify-center pt-1">
                <FileText className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                <span>
                  {selectedFile
                    ? summaryText
                      ? `Summary generated for ${selectedFile.name}`
                      : `Ready to summarize ${selectedFile.name}`
                    : "Upload a file (max 4MB) to begin"}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Output Container (7 cols on lg) */}
          <div className="lg:col-span-7">
            <SummaryOutput
              summaryLength={summaryLength}
              hasFile={!!selectedFile}
              isProcessing={isProcessing}
              processingStage={processingStage}
              progressStatus={progressStatus}
              progressPercent={progressPercent}
              extractedText={extractedText}
              summaryText={summaryText}
              metadata={extractionMetadata}
              error={errorMessage}
              errorType={errorType}
              onClear={() => {
                setExtractedText(null);
                setExtractionMetadata(null);
                setSummaryText(null);
                setErrorMessage(null);
                setErrorType(null);
              }}
              onRetry={handleGenerateSummary}
            />
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/60 py-6 mt-12 bg-card/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-muted-foreground">
          <p>© 2026 DocSummarizer. Next.js App Router + Tailwind CSS.</p>
          <div className="flex items-center gap-4">
            <span>Client-side 4MB Validation</span>
            <span>•</span>
            <span>Rate-Limit Protected</span>
            <span>•</span>
            <span>Google Gemini 2.5 Flash</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
