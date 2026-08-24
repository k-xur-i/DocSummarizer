"use client";

import React, { useState, useRef, DragEvent, ChangeEvent } from "react";
import {
  UploadCloud,
  FileText,
  ImageIcon,
  X,
  FileCheck,
  AlertCircle,
  FileSpreadsheet,
} from "lucide-react";
import { cn, formatFileSize } from "@/lib/utils";

interface UploadZoneProps {
  selectedFile: File | null;
  onFileSelect: (file: File | null) => void;
  disabled?: boolean;
}

export function UploadZone({
  selectedFile,
  onFileSelect,
  disabled = false,
}: UploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const ACCEPTED_TYPES = [
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
  ];
  // Strict 4MB client-side limit
  const MAX_SIZE_BYTES = 4 * 1024 * 1024; // 4 MB

  const validateAndSetFile = (file: File) => {
    setErrorMessage(null);

    // Validate type
    const isPdfOrImage =
      ACCEPTED_TYPES.includes(file.type) ||
      /\.(pdf|png|jpe?g|webp)$/i.test(file.name);

    if (!isPdfOrImage) {
      setErrorMessage(
        "Unsupported file type. Please upload a valid PDF (.pdf) or image (.png, .jpg, .webp)."
      );
      onFileSelect(null);
      return;
    }

    // Validate size (4MB limit)
    if (file.size > MAX_SIZE_BYTES) {
      const actualSizeStr = formatFileSize(file.size);
      setErrorMessage(
        `File is too large (${actualSizeStr}). The maximum allowed file size is 4MB. Please upload a smaller or compressed file.`
      );
      onFileSelect(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    if (file.size === 0) {
      setErrorMessage("The selected file is empty (0 Bytes). Please choose a valid file.");
      onFileSelect(null);
      return;
    }

    onFileSelect(file);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const droppedFile = e.dataTransfer.files[0];
      validateAndSetFile(droppedFile);
    }
  };

  const handleFileInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleRemoveFile = () => {
    onFileSelect(null);
    setErrorMessage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const isPdf =
    selectedFile?.type === "application/pdf" ||
    selectedFile?.name.toLowerCase().endsWith(".pdf");

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Document Ingestion
        </label>
        <span className="inline-flex items-center rounded-full bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
          Max 4MB
        </span>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg,.webp,application/pdf,image/*"
        onChange={handleFileInputChange}
        className="hidden"
        disabled={disabled}
      />

      {!selectedFile ? (
        <div
          onClick={() => !disabled && fileInputRef.current?.click()}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            "group relative flex min-h-[260px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition-all duration-200",
            isDragging
              ? "border-indigo-500 bg-indigo-50/50 shadow-lg shadow-indigo-500/10 dark:bg-indigo-950/20"
              : "border-border bg-card/60 hover:border-indigo-500/60 hover:bg-card/90",
            disabled && "cursor-not-allowed opacity-50"
          )}
        >
          {/* Animated upload icon circle */}
          <div
            className={cn(
              "mb-4 flex h-16 w-16 items-center justify-center rounded-2xl transition-all duration-300",
              isDragging
                ? "scale-110 bg-indigo-600 text-white shadow-md shadow-indigo-500/30"
                : "bg-secondary text-muted-foreground group-hover:scale-105 group-hover:bg-indigo-50 group-hover:text-indigo-600 dark:group-hover:bg-indigo-950/60 dark:group-hover:text-indigo-400"
            )}
          >
            <UploadCloud className="h-8 w-8" />
          </div>

          <p className="text-sm font-semibold text-foreground">
            <span className="text-indigo-600 dark:text-indigo-400 underline underline-offset-2">
              Click to browse
            </span>{" "}
            or drag & drop your file
          </p>

          <p className="mt-1 text-xs text-muted-foreground">
            PDF documents or images up to 4MB
          </p>

          {/* Supported Format Pills */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-secondary/80 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
              <FileText className="h-3 w-3 text-red-500" />
              PDF Documents
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-secondary/80 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
              <ImageIcon className="h-3 w-3 text-blue-500" />
              OCR Images (PNG/JPG)
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border border-border/80 bg-secondary/80 px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
              <FileSpreadsheet className="h-3 w-3 text-emerald-500" />
              Scanned Notes
            </span>
          </div>
        </div>
      ) : (
        /* Selected File Card */
        <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-br from-card via-card to-indigo-500/5 p-4 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
                  isPdf
                    ? "bg-red-500/10 text-red-600 dark:text-red-400"
                    : "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                )}
              >
                {isPdf ? (
                  <FileText className="h-6 w-6" />
                ) : (
                  <ImageIcon className="h-6 w-6" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {selectedFile.name}
                  </p>
                  <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                    <FileCheck className="h-2.5 w-2.5" />
                    Verified &lt; 4MB
                  </span>
                </div>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{formatFileSize(selectedFile.size)}</span>
                  <span>•</span>
                  <span>{isPdf ? "PDF Document" : "Image / OCR"}</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={disabled}
              onClick={handleRemoveFile}
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-50"
              title="Remove file"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-3 text-xs text-muted-foreground">
            <span>Ready for parsing & Gemini summarization</span>
            {!disabled && (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
              >
                Change file
              </button>
            )}
          </div>
        </div>
      )}

      {/* Error notification */}
      {errorMessage && (
        <div className="flex items-start gap-2.5 rounded-xl border border-red-500/20 bg-red-500/10 p-3.5 text-xs font-medium text-red-600 dark:text-red-400 shadow-sm animate-in fade-in slide-in-from-top-1 duration-200">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold">Upload Blocked</p>
            <p className="mt-0.5 text-red-600/90 dark:text-red-400/90 leading-relaxed">
              {errorMessage}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
