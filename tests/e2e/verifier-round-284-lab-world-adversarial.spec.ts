import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function labState(unlocked: boolean): SimulationState {
  const initial = createInitialState(284_101 + (unlocked ? 1 : 0));
  return {
    ...initial,
    laboratory: {
      ...initial.laboratory,
      unlocked,
      unlockedAtTick: unlocked ? 0 : null,
      scenarioId: "limited-hardware",
      scenarioUnlockIds: unlocked ? ["limited-hardware"] : [],
      scenarioProgress: {
        ...initial.laboratory.scenarioProgress,
        ...(unlocked ? { "limited-hardware": 1 } : {}),
      },
      totalOperatingCost: unlocked
        ? 0.125
        : initial.laboratory.totalOperatingCost,
      pipelines: unlocked
        ? initial.laboratory.pipelines.map((pipeline) => ({
            ...pipeline,
            activeRun: {
              startedAtTick: 0,
              elapsedHours: 0.5,
              expectedDurationHours: 2,
              committedCost: 0.125,
            },
          }))
        : initial.laboratory.pipelines,
    },
  };
}

function worldState(recognized: boolean): SimulationState {
  const initial = createInitialState(284_111 + (recognized ? 1 : 0));
  return {
    ...initial,
    resources: {
      ...initial.resources,
      reputation: recognized ? 0.2 : 0,
    },
    jobs: { ...initial.jobs, completed: recognized ? 1 : 0 },
    hypeFear: { ...initial.hypeFear, unlocked: recognized },
  };
}

async function seed(page: Page, state: SimulationState, marker: string) {
  await page.addInitScript(
    ({ key, serialized, marker: seedMarker }) => {
      if (sessionStorage.getItem(seedMarker) === "1") return;
      localStorage.setItem(key, serialized);
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      sessionStorage.setItem(seedMarker, "1");
    },
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(
        sealSaveRecord(state as unknown as Record<string, unknown>),
      ),
      marker,
    },
  );
  await page.goto("/");
}

async function open(page: Page, destination: "Lab" | "World") {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: destination, exact: true })
    .click();
}

async function setLargeText(page: Page) {
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });
  await page.waitForTimeout(50);
}

async function assertDeckGeometry(page: Page, boardSelector: string) {
  const geometry = await page.evaluate((selector) => {
    const region = document.querySelector<HTMLElement>(".app-scroll-region");
    const nav = document.querySelector<HTMLElement>(
      'nav[aria-label="Primary"]',
    );
    const board = document.querySelector<HTMLElement>(selector);
    const summary = document.querySelector<HTMLElement>(
      ".destination-decision-details > summary",
    );
    const rect = (element: HTMLElement | null) => {
      const box = element?.getBoundingClientRect();
      return box
        ? {
            top: box.top,
            right: box.right,
            bottom: box.bottom,
            height: box.height,
          }
        : null;
    };
    return {
      viewport: { width: innerWidth, height: innerHeight },
      document: {
        width: document.documentElement.scrollWidth,
        height: document.documentElement.scrollHeight,
      },
      region: region
        ? {
            clientHeight: region.clientHeight,
            scrollHeight: region.scrollHeight,
          }
        : null,
      nav: rect(nav),
      board: rect(board),
      summary: rect(summary),
      tabs: [...document.querySelectorAll<HTMLElement>('[role="tab"]')].map(
        rect,
      ),
    };
  }, boardSelector);

  expect(geometry.document.width).toBeLessThanOrEqual(geometry.viewport.width);
  expect(geometry.document.height).toBeLessThanOrEqual(
    geometry.viewport.height + 1,
  );
  expect(geometry.region?.scrollHeight).toBeLessThanOrEqual(
    (geometry.region?.clientHeight ?? 0) + 1,
  );
  expect(geometry.summary?.height ?? 0).toBeGreaterThanOrEqual(44);
  expect(geometry.nav).not.toBeNull();
  expect(geometry.board).not.toBeNull();
  expect(geometry.board!.right).toBeLessThanOrEqual(
    geometry.viewport.width + 1,
  );
  expect(geometry.board!.bottom).toBeLessThanOrEqual(geometry.nav!.top + 1);
  for (const tab of geometry.tabs) {
    expect(tab?.height ?? 0).toBeGreaterThanOrEqual(44);
  }
}

test("Lab and World preserve fixed-deck geometry and disclosure hit areas across portrait text scales", async ({
  page,
}) => {
  for (const width of [320, 393]) {
    for (const large of [false, true]) {
      await page.setViewportSize({ width, height: width === 320 ? 693 : 742 });
      await seed(
        page,
        labState(false),
        `round-284-adversarial-lab-${width}-${large}`,
      );
      if (large) await setLargeText(page);
      await open(page, "Lab");
      await expect(
        page.getByTestId("laboratory-unlock-checklist"),
      ).toBeVisible();
      await assertDeckGeometry(
        page,
        '[data-testid="laboratory-unlock-checklist"]',
      );

      await page.evaluate(
        ({ key, serialized }) => localStorage.setItem(key, serialized),
        {
          key: SAVE_KEY,
          serialized: JSON.stringify(
            sealSaveRecord(
              labState(true) as unknown as Record<string, unknown>,
            ),
          ),
        },
      );
      await page.reload();
      if (large) await setLargeText(page);
      await open(page, "Lab");
      await expect(page.getByTestId("laboratory-live-board")).toBeVisible();
      await assertDeckGeometry(page, '[data-testid="laboratory-live-board"]');

      await seed(
        page,
        worldState(false),
        `round-284-adversarial-world-${width}-${large}`,
      );
      if (large) await setLargeText(page);
      await open(page, "World");
      await expect(
        page.getByTestId("world-recognition-checklist"),
      ).toBeVisible();
      await assertDeckGeometry(
        page,
        '[data-testid="world-recognition-checklist"]',
      );

      await page.evaluate(
        ({ key, serialized }) => localStorage.setItem(key, serialized),
        {
          key: SAVE_KEY,
          serialized: JSON.stringify(
            sealSaveRecord(
              worldState(true) as unknown as Record<string, unknown>,
            ),
          ),
        },
      );
      await page.reload();
      if (large) await setLargeText(page);
      await open(page, "World");
      await expect(page.getByTestId("world-signal-board")).toBeVisible();
      await expect(page.locator('[role="meter"]')).toHaveCount(3);
      await assertDeckGeometry(page, '[data-testid="world-signal-board"]');
    }
  }
});

test("Lab and World visual boards expose state semantics without clipped text", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, worldState(true), "round-284-adversarial-semantics");
  await open(page, "World");
  const signalBoard = page.getByTestId("world-signal-board");
  await expect(signalBoard).toContainText("Attention");
  await expect(signalBoard).toContainText("Debt");
  await expect(signalBoard).toContainText("Fear");
  for (const meter of await signalBoard.locator('[role="meter"]').all()) {
    await expect(meter).toHaveAttribute("aria-valuemin", "0");
    await expect(meter).toHaveAttribute("aria-valuemax", "100");
    const now = Number(await meter.getAttribute("aria-valuenow"));
    expect(now).toBeGreaterThanOrEqual(0);
    expect(now).toBeLessThanOrEqual(100);
  }

  await seed(page, labState(false), "round-284-adversarial-semantics-lab");
  await open(page, "Lab");
  const checklist = page.getByTestId("laboratory-unlock-checklist");
  await expect(checklist).toHaveAttribute(
    "aria-label",
    /Laboratory unlock checklist, 0 of 4 ready/,
  );
  await expect(checklist.locator("li")).toHaveCount(4);
  await expect(checklist).toContainText("Bedroom exit");
  await expect(checklist).toContainText("Research evidence");
  await expect(checklist).toContainText("First recognition");
  await expect(checklist).toContainText("Resolved deadline");
});
