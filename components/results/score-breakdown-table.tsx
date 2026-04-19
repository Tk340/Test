import { Card } from "@/components/ui/card";
import type { RankedOption } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ScoreBreakdownTableProps {
  ranked: RankedOption[];
}

export function ScoreBreakdownTable({ ranked }: ScoreBreakdownTableProps) {
  if (ranked.length === 0) return null;
  const factorCount = ranked[0].contributions.length;

  return (
    <Card className="overflow-hidden">
      <div className="border-b border-border bg-secondary/40 px-5 py-4">
        <h3 className="text-sm font-semibold">Score breakdown</h3>
        <p className="mt-1 text-xs text-muted-foreground">
          Each cell is weight × score. Hover to see the raw values.
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="border-b border-border text-left">
              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Factor
              </th>
              {ranked.map((opt) => (
                <th
                  key={opt.optionId}
                  className="px-3 py-3 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                >
                  {opt.optionName}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: factorCount }).map((_, fi) => {
              const first = ranked[0].contributions[fi];
              const highestIdx = ranked.reduce(
                (best, opt, i) =>
                  opt.contributions[fi].weightedScore >
                  ranked[best].contributions[fi].weightedScore
                    ? i
                    : best,
                0
              );
              return (
                <tr key={first.factorId} className="border-b border-border last:border-0">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{first.factorName}</span>
                      <span className="rounded-full bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                        w{first.weight}
                      </span>
                    </div>
                  </td>
                  {ranked.map((opt, oi) => {
                    const c = opt.contributions[fi];
                    return (
                      <td
                        key={opt.optionId}
                        className={cn(
                          "px-3 py-3 text-right tabular-nums",
                          oi === highestIdx && "font-semibold text-foreground"
                        )}
                        title={`Score ${c.rawScore} × Weight ${c.weight}`}
                      >
                        <span>{Math.round(c.weightedScore)}</span>
                        <span className="ml-1 text-xs text-muted-foreground">
                          ({c.rawScore}×{c.weight})
                        </span>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            <tr className="bg-secondary/30">
              <td className="px-5 py-3 text-sm font-semibold">Total</td>
              {ranked.map((opt) => (
                <td
                  key={opt.optionId}
                  className={cn(
                    "px-3 py-3 text-right text-base font-bold tabular-nums",
                    opt.rank === 1 && "text-accent"
                  )}
                >
                  {Math.round(opt.totalScore)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </Card>
  );
}
