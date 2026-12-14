import { expect, test, type Page } from "@playwright/test";
import {
  chooseSimulationSpeed,
  dismissQuickStart,
  openJobsComparison,
  openSurfacePage,
  resealSavedRecord,
  STARTER_QUEUE_NAME,
} from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

async function openTab(page: Page, name: string) {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name, exact: true })
    .click();
}

async function setSavedMoney(page: Page, money: number) {
  await expect
    .poll(() => page.evaluate((key) => localStorage.getItem(key), SAVE_KEY))
    .not.toBeNull();
  await page.evaluate(
    ({ key, money }) => {
      const state = JSON.parse(localStorage.getItem(key) ?? "null") as {
        resources: { money: number };
      };
      state.resources.money = money;
      localStorage.setItem(key, JSON.stringify(state));
    },
    { key: SAVE_KEY, money },
  );
  await resealSavedRecord(page, SAVE_KEY);
  await page.reload();
}

async function removeProcessModules(page: Page) {
  for (const [slotId, moduleName, name] of [
    [
      "prepare",
      "Basic Cleaner",
      "Remove Basic Cleaner from Prepare and bypass position",
    ],
    [
      "runtime",
      "Quantized Model",
      "Remove Quantized Model from Runtime and bypass position",
    ],
    [
      "verify",
      "Smoke Check",
      "Remove Smoke Check from Verify and bypass position",
    ],
  ] as const) {
    await page
      .getByTestId(`slot-${slotId}`)
      .getByRole("button", { name: new RegExp(`^${moduleName}`) })
      .click();
    await page.getByRole("button", { name }).click();
  }
}

test.describe("verifier round 017 settlement feedback", () => {
  test("shows configured, paid, and unpaid cost when cash cannot cover work", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(`page: ${error.message}`));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(`console: ${message.text()}`);
    });

    await page.setViewportSize({ width: 393, height: 850 });
    await page.goto("/");
    await dismissQuickStart(page);

    await removeProcessModules(page);

    await openTab(page, "Jobs");
    await openJobsComparison(page);
    await expect(
      page
        .getByRole("region", { name: "Workload comparison details" })
        .getByText("Selected-work live quote")
        .locator(".."),
    ).toContainText("Guaranteed failure in this configuration");
    await page
      .getByRole("button", { name: "Close Workload comparison details" })
      .click();
    await chooseSimulationSpeed(page, "64×");
    await page.getByRole("button", { name: STARTER_QUEUE_NAME }).click();
    await openJobsComparison(page);

    const comparison = page.getByRole("region", {
      name: "Workload comparison details",
    });
    const latestSettlement = comparison
      .getByText("Latest settlement", { exact: true })
      .locator("..");
    await expect(latestSettlement).toContainText("+$0.00 cash change", {
      timeout: 10_000,
    });
    await expect(latestSettlement).toContainText("Failed delivery");
    const accounting = latestSettlement.getByTestId("settlement-accounting");
    await accounting.locator(":scope > summary").click();
    await expect(accounting).toContainText(
      "$0.010 configured actual costs · $0.000 paid · $0.010 unpaid",
    );
    await expect(accounting).toContainText(
      "$0.000 gross payout − $0.010 configured actual cost = −$0.010 economic net.",
    );
    await expect(comparison.getByText(/Run totals:/)).toContainText(
      "$0.00 operating costs paid",
    );

    await openTab(page, "Inspect");
    await openSurfacePage(page, "Inspect", 4);
    await expect(
      page.getByText(/remains unpaid because cash cannot go below/),
    ).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("does not display paid plus unpaid as more than configured cost", async ({
    page,
  }) => {
    await page.goto("/");
    await setSavedMoney(page, 0.005);
    await dismissQuickStart(page);
    await removeProcessModules(page);
    await openTab(page, "Jobs");
    await chooseSimulationSpeed(page, "64×");
    await page.getByRole("button", { name: STARTER_QUEUE_NAME }).click();
    await openJobsComparison(page);

    const comparison = page.getByRole("region", {
      name: "Workload comparison details",
    });
    const latestSettlement = comparison
      .getByText("Latest settlement", { exact: true })
      .locator("..");
    await expect(latestSettlement).toContainText("−$0.005 cash change", {
      timeout: 10_000,
    });
    const accounting = latestSettlement.getByTestId("settlement-accounting");
    await accounting.locator(":scope > summary").click();
    await expect(accounting).toContainText(
      "$0.010 configured actual costs · $0.005 paid · $0.005 unpaid",
    );
    await expect(accounting).not.toContainText(
      "$0.010 configured actual costs · $0.010 paid · $0.010 unpaid",
    );
  });
});
