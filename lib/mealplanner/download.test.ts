// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import { downloadMealPlan } from "./client";
import { generateMealPlan } from "./generate";
import { PARENTS_SOURCE } from "@/lib/lead-sources";
import { POST } from "@/app/api/mealplanner/pdf/route";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
it("posts the complete plan to the PDF handler and starts a browser download", async () => {
  const plan = {
    ...generateMealPlan({
      goal: "maintenance",
      preferences: { diet: "none", allergies: [], mealsPerDay: 3 },
      recipeFilter: (r) => !r.premium,
    }),
    source: PARENTS_SOURCE,
  };
  const fetcher = vi.fn(async (url: string, init: RequestInit) => {
    expect(url).toBe("/api/mealplanner/pdf");
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual(plan);
    const response = await POST(new Request(`http://localhost${url}`, init));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("application/pdf");
    const bytes = await response.arrayBuffer();
    expect(new TextDecoder().decode(bytes).startsWith("%PDF-")).toBe(true);
    return new Response(bytes, {
      headers: { "content-type": "application/pdf" },
    });
  });
  vi.stubGlobal("fetch", fetcher);
  const create = vi.fn(() => "blob:plan");
  const revoke = vi.fn();
  vi.stubGlobal(
    "URL",
    Object.assign(URL, { createObjectURL: create, revokeObjectURL: revoke }),
  );
  const click = vi
    .spyOn(HTMLAnchorElement.prototype, "click")
    .mockImplementation(function (this: HTMLAnchorElement) {
      expect(this.href).toBe("blob:plan");
      expect(this.download).toBe("weekmenu.pdf");
    });
  await downloadMealPlan(plan);
  expect(fetcher).toHaveBeenCalledOnce();
  expect(click).toHaveBeenCalledOnce();
  expect(create).toHaveBeenCalledOnce();
  expect(revoke).toHaveBeenCalledWith("blob:plan");
});
