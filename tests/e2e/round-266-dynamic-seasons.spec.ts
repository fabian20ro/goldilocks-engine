import { expect, test, type Page } from "@playwright/test";
import {
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const CHAMPIONSHIP_KEY = "goldilocks-rival-championship-v1";

function dynamicMemory(season: number) {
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

async function seed(
  page: Page,
  season = 6,
  championshipValue = JSON.stringify(dynamicMemory(season)),
) {
  const state = createEstablishedScenarioState(26601);
  await page.addInitScript(
    ({ saveKey, save, championshipKey, championship }) => {
      localStorage.setItem(saveKey, save);
      localStorage.setItem(championshipKey, championship);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    },
    {
      saveKey: SAVE_KEY,
      save: JSON.stringify(
        sealSaveRecord(state as unknown as Record<string, unknown>),
      ),
      championshipKey: CHAMPIONSHIP_KEY,
      championship: championshipValue,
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
}

test("dynamic season modifiers are visible, forecasted, and used by a real race", async ({
  page,
}) => {
  await seed(page, 6);
  await openChampionship(page);
  const board = page.getByTestId("rival-championship");
  await expect(
    board.getByTestId("championship-season-modifiers"),
  ).toContainText("+50% energy cost");
  await expect(board.getByTestId("championship-season-calendar")).toContainText(
    "S6",
  );
  await expect(board.getByTestId("championship-season-calendar")).toContainText(
    "S7",
  );
  await expect(board.getByTestId("championship-season-calendar")).toContainText(
    "S8",
  );
  await expect(board.getByTestId("championship-season-calendar")).toContainText(
    "S9",
  );
  await board.getByTestId("championship-planner-toggle").click();
  await expect(
    board.getByTestId("championship-preview-modifiers"),
  ).toContainText("Energy Crisis");
  await board.getByTestId("championship-planner-close").click();
  await expect(board.getByTestId("championship-preview-modifiers")).toHaveCount(
    0,
  );
  await board.getByTestId("championship-start").click();
  await expect(page.getByTestId("duel-race")).toBeVisible();
  await expect(page.getByTestId("duel-result")).toBeVisible({
    timeout: 15_000,
  });
  const saved = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key) ?? "null"),
    CHAMPIONSHIP_KEY,
  );
  expect(saved?.season).toBe(6);
  expect(saved?.stageResults).toHaveLength(1);
});

test("ironman and high-stakes rules change the board contract", async ({
  page,
}) => {
  await seed(page, 9);
  await openChampionship(page);
  const board = page.getByTestId("rival-championship");
  await expect(
    board.getByTestId("championship-season-modifiers"),
  ).toContainText("1 rig change");
  await page.reload();
  await openChampionship(page);
  await expect(board).toContainText("Season 9");

  await seed(page, 10);
  await page.reload();
  await openChampionship(page);
  await expect(
    board.getByTestId("championship-season-modifiers"),
  ).toContainText("finale ×2 points");
});

test("high-stakes completion survives the championship loader", async ({
  page,
}) => {
  await seed(page, 10);
  const stages = ["oren", "sana", "ivo", "mara"].map((rival, stage) => ({
    season: 10,
    stage,
    rival,
    level: 5,
    outcome: "won",
    points: stage === 3 ? 6 : 3,
    margin: 1,
    buildId: "same",
    buildSignature: "same",
    changedBuild: false,
    finishedAt: stage + 1,
  }));
  const complete = {
    ...dynamicMemory(10),
    status: "complete",
    stageResults: stages,
    seasons: [
      {
        season: 10,
        score: 15,
        medal: "platinum",
        reward: "Platinum crest · perfect season archive",
        completedAt: 4,
        stages,
        modifierIds: ["high-stakes"],
      },
    ],
    collectedCrests: ["platinum"],
    bestScore: 15,
  };
  await page.addInitScript(
    ({ key, memory }) => localStorage.setItem(key, JSON.stringify(memory)),
    { key: CHAMPIONSHIP_KEY, memory: complete },
  );
  await openChampionship(page);
  const board = page.getByTestId("rival-championship");
  await expect(board.getByTestId("championship-complete")).toContainText(
    "platinum",
  );
  await expect(board).toContainText("15 pts");
});

test("an old high-season save resumes instead of resetting", async ({
  page,
}) => {
  const stages = ["oren", "sana", "ivo"].map((rival, stage) => ({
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
  await seed(
    page,
    10,
    JSON.stringify({
      ...dynamicMemory(10),
      status: "ready",
      stageResults: stages,
      activeStage: null,
      activeBuildId: null,
      activeBuildSignature: null,
    }),
  );
  await openChampionship(page);
  const board = page.getByTestId("rival-championship");
  await expect(board).toContainText("Season 10");
  await expect(board).toContainText("3/4 stages");
});

test("old high-stakes archive with normal finale points stays intact", async ({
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
  await seed(
    page,
    10,
    JSON.stringify({
      ...dynamicMemory(10),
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
    }),
  );
  await openChampionship(page);
  const board = page.getByTestId("rival-championship");
  await expect(board).toContainText("Season 10");
  await expect(board.getByTestId("championship-complete")).toContainText(
    "platinum",
  );
  await expect(board).toContainText("12 pts");
});

test("old ironman saves with two changes recover without negative budget", async ({
  page,
}) => {
  await seed(
    page,
    9,
    JSON.stringify({
      ...dynamicMemory(9),
      configChangesUsed: 2,
      stageResults: [
        {
          season: 9,
          stage: 0,
          rival: "oren",
          level: 5,
          outcome: "won",
          points: 3,
          margin: 1,
          buildId: "legacy",
          buildSignature: "legacy",
          changedBuild: false,
          finishedAt: 1,
        },
      ],
    }),
  );
  await openChampionship(page);
  const board = page.getByTestId("rival-championship");
  await expect(board).toContainText("Season 9");
  await expect(board).toContainText("0 rig changes left");
  await expect(board.getByTestId("championship-start")).toBeDisabled();
});

test("prior seasonal mastery remains visible with its permanent reward", async ({
  page,
}) => {
  await seed(
    page,
    12,
    JSON.stringify({
      ...dynamicMemory(12),
      mastery: [
        {
          id: "energy-crisis",
          clears: 2,
          bestScore: 12,
          reward: "Energy Crisis badge · permanent mastery",
          lastSeason: 6,
        },
      ],
    }),
  );
  await openChampionship(page);
  const mastery = page.getByTestId("championship-mastery");
  await expect(mastery).toContainText("Energy Crisis ×2");
  await expect(mastery.locator("span").nth(1)).toHaveAttribute(
    "title",
    "Energy Crisis badge · permanent mastery",
  );
});

test.describe("touch planner recovery", () => {
  test.use({ hasTouch: true, isMobile: true });

  test("a touch user can close the planner without a keyboard", async ({
    page,
  }) => {
    await seed(page, 6);
    await openChampionship(page, 393);
    const board = page.getByTestId("rival-championship");
    await board.getByTestId("championship-planner-toggle").click();
    const close = board.getByTestId("championship-planner-close");
    const box = await close.boundingBox();
    expect(box).not.toBeNull();
    await page.touchscreen.tap(
      box!.x + box!.width / 2,
      box!.y + box!.height / 2,
    );
    await expect(
      board.getByTestId("championship-preview-modifiers"),
    ).toHaveCount(0);
  });
});

for (const [width, largeText] of [
  [320, false],
  [393, false],
  [320, true],
  [393, true],
] as const) {
  test(`dynamic season planner remains interactive at ${width}px${largeText ? " large text" : ""}`, async ({
    page,
  }) => {
    await seed(page, 12);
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
    await board.getByTestId("championship-planner-toggle").click();
    for (const tab of ["preview", "compare", "odds", "debrief"]) {
      await board.getByTestId(`championship-planner-${tab}`).click();
      await expect(
        board.getByTestId("championship-planner-summary"),
      ).toBeVisible();
    }
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    const minTarget = await board
      .locator("button, select")
      .evaluateAll((items) =>
        Math.min(...items.map((item) => item.getBoundingClientRect().height)),
      );
    expect(minTarget).toBeGreaterThanOrEqual(44);
  });
}
