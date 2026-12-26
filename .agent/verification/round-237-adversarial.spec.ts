import { expect, test, type Page } from "@playwright/test";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSaveRecord,
  tick,
} from "../../src/simulation/engine";

const SAVE_KEY = "goldilocks-simulation-save-v4";
const TUTORIAL_KEY = "goldilocks-quick-start-dismissed-v1";
const PIN_KEY = "goldilocks-simultaneous-goal-pin-v1";
const PERSONAL_KEY = "goldilocks-personal-goal-v1";

function allGoalsState() {
  let state = createEstablishedScenarioState(237_001);
  state = {
    ...state,
    resources: { ...state.resources, money: 2, reputation: 0.2 },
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
  return sealSaveRecord(tick(state, 0.5));
}

async function seed(
  page: Page,
  save: unknown,
  pin: string | null = null,
  personal = "module:adaptive-context",
) {
  await page.addInitScript(
    ({ saveKey, serialized, tutorialKey, pinKey, pinValue, personalKey }) => {
      localStorage.clear();
      localStorage.setItem(saveKey, serialized);
      localStorage.setItem(tutorialKey, "true");
      localStorage.setItem(personalKey, "module:adaptive-context");
      if (pinValue !== null) localStorage.setItem(pinKey, pinValue);
    },
    {
      saveKey: SAVE_KEY,
      serialized: JSON.stringify(save),
      tutorialKey: TUTORIAL_KEY,
      pinKey: PIN_KEY,
      pinValue: pin,
      personalKey: PERSONAL_KEY,
      personal,
    },
  );
}

async function assertDeck(page: Page, expectedGoals: number) {
  const report = await page.evaluate(() => {
    const region = document.querySelector<HTMLElement>(".app-scroll-region");
    const pipeline = document.querySelector<HTMLElement>(".pipeline");
    const mission = document.querySelector<HTMLElement>(".mission-card");
    const nav = document.querySelector<HTMLElement>(".bottom-nav");
    const build = document.querySelector<HTMLElement>(".build-content");
    const cards = [
      ...document.querySelectorAll<HTMLElement>(
        ".simultaneous-goal[data-testid]",
      ),
    ];
    const ranges = cards.flatMap((card) => {
      const cardRect = card.getBoundingClientRect();
      return [
        ...card.querySelectorAll<HTMLElement>(
          ".simultaneous-goal-label, strong, .simultaneous-goal-compact-row",
        ),
      ].map((element) => {
        const elementRect = element.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(element);
        const rects = [...range.getClientRects()];
        return {
          cardBottom: cardRect.bottom,
          cardLeft: cardRect.left,
          cardRight: cardRect.right,
          bottom: Math.max(
            elementRect.bottom,
            ...rects.map((rect) => rect.bottom),
          ),
          left: Math.min(elementRect.left, ...rects.map((rect) => rect.left)),
          right: Math.max(
            elementRect.right,
            ...rects.map((rect) => rect.right),
          ),
        };
      });
    });
    const controls = [
      ...document.querySelectorAll<HTMLElement>(
        ".build-content .presentation-toggle button, .build-content .pipeline-panel button, .build-content .build-actions button",
      ),
    ].filter((button) => {
      const style = getComputedStyle(button);
      const rect = button.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && style.visibility !== "hidden";
    });
    const navTop = nav?.getBoundingClientRect().top ?? window.innerHeight;
    return {
      goalCount: Number(mission?.dataset.goalCount ?? -1),
      appScrollHeight: region?.scrollHeight ?? 0,
      appClientHeight: region?.clientHeight ?? 0,
      pipelineScrollHeight: pipeline?.scrollHeight ?? 0,
      pipelineClientHeight: pipeline?.clientHeight ?? 0,
      documentWidth: document.documentElement.scrollWidth,
      viewportWidth: window.innerWidth,
      buildBottom: build?.getBoundingClientRect().bottom ?? 0,
      navTop,
      cards: cards.map((card) => {
        const rect = card.getBoundingClientRect();
        return {
          left: rect.left,
          right: rect.right,
          bottom: rect.bottom,
          height: rect.height,
        };
      }),
      ranges,
      controls: controls.map((button) => {
        const rect = button.getBoundingClientRect();
        return {
          bottom: rect.bottom,
          height: rect.height,
          label: button.textContent?.trim(),
        };
      }),
    };
  });

  expect(report.goalCount).toBe(expectedGoals);
  expect(report.documentWidth).toBeLessThanOrEqual(report.viewportWidth);
  expect(report.appScrollHeight).toBeLessThanOrEqual(report.appClientHeight);
  expect(report.pipelineScrollHeight).toBeLessThanOrEqual(
    report.pipelineClientHeight,
  );
  expect(report.buildBottom).toBeLessThanOrEqual(report.navTop + 1);
  expect(report.cards).toHaveLength(expectedGoals);
  for (const card of report.cards) {
    expect(card.left).toBeGreaterThanOrEqual(-0.5);
    expect(card.right).toBeLessThanOrEqual(report.viewportWidth + 0.5);
    expect(card.height).toBeGreaterThanOrEqual(44);
  }
  for (const range of report.ranges) {
    expect(range.left).toBeGreaterThanOrEqual(range.cardLeft - 0.5);
    expect(range.right).toBeLessThanOrEqual(range.cardRight + 0.5);
    expect(range.bottom).toBeLessThanOrEqual(range.cardBottom + 0.5);
  }
  for (const control of report.controls) {
    expect(
      control.height,
      control.label ?? "unnamed control",
    ).toBeGreaterThanOrEqual(44);
    expect(
      control.bottom,
      control.label ?? "unnamed control",
    ).toBeLessThanOrEqual(report.navTop + 1);
  }
}

test("three-goal rail stays contained at normal and 200% text", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") pageErrors.push(message.text());
  });
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, allGoalsState());
  await page.goto("/");
  await assertDeck(page, 3);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  await assertDeck(page, 3);
  expect(pageErrors).toEqual([]);
});

test("malformed pin recovery and storage failure never touch the simulation save", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, allGoalsState(), "personal");
  await page.goto("/");
  await expect(page.getByTestId("simultaneous-goals")).toBeVisible();
  await expect(page.getByTestId("simultaneous-goal-personal")).not.toHaveClass(
    /is-pinned/,
  );
  await expect(
    page.evaluate((key) => localStorage.getItem(key), PIN_KEY),
  ).resolves.toBeNull();
  const before = await page.evaluate(
    (key) => localStorage.getItem(key),
    SAVE_KEY,
  );
  await page.getByTestId("simultaneous-goal-research").click();
  const infoBounds = await page.evaluate(() => {
    const dialog = document.querySelector<HTMLElement>(
      ".simultaneous-goal-detail",
    );
    const nav = document.querySelector<HTMLElement>(".bottom-nav");
    const actions = [
      ...document.querySelectorAll<HTMLElement>(
        ".simultaneous-goal-detail-actions button",
      ),
    ];
    return {
      dialogBottom: dialog?.getBoundingClientRect().bottom ?? Infinity,
      navTop: nav?.getBoundingClientRect().top ?? 0,
      actions: actions.map((action) => {
        const rect = action.getBoundingClientRect();
        return { bottom: rect.bottom, height: rect.height };
      }),
    };
  });
  expect(infoBounds.dialogBottom).toBeLessThanOrEqual(infoBounds.navTop + 1);
  for (const action of infoBounds.actions) {
    expect(action.height).toBeGreaterThanOrEqual(44);
    expect(action.bottom).toBeLessThanOrEqual(infoBounds.navTop + 1);
  }
  await page.evaluate(() => {
    Storage.prototype.setItem = function setItem() {
      throw new DOMException("blocked", "QuotaExceededError");
    };
    Storage.prototype.removeItem = function removeItem() {
      throw new DOMException("blocked", "QuotaExceededError");
    };
  });
  await page.getByTestId("simultaneous-goal-pin").click();
  await expect(
    page.evaluate((key) => localStorage.getItem(key), SAVE_KEY),
  ).resolves.toBe(before);
  await expect(page.getByTestId("simultaneous-goal-research")).toHaveClass(
    /is-pinned/,
  );
  await page.getByRole("button", { name: "Close info" }).click();
  await assertDeck(page, 3);
});

test("pin, resize, reload, and return to 320px preserve the same goal state", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, allGoalsState(), "research");
  await page.goto("/");
  await expect(page.getByTestId("simultaneous-goal-research")).toHaveClass(
    /is-pinned/,
  );
  await assertDeck(page, 3);
  await page.setViewportSize({ width: 393, height: 742 });
  await assertDeck(page, 3);
  await page.setViewportSize({ width: 320, height: 693 });
  await page.reload();
  await expect(page.getByTestId("simultaneous-goal-research")).toHaveClass(
    /is-pinned/,
  );
  await assertDeck(page, 3);
});
