import { afterEach, expect, it, vi } from "vitest";
import { requestMealPlan } from "./client";
import { PARENTS_SOURCE } from "@/lib/lead-sources";
afterEach(() => vi.unstubAllGlobals());
it("waits for subscription and uses the generated plan", async () => {
  const plan = {
    id: "server",
    goal: "maintenance",
    preferences: { diet: "none", mealsPerDay: 3, allergies: [] },
    source: PARENTS_SOURCE,
    days: [],
    shoppingList: [],
  };
  let finish!: (value: Response) => void;
  const fetcher = vi
    .fn()
    .mockResolvedValueOnce(new Response(JSON.stringify({ ok: true, plan })))
    .mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          finish = resolve;
        }),
    );
  vi.stubGlobal("fetch", fetcher);
  let done = false;
  const result = requestMealPlan({ email: "a@b.be", consent: true, source: PARENTS_SOURCE }).then(
    (value) => {
      done = true;
      return value;
    },
  );
  await vi.waitFor(() => expect(fetcher).toHaveBeenCalledTimes(2));
  expect(done).toBe(false);
  expect(fetcher.mock.calls[0][0]).toBe("/api/mealplanner/generate");
  expect(JSON.parse(fetcher.mock.calls[0][1].body)).toMatchObject({ source: PARENTS_SOURCE });
  expect(JSON.parse(fetcher.mock.calls[1][1].body)).toMatchObject({
    email: "a@b.be",
    consent: true,
    planId: "server",
    goal: plan.goal,
    preferences: plan.preferences,
    source: plan.source,
  });
  finish(new Response(JSON.stringify({ ok: true })));
  expect(await result).toEqual(plan);
});
it("does not return a plan on failed save", async () => {
  vi.stubGlobal(
    "fetch",
    vi
      .fn()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            ok: true,
            plan: { id: "p", preferences: {}, days: [], shoppingList: [] },
          }),
        ),
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ok: false }), { status: 500 }),
      ),
  );
  await expect(
    requestMealPlan({ email: "a@b.be", consent: true }),
  ).rejects.toThrow();
});
