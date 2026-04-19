import type { Decision } from "./types";
import { generateId } from "./utils";

export function createSeedDecisions(): Decision[] {
  const now = Date.now();

  const salary = generateId();
  const growth = generateId();
  const wlb = generateId();
  const commute = generateId();
  const stability = generateId();
  const offerA = generateId();
  const offerB = generateId();

  const job: Decision = {
    id: generateId(),
    question: "Should I choose Job Offer A or Job Offer B?",
    context: "Both are senior engineer roles. A is at a large enterprise, B is at a growth-stage startup.",
    options: [
      { id: offerA, name: "Offer A (Enterprise)", note: "Bigger comp, slower pace" },
      { id: offerB, name: "Offer B (Startup)", note: "Equity upside, more risk" },
    ],
    factors: [
      { id: salary, name: "Salary", description: "Base pay plus bonuses", weight: 9 },
      { id: growth, name: "Growth potential", description: "Room to advance", weight: 8 },
      { id: wlb, name: "Work-life balance", description: "Hours and flexibility", weight: 7 },
      { id: commute, name: "Commute", description: "Travel time and remote options", weight: 4 },
      { id: stability, name: "Stability", description: "Job security and runway", weight: 6 },
    ],
    scores: {
      [offerA]: { [salary]: 9, [growth]: 6, [wlb]: 8, [commute]: 7, [stability]: 9 },
      [offerB]: { [salary]: 7, [growth]: 10, [wlb]: 5, [commute]: 8, [stability]: 4 },
    },
    currentStep: "results",
    createdAt: now - 1000 * 60 * 60 * 24 * 2,
    updatedAt: now - 1000 * 60 * 60 * 24 * 2,
  };

  const cost = generateId();
  const independence = generateId();
  const convenience = generateId();
  const familyF = generateId();
  const spaceF = generateId();
  const moveOut = generateId();
  const stayHome = generateId();

  const housing: Decision = {
    id: generateId(),
    question: "Should I move out or stay home another year?",
    context: "Trying to balance savings, independence, and family time.",
    options: [
      { id: moveOut, name: "Move out", note: "Get my own place downtown" },
      { id: stayHome, name: "Stay home", note: "One more year with family" },
    ],
    factors: [
      { id: cost, name: "Cost", description: "Rent, bills, and expenses", weight: 9 },
      { id: independence, name: "Independence", description: "Autonomy in daily life", weight: 8 },
      { id: convenience, name: "Convenience", description: "Proximity to work and friends", weight: 6 },
      { id: familyF, name: "Family connection", description: "Time spent with family", weight: 7 },
      { id: spaceF, name: "Space", description: "Room and privacy", weight: 6 },
    ],
    scores: {
      [moveOut]: { [cost]: 3, [independence]: 10, [convenience]: 8, [familyF]: 4, [spaceF]: 7 },
      [stayHome]: { [cost]: 9, [independence]: 4, [convenience]: 6, [familyF]: 9, [spaceF]: 6 },
    },
    currentStep: "results",
    createdAt: now - 1000 * 60 * 60 * 24 * 5,
    updatedAt: now - 1000 * 60 * 60 * 24 * 5,
  };

  return [job, housing];
}
