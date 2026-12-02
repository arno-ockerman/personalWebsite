import { describe, expect, it } from "vitest";
import { generateMealPlan } from "@/lib/mealplanner/generate";
import type { Preferences } from "@/lib/mealplanner/types";

const basePreferences: Preferences = {
  allergies: [],
  diet: "none",
  mealsPerDay: 4,
};

describe("generateMealPlan", () => {
  it("builds seven days with the requested meals per day", () => {
    const plan = generateMealPlan({
      goal: "maintenance",
      preferences: basePreferences,
      seed: "check-family-plan",
    });

    expect(plan.days).toHaveLength(7);
    expect(plan.days.every((day) => day.meals.length === 4)).toBe(true);
    expect(plan.shoppingList.length).toBeGreaterThan(0);
    expect(plan.weekMacros.calories).toBeGreaterThan(0);
  });

  it("returns the same plan for the same seed", () => {
    const first = generateMealPlan({
      goal: "maintenance",
      preferences: basePreferences,
      seed: "same-seed",
    });
    const second = generateMealPlan({
      goal: "maintenance",
      preferences: basePreferences,
      seed: "same-seed",
    });

    const recipeIds = (plan: typeof first) =>
      plan.days.map((day) => day.meals.map((meal) => meal.recipe.id));

    expect(recipeIds(second)).toEqual(recipeIds(first));
  });

  it("keeps a vegan plan vegan", () => {
    const plan = generateMealPlan({
      goal: "maintenance",
      preferences: { ...basePreferences, diet: "vegan", mealsPerDay: 3 },
      seed: "check-vegan-plan",
    });

    const recipes = plan.days.flatMap((day) => day.meals.map((meal) => meal.recipe));
    expect(recipes.every((recipe) => recipe.tags.includes("vegan"))).toBe(true);
  });
});
