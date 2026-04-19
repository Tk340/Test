"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { StepContainer } from "../step-container";
import { useDecisionStore } from "@/lib/store";
import { suggestFactors } from "@/lib/suggestions";
import { validateFactors } from "@/lib/validation";
import { cn } from "@/lib/utils";

interface FactorsStepProps {
  onNext: () => void;
  onBack: () => void;
}

const WEIGHT_LABEL = (w: number) => {
  if (w <= 2) return "Low priority";
  if (w <= 4) return "Minor";
  if (w <= 6) return "Medium";
  if (w <= 8) return "High priority";
  return "Critical";
};

export function FactorsStep({ onNext, onBack }: FactorsStepProps) {
  const decision = useDecisionStore((s) => s.decision)!;
  const { addFactor, addFactors, updateFactor, removeFactor } =
    useDecisionStore();
  const [touched, setTouched] = useState(false);

  const validation = useMemo(() => validateFactors(decision), [decision]);

  const handleSuggest = () => {
    const existingNames = decision.factors.map((f) => f.name);
    const suggestions = suggestFactors(
      decision.question,
      decision.context,
      existingNames
    );
    if (suggestions.length === 0) {
      toast.info("We already suggested these factors — try editing or adding your own.");
      return;
    }
    addFactors(suggestions);
    toast.success(`Added ${suggestions.length} suggested factor${suggestions.length === 1 ? "" : "s"}.`);
  };

  const showError = (key: string) =>
    touched && validation.errors[key] ? validation.errors[key] : undefined;

  return (
    <StepContainer
      eyebrow="Step 2 of 4"
      title="What factors matter?"
      description="Add the things that actually influence this decision, then weight each one by how important it is. Low priority = 1, critical = 10."
      footer={
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Button variant="outline" size="lg" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <Button
            size="lg"
            onClick={() => {
              setTouched(true);
              onNext();
            }}
          >
            Continue to scoring
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        <Card className="flex flex-col gap-3 border-accent/30 bg-accent/5 p-5 md:flex-row md:items-center md:justify-between">
          <div className="flex gap-3">
            <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold">Need a starting point?</p>
              <p className="text-sm text-muted-foreground">
                We'll suggest factors based on the wording of your question.
              </p>
            </div>
          </div>
          <Button variant="accent" onClick={handleSuggest}>
            <Sparkles className="h-4 w-4" />
            Generate suggested factors
          </Button>
        </Card>

        {showError("factors") && (
          <p className="text-sm text-destructive">{showError("factors")}</p>
        )}

        {decision.factors.length === 0 ? (
          <EmptyState onAdd={() => addFactor()} onSuggest={handleSuggest} />
        ) : (
          <div className="space-y-3">
            {decision.factors.map((factor) => {
              const nameErr = showError(`factor-${factor.id}-name`);
              return (
                <Card
                  key={factor.id}
                  className={cn(
                    "p-5 transition-colors",
                    nameErr && "border-destructive/60"
                  )}
                >
                  <div className="grid gap-4 md:grid-cols-[1.5fr_1fr_auto]">
                    <div className="space-y-2">
                      <Label className="text-xs text-muted-foreground">
                        Factor name
                      </Label>
                      <Input
                        placeholder="e.g. Salary"
                        value={factor.name}
                        onChange={(e) =>
                          updateFactor(factor.id, { name: e.target.value })
                        }
                        className={cn(
                          nameErr && "border-destructive focus-visible:ring-destructive"
                        )}
                      />
                      <Textarea
                        rows={2}
                        placeholder="Optional: what does this factor capture?"
                        value={factor.description ?? ""}
                        onChange={(e) =>
                          updateFactor(factor.id, { description: e.target.value })
                        }
                      />
                      {nameErr && (
                        <p className="text-xs text-destructive">{nameErr}</p>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs text-muted-foreground">
                          Weight
                        </Label>
                        <span className="text-xs font-medium text-muted-foreground">
                          {WEIGHT_LABEL(factor.weight)}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Slider
                          min={1}
                          max={10}
                          step={1}
                          value={[factor.weight]}
                          onValueChange={([v]) =>
                            updateFactor(factor.id, { weight: v })
                          }
                          className="flex-1"
                        />
                        <div className="flex h-10 w-12 flex-shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-sm font-semibold">
                          {factor.weight}
                        </div>
                      </div>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeFactor(factor.id)}
                      aria-label="Remove factor"
                      className="self-start md:mt-6"
                    >
                      <Trash2 className="h-4 w-4 text-muted-foreground" />
                    </Button>
                  </div>
                </Card>
              );
            })}

            <Button
              variant="outline"
              onClick={() => addFactor()}
              className="w-full"
            >
              <Plus className="h-4 w-4" />
              Add another factor
            </Button>
          </div>
        )}

        <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
          <Info className="mt-0.5 h-4 w-4 flex-shrink-0" />
          <p>
            Tip: weights are relative. A factor weighted 8 will influence the
            result twice as much as one weighted 4.
          </p>
        </div>
      </div>
    </StepContainer>
  );
}

function EmptyState({
  onAdd,
  onSuggest,
}: {
  onAdd: () => void;
  onSuggest: () => void;
}) {
  return (
    <Card className="flex flex-col items-center justify-center gap-4 border-dashed p-10 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/10 text-accent">
        <Sparkles className="h-6 w-6" />
      </div>
      <div>
        <p className="text-base font-semibold">No factors yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Add the things that actually matter in this decision.
        </p>
      </div>
      <div className="flex gap-2">
        <Button variant="outline" onClick={onAdd}>
          <Plus className="h-4 w-4" />
          Add manually
        </Button>
        <Button onClick={onSuggest}>
          <Sparkles className="h-4 w-4" />
          Suggest factors
        </Button>
      </div>
    </Card>
  );
}
