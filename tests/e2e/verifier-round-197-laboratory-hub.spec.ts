import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function establishedLabState(): SimulationState {
  const initial = createInitialState(197_901);
  return {
    ...initial,
    tick: 20,
    laboratory: {
      ...initial.laboratory,
      unlocked: true,
      unlockedAtTick: 10,
      scenarioId: "limited-hardware",
      scenarioUnlockIds: ["limited-hardware"],
      scenarioProgress: {
        ...initial.laboratory.scenarioProgress,
        "limited-hardware": 0.4,
      },
      machines: [{ id: "bench-node", acquiredAtTick: 10 }],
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
    },
    resources: { ...initial.resources, money: 20 },
  };
}

async function openHub(page: Page) {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
    },
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(
        sealSaveRecord(
          establishedLabState() as unknown as Record<string, unknown>,
        ),
      ),
    },
  );
  await page.setViewportSize({ width: 320, height: 693 });
  await page.goto("/");
  await dismissQuickStart(page);
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Lab", exact: true })
    .click();
  await page.getByRole("tab", { name: "Laboratory section 2" }).click();
  await expect(
    page.getByRole("heading", { name: "The lab is awake" }),
  ).toBeVisible();
}

test("large portrait station hit targets remain distinct and inspectable", async ({
  page,
}) => {
  await openHub(page);
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });
  const geometry = await page.locator(".laboratory-hub").evaluate((hub) => {
    const scene = hub
      .querySelector<HTMLElement>(".laboratory-hub-scene")!
      .getBoundingClientRect();
    const stations = [
      ...hub.querySelectorAll<HTMLElement>(".laboratory-hub-station"),
    ].map((element) => {
      const box = element.getBoundingClientRect();
      return {
        label: element.innerText,
        left: box.left,
        right: box.right,
        top: box.top,
        bottom: box.bottom,
        width: box.width,
        height: box.height,
      };
    });
    const overlaps = stations.flatMap((a, index) =>
      stations
        .slice(index + 1)
        .filter(
          (b) =>
            a.left < b.right &&
            a.right > b.left &&
            a.top < b.bottom &&
            a.bottom > b.top,
        )
        .map((b) => [a.label, b.label]),
    );
    return {
      viewportWidth: innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      scene: {
        left: scene.left,
        right: scene.right,
        top: scene.top,
        bottom: scene.bottom,
      },
      stations,
      overlaps,
    };
  });
  expect(geometry.scrollWidth).toBeLessThanOrEqual(geometry.viewportWidth + 1);
  expect(geometry.overlaps, JSON.stringify(geometry, null, 2)).toEqual([]);
  for (const station of geometry.stations) {
    expect(station.left).toBeGreaterThanOrEqual(geometry.scene.left);
    expect(station.right).toBeLessThanOrEqual(geometry.scene.right);
    expect(station.top).toBeGreaterThanOrEqual(geometry.scene.top);
    expect(station.bottom).toBeLessThanOrEqual(geometry.scene.bottom);
    expect(station.width).toBeGreaterThanOrEqual(40);
    expect(station.height).toBeGreaterThanOrEqual(40);
  }
});

test("station selection leaves durable lab state untouched until explicit assignment", async ({
  page,
}) => {
  await openHub(page);
  const before = await page.evaluate(
    (key) => localStorage.getItem(key),
    SAVE_KEY,
  );
  await page.getByRole("button", { name: /Evidence Rig, available/ }).click();
  await expect(
    page.getByRole("heading", { name: "Evidence Rig" }),
  ).toBeVisible();
  const after = await page.evaluate(
    (key) => localStorage.getItem(key),
    SAVE_KEY,
  );
  expect(after).toBe(before);
});
