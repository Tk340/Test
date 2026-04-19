import Link from "next/link";
import { GraduationCap, Home, Briefcase, ArrowUpRight } from "lucide-react";
import { Card } from "@/components/ui/card";

const EXAMPLES = [
  {
    icon: GraduationCap,
    question: "Should I go to university now or take a gap year?",
    blurb: "Weigh career growth against stress and long-term direction.",
    tag: "Education",
  },
  {
    icon: Home,
    question: "Should I move out or stay home another year?",
    blurb: "Balance independence, cost, and family time.",
    tag: "Living",
  },
  {
    icon: Briefcase,
    question: "Should I choose Job Offer A or Job Offer B?",
    blurb: "Compare salary, growth, and work-life balance side by side.",
    tag: "Career",
  },
];

export function Examples() {
  return (
    <section className="border-t border-border/60 bg-secondary/30">
      <div className="container py-20 md:py-28">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-xl">
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              Built for the decisions people actually face
            </h2>
            <p className="mt-3 text-muted-foreground">
              Real-life trade-offs, not toy problems. Try one of these or start
              your own.
            </p>
          </div>
          <Link
            href="/builder"
            className="group inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline"
          >
            Start from scratch
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {EXAMPLES.map((ex) => (
            <Card
              key={ex.question}
              className="flex flex-col gap-4 p-6 transition-all hover:-translate-y-0.5 hover:border-accent/40"
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-background text-foreground">
                  <ex.icon className="h-5 w-5" />
                </span>
                <span className="text-xs font-medium text-muted-foreground">
                  {ex.tag}
                </span>
              </div>
              <p className="text-base font-semibold leading-snug">
                {ex.question}
              </p>
              <p className="text-sm text-muted-foreground">{ex.blurb}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
