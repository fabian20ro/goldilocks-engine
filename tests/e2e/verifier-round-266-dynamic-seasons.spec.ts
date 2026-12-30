import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const CHAMPIONSHIP_KEY = "goldilocks-rival-championship-v1";
const DUEL_KEY = "goldilocks-rival-duels-v1";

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

async function openDynamicChampionship(
  page: Page,
  season = 6,
  championship: unknown = seasonMemory(season),
  duelMemory: unknown = null,
) {
  const state = createEstablishedScenarioState(26611);
  await page.addInitScript(
    ({ saveKey, save, championshipKey, championship, duelKey, duel }) => {
      localStorage.setItem(saveKey, save);
      localStorage.setItem(championshipKey, championship);
      if (duel) localStorage.setItem(duelKey, duel);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    {
      saveKey: SAVE_KEY,
      save: JSON.stringify(
        sealSaveRecord(state as unknown as Record<string, unknown>),
      ),
      championshipKey: CHAMPIONSHIP_KEY,
      championship: JSON.stringify(championship),
      duelKey: DUEL_KEY,
      duel: duelMemory ? JSON.stringify(duelMemory) : null,
    },
  );
  await page.setViewportSize({ width: 393, height: 742 });
  await page.goto("/");
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page.locator('button[aria-label="Career section 10"]').click();
  await page.locator('summary[aria-label="Show Rival duels"]').click();
  await page.getByTestId("rival-championship-toggle").click();
}

test("dynamic championship revenge preserves the season lock and can start", async ({
  page,
}) => {
  await openDynamicChampionship(page, 6);
  const board = page.getByTestId("rival-championship");
  await board.getByTestId("championship-start").click();
  await expect(page.getByTestId("duel-result")).toBeVisible({
    timeout: 15_000,
  });
  await page.getByTestId("duel-analyze").click();
  await page.getByTestId("duel-analysis-tab-whatif").click();
  await page.getByTestId("duel-revenge").click();
  await expect(page.getByTestId("duel-race")).toBeVisible();

  const duel = await page.evaluate((key) => {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    return saved?.active ?? null;
  }, "goldilocks-rival-duels-v1");
  expect(duel?.seasonEffects?.ids).toEqual(["energy-crisis"]);
});

test("an unlocked dynamic revenge retains the active season modifier", async ({
  page,
}) => {
  const duel = {
    version: 1,
    wins: { oren: 5, sana: 0, ivo: 0, mara: 0 },
    clearedLevels: { oren: [1, 2, 3, 4, 5], sana: [], ivo: [], mara: [] },
    trophies: { oren: 5, sana: 0, ivo: 0, mara: 0 },
    rivalryPoints: 5,
    results: [],
    active: null,
    stats: {
      oren: {
        wins: 5,
        losses: 0,
        ties: 0,
        currentStreak: 5,
        bestWinMargin: 1,
      },
      sana: {
        wins: 0,
        losses: 0,
        ties: 0,
        currentStreak: 0,
        bestWinMargin: null,
      },
      ivo: {
        wins: 0,
        losses: 0,
        ties: 0,
        currentStreak: 0,
        bestWinMargin: null,
      },
      mara: {
        wins: 0,
        losses: 0,
        ties: 0,
        currentStreak: 0,
        bestWinMargin: null,
      },
    },
  };
  await openDynamicChampionship(page, 6, seasonMemory(6), duel);
  const board = page.getByTestId("rival-championship");
  await board.getByTestId("championship-start").click();
  await expect(page.getByTestId("duel-result")).toBeVisible({
    timeout: 15_000,
  });
  await page.getByTestId("duel-analyze").click();
  await page.getByTestId("duel-analysis-tab-whatif").click();
  await expect(page.getByTestId("duel-revenge")).toBeEnabled();
  await page.getByTestId("duel-revenge").click();
  const active = await page.evaluate((key) => {
    const saved = JSON.parse(localStorage.getItem(key) ?? "null");
    return saved?.active ?? null;
  }, DUEL_KEY);
  expect(active?.seasonEffects?.ids).toEqual(["energy-crisis"]);
});

test("legacy high-stakes scores remain unchanged in the live standings", async ({
  page,
}) => {
  const stages = ["oren", "sana", "ivo", "mara"].map((rival, stage) => ({
    season: 10,
    stage,
    rival,
    level: 5,
    outcome: "won",
    points: 3,
    margin: 1,
    buildId: "legacy",
    buildSignature: "legacy",
    changedBuild: false,
    finishedAt: stage + 1,
  }));
  const complete = {
    ...seasonMemory(10),
    status: "complete",
    stageResults: stages,
    seasons: [
      {
        season: 10,
        score: 12,
        medal: "platinum",
        reward: "Platinum crest · perfect season archive",
        completedAt: 4,
        stages,
      },
    ],
    collectedCrests: ["platinum"],
    bestScore: 12,
  };
  await openDynamicChampionship(page, 10, complete);
  const rows = await page
    .getByTestId("championship-standings")
    .locator("div")
    .allTextContents();
  const player = rows.find((row) => row.includes("You"));
  expect(player).toContain("12 pts");
  expect(player).not.toContain("15 pts");
});
