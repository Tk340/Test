import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CTA() {
  return (
    <section className="container py-20 md:py-28">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-primary p-10 text-primary-foreground md:p-16">
        <div
          aria-hidden
          className="absolute inset-0 opacity-20"
          style={{
            background:
              "radial-gradient(ellipse at top right, rgb(59 130 246 / 0.6), transparent 60%)",
          }}
        />
        <div className="relative flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
              Stop second-guessing. Start choosing.
            </h2>
            <p className="mt-3 text-primary-foreground/80">
              Build your first decision in under two minutes. It's free, and it
              stays on your device.
            </p>
          </div>
          <Button asChild size="xl" variant="accent" className="group">
            <Link href="/builder">
              Start a Decision
              <ArrowRight className="ml-1 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
