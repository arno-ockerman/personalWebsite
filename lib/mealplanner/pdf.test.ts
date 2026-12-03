import { expect, it } from "vitest";
import { generateMealPlan } from "./generate";
import { renderMealPlanPdf } from "./pdf";
import { PARENTS_SOURCE } from "@/lib/lead-sources";
it("keeps late days and long shopping lists in the family PDF", () => {
  const plan = generateMealPlan({
    goal: "maintenance",
    preferences: { diet: "none", allergies: [], mealsPerDay: 3 },
    recipeFilter: (r) => !r.premium,
  });
  plan.shoppingList.push(
    ...Array.from({ length: 150 }, (_, i) => ({
      item: `einditem${i}`,
      count: 1,
    })),
  );
  const pdf = renderMealPlanPdf({ ...plan, source: PARENTS_SOURCE }).toString();
  expect(pdf).toContain("Zondag");
  expect(pdf).toContain("einditem149");
  expect(pdf).toContain("gezinsmenu");
  expect(pdf).not.toContain("MAKE IT HAPPEN");
});
