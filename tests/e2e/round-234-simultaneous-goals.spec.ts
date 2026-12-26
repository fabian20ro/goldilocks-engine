import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const PIN_KEY = "goldilocks-simultaneous-goal-pin-v1";
const PERSONAL_KEY = "goldilocks-personal-goal-v1";

function midgameScenario() {
  let state = createEstablishedScenarioState(234_301);
  state = {
    ...state,
    resources: { ...state.resources, money: 8, reputation: 0.2 },
    jobs: { ...state.jobs, completed: 8 },
  };
  for (const command of [
    { type: "SET_RESEARCH_GOAL", text: "Find the safest useful evidence" },
    { type: "INSPECT_RESEARCH_PROJECT", projectId: "context-reconstruction" },
    { type: "RECRUIT_RESEARCHER", researcherId: "mira-voss" },
    { type: "SET_RESEARCH_TEAM", researcherIds: ["mira-voss"] },
    { type: "START_RESEARCH", projectId: "context-reconstruction" },
  ] as const)
    state = applyCommand(state, command);
  state = applyCommand(state, { type: "QUEUE_JOBS", count: 2 });
  state = tick(state, 0.5);
  return sealSaveRecord({
    ...state,
    resources: { ...state.resources, money: 2 },
  });
}

function completedPersonalScenario() {
  const state = JSON.parse(JSON.stringify(midgameScenario())) as ReturnType<
    typeof midgameScenario
  >;
  return sealSaveRecord({
    ...state,
    resources: { ...state.resources, money: 8 },
  });
}

async function seed(
  page: Page,
  pin: string | null = null,
  scenario = midgameScenario(),
) {
  await page.addInitScript(
    ({ saveKey, serialized, pinKey, pinValue, personalKey }) => {
      if (sessionStorage.getItem("round-234-seeded") === "1") return;
      localStorage.clear();
      localStorage.setItem(saveKey, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(personalKey, "module:adaptive-context");
      if (pinValue) localStorage.setItem(pinKey, pinValue);
      sessionStorage.setItem("round-234-seeded", "1");
    },
    {
      saveKey: SAVE_KEY,
      serialized: JSON.stringify(scenario),
      pinKey: PIN_KEY,
      pinValue: pin,
      personalKey: PERSONAL_KEY,
    },
  );
}

async function assertGoalContainment(page: Page) {
  const report = await page
    .getByTestId("simultaneous-goals")
    .evaluate((node) => {
      const root = node.getBoundingClientRect();
      const cards = [
        ...node.querySelectorAll<HTMLElement>(".simultaneous-goal"),
      ];
      return {
        count: cards.length,
        rootRight: root.right,
        rootBottom: root.bottom,
        viewportWidth: window.innerWidth,
        horizontalOverflow:
          document.documentElement.scrollWidth > window.innerWidth,
        cards: cards.map((card) => {
          const rect = card.getBoundingClientRect();
          const essentials = [
            ...card.querySelectorAll<HTMLElement>(
              ".simultaneous-goal-label, strong, .simultaneous-goal-compact-row",
            ),
          ].map((item) => {
            const itemRect = item.getBoundingClientRect();
            const range = document.createRange();
            range.selectNodeContents(item);
            const rangeRects = [...range.getClientRects()];
            const rangeBottom = Math.max(
              itemRect.bottom,
              ...rangeRects.map((rect) => rect.bottom),
            );
            return {
              left: itemRect.left,
              right: itemRect.right,
              bottom: itemRect.bottom,
              rangeBottom,
              scrollWidth: item.scrollWidth,
              clientWidth: item.clientWidth,
              fontSize: Number.parseFloat(getComputedStyle(item).fontSize),
              compact: item.classList.contains("simultaneous-goal-compact-row"),
            };
          });
          return {
            left: rect.left,
            right: rect.right,
            bottom: rect.bottom,
            essentials,
          };
        }),
      };
    });
  expect(report.count).toBeLessThanOrEqual(3);
  expect(report.horizontalOverflow).toBe(false);
  for (const card of report.cards) {
    expect(card.left).toBeGreaterThanOrEqual(0);
    expect(card.right).toBeLessThanOrEqual(report.viewportWidth + 0.5);
    expect(card.bottom).toBeLessThanOrEqual(report.rootBottom + 0.5);
    for (const essential of card.essentials) {
      expect(essential.left).toBeGreaterThanOrEqual(card.left - 0.5);
      expect(essential.right).toBeLessThanOrEqual(card.right + 0.5);
      expect(essential.bottom).toBeLessThanOrEqual(card.bottom + 0.5);
      expect(essential.rangeBottom).toBeLessThanOrEqual(card.bottom + 0.5);
      expect(essential.scrollWidth).toBeLessThanOrEqual(
        essential.clientWidth + 1,
      );
      if (essential.compact)
        expect(essential.fontSize).toBeGreaterThanOrEqual(11);
    }
  }
}

async function assertMissionRail(page: Page) {
  const report = await page.locator(".mission-card").evaluate((node) => {
    const presentation = node.querySelector<HTMLElement>(
      ".presentation-toggle",
    );
    const objective = node.querySelector<HTMLElement>(
      ":scope > div:first-child strong",
    );
    const bottleneck = node.querySelector<HTMLElement>(".bottleneck");
    const mission = node.getBoundingClientRect();
    const scrollRegion =
      document.querySelector<HTMLElement>(".app-scroll-region");
    const pipeline = document.querySelector<HTMLElement>(".pipeline");
    return {
      missionBottom: mission.bottom,
      presentationTop: presentation?.getBoundingClientRect().top ?? 0,
      presentationBottom: presentation?.getBoundingClientRect().bottom ?? 0,
      objectiveBottom: objective?.getBoundingClientRect().bottom ?? 0,
      bottleneckBottom: bottleneck?.getBoundingClientRect().bottom ?? 0,
      appScrollHeight: scrollRegion?.scrollHeight ?? 0,
      appClientHeight: scrollRegion?.clientHeight ?? 0,
      pipelineScrollHeight: pipeline?.scrollHeight ?? 0,
      pipelineClientHeight: pipeline?.clientHeight ?? 0,
    };
  });
  expect(report.objectiveBottom).toBeLessThanOrEqual(
    report.presentationTop + 1,
  );
  expect(report.bottleneckBottom).toBeLessThanOrEqual(
    report.presentationTop + 1,
  );
  expect(report.presentationBottom).toBeLessThanOrEqual(
    report.missionBottom + 1,
  );
  expect(report.appScrollHeight).toBeLessThanOrEqual(report.appClientHeight);
  expect(report.pipelineScrollHeight).toBeLessThanOrEqual(
    report.pipelineClientHeight,
  );
}

for (const viewport of [
  { width: 320, height: 693 },
  { width: 393, height: 742 },
]) {
  test(`shows three compact live goals without overflow at ${viewport.width}px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await seed(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const strip = page.getByTestId("simultaneous-goals");
    await expect(strip).toBeVisible();
    await expect(strip.locator(".simultaneous-goal")).toHaveCount(3);
    await expect(strip).toContainText("ACTIVE JOB");
    await expect(strip).toContainText("RESEARCH RUN");
    await expect(strip).toContainText("PERSONAL");
    await expect(strip).toContainText("expected");
    await assertGoalContainment(page);
    await assertMissionRail(page);
    await expect(
      page.getByTestId(`simultaneous-goal-personal`),
    ).toHaveAttribute("aria-describedby", /simultaneous-goal-summary-personal/);

    const research = page.getByTestId("simultaneous-goal-research");
    await research.focus();
    await page.keyboard.press("Enter");
    const goalDialog = page.getByRole("dialog");
    await expect(goalDialog).toBeVisible();
    await expect(goalDialog).toContainText("Context Reconstruction");
    await expect(goalDialog).toContainText("Bottleneck");
    await page.getByTestId("simultaneous-goal-pin").click();
    await expect(page.getByTestId("simultaneous-goal-pin")).toHaveText(
      "Unpin goal",
    );
    await expect(
      page.evaluate((key) => localStorage.getItem(key), PIN_KEY),
    ).resolves.toBe("research");
    await page.getByRole("button", { name: "Close info" }).click();

    await page.reload();
    await expect(
      page.evaluate((key) => localStorage.getItem(key), PIN_KEY),
    ).resolves.toBe("research");
    await expect(page.getByTestId("simultaneous-goal-research")).toHaveClass(
      /is-pinned/,
    );
    await assertGoalContainment(page);

    await page.screenshot({
      path: `output/playwright/round-235/simultaneous-goals-${viewport.width}.png`,
      fullPage: true,
    });
  });
}

test("malformed pin is ignored, and 200% text keeps labels inside the deck", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, "future-page");
  await page.goto("/");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  const strip = page.getByTestId("simultaneous-goals");
  await expect(strip).toBeVisible();
  await expect(strip.locator(".simultaneous-goal")).toHaveCount(3);
  await assertGoalContainment(page);
  await assertMissionRail(page);
  await page.screenshot({
    path: "output/playwright/round-235/simultaneous-goals-320-large.png",
    fullPage: true,
  });
  await expect(
    page.evaluate((key) => localStorage.getItem(key), PIN_KEY),
  ).resolves.toBeNull();
});

test("completed personal pins clear from storage while the ready action remains visible", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(
    page,
    "personal:module:adaptive-context",
    completedPersonalScenario(),
  );
  await page.goto("/");

  const personal = page.getByTestId("simultaneous-goal-personal");
  await expect(personal).toBeVisible();
  await expect(personal).not.toHaveClass(/is-pinned/);
  await expect(personal).toContainText("READY");
  await expect(
    page.evaluate((key) => localStorage.getItem(key), PIN_KEY),
  ).resolves.toBeNull();

  await page.reload();
  await expect(page.getByTestId("simultaneous-goal-personal")).toBeVisible();
  await expect(page.getByTestId("simultaneous-goal-personal")).not.toHaveClass(
    /is-pinned/,
  );
  await expect(
    page.evaluate((key) => localStorage.getItem(key), PIN_KEY),
  ).resolves.toBeNull();
  await page.screenshot({
    path: "output/playwright/round-235/simultaneous-goals-completed-unpinned.png",
    fullPage: true,
  });
});
