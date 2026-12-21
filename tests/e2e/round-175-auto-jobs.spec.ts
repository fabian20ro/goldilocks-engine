import { expect, test, type Page } from "@playwright/test";

import {
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  sealSimulationState,
} from "../../src/simulation/engine";
import { openJobsSurface } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function readyAutoJobsSave(): string {
  const initial = createEstablishedScenarioState(175_393);
  return JSON.stringify(
    sealSimulationState({
      ...initial,
      jobs: { ...initial.jobs, completed: 3 },
      resources: { ...initial.resources, money: 20, reputation: 0.2 },
      autoJobs: {
        ...createInitialAutoJobsState(),
        unlocked: true,
        manualCompleted: 3,
        unlockEarnedAtManualCompleted: 3,
      },
    }),
  );
}

async function seed(page: Page): Promise<void> {
  await page.addInitScript(
    ({ key, value }) => {
      localStorage.clear();
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, value);
    },
    { key: SAVE_KEY, value: readyAutoJobsSave() },
  );
}

async function openAutoJobs(page: Page): Promise<ReturnType<Page["locator"]>> {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Jobs", exact: true })
    .click();
  await openJobsSurface(page, "policy");
  const panel = page.getByTestId("auto-jobs-panel");
  await expect(panel).toBeVisible();
  return panel;
}

async function assertPanelGeometry(page: Page): Promise<void> {
  const geometry = await page.evaluate(() => {
    const panel = document.querySelector<HTMLElement>(
      "[data-testid=auto-jobs-panel]",
    );
    const nav = document.querySelector<HTMLElement>(".bottom-nav");
    return {
      panelBottom: panel?.getBoundingClientRect().bottom ?? -1,
      navTop: nav?.getBoundingClientRect().top ?? innerHeight,
      horizontalOverflow: document.documentElement.scrollWidth - innerWidth,
      controls: [
        ...document.querySelectorAll<HTMLElement>(
          "[data-testid=auto-jobs-panel] button, [data-testid=auto-jobs-panel] input, [data-testid=auto-jobs-panel] select, [data-testid=auto-jobs-panel] summary",
        ),
      ]
        .map((element) => {
          const box = element.getBoundingClientRect();
          return { width: box.width, height: box.height, bottom: box.bottom };
        })
        .filter((control) => control.width > 0 && control.height > 0),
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
  test(`Auto Jobs journey stays bounded at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await seed(page);
    await page.goto("/");
    const panel = await openAutoJobs(page);

    await expect(panel.getByTestId("auto-jobs-status")).toHaveText("OFF");
    await expect(panel.getByTestId("auto-jobs-preview")).toContainText(
      /next:/i,
    );
    await assertPanelGeometry(page);
    await page.screenshot({
      path: `output/playwright/round-175/auto-jobs-${viewport.width}-off.png`,
      fullPage: true,
    });

    await panel.getByText(/Rules ·/).click();
    const rulesSummary = panel.locator(".auto-jobs-rules > summary");
    const infoSummary = panel.locator(".auto-jobs-info > summary");
    const reserve = panel.getByTestId("auto-jobs-reserve");
    await reserve.fill("2.50");
    await reserve.press("Tab");
    await expect(reserve).toHaveValue("2.5");
    await panel
      .getByTestId("auto-jobs-workload")
      .selectOption("interactive-chat");
    await panel.getByTestId("auto-jobs-workload").selectOption("");
    await expect
      .poll(() =>
        page.evaluate((key) => {
          const state = JSON.parse(localStorage.getItem(key) ?? "null") as {
            autoJobs?: {
              reserveCash?: number;
              preferredWorkloadId?: string | null;
            };
          };
          return {
            reserveCash: state.autoJobs?.reserveCash,
            preferredWorkloadId: state.autoJobs?.preferredWorkloadId,
          };
        }, SAVE_KEY),
      )
      .toEqual({ reserveCash: 2.5, preferredWorkloadId: null });
    const workloadValues = await panel
      .getByTestId("auto-jobs-workload")
      .locator("option")
      .evaluateAll((options) =>
        options
          .map((option) => (option as HTMLOptionElement).value)
          .filter(Boolean),
      );
    for (const workloadId of workloadValues) {
      await panel.getByTestId("auto-jobs-workload").selectOption(workloadId);
      const metrics = panel.locator(".auto-jobs-preview-metrics strong");
      if ((await metrics.count()) !== 2) continue;
      await expect(metrics.nth(0)).toContainText(/net/i);
      await expect(metrics.nth(1)).toContainText(/margin/i);
      const metricGeometry = await metrics.evaluateAll((elements) =>
        elements.map((element) => ({
          clientWidth: element.clientWidth,
          scrollWidth: element.scrollWidth,
        })),
      );
      expect(
        metricGeometry.every(
          ({ clientWidth, scrollWidth }) => scrollWidth <= clientWidth,
        ),
      ).toBe(true);
    }
    await panel.getByTestId("auto-jobs-workload").selectOption("");
    await assertPanelGeometry(page);
    await page.screenshot({
      path: `output/playwright/round-175/auto-jobs-${viewport.width}-rules.png`,
      fullPage: true,
    });
    await panel.getByTestId("auto-jobs-margin").fill("0");
    await rulesSummary.click();
    await infoSummary.click();
    await expect(panel.locator(".auto-jobs-info p")).toBeVisible();
    await assertPanelGeometry(page);
    await page.screenshot({
      path: `output/playwright/round-175/auto-jobs-${viewport.width}-info.png`,
      fullPage: true,
    });
    await infoSummary.click();
    await rulesSummary.click();
    await panel.getByTestId("auto-jobs-enable").click();
    await rulesSummary.click();
    await expect(panel.getByTestId("auto-jobs-status")).toHaveText("ON");
    await expect
      .poll(
        () =>
          page.evaluate((key) => {
            const state = JSON.parse(localStorage.getItem(key) ?? "null") as {
              autoJobs?: { accepted?: number };
            };
            return state.autoJobs?.accepted ?? 0;
          }, SAVE_KEY),
        { timeout: 10_000 },
      )
      .toBeGreaterThan(0);
    await expect(panel.getByTestId("auto-jobs-report")).toContainText(
      /accepted/,
    );
    await assertPanelGeometry(page);
    await page.screenshot({
      path: `output/playwright/round-175/auto-jobs-${viewport.width}-on.png`,
      fullPage: true,
    });

    await panel.getByTestId("auto-jobs-enable").click();
    await expect(panel.getByTestId("auto-jobs-status")).toHaveText("OFF");
    await expect
      .poll(() =>
        page.evaluate((key) => {
          const state = JSON.parse(localStorage.getItem(key) ?? "null") as {
            autoJobs?: { enabled?: boolean };
          };
          return state.autoJobs?.enabled ?? true;
        }, SAVE_KEY),
      )
      .toBe(false);

    await panel.getByTestId("auto-jobs-rig-controls").click();
    const comparison = page.locator(".jobs-comparison-overlay");
    await expect(comparison).toBeVisible();
    await expect(
      comparison.getByLabel("Memory reserve percentage"),
    ).toBeVisible();
    await comparison
      .getByRole("button", { name: "Close Workload comparison details" })
      .click();
    await expect(comparison).toBeHidden();
  });
}

test("Auto Jobs keeps 44px controls at enlarged text", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page);
  await page.goto("/");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "20px";
  });
  const panel = await openAutoJobs(page);
  await expect(panel.getByTestId("auto-jobs-status")).toHaveText("OFF");
  await assertPanelGeometry(page);
  await page.screenshot({
    path: "output/playwright/round-175/auto-jobs-393-large-text.png",
    fullPage: true,
  });
});
