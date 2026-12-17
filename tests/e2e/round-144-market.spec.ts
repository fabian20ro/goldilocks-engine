import { mkdir } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import { dismissQuickStart, chooseSimulationSpeed } from "./helpers";

const CAPTURE_DIR = "output/playwright/round-144";

test.describe("round 144 early market window", () => {
  test.beforeAll(async () => {
    await mkdir(CAPTURE_DIR, { recursive: true });
  });

  test("shows two live routes after the first settlement and queues only explicitly", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 393, height: 742 });
    await page.goto("/");
    await dismissQuickStart(page);
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Jobs", exact: true })
      .click();
    await page.locator("button.queue-one").click();
    await chooseSimulationSpeed(page, "64×");
    await expect(page.getByTestId("progress-toast")).toHaveAttribute(
      "data-progress-kind",
      "settlement",
      { timeout: 15_000 },
    );

    const market = page.getByTestId("market-choice-panel");
    await expect(market).toBeVisible();
    await expect(
      market.getByTestId("market-choice-interactive-chat"),
    ).toContainText("Interactive Chat");
    await expect(
      market.getByTestId("market-choice-batch-classification"),
    ).toContainText("Batch Classification");
    await expect(
      market.getByRole("button", { name: /Queue one .* job/ }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Queue 1", exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /Queue 10/ })).toBeVisible();
    await expect(
      page.locator(".jobs-onboarding-settlement .funding-progress"),
    ).toBeVisible();
    const artworkFills = await market
      .locator(".market-choice-illustration .market-illustration-frame")
      .evaluateAll((nodes) => nodes.map((node) => getComputedStyle(node).fill));
    expect(artworkFills).toHaveLength(2);
    expect(artworkFills.every((fill) => !fill.includes("0, 0, 0"))).toBe(true);
    await expect(market.locator(".market-choice-rail")).toHaveJSProperty(
      "scrollWidth",
      await market
        .locator(".market-choice-rail")
        .evaluate((node) => node.clientWidth),
    );
    await page.screenshot({
      path: `${CAPTURE_DIR}/market-after-settlement-393.png`,
      animations: "disabled",
    });

    const batch = market.getByTestId("market-choice-batch-classification");
    await batch.getByRole("button", { name: /Batch Classification\./ }).click();
    await expect(batch).toHaveAttribute("data-market-selected", "true");
    await expect(market.locator(".market-choice-selection")).toContainText(
      "Batch Classification",
    );
    await page.screenshot({
      path: `${CAPTURE_DIR}/market-batch-selected-393.png`,
      animations: "disabled",
    });
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.screenshot({
      path: `${CAPTURE_DIR}/market-batch-selected-1280.png`,
      animations: "disabled",
    });
    await page.setViewportSize({ width: 393, height: 742 });
    await page.waitForTimeout(250);
    await page.reload();
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Jobs", exact: true })
      .click();
    const resumedMarket = page.getByTestId("market-choice-panel");
    await expect(resumedMarket).toBeVisible();
    await expect(
      resumedMarket.getByTestId("market-choice-batch-classification"),
    ).toHaveAttribute("data-market-selected", "true");
    await expect(
      resumedMarket.locator(".market-choice-selection"),
    ).toContainText("Batch Classification");
    await expect(
      page.getByRole("button", { name: "Queue 1", exact: true }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Queue 1", exact: true }).click();
    await expect(page.locator(".workload-panel .counter")).toHaveText(
      /active|[1-9] waiting/,
    );
    await page.screenshot({
      path: `${CAPTURE_DIR}/market-batch-reloaded-393.png`,
      animations: "disabled",
    });
  });

  test("keeps the market rail inside the compact deck at 320px and 200% text", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    await page.goto("/");
    await dismissQuickStart(page);
    await page
      .getByRole("navigation", { name: "Primary" })
      .getByRole("button", { name: "Jobs", exact: true })
      .click();
    await page.locator("button.queue-one").click();
    await chooseSimulationSpeed(page, "64×");
    await expect(page.getByTestId("market-choice-panel")).toBeVisible({
      timeout: 15_000,
    });
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
    });
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.textScale),
      )
      .toBe("large");
    const cards = await page
      .getByTestId("market-choice-panel")
      .locator(".market-choice-card")
      .evaluateAll((nodes) =>
        nodes.map((node) => {
          const box = node.getBoundingClientRect();
          return { left: box.left, right: box.right, width: box.width };
        }),
      );
    expect(cards).toHaveLength(2);
    expect(cards.every((card) => card.left >= 0 && card.right <= 320)).toBe(
      true,
    );
    const geometry = await page.evaluate(() => ({
      scrollHeight: document.documentElement.scrollHeight,
      clientHeight: document.documentElement.clientHeight,
    }));
    expect(geometry.scrollHeight).toBeLessThanOrEqual(
      geometry.clientHeight + 1,
    );
    await page.screenshot({
      path: `${CAPTURE_DIR}/market-320-large.png`,
      animations: "disabled",
    });
  });
});
