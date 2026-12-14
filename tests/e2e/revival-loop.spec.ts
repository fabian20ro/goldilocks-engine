import { expect, test, type Page } from "@playwright/test";
import {
  chooseSimulationSpeed,
  dismissQuickStart,
  openJobsSurface,
  placeLibraryModule,
} from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const FOCUS_KEY = "goldilocks-investment-focus-v1";

interface SavedSnapshot {
  firstSession: { step: string };
  jobs: {
    queued: number;
    completed: number;
    failed: number;
    paused: boolean;
  };
  lastSettlement: { completed: number; failed: number } | null;
  resources: { money: number };
}

async function savedState(page: Page): Promise<SavedSnapshot | null> {
  return page.evaluate((key) => {
    const raw = localStorage.getItem(key);
    return raw === null ? null : (JSON.parse(raw) as SavedSnapshot);
  }, SAVE_KEY);
}

async function waitForSave(page: Page) {
  await expect.poll(() => savedState(page), { timeout: 10_000 }).not.toBeNull();
}

async function openTab(page: Page, name: string) {
  await dismissQuickStart(page);
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name, exact: true })
    .click();
}

async function ensurePaused(page: Page) {
  if (!(await savedState(page))?.jobs.paused)
    await page.getByRole("button", { name: "Pause" }).click();
}

async function ensureResumed(page: Page) {
  if ((await savedState(page))?.jobs.paused)
    await page.getByRole("button", { name: "Resume" }).click();
}

test("fresh run reaches a paid module, plan payoff, failure, recovery, and reload", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 393, height: 742 },
  });
  await context.addInitScript(() => {
    // Keep the first run unseeded while avoiding the unrelated quick-start
    // disclosure obscuring the onboarding rail.
    localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
  });
  const page = await context.newPage();

  try {
    await page.goto("/");
    await waitForSave(page);
    expect(
      await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY),
    ).toEqual(expect.any(String));
    await expect(page.getByTestId("first-session-guide")).toHaveAttribute(
      "data-onboarding-action",
      "queue-starter",
    );

    await openTab(page, "Jobs");
    await ensurePaused(page);
    await page
      .getByRole("button", { name: "Queue one safe Interactive Chat job" })
      .click();
    await ensureResumed(page);
    await chooseSimulationSpeed(page, "64×");
    await expect(page.getByTestId("first-session-guide")).toHaveAttribute(
      "data-onboarding-action",
      "earn-remainder",
      { timeout: 10_000 },
    );

    // Earn the first module cost through ordinary Queue 1 actions. No save
    // payload is modified or injected in this journey.
    for (let index = 0; index < 5; index += 1) {
      if (((await savedState(page))?.resources.money ?? 0) >= 4) break;
      await page.getByRole("button", { name: "Queue 1", exact: true }).click();
    }
    await expect
      .poll(async () => (await savedState(page))?.resources.money ?? 0, {
        timeout: 20_000,
      })
      .toBeGreaterThanOrEqual(4);
    await expect
      .poll(async () => (await savedState(page))?.jobs.queued ?? 0, {
        timeout: 20_000,
      })
      .toBe(0);
    await expect(page.getByTestId("first-session-guide")).toHaveAttribute(
      "data-onboarding-action",
      "buy-module",
    );

    await openTab(page, "Upgrades");
    await page
      .getByRole("button", { name: "Buy Precision Cleaner for $4.00" })
      .click();
    await expect(page.getByTestId("first-session-guide")).toHaveAttribute(
      "data-onboarding-action",
      "start-placement",
    );
    await page
      .getByRole("button", { name: "Place Precision Cleaner in Build" })
      .click();
    await openTab(page, "Build");
    await page
      .getByTestId("slot-prepare")
      .getByRole("button", { name: "Snap here" })
      .click();
    await expect(page.getByTestId("first-session-guide")).toHaveCount(0);
    await expect(page.getByTestId("slot-prepare")).toContainText(
      "Precision Cleaner",
    );

    await openTab(page, "Upgrades");
    const computeGoal = page.getByTestId("investment-focus-raise-capacity");
    await computeGoal.getByRole("button", { name: "Focus this goal" }).click();
    await expect(computeGoal).toContainText("Focused goal");
    await openTab(page, "Build");
    await expect(
      page.getByLabel("Current objective and bottleneck"),
    ).toContainText("Raise the compute ceiling");

    // Dispatch a real three-task plan, then let its queue and settlements run.
    await openTab(page, "Jobs");
    await openJobsSurface(page, "primary");
    await ensurePaused(page);
    await openJobsSurface(page, "dispatch");
    const beforePlan = await savedState(page);
    if (!beforePlan)
      throw new Error("Expected saved state before dispatch plan");
    const plan = page.getByTestId("dispatch-plan-market-rotation");
    await expect(plan).toBeVisible();
    await plan
      .getByRole("button", { name: "Dispatch market rotation" })
      .click();
    await openJobsSurface(page, "primary");
    await expect
      .poll(async () => (await savedState(page))?.jobs.queued ?? 0)
      .toBeGreaterThanOrEqual(3);
    await ensureResumed(page);
    await chooseSimulationSpeed(page, "64×");
    await expect
      .poll(async () => (await savedState(page))?.jobs.queued ?? 0, {
        timeout: 20_000,
      })
      .toBe(0);
    await expect
      .poll(async () => {
        const state = await savedState(page);
        return state ? state.jobs.completed + state.jobs.failed : 0;
      })
      .toBeGreaterThanOrEqual(
        beforePlan.jobs.completed + beforePlan.jobs.failed + 3,
      );

    // Make a deliberate, explainable failure on the starter rig: the full
    // precision runtime exceeds the starter memory budget for Long Document.
    await openTab(page, "Build");
    await placeLibraryModule(
      page,
      "full-model",
      "Full Precision Model",
      "runtime",
    );
    await openTab(page, "Jobs");
    await openJobsSurface(page, "primary");
    await ensurePaused(page);
    await openJobsSurface(page, "workloads");
    await page.getByRole("button", { name: /^Long Document\./ }).click();
    await openJobsSurface(page, "primary");
    const beforeFailure = await savedState(page);
    if (!beforeFailure) throw new Error("Expected saved state before failure");
    await chooseSimulationSpeed(page, "16×");
    await page.getByRole("button", { name: "Queue 1", exact: true }).click();
    await openJobsSurface(page, "primary");
    await ensureResumed(page);
    await expect
      .poll(async () => (await savedState(page))?.jobs.failed ?? 0, {
        timeout: 20_000,
      })
      .toBeGreaterThan(beforeFailure.jobs.failed);
    await expect(page.locator(".settlement-recovery")).toContainText(
      "Failure record",
    );

    // Reconfigure to the lighter owned runtime, then recover with safe work.
    await openJobsSurface(page, "primary");
    await ensurePaused(page);
    await openTab(page, "Build");
    await placeLibraryModule(
      page,
      "quantized-model",
      "Quantized Model",
      "runtime",
    );
    await openTab(page, "Jobs");
    await openJobsSurface(page, "workloads");
    await page.getByRole("button", { name: /^Interactive Chat\./ }).click();
    await openJobsSurface(page, "primary");
    const beforeRecovery = await savedState(page);
    if (!beforeRecovery)
      throw new Error("Expected saved state before recovery");
    await chooseSimulationSpeed(page, "64×");
    await page.getByRole("button", { name: "Queue 1", exact: true }).click();
    await openJobsSurface(page, "primary");
    await ensureResumed(page);
    await expect
      .poll(async () => (await savedState(page))?.jobs.queued ?? 0, {
        timeout: 20_000,
      })
      .toBe(0);
    await expect
      .poll(async () => (await savedState(page))?.lastSettlement, {
        timeout: 20_000,
      })
      .toMatchObject({ completed: 1, failed: 0 });
    await expect
      .poll(async () => (await savedState(page))?.jobs.completed ?? 0)
      .toBeGreaterThan(beforeRecovery.jobs.completed);

    await page.reload();
    await waitForSave(page);
    await expect
      .poll(() => page.evaluate((key) => localStorage.getItem(key), FOCUS_KEY))
      .toBe("raise-capacity");
    await expect
      .poll(async () => (await savedState(page))?.firstSession.step)
      .toBe("complete");
    await openTab(page, "Build");
    await expect(
      page.getByLabel("Current objective and bottleneck"),
    ).toContainText("Raise the compute ceiling");
    await openTab(page, "Jobs");
    await expect
      .poll(async () => (await savedState(page))?.lastSettlement, {
        timeout: 10_000,
      })
      .toMatchObject({ completed: 1, failed: 0 });
  } finally {
    await context.close();
  }
});
