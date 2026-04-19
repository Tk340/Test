"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Stepper, BUILDER_STEPS } from "./stepper";
import { SetupStep } from "./steps/setup-step";
import { FactorsStep } from "./steps/factors-step";
import { ScoringStep } from "./steps/scoring-step";
import { ResultsStep } from "./steps/results-step";
import { BuilderSkeleton } from "./builder-skeleton";
import { useDecisionStore } from "@/lib/store";
import type { BuilderStep } from "@/lib/types";
import {
  validateFactors,
  validateScoring,
  validateSetup,
} from "@/lib/validation";

export function BuilderShell() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const step = searchParams.get("step") as BuilderStep | null;

  const { decision, hydrated, hydrate, loadById, setStep, persist } =
    useDecisionStore();

  const lastPersistedRef = useRef<string>("");

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (!hydrated) return;
    if (id && decision?.id !== id) {
      loadById(id);
    }
  }, [hydrated, id, decision?.id, loadById]);

  useEffect(() => {
    if (!hydrated || !decision) return;
    if (step && decision.currentStep !== step) {
      setStep(step);
    }
  }, [hydrated, step, decision, setStep]);

  useEffect(() => {
    if (!decision) return;
    // Don't auto-save an empty draft with no meaningful content yet.
    const hasContent =
      decision.question.trim().length > 0 ||
      decision.options.some((o) => o.name.trim().length > 0) ||
      decision.factors.length > 0;
    if (!hasContent) return;
    const snapshot = JSON.stringify(decision);
    if (snapshot === lastPersistedRef.current) return;
    lastPersistedRef.current = snapshot;
    const t = setTimeout(() => persist(), 400);
    return () => clearTimeout(t);
  }, [decision, persist]);

  const completable = useMemo(() => {
    if (!decision) {
      return {
        setup: false,
        factors: false,
        scoring: false,
        results: false,
      } as Record<BuilderStep, boolean>;
    }
    const setupOk = validateSetup(decision).valid;
    const factorsOk = setupOk && validateFactors(decision).valid;
    const scoringOk = factorsOk && validateScoring(decision).valid;
    return {
      setup: true,
      factors: setupOk,
      scoring: factorsOk,
      results: scoringOk,
    } as Record<BuilderStep, boolean>;
  }, [decision]);

  if (!hydrated || !decision) return <BuilderSkeleton />;

  const currentStep = decision.currentStep;

  const goToStep = (next: BuilderStep) => {
    setStep(next);
    const params = new URLSearchParams(searchParams.toString());
    params.set("step", next);
    if (decision.id) params.set("id", decision.id);
    router.replace(`/builder?${params.toString()}`);
  };

  const handleNext = () => {
    if (currentStep === "setup") {
      const v = validateSetup(decision);
      if (!v.valid) {
        toast.error("Please fix the errors before continuing.");
        return;
      }
      goToStep("factors");
    } else if (currentStep === "factors") {
      const v = validateFactors(decision);
      if (!v.valid) {
        toast.error("Please fix the errors before continuing.");
        return;
      }
      goToStep("scoring");
    } else if (currentStep === "scoring") {
      const v = validateScoring(decision);
      if (!v.valid) {
        toast.error("Score every cell before seeing your results.");
        return;
      }
      goToStep("results");
      toast.success("Decision ready — here are your results.");
    }
  };

  const handleBack = () => {
    const idx = BUILDER_STEPS.findIndex((s) => s.key === currentStep);
    if (idx > 0) goToStep(BUILDER_STEPS[idx - 1].key);
  };

  return (
    <div className="container max-w-5xl py-8 md:py-12">
      <div className="mb-8 md:mb-10">
        <Stepper
          current={currentStep}
          onStepClick={goToStep}
          completable={completable}
        />
      </div>

      <div className="animate-fade-in">
        {currentStep === "setup" && (
          <SetupStep onNext={handleNext} />
        )}
        {currentStep === "factors" && (
          <FactorsStep onNext={handleNext} onBack={handleBack} />
        )}
        {currentStep === "scoring" && (
          <ScoringStep onNext={handleNext} onBack={handleBack} />
        )}
        {currentStep === "results" && (
          <ResultsStep onBack={handleBack} onStartNew={() => goToStep("setup")} />
        )}
      </div>
    </div>
  );
}
