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

async function setLargeText(page: Page) {
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
    document.documentElement.dataset.textScale = "large";
  });
}

async function assertCareerCastChrome(page: Page) {
  const geometry = await page.evaluate(() => {
    const region = document.querySelector<HTMLElement>(".app-scroll-region");
    const main = document.querySelector<HTMLElement>(".main-content");
    const nav = document.querySelector<HTMLElement>(".bottom-nav");
    const summary = [...document.querySelectorAll("summary")].find((item) =>
      item.textContent?.includes("People & active rivals"),
    );
    const box = summary?.getBoundingClientRect();
    const navTop = nav?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY;
    const castTrigger = document.querySelector<HTMLElement>(
      ".career-rival-header-tools > .cast-rivalry-disclosure > summary",
    );
    const cue = document.querySelector<HTMLElement>(".rival-event-cue");
    const cueText = cue?.querySelector<HTMLElement>("p");
    const opportunity = document.querySelector<HTMLElement>(
      ".opportunity-trigger",
    );
    const headingLabel = document.querySelector<HTMLElement>(
      ".surface-pager-heading > .eyebrow",
    );
    const headingCount = document.querySelector<HTMLElement>(
      ".surface-pager-count",
    );
    const intersects = (first: DOMRect, second: DOMRect) =>
      first.left < second.right &&
      first.right > second.left &&
      first.top < second.bottom &&
      first.bottom > second.top;
    const isHit = (element: HTMLElement | null) => {
      if (!element) return false;
      const target = element.getBoundingClientRect();
      const point = document.elementFromPoint(
        target.left + target.width / 2,
        target.top + target.height / 2,
      );
      return Boolean(point && (point === element || element.contains(point)));
    };
    const triggerHit = box
      ? document.elementFromPoint(
          box.left + box.width / 2,
          box.top + box.height / 2,
        )
      : null;
    return {
      appScrollLeft: region?.scrollLeft ?? Number.POSITIVE_INFINITY,
      mainScrollLeft: main?.scrollLeft ?? Number.POSITIVE_INFINITY,
      regionOverflow: region
        ? region.scrollHeight - region.clientHeight
        : Number.POSITIVE_INFINITY,
      documentOverflow: document.documentElement.scrollWidth - innerWidth,
      triggerWidth: box?.width ?? 0,
      triggerHeight: box?.height ?? 0,
      triggerContained: Boolean(
        box &&
          box.left >= -1 &&
          box.right <= innerWidth + 1 &&
          box.top >= -1 &&
          box.bottom <= navTop + 1,
      ),
      triggerHit: Boolean(
        triggerHit && triggerHit.closest("summary") === summary,
      ),
      cueText: cueText?.textContent?.trim() ?? "",
      cueFits: cueText ? cueText.scrollWidth <= cueText.clientWidth : false,
      castCueOverlap:
        cue && castTrigger
          ? intersects(
              cue.getBoundingClientRect(),
              castTrigger.getBoundingClientRect(),
            )
          : true,
      castOpportunityOverlap:
        castTrigger && opportunity
          ? intersects(
              castTrigger.getBoundingClientRect(),
              opportunity.getBoundingClientRect(),
            )
          : true,
      castHeadingOverlap:
        castTrigger && headingCount
          ? intersects(
              castTrigger.getBoundingClientRect(),
              headingCount.getBoundingClientRect(),
            )
          : true,
      cueHeadingOverlap:
        cue && headingLabel
          ? intersects(
              cue.getBoundingClientRect(),
              headingLabel.getBoundingClientRect(),
            )
          : true,
      castHit: isHit(castTrigger),
      opportunityHit: isHit(opportunity),
    };
  });
  expect(geometry.appScrollLeft).toBe(0);
  expect(geometry.mainScrollLeft).toBe(0);
  expect(geometry.regionOverflow).toBeLessThanOrEqual(0);
  expect(geometry.documentOverflow).toBeLessThanOrEqual(0);
  expect(geometry.triggerWidth).toBeGreaterThanOrEqual(44);
  expect(geometry.triggerHeight).toBeGreaterThanOrEqual(44);
  expect(geometry.triggerContained).toBe(true);
  expect(geometry.triggerHit).toBe(true);
  expect(geometry.cueText).toBe("Oren 70 · You 74");
  expect(geometry.cueFits).toBe(true);
  expect(geometry.castCueOverlap).toBe(false);
  expect(geometry.castOpportunityOverlap).toBe(false);
  expect(geometry.castHeadingOverlap).toBe(false);
  expect(geometry.cueHeadingOverlap).toBe(false);
  expect(geometry.castHit).toBe(true);
  expect(geometry.opportunityHit).toBe(true);
}

async function assertBoardGeometry(page: Page) {
  const geometry = await page.evaluate(() => {
    const bottomNav = document.querySelector<HTMLElement>(".bottom-nav");
    const navTop =
      bottomNav?.getBoundingClientRect().top ?? Number.POSITIVE_INFINITY;
    const selectors = [
      ...[
        "mara-client",
        "oren-rival",
        "ivo-researcher",
        "sana-creator",
        "celia-maintainer",
      ].map((id) => `[data-testid="cast-member-${id}"]`),
      '[data-testid="cast-member-detail"]',
      '[data-testid="active-rival-grid"]',
      '[data-testid="active-rival-oren-rival"]',
    ];
    return selectors.map((selector) => {
      const element = document.querySelector<HTMLElement>(selector);
      if (!element)
        return { selector, missing: true, withinRail: false, hit: false };
      const rect = element.getBoundingClientRect();
      const point = document.elementFromPoint(
        rect.left + rect.width / 2,
        rect.top + rect.height / 2,
      );
      return {
        selector,
        missing: false,
        withinRail: rect.bottom <= navTop + 1,
        hit: Boolean(point?.closest(selector)),
        bottom: rect.bottom,
      };
    });
  });
  expect(
    geometry.every((item) => !item.missing && item.withinRail && item.hit),
  ).toBe(true);
  const horizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(horizontalOverflow).toBeLessThanOrEqual(0);
}

test.beforeAll(async () => {
  await mkdir(CAPTURE_DIR, { recursive: true });
});

test("shows the cast, remembered branch, and one selected comparison lane", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page);
  await page.getByRole("button", { name: "Career", exact: true }).click();
  const castSummary = page
    .locator("summary")
    .filter({ hasText: "People & active rivals" })
    .first();
  await expect(castSummary).toBeVisible();
  await assertCareerCastChrome(page);
  await page.screenshot({
    path: `${CAPTURE_DIR}/cast-rival-board-393-closed.png`,
    animations: "disabled",
  });
  await castSummary.click();
  await assertCareerCastChrome(page);

  await expect(page.getByTestId("cast-rivalry-panel")).toBeVisible();
  await expect(page.getByTestId("rival-event-cue")).toBeVisible();
  await expect(page.getByTestId("rival-event-cue")).toHaveAttribute(
    "aria-label",
    /Cup round 1/,
  );
  await expect(page.getByTestId("rival-event-oren-cup")).toContainText(
    "Oren 70 · You 74",
  );
  await expect(page.getByTestId("rival-event-cue")).not.toContainText(
    "Rivals moved",
  );
  await expect(page.getByTestId("cast-member-oren-rival")).toContainText(
    "Oren",
  );
  await expect(page.getByTestId("cast-member-detail")).toContainText("Oren");
  await expect(page.getByTestId("active-rival-oren-rival")).toContainText(
    "You",
  );
  await expect(page.getByTestId("active-rival-grid")).toContainText("You lead");
  await assertBoardGeometry(page);

  await page.getByTestId("cast-member-sana-creator").click();
  await expect(page.getByTestId("active-rival-sana-creator")).toBeVisible();
  await expect(page.getByTestId("active-rival-oren-rival")).not.toBeVisible();
  await page.screenshot({
    path: `${CAPTURE_DIR}/cast-rival-board-sana-393.png`,
    animations: "disabled",
  });
  await page.getByTestId("cast-member-oren-rival").click();
  await expect(page.getByTestId("active-rival-oren-rival")).toBeVisible();

  await page.screenshot({
    path: `${CAPTURE_DIR}/cast-rival-board-393.png`,
    animations: "disabled",
  });

  await page.getByTestId("cast-member-ivo-researcher").click();
  await expect(page.getByTestId("cast-member-detail")).toContainText("Ivo");
  await page.screenshot({
    path: `${CAPTURE_DIR}/cast-rival-board-ivo-393.png`,
    animations: "disabled",
  });
  await page.getByText("Info · next move").click();
  await expect(page.getByTestId("active-rival-oren-rival")).toContainText(
    "open branch",
  );
  await assertBoardGeometry(page);
  await castSummary.click();
  await expect(page.getByTestId("cast-rivalry-panel")).toBeHidden();
  await assertCareerCastChrome(page);
  await page.locator('button[data-surface-label="Evening"]').click();
  await expect(page.getByTestId("career-unallocated")).toBeVisible();
  await expect(page.getByTestId("cast-rivalry-panel")).toBeHidden();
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
  await setLargeText(page);
  await page.getByRole("button", { name: "Career", exact: true }).click();
  const castSummary = page
    .locator("summary")
    .filter({ hasText: "People & active rivals" })
    .first();
  await expect(castSummary).toBeVisible();
  await assertCareerCastChrome(page);
  await page.screenshot({
    path: `${CAPTURE_DIR}/cast-rival-board-320-large-closed.png`,
    animations: "disabled",
  });
  await castSummary.click();
  await assertCareerCastChrome(page);
  await expect(page.getByTestId("cast-rivalry-panel")).toBeVisible();
  await expect(page.getByTestId("rival-event-cue")).toBeVisible();
  await expect(page.getByTestId("active-rival-grid")).toBeVisible();
  await assertBoardGeometry(page);
  await page.getByText("Info · next move").click();
  await expect(page.getByTestId("active-rival-oren-rival")).toContainText(
    "evaluated entry",
  );
  await assertBoardGeometry(page);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  await page.reload();
  await setLargeText(page);
  await page.getByRole("button", { name: "Career", exact: true }).click();
  const reloadedCastSummary = page
    .locator("summary")
    .filter({ hasText: "People & active rivals" })
    .first();
  await expect(reloadedCastSummary).toBeVisible();
  await assertCareerCastChrome(page);
  await reloadedCastSummary.click();
  await assertCareerCastChrome(page);
  await expect(page.getByTestId("cast-member-oren-rival")).toBeVisible();
  await assertBoardGeometry(page);
  await page.screenshot({
    path: `${CAPTURE_DIR}/cast-rival-board-320-large.png`,
    animations: "disabled",
  });
});
