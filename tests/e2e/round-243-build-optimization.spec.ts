import { expect, test, type Locator, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSaveRecord,
  tick,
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
  const recordBuild = {
    ...baseBuild,
    hardwareId: "used-gpu",
    slots: baseBuild.slots.map((slot) =>
      slot.slotId === "prepare"
        ? { ...slot, moduleId: "context-packer" }
        : slot,
    ),
    quantization: baseBuild.quantization === "q4" ? "q8" : "q4",
    computeAllocation: 55,
    memoryReserve: 20,
  };
  return sealSaveRecord({
    ...state,
    ownedHardwareIds: [...state.ownedHardwareIds, "used-gpu"],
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

function capturedBuildState(seedValue: number, queueAfterCapture = false) {
  let state = createEstablishedScenarioState(seedValue);
  state = applyCommand(state, {
    type: "SET_COMPUTE_ALLOCATION",
    percent: 55,
  });
  state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
  state = tick(state, 60);
  state = applyCommand(state, {
    type: "SET_COMPUTE_ALLOCATION",
    percent: 80,
  });
  if (queueAfterCapture)
    state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
  return sealSaveRecord({ ...state });
}

async function openInspect(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Inspect", exact: true }).click();
  await page
    .getByRole("tab", { name: "Inspect section 5", exact: true })
    .click();
}

async function expectResultRowsReachable(
  panel: Locator,
  labels: readonly string[],
) {
  const report = await panel.evaluate((element, expected) => {
    const result = element.querySelector<HTMLElement>(
      '[data-testid="build-benchmark-result"]',
    );
    if (!result)
      return { actual: [], expected, clipped: ["result missing"], hits: [] };
    const rows = [...result.querySelectorAll<HTMLTableRowElement>("tbody tr")];
    const actual = rows.map(
      (row) => row.querySelector("th")?.textContent?.trim() ?? "",
    );
    const clippingAncestors: HTMLElement[] = [];
    let ancestor: HTMLElement | null = result;
    while (ancestor) {
      const style = getComputedStyle(ancestor);
      if (
        ["hidden", "clip", "auto", "scroll"].includes(style.overflowY) ||
        ["hidden", "clip"].includes(style.overflow)
      )
        clippingAncestors.push(ancestor);
      ancestor = ancestor.parentElement;
    }
    const clipped: string[] = [];
    const hits = rows.map((row) => {
      const rowRect = row.getBoundingClientRect();
      for (const clip of clippingAncestors) {
        const clipRect = clip.getBoundingClientRect();
        if (
          rowRect.top < clipRect.top - 1 ||
          rowRect.bottom > clipRect.bottom + 1
        )
          clipped.push(row.querySelector("th")?.textContent?.trim() ?? "");
      }
      const x = Math.max(
        rowRect.left + 1,
        Math.min(rowRect.right - 1, rowRect.left + rowRect.width / 2),
      );
      const y = Math.max(
        rowRect.top + 1,
        Math.min(rowRect.bottom - 1, rowRect.top + rowRect.height / 2),
      );
      const hit = document.elementFromPoint(x, y);
      return hit === row || Boolean(hit && row.contains(hit));
    });
    return { actual, expected, clipped, hits };
  }, labels);
  expect(report.expected).toEqual(labels);
  expect(report.actual).toEqual(labels);
  expect(report.clipped).toEqual([]);
  expect(report.hits.every(Boolean)).toBe(true);
}

test("compares a personal record with the current build and runs a pure benchmark", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, buildState(243_101));
  await openInspect(page);
  await expect(
    page.locator('.surface-pager-tabs button[aria-selected="true"]'),
  ).toHaveAttribute("data-surface-label", "Build Lab");
  const panel = page.getByTestId("build-optimization-panel");
  await expect(panel).toBeVisible();
  await panel.getByText("Compare builds and run a benchmark").click();
  await expect(panel.locator("select")).toHaveCount(4);
  await panel.getByTestId("run-build-benchmark").click();
  const result = panel.getByTestId("build-benchmark-result");
  await expect(result).toContainText("Estimated only");
  await expect(result).toContainText("live state unchanged");
  await expect(result).toContainText("Net / hour");
  await expect(result).toContainText("Power");
  await expect(result.locator("tbody tr")).toHaveCount(4);
  await expectResultRowsReachable(panel, [
    "Net / hour",
    "Jobs / min",
    "Success",
    "Power",
  ]);
  await page.screenshot({
    path: "output/playwright/round-243-build-compare-393.png",
  });
  await expect(
    result
      .locator("tbody tr")
      .filter({ hasText: "Power" })
      .locator("td")
      .nth(0),
  ).toHaveClass(/is-better/);
  await expect(
    result
      .locator("tbody tr")
      .filter({ hasText: "Power" })
      .locator("td")
      .nth(1),
  ).toHaveClass(/is-worse/);
  await panel.getByTestId("build-result-mode-details").click();
  const details = panel.getByTestId("build-benchmark-details");
  await expect(details).toContainText("Settings");
  await expect(details).toContainText("Rig");
  await expect(details).toContainText("Pipeline");
  await expect(details).toContainText("Model");
  await expect(result.locator("table tbody tr")).toHaveCount(3);
  await expect(
    result
      .locator("tbody tr")
      .filter({ hasText: "Thermal pressure" })
      .locator("td")
      .nth(0),
  ).toHaveClass(/is-worse|is-better/);
  await expect(
    result
      .locator("tbody tr")
      .filter({ hasText: "Thermal pressure" })
      .locator("td")
      .nth(1),
  ).toHaveClass(/is-worse|is-better/);
  await expectResultRowsReachable(panel, [
    "Memory pressure",
    "Thermal pressure",
    "Net / window",
  ]);
  const beforeRestore = await result.locator("tbody").innerText();
  await page.screenshot({
    path: "output/playwright/round-243-build-compare-393-details.png",
  });
  await panel.getByTestId("restore-build").click();
  await page.waitForTimeout(150);
  expect(await result.locator("tbody").innerText()).toBe(beforeRestore);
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
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  await expect(
    await panel.evaluate((element) => element.getBoundingClientRect().right),
  ).toBeLessThanOrEqual(320);
  await expect(panel.getByTestId("run-build-benchmark")).toBeVisible();
  await panel.getByTestId("run-build-benchmark").click();
  const result = panel.getByTestId("build-benchmark-result");
  await expect(result).toBeVisible();
  for (const label of ["Net / hour", "Jobs / min", "Success", "Power"])
    await expect(panel.getByText(label, { exact: true })).toBeVisible();
  await expect(result.locator("tbody tr")).toHaveCount(4);
  await expectResultRowsReachable(panel, [
    "Net / hour",
    "Jobs / min",
    "Success",
    "Power",
  ]);
  await page.waitForTimeout(100);
  await expect(
    await panel.evaluate((element) => element.getBoundingClientRect().bottom),
  ).toBeLessThanOrEqual(693);
  await page.screenshot({
    path: "output/playwright/round-243-build-compare-320-large.png",
  });
  await panel.getByTestId("build-result-mode-details").click();
  await expectResultRowsReachable(panel, [
    "Memory pressure",
    "Thermal pressure",
    "Net / window",
  ]);
  await panel.getByTestId("restore-build").click();
  await expect(panel).toContainText("Restore B");
});

test("captures a real record, reloads, and restores the captured build", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, capturedBuildState(243_103));
  await openInspect(page);
  const panel = page.getByTestId("build-optimization-panel");
  await panel.getByText("Compare builds and run a benchmark").click();
  await expect(panel.locator("select").nth(1)).toContainText("Best net");
  await page.reload();
  await openInspect(page);
  const reloadedPanel = page.getByTestId("build-optimization-panel");
  await reloadedPanel.getByText("Compare builds and run a benchmark").click();
  await reloadedPanel.getByTestId("restore-build").click();
  await page.waitForTimeout(250);
  await expect
    .poll(() =>
      page.evaluate((key) => {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw).computeAllocation : null;
      }, SAVE_KEY),
    )
    .toBe(55);
  await expect(page.locator(".resource-strip")).toContainText("3.9/7");
});

test("explains queued restore failure and exposes a capacity-failure benchmark", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, capturedBuildState(243_104, true));
  await openInspect(page);
  const panel = page.getByTestId("build-optimization-panel");
  await panel.getByText("Compare builds and run a benchmark").click();
  const restore = panel.getByTestId("restore-build");
  await expect(restore).toBeDisabled();
  await expect(restore).toHaveAttribute(
    "aria-label",
    /Finish or clear queued work/i,
  );
  await expect(panel).toContainText("Finish or clear queued work");
  await panel.getByLabel("Workload").selectOption("long-document");
  await panel.getByTestId("run-build-benchmark").click();
  await panel.getByTestId("build-result-mode-details").click();
  await expect(panel.getByTestId("build-benchmark-details")).toContainText(
    /capacity fail|guaranteed capacity/i,
  );
});
