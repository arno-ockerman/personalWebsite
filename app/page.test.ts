// @vitest-environment jsdom
import { createElement } from "react";
import { createRoot } from "react-dom/client";
import { act } from "react-dom/test-utils";
import { expect, it, vi } from "vitest";
import HomePage from "./page";
vi.mock("@/components/InstagramFeed", () => ({ InstagramFeed: () => null }));
(
  globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;
it("links to the mounted starter form with labelled keyboard-reachable controls", async () => {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(createElement(HomePage));
  });
  const link = [...container.querySelectorAll("a")].find((a) =>
    a.textContent?.includes("Download het gratis gezinsmenu"),
  )!;
  expect(link.getAttribute("href")).toBe("#gratis-startplan");
  expect(link.tabIndex).toBeGreaterThanOrEqual(0);
  const section = container.querySelector(link.getAttribute("href")!)!;
  const email = section.querySelector<HTMLInputElement>('input[type="email"]')!;
  const consent = section.querySelector<HTMLInputElement>(
    'input[type="checkbox"]',
  )!;
  const submit = section.querySelector<HTMLButtonElement>("button")!;
  expect(email.labels?.[0]?.textContent).toContain("E-mailadres");
  expect(consent.labels?.[0]?.textContent).toContain("toestemming");
  for (const control of [email, consent, submit]) {
    expect(control.tabIndex).toBeGreaterThanOrEqual(0);
    control.focus();
    expect(document.activeElement).toBe(control);
  }
  expect(email.required).toBe(true);
  expect(consent.required).toBe(true);
  await act(async () => {
    root.unmount();
  });
  container.remove();
});
