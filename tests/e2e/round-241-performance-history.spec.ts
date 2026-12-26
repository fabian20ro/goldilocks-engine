import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";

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

function recordedState(seedValue: number) {
  const state = createInitialState(seedValue);
  const base = state.meta.performance!;
  const recent = [
    {
      settlementEventId: "evt-performance-1",
      tick: 1_000,
      workloadId: "interactive-chat",
      economicNet: 0.75,
      success: true,
      runId: 0,
    },
    {
      settlementEventId: "evt-performance-2",
      tick: 3_601_000,
      workloadId: "interactive-chat",
      economicNet: 1.25,
      success: true,
      runId: 0,
    },
    {
      settlementEventId: "evt-performance-3",
      tick: 7_201_000,
      workloadId: "interactive-chat",
      economicNet: -0.5,
      success: false,
      runId: 0,
    },
  ] as const;
  return sealSaveRecord({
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
            settlementEventId: "evt-performance-2",
            runId: 0,
            sampleSize: 1,
          },
          netPerHour: {
            metric: "net-per-hour",
            value: 1.25,
            tick: 3_601_000,
            workloadId: "interactive-chat",
            settlementEventId: "evt-performance-2",
            runId: 0,
            sampleSize: 2,
          },
          deliveriesPerMinute: {
            metric: "deliveries-per-minute",
            value: 0.016,
            tick: 3_601_000,
            workloadId: "interactive-chat",
            settlementEventId: "evt-performance-2",
            runId: 0,
            sampleSize: 2,
          },
          successRate: {
            metric: "success-rate",
            value: 66.667,
            tick: 7_201_000,
            workloadId: "interactive-chat",
            settlementEventId: "evt-performance-3",
            runId: 0,
            sampleSize: 3,
          },
        },
        lastRecord: null,
        lastSettlementEventId: "evt-performance-3",
        lastSettlementTick: 7_201_000,
      },
    },
  });
}

async function openJobs(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Jobs", exact: true }).click();
}

test("shows personal records and recent outcome history in Jobs Info", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, recordedState(241_001));
  await openJobs(page);

  await expect(page.getByTestId("economy-metric-records")).toContainText(
    "$1.25",
  );
  await page.locator(".economy-info > summary").click();
  const history = page.getByTestId("performance-history");
  await expect(history).toContainText("Personal records");
  await expect(history).toContainText("Best net");
  await expect(history).toContainText("Current −$0.50");
  await expect(history.locator(".performance-dot")).toHaveCount(3);
  await expect(history).toContainText("Run 1");
});

test("keeps record glance and Info reachable at 320px with large text after reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, recordedState(241_002));
  await openJobs(page);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  const card = page.getByTestId("jobs-metric-strip");
  await expect(card).toBeVisible();
  await expect(page.getByTestId("economy-metric-records")).toBeVisible();
  await expect(page.locator(".economy-info > summary")).toBeVisible();
  await page.screenshot({
    path: "output/playwright/round-241-performance-320-large.png",
  });
  await expect(
    await card.evaluate((element) => element.getBoundingClientRect().bottom),
  ).toBeLessThanOrEqual(693);
  await page.locator(".economy-info > summary").click();
  await expect(page.getByTestId("performance-history")).toBeVisible();
  await page.reload();
  await openJobs(page);
  await expect(page.getByTestId("performance-best-net")).toContainText("$1.25");
});
