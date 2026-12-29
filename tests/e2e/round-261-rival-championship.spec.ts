import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const CHAMPIONSHIP_KEY = "goldilocks-rival-championship-v1";

async function openChampionship(page: Page, width = 393) {
  await page.setViewportSize({ width, height: 742 });
  await page.goto("/");
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator('button[aria-label="Career section 10"]').click();
  await page.locator('summary[aria-label="Show Rival duels"]').click();
  await page.getByTestId("rival-championship-toggle").click();
}

async function seed(page: Page) {
  const state = createEstablishedScenarioState(26101);
  await page.addInitScript(
    ({ saveKey, value, championshipKey }) => {
      if (!sessionStorage.getItem("round-261-championship-seeded")) {
        localStorage.setItem(saveKey, value);
        localStorage.removeItem(championshipKey);
        sessionStorage.setItem("round-261-championship-seeded", "true");
      }
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    {
      saveKey: SAVE_KEY,
      value: JSON.stringify(
        sealSaveRecord(state as unknown as Record<string, unknown>),
      ),
      championshipKey: CHAMPIONSHIP_KEY,
    },
  );
}

async function playStage(page: Page, buildId?: string) {
  const board = page.getByTestId("rival-championship");
  if (buildId) {
    await board.getByTestId("championship-build-select").selectOption(buildId);
  }
  await expect(board.getByTestId("championship-start")).toBeEnabled();
  await board.getByTestId("championship-start").click();
  await expect(page.getByTestId("duel-race")).toBeVisible();
  await expect(page.getByTestId("duel-result")).toBeVisible({
    timeout: 15_000,
  });
}

test("shows four stages, standings, and a real championship stage", async ({
  page,
}) => {
  await seed(page);
  await openChampionship(page);
  const board = page.getByTestId("rival-championship");
  await expect(board).toContainText("Season 1");
  await expect(board.locator(".rival-championship-stage")).toHaveCount(4);
  await expect(
    board.getByTestId("championship-standings").locator("div"),
  ).toHaveCount(5);
  await expect(board.getByTestId("championship-start")).toBeEnabled();
  await board.getByTestId("championship-start").click();
  await expect(page.getByTestId("duel-race")).toBeVisible();
  await expect(board).toContainText("LIVE");
  await page.waitForTimeout(7400);
  await expect(page.getByTestId("duel-result")).toBeVisible({ timeout: 3000 });
  await expect(board).toContainText("1/4 stages");
  await expect(board.getByTestId("championship-standings")).toContainText(
    "You",
  );
  const saved = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? "null"),
    CHAMPIONSHIP_KEY,
  );
  expect(saved?.stageResults).toHaveLength(1);
  expect(saved?.activeStage).toBeNull();
});

test("keeps the championship board usable at 320px", async ({ page }) => {
  await seed(page);
  await openChampionship(page, 320);
  const board = page.getByTestId("rival-championship");
  await expect(board.getByTestId("championship-start")).toBeVisible();
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(320);
  const minTarget = await board
    .locator("button")
    .evaluateAll((buttons) =>
      Math.min(
        ...buttons.map((button) => button.getBoundingClientRect().height),
      ),
    );
  expect(minTarget).toBeGreaterThanOrEqual(44);
});

test("plays the complete four-stage season, exhausts swaps, reloads, and rolls over", async ({
  page,
}) => {
  test.setTimeout(60_000);
  await seed(page);
  await openChampionship(page);
  const board = page.getByTestId("rival-championship");

  await playStage(page, "current");
  await expect(board).toContainText("1/4 stages");
  await playStage(page, "quick-tune");
  await expect(board).toContainText("2/4 stages");
  await playStage(page, "current");
  await expect(board).toContainText("3/4 stages");
  expect(
    await board.locator('option[value="quick-tune"]').getAttribute("disabled"),
  ).not.toBeNull();
  await playStage(page, "current");
  await expect(board.getByTestId("championship-complete")).toBeVisible();
  const saved = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? "null"),
    CHAMPIONSHIP_KEY,
  );
  const medal = saved?.seasons?.at(-1)?.medal;
  expect(["bronze", "silver", "gold", "platinum"]).toContain(medal);
  expect(saved?.collectedCrests).toContain(medal);
  await expect(
    board.getByLabel(`${medal} crest collected`, { exact: true }),
  ).toBeVisible();

  await page.reload();
  await openChampionship(page);
  await expect(page.getByTestId("championship-complete")).toBeVisible();
  await expect(
    page.getByLabel(`${medal} crest collected`, { exact: true }),
  ).toBeVisible();
  await page.getByTestId("championship-next-season").click();
  await expect(board).toContainText("Season 2");
  await expect(board).toContainText("0/4 stages");
  await expect(board).toContainText("level 2 conditions");
});

for (const [width, largeText] of [
  [320, false],
  [393, false],
  [320, true],
  [393, true],
] as const) {
  test(`keeps Championship controls inside the deck at ${width}px${largeText ? " large text" : ""}`, async ({
    page,
  }) => {
    await seed(page);
    await openChampionship(page, width);
    if (largeText) {
      await page.addStyleTag({
        content: ":root { font-size: 200% !important; }",
      });
      await page.evaluate(() => {
        document.documentElement.dataset.textScale = "large";
      });
    }
    const board = page.getByTestId("rival-championship");
    const start = board.getByTestId("championship-start");
    await expect(start).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    const boardBox = await board.boundingBox();
    const startBox = await start.boundingBox();
    expect(boardBox).not.toBeNull();
    expect(startBox).not.toBeNull();
    expect(startBox!.y + startBox!.height).toBeLessThanOrEqual(
      boardBox!.y + boardBox!.height + 1,
    );
    const minTarget = await board
      .locator("button")
      .evaluateAll((buttons) =>
        Math.min(
          ...buttons.map((button) => button.getBoundingClientRect().height),
        ),
      );
    expect(minTarget).toBeGreaterThanOrEqual(44);
  });
}
