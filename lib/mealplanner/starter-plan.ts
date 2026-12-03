import type { Goal, Preferences } from "@/lib/mealplanner/types";
export const starterPlan: { goal: Goal; preferences: Preferences } = {
  goal: "maintenance",
  preferences: { diet: "none", allergies: [], mealsPerDay: 3 },
};
