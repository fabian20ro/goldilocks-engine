import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const CHAMPIONSHIP_KEY = "goldilocks-rival-championship-v1";

async function seed(page: Page, championship: unknown = null) {
  const state = createEstablishedScenarioState(26177);
  await page.addInitScript(
    ({ saveKey, save, championshipKey, championshipValue }) => {
      if (sessionStorage.getItem("verifier-round-261-seeded")) return;
      localStorage.setItem(saveKey, save);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      if (championshipValue === null) localStorage.removeItem(championshipKey);
      else
        localStorage.setItem(
          championshipKey,
          JSON.stringify(championshipValue),
        );
      sessionStorage.setItem("verifier-round-261-seeded", "true");
    },
    {
      saveKey: SAVE_KEY,
      save: JSON.stringify(
        sealSaveRecord(state as unknown as Record<string, unknown>),
      ),
      championshipKey: CHAMPIONSHIP_KEY,
      championshipValue: championship,
    },
  );
}

async function openChampionship(page: Page, width = 393) {
  await page.setViewportSize({ width, height: 742 });
  await page.goto("/");
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator('button[aria-label="Career section 10"]').click();
  await page.locator('summary[aria-label="Show Rival duels"]').click();
  await page.getByTestId("rival-championship-toggle").click();
  return page.getByTestId("rival-championship");
}

test("malformed championship state fails closed to a fresh season", async ({
  page,
}) => {
  await seed(page, {
    version: 1,
    season: 99,
    status: "active",
    stageResults: [{ stage: 3, rival: "mara", points: 99 }],
    activeStage: 3,
    activeBuildId: "forged",
    activeBuildSignature: "forged",
    configChangesUsed: 99,
    seasons: [{ season: 99, score: 12, medal: "platinum" }],
    collectedCrests: ["platinum"],
    bestScore: 12,
  });
  const board = await openChampionship(page);
  await expect(board).toContainText("Season 1");
  await expect(board).toContainText("0/4 stages");
  await expect(board.getByTestId("championship-complete")).toHaveCount(0);
  const saved = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? "null"),
    CHAMPIONSHIP_KEY,
  );
  expect(saved).toMatchObject({
    version: 1,
    season: 1,
    status: "ready",
    stageResults: [],
    configChangesUsed: 0,
    seasons: [],
    collectedCrests: [],
    bestScore: 0,
  });
});

test("a complete stage list without its archive record fails closed", async ({
  page,
}) => {
  await seed(page, {
    version: 1,
    season: 1,
    status: "complete",
    stageResults: ["oren", "sana", "ivo", "mara"].map((rival, stage) => ({
      season: 1,
      stage,
      rival,
      level: 1,
      outcome: "won",
      points: 3,
      margin: 1,
      buildId: "same",
      buildSignature: "same",
      changedBuild: false,
      finishedAt: stage + 1,
    })),
    activeStage: null,
    activeBuildId: null,
    activeBuildSignature: null,
    configChangesUsed: 0,
    seasons: [],
    collectedCrests: [],
    bestScore: 12,
  });
  const board = await openChampionship(page);
  await expect(board).toContainText("Season 1");
  await expect(board).toContainText("0/4 stages");
  await expect(board.getByTestId("championship-complete")).toHaveCount(0);
});

test("active stage survives reload and campaign save remains unchanged", async ({
  page,
}) => {
  await seed(page);
  const board = await openChampionship(page, 393);
  const before = await page.evaluate(
    (key) => localStorage.getItem(key),
    SAVE_KEY,
  );
  await board.getByTestId("championship-start").click();
  await expect(page.getByTestId("duel-race")).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator('button[aria-label="Career section 10"]').click();
  await page.locator('summary[aria-label="Show Rival duels"]').click();
  const panel = page.getByTestId("rival-duels-panel");
  await panel.getByTestId("rival-championship-toggle").click();
  await expect(page.getByTestId("duel-race")).toBeVisible();
  await expect(panel.getByTestId("rival-championship")).toContainText("LIVE");
  expect(
    await page.evaluate((key) => localStorage.getItem(key), SAVE_KEY),
  ).toBe(before);
  await page.waitForTimeout(7_500);
  await expect(page.getByTestId("duel-result")).toBeVisible({ timeout: 3_000 });
  const saved = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? "null"),
    CHAMPIONSHIP_KEY,
  );
  expect(saved?.activeStage).toBeNull();
  expect(saved?.stageResults).toHaveLength(1);
});

test("championship selectors keep the shared 44px touch target", async ({
  page,
}) => {
  await seed(page);
  const board = await openChampionship(page);
  const heights = await board
    .locator("button, select, summary")
    .evaluateAll((controls) =>
      controls.map((control) => ({
        tag: control.tagName,
        testId: control.getAttribute("data-testid"),
        height: control.getBoundingClientRect().height,
      })),
    );
  expect(heights.length).toBeGreaterThan(0);
  expect(heights).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ tag: "SELECT", height: expect.any(Number) }),
    ]),
  );
  expect(
    Math.min(...heights.map((control) => control.height)),
  ).toBeGreaterThanOrEqual(44);
});

test("the first stage does not consume or report a configuration change", async ({
  page,
}) => {
  await seed(page);
  const board = await openChampionship(page);
  await board.getByTestId("championship-start").click();
  await expect(page.getByTestId("duel-race")).toBeVisible();
  await page.waitForTimeout(7_500);
  await expect(page.getByTestId("duel-result")).toBeVisible({ timeout: 3_000 });
  const saved = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? "null"),
    CHAMPIONSHIP_KEY,
  );
  expect(saved?.configChangesUsed).toBe(0);
  expect(saved?.stageResults?.[0]?.changedBuild).toBe(false);
});

for (const width of [320, 393] as const) {
  test(`the open board stays above the fixed rail at ${width}px large text`, async ({
    page,
  }) => {
    await seed(page);
    const board = await openChampionship(page, width);
    await page.addStyleTag({
      content: ":root { font-size: 200% !important; }",
    });
    await page.evaluate(() => {
      document.documentElement.dataset.textScale = "large";
    });
    const pageBox = await page
      .locator(".surface-pager-page:has(.rival-championship)")
      .boundingBox();
    const navBox = await page.locator(".bottom-nav").boundingBox();
    const boardBox = await board.boundingBox();
    expect(pageBox).not.toBeNull();
    expect(navBox).not.toBeNull();
    expect(boardBox).not.toBeNull();
    expect(boardBox!.y).toBeGreaterThanOrEqual(pageBox!.y - 1);
    expect(boardBox!.y + boardBox!.height).toBeLessThanOrEqual(navBox!.y + 1);
  });
}
