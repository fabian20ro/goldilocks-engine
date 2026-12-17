import { expect, test, type Page } from "@playwright/test";
import { dismissQuickStart, chooseSimulationSpeed } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

async function openJobs(page: Page) {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Jobs", exact: true })
    .click();
}

async function settleStarter(page: Page) {
  await page.locator("button.queue-one").click();
  await chooseSimulationSpeed(page, "64×");
  await expect(page.getByTestId("progress-toast")).toHaveAttribute(
    "data-progress-kind",
    "settlement",
    { timeout: 15_000 },
  );
  await expect(page.getByTestId("market-choice-panel")).toBeVisible();
}

async function savedState(page: Page) {
  return page.evaluate((key) => {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const state = JSON.parse(raw) as {
      workloadId?: string;
      jobs?: { activeTask?: unknown; waitingTasks?: unknown[] };
    };
    return {
      workloadId: state.workloadId,
      active: Boolean(state.jobs?.activeTask),
      waiting: state.jobs?.waitingTasks?.length ?? 0,
    };
  }, SAVE_KEY);
}

test.describe("round 144 independent market boundaries", () => {
  test("normal and lifecycle path keeps choice separate from queue and survives reload", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.setViewportSize({ width: 393, height: 742 });
    await page.goto("/");
    await dismissQuickStart(page);
    await openJobs(page);
    await expect(page.getByTestId("market-choice-panel")).toHaveCount(0);
    await settleStarter(page);

    const market = page.getByTestId("market-choice-panel");
    const cards = market.locator(".market-choice-card");
    await expect(cards).toHaveCount(2);
    const geometry = await cards.evaluateAll((nodes) =>
      nodes.map((node) => {
        const box = node.getBoundingClientRect();
        const button = node.querySelector("button");
        const buttonBox = button?.getBoundingClientRect();
        return {
          left: box.left,
          right: box.right,
          buttonHeight: buttonBox?.height ?? 0,
          buttonWidth: buttonBox?.width ?? 0,
        };
      }),
    );
    expect(geometry.every((item) => item.left >= 0 && item.right <= 393)).toBe(
      true,
    );
    expect(geometry.every((item) => item.buttonHeight >= 44)).toBe(true);
    expect(geometry.every((item) => item.buttonWidth >= 44)).toBe(true);
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);

    const batch = market.getByTestId("market-choice-batch-classification");
    await batch.getByRole("button", { name: /Batch Classification\./ }).click();
    await expect(batch).toHaveAttribute("data-market-selected", "true");
    await expect
      .poll(() => savedState(page))
      .toMatchObject({
        workloadId: "batch-classification",
        active: false,
        waiting: 0,
      });

    await page.getByRole("button", { name: "Queue 1", exact: true }).click();
    await expect
      .poll(async () => {
        const value = await savedState(page);
        return Boolean(value && (value.active || value.waiting > 0));
      })
      .toBe(true);
    await page.getByRole("button", { name: "Pause", exact: true }).click();
    await page.reload({ waitUntil: "domcontentloaded" });
    await dismissQuickStart(page);
    await openJobs(page);
    await expect(page.getByTestId("market-choice-panel")).toBeVisible();
    await expect(
      page
        .getByTestId("market-choice-batch-classification")
        .getByRole("button", { name: /Batch Classification\./ }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(errors).toEqual([]);
  });

  test("boundary at 320px and 200% keeps cards and shared actions reachable", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 693 });
    await page.goto("/");
    await dismissQuickStart(page);
    await openJobs(page);
    await settleStarter(page);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
    });
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.dataset.textScale),
      )
      .toBe("large");
    const market = page.getByTestId("market-choice-panel");
    const cardGeometry = await market
      .locator(".market-choice-card")
      .evaluateAll((nodes) =>
        nodes.map((node) => {
          const box = node.getBoundingClientRect();
          const button = node.querySelector("button");
          const buttonBox = button?.getBoundingClientRect();
          return {
            left: box.left,
            right: box.right,
            buttonBottom: buttonBox?.bottom ?? 0,
          };
        }),
      );
    expect(cardGeometry).toHaveLength(2);
    expect(
      cardGeometry.every((item) => item.left >= 0 && item.right <= 320),
    ).toBe(true);
    expect(cardGeometry.every((item) => item.buttonBottom > 0)).toBe(true);
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <=
          document.documentElement.clientWidth,
      ),
    ).toBe(true);
    await expect(
      page.getByRole("button", { name: "Queue 1", exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /Queue 10/ })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Pause", exact: true }),
    ).toBeVisible();
  });
});
