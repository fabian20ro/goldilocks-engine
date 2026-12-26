import { expect, test, type Page } from "@playwright/test";
import {
  createInitialPerformanceHistory,
  recordSettlementPerformance,
} from "../../src/simulation/performanceHistory";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import type { LedgerEvent } from "../../src/simulation/types";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function settlement(id: string, tick: number, success = true): LedgerEvent {
  return {
    id,
    tick,
    kind: success ? "success" : "failure",
    message: id,
    settlementTaskId: `task-${id}`,
    settlementWorkloadId: "interactive-chat",
    settlementGrossPayout: success ? 1.25 : 0,
    settlementOperatingCost: 0.25,
    settlementOperatingCostPaid: 0.25,
    settlementNetChange: success ? 1 : -0.25,
  };
}

async function seed(page: Page, state: unknown) {
  await page.addInitScript(
    ({ key, value }) => {
      localStorage.setItem(key, value);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    { key: SAVE_KEY, value: JSON.stringify(state) },
  );
}

async function openJobs(page: Page) {
  await page
    .locator('nav[aria-label="Primary"] button[aria-label="Jobs"]')
    .click();
}

test("malformed optional performance memory recovers without losing the run", async ({
  page,
}) => {
  const state = createInitialState(241_901);
  await seed(
    page,
    sealSaveRecord({
      ...state,
      resources: { ...state.resources, money: 42 },
      meta: {
        ...state.meta,
        performance: {
          ...state.meta.performance!,
          recent: [{ settlementEventId: "malformed" }],
        },
      },
    }),
  );
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.setViewportSize({ width: 393, height: 742 });
  await page.goto("/");
  await openJobs(page);
  await expect(page.getByTestId("economy-metric-records")).toContainText("—");
  await page.getByTestId("economy-metric-records").click();
  await expect(page.getByTestId("performance-popover")).toContainText(
    "No settlements yet",
  );
  expect(errors).toEqual([]);
});

test("large-text record surface stays bounded and closes with Escape", async ({
  page,
}) => {
  let performance = createInitialPerformanceHistory();
  performance = recordSettlementPerformance(
    performance,
    settlement("evt-large-1", 1_000),
  );
  performance = recordSettlementPerformance(
    performance,
    settlement("evt-large-2", 3_601_000),
  );
  performance = recordSettlementPerformance(
    performance,
    settlement("evt-large-3", 7_201_000, false),
  );
  const state = createInitialState(241_902);
  await seed(
    page,
    sealSaveRecord({
      ...state,
      meta: { ...state.meta, performance },
    }),
  );
  await page.setViewportSize({ width: 393, height: 742 });
  await page.goto("/");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  await openJobs(page);
  await page.getByTestId("economy-metric-records").click();
  const popover = page.getByTestId("performance-popover");
  await expect(popover).toBeVisible();
  const geometry = await popover
    .locator("button:visible")
    .evaluateAll((buttons) =>
      buttons.map((button) => {
        const box = button.getBoundingClientRect();
        return { width: box.width, height: box.height, bottom: box.bottom };
      }),
    );
  expect(geometry.length).toBeGreaterThan(1);
  for (const button of geometry) {
    expect(button.width).toBeGreaterThanOrEqual(44);
    expect(button.height).toBeGreaterThanOrEqual(44);
    expect(button.bottom).toBeLessThanOrEqual(742);
  }
  await page.keyboard.press("Escape");
  await expect(popover).toBeHidden();
});
