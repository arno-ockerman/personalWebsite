import { PARENTS_SOURCE } from "@/lib/lead-sources";
import { owners, program } from "@/lib/site";
import type { MealPlan, MealType } from "@/lib/mealplanner/types";

// ─── Helpers ────────────────────────────────────────────────────────────────

function toAscii(input: string) {
  return input
    .normalize("NFKD")
    .replace(/[^\x20-\x7E]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function escapePdfText(input: string) {
  const ascii = toAscii(input);
  return ascii.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function wrapText(text: string, maxChars: number) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    let w = word;
    while (w.length > maxChars) {
      if (line) { lines.push(line); line = ""; }
      lines.push(w.slice(0, maxChars));
      w = w.slice(maxChars);
    }
    const next = line.length === 0 ? w : `${line} ${w}`;
    if (next.length > maxChars && line.length > 0) {
      lines.push(line);
      line = w;
    } else {
      line = next;
    }
  }
  if (line.length > 0) lines.push(line);
  return lines;
}

type PdfObject = { id: number; body: string };

function buildPdf(objects: PdfObject[], rootId: number) {
  let out = "%PDF-1.4\n%\n";

  const offsets: number[] = [];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(out, "utf8"));
    out += `${obj.id} 0 obj\n${obj.body}\nendobj\n`;
  }

  const xrefOffset = Buffer.byteLength(out, "utf8");
  out += `xref\n0 ${objects.length + 1}\n`;
  out += `0000000000 65535 f \n`;
  for (const off of offsets) {
    out += `${off.toString().padStart(10, "0")} 00000 n \n`;
  }

  out += `trailer\n<< /Size ${objects.length + 1} /Root ${rootId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(out, "utf8");
}

// ─── Labels ─────────────────────────────────────────────────────────────────

function mealTypeLabel(t: MealType) {
  switch (t) {
    case "breakfast": return "Ontbijt";
    case "lunch":     return "Lunch";
    case "dinner":    return "Diner";
    case "snack":     return "Snack";
  }
}

function dayLabel(day: MealPlan["days"][number]["day"]) {
  switch (day) {
    case "Mon": return "Maandag";
    case "Tue": return "Dinsdag";
    case "Wed": return "Woensdag";
    case "Thu": return "Donderdag";
    case "Fri": return "Vrijdag";
    case "Sat": return "Zaterdag";
    case "Sun": return "Zondag";
  }
}

// ─── PDF Stream Builder ──────────────────────────────────────────────────────

type Rgb = { r: number; g: number; b: number };

function rgb(hex: string): Rgb {
  const n = parseInt(hex.replace("#", ""), 16);
  return { r: ((n >> 16) & 0xff) / 255, g: ((n >> 8) & 0xff) / 255, b: (n & 0xff) / 255 };
}

// Brand colours
const BURGUNDY = rgb("#620E06");
const AMBER    = rgb("#D5CBBA");
const WHITE    = { r: 1, g: 1, b: 1 };
const DARK     = { r: 0.12, g: 0.12, b: 0.12 };
const MUTED    = { r: 0.45, g: 0.45, b: 0.45 };

function setRgbFill(c: Rgb) {
  return `${c.r.toFixed(3)} ${c.g.toFixed(3)} ${c.b.toFixed(3)} rg`;
}

function setRgbStroke(c: Rgb) {
  return `${c.r.toFixed(3)} ${c.g.toFixed(3)} ${c.b.toFixed(3)} RG`;
}

function rect(x: number, y: number, w: number, h: number, fill: Rgb, stroke?: Rgb): string[] {
  const ops: string[] = ["q"];
  ops.push(setRgbFill(fill));
  if (stroke) {
    ops.push(setRgbStroke(stroke));
    ops.push("0.5 w");
    ops.push(`${x} ${y} ${w} ${h} re B`);
  } else {
    ops.push(`${x} ${y} ${w} ${h} re f`);
  }
  ops.push("Q");
  return ops;
}

function text(
  content: string,
  x: number,
  y: number,
  size: number,
  color: Rgb,
  font: "/F1" | "/F2" = "/F1",
): string[] {
  return [
    "BT",
    `${font} ${size} Tf`,
    setRgbFill(color),
    `${x} ${y} Td`,
    `(${escapePdfText(content)}) Tj`,
    "ET",
  ];
}

function hLine(x: number, y: number, w: number, color: Rgb, thickness = 0.5): string[] {
  return [
    "q",
    setRgbStroke(color),
    `${thickness} w`,
    `${x} ${y} m ${x + w} ${y} l S`,
    "Q",
  ];
}

// ─── Main render ────────────────────────────────────────────────────────────

export function renderMealPlanPdf(plan: MealPlan) {
  const width = 595.28, height = 841.89, margin = 40;
  const pages: string[][] = [];
  let ops: string[] = [];
  let y = 0;
  function newPage() {
    ops = []; pages.push(ops); y = height - 90;
    ops.push(...rect(0, height - 65, width, 65, BURGUNDY));
    ops.push(...text(`${owners.names} - ${program.name}`, margin, height - 27, 14, WHITE, "/F2"));
    ops.push(...text(plan.source === PARENTS_SOURCE ? "Gratis 7-daags gezinsmenu" : "Weekmenu", margin, height - 48, 10, WHITE));
    ops.push(...hLine(margin, 38, width - margin * 2, AMBER));
    ops.push(...text(`Weekmenu | ${plan.id}`, margin, 24, 8, MUTED));
  }
  function line(value: string, bold = false, indent = 0) {
    for (const part of wrapText(value, 90 - indent)) {
      if (y < 60) newPage();
      ops.push(...text(part, margin + indent, y, bold ? 10 : 9, DARK, bold ? "/F2" : "/F1"));
      y -= bold ? 17 : 13;
    }
  }
  newPage();
  if (plan.source === PARENTS_SOURCE) line("Porties zijn voor volwassenen; er zijn nog geen aparte kinderporties.");
  line(`Weekoverzicht - ${plan.preferences.mealsPerDay} maaltijden per dag`, true);
  line(`Gemiddeld per dag: ${Math.round(plan.weekMacros.calories / 7)} kcal | Eiwit ${Math.round(plan.weekMacros.protein / 7)}g | Koolhydraten ${Math.round(plan.weekMacros.carbs / 7)}g | Vet ${Math.round(plan.weekMacros.fat / 7)}g`);
  for (const day of plan.days) {
    line(dayLabel(day.day), true);
    for (const meal of day.meals) line(`${mealTypeLabel(meal.type)}: ${meal.recipe.name}`, false, 10);
    line(`${day.macros.calories} kcal | Eiwit ${day.macros.protein}g | Koolhydraten ${day.macros.carbs}g | Vet ${day.macros.fat}g`, false, 10);
  }
  line("Recepten en ingredienten", true);
  for (const day of plan.days) {
    line(dayLabel(day.day), true);
    for (const meal of day.meals) {
      line(`${mealTypeLabel(meal.type)}: ${meal.recipe.name}`, true, 10);
      line(`${meal.recipe.calories} kcal | Eiwit ${meal.recipe.protein}g | Koolhydraten ${meal.recipe.carbs}g | Vet ${meal.recipe.fat}g`, false, 10);
      for (const ingredient of meal.recipe.ingredients) line(`- ${ingredient}`, false, 20);
    }
  }
  line("Boodschappenlijst", true);
  for (const item of plan.shoppingList) line(`- ${item.item}${item.count > 1 ? ` (x${item.count})` : ""}`);
  const objects: PdfObject[] = [
    { id: 1, body: "<< /Type /Catalog /Pages 2 0 R >>" },
    { id: 2, body: `<< /Type /Pages /Kids [${pages.map((_, i) => `${5 + i * 2} 0 R`).join(" ")}] /Count ${pages.length} >>` },
    { id: 3, body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>" },
    { id: 4, body: "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>" },
  ];
  pages.forEach((page, i) => {
    const pageId = 5 + i * 2, contentId = pageId + 1, content = page.join("\n") + "\n";
    objects.push({ id: pageId, body: `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>` });
    objects.push({ id: contentId, body: `<< /Length ${Buffer.byteLength(content, "utf8")} >>\nstream\n${content}endstream` });
  });
  return buildPdf(objects, 1);
}
