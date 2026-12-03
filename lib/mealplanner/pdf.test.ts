import { expect, it } from "vitest";
import { generateMealPlan } from "./generate";
import { renderMealPlanPdf } from "./pdf";
import { PARENTS_SOURCE } from "@/lib/lead-sources";

it("references continuation pages with late content inside page bounds", () => {
  const plan = generateMealPlan({
    goal: "maintenance",
    preferences: { diet: "none", allergies: [], mealsPerDay: 3 },
    recipeFilter: (r) => !r.premium,
  });
  plan.days[6]!.meals[2]!.recipe = {
    ...plan.days[6]!.meals[2]!.recipe,
    name: "ZondagUniekRecept",
  };
  plan.shoppingList.push(
    ...Array.from({ length: 150 }, (_, i) => ({
      item: `einditem${i}`,
      count: 1,
    })),
  );
  const pdf = renderMealPlanPdf({ ...plan, source: PARENTS_SOURCE }).toString();
  const objects = new Map(
    [...pdf.matchAll(/(\d+) 0 obj\n([\s\S]*?)\nendobj/g)].map((m) => [
      Number(m[1]),
      m[2]!,
    ]),
  );
  const tree = objects.get(2)!;
  const refs = [...tree.matchAll(/(\d+) 0 R/g)].map((m) => Number(m[1]));
  expect(refs.length).toBeGreaterThan(3);
  expect(tree).toContain(`/Count ${refs.length}`);
  const placed: { text: string; y: number; page: number }[] = [];
  refs.forEach((id, page) => {
    const pageObj = objects.get(id)!;
    expect(pageObj).toContain("/Type /Page ");
    const streamId = Number(pageObj.match(/\/Contents (\d+) 0 R/)?.[1]);
    const stream = objects.get(streamId)!;
    expect(stream).toBeTruthy();
    for (const match of stream.matchAll(/([\d.]+) ([\d.]+) Td\n\((.*?)\) Tj/g))
      placed.push({ text: match[3]!, y: Number(match[2]), page });
  });
  for (const label of ["ZondagUniekRecept", "einditem149"]) {
    const entries = placed.filter((item) => item.text.includes(label));
    expect(entries.length).toBeGreaterThan(0);
    expect(entries.every((item) => item.y >= 60 && item.y <= 752)).toBe(true);
  }
  expect(
    placed.find((item) => item.text.includes("einditem149"))!.page,
  ).toBeGreaterThan(0);
  expect(pdf).toContain("gezinsmenu");
  expect(pdf).not.toContain("MAKE IT HAPPEN");
});
