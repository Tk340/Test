import { Card } from "@/components/ui/card";
import type { RankedOption } from "@/lib/types";
import { cn } from "@/lib/utils";

interface RankingListProps {
  ranked: RankedOption[];
}

export function RankingList({ ranked }: RankingListProps) {
  if (ranked.length === 0) return null;
  const topScore = ranked[0].totalScore;

  return (
    <div className="space-y-3">
      {ranked.map((option) => {
        const relative = topScore > 0 ? (option.totalScore / topScore) * 100 : 0;
        return (
          <Card
            key={option.optionId}
            className={cn(
              "flex flex-col gap-4 p-5 md:flex-row md:items-center",
              option.rank === 1 && "border-accent/40"
            )}
          >
            <div className="flex items-center gap-4">
              <div
                className={cn(
                  "flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg text-sm font-bold",
                  option.rank === 1
                    ? "bg-accent text-accent-foreground"
                    : "bg-secondary text-foreground"
                )}
              >
                #{option.rank}
              </div>
              <div className="min-w-0">
                <p className="truncate text-base font-semibold">
                  {option.optionName}
                </p>
                <p className="text-xs text-muted-foreground">
                  {Math.round(option.percentOfMax)}% of maximum possible
                </p>
              </div>
            </div>

            <div className="flex flex-1 items-center gap-3 md:ml-4">
              <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-secondary">
                <div
                  className={cn(
                    "absolute inset-y-0 left-0 rounded-full transition-all",
                    option.rank === 1 ? "bg-accent" : "bg-muted-foreground/60"
                  )}
                  style={{ width: `${Math.max(relative, 3)}%` }}
                />
              </div>
              <div className="flex items-baseline gap-1 font-semibold">
                <span className="text-lg">{Math.round(option.totalScore)}</span>
                <span className="text-xs text-muted-foreground">
                  / {Math.round(option.maxPossibleScore)}
                </span>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
