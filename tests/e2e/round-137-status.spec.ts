import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const TUTORIAL_KEY = "goldilocks-quick-start-dismissed-v1";

function queuedPausedState() {
  const initial = createEstablishedScenarioState(137_001);
  const queued = applyCommand(initial, { type: "QUEUE_JOBS", count: 1 });
  return {
    ...queued,
    jobs: { ...queued.jobs, paused: true },
  };
}

function activeState(paused = false) {
  const initial = createEstablishedScenarioState(137_002);
  let state = {
    ...initial,
    resources: { ...initial.resources, money: 100 },
  };
  state = applyCommand(state, {
    type: "BUY_EXPANSION",
    expansionId: "workstation-expansion-i",
  });
  state = applyCommand(state, {
    type: "SET_EXPANSION_ACTIVE",
    active: true,
  });
  state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
  state = tick(state, 1);
  return paused ? { ...state, jobs: { ...state.jobs, paused: true } } : state;
}

async function seed(page: Page, state: ReturnType<typeof queuedPausedState>) {
  await page.addInitScript(
    ({ key, tutorialKey, serialized }) => {
      localStorage.setItem(tutorialKey, "true");
      localStorage.setItem(key, serialized);
    },
    {
      key: SAVE_KEY,
      tutorialKey: TUTORIAL_KEY,
      serialized: JSON.stringify(sealSaveRecord({ ...state })),
    },
  );
}

test("hero keeps queued, running, and paused status truthful", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, queuedPausedState());
  await page.goto("/");

  const hero = page.getByTestId("workstation-hero");
  await expect(hero).toHaveAttribute("data-workstation-phase", "queued");
  await expect(hero.locator(".workshop-art-track")).toHaveAttribute(
    "data-meter-label",
    "QUEUE",
  );
  await expect(page.locator(".pipeline-panel .status-chip")).toContainText(
    "Paused",
  );

  const activePage = await page.context().newPage();
  await seed(activePage, activeState());
  await activePage.goto("/");
  const activeHero = activePage.getByTestId("workstation-hero");
  await expect(activeHero).toHaveAttribute("data-workstation-phase", "running");
  await expect(activeHero.locator(".workshop-art-track")).toHaveAttribute(
    "data-meter-label",
    "RUN",
  );
  await activePage.close();

  const pausedPage = await page.context().newPage();
  await seed(pausedPage, activeState(true));
  await pausedPage.goto("/");
  const pausedHero = pausedPage.getByTestId("workstation-hero");
  await expect(pausedHero).toHaveAttribute("data-workstation-phase", "paused");
  await expect(pausedHero.locator(".workshop-art-status")).toContainText(
    "PAUSED",
  );
  await expect(pausedHero).toHaveAttribute("data-workstation-paused", "true");
  await pausedPage.close();
});
