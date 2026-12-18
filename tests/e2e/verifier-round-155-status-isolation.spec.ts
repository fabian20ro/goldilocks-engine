import { expect, test, type Browser, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const TUTORIAL_KEY = "goldilocks-quick-start-dismissed-v1";

function queuedState() {
  const initial = createEstablishedScenarioState(155_101);
  const queued = applyCommand(initial, { type: "QUEUE_JOBS", count: 1 });
  return { ...queued, jobs: { ...queued.jobs, paused: true } };
}

function runningState(paused = false) {
  const initial = createEstablishedScenarioState(155_102);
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

async function seed(page: Page, state: ReturnType<typeof queuedState>) {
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

async function openFixture(
  browser: Browser,
  state: ReturnType<typeof queuedState>,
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

async function savedJobs(page: Page) {
  return page.evaluate((key) => {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const save = JSON.parse(raw) as {
      jobs?: {
        paused?: boolean;
        activeTask?: unknown;
        waitingTasks?: unknown[];
      };
    };
    return {
      paused: save.jobs?.paused,
      hasActiveTask: save.jobs?.activeTask != null,
      waitingTaskCount: save.jobs?.waitingTasks?.length ?? 0,
    };
  }, SAVE_KEY);
}

test("status fixtures stay isolated while Workers persist concurrently", async ({
  browser,
}) => {
  const pageErrors: string[] = [];
  const fixtures = await Promise.all([
    openFixture(browser, queuedState()),
    openFixture(browser, runningState()),
    openFixture(browser, runningState(true)),
  ]);

  try {
    for (const { page } of fixtures) {
      page.on("pageerror", (error) => pageErrors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") pageErrors.push(message.text());
      });
    }

    const [queued, running, paused] = fixtures.map(({ page }) =>
      page.getByTestId("workstation-hero"),
    );
    await expect(queued).toHaveAttribute("data-workstation-phase", "queued");
    await expect(running).toHaveAttribute("data-workstation-phase", "running");
    await expect(paused).toHaveAttribute("data-workstation-phase", "paused");
    await expect(queued.locator(".workshop-art-track")).toHaveAttribute(
      "data-meter-label",
      "QUEUE",
    );
    await expect(running.locator(".workshop-art-track")).toHaveAttribute(
      "data-meter-label",
      "RUN",
    );
    await expect(paused).toHaveAttribute("data-workstation-paused", "true");

    await fixtures[0].page.waitForTimeout(1_200);
    const [queuedSave, runningSave, pausedSave] = await Promise.all(
      fixtures.map(({ page }) => savedJobs(page)),
    );
    expect(queuedSave).toMatchObject({
      paused: true,
      hasActiveTask: false,
      waitingTaskCount: 1,
    });
    expect(runningSave).toMatchObject({ paused: false, hasActiveTask: true });
    expect(pausedSave).toMatchObject({ paused: true, hasActiveTask: true });

    await fixtures[2].page.reload();
    await expect(
      fixtures[2].page.getByTestId("workstation-hero"),
    ).toHaveAttribute("data-workstation-phase", "paused");
    expect(pageErrors).toEqual([]);
  } finally {
    await Promise.all(fixtures.map(({ context }) => context.close()));
  }
});
