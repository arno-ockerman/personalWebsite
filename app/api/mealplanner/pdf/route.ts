import { NextResponse } from "next/server";
import { base64UrlDecodeToString } from "@/lib/mealplanner/base64url";
import { renderMealPlanPdf } from "@/lib/mealplanner/pdf";
import type { MealPlan } from "@/lib/mealplanner/types";

export const runtime = "nodejs";

function safeJsonParse(input: string) {
  try {
    return JSON.parse(input) as unknown;
  } catch {
    return null;
  }
}

function isMealPlan(value: unknown): value is MealPlan {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  if (typeof v.id !== "string") return false;
  if (typeof v.createdAt !== "string") return false;
  if (typeof v.goal !== "string") return false;
  if (!Array.isArray(v.days)) return false;
  if (!Array.isArray(v.shoppingList)) return false;
  return true;
}

function renderResponse(parsed: unknown) {
  if (!isMealPlan(parsed))
    return NextResponse.json(
      { ok: false, error: "Ongeldig weekmenu." },
      { status: 400 },
    );
  const pdf = renderMealPlanPdf(parsed);
  return new NextResponse(pdf, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="weekmenu-${parsed.id}.pdf"`,
      "Cache-Control": "no-store",
    },
  });
}

export async function POST(req: Request) {
  try {
    const body = await req.text();
    if (body.length > 80_000)
      return NextResponse.json(
        { ok: false, error: "Weekmenu is te groot." },
        { status: 400 },
      );
    return renderResponse(safeJsonParse(body));
  } catch {
    return NextResponse.json(
      { ok: false, error: "Downloaden mislukt. Probeer opnieuw." },
      { status: 500 },
    );
  }
}

export async function GET(req: Request) {
  try {
    const payload = new URL(req.url).searchParams.get("payload");
    if (!payload)
      return NextResponse.json(
        { ok: false, error: "Weekmenu ontbreekt." },
        { status: 400 },
      );
    if (payload.length > 80_000)
      return NextResponse.json(
        { ok: false, error: "Weekmenu is te groot." },
        { status: 400 },
      );
    return renderResponse(safeJsonParse(base64UrlDecodeToString(payload)));
  } catch {
    return NextResponse.json(
      { ok: false, error: "Downloaden mislukt. Probeer opnieuw." },
      { status: 500 },
    );
  }
}
