import { expect, test, type Page } from "@playwright/test";

import {
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialAutoRoutingState,
  sealSimulationState,
} from "../../src/simulation/engine";
import { openJobsSurface } from "./helpers";

const SAVE_KEY = "goldilocks-simulation-save-v4";

function fixture(): string {
  const initial = createEstablishedScenarioState(178_004);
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
  return JSON.stringify(
    sealSimulationState({
      ...initial,
      jobs: { ...initial.jobs, completed: 3 },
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
    }),
  );
}

async function seed(page: Page): Promise<void> {
  const save = fixture();
  await page.addInitScript((serialized) => {
    localStorage.clear();
    localStorage.setItem("goldilocks-quick-start-dismissed-v1", "true");
    localStorage.setItem("goldilocks-simulation-save-v4", serialized);
    localStorage.setItem("goldilocks-pipeline-presets-v2", JSON.stringify([]));
  }, save);
}

test("turning off Auto Jobs does not freeze a manual task during paid routing setup", async ({
  page,
}) => {
  await page.setViewportSize({ width: 393, height: 742 });
  await seed(page);
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Primary" })
    .getByRole("button", { name: "Jobs", exact: true })
    .click();
  await openJobsSurface(page, "policy");

  const panel = page.getByTestId("auto-jobs-panel");
  await expect(panel.getByTestId("auto-jobs-status")).toHaveText("ON");
  await panel.getByTestId("auto-jobs-enable").click();
  await expect(panel.getByTestId("auto-jobs-status")).toHaveText("OFF");

  await openJobsSurface(page, "primary");
  await page.getByRole("button", { name: "Queue 1", exact: true }).click();
  await expect
    .poll(
      () =>
        page.evaluate((key) => {
          const state = JSON.parse(localStorage.getItem(key) ?? "null") as {
            jobs?: {
              activeTask?: { source?: string } | null;
              waitingTasks?: readonly unknown[];
            };
          };
          return {
            active: state.jobs?.activeTask?.source ?? null,
            waiting: state.jobs?.waitingTasks?.length ?? 0,
          };
        }, SAVE_KEY),
      { timeout: 5_000 },
    )
    .toMatchObject({ active: "manual" });

  await expect
    .poll(
      () =>
        page.evaluate((key) => {
          const state = JSON.parse(localStorage.getItem(key) ?? "null") as {
            jobs?: {
              activeTask?: { source?: string; progress?: number } | null;
            };
            autoRouting?: { setupRemainingSeconds?: number };
          };
          return {
            active: state.jobs?.activeTask?.source ?? null,
            progress: state.jobs?.activeTask?.progress ?? 0,
            setup: state.autoRouting?.setupRemainingSeconds ?? 0,
          };
        }, SAVE_KEY),
      { timeout: 5_000 },
    )
    .toMatchObject({ active: "manual" });

  await expect
    .poll(
      () =>
        page.evaluate((key) => {
          const state = JSON.parse(localStorage.getItem(key) ?? "null") as {
            jobs?: {
              activeTask?: { source?: string; progress?: number } | null;
            };
          };
          return state.jobs?.activeTask?.progress ?? 0;
        }, SAVE_KEY),
      { timeout: 5_000 },
    )
    .toBeGreaterThan(0);
});
