import { expect, test, type Page } from "@playwright/test";
import {
  createInitialState,
  sealSaveRecord,
} from "../../src/simulation/engine";
import type { SimulationState } from "../../src/simulation/types";
import { dismissQuickStart } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function activeLabState(): SimulationState {
  const initial = createInitialState(198_901);
  // This fixture exercises the purchase action. Start with explicit funds and
  // one purchased floor-space tier; the hard full-rack denial is covered by
  // the dedicated Infrastructure fixture.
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

async function openRoom(page: Page): Promise<void> {
  await page.addInitScript(
    ({ key, serialized }) => {
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem(key, serialized);
    },
    {
      key: SAVE_KEY,
      serialized: JSON.stringify(
        sealSaveRecord(activeLabState() as unknown as Record<string, unknown>),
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
  await page.getByRole("tab", { name: "Lab room" }).click();
  await expect(
    page.getByRole("heading", { name: "The lab is awake" }),
  ).toBeVisible();
}

test("every physical station remains directly selectable at normal and large text", async ({
  page,
}) => {
  await openRoom(page);
  const stations = [
    ["Bench Node", /Bench Node, reproducibility/],
    ["Parallel Rack", /Parallel Rack, available/],
    ["Evidence Rig", /Evidence Rig, idle/],
    ["Archive Node", /Archive Node, available/],
    ["Enterprise Node", /Enterprise Node, available/],
  ] as const;
  for (const [name, accessibleName] of stations) {
    const station = page.getByRole("button", { name: accessibleName });
    await expect(station).toBeVisible();
    await station.click();
    await expect(page.getByRole("heading", { name })).toBeVisible();
  }
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "32px";
  });
  for (const [name, accessibleName] of stations) {
    const station = page.getByRole("button", { name: accessibleName });
    await expect(station).toBeVisible();
    await station.click();
    await expect(page.getByRole("heading", { name })).toBeVisible();
  }
});

test("opening station Info keeps the action and explanation reachable", async ({
  page,
}) => {
  await openRoom(page);
  await page.getByRole("button", { name: /Parallel Rack, available/ }).click();
  const info = page.locator(".laboratory-hub-info summary");
  await expect(info).toHaveCSS("min-width", "44px");
  await expect(info).toHaveCSS("min-height", "44px");
  await info.click();
  await expect(
    page.getByText(/Stations show the lab as it is now/),
  ).toBeVisible();
  const navTop = await page
    .locator(".bottom-nav")
    .evaluate((node) => node.getBoundingClientRect().top);
  const action = page.getByRole("button", { name: /Acquire station/ }).first();
  await expect(action).toBeVisible();
  const actionBottom = await action.evaluate(
    (node) => node.getBoundingClientRect().bottom,
  );
  expect(actionBottom).toBeLessThanOrEqual(navTop + 1);
});

test("the inserted room section keeps a meaningful tab label", async ({
  page,
}) => {
  await openRoom(page);
  await expect(page.getByRole("tab").nth(1)).toHaveAttribute(
    "data-surface-label",
    "Lab room",
  );
});
