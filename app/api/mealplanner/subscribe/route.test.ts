import { beforeEach, describe, expect, it, vi } from "vitest";
import { PARENTS_SOURCE } from "@/lib/lead-sources";
const db = vi.hoisted(() => ({
  get: vi.fn(),
  upsert: vi.fn(),
  lookup: vi.fn(),
  insert: vi.fn(),
  update: vi.fn(),
}));
vi.mock("@/lib/supabase/server", () => ({ getSupabaseAdmin: db.get }));
import { POST } from "./route";
const base = {
  email: " Test@Example.com ",
  consent: true,
  goal: "maintenance",
  preferences: { diet: "none", allergies: [], mealsPerDay: 3 },
  source: PARENTS_SOURCE,
  planId: "plan",
};
const send = (body: object) =>
  POST(
    new Request("http://localhost", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  );
beforeEach(() => {
  vi.resetAllMocks();
  db.upsert.mockResolvedValue({ error: null });
  db.lookup.mockResolvedValue({ data: null, error: null });
  db.insert.mockResolvedValue({ error: null });
  db.update.mockReturnValue({ eq: vi.fn().mockResolvedValue({ error: null }) });
  db.get.mockReturnValue({
    from: (table: string) =>
      table === "mealplanner_leads"
        ? { upsert: db.upsert }
        : {
            select: () => ({ eq: () => ({ maybeSingle: db.lookup }) }),
            insert: db.insert,
            update: db.update,
          },
  });
});
describe("subscription", () => {
  it.each([undefined, false, "true", 1, {}])(
    "rejects non-literal consent %s before accessing storage",
    async (consent) => {
      expect((await send({ ...base, consent })).status).toBe(400);
      expect(db.get).not.toHaveBeenCalled();
    },
  );
  it("normalizes and tags upserts; ordinary requests omit attribution", async () => {
    await send(base);
    await send({ ...base, source: undefined });
    expect(db.upsert.mock.calls[0][0]).toMatchObject({
      email: "test@example.com",
      source: PARENTS_SOURCE,
    });
    expect(db.upsert.mock.calls[1][0]).not.toHaveProperty("source");
    expect(db.upsert.mock.calls[0][1].onConflict).toBe("email");
  });
  it("hides storage errors and logs CRM failures without failing the lead", async () => {
    db.get.mockImplementationOnce(() => {
      throw new Error("secret");
    });
    const failure = await send(base);
    expect(failure.status).toBe(500);
    expect(await failure.text()).not.toContain("secret");
    db.lookup.mockResolvedValueOnce({ error: new Error("CRM") });
    expect((await send(base)).status).toBe(200);
  });
});
it("upserts repeated normalized email without changing identity or parent attribution", async () => {
  const rows = new Map<string, Record<string, unknown>>();
  db.upsert.mockImplementation(async (row: Record<string, unknown>) => {
    const key = row.email as string;
    rows.set(key, {
      id: "stable",
      created_at: "original",
      ...rows.get(key),
      ...row,
    });
    return { error: null };
  });
  await send(base);
  await send({ ...base, email: "test@example.com", source: undefined });
  expect(rows.size).toBe(1);
  expect(rows.get("test@example.com")).toMatchObject({
    id: "stable",
    created_at: "original",
    source: PARENTS_SOURCE,
  });
});
it.each(["lookup", "insert", "update"] as const)(
  "logs a returned CRM %s error without invalidating the lead",
  async (stage) => {
    const log = vi.spyOn(console, "warn").mockImplementation(() => {});
    if (stage === "lookup")
      db.lookup.mockResolvedValueOnce({
        data: null,
        error: new Error("lookup"),
      });
    if (stage === "insert")
      db.insert.mockResolvedValueOnce({ error: new Error("insert") });
    if (stage === "update") {
      db.lookup.mockResolvedValueOnce({
        data: { id: 1, tags: [] },
        error: null,
      });
      db.update.mockReturnValueOnce({
        eq: vi.fn().mockResolvedValue({ error: new Error("update") }),
      });
    }
    expect((await send(base)).status).toBe(200);
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  },
);
it("rejects returned lead errors and invalid email", async () => {
  db.upsert.mockResolvedValueOnce({ error: new Error("save") });
  expect((await send(base)).status).toBe(500);
  db.get.mockClear();
  expect((await send({ ...base, email: "bad" })).status).toBe(400);
  expect(db.get).not.toHaveBeenCalled();
});
it("preserves CRM coaching metadata when the parent form omits it", async () => {
  db.lookup.mockResolvedValueOnce({
    data: { id: 1, tags: [], metadata: { want_coaching: true, other: "kept" } },
    error: null,
  });
  await send(base);
  expect(db.update.mock.calls[0][0].metadata).toMatchObject({
    want_coaching: true,
    other: "kept",
  });
  expect(db.upsert.mock.calls[0][0]).not.toHaveProperty("want_coaching");
});
