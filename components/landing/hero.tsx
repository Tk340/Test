import Link from "next/link";
import { ArrowRight, Scale } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-grid opacity-60" />
      <div className="container relative flex flex-col items-center gap-8 py-20 text-center md:py-28">
        <Badge variant="accent" className="animate-fade-in">
          <Scale className="mr-1.5 h-3 w-3" />
          Weighted decisions, without the spreadsheet
        </Badge>

        <h1 className="max-w-4xl text-4xl font-bold tracking-tight md:text-6xl">
          Make decisions you can{" "}
          <span className="gradient-text">actually defend</span>.
        </h1>

        <p className="max-w-2xl text-base text-muted-foreground md:text-lg">
          ClearChoice helps you compare options against the factors that matter,
          weighted by your real priorities — then explains the result in plain
          English.
        </p>

        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <Button asChild size="xl" className="group">
            <Link href="/builder">
              Start a Decision
              <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Button>
          <Button asChild size="xl" variant="outline">
            <Link href="/history">View Saved Decisions</Link>
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          No sign-up required · Works entirely in your browser
        </p>
      </div>
    </section>
  );
}
