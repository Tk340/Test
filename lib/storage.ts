import type { Decision, BuilderStep } from "./types";
import { generateId } from "./utils";

const STORAGE_KEY = "clearchoice.decisions.v1";
const CURRENT_KEY = "clearchoice.current.v1";
const SEEDED_KEY = "clearchoice.seeded.v1";

export function createBlankDecision(): Decision {
  const now = Date.now();
  return {
    id: generateId(),
    question: "",
    context: "",
    options: [
      { id: generateId(), name: "", note: "" },
      { id: generateId(), name: "", note: "" },
    ],
    factors: [],
    scores: {},
    currentStep: "setup",
    createdAt: now,
    updatedAt: now,
  };
}

export function loadDecisions(): Decision[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Decision[];
  } catch {
    return [];
  }
}

export function saveDecisions(decisions: Decision[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(decisions));
  } catch {
    // ignore quota errors
  }
}

export function upsertDecision(decision: Decision): Decision[] {
  const all = loadDecisions();
  const idx = all.findIndex((d) => d.id === decision.id);
  const next = { ...decision, updatedAt: Date.now() };
  if (idx >= 0) {
    all[idx] = next;
  } else {
    all.unshift(next);
  }
  saveDecisions(all);
  return all;
}

export function deleteDecision(id: string): Decision[] {
  const all = loadDecisions().filter((d) => d.id !== id);
  saveDecisions(all);
  if (loadCurrentId() === id) clearCurrentId();
  return all;
}

export function loadDecision(id: string): Decision | null {
  return loadDecisions().find((d) => d.id === id) ?? null;
}

export function saveCurrentId(id: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(CURRENT_KEY, id);
}

export function loadCurrentId(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(CURRENT_KEY);
}

export function clearCurrentId(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(CURRENT_KEY);
}

export function setStep(decision: Decision, step: BuilderStep): Decision {
  return { ...decision, currentStep: step, updatedAt: Date.now() };
}

export function hasBeenSeeded(): boolean {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(SEEDED_KEY) === "true";
}

export function markSeeded(): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(SEEDED_KEY, "true");
}
