// @vitest-environment jsdom
import { createElement } from "react";
import { act } from "react-dom/test-utils";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import { PARENTS_SOURCE } from "@/lib/lead-sources";
import { StarterPlanRequest } from "./StarterPlanRequest";
const client = vi.hoisted(() => ({
  requestMealPlan: vi.fn(),
  downloadMealPlan: vi.fn(),
}));
vi.mock("@/lib/mealplanner/client", () => client);
(
  globalThis as typeof globalThis & { IS_REACT_ACT_ENVIRONMENT: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;
afterEach(() => {
  document.body.innerHTML = "";
  vi.resetAllMocks();
});
it("starts without consent, retains email on failure and offers download after save", async () => {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(createElement(StarterPlanRequest));
  });
  const email = container.querySelector<HTMLInputElement>("#starter-email")!;
  const consent = container.querySelector<HTMLInputElement>(
    "input[type=checkbox]",
  )!;
  const form = container.querySelector("form")!;
  expect(consent.checked).toBe(false);
  expect(container.textContent).not.toContain("Download mijn gezinsmenu");
  const setValue = Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )!.set!;
  await act(async () => {
    setValue.call(email, "parent@example.be");
    email.dispatchEvent(new Event("input", { bubbles: true }));
    consent.click();
  });
  client.requestMealPlan.mockRejectedValueOnce(new Error("Opslaan mislukt."));
  await act(async () => {
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );
  });
  expect(client.requestMealPlan).toHaveBeenCalledWith({
    email: "parent@example.be",
    consent: true,
    source: PARENTS_SOURCE,
  });
  expect(email.value).toBe("parent@example.be");
  expect(container.querySelector("[role=alert]")?.textContent).toContain(
    "Opslaan mislukt",
  );
  client.requestMealPlan.mockResolvedValueOnce({ id: "server" });
  await act(async () => {
    form.dispatchEvent(
      new Event("submit", { bubbles: true, cancelable: true }),
    );
  });
  expect(container.querySelector("[role=status]")?.textContent).toContain(
    "Download mijn gezinsmenu",
  );
  client.downloadMealPlan.mockRejectedValueOnce(new Error("download"));
  await act(async () => {
    container.querySelector("button")!.click();
  });
  expect(client.downloadMealPlan).toHaveBeenCalledWith({ id: "server" });
  expect(container.querySelector("[role=alert]")?.textContent).toContain(
    "Downloaden mislukt",
  );
  expect(container.querySelector("[role=status]")?.textContent).toContain(
    "Download mijn gezinsmenu",
  );
  expect(client.requestMealPlan).toHaveBeenCalledTimes(2);
  await act(async () => {
    root.unmount();
  });
});
