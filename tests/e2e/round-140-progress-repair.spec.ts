import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";
import { formatCompactCurrency } from "../../src/simulation/currency";
import { dismissQuickStart, chooseSimulationSpeed } from "./helpers";

const CAPTURE_DIR = "output/playwright/round-140";
const SAVE_KEY = "goldilocks-simulation-save-v4";

async function seed(page: Page, value: unknown) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    { key: SAVE_KEY, serialized: JSON.stringify(value) },
  );
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await dismissQuickStart(page);
}

async function openTab(page: Page, name: string) {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name, exact: true })
    .click();
}

async function setLargeText(page: Page) {
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });
  await expect
    .poll(() => page.evaluate(() => document.documentElement.dataset.textScale))
    .toBe("large");
}

async function assertToastCopyFits(page: Page) {
  const copy = page
    .getByTestId("progress-toast")
    .locator(".progress-toast-copy small");
  const geometry = await copy.evaluate((element) => ({
    text: element.textContent ?? "",
    clientWidth: element.clientWidth,
    scrollWidth: element.scrollWidth,
  }));
  expect(geometry.text).toContain("net");
  expect(geometry.text).toMatch(/\$[0-9]/);
  expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.clientWidth + 1);
}

test.describe("round 140 progress repairs", () => {
  test.beforeAll(async () => {
    await mkdir(CAPTURE_DIR, { recursive: true });
  });

  test("keeps compact accounting readable at 320/393 and does not replay after reload", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    await page.goto("/");
    await dismissQuickStart(page);
    await openTab(page, "Jobs");
    await page.locator("button.queue-one").click();
    await chooseSimulationSpeed(page, "64×");
    await expect(page.getByTestId("progress-toast")).toHaveAttribute(
      "data-progress-kind",
      "settlement",
      { timeout: 15_000 },
    );
    await assertToastCopyFits(page);
    await page.screenshot({
      path: `${CAPTURE_DIR}/settlement-corrected-320.png`,
      animations: "disabled",
    });

    await page.reload({ waitUntil: "domcontentloaded" });
    await openTab(page, "Jobs");
    await expect(page.getByTestId("settlement-overview")).toBeVisible();
    await expect(page.getByTestId("progress-toast")).toHaveCount(0);

    await page.setViewportSize({ width: 393, height: 742 });
    await page.locator("button.queue-one").click();
    await chooseSimulationSpeed(page, "64×");
    await expect(page.getByTestId("progress-toast")).toHaveAttribute(
      "data-progress-kind",
      "settlement",
      { timeout: 15_000 },
    );
    await assertToastCopyFits(page);
    await page.screenshot({
      path: `${CAPTURE_DIR}/settlement-corrected-393.png`,
      animations: "disabled",
    });
  });

  test("uses the paid cost for a partial-cost failure", async ({ page }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    const source = createInitialState(140_002);
    const broken = applyCommand(source, {
      type: "REMOVE_MODULE",
      slotId: "runtime",
    });
    const partial = sealSaveRecord({
      ...broken,
      resources: { ...broken.resources, money: 0.01 },
    });
    const queued = applyCommand(partial, {
      type: "QUEUE_JOBS",
      count: 1,
    });
    const settled = tick(queued, 60);
    const event = settled.ledger.at(-1);
    expect(event?.settlementOperatingCostPaid).toBeDefined();
    const expectedPaid = formatCompactCurrency(
      event?.settlementOperatingCostPaid ?? 0,
    );

    await seed(page, sealSaveRecord({ ...queued }));
    await openTab(page, "Jobs");
    await chooseSimulationSpeed(page, "64×");
    const toast = page.getByTestId("progress-toast");
    await expect(toast).toHaveAttribute("data-progress-kind", "settlement", {
      timeout: 15_000,
    });
    await expect(toast).toContainText("Delivery failed");
    await expect(toast).toContainText("cost paid");
    await expect(toast.locator(".progress-toast-ledger b").nth(1)).toHaveText(
      expectedPaid,
    );
    await page.screenshot({
      path: `${CAPTURE_DIR}/settlement-partial-393.png`,
      animations: "disabled",
    });
  });

  test("keeps a batched settlement truthful at 200% text", async ({ page }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    const queued = applyCommand(createEstablishedScenarioState(140_003), {
      type: "QUEUE_JOBS",
      count: 2,
    });
    await seed(page, sealSaveRecord({ ...queued }));
    await setLargeText(page);
    await openTab(page, "Jobs");
    await chooseSimulationSpeed(page, "64×");

    const toast = page.getByTestId("progress-toast");
    await expect(toast).toHaveAttribute("data-progress-kind", "settlement", {
      timeout: 15_000,
    });
    await assertToastCopyFits(page);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    expect(overflow).toBe(0);
    await expect
      .poll(() =>
        page.evaluate((key) => {
          const value = JSON.parse(localStorage.getItem(key) ?? "null") as {
            ledger?: Array<{ settlementTaskId?: string }>;
          } | null;
          return (
            value?.ledger?.filter(
              (event) => event.settlementTaskId !== undefined,
            ).length ?? 0
          );
        }, SAVE_KEY),
      )
      .toBeGreaterThanOrEqual(2);
    await page.screenshot({
      path: `${CAPTURE_DIR}/settlement-batch-393-large.png`,
      animations: "disabled",
    });
  });

  test("shows metric impact only after explicit placement", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    const source = createEstablishedScenarioState(140_004);
    await seed(
      page,
      sealSaveRecord({
        ...source,
        resources: { ...source.resources, money: 4.5 },
      }),
    );
    await openTab(page, "Upgrades");
    await page
      .getByRole("tab", { name: "Upgrades section 5", exact: true })
      .click();
    await page
      .getByRole("button", { name: /Buy Precision Cleaner for/ })
      .click();
    await expect(page.getByTestId("progress-toast")).toContainText("OWNED");
    await page.screenshot({
      path: `${CAPTURE_DIR}/upgrade-owned-393.png`,
      animations: "disabled",
    });

    await page
      .getByRole("button", { name: "Place Precision Cleaner in Build" })
      .click();
    await openTab(page, "Build");
    await page
      .getByTestId("slot-prepare")
      .getByRole("button", { name: "Snap here" })
      .click();
    const toast = page.getByTestId("progress-toast");
    await expect(toast).toHaveAttribute("data-progress-kind", "upgrade");
    await expect(toast).toContainText("INSTALLED");
    await expect(toast).toContainText("Live metrics updated");
    await expect(toast.locator(".progress-toast-metrics b")).not.toHaveCount(
      0,
      {
        timeout: 5_000,
      },
    );
    await page.screenshot({
      path: `${CAPTURE_DIR}/upgrade-impact-393.png`,
      animations: "disabled",
    });
  });
});
