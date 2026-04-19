import type {
  Decision,
  DecisionResult,
  FactorContribution,
  RankedOption,
} from "./types";
import { generateExplanation } from "./explanation";

const MAX_SCORE_PER_FACTOR = 10;

export function calculateOptionContributions(
  decision: Decision,
  optionId: string
): FactorContribution[] {
  const optionScores = decision.scores[optionId] ?? {};
  const totalWeighted = decision.factors.reduce((sum, f) => {
    const raw = optionScores[f.id] ?? 0;
    return sum + raw * f.weight;
  }, 0);

  return decision.factors.map((factor) => {
    const rawScore = optionScores[factor.id] ?? 0;
    const weightedScore = rawScore * factor.weight;
    return {
      factorId: factor.id,
      factorName: factor.name,
      weight: factor.weight,
      rawScore,
      weightedScore,
      share: totalWeighted > 0 ? weightedScore / totalWeighted : 0,
    };
  });
}

export function rankOptions(decision: Decision): RankedOption[] {
  const maxPossible =
    decision.factors.reduce((sum, f) => sum + f.weight, 0) *
    MAX_SCORE_PER_FACTOR;

  const ranked = decision.options
    .map((option): Omit<RankedOption, "rank"> => {
      const contributions = calculateOptionContributions(decision, option.id);
      const totalScore = contributions.reduce(
        (sum, c) => sum + c.weightedScore,
        0
      );
      return {
        optionId: option.id,
        optionName: option.name,
        totalScore,
        maxPossibleScore: maxPossible,
        percentOfMax: maxPossible > 0 ? (totalScore / maxPossible) * 100 : 0,
        contributions,
      };
    })
    .sort((a, b) => b.totalScore - a.totalScore)
    .map((o, idx) => ({ ...o, rank: idx + 1 }));

  return ranked;
}

export function percentDifferenceTopTwo(ranked: RankedOption[]): number {
  if (ranked.length < 2) return 100;
  const [first, second] = ranked;
  if (first.totalScore === 0) return 0;
  return ((first.totalScore - second.totalScore) / first.totalScore) * 100;
}

export function computeResult(decision: Decision): DecisionResult {
  const ranked = rankOptions(decision);
  const winner = ranked[0] ?? null;
  const runnerUp = ranked[1] ?? null;
  const percentDifference = percentDifferenceTopTwo(ranked);
  const isCloseCall = ranked.length >= 2 && percentDifference < 10;

  const explanation = generateExplanation({
    decision,
    ranked,
    isCloseCall,
    percentDifference,
  });

  return {
    ranked,
    winner,
    runnerUp,
    isCloseCall,
    percentDifference,
    explanation,
  };
}

export function isScoringComplete(decision: Decision): boolean {
  if (decision.options.length === 0 || decision.factors.length === 0) return false;
  for (const opt of decision.options) {
    const row = decision.scores[opt.id];
    if (!row) return false;
    for (const factor of decision.factors) {
      const v = row[factor.id];
      if (typeof v !== "number" || v < 1 || v > 10) return false;
    }
  }
  return true;
}
