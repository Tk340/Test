"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowLeft,
  Pencil,
  Plus,
  Save,
  Share2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { StepContainer } from "../step-container";
import { WinnerCard } from "@/components/results/winner-card";
import { RankingList } from "@/components/results/ranking-list";
import { ScoreBreakdownTable } from "@/components/results/score-breakdown-table";
import { TotalScoresChart } from "@/components/results/total-scores-chart";
import { FactorBreakdownChart } from "@/components/results/factor-breakdown-chart";
import { ExplanationPanel } from "@/components/results/explanation-panel";
import { useDecisionStore } from "@/lib/store";
import { computeResult, isScoringComplete } from "@/lib/calculations";

interface ResultsStepProps {
  onBack: () => void;
  onStartNew: () => void;
}

export function ResultsStep({ onBack, onStartNew }: ResultsStepProps) {
  const decision = useDecisionStore((s) => s.decision)!;
  const persist = useDecisionStore((s) => s.persist);
  const startNew = useDecisionStore((s) => s.startNew);
  const router = useRouter();

  const complete = isScoringComplete(decision);
  const result = useMemo(
    () => (complete ? computeResult(decision) : null),
    [decision, complete]
  );

  if (!complete || !result || !result.winner) {
    return (
      <StepContainer
        eyebrow="Step 4 of 4"
        title="Almost there"
        description="Finish scoring every factor to unlock your results."
      >
        <Card className="flex flex-col items-center gap-3 p-10 text-center">
          <p className="text-sm text-muted-foreground">
            Complete the scoring matrix to see the winner, breakdown, and
            explanation.
          </p>
          <Button onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
            Back to scoring
          </Button>
        </Card>
      </StepContainer>
    );
  }

  const { ranked, winner, isCloseCall, explanation } = result;

  const handleSave = () => {
    persist();
    toast.success("Decision saved to history.");
  };

  const handleShare = async () => {
    const text = `${decision.question}\n\nClearChoice ranked:\n${ranked
      .map((r) => `#${r.rank} ${r.optionName} — ${Math.round(r.totalScore)}`)
      .join("\n")}\n\n${explanation.paragraphs[0] ?? ""}`;
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Summary copied to clipboard.");
    } catch {
      toast.error("Couldn't copy. Try selecting the text manually.");
    }
  };

  const handleStartNew = () => {
    const fresh = startNew();
    router.replace(`/builder?id=${fresh.id}&step=setup`);
    onStartNew();
  };

  return (
    <StepContainer
      eyebrow="Step 4 of 4"
      title="Your ClearChoice result"
      description={decision.question}
    >
      <div className="space-y-8">
        <WinnerCard winner={winner} isCloseCall={isCloseCall} />

        <ExplanationPanel explanation={explanation} />

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Ranking
            </h3>
          </div>
          <RankingList ranked={ranked} />
        </section>

        <section className="grid gap-6 lg:grid-cols-2">
          <Card className="p-6">
            <div className="mb-4">
              <h3 className="text-sm font-semibold">Total weighted score</h3>
              <p className="text-xs text-muted-foreground">
                The sum of every factor's weight multiplied by its score.
              </p>
            </div>
            <TotalScoresChart ranked={ranked} />
          </Card>
          <Card className="p-6">
            <div className="mb-4">
              <h3 className="text-sm font-semibold">Factor contribution</h3>
              <p className="text-xs text-muted-foreground">
                How each option performed on each factor, weighted.
              </p>
            </div>
            <FactorBreakdownChart ranked={ranked} />
          </Card>
        </section>

        <ScoreBreakdownTable ranked={ranked} />

        <div className="flex flex-col gap-3 border-t border-border pt-6 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={onBack}>
              <Pencil className="h-4 w-4" />
              Edit scores
            </Button>
            <Button variant="outline" onClick={handleShare}>
              <Share2 className="h-4 w-4" />
              Copy summary
            </Button>
            <Button variant="outline" asChild>
              <Link href="/history">View history</Link>
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button onClick={handleSave}>
              <Save className="h-4 w-4" />
              Save decision
            </Button>
            <Button variant="accent" onClick={handleStartNew}>
              <Plus className="h-4 w-4" />
              Start another
            </Button>
          </div>
        </div>
      </div>
    </StepContainer>
  );
}
