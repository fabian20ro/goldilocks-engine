import { expect, test, type Browser, type Page } from "@playwright/test";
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

async function openIsolatedStatusPage(
  browser: Browser,
  state: ReturnType<typeof queuedPausedState>,
) {
  const context = await browser.newContext({
    baseURL: `http://127.0.0.1:${process.env.E2E_PORT ?? "4173"}`,
    locale: "en-US",
    serviceWorkers: "allow",
    timezoneId: "Europe/Bucharest",
    viewport: { width: 393, height: 742 },
  });
  const page = await context.newPage();
  await seed(page, state);
  await page.goto("/");
  return { context, page };
}

test("hero keeps queued, running, and paused status truthful", async ({
  browser,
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

  const active = await openIsolatedStatusPage(browser, activeState());
  try {
    const activeHero = active.page.getByTestId("workstation-hero");
    await expect(activeHero).toHaveAttribute(
      "data-workstation-phase",
      "running",
    );
    await expect(activeHero.locator(".workshop-art-track")).toHaveAttribute(
      "data-meter-label",
      "RUN",
    );
  } finally {
    await active.context.close();
  }

  const paused = await openIsolatedStatusPage(browser, activeState(true));
  try {
    const pausedHero = paused.page.getByTestId("workstation-hero");
    await expect(pausedHero).toHaveAttribute(
      "data-workstation-phase",
      "paused",
    );
    await expect(pausedHero.locator(".workshop-art-status")).toContainText(
      "PAUSED",
    );
    await expect(pausedHero).toHaveAttribute("data-workstation-paused", "true");
  } finally {
    await paused.context.close();
  }
});
