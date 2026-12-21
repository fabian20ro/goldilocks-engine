import { describe, expect, it } from "vitest";
import {
  applyCommand,
  autoUpgradesUnlockProgress,
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialAutoUpgradesState,
  restoreSimulationState,
  sealSimulationState,
} from "./engine";

describe("Round 183 independent Auto Upgrades probes", () => {
  it("does not enable Auto Upgrades when the prerequisite Auto Jobs rail is locked", () => {
    const base = createEstablishedScenarioState(183_901);
    const state = sealSimulationState({
      ...base,
      jobs: { ...base.jobs, completed: 6, grossEarned: 100 },
      resources: { ...base.resources, money: 50, reputation: 0 },
      autoJobs: {
        ...createInitialAutoJobsState(),
        manualCompleted: 6,
        unlocked: false,
        enabled: false,
        unlockEarnedAtManualCompleted: null,
        lastStopReason: "locked",
      },
      autoUpgrades: {
        ...createInitialAutoUpgradesState(),
        manualCompleted: 6,
        unlocked: true,
        enabled: false,
        unlockEarnedAtManualCompleted: 6,
        reinvestmentPool: 50,
      },
    });

    expect(autoUpgradesUnlockProgress(state).unlocked).toBe(false);
    expect(
      applyCommand(state, { type: "SET_AUTO_UPGRADES", enabled: true })
        .autoUpgrades?.enabled,
    ).toBe(false);
  });

  it("rejects a persisted pool and spend total that exceeds realized gross", () => {
    const base = createEstablishedScenarioState(183_902);
    const state = sealSimulationState({
      ...base,
      jobs: { ...base.jobs, completed: 6, grossEarned: 100 },
      resources: { ...base.resources, money: 50, reputation: 0.5 },
      autoJobs: {
        ...createInitialAutoJobsState(),
        manualCompleted: 6,
        unlocked: true,
        enabled: false,
        unlockEarnedAtManualCompleted: 3,
      },
      autoUpgrades: {
        ...createInitialAutoUpgradesState(),
        manualCompleted: 6,
        unlocked: true,
        enabled: true,
        unlockEarnedAtManualCompleted: 6,
        reinvestmentPool: 100,
        purchased: 1,
        spent: 100,
      },
    });

    const restored = restoreSimulationState(state, state.seed);
    expect(restored.autoUpgrades?.reinvestmentPool ?? 0).toBe(0);
    expect(restored.autoUpgrades?.spent ?? 0).toBe(0);
  });
});
