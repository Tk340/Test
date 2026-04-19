import type {
  Decision,
  ExplanationSummary,
  RankedOption,
} from "./types";

interface ExplainArgs {
  decision: Decision;
  ranked: RankedOption[];
  isCloseCall: boolean;
  percentDifference: number;
}

export function generateExplanation({
  decision,
  ranked,
  isCloseCall,
  percentDifference,
}: ExplainArgs): ExplanationSummary {
  const winner = ranked[0];
  const runnerUp = ranked[1];

  if (!winner || decision.factors.length === 0) {
    return {
      headline: "Not enough information yet",
      paragraphs: [
        "Add options, factors, and scores to see a full explanation of your decision.",
      ],
      isCloseCall: false,
      topFactors: [],
      winnerName: "",
    };
  }

  const sortedFactors = [...decision.factors].sort((a, b) => b.weight - a.weight);
  const topFactors = sortedFactors.slice(0, Math.min(3, sortedFactors.length));
  const topFactorNames = topFactors.map((f) => f.name);

  const winnerContribMap = new Map(
    winner.contributions.map((c) => [c.factorId, c])
  );

  const winnerStrengths: string[] = [];
  const winnerWeaknesses: { factorName: string; betterOption: string }[] = [];

  for (const factor of topFactors) {
    const winnerScore = winnerContribMap.get(factor.id)?.rawScore ?? 0;
    let bestOtherOption: RankedOption | null = null;
    let bestOtherScore = winnerScore;

    for (const other of ranked) {
      if (other.optionId === winner.optionId) continue;
      const otherScore =
        other.contributions.find((c) => c.factorId === factor.id)?.rawScore ?? 0;
      if (otherScore > bestOtherScore) {
        bestOtherScore = otherScore;
        bestOtherOption = other;
      }
    }

    if (bestOtherOption && bestOtherScore > winnerScore + 1) {
      winnerWeaknesses.push({
        factorName: factor.name,
        betterOption: bestOtherOption.optionName,
      });
    } else if (winnerScore >= 7) {
      winnerStrengths.push(factor.name);
    }
  }

  const allFactorNames = decision.factors.map((f) => f.name);
  const factorList = formatList(topFactorNames);

  const headline = isCloseCall
    ? `${winner.optionName} edges ahead, but it's close`
    : `${winner.optionName} is your strongest choice`;

  const paragraphs: string[] = [];

  const strengthLine =
    winnerStrengths.length > 0
      ? ` and it performed well across ${formatList(winnerStrengths)}`
      : "";

  paragraphs.push(
    `${winner.optionName} ranked highest overall because you weighted ${factorList} most heavily${strengthLine}. ` +
      `Its total weighted score came out to ${formatScore(winner.totalScore)} out of a possible ${formatScore(winner.maxPossibleScore)} (${Math.round(winner.percentOfMax)}%).`
  );

  if (runnerUp) {
    const tradeoff = findBiggestTradeoff(ranked, winner, runnerUp);
    const closeLine = isCloseCall
      ? `The final scores are fairly close — within ${percentDifference.toFixed(1)}% of each other — so this decision could shift if your priorities change.`
      : `${runnerUp.optionName} came in second with ${formatScore(runnerUp.totalScore)}, roughly ${percentDifference.toFixed(1)}% behind.`;

    if (tradeoff) {
      paragraphs.push(
        `${runnerUp.optionName} performed better in ${tradeoff.factorName}, but that factor carried less weight in your priorities. ${closeLine}`
      );
    } else {
      paragraphs.push(closeLine);
    }
  }

  if (winnerWeaknesses.length > 0 && !runnerUp) {
    const w = winnerWeaknesses[0];
    paragraphs.push(
      `Worth noting: ${w.betterOption} scored higher on ${w.factorName}, so if that becomes more important to you, the outcome could change.`
    );
  }

  if (allFactorNames.length > topFactorNames.length) {
    const others = allFactorNames.filter((n) => !topFactorNames.includes(n));
    if (others.length > 0) {
      paragraphs.push(
        `Lower-weighted factors like ${formatList(others.slice(0, 3))} influenced the totals but didn't drive the outcome.`
      );
    }
  }

  return {
    headline,
    paragraphs,
    isCloseCall,
    topFactors: topFactorNames,
    winnerName: winner.optionName,
    runnerUpName: runnerUp?.optionName,
  };
}

function findBiggestTradeoff(
  ranked: RankedOption[],
  winner: RankedOption,
  runnerUp: RankedOption
): { factorName: string; gap: number } | null {
  let best: { factorName: string; gap: number } | null = null;

  for (const c of runnerUp.contributions) {
    const winnerC = winner.contributions.find((x) => x.factorId === c.factorId);
    if (!winnerC) continue;
    const gap = c.rawScore - winnerC.rawScore;
    if (gap > 0 && (!best || gap > best.gap)) {
      best = { factorName: c.factorName, gap };
    }
  }
  return best;
}

function formatList(items: string[]): string {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, and ${items[items.length - 1]}`;
}

function formatScore(n: number): string {
  return Number.isInteger(n) ? `${n}` : n.toFixed(1);
}
