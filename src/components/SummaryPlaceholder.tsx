"use client";

import React from "react";
import {
  Sparkles,
  Copy,
  Download,
  Share2,
  ListOrdered,
  FileCheck2,
  Lightbulb,
} from "lucide-react";
import { SummaryLength } from "./LengthSelector";

interface SummaryPlaceholderProps {
  summaryLength: SummaryLength;
  hasFile: boolean;
}

export function SummaryPlaceholder({
  summaryLength,
  hasFile,
}: SummaryPlaceholderProps) {
  const tierLabels: Record<SummaryLength, { title: string; badge: string }> = {
    short: { title: "Executive TL;DR", badge: "Short (Quick Insights)" },
    medium: { title: "Standard Highlights", badge: "Medium (Structured)" },
    long: { title: "Deep Dive Breakdown", badge: "Long (Comprehensive)" },
  };

  const currentTier = tierLabels[summaryLength];

  return (
    <div className="flex h-full min-h-[460px] flex-col rounded-2xl border border-border bg-card shadow-sm transition-all">
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/80 px-6 py-4">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-foreground">
              {currentTier.title}
            </h3>
            <p className="text-xs text-muted-foreground">{currentTier.badge}</p>
          </div>
        </div>

        {/* Action Toolbar (Placeholder state) */}
        <div className="flex items-center gap-1.5 opacity-50">
          <button
            type="button"
            disabled
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary/50 px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors cursor-not-allowed"
            title="Copy summary"
          >
            <Copy className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Copy</span>
          </button>
          <button
            type="button"
            disabled
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary/50 px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors cursor-not-allowed"
            title="Export Markdown"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>
          <button
            type="button"
            disabled
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary/50 px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors cursor-not-allowed"
            title="Share"
          >
            <Share2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Container Body */}
      <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
        <div className="relative mx-auto mb-6 flex h-20 w-20 items-center justify-center">
          {/* Subtle animated halo */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-indigo-500/20 to-purple-500/20 blur-xl animate-pulse-glow" />
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-500/20 bg-gradient-to-b from-card to-secondary/80 text-indigo-500 shadow-md">
            <Sparkles className="h-8 w-8 text-indigo-600 dark:text-indigo-400" />
          </div>
        </div>

        <h4 className="text-base font-semibold text-foreground">
          {hasFile ? "Ready to generate summary" : "No document uploaded yet"}
        </h4>
        <p className="mt-2 max-w-md text-sm text-muted-foreground leading-relaxed">
          {hasFile
            ? "Your document is staged. Click 'Generate Summary' to extract the text and synthesize key insights with Gemini 3.6."
            : "Drag and drop your PDF or image on the left panel. Your multi-tier AI summary and key findings will appear here in real time."}
        </p>

        {/* Feature Preview Checklist / Skeleton Hints */}
        <div className="mt-8 grid w-full max-w-md grid-cols-1 gap-3 sm:grid-cols-3 text-left">
          <div className="rounded-xl border border-border/70 bg-secondary/40 p-3.5 transition-colors">
            <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <FileCheck2 className="h-3.5 w-3.5 text-indigo-500" />
              <span>Synthesis</span>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Core highlights & synopsis
            </p>
          </div>

          <div className="rounded-xl border border-border/70 bg-secondary/40 p-3.5 transition-colors">
            <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <ListOrdered className="h-3.5 w-3.5 text-indigo-500" />
              <span>Key Points</span>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Bullet-point takeaways
            </p>
          </div>

          <div className="rounded-xl border border-border/70 bg-secondary/40 p-3.5 transition-colors">
            <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
              <Lightbulb className="h-3.5 w-3.5 text-indigo-500" />
              <span>Action Items</span>
            </div>
            <p className="mt-1 text-[11px] text-muted-foreground">
              Next steps & findings
            </p>
          </div>
        </div>
      </div>

      {/* Footer / Status bar */}
      <div className="border-t border-border/60 bg-secondary/20 px-6 py-3 text-xs text-muted-foreground flex items-center justify-between">
        <span>Powered by Google Gemini 3.6 Flash</span>
        <span className="inline-flex items-center gap-1">
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          Awaiting input
        </span>
      </div>
    </div>
  );
}
