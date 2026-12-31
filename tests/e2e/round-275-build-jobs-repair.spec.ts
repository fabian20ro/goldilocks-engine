import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const SEED_MARKER = "round-275-build-jobs-seeded";

function recordedState(seedValue: number): SimulationState {
  const state = createInitialState(seedValue);
  const base = state.meta.performance!;
  const recent = [
    {
      settlementEventId: "evt-round-275-1",
      tick: 1_000,
      workloadId: "interactive-chat",
      economicNet: 0.75,
      success: true,
      runId: 0,
    },
    {
      settlementEventId: "evt-round-275-2",
      tick: 3_601_000,
      workloadId: "interactive-chat",
      economicNet: 1.25,
      success: true,
      runId: 0,
    },
    {
      settlementEventId: "evt-round-275-3",
      tick: 7_201_000,
      workloadId: "interactive-chat",
      economicNet: -0.5,
      success: false,
      runId: 0,
    },
  ] as const;
  return {
    ...state,
    meta: {
      ...state.meta,
      performance: {
        ...base,
        totalSettlements: 3,
        runSettlements: 3,
        runSuccesses: 2,
        recent,
        best: {
          net: {
            metric: "net",
            value: 1.25,
            tick: 3_601_000,
            workloadId: "interactive-chat",
            settlementEventId: "evt-round-275-2",
            runId: 0,
            sampleSize: 1,
          },
          netPerHour: {
            metric: "net-per-hour",
            value: 1.25,
            tick: 3_601_000,
            workloadId: "interactive-chat",
            settlementEventId: "evt-round-275-2",
            runId: 0,
            sampleSize: 2,
          },
          deliveriesPerMinute: {
            metric: "deliveries-per-minute",
            value: 0.016,
            tick: 3_601_000,
            workloadId: "interactive-chat",
            settlementEventId: "evt-round-275-2",
            runId: 0,
            sampleSize: 2,
          },
          successRate: {
            metric: "success-rate",
            value: 66.667,
            tick: 7_201_000,
            workloadId: "interactive-chat",
            settlementEventId: "evt-round-275-3",
            runId: 0,
            sampleSize: 3,
          },
        },
        lastRecord: null,
        lastSettlementEventId: "evt-round-275-3",
        lastSettlementTick: 7_201_000,
      },
    },
  };
}

async function seed(page: Page, state: SimulationState) {
  await page.addInitScript(
    ({ key, marker, serialized }) => {
      // The first navigation gets the fixture. Reload/resume must keep the
      // state that the test deliberately wrote after that navigation.
      if (sessionStorage.getItem(marker) === "1") return;
      localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      sessionStorage.setItem(marker, "1");
    },
    {
      key: SAVE_KEY,
      marker: SEED_MARKER,
      serialized: JSON.stringify(sealSaveRecord({ ...state })),
    },
  );
}

async function assertViewport(page: Page, width: number, height: number) {
  await expect
    .poll(() => page.evaluate(() => [window.innerWidth, window.innerHeight]))
    .toEqual([width, height]);
}

async function waitForArtwork(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".app-shell")).toBeVisible();
  await page.waitForTimeout(80);
}

async function openTab(page: Page, label: string) {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: label, exact: true })
    .click();
}

async function overwriteState(page: Page, state: SimulationState) {
  await page.evaluate(
    ({ key, serialized }) => localStorage.setItem(key, serialized),
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(sealSaveRecord({ ...state })),
    },
  );
  await page.reload({ waitUntil: "domcontentloaded" });
}

test.beforeAll(async () => {
  await mkdir("output/playwright/round-275-build-jobs", { recursive: true });
});

test.describe.configure({ timeout: 60_000 });

test("real Build release and placement actions stay above the rail", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, createInitialState(275_101));
  await page.goto("/");

  const prepare = page.getByTestId("slot-prepare");
  await prepare.getByRole("button", { name: /^Basic Cleaner\./ }).click();
  const details = page.getByRole("region", {
    name: "Basic Cleaner details",
  });
  const remove = details.getByRole("button", {
    name: "Remove Basic Cleaner from Prepare and bypass position",
    exact: true,
  });
  const hit = await remove.evaluate((button) => {
    const box = button.getBoundingClientRect();
    const target = document.elementFromPoint(
      box.left + box.width / 2,
      box.top + box.height / 2,
    );
    return {
      target: target === button || button.contains(target),
      width: box.width,
      height: box.height,
      bottom: box.bottom,
      navTop: document
        .querySelector<HTMLElement>(".bottom-nav")
        ?.getBoundingClientRect().top,
    };
  });
  expect(hit.target).toBe(true);
  expect(hit.width).toBeGreaterThanOrEqual(44);
  expect(hit.height).toBeGreaterThanOrEqual(44);
  expect(hit.bottom).toBeLessThanOrEqual((hit.navTop ?? Infinity) + 0.5);
  await remove.click();
  await expect(prepare).toContainText("Empty / bypassed");

  await page.locator(".pipeline-drawer-trigger").click();
  const drawer = page.getByRole("dialog", { name: "Build module drawer" });
  if (
    (await drawer.locator('[data-module-id="basic-cleaner"]').count()) === 0
  ) {
    await drawer
      .getByRole("button", { name: "Show every module (17)" })
      .click();
  }
  await drawer.locator('[data-module-id="basic-cleaner"]').click();
  await page
    .getByRole("region", { name: "Basic Cleaner details" })
    .getByRole("button", { name: "Place Basic Cleaner in Build" })
    .click();
  await prepare.getByRole("button", { name: "Snap here" }).click();
  await expect(prepare).toContainText("Basic Cleaner");
});

test("restored performance records keep the Jobs dashboard after reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, recordedState(275_102));
  await page.goto("/");
  await openTab(page, "Jobs");

  await expect(page.getByTestId("economy-metric-records")).toContainText(
    "$1.25",
  );
  await expect(page.getByTestId("economy-metric-deliveries")).toContainText(
    "Delivery",
  );
  await expect(page.getByTestId("economy-metric-success")).toContainText(
    "Success",
  );
  await page.reload({ waitUntil: "domcontentloaded" });
  await openTab(page, "Jobs");
  await expect(page.getByTestId("performance-best-net")).toContainText("$1.25");
  await expect(page.getByTestId("economy-metric-records")).toContainText(
    "3 seen",
  );
});

test("captures fresh, progressed, active, large-text, and desktop Build/Jobs atlas", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, createInitialState(275_103));
  await page.goto("/");
  await assertViewport(page, 320, 693);
  await waitForArtwork(page);
  await page.screenshot({
    path: "output/playwright/round-275-build-jobs/fresh-build-320.png",
    animations: "disabled",
  });
  await openTab(page, "Jobs");
  await page.screenshot({
    path: "output/playwright/round-275-build-jobs/fresh-jobs-320.png",
    animations: "disabled",
  });
  await page
    .getByRole("button", {
      name: "Queue one safe Interactive Chat job",
      exact: true,
    })
    .click();
  await waitForArtwork(page);
  await page.screenshot({
    path: "output/playwright/round-275-build-jobs/active-jobs-320.png",
    animations: "disabled",
  });

  await overwriteState(page, createEstablishedScenarioState(275_104));
  await page.setViewportSize({ width: 393, height: 742 });
  await assertViewport(page, 393, 742);
  await waitForArtwork(page);
  await openTab(page, "Build");
  await page.screenshot({
    path: "output/playwright/round-275-build-jobs/progressed-build-393.png",
    animations: "disabled",
  });
  await openTab(page, "Jobs");
  await page.screenshot({
    path: "output/playwright/round-275-build-jobs/progressed-jobs-393.png",
    animations: "disabled",
  });

  await page.setViewportSize({ width: 320, height: 693 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  await assertViewport(page, 320, 693);
  await waitForArtwork(page);
  await openTab(page, "Build");
  await page.screenshot({
    path: "output/playwright/round-275-build-jobs/large-build-320.png",
    animations: "disabled",
  });
  await openTab(page, "Jobs");
  await page.screenshot({
    path: "output/playwright/round-275-build-jobs/large-jobs-320.png",
    animations: "disabled",
  });

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "16px";
    document.documentElement.dataset.textScale = "normal";
  });
  await assertViewport(page, 1280, 800);
  await waitForArtwork(page);
  await openTab(page, "Build");
  await page.screenshot({
    path: "output/playwright/round-275-build-jobs/desktop-build-1280.png",
    animations: "disabled",
  });
  await openTab(page, "Jobs");
  await page.screenshot({
    path: "output/playwright/round-275-build-jobs/desktop-jobs-1280.png",
    animations: "disabled",
  });
});
