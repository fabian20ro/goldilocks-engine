import { expect, test, type Page } from "@playwright/test";

import {
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialAutoRoutingState,
  sealSimulationState,
} from "../../src/simulation/engine";
import { openJobsSurface } from "./helpers";

function setupFixture() {
  const initial = createEstablishedScenarioState(177_704);
  const preset = {
    id: "active-route",
    name: "Active route",
    slots: initial.slots.map((slot) => ({ ...slot })),
    hardwareId: initial.hardwareId,
    workloadId: initial.workloadId,
    branchEnabled: initial.branchEnabled,
    computeAllocation: initial.computeAllocation,
    memoryReserve: initial.memoryReserve,
    activeExpansionId: initial.activeExpansionId,
  };
  const state = sealSimulationState({
    ...initial,
    jobs: { ...initial.jobs, completed: 3, paused: true },
    resources: { ...initial.resources, money: 19.75, reputation: 0.2 },
    autoJobs: {
      ...createInitialAutoJobsState(),
      unlocked: true,
      manualCompleted: 3,
      unlockEarnedAtManualCompleted: 3,
      enabled: true,
      minMarginPercent: 0,
      reserveCash: 1,
      switchingCostsPaid: 0.25,
      netChange: -0.25,
      lastStopReason: "running",
    },
    autoRouting: {
      ...createInitialAutoRoutingState(),
      enabled: true,
      presets: [preset],
      activePresetId: preset.id,
      setupRemainingSeconds: 2,
      switches: 1,
      switchingCostsPaid: 0.25,
      lastDecision: "switch",
      lastReason: "Setting up Active route · 2.0s left.",
      lastSwitchTick: 0,
    },
  });
  return { save: JSON.stringify(state), preset };
}

async function seed(page: Page) {
  const { save, preset } = setupFixture();
  await page.addInitScript(
    ({ save, preset }) => {
      localStorage.clear();
      localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
      localStorage.setItem("goldilocks-simulation-save-v4", save);
      localStorage.setItem(
        "goldilocks-pipeline-presets-v2",
        JSON.stringify([preset]),
      );
    },
    { save, preset },
  );
}

test("Stop routing remains actionable during paid setup", async ({ page }) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page);
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Jobs", exact: true })
    .click();
  await openJobsSurface(page, "policy");
  const panel = page.getByTestId("auto-jobs-panel");
  const controls = panel.getByTestId("auto-routing-controls");
  await controls.locator("summary").click();
  await expect(panel.getByTestId("auto-routing-enable")).toHaveText(
    "Stop routing",
  );

  await panel.getByTestId("auto-routing-enable").click();

  await expect(panel.getByTestId("auto-routing-enable")).toHaveText(
    "Turn on routing",
  );
  const state = await page.evaluate(
    () =>
      JSON.parse(
        localStorage.getItem("goldilocks-simulation-save-v4") ?? "null",
      ) as {
        autoRouting?: { enabled?: boolean; setupRemainingSeconds?: number };
      },
  );
  expect(state.autoRouting?.enabled).toBe(false);
  expect(state.autoRouting?.setupRemainingSeconds).toBe(2);
});
