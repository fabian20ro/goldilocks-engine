import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const CHAMPIONSHIP_KEY = "goldilocks-rival-championship-v1";
const DUEL_KEY = "goldilocks-rival-duels-v1";
const SEED_FLAG = "round-267-dynamic-season-seeded";

function seasonMemory(season: number) {
  return {
    version: 1,
    season,
    status: "ready",
    stageResults: [],
    activeStage: null,
    activeBuildId: null,
    activeBuildSignature: null,
    configChangesUsed: 0,
    seasons: [],
    collectedCrests: [],
    mastery: [],
    bestScore: 0,
  };
}

async function openRivalChampionship(page: Page) {
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator('button[aria-label="Career section 10"]').click();
  await page.locator('summary[aria-label="Show Rival duels"]').click();
  await page.getByTestId("rival-championship-toggle").click();
}

async function seedDynamic(page: Page) {
  const state = createEstablishedScenarioState(26721);
  await page.addInitScript(
    ({ saveKey, save, championshipKey, championship, duelKey, seedFlag }) => {
      if (sessionStorage.getItem(seedFlag)) return;
      localStorage.setItem(saveKey, save);
      localStorage.setItem(championshipKey, championship);
      localStorage.removeItem(duelKey);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      sessionStorage.setItem(seedFlag, "true");
    },
    {
      saveKey: SAVE_KEY,
      save: JSON.stringify(
        sealSaveRecord(state as unknown as Record<string, unknown>),
      ),
      championshipKey: CHAMPIONSHIP_KEY,
      championship: JSON.stringify(seasonMemory(6)),
      duelKey: DUEL_KEY,
      seedFlag: SEED_FLAG,
    },
  );
  await page.setViewportSize({ width: 393, height: 742 });
  await page.goto("/");
  await openRivalChampionship(page);
}

test("What If and Revenge retain dynamic season context after reload", async ({
  page,
}) => {
  await seedDynamic(page);
  const board = page.getByTestId("rival-championship");
  await board.getByTestId("championship-start").click();
  await expect(page.getByTestId("duel-result")).toBeVisible({
    timeout: 15_000,
  });
  await page.waitForTimeout(300);

  const beforeReload = await page.evaluate((key) => {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    return saved?.results?.at(-1)?.attempt ?? null;
  }, DUEL_KEY);
  expect(beforeReload?.championship).toBe(true);
  expect(beforeReload?.seasonEffects?.ids).toEqual(["energy-crisis"]);

  await page.reload({ waitUntil: "domcontentloaded" });
  await openRivalChampionship(page);
  await expect(page.getByTestId("duel-result")).toBeVisible();
  await page.getByTestId("duel-analyze").click();
  await page.getByTestId("duel-analysis-tab-whatif").click();
  await expect(page.getByTestId("duel-what-if")).toBeVisible();
  await expect(page.getByTestId("duel-revenge")).toBeEnabled();
  await page.getByTestId("duel-revenge").click();
  await expect(page.getByTestId("duel-race")).toBeVisible();

  const active = await page.evaluate((key) => {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    return saved?.active ?? null;
  }, DUEL_KEY);
  expect(active?.championship).toBe(true);
  expect(active?.seasonEffects?.ids).toEqual(["energy-crisis"]);
});
