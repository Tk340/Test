"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { BuilderStep } from "@/lib/types";

interface Step {
  key: BuilderStep;
  label: string;
  description: string;
}

export const BUILDER_STEPS: Step[] = [
  { key: "setup", label: "Setup", description: "Question & options" },
  { key: "factors", label: "Factors", description: "What matters to you" },
  { key: "scoring", label: "Scoring", description: "Rate each option" },
  { key: "results", label: "Results", description: "See the outcome" },
];

interface StepperProps {
  current: BuilderStep;
  onStepClick?: (step: BuilderStep) => void;
  completable?: Record<BuilderStep, boolean>;
}

export function Stepper({ current, onStepClick, completable }: StepperProps) {
  const currentIndex = BUILDER_STEPS.findIndex((s) => s.key === current);

  return (
    <div className="w-full">
      <ol className="grid grid-cols-4 gap-2 md:gap-4">
        {BUILDER_STEPS.map((step, i) => {
          const isCompleted = i < currentIndex;
          const isActive = i === currentIndex;
          const canNavigate =
            onStepClick && (isCompleted || (completable && completable[step.key]));

          return (
            <li key={step.key} className="flex-1">
              <button
                type="button"
                disabled={!canNavigate}
                onClick={() => canNavigate && onStepClick?.(step.key)}
                className={cn(
                  "group flex w-full flex-col items-start gap-2 rounded-lg border-t-2 pt-3 text-left transition-colors",
                  isActive
                    ? "border-accent"
                    : isCompleted
                      ? "border-emerald-500"
                      : "border-border",
                  canNavigate && "cursor-pointer hover:border-accent/60"
                )}
              >
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold",
                      isActive
                        ? "bg-accent text-accent-foreground"
                        : isCompleted
                          ? "bg-emerald-500 text-white"
                          : "bg-secondary text-muted-foreground"
                    )}
                  >
                    {isCompleted ? <Check className="h-3.5 w-3.5" /> : i + 1}
                  </span>
                  <span
                    className={cn(
                      "text-sm font-semibold",
                      isActive
                        ? "text-foreground"
                        : isCompleted
                          ? "text-foreground"
                          : "text-muted-foreground"
                    )}
                  >
                    {step.label}
                  </span>
                </div>
                <span className="hidden text-xs text-muted-foreground sm:block">
                  {step.description}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
