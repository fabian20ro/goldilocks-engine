import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { chooseSimulationSpeed, dismissQuickStart } from "./helpers";

const CAPTURE_DIR = "output/playwright/round-135";

async function openDestination(page: Page, name: string) {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name, exact: true })
    .click();
}

test.describe("round 135 fixed Jobs deck captures", () => {
  test.beforeAll(async () => {
    await mkdir(CAPTURE_DIR, { recursive: true });
  });

  test("captures the compact deck and post-settlement choice", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await page.goto("/");
    await dismissQuickStart(page);

    await page.screenshot({
      path: `${CAPTURE_DIR}/build.png`,
      animations: "disabled",
    });

    await openDestination(page, "Jobs");
    const starter = page.getByRole("button", {
      name: "Queue one safe Interactive Chat job",
      exact: true,
    });
    await expect(starter).toBeVisible();
    await page.screenshot({
      path: `${CAPTURE_DIR}/jobs.png`,
      animations: "disabled",
    });

    await page
      .getByRole("button", { name: "Open contextual info", exact: true })
      .click();
    await page.screenshot({
      path: `${CAPTURE_DIR}/info.png`,
      animations: "disabled",
    });
    await page.keyboard.press("Escape");

    await openDestination(page, "Upgrades");
    await page.screenshot({
      path: `${CAPTURE_DIR}/upgrades.png`,
      animations: "disabled",
    });

    await openDestination(page, "Jobs");
    await starter.click();
    await chooseSimulationSpeed(page, "64×");
    await expect(page.getByTestId("settlement-overview")).toContainText(
      /successful delivery|failed before delivery/i,
      { timeout: 15_000 },
    );
    await page.reload({ waitUntil: "domcontentloaded" });
    await openDestination(page, "Jobs");
    await expect(page.getByTestId("settlement-overview")).toContainText(
      /successful delivery|failed before delivery/i,
    );
    await page.screenshot({
      path: `${CAPTURE_DIR}/outcome.png`,
      animations: "disabled",
    });
  });
});
