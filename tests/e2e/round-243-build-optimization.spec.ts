import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import { currentBuildSnapshot } from "../../src/simulation/buildComparison";

const SAVE_KEY = "goldilocks-simulation-save-v4";

async function seed(page: Page, state: unknown) {
  await page.addInitScript(
    ({ key, value }) => {
      localStorage.setItem(key, value);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    { key: SAVE_KEY, value: JSON.stringify(state) },
  );
}

function buildState(seedValue: number) {
  const state = createEstablishedScenarioState(seedValue);
  const baseBuild = currentBuildSnapshot(state);
  const recordBuild = { ...baseBuild, computeAllocation: 55 };
  return sealSaveRecord({
    ...state,
    meta: {
      ...state.meta,
      performance: {
        ...state.meta.performance!,
        totalSettlements: 1,
        runSettlements: 1,
        runSuccesses: 1,
        recent: [
          {
            settlementEventId: "evt-build-record",
            tick: 1_000,
            workloadId: state.workloadId,
            economicNet: 2,
            success: true,
            runId: 0,
          },
        ],
        best: {
          ...state.meta.performance!.best,
          net: {
            metric: "net" as const,
            value: 2,
            tick: 1_000,
            workloadId: state.workloadId,
            settlementEventId: "evt-build-record",
            runId: 0,
            sampleSize: 1,
            build: recordBuild,
          },
        },
        lastRecord: null,
        lastSettlementEventId: "evt-build-record",
        lastSettlementTick: 1_000,
      },
    },
  });
}

async function openInspect(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Inspect", exact: true }).click();
  await page
    .getByRole("tab", { name: "Inspect section 4", exact: true })
    .click();
}

test("compares a personal record with the current build and runs a pure benchmark", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, buildState(243_101));
  await openInspect(page);
  const panel = page.getByTestId("build-optimization-panel");
  await expect(panel).toBeVisible();
  await panel.getByText("Compare builds and run a benchmark").click();
  await expect(panel.locator("select")).toHaveCount(4);
  await panel.getByTestId("run-build-benchmark").click();
  const result = panel.getByTestId("build-benchmark-result");
  await expect(result).toContainText("Estimated only");
  await expect(result).toContainText("live state unchanged");
  await expect(result).toContainText("Net / hour");
  await page.screenshot({
    path: "output/playwright/round-243-build-compare-393.png",
  });
});

test("restores an eligible record build explicitly and keeps the fixed deck usable at large text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, buildState(243_102));
  await openInspect(page);
  const panel = page.getByTestId("build-optimization-panel");
  await panel.getByText("Compare builds and run a benchmark").click();
  await expect(panel.getByTestId("restore-build")).toBeEnabled();
  await panel.getByTestId("restore-build").click();
  await expect(panel).toContainText("Restore B");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  await expect(
    await panel.evaluate((element) => element.getBoundingClientRect().right),
  ).toBeLessThanOrEqual(320);
  await expect(panel.getByTestId("run-build-benchmark")).toBeVisible();
  await panel.getByTestId("run-build-benchmark").click();
  await expect(panel.getByTestId("build-benchmark-result")).toBeVisible();
  await page.waitForTimeout(100);
  await expect(
    await panel.evaluate((element) => element.getBoundingClientRect().bottom),
  ).toBeLessThanOrEqual(693);
  await page.screenshot({
    path: "output/playwright/round-243-build-compare-320-large.png",
  });
});
