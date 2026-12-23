import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function unlockedRoomState(): SimulationState {
  const initial = createInitialState(200_001);
  // The explicit acquisition assertion needs a funded, expanded rack. The
  // no-space path remains a separate full-rack Infrastructure fixture.
  const purchaseInfrastructure = {
    ...initial.laboratory.infrastructure!,
    spaceTier: 1,
    totalInvestment: 7,
    lastActionTick: 20,
  };
  return {
    ...initial,
    tick: 20,
    laboratory: {
      ...initial.laboratory,
      unlocked: true,
      unlockedAtTick: 10,
      scenarioId: "limited-hardware",
      scenarioUnlockIds: ["limited-hardware"],
      machines: [
        { id: "bench-node", acquiredAtTick: 10 },
        { id: "evidence-rig", acquiredAtTick: 14 },
      ],
      pipelines: [
        {
          ...initial.laboratory.pipelines[0],
          machineIds: ["bench-node"],
          activeRun: {
            startedAtTick: 15,
            elapsedHours: 0.08,
            expectedDurationHours: 0.28,
            committedCost: 0.18,
          },
        },
        {
          id: "research",
          machineIds: [],
          waitingRuns: 0,
          activeRun: null,
          completedRuns: 0,
          failedRuns: 0,
          lastRunTick: null,
        },
      ],
      collaboratorIds: [],
      infrastructure: purchaseInfrastructure,
    },
    resources: { ...initial.resources, money: 50 },
  };
}

async function openRoom(page: Page, state?: SimulationState): Promise<void> {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      if (serialized) localStorage.setItem(key, serialized);
    },
    {
      key: SAVE_KEY,
      serialized: state
        ? JSON.stringify(
            sealSaveRecord(state as unknown as Record<string, unknown>),
          )
        : null,
    },
  );
  await page.setViewportSize({ width: 320, height: 693 });
  await page.goto("/");
  await dismissQuickStart(page);
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Lab", exact: true })
    .click();
  await page.getByRole("tab", { name: "Lab room" }).click();
}

test("Lab room keeps one accessible name at 320px and large text", async ({
  page,
}) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await openRoom(page);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });

  const roomTab = page.getByRole("tab", { name: "Lab room" });
  await expect(roomTab).toHaveAttribute("aria-label", "Lab room");
  await expect(roomTab).toHaveAttribute("title", "Lab room");
  await expect(roomTab).toHaveAttribute("data-surface-label", "Lab room");
  await expect(
    page.getByRole("tab", { name: "Laboratory section 2" }),
  ).toHaveCount(0);

  const geometry = await page.evaluate(() => {
    const stations = Array.from(
      document.querySelectorAll<HTMLElement>(".laboratory-hub-station"),
    ).map((node) => {
      const box = node.getBoundingClientRect();
      return {
        left: box.left,
        right: box.right,
        top: box.top,
        bottom: box.bottom,
        width: box.width,
        height: box.height,
      };
    });
    const overlap = stations.some((a, index) =>
      stations
        .slice(index + 1)
        .some(
          (b) =>
            Math.max(a.left, b.left) < Math.min(a.right, b.right) &&
            Math.max(a.top, b.top) < Math.min(a.bottom, b.bottom),
        ),
    );
    return {
      overlap,
      stations,
      scrollWidth: document.documentElement.scrollWidth,
      width: innerWidth,
    };
  });
  expect(geometry.overlap).toBe(false);
  expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.width + 1);
  for (const station of geometry.stations) {
    expect(station.width).toBeGreaterThanOrEqual(44);
    expect(station.height).toBeGreaterThanOrEqual(44);
  }
  expect(pageErrors).toEqual([]);
});

test("selecting a station does not spend until the explicit acquire action", async ({
  page,
}) => {
  await openRoom(page, unlockedRoomState());
  await page
    .getByRole("button", { name: /Parallel Rack, .*available/ })
    .click();
  await expect(
    page.getByRole("heading", { name: "Parallel Rack" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Acquire station/ }),
  ).toBeVisible();
  const before = await page.evaluate((key) => {
    const state = JSON.parse(localStorage.getItem(key) ?? "null") as {
      resources?: { money?: number };
    };
    return state.resources?.money;
  }, SAVE_KEY);
  expect(before).toBe(50);
  await page.getByRole("button", { name: /Acquire station/ }).click();
  await expect(page.getByText(/Owned|ONLINE|OFFLINE/).first()).toBeVisible();
});
