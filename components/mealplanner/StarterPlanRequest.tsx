"use client";
import { useState, type FormEvent } from "react";
import { PARENTS_SOURCE } from "@/lib/lead-sources";
import { downloadMealPlan, requestMealPlan } from "@/lib/mealplanner/client";
import type { MealPlan } from "@/lib/mealplanner/types";

export function StarterPlanRequest() {
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [plan, setPlan] = useState<MealPlan | null>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      setPlan(
        await requestMealPlan({ email, consent, source: PARENTS_SOURCE }),
      );
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Aanvraag mislukt. Probeer opnieuw.",
      );
    } finally {
      setPending(false);
    }
  }
  async function download() {
    if (!plan) return;
    setError("");
    try {
      await downloadMealPlan(plan);
    } catch {
      setError("Downloaden mislukt. Probeer opnieuw.");
    }
  }
  return (
    <div className="mt-6 max-w-xl">
      {!plan ? (
        <form onSubmit={submit} aria-busy={pending} className="space-y-4">
          <label htmlFor="starter-email" className="block font-semibold">
            E-mailadres
          </label>
          <input
            id="starter-email"
            type="email"
            autoComplete="email"
            required
            disabled={pending}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-brand-text p-3 focus:ring-2 focus:ring-brand-primary"
          />
          <label className="flex items-start gap-3">
            <input
              type="checkbox"
              required
              disabled={pending}
              checked={consent}
              onChange={(e) => setConsent(e.target.checked)}
              className="mt-1"
            />
            <span>
              Ik geef toestemming om mijn e-mailadres en mijn aanvraag voor het
              gratis startplan op te slaan.
            </span>
          </label>
          <button
            disabled={pending}
            className="rounded-2xl bg-brand-primary px-5 py-3 font-semibold text-brand-bg focus:ring-2 focus:ring-brand-primary disabled:opacity-50"
          >
            {pending ? "Bezig..." : "Vraag mijn gratis startplan aan"}
          </button>
        </form>
      ) : (
        <div role="status">
          <h3 className="font-semibold">Je gezinsmenu staat klaar.</h3>
          <button
            type="button"
            onClick={download}
            className="mt-4 rounded-2xl bg-brand-primary px-5 py-3 font-semibold text-brand-bg focus:ring-2 focus:ring-brand-primary"
          >
            Download mijn gezinsmenu
          </button>
        </div>
      )}
      {error && (
        <p role="alert" className="mt-4">
          {error}
        </p>
      )}
    </div>
  );
}
