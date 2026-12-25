import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  applyRelationshipChoice,
  createInitialRelationshipState,
} from "../../src/simulation/relationships";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const CAPTURE_DIR = "output/playwright/round-226";

function castState(): SimulationState {
  const initial = createEstablishedScenarioState(226_001);
  let state: SimulationState = {
    ...initial,
    resources: { ...initial.resources, money: 100, reputation: 0.2 },
    jobs: { ...initial.jobs, completed: 1 },
  };
  for (const command of [
    { type: "SET_RESEARCH_GOAL", text: "Find durable evidence" },
    { type: "INSPECT_RESEARCH_PROJECT", projectId: "context-reconstruction" },
    { type: "RECRUIT_RESEARCHER", researcherId: "mira-voss" },
    { type: "SET_RESEARCH_TEAM", researcherIds: ["mira-voss"] },
    { type: "START_RESEARCH", projectId: "context-reconstruction" },
  ] as const)
    state = applyCommand(state, command);
  let relationships = state.relationships ?? createInitialRelationshipState();
  for (const [opportunityId, choiceId, tick] of [
    ["rival-cup", "primary", 12],
    ["rival-ally", "primary", 22],
    ["research-lead", "primary", 32],
    ["research-collab", "primary", 42],
    ["creator-review", "alternative", 52],
    ["creator-studio", "alternative", 62],
  ] as const) {
    relationships = applyRelationshipChoice(
      relationships,
      opportunityId,
      choiceId,
      tick,
    );
  }
  return sealSaveRecord({
    ...state,
    tick: 140_000,
    career: {
      ...state.career,
      competition: {
        ...state.career.competition,
        progress: 5.2,
        submissions: 1,
        bestScore: 74,
      },
      product: {
        ...state.career.product,
        buildProgress: 8,
        released: true,
        releases: 1,
        lifetimeRevenue: 2.4,
        serviceDebt: 0.1,
      },
    },
    relationships,
  });
}

async function seed(page: Page) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
    },
    { key: SAVE_KEY, serialized: JSON.stringify(castState()) },
  );
  await page.goto("/");
}

test.beforeAll(async () => {
  await mkdir(CAPTURE_DIR, { recursive: true });
});

test("shows the cast, remembered branch, and two active comparison lanes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page);
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page
    .locator("summary")
    .filter({ hasText: "People & active rivals" })
    .click();

  await expect(page.getByTestId("cast-rivalry-panel")).toBeVisible();
  await expect(page.getByTestId("rival-event-cue")).toBeVisible();
  await expect(page.getByTestId("rival-event-oren-cup")).toContainText(
    "Cup round",
  );
  await expect(page.getByTestId("cast-member-oren-rival")).toContainText(
    "Oren",
  );
  await expect(page.getByTestId("cast-member-detail")).toContainText("Oren");
  await expect(page.getByTestId("active-rival-oren-rival")).toContainText(
    "You",
  );
  await expect(page.getByTestId("active-rival-sana-creator")).toContainText(
    "Sana",
  );
  await expect(page.getByTestId("active-rival-grid")).toContainText(
    "Oren Vale leads",
  );

  await page.getByTestId("cast-member-oren-rival").click();
  await expect(page.getByTestId("cast-member-detail")).toContainText("Oren");
  await page.screenshot({
    path: `${CAPTURE_DIR}/cast-rival-board-393.png`,
    animations: "disabled",
  });

  await page.getByTestId("cast-member-ivo-researcher").click();
  await expect(page.getByTestId("cast-member-detail")).toContainText("Ivo");
  await page.getByText("Info · memory and reaction").click();
  await expect(page.getByTestId("cast-member-detail")).toContainText(
    "durable branch",
  );
  await page.getByRole("button", { name: "Build", exact: true }).click();
  await expect(page.getByTestId("workshop-collaborators")).toContainText(
    "Mira",
  );
});

test("keeps the board usable at 320px with large text and after reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
    document.documentElement.dataset.textScale = "large";
  });
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page
    .locator("summary")
    .filter({ hasText: "People & active rivals" })
    .click();
  await expect(page.getByTestId("cast-rivalry-panel")).toBeVisible();
  await expect(page.getByTestId("rival-event-cue")).toBeVisible();
  await expect(page.getByTestId("active-rival-grid")).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  await page.reload();
  await page.getByRole("button", { name: "Career", exact: true }).click();
  await page
    .locator("summary")
    .filter({ hasText: "People & active rivals" })
    .click();
  await expect(page.getByTestId("cast-member-oren-rival")).toBeVisible();
  await page.screenshot({
    path: `${CAPTURE_DIR}/cast-rival-board-320-large.png`,
    animations: "disabled",
  });
});
