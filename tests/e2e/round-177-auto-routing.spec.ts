import { expect, test, type Page } from "@playwright/test";

import {
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialAutoRoutingState,
  sealSimulationState,
} from "../../src/simulation/engine";
import { openJobsSurface } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function fixture() {
  const initial = createEstablishedScenarioState(177_393);
  const preset = (id: string, computeAllocation: number) => ({
    id,
    name:
      id === "fast"
        ? "Fast route"
        : id === "steady"
          ? "Steady route"
          : "Cool route",
    slots: initial.slots.map((slot) => ({ ...slot })),
    hardwareId: initial.hardwareId,
    workloadId: id === "fast" ? "batch-classification" : initial.workloadId,
    branchEnabled: initial.branchEnabled,
    computeAllocation,
    memoryReserve: id === "cool" ? 30 : initial.memoryReserve,
    activeExpansionId: initial.activeExpansionId,
  });
  return {
    save: JSON.stringify(
      sealSimulationState({
        ...initial,
        jobs: { ...initial.jobs, completed: 3 },
        resources: { ...initial.resources, money: 20, reputation: 0.2 },
        autoJobs: {
          ...createInitialAutoJobsState(),
          unlocked: true,
          manualCompleted: 3,
          unlockEarnedAtManualCompleted: 3,
          minMarginPercent: 0,
          reserveCash: 1,
          preferredWorkloadId: "batch-classification",
        },
        autoRouting: createInitialAutoRoutingState(),
      }),
    ),
    presets: [preset("steady", 80), preset("fast", 100), preset("cool", 60)],
  };
}

async function seed(page: Page): Promise<void> {
  const value = fixture();
  await page.addInitScript(({ save, presets }) => {
    localStorage.clear();
    localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    localStorage.setItem("goldilocks-reduced-motion-v1", "true");
    localStorage.setItem("goldilocks-simulation-save-v4", save);
    localStorage.setItem(
      "goldilocks-pipeline-presets-v2",
      JSON.stringify(presets),
    );
  }, value);
}

async function openRouting(page: Page) {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Jobs", exact: true })
    .click();
  await openJobsSurface(page, "policy");
  const panel = page.getByTestId("auto-jobs-panel");
  await expect(panel).toBeVisible();
  await panel.getByTestId("auto-routing-controls").locator("summary").click();
  return panel;
}

async function assertBounded(page: Page): Promise<void> {
  const geometry = await page.evaluate(() => {
    const panel = document.querySelector<HTMLElement>(
      "[data-testid=auto-jobs-panel]",
    );
    const nav = document.querySelector<HTMLElement>(".bottom-nav");
    const controls = [
      ...document.querySelectorAll<HTMLElement>(
        "[data-testid=auto-routing-controls] button, [data-testid=auto-routing-controls] .auto-routing-preset, [data-testid=auto-routing-controls] select, [data-testid=auto-routing-controls] summary",
      ),
    ]
      .map((element) => {
        const box = element.getBoundingClientRect();
        return box.width > 0 && box.height > 0
          ? { width: box.width, height: box.height, bottom: box.bottom }
          : null;
      })
      .filter(
        (
          control,
        ): control is { width: number; height: number; bottom: number } =>
          control !== null,
      );
    return {
      panelBottom: panel?.getBoundingClientRect().bottom ?? -1,
      navTop: nav?.getBoundingClientRect().top ?? innerHeight,
      horizontalOverflow: document.documentElement.scrollWidth - innerWidth,
      controls,
    };
  });
  expect(geometry.horizontalOverflow).toBeLessThanOrEqual(0);
  expect(geometry.panelBottom).toBeLessThanOrEqual(geometry.navTop + 1);
  for (const control of geometry.controls) {
    expect(control.width).toBeGreaterThanOrEqual(0);
    expect(control.height).toBeGreaterThanOrEqual(44);
    expect(control.bottom).toBeLessThanOrEqual(geometry.navTop + 1);
  }
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`Auto Routing configures, switches, and settles at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await seed(page);
    await page.goto("/");
    const panel = await openRouting(page);
    const controls = panel.getByTestId("auto-routing-controls");
    await expect(controls.locator("input[type=checkbox]")).toHaveCount(3);
    await controls.getByLabel("Approve Fast route for Auto Routing").check();
    await controls
      .getByTestId("auto-routing-strategy")
      .selectOption("profit-per-hour");
    await controls.getByTestId("auto-routing-apply").click();
    await expect
      .poll(() =>
        page.evaluate((key) => {
          const state = JSON.parse(localStorage.getItem(key) ?? "null") as {
            autoRouting?: { presets?: readonly unknown[]; strategy?: string };
          };
          return {
            presets: state.autoRouting?.presets?.length ?? 0,
            strategy: state.autoRouting?.strategy,
          };
        }, SAVE_KEY),
      )
      .toEqual({ presets: 1, strategy: "profit-per-hour" });
    await controls.getByTestId("auto-routing-enable").click();
    await panel.getByTestId("auto-jobs-enable").click();
    await expect(panel.getByTestId("auto-jobs-status")).toHaveText("ON");
    await assertBounded(page);
    await page.screenshot({
      path: `output/playwright/round-177/auto-routing-${viewport.width}-configured.png`,
      fullPage: true,
    });

    await expect
      .poll(
        () =>
          page.evaluate((key) => {
            const state = JSON.parse(localStorage.getItem(key) ?? "null") as {
              autoRouting?: { switches?: number; switchingCostsPaid?: number };
            };
            return {
              switches: state.autoRouting?.switches ?? 0,
              cost: state.autoRouting?.switchingCostsPaid ?? 0,
            };
          }, SAVE_KEY),
        { timeout: 10_000 },
      )
      .toEqual({ switches: 1, cost: 0.25 });
    await expect
      .poll(
        () =>
          page.evaluate((key) => {
            const state = JSON.parse(localStorage.getItem(key) ?? "null") as {
              autoJobs?: { accepted?: number };
              autoRouting?: { setupRemainingSeconds?: number };
            };
            return {
              setup: state.autoRouting?.setupRemainingSeconds ?? 0,
              accepted: state.autoJobs?.accepted ?? 0,
            };
          }, SAVE_KEY),
        { timeout: 15_000 },
      )
      .toEqual({ setup: 0, accepted: expect.any(Number) });
    await expect(panel.getByTestId("auto-jobs-report")).toContainText(
      /accepted/,
    );
    await assertBounded(page);
    await page.screenshot({
      path: `output/playwright/round-177/auto-routing-${viewport.width}-settled.png`,
      fullPage: true,
    });
  });
}

test("Auto Routing remains readable at large text with reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page);
  await page.goto("/");
  await page.evaluate(() => {
    document.documentElement.dataset.textScale = "large";
    document.documentElement.style.fontSize = "20px";
  });
  const panel = await openRouting(page);
  await expect(panel.getByTestId("auto-routing-preview")).toBeVisible();
  await assertBounded(page);
  await page.screenshot({
    path: "output/playwright/round-177/auto-routing-393-large-text.png",
    fullPage: true,
  });
});
