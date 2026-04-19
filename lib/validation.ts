import type { Decision } from "./types";

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export function validateSetup(decision: Decision): ValidationResult {
  const errors: Record<string, string> = {};

  if (!decision.question.trim()) {
    errors.question = "Please describe the decision you're making.";
  } else if (decision.question.trim().length < 5) {
    errors.question = "Add a little more detail to your question.";
  }

  if (decision.options.length < 2) {
    errors.options = "Add at least 2 options to compare.";
  } else if (decision.options.length > 4) {
    errors.options = "ClearChoice works best with up to 4 options.";
  }

  decision.options.forEach((opt, i) => {
    if (!opt.name.trim()) {
      errors[`option-${opt.id}`] = `Option ${i + 1} needs a name.`;
    }
  });

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateFactors(decision: Decision): ValidationResult {
  const errors: Record<string, string> = {};

  if (decision.factors.length < 2) {
    errors.factors = "Add at least 2 factors that matter to you.";
  }

  decision.factors.forEach((f) => {
    if (!f.name.trim()) {
      errors[`factor-${f.id}-name`] = "Factor needs a name.";
    }
    if (f.weight < 1 || f.weight > 10) {
      errors[`factor-${f.id}-weight`] = "Weight must be between 1 and 10.";
    }
  });

  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateScoring(decision: Decision): ValidationResult {
  const errors: Record<string, string> = {};

  for (const opt of decision.options) {
    for (const factor of decision.factors) {
      const v = decision.scores[opt.id]?.[factor.id];
      if (typeof v !== "number" || v < 1 || v > 10) {
        errors[`score-${opt.id}-${factor.id}`] = "Score required (1–10).";
      }
    }
  }

  return { valid: Object.keys(errors).length === 0, errors };
}
