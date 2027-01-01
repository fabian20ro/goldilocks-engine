import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";

const SAVE_KEY = "goldilocks-simulation-save-v4";

async function seed(page: Page, state: SimulationState, marker: string) {
  await page.addInitScript(
    ({ key, serialized, marker: seedMarker }) => {
      if (sessionStorage.getItem(seedMarker) === "1") return;
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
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

function labState(unlocked: boolean): SimulationState {
  const initial = createInitialState(284_001 + (unlocked ? 1 : 0));
  const pipelines = unlocked
    ? initial.laboratory.pipelines.map((pipeline) => ({
        ...pipeline,
        activeRun: {
          startedAtTick: 0,
          elapsedHours: 0.5,
          expectedDurationHours: 2,
          committedCost: 0.125,
        },
      }))
    : initial.laboratory.pipelines;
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
      pipelines,
      totalOperatingCost: unlocked
        ? 0.125
        : initial.laboratory.totalOperatingCost,
    },
  };
}

function worldState(recognized: boolean): SimulationState {
  const initial = createInitialState(284_010 + (recognized ? 1 : 0));
  return {
    ...initial,
    resources: {
      ...initial.resources,
      reputation: recognized ? 0.2 : 0,
    },
    jobs: {
      ...initial.jobs,
      completed: recognized ? 1 : 0,
    },
    hypeFear: {
      ...initial.hypeFear,
      unlocked: recognized,
    },
  };
}

async function open(page: Page, destination: "Lab" | "World") {
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: destination, exact: true })
    .click();
}

test("Lab lock and live board expose the next requirement visually", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, labState(false), "round-284-lab-lock");
  await open(page, "Lab");

  const board = page.getByTestId("laboratory-unlock-checklist");
  await expect(board).toBeVisible();
  await expect(board).toHaveAttribute(
    "aria-label",
    /Laboratory unlock checklist, 0 of 4 ready/,
  );
  await expect(board.locator("li")).toHaveCount(4);
  await expect(board).toContainText("Bedroom exit");
  await expect(board).toContainText("Research evidence");
  await expect(board).toContainText("First recognition");
  await expect(board).toContainText("Resolved deadline");
  await expect(board.getByText("Next", { exact: true })).toBeVisible();
  const decision = page.getByTestId("destination-decision");
  await expect(decision.locator("summary")).toContainText(
    "Info · decision detail",
  );
  await decision.locator("summary").click();
  await expect(decision).toContainText("Requirement / progress");
  await decision.locator("summary").click();

  await page.reload();
  await open(page, "Lab");
  await expect(page.getByTestId("laboratory-unlock-checklist")).toBeVisible();

  await page.evaluate(
    ({ key, serialized }) => localStorage.setItem(key, serialized),
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(
        sealSaveRecord(labState(true) as unknown as Record<string, unknown>),
      ),
    },
  );
  await page.reload();
  await open(page, "Lab");
  const live = page.getByTestId("laboratory-live-board");
  await expect(live).toBeVisible();
  await expect(live).toContainText("Running reproducibility");
  await expect(live).toContainText("Reserve");
  await expect(live).toContainText("Load risk");
});

test("World recognition and pressure boards preserve the OR gate and live values", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, worldState(false), "round-284-world-lock");
  await open(page, "World");

  const locked = page.getByTestId("world-recognition-checklist");
  await expect(locked).toBeVisible();
  await expect(locked).toHaveAttribute("aria-label", /any one opens World/);
  await expect(locked.locator("li")).toHaveCount(3);
  await expect(locked).toContainText("Accepted delivery");
  await expect(locked).toContainText("Reputation");
  await expect(locked).toContainText("Product release");

  await page.evaluate(
    ({ key, serialized }) => localStorage.setItem(key, serialized),
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(
        sealSaveRecord(worldState(true) as unknown as Record<string, unknown>),
      ),
    },
  );
  await page.reload();
  await open(page, "World");
  const signals = page.getByTestId("world-signal-board");
  await expect(signals).toBeVisible();
  await expect(signals).toContainText("Attention");
  await expect(signals).toContainText("Debt");
  await expect(signals).toContainText("Fear");
  await expect(signals).toContainText("Next signal");
});

test("Lab and World boards stay inside the large-text fixed deck", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, labState(false), "round-284-large-deck");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
    document.documentElement.dataset.textScale = "large";
  });

  for (const [destination, marker] of [
    ["Lab", "round-284-large-lab"],
    ["World", "round-284-large-world"],
  ] as const) {
    if (marker === "round-284-large-world") {
      await page.evaluate(
        ({ key, serialized }) => localStorage.setItem(key, serialized),
        {
          key: SAVE_KEY,
          serialized: JSON.stringify(
            sealSaveRecord(
              worldState(false) as unknown as Record<string, unknown>,
            ),
          ),
        },
      );
      await page.reload();
      await page.evaluate(() => {
        document.documentElement.style.fontSize = "32px";
        document.documentElement.dataset.textScale = "large";
      });
    }
    await open(page, destination);
    const region = page.locator(".app-scroll-region");
    await expect
      .poll(() =>
        region.evaluate((node) => [node.scrollHeight, node.clientHeight]),
      )
      .toEqual([expect.any(Number), expect.any(Number)]);
    const vertical = await region.evaluate(
      (node) => node.scrollHeight - node.clientHeight,
    );
    const horizontal = await page.evaluate(
      () => document.documentElement.scrollWidth - innerWidth,
    );
    const geometry = {
      overflow: vertical,
      horizontal,
    };
    expect(geometry.overflow).toBe(0);
    expect(geometry.horizontal).toBe(0);
    await expect(page.getByTestId("destination-decision")).toBeVisible();
  }
});
