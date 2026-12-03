import type { MealPlan } from "@/lib/mealplanner/types";

type Input = {
  email: string;
  consent: boolean;
  goal?: MealPlan["goal"];
  preferences?: MealPlan["preferences"];
  source?: MealPlan["source"];
  seed?: string;
  phone?: string;
  wantCoaching?: boolean;
};
async function post(path: string, body: object) {
  let response: Response;
  try {
    response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Aanvraag mislukt. Probeer opnieuw.");
  }
  const data = await response.json().catch(() => null);
  if (!response.ok || data?.ok !== true)
    throw new Error(
      typeof data?.error === "string"
        ? data.error
        : "Aanvraag mislukt. Probeer opnieuw.",
    );
  return data;
}
export async function requestMealPlan(input: Input): Promise<MealPlan> {
  const { plan } = await post("/api/mealplanner/generate", input);
  if (
    !plan ||
    typeof plan.id !== "string" ||
    !plan.preferences ||
    !Array.isArray(plan.days) ||
    !Array.isArray(plan.shoppingList)
  )
    throw new Error("Genereren mislukt. Probeer opnieuw.");
  await post("/api/mealplanner/subscribe", {
    ...input,
    goal: plan.goal,
    preferences: plan.preferences,
    source: plan.source,
    planId: plan.id,
  });
  return plan;
}
export async function downloadMealPlan(plan: MealPlan) {
  const bytes = new TextEncoder().encode(JSON.stringify(plan));
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  const payload = btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  const response = await fetch(
    `/api/mealplanner/pdf?payload=${encodeURIComponent(payload)}`,
  );
  if (!response.ok) throw new Error("Downloaden mislukt. Probeer opnieuw.");
  const url = URL.createObjectURL(await response.blob());
  try {
    const link = document.createElement("a");
    link.href = url;
    link.download = "weekmenu.pdf";
    link.click();
  } finally {
    URL.revokeObjectURL(url);
  }
}
