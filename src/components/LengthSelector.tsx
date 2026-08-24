"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, Zap, AlignLeft, BookOpen } from "lucide-react";
import { cn } from "@/lib/utils";

export type SummaryLength = "short" | "medium" | "long";

interface LengthOption {
  id: SummaryLength;
  label: string;
  badge: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
}

const LENGTH_OPTIONS: LengthOption[] = [
  {
    id: "short",
    label: "Short",
    badge: "TL;DR",
    description: "Quick bullet points & key executive takeaway in under 1 min",
    icon: Zap,
  },
  {
    id: "medium",
    label: "Medium",
    badge: "Standard",
    description: "Structured section highlights, core findings & main context",
    icon: AlignLeft,
  },
  {
    id: "long",
    label: "Long",
    badge: "Deep Dive",
    description: "Comprehensive breakdown, metrics, analysis & actionable insights",
    icon: BookOpen,
  },
];

interface LengthSelectorProps {
  value: SummaryLength;
  onChange: (value: SummaryLength) => void;
  disabled?: boolean;
}

export function LengthSelector({
  value,
  onChange,
  disabled = false,
}: LengthSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedOption = LENGTH_OPTIONS.find((opt) => opt.id === value) || LENGTH_OPTIONS[1];
  const IconComponent = selectedOption.icon;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Summary Length & Depth
      </label>

      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex w-full items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 text-left shadow-sm transition-all hover:border-indigo-500/50 hover:bg-card/90 focus:outline-none focus:ring-2 focus:ring-indigo-500/20",
          isOpen && "border-indigo-500 ring-2 ring-indigo-500/20",
          disabled && "cursor-not-allowed opacity-50"
        )}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <IconComponent className="h-4 w-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-foreground">
                {selectedOption.label}
              </span>
              <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground">
                {selectedOption.badge}
              </span>
            </div>
            <p className="line-clamp-1 text-xs text-muted-foreground">
              {selectedOption.description}
            </p>
          </div>
        </div>

        <ChevronDown
          className={cn(
            "h-4 w-4 text-muted-foreground transition-transform duration-200",
            isOpen && "rotate-180 text-indigo-600"
          )}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute left-0 top-full z-50 mt-2 w-full origin-top rounded-xl border border-border bg-card/95 p-1.5 shadow-xl backdrop-blur-md transition-all">
          <div className="space-y-1">
            {LENGTH_OPTIONS.map((option) => {
              const isSelected = option.id === value;
              const OptionIcon = option.icon;

              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => {
                    onChange(option.id);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "flex w-full items-center justify-between rounded-lg p-2.5 text-left transition-colors",
                    isSelected
                      ? "bg-indigo-50/80 text-indigo-950 dark:bg-indigo-950/50 dark:text-indigo-200"
                      : "hover:bg-secondary/60 text-foreground"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-md",
                        isSelected
                          ? "bg-indigo-600 text-white"
                          : "bg-secondary text-muted-foreground"
                      )}
                    >
                      <OptionIcon className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">
                          {option.label}
                        </span>
                        <span className="rounded bg-secondary/80 px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                          {option.badge}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {option.description}
                      </p>
                    </div>
                  </div>

                  {isSelected && (
                    <Check className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
