"use client";

import { useMemo, useState } from "react";
import { ArrowLeft, ArrowRight, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { StepContainer } from "../step-container";
import { useDecisionStore } from "@/lib/store";
import { validateScoring } from "@/lib/validation";
import { cn } from "@/lib/utils";

interface ScoringStepProps {
  onNext: () => void;
  onBack: () => void;
}

const SCORE_PRESETS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function ScoringStep({ onNext, onBack }: ScoringStepProps) {
  const decision = useDecisionStore((s) => s.decision)!;
  const { setScore } = useDecisionStore();
  const [touched, setTouched] = useState(false);

  const validation = useMemo(() => validateScoring(decision), [decision]);

  const missingCount = useMemo(() => {
    let total = 0;
    for (const opt of decision.options) {
      for (const factor of decision.factors) {
        const v = decision.scores[opt.id]?.[factor.id];
        if (typeof v !== "number") total++;
      }
    }
    return total;
  }, [decision]);

  return (
    <StepContainer
      eyebrow="Step 3 of 4"
      title="Score each option"
      description="For each factor, rate how well each option performs on a scale of 1 to 10. Click a number to set the score."
      footer={
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button variant="outline" size="lg" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <div className="flex flex-col items-end gap-1">
            {missingCount > 0 && (
              <span className="text-xs text-muted-foreground">
                {missingCount} score{missingCount === 1 ? "" : "s"} remaining
              </span>
            )}
            <Button
              size="lg"
              onClick={() => {
                setTouched(true);
                onNext();
              }}
            >
              See results
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      }
    >
      <TooltipProvider delayDuration={200}>
        <div className="space-y-6">
          <div className="flex flex-col gap-2 rounded-lg border border-border bg-muted/30 p-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:gap-4">
            <div className="flex items-start gap-2">
              <Info className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <p>
                <span className="font-semibold text-foreground">1 = very poor</span>
                {" · "}
                <span className="font-semibold text-foreground">10 = excellent</span>
                . Weights are already set — these are just performance scores.
              </p>
            </div>
          </div>

          <div className="space-y-6">
            {decision.factors.map((factor) => (
              <Card key={factor.id} className="overflow-hidden">
                <div className="border-b border-border bg-secondary/40 px-5 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{factor.name}</p>
                      {factor.description && (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {factor.description}
                        </p>
                      )}
                    </div>
                    <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-xs font-semibold text-accent">
                      Weight {factor.weight}/10
                    </span>
                  </div>
                </div>

                <div className="divide-y divide-border">
                  {decision.options.map((option, i) => {
                    const current = decision.scores[option.id]?.[factor.id];
                    const err =
                      touched &&
                      validation.errors[`score-${option.id}-${factor.id}`];
                    return (
                      <div
                        key={option.id}
                        className={cn(
                          "flex flex-col gap-3 p-4 md:flex-row md:items-center md:gap-4",
                          err && "bg-destructive/5"
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-2 md:w-56 md:flex-shrink-0">
                          <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md bg-secondary text-xs font-semibold">
                            {String.fromCharCode(65 + i)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                              {option.name || `Option ${i + 1}`}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-1 flex-wrap gap-1.5">
                          {SCORE_PRESETS.map((v) => (
                            <Tooltip key={v}>
                              <TooltipTrigger asChild>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setScore(option.id, factor.id, v)
                                  }
                                  className={cn(
                                    "flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-md border text-sm font-semibold transition-all",
                                    current === v
                                      ? "border-accent bg-accent text-accent-foreground shadow-sm"
                                      : "border-border bg-background text-foreground hover:border-accent/40 hover:bg-accent/5"
                                  )}
                                  aria-label={`Score ${v}`}
                                >
                                  {v}
                                </button>
                              </TooltipTrigger>
                              <TooltipContent>
                                {scoreLabel(v)}
                              </TooltipContent>
                            </Tooltip>
                          ))}
                        </div>

                        <div className="flex items-center gap-2 text-xs text-muted-foreground md:w-20 md:justify-end">
                          {typeof current === "number" ? (
                            <>
                              <span className="font-semibold text-foreground">
                                {current}
                              </span>
                              <span>/ 10</span>
                            </>
                          ) : (
                            <span className="text-destructive">unset</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </TooltipProvider>
    </StepContainer>
  );
}

function scoreLabel(n: number): string {
  if (n <= 2) return "Very poor";
  if (n <= 4) return "Below average";
  if (n === 5) return "Average";
  if (n <= 7) return "Good";
  if (n <= 9) return "Very good";
  return "Excellent";
}
