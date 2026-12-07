import { expect, it } from "vitest";
import { base64UrlEncode } from "@/lib/mealplanner/base64url";
import { generateMealPlan } from "@/lib/mealplanner/generate";
import { GET, POST } from "./route";

it("retains the legacy GET contract and rejects invalid POST payloads", async () => {
  const plan = generateMealPlan({
    goal: "maintenance",
    preferences: { diet: "none", allergies: [], mealsPerDay: 3 },
  });
  const response = await GET(
    new Request(
      `http://localhost/api/mealplanner/pdf?payload=${base64UrlEncode(JSON.stringify(plan))}`,
    ),
  );
  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toBe("application/pdf");
  expect(
    (
      await POST(
        new Request("http://localhost", { method: "POST", body: "not json" }),
      )
    ).status,
  ).toBe(400);
});
