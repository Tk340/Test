import type { Factor } from "./types";
import { generateId } from "./utils";

interface SuggestionTemplate {
  name: string;
  description: string;
  weight: number;
}

const TEMPLATES: Record<string, SuggestionTemplate[]> = {
  education: [
    { name: "Cost", description: "Tuition, fees, and related expenses", weight: 8 },
    { name: "Career growth", description: "Long-term earning and opportunity potential", weight: 9 },
    { name: "Stress level", description: "Workload, pressure, and mental strain", weight: 6 },
    { name: "Campus life", description: "Community, activities, and social experience", weight: 5 },
    { name: "Location", description: "Distance, climate, and surroundings", weight: 6 },
  ],
  career: [
    { name: "Salary", description: "Base pay plus bonuses and equity", weight: 9 },
    { name: "Growth potential", description: "Room to advance and learn", weight: 8 },
    { name: "Work-life balance", description: "Hours, flexibility, and boundaries", weight: 8 },
    { name: "Commute", description: "Travel time and remote options", weight: 5 },
    { name: "Stability", description: "Job security and company health", weight: 7 },
  ],
  housing: [
    { name: "Cost", description: "Rent, bills, and day-to-day expenses", weight: 9 },
    { name: "Independence", description: "Autonomy and freedom in daily life", weight: 7 },
    { name: "Convenience", description: "Proximity to work, errands, and transit", weight: 6 },
    { name: "Family connection", description: "Time spent with family and support", weight: 7 },
    { name: "Space", description: "Room, privacy, and comfort", weight: 6 },
  ],
  purchase: [
    { name: "Cost", description: "Upfront price and ongoing expenses", weight: 9 },
    { name: "Quality", description: "Build, materials, and durability", weight: 8 },
    { name: "Features", description: "Capabilities and what it can do", weight: 7 },
    { name: "Long-term value", description: "How well it holds up over time", weight: 7 },
    { name: "Brand trust", description: "Reputation and support", weight: 5 },
  ],
  relationship: [
    { name: "Emotional fit", description: "How it feels day to day", weight: 9 },
    { name: "Shared values", description: "Alignment on what matters", weight: 9 },
    { name: "Long-term compatibility", description: "Future goals and direction", weight: 8 },
    { name: "Communication", description: "Ease and honesty in talking things through", weight: 8 },
    { name: "Stress", description: "Conflict level and emotional cost", weight: 6 },
  ],
  generic: [
    { name: "Cost", description: "Financial impact and affordability", weight: 8 },
    { name: "Happiness", description: "Day-to-day satisfaction and wellbeing", weight: 9 },
    { name: "Long-term value", description: "How well this pays off over time", weight: 7 },
    { name: "Stress", description: "Pressure, anxiety, or effort required", weight: 6 },
    { name: "Flexibility", description: "Freedom to change course later", weight: 6 },
  ],
};

const KEYWORDS: { category: keyof typeof TEMPLATES; words: string[] }[] = [
  {
    category: "education",
    words: ["school", "university", "college", "degree", "study", "education", "grad", "phd", "masters"],
  },
  {
    category: "career",
    words: ["job", "work", "offer", "role", "career", "company", "employer", "position", "startup"],
  },
  {
    category: "housing",
    words: ["move", "live", "home", "apartment", "house", "rent", "housing", "roommate", "family"],
  },
  {
    category: "purchase",
    words: ["buy", "purchase", "phone", "laptop", "car", "macbook", "product", "upgrade"],
  },
  {
    category: "relationship",
    words: ["partner", "relationship", "breakup", "marry", "marriage", "dating", "friend"],
  },
];

export function detectCategory(
  question: string,
  context?: string
): keyof typeof TEMPLATES {
  const text = `${question} ${context ?? ""}`.toLowerCase();
  for (const { category, words } of KEYWORDS) {
    if (words.some((w) => text.includes(w))) {
      return category;
    }
  }
  return "generic";
}

export function suggestFactors(
  question: string,
  context?: string,
  existingNames: string[] = []
): Factor[] {
  const category = detectCategory(question, context);
  const templates = TEMPLATES[category];
  const existingLower = new Set(existingNames.map((n) => n.trim().toLowerCase()));

  return templates
    .filter((t) => !existingLower.has(t.name.toLowerCase()))
    .map((t) => ({
      id: generateId(),
      name: t.name,
      description: t.description,
      weight: t.weight,
    }));
}
