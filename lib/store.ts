"use client";

import { create } from "zustand";
import type { Decision, DecisionOption, Factor, BuilderStep } from "./types";
import { generateId } from "./utils";
import {
  createBlankDecision,
  loadCurrentId,
  loadDecision,
  saveCurrentId,
  upsertDecision,
} from "./storage";

interface DecisionStoreState {
  decision: Decision | null;
  hydrated: boolean;

  // lifecycle
  hydrate: () => void;
  startNew: () => Decision;
  loadById: (id: string) => Decision | null;

  // setup
  setQuestion: (q: string) => void;
  setContext: (c: string) => void;
  addOption: () => void;
  updateOption: (id: string, patch: Partial<DecisionOption>) => void;
  removeOption: (id: string) => void;

  // factors
  addFactor: (factor?: Partial<Factor>) => void;
  addFactors: (factors: Factor[]) => void;
  updateFactor: (id: string, patch: Partial<Factor>) => void;
  removeFactor: (id: string) => void;

  // scoring
  setScore: (optionId: string, factorId: string, value: number) => void;

  // flow
  setStep: (step: BuilderStep) => void;

  // persistence
  persist: () => void;
}

function persistIfNeeded(decision: Decision | null) {
  if (!decision) return;
  upsertDecision(decision);
  saveCurrentId(decision.id);
}

function cleanupScores(decision: Decision): Decision {
  const optionIds = new Set(decision.options.map((o) => o.id));
  const factorIds = new Set(decision.factors.map((f) => f.id));
  const scores: Decision["scores"] = {};
  for (const [optId, row] of Object.entries(decision.scores)) {
    if (!optionIds.has(optId)) continue;
    const cleanRow: Record<string, number> = {};
    for (const [fId, v] of Object.entries(row)) {
      if (factorIds.has(fId)) cleanRow[fId] = v;
    }
    scores[optId] = cleanRow;
  }
  return { ...decision, scores };
}

export const useDecisionStore = create<DecisionStoreState>((set, get) => ({
  decision: null,
  hydrated: false,

  hydrate: () => {
    if (typeof window === "undefined") return;
    const currentId = loadCurrentId();
    let decision: Decision | null = null;
    if (currentId) {
      decision = loadDecision(currentId);
    }
    if (!decision) {
      decision = createBlankDecision();
    }
    set({ decision, hydrated: true });
  },

  startNew: () => {
    const d = createBlankDecision();
    set({ decision: d });
    persistIfNeeded(d);
    return d;
  },

  loadById: (id) => {
    const d = loadDecision(id);
    if (d) {
      set({ decision: d });
      saveCurrentId(d.id);
    }
    return d;
  },

  setQuestion: (q) => {
    const d = get().decision;
    if (!d) return;
    const next = { ...d, question: q, updatedAt: Date.now() };
    set({ decision: next });
  },

  setContext: (c) => {
    const d = get().decision;
    if (!d) return;
    const next = { ...d, context: c, updatedAt: Date.now() };
    set({ decision: next });
  },

  addOption: () => {
    const d = get().decision;
    if (!d) return;
    if (d.options.length >= 4) return;
    const next = {
      ...d,
      options: [...d.options, { id: generateId(), name: "", note: "" }],
      updatedAt: Date.now(),
    };
    set({ decision: next });
  },

  updateOption: (id, patch) => {
    const d = get().decision;
    if (!d) return;
    const next = {
      ...d,
      options: d.options.map((o) => (o.id === id ? { ...o, ...patch } : o)),
      updatedAt: Date.now(),
    };
    set({ decision: next });
  },

  removeOption: (id) => {
    const d = get().decision;
    if (!d) return;
    if (d.options.length <= 2) return;
    const filtered = d.options.filter((o) => o.id !== id);
    const next = cleanupScores({
      ...d,
      options: filtered,
      updatedAt: Date.now(),
    });
    set({ decision: next });
  },

  addFactor: (factor) => {
    const d = get().decision;
    if (!d) return;
    const newFactor: Factor = {
      id: generateId(),
      name: factor?.name ?? "",
      description: factor?.description ?? "",
      weight: factor?.weight ?? 5,
    };
    set({
      decision: { ...d, factors: [...d.factors, newFactor], updatedAt: Date.now() },
    });
  },

  addFactors: (factors) => {
    const d = get().decision;
    if (!d) return;
    set({
      decision: {
        ...d,
        factors: [...d.factors, ...factors],
        updatedAt: Date.now(),
      },
    });
  },

  updateFactor: (id, patch) => {
    const d = get().decision;
    if (!d) return;
    set({
      decision: {
        ...d,
        factors: d.factors.map((f) => (f.id === id ? { ...f, ...patch } : f)),
        updatedAt: Date.now(),
      },
    });
  },

  removeFactor: (id) => {
    const d = get().decision;
    if (!d) return;
    const next = cleanupScores({
      ...d,
      factors: d.factors.filter((f) => f.id !== id),
      updatedAt: Date.now(),
    });
    set({ decision: next });
  },

  setScore: (optionId, factorId, value) => {
    const d = get().decision;
    if (!d) return;
    const clamped = Math.min(10, Math.max(1, Math.round(value)));
    const row = { ...(d.scores[optionId] ?? {}), [factorId]: clamped };
    const next = {
      ...d,
      scores: { ...d.scores, [optionId]: row },
      updatedAt: Date.now(),
    };
    set({ decision: next });
  },

  setStep: (step) => {
    const d = get().decision;
    if (!d) return;
    set({ decision: { ...d, currentStep: step, updatedAt: Date.now() } });
  },

  persist: () => {
    persistIfNeeded(get().decision);
  },
}));
