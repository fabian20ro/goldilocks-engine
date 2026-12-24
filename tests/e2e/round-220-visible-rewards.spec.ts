import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { chooseSimulationSpeed, dismissQuickStart } from "./helpers";

const CAPTURE_DIR = "output/playwright/round-220";

async function openJobs(page: Page) {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Jobs", exact: true })
    .click();
}

async function settleStarter(page: Page) {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await dismissQuickStart(page);
  await openJobs(page);
  await page.locator("button.queue-one").click();
  await chooseSimulationSpeed(page, "64×");
  await expect(page.getByTestId("progress-toast")).toHaveAttribute(
    "data-progress-kind",
    "settlement",
    { timeout: 15_000 },
  );
}

async function assertRewardCardFits(page: Page) {
  const toast = page.getByTestId("progress-toast");
  const geometry = await toast.evaluate((element) => {
    const box = element.getBoundingClientRect();
    return {
      right: box.right,
      viewport: window.innerWidth,
      height: box.height,
      overflow: element.scrollWidth > element.clientWidth,
    };
  });
  expect(geometry.right).toBeLessThanOrEqual(geometry.viewport + 1);
  expect(geometry.overflow).toBe(false);
  expect(geometry.height).toBeLessThan(170);
}

async function assertCashAvoidsOpportunityArt(page: Page) {
  const cash = page.getByTestId("settlement-cash-delta");
  const art = page.locator(
    "[data-testid='opportunity-trigger'] .opportunity-art",
  );
  if ((await art.count()) === 0 || !(await art.isVisible())) return;
  const artHandle = await art.elementHandle();
  if (!artHandle) return;
  const overlap = await cash.evaluate((cashElement, artElement) => {
    const cashBox = cashElement.getBoundingClientRect();
    const artBox = artElement.getBoundingClientRect();
    return !(
      cashBox.right <= artBox.left ||
      cashBox.left >= artBox.right ||
      cashBox.bottom <= artBox.top ||
      cashBox.top >= artBox.bottom
    );
  }, artHandle);
  expect(overlap).toBe(false);
}

test.describe("round 220 visible rewards", () => {
  test.beforeAll(async () => {
    await mkdir(CAPTURE_DIR, { recursive: true });
  });

  test("shows cash, milestone, and newly available features after the first delivery", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await settleStarter(page);

    const toast = page.getByTestId("progress-toast");
    await expect(
      toast.locator("[data-testid='settlement-cash-delta']"),
    ).toContainText("+");
    await expect(
      toast.locator("[data-testid='settlement-cash-delta']"),
    ).toHaveCSS("animation-name", "earnings-delta-pop");
    await expect(page.getByTestId("settlement-rewards")).toContainText(
      "Milestone · First delivery",
    );
    await expect(page.getByTestId("settlement-rewards")).toContainText(
      "Unlocked · Research console",
    );
    await expect(page.getByTestId("settlement-rewards")).toContainText(
      "Hype & Fear",
    );
    await assertRewardCardFits(page);
    await assertCashAvoidsOpportunityArt(page);
    await page.screenshot({
      path: `${CAPTURE_DIR}/first-delivery-rewards-393.png`,
      animations: "disabled",
    });
  });

  test("keeps reward copy visible at 320px with reduced motion and large text", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width: 320, height: 693 });
    await settleStarter(page);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
    });
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.textScale),
      )
      .toBe("large");

    const toast = page.getByTestId("progress-toast");
    await expect(toast).toHaveClass(/still/);
    await expect(
      toast.locator("[data-testid='settlement-cash-delta']"),
    ).toHaveCSS("animation-name", "none");
    await expect(page.getByTestId("settlement-cash-delta")).toBeVisible();
    await expect(page.getByTestId("settlement-rewards")).toContainText(
      "First delivery",
    );
    await assertRewardCardFits(page);
    await page.screenshot({
      path: `${CAPTURE_DIR}/first-delivery-rewards-320-large-reduced.png`,
      animations: "disabled",
    });
  });

  test("does not replay the visible reward after reload", async ({ page }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await settleStarter(page);
    await expect(page.getByTestId("settlement-rewards")).toBeVisible();
    await page.reload({ waitUntil: "domcontentloaded" });
    await openJobs(page);
    await expect(page.getByTestId("progress-toast")).toHaveCount(0);
    await expect(page.getByTestId("settlement-overview")).toBeVisible();
  });
});
