import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const PLANNER_KEY = "goldilocks-rival-championship-planner-v1";

async function seed(page: Page) {
  const state = createEstablishedScenarioState(26311);
  await page.addInitScript(
    ({ saveKey, value }) => {
      if (!sessionStorage.getItem("round-263-planner-seeded")) {
        localStorage.setItem(saveKey, value);
        localStorage.removeItem("goldilocks-rival-championship-v1");
        localStorage.removeItem("goldilocks-rival-championship-planner-v1");
        sessionStorage.setItem("round-263-planner-seeded", "true");
      }
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    {
      saveKey: SAVE_KEY,
      value: JSON.stringify(
        sealSaveRecord(state as unknown as Record<string, unknown>),
      ),
    },
  );
}

async function openPlanner(page: Page, width = 393) {
  await page.setViewportSize({ width, height: 742 });
  await page.goto("/");
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator('button[aria-label="Career section 10"]').click();
  await page.locator('summary[aria-label="Show Rival duels"]').click();
  await page.getByTestId("rival-championship-toggle").click();
  await page.getByTestId("championship-planner-toggle").click();
}

test("planner compares two real plans, concrete odds, and persists choices", async ({
  page,
}) => {
  await seed(page);
  await openPlanner(page);
  const planner = page.getByTestId("championship-planner");
  await expect(
    planner.getByTestId("championship-season-preview"),
  ).toBeVisible();
  await planner.getByTestId("championship-planner-compare").click();
  await expect(
    planner.getByTestId("championship-forecast-comparison"),
  ).toContainText("Live engine forecast");
  await planner
    .getByTestId("championship-plan-b-stage-1")
    .selectOption("quick-tune");
  await expect(planner.getByTestId("championship-plan-b-stage-1")).toHaveValue(
    "quick-tune",
  );
  await planner.getByTestId("championship-planner-odds").click();
  await expect(planner.getByTestId("championship-odds")).toContainText(
    "Shared first",
  );
  const saved = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? "null"),
    PLANNER_KEY,
  );
  expect(saved?.planB?.[1]).toBe("quick-tune");
  await page.reload();
  await openPlanner(page);
  await expect(page.getByTestId("championship-plan-b-stage-1")).toHaveValue(
    "quick-tune",
  );
});

for (const [width, largeText] of [
  [320, false],
  [393, false],
  [320, true],
  [393, true],
] as const) {
  test(`planner stays reachable at ${width}px${largeText ? " large text" : ""}`, async ({
    page,
  }) => {
    await seed(page);
    await openPlanner(page, width);
    if (largeText) {
      await page.addStyleTag({
        content: ":root { font-size: 200% !important; }",
      });
      await page.evaluate(() => {
        document.documentElement.dataset.textScale = "large";
      });
    }
    const planner = page.getByTestId("championship-planner");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    const minTarget = await planner
      .locator("button, select")
      .evaluateAll((items) =>
        Math.min(...items.map((item) => item.getBoundingClientRect().height)),
      );
    expect(minTarget).toBeGreaterThanOrEqual(44);
  });
}
