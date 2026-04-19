"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2, ArrowRight, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { StepContainer } from "../step-container";
import { useDecisionStore } from "@/lib/store";
import { validateSetup } from "@/lib/validation";
import { cn } from "@/lib/utils";

interface SetupStepProps {
  onNext: () => void;
}

export function SetupStep({ onNext }: SetupStepProps) {
  const decision = useDecisionStore((s) => s.decision)!;
  const {
    setQuestion,
    setContext,
    addOption,
    updateOption,
    removeOption,
  } = useDecisionStore();
  const [touched, setTouched] = useState(false);

  const validation = useMemo(() => validateSetup(decision), [decision]);

  const showError = (key: string) =>
    touched && validation.errors[key] ? validation.errors[key] : undefined;

  return (
    <StepContainer
      eyebrow="Step 1 of 4"
      title="What are you trying to decide?"
      description="Frame the decision clearly, then list the options you're weighing. Aim for 2 to 4 distinct choices."
      footer={
        <>
          <span className="text-xs text-muted-foreground">
            Progress saves automatically.
          </span>
          <Button
            size="lg"
            onClick={() => {
              setTouched(true);
              onNext();
            }}
          >
            Continue to factors
            <ArrowRight className="h-4 w-4" />
          </Button>
        </>
      }
    >
      <div className="space-y-8">
        <Card className="p-6">
          <div className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="question">
                Decision question
                <span className="text-destructive"> *</span>
              </Label>
              <Input
                id="question"
                placeholder="e.g. Should I accept Job Offer A or Job Offer B?"
                value={decision.question}
                onChange={(e) => setQuestion(e.target.value)}
                className={cn(
                  showError("question") &&
                    "border-destructive focus-visible:ring-destructive"
                )}
              />
              {showError("question") && (
                <p className="text-xs text-destructive">
                  {showError("question")}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="context" className="flex items-center gap-1.5">
                Context
                <span className="text-xs font-normal text-muted-foreground">
                  (optional)
                </span>
                <HelpCircle className="h-3 w-3 text-muted-foreground" />
              </Label>
              <Textarea
                id="context"
                rows={3}
                placeholder="Any background that affects the decision — constraints, timing, what's changed recently…"
                value={decision.context ?? ""}
                onChange={(e) => setContext(e.target.value)}
              />
            </div>
          </div>
        </Card>

        <div>
          <div className="mb-4 flex items-end justify-between">
            <div>
              <Label>Options to compare</Label>
              <p className="mt-1 text-sm text-muted-foreground">
                At least 2, up to 4. Give each a clear, distinct name.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={addOption}
              disabled={decision.options.length >= 4}
            >
              <Plus className="h-4 w-4" />
              Add option
            </Button>
          </div>

          {showError("options") && (
            <p className="mb-3 text-xs text-destructive">
              {showError("options")}
            </p>
          )}

          <div className="space-y-3">
            {decision.options.map((option, i) => {
              const err = showError(`option-${option.id}`);
              return (
                <Card
                  key={option.id}
                  className={cn("p-4 transition-colors", err && "border-destructive/60")}
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-2 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md bg-secondary text-sm font-semibold text-muted-foreground">
                      {String.fromCharCode(65 + i)}
                    </span>
                    <div className="flex-1 space-y-2">
                      <Input
                        placeholder={`Option ${String.fromCharCode(65 + i)} name`}
                        value={option.name}
                        onChange={(e) =>
                          updateOption(option.id, { name: e.target.value })
                        }
                        className={cn(
                          err && "border-destructive focus-visible:ring-destructive"
                        )}
                      />
                      <Input
                        placeholder="Short note (optional)"
                        value={option.note ?? ""}
                        onChange={(e) =>
                          updateOption(option.id, { note: e.target.value })
                        }
                        className="text-sm text-muted-foreground"
                      />
                      {err && (
                        <p className="text-xs text-destructive">{err}</p>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeOption(option.id)}
                      disabled={decision.options.length <= 2}
                      aria-label="Remove option"
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </StepContainer>
  );
}
