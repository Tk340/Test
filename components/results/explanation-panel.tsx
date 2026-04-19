import { Lightbulb, AlertTriangle } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { ExplanationSummary } from "@/lib/types";

interface ExplanationPanelProps {
  explanation: ExplanationSummary;
}

export function ExplanationPanel({ explanation }: ExplanationPanelProps) {
  return (
    <Card className="p-6 md:p-8">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
          <Lightbulb className="h-5 w-5" />
        </div>
        <div className="flex-1 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-xl font-semibold">{explanation.headline}</h3>
            {explanation.isCloseCall && (
              <Badge variant="warning" className="flex-shrink-0">
                <AlertTriangle className="mr-1 h-3 w-3" />
                Close call
              </Badge>
            )}
          </div>

          {explanation.topFactors.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              <span className="text-xs text-muted-foreground">
                Top factors:
              </span>
              {explanation.topFactors.map((f) => (
                <Badge key={f} variant="secondary" className="text-xs">
                  {f}
                </Badge>
              ))}
            </div>
          )}

          <div className="space-y-3 text-sm leading-relaxed text-foreground/90">
            {explanation.paragraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}
