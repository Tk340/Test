import { Trophy } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { RankedOption } from "@/lib/types";

interface WinnerCardProps {
  winner: RankedOption;
  isCloseCall: boolean;
}

export function WinnerCard({ winner, isCloseCall }: WinnerCardProps) {
  return (
    <Card className="relative overflow-hidden border-accent/40 bg-gradient-to-br from-accent/10 via-background to-background p-6 md:p-8">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-accent/10 blur-3xl"
      />
      <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Badge variant="accent">
              <Trophy className="mr-1 h-3 w-3" />
              Top choice
            </Badge>
            {isCloseCall && (
              <Badge variant="warning">Close call</Badge>
            )}
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Based on your weights</p>
            <h2 className="mt-1 text-3xl font-bold tracking-tight md:text-4xl">
              {winner.optionName}
            </h2>
          </div>
        </div>
        <div className="flex flex-col items-start gap-1 md:items-end">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Weighted score
          </span>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold">
              {Math.round(winner.totalScore)}
            </span>
            <span className="text-sm text-muted-foreground">
              / {Math.round(winner.maxPossibleScore)}
            </span>
          </div>
          <span className="text-sm text-muted-foreground">
            {Math.round(winner.percentOfMax)}% of maximum
          </span>
        </div>
      </div>
    </Card>
  );
}
