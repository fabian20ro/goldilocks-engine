import { mkdir } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function labState(
  unlocked: boolean,
  fanActive = false,
  multipleFreePipelines = false,
): SimulationState {
  const initial = createInitialState(197_001 + (unlocked ? 1 : 0));
  // The purchase journeys intentionally start funded and expanded. The hard
  // 3.0/3.0 denial remains covered by the dedicated Infrastructure fixture.
  const purchaseInfrastructure = unlocked
    ? {
        ...initial.laboratory.infrastructure!,
        spaceTier: 1,
        totalInvestment: 7,
        lastActionTick: 20,
      }
    : initial.laboratory.infrastructure;
  return {
    ...initial,
    tick: unlocked ? 20 : initial.tick,
    laboratory: {
      ...initial.laboratory,
      unlocked,
      unlockedAtTick: unlocked ? 10 : null,
      scenarioId: "limited-hardware",
      scenarioUnlockIds: unlocked ? ["limited-hardware"] : [],
      scenarioProgress: {
        ...initial.laboratory.scenarioProgress,
        "limited-hardware": unlocked ? 0.4 : 0,
      },
      machines: unlocked
        ? [
            { id: "bench-node", acquiredAtTick: 10 },
            { id: "evidence-rig", acquiredAtTick: 14 },
          ]
        : initial.laboratory.machines,
      pipelines: unlocked
        ? [
            {
              ...initial.laboratory.pipelines[0],
              machineIds: ["bench-node"],
              activeRun: {
                startedAtTick: 15,
                elapsedHours: 0.08,
                expectedDurationHours: 10,
                committedCost: 0.18,
              },
            },
            {
              id: "research",
              machineIds: fanActive ? ["evidence-rig"] : [],
              waitingRuns: 0,
              activeRun: fanActive
                ? {
                    startedAtTick: 16,
                    elapsedHours: 0.12,
                    expectedDurationHours: 0.34,
                    committedCost: 0.22,
                  }
                : null,
              completedRuns: 0,
              failedRuns: 0,
              lastRunTick: null,
            },
            ...(multipleFreePipelines
              ? [
                  {
                    id: "delivery" as const,
                    machineIds: [],
                    waitingRuns: 0,
                    activeRun: null,
                    completedRuns: 0,
                    failedRuns: 0,
                    lastRunTick: null,
                  },
                ]
              : []),
          ]
        : initial.laboratory.pipelines,
      collaboratorIds: [],
      infrastructure: purchaseInfrastructure,
    },
    resources: { ...initial.resources, money: unlocked ? 50 : 20 },
  };
}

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
  await dismissQuickStart(page);
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Lab", exact: true })
    .click();
  await page.getByRole("tab", { name: "Lab room" }).click();
}

test.beforeAll(async () => {
  await mkdir("output/playwright/round-199", { recursive: true });
});

test("laboratory hub reflects locked and active equipment states", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, labState(false), "round-199-locked");
  await expect(
    page.getByRole("heading", { name: "The lab is waiting" }),
  ).toBeVisible();
  await expect(
    page.getByRole("group", { name: "Laboratory equipment" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Parallel Rack, locked/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Enterprise Node, reward locked/ }),
  ).toBeVisible();
  await page.screenshot({
    path: "output/playwright/round-199/lab-locked-393.png",
    animations: "disabled",
  });

  await seed(page, labState(true, true), "round-199-active");
  await expect(
    page.getByRole("heading", { name: "The lab is awake" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Bench Node, reproducibility \d+%/ }),
  ).toBeVisible();
  const activeEvidence = page.getByRole("button", {
    name: /Evidence Rig, research \d+%/,
  });
  await expect(activeEvidence).toBeVisible();
  await expect(activeEvidence).toHaveClass(/is-running/);
  await page.screenshot({
    path: "output/playwright/round-199/lab-active-393.png",
    animations: "disabled",
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(
    page
      .getByRole("button", { name: /Bench Node, reproducibility \d+%/ })
      .locator("svg"),
  ).toHaveCSS("animation-name", "none");
  await activeEvidence.click();
  await expect(
    page.getByRole("heading", { name: "Evidence Rig" }),
  ).toBeVisible();
  const progressValue = await page
    .getByRole("progressbar", { name: "Research Pipeline progress" })
    .evaluate((node) => (node as HTMLProgressElement).value);
  expect(progressValue).toBeGreaterThan(0);
  expect(progressValue).toBeLessThan(1);
  await expect(page.locator(".hub-fan-spin")).toHaveCount(2);
  await page.screenshot({
    path: "output/playwright/round-199/lab-selected-393.png",
    animations: "disabled",
  });
  const info = page.locator(".laboratory-hub-info summary");
  await expect(info).toBeVisible();
  const infoGeometry = await info.evaluate((node) => {
    const box = node.getBoundingClientRect();
    const nav = document
      .querySelector<HTMLElement>(".bottom-nav")
      ?.getBoundingClientRect();
    return { bottom: box.bottom, navTop: nav?.top ?? innerHeight };
  });
  expect(infoGeometry.bottom).toBeLessThanOrEqual(infoGeometry.navTop + 1);
  await page
    .getByRole("button", { name: /Parallel Rack, .*available/ })
    .click();
  const action = page.getByRole("button", { name: /Acquire station/ }).first();
  await expect(action).toBeVisible();
  const geometry = await action.evaluate((node) => {
    const box = node.getBoundingClientRect();
    const nav = document
      .querySelector<HTMLElement>(".bottom-nav")
      ?.getBoundingClientRect();
    return { bottom: box.bottom, navTop: nav?.top ?? innerHeight };
  });
  expect(geometry.bottom).toBeLessThanOrEqual(geometry.navTop + 1);
});

test("laboratory hub stays within portrait bounds and exposes direct assignment", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 693 });
  await seed(page, labState(true), "round-199-320");
  await expect(
    page.getByRole("heading", { name: "The lab is awake" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: /Parallel Rack, .*available/ })
    .click();
  await expect(
    page.getByRole("button", { name: /Acquire station/ }).first(),
  ).toBeVisible();
  const layout = await page.evaluate(() => ({
    width: innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(layout.scrollWidth).toBeLessThanOrEqual(layout.width + 1);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });
  const scaled = await page.evaluate(() => ({
    width: innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(scaled.scrollWidth).toBeLessThanOrEqual(scaled.width + 1);
  await page.screenshot({
    path: "output/playwright/round-199/lab-active-320-large.png",
    animations: "disabled",
  });
});

test("laboratory inspector remains reachable above the nav on a short portrait", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 560 });
  await seed(page, labState(true), "round-199-short");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });
  await page
    .getByRole("button", { name: /Parallel Rack, .*available/ })
    .click();
  const action = page.getByRole("button", { name: /Acquire station/ }).first();
  await expect(action).toBeVisible();
  const geometry = await action.evaluate((node) => {
    const box = node.getBoundingClientRect();
    const nav = document
      .querySelector<HTMLElement>(".bottom-nav")
      ?.getBoundingClientRect();
    return {
      bottom: box.bottom,
      navTop: nav?.top ?? innerHeight,
      viewport: innerHeight,
    };
  });
  expect(geometry.bottom).toBeLessThanOrEqual(geometry.navTop + 1);
  await page.screenshot({
    path: "output/playwright/round-199/lab-short-320-large.png",
    animations: "disabled",
  });
});

test("multiple free pipelines keep assignment controls in the inspector", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page, labState(true, false, true), "round-199-multiple-free");
  await page.getByRole("button", { name: /Evidence Rig, idle/ }).click();
  const assignments = page.getByRole("button", { name: /Assign to/ });
  await expect(assignments).toHaveCount(2);
  const navTop = await page
    .locator(".bottom-nav")
    .evaluate((node) => node.getBoundingClientRect().top);
  for (let index = 0; index < 2; index += 1) {
    const bottom = await assignments
      .nth(index)
      .evaluate((node) => node.getBoundingClientRect().bottom);
    expect(bottom).toBeLessThanOrEqual(navTop + 1);
  }
  await page.screenshot({
    path: "output/playwright/round-199/lab-multiple-free-393.png",
    animations: "disabled",
  });
});
