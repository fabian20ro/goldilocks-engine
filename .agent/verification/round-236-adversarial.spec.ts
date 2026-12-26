import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const TUTORIAL_KEY = "goldilocks-quick-start-dismissed-v1";

function establishedEmptyState() {
  return createEstablishedScenarioState(236_001);
}

function establishedResearchState() {
  let state = createEstablishedScenarioState(236_002);
  state = {
    ...state,
    resources: { ...state.resources, money: 8, reputation: 0.2 },
    jobs: { ...state.jobs, completed: 1, paused: true },
  };
  for (const command of [
    { type: "SET_RESEARCH_GOAL", text: "Find the safest useful evidence" },
    { type: "INSPECT_RESEARCH_PROJECT", projectId: "context-reconstruction" },
    { type: "RECRUIT_RESEARCHER", researcherId: "mira-voss" },
    { type: "SET_RESEARCH_TEAM", researcherIds: ["mira-voss"] },
    { type: "START_RESEARCH", projectId: "context-reconstruction" },
  ] as const)
    state = applyCommand(state, command);
  return sealSaveRecord(state);
}

async function seed(page: Page, state: unknown, onboarding: boolean) {
  await page.addInitScript(
    ({ saveKey, serialized, tutorialKey, onboardingActive }) => {
      localStorage.clear();
      localStorage.setItem(saveKey, serialized);
      if (!onboardingActive) localStorage.setItem(tutorialKey, "true");
    },
    {
      saveKey: SAVE_KEY,
      serialized: JSON.stringify(state),
      tutorialKey: TUTORIAL_KEY,
      onboardingActive: onboarding,
    },
  );
}

async function assertFixedBuildDeck(page: Page, expectedGoalCount: number) {
  const report = await page.evaluate(() => {
    const region = document.querySelector<HTMLElement>(".app-scroll-region");
    const pipeline = document.querySelector<HTMLElement>(".pipeline");
    const mission = document.querySelector<HTMLElement>(".mission-card");
    const nav = document.querySelector<HTMLElement>(".bottom-nav");
    const build = document.querySelector<HTMLElement>(".build-content");
    const controls = [
      ...document.querySelectorAll<HTMLElement>(
        ".build-content .presentation-toggle button, .build-content .pipeline-panel button, .build-content .build-actions button",
      ),
    ].filter((button) => {
      const rect = button.getBoundingClientRect();
      const style = getComputedStyle(button);
      return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden";
    });
    const navTop = nav?.getBoundingClientRect().top ?? window.innerHeight;
    return {
      goalCount: Number(mission?.dataset.goalCount ?? -1),
      onboarding: mission?.classList.contains("onboarding-mission") ?? false,
      appScrollHeight: region?.scrollHeight ?? 0,
      appClientHeight: region?.clientHeight ?? 0,
      pipelineScrollHeight: pipeline?.scrollHeight ?? 0,
      pipelineClientHeight: pipeline?.clientHeight ?? 0,
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
      buildBottom: build?.getBoundingClientRect().bottom ?? 0,
      navTop,
      controls: controls.map((button) => {
        const rect = button.getBoundingClientRect();
        return {
          label:
            button.getAttribute("aria-label") ?? button.textContent?.trim(),
          bottom: rect.bottom,
          height: rect.height,
          top: rect.top,
        };
      }),
    };
  });

  expect(report.goalCount).toBe(expectedGoalCount);
  expect(report.appScrollHeight).toBeLessThanOrEqual(report.appClientHeight);
  expect(report.pipelineScrollHeight).toBeLessThanOrEqual(
    report.pipelineClientHeight,
  );
  expect(report.documentWidth).toBeLessThanOrEqual(report.viewportWidth);
  expect(report.buildBottom).toBeLessThanOrEqual(report.navTop + 1);
  expect(report.controls.length).toBeGreaterThan(0);
  for (const control of report.controls) {
    expect(control.height).toBeGreaterThanOrEqual(44);
    expect(
      control.bottom,
      control.label ?? "unnamed control",
    ).toBeLessThanOrEqual(report.navTop + 1);
  }
}

test("normal 320px zero-goal established state keeps the old fixed deck", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, establishedEmptyState(), false);
  await page.goto("/");
  await expect(page.locator(".mission-card")).not.toHaveClass(
    /onboarding-mission/,
  );
  await assertFixedBuildDeck(page, 0);
});

test("normal 320px one-goal research state keeps the measured pipeline budget", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, establishedResearchState(), false);
  await page.goto("/");
  await expect(page.getByTestId("simultaneous-goals")).toHaveCount(1);
  await assertFixedBuildDeck(page, 1);
});

test("320px onboarding retains its compact mission boundary without goals", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, createInitialState(236_003), true);
  await page.goto("/");
  await expect(page.locator(".mission-card")).toHaveClass(/onboarding-mission/);
  await assertFixedBuildDeck(page, 0);
});

test("393px one-goal deck remains fixed after reduced-motion and reload", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, establishedResearchState(), false);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await assertFixedBuildDeck(page, 1);
  await page.reload();
  await assertFixedBuildDeck(page, 1);
});
