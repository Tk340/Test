"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowRight,
  Clock,
  FileText,
  Plus,
  Trash2,
  Trophy,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Decision } from "@/lib/types";
import {
  deleteDecision,
  hasBeenSeeded,
  loadDecisions,
  markSeeded,
  saveDecisions,
} from "@/lib/storage";
import { computeResult, isScoringComplete } from "@/lib/calculations";
import { createSeedDecisions } from "@/lib/seed";
import { formatDate } from "@/lib/utils";
import { useDecisionStore } from "@/lib/store";

export function HistoryView() {
  const [decisions, setDecisions] = useState<Decision[] | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Decision | null>(null);
  const router = useRouter();
  const startNew = useDecisionStore((s) => s.startNew);
  const loadById = useDecisionStore((s) => s.loadById);

  const refresh = useCallback(() => {
    let all = loadDecisions();
    if (!hasBeenSeeded() && all.length === 0) {
      all = createSeedDecisions();
      saveDecisions(all);
      markSeeded();
    }
    setDecisions(all);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleOpen = (decision: Decision) => {
    loadById(decision.id);
    router.push(`/builder?id=${decision.id}&step=${decision.currentStep}`);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    deleteDecision(deleteTarget.id);
    toast.success("Decision deleted.");
    setDeleteTarget(null);
    refresh();
  };

  const handleNew = () => {
    const fresh = startNew();
    router.push(`/builder?id=${fresh.id}&step=setup`);
  };

  if (decisions === null) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-36 w-full" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            Your decisions
          </h1>
          <p className="mt-2 text-muted-foreground">
            Pick up where you left off, revisit past choices, or start something
            new.
          </p>
        </div>
        <Button onClick={handleNew} size="lg">
          <Plus className="h-4 w-4" />
          New decision
        </Button>
      </header>

      {decisions.length === 0 ? (
        <EmptyHistory onNew={handleNew} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {decisions.map((d) => (
            <HistoryCard
              key={d.id}
              decision={d}
              onOpen={() => handleOpen(d)}
              onDelete={() => setDeleteTarget(d)}
            />
          ))}
        </div>
      )}

      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this decision?</DialogTitle>
            <DialogDescription>
              This will permanently remove &ldquo;
              {deleteTarget?.question || "Untitled decision"}&rdquo; from your
              history. This can&apos;t be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function HistoryCard({
  decision,
  onOpen,
  onDelete,
}: {
  decision: Decision;
  onOpen: () => void;
  onDelete: () => void;
}) {
  const complete = isScoringComplete(decision);
  const result = complete ? computeResult(decision) : null;

  const stepBadge = decision.currentStep;
  const isDraft = !complete;

  return (
    <Card className="flex h-full flex-col p-5 transition-all hover:-translate-y-0.5 hover:border-accent/40">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="mb-2 flex items-center gap-2">
            {isDraft ? (
              <Badge variant="secondary">Draft · {stepBadge}</Badge>
            ) : (
              <Badge variant="success">
                <Trophy className="mr-1 h-3 w-3" />
                Ranked
              </Badge>
            )}
            {result?.isCloseCall && (
              <Badge variant="warning">Close call</Badge>
            )}
          </div>
          <h3 className="line-clamp-2 text-base font-semibold leading-snug">
            {decision.question || "Untitled decision"}
          </h3>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          aria-label="Delete decision"
        >
          <Trash2 className="h-4 w-4 text-muted-foreground" />
        </Button>
      </div>

      {result?.winner ? (
        <div className="mt-4 rounded-lg border border-border bg-secondary/30 p-3">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">
            Top choice
          </p>
          <p className="mt-0.5 truncate text-sm font-semibold">
            {result.winner.optionName}
          </p>
        </div>
      ) : (
        <div className="mt-4 rounded-lg border border-dashed border-border p-3 text-xs text-muted-foreground">
          Keep going to see your result.
        </div>
      )}

      <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" />
          Updated {formatDate(decision.updatedAt)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <FileText className="h-3.5 w-3.5" />
          {decision.options.length} options · {decision.factors.length} factors
        </span>
      </div>

      <div className="mt-5 flex-1" />

      <Button variant="outline" className="mt-4 w-full" onClick={onOpen}>
        {isDraft ? "Continue" : "Reopen"}
        <ArrowRight className="h-4 w-4" />
      </Button>
    </Card>
  );
}

function EmptyHistory({ onNew }: { onNew: () => void }) {
  return (
    <Card className="flex flex-col items-center justify-center gap-4 border-dashed py-16 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/10 text-accent">
        <Sparkles className="h-6 w-6" />
      </div>
      <div className="max-w-md">
        <h3 className="text-lg font-semibold">No decisions yet</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Create your first decision and ClearChoice will walk you through the
          framework. Everything saves automatically.
        </p>
      </div>
      <div className="flex gap-2">
        <Button onClick={onNew}>
          <Plus className="h-4 w-4" />
          Start a decision
        </Button>
        <Button variant="outline" asChild>
          <Link href="/">Back home</Link>
        </Button>
      </div>
    </Card>
  );
}
