export interface DecisionOption {
  id: string;
  name: string;
  note?: string;
}

export interface Factor {
  id: string;
  name: string;
  description?: string;
  weight: number;
}

export type ScoreMatrix = Record<string, Record<string, number>>;

export type BuilderStep = "setup" | "factors" | "scoring" | "results";

export interface Decision {
  id: string;
  question: string;
  context?: string;
  options: DecisionOption[];
  factors: Factor[];
  scores: ScoreMatrix;
  currentStep: BuilderStep;
  createdAt: number;
  updatedAt: number;
}

export interface FactorContribution {
  factorId: string;
  factorName: string;
  weight: number;
  rawScore: number;
  weightedScore: number;
  share: number;
}

export interface RankedOption {
  optionId: string;
  optionName: string;
  totalScore: number;
  maxPossibleScore: number;
  percentOfMax: number;
  rank: number;
  contributions: FactorContribution[];
}

export interface ExplanationSummary {
  headline: string;
  paragraphs: string[];
  isCloseCall: boolean;
  topFactors: string[];
  winnerName: string;
  runnerUpName?: string;
}

export interface DecisionResult {
  ranked: RankedOption[];
  winner: RankedOption | null;
  runnerUp: RankedOption | null;
  isCloseCall: boolean;
  percentDifference: number;
  explanation: ExplanationSummary;
}
