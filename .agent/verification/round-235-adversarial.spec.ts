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

function seededScenario() {
  let state = createEstablishedScenarioState(235_301);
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

async function seed(
  page: Page,
  pin: string | null,
  personal = "module:adaptive-context",
) {
  await page.addInitScript(
    ({ saveKey, save, pinKey, pinValue, personalKey, personal }) => {
      localStorage.clear();
      localStorage.setItem(saveKey, save);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(personalKey, personal);
      if (pinValue) localStorage.setItem(pinKey, pinValue);
    },
    {
      saveKey: SAVE_KEY,
      save: JSON.stringify(seededScenario()),
      pinKey: PIN_KEY,
      pinValue: pin,
      personalKey: PERSONAL_KEY,
      personal,
    },
  );
}

async function assertCardContainment(page: Page) {
  const report = await page
    .getByTestId("simultaneous-goals")
    .evaluate((root) => {
      const cards = [
        ...root.querySelectorAll<HTMLElement>(".simultaneous-goal"),
      ];
      return {
        viewportWidth: window.innerWidth,
        documentWidth: document.documentElement.scrollWidth,
        cards: cards.map((card) => {
          const cardRect = card.getBoundingClientRect();
          const pin = card.querySelector<HTMLElement>(
            ".simultaneous-goal-pin-mark",
          );
          const title = card.querySelector<HTMLElement>("strong");
          const row = card.querySelector<HTMLElement>(
            ".simultaneous-goal-compact-row",
          );
          return {
            card: {
              left: cardRect.left,
              right: cardRect.right,
              height: cardRect.height,
            },
            pin: pin?.getBoundingClientRect() ?? null,
            title: title?.getBoundingClientRect() ?? null,
            row: row?.getBoundingClientRect() ?? null,
            essentialsFit: [title, row].every(
              (element) =>
                element === null ||
                element.scrollWidth <= element.clientWidth + 1,
            ),
          };
        }),
      };
    });
  expect(report.documentWidth).toBeLessThanOrEqual(report.viewportWidth);
  expect(report.cards).toHaveLength(3);
  for (const card of report.cards) {
    expect(card.card.left).toBeGreaterThanOrEqual(0);
    expect(card.card.right).toBeLessThanOrEqual(report.viewportWidth + 0.5);
    expect(card.card.height).toBeGreaterThanOrEqual(44);
    expect(card.essentialsFit).toBe(true);
    if (card.pin && card.title) {
      expect(card.pin.bottom).toBeLessThanOrEqual(card.title.top + 1);
    }
    if (card.pin && card.row) {
      expect(card.pin.bottom).toBeLessThanOrEqual(card.row.top + 1);
    }
  }
}

test("boundary: a pinned goal remains readable at 200% text without pin overlap", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, "research");
  await page.goto("/");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  await expect(page.getByTestId("simultaneous-goal-research")).toHaveClass(
    /is-pinned/,
  );
  await expect(page.getByTestId("simultaneous-goal-research")).toContainText(
    "PIN",
  );
  await assertCardContainment(page);
});

test("lifecycle: replacing the selected personal target clears a stale pin", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, "personal:module:adaptive-context", "hardware:used-gpu");
  await page.goto("/");
  await expect(page.getByTestId("simultaneous-goal-personal")).not.toHaveClass(
    /is-pinned/,
  );
  await expect(page.getByTestId("simultaneous-goal-personal")).toContainText(
    "GPU",
  );
  await expect(
    page.evaluate((key) => localStorage.getItem(key), PIN_KEY),
  ).resolves.toBeNull();
});
