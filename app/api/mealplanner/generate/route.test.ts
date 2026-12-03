import { expect, it } from "vitest";
import { PARENTS_SOURCE } from "@/lib/lead-sources";
import { POST } from "./route";
it("generates a complete parent plan without premium recipes", async () => {
  const response = await POST(
    new Request("http://localhost", {
      method: "POST",
      body: JSON.stringify({ source: PARENTS_SOURCE }),
    }),
  );
  const { plan } = await response.json();
  expect(plan.source).toBe(PARENTS_SOURCE);
  expect(plan.days).toHaveLength(7);
  expect(
    plan.days.every(
      (d: { meals: { recipe: { premium?: boolean } }[] }) =>
        d.meals.length === 3 && d.meals.every((m) => !m.recipe.premium),
    ),
  ).toBe(true);
  expect(plan.shoppingList.length).toBeGreaterThan(0);
});

it("keeps ordinary goal and preferences", async () => {
  const preferences = { diet: "vegan", allergies: [], mealsPerDay: 3 };
  const response = await POST(
    new Request("http://localhost", {
      method: "POST",
      body: JSON.stringify({ goal: "weight_loss", preferences }),
    }),
  );
  const { plan } = await response.json();
  expect(response.status).toBe(200);
  expect(plan.goal).toBe("weight_loss");
  expect(plan.preferences).toEqual(preferences);
  expect(
    plan.days.every((d: { meals: unknown[] }) => d.meals.length === 3),
  ).toBe(true);
});
