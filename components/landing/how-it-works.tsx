import { ListChecks, Sliders, BarChart3 } from "lucide-react";

const STEPS = [
  {
    icon: ListChecks,
    title: "Frame the decision",
    description:
      "Write down what you're deciding and add 2–4 options you're weighing against each other.",
  },
  {
    icon: Sliders,
    title: "Weight what matters",
    description:
      "Define the factors that count — salary, stress, location, whatever — and rank how much each one matters.",
  },
  {
    icon: BarChart3,
    title: "See the clear answer",
    description:
      "Score each option, then get a ranked result with a chart and a written explanation you can share.",
  },
];

export function HowItWorks() {
  return (
    <section className="container py-20 md:py-28">
      <div className="mx-auto max-w-2xl text-center">
        <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
          Three steps to a clearer choice
        </h2>
        <p className="mt-4 text-muted-foreground">
          Structured decision-making without the overhead. Every part is
          editable, so you can revise as you learn more.
        </p>
      </div>

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {STEPS.map((step, i) => (
          <div
            key={step.title}
            className="group relative flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 soft-shadow transition-all hover:-translate-y-0.5 hover:border-accent/40"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/10 text-accent">
                <step.icon className="h-5 w-5" />
              </span>
              <span className="text-xs font-semibold text-muted-foreground">
                STEP {String(i + 1).padStart(2, "0")}
              </span>
            </div>
            <h3 className="text-lg font-semibold">{step.title}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {step.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
