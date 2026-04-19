"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { Decision } from "@/lib/types";
import { loadCurrentId, loadDecision } from "@/lib/storage";
import { computeResult, isScoringComplete } from "@/lib/calculations";
import { BuilderSkeleton } from "./builder-skeleton";
import { WinnerCard } from "@/components/results/winner-card";
import { RankingList } from "@/components/results/ranking-list";
import { ScoreBreakdownTable } from "@/components/results/score-breakdown-table";
import { TotalScoresChart } from "@/components/results/total-scores-chart";
import { FactorBreakdownChart } from "@/components/results/factor-breakdown-chart";
import { ExplanationPanel } from "@/components/results/explanation-panel";

export function ResultsView() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [decision, setDecision] = useState<Decision | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const id = searchParams.get("id") ?? loadCurrentId();
    if (id) setDecision(loadDecision(id));
    setHydrated(true);
  }, [searchParams]);

  const result = useMemo(() => {
    if (!decision || !isScoringComplete(decision)) return null;
    return computeResult(decision);
  }, [decision]);

  if (!hydrated) return <BuilderSkeleton />;

  if (!decision) {
    return (
      <div className="container max-w-3xl py-16">
        <Card className="flex flex-col items-center gap-3 p-10 text-center">
          <h2 className="text-lg font-semibold">No results to show</h2>
          <p className="text-sm text-muted-foreground">
            Start a decision to see ranked results here.
          </p>
          <Button asChild>
            <Link href="/builder">Start a decision</Link>
          </Button>
        </Card>
      </div>
    );
  }

  if (!result || !result.winner) {
    return (
      <div className="container max-w-3xl py-16">
        <Card className="flex flex-col items-center gap-3 p-10 text-center">
          <h2 className="text-lg font-semibold">Almost there</h2>
          <p className="text-sm text-muted-foreground">
            Finish scoring every factor to see your results.
          </p>
          <Button
            onClick={() =>
              router.push(`/builder?id=${decision.id}&step=scoring`)
            }
          >
            <Pencil className="h-4 w-4" />
            Finish scoring
          </Button>
        </Card>
      </div>
    );
  }

  const { ranked, winner, isCloseCall, explanation } = result;

  return (
    <div className="container max-w-5xl space-y-8 py-8 md:py-12">
      <div className="space-y-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.push("/history")}
          className="-ml-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to history
        </Button>
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          {decision.question}
        </h1>
        {decision.context && (
          <p className="max-w-2xl text-muted-foreground">{decision.context}</p>
        )}
      </div>

      <WinnerCard winner={winner} isCloseCall={isCloseCall} />
      <ExplanationPanel explanation={explanation} />
      <RankingList ranked={ranked} />

      <section className="grid gap-6 lg:grid-cols-2">
        <Card className="p-6">
          <div className="mb-4">
            <h3 className="text-sm font-semibold">Total weighted score</h3>
          </div>
          <TotalScoresChart ranked={ranked} />
        </Card>
        <Card className="p-6">
          <div className="mb-4">
            <h3 className="text-sm font-semibold">Factor contribution</h3>
          </div>
          <FactorBreakdownChart ranked={ranked} />
        </Card>
      </section>

      <ScoreBreakdownTable ranked={ranked} />
    </div>
  );
}
