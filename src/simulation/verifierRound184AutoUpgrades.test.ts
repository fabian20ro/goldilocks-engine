import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialAutoUpgradesState,
  restoreSimulationState,
  sealSimulationState,
  tick,
} from "./engine";

describe("Round 184 independent Auto Upgrades probes", () => {
  it("fails closed when spend has no matching purchase record", () => {
    const base = createEstablishedScenarioState(184_001);
    const state = sealSimulationState({
      ...base,
      jobs: { ...base.jobs, completed: 6, grossEarned: 100 },
      resources: { ...base.resources, money: 50, reputation: 0.5 },
      autoJobs: {
        ...createInitialAutoJobsState(),
        manualCompleted: 6,
        unlocked: true,
        unlockEarnedAtManualCompleted: 3,
      },
      autoUpgrades: {
        ...createInitialAutoUpgradesState(),
        manualCompleted: 6,
        unlocked: true,
        enabled: false,
        unlockEarnedAtManualCompleted: 6,
        spent: 10,
        purchased: 0,
        lastPurchaseId: null,
        lastPurchaseKind: null,
      },
    });
    const restored = restoreSimulationState(state, state.seed);
    expect(restored.autoUpgrades).toMatchObject({
      enabled: false,
      unlocked: false,
      spent: 0,
      purchased: 0,
      reinvestmentPool: 0,
    });
  });

  it("fails closed when a purchase count has no matching spend", () => {
    const base = createEstablishedScenarioState(184_002);
    const state = sealSimulationState({
      ...base,
      jobs: { ...base.jobs, completed: 6, grossEarned: 100 },
      resources: { ...base.resources, money: 50, reputation: 0.5 },
      autoJobs: {
        ...createInitialAutoJobsState(),
        manualCompleted: 6,
        unlocked: true,
        unlockEarnedAtManualCompleted: 3,
      },
      autoUpgrades: {
        ...createInitialAutoUpgradesState(),
        manualCompleted: 6,
        unlocked: true,
        enabled: false,
        unlockEarnedAtManualCompleted: 6,
        spent: 0,
        purchased: 1,
        lastPurchaseId: "used-gpu",
        lastPurchaseKind: "hardware",
      },
    });
    const restored = restoreSimulationState(state, state.seed);
    expect(restored.autoUpgrades).toMatchObject({
      enabled: false,
      unlocked: false,
      spent: 0,
      purchased: 0,
      reinvestmentPool: 0,
    });
  });

  it("does not feed the pool from a failed settlement", () => {
    const base = createEstablishedScenarioState(184_003);
    const state = sealSimulationState({
      ...base,
      slots: base.slots.map((slot) =>
        slot.slotId === "runtime" ? { ...slot, moduleId: null } : slot,
      ),
      jobs: { ...base.jobs, completed: 6, grossEarned: 100 },
      resources: { ...base.resources, money: 10, reputation: 0.5 },
      autoJobs: {
        ...createInitialAutoJobsState(),
        manualCompleted: 6,
        unlocked: true,
        unlockEarnedAtManualCompleted: 3,
      },
      autoUpgrades: {
        ...createInitialAutoUpgradesState(),
        manualCompleted: 6,
        unlocked: true,
        enabled: true,
        unlockEarnedAtManualCompleted: 6,
        investmentPercent: 100,
        reserveCash: 1000,
      },
    });
    const queued = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
    const failed = tick({ ...queued, rngState: 0 }, 60);
    expect(failed.lastSettlement?.failed).toBe(1);
    expect(failed.autoUpgrades?.reinvestmentPool).toBe(0);
    expect(failed.autoUpgrades?.spent).toBe(0);
  });

  it("preserves a real automated purchase through save and restore", () => {
    const base = createEstablishedScenarioState(184_004);
    const state = sealSimulationState({
      ...base,
      jobs: { ...base.jobs, completed: 6, grossEarned: 100 },
      resources: { ...base.resources, money: 50, reputation: 0.5 },
      autoJobs: {
        ...createInitialAutoJobsState(),
        manualCompleted: 6,
        unlocked: true,
        unlockEarnedAtManualCompleted: 3,
      },
      autoUpgrades: {
        ...createInitialAutoUpgradesState(),
        manualCompleted: 6,
        unlocked: true,
        enabled: true,
        unlockEarnedAtManualCompleted: 6,
        reinvestmentPool: 50,
      },
    });
    const settled = tick(
      applyCommand(state, { type: "QUEUE_JOBS", count: 1 }),
      60,
    );
    expect(settled.autoUpgrades?.purchased).toBe(1);
    expect(settled.autoUpgrades?.spent).toBeGreaterThan(0);
    const restored = restoreSimulationState(settled, settled.seed);
    expect(restored.autoUpgrades).toMatchObject({
      purchased: 1,
      spent: settled.autoUpgrades?.spent,
    });
    expect(
      restored.ownedHardwareIds.length + restored.ownedModuleIds.length,
    ).toBe(settled.ownedHardwareIds.length + settled.ownedModuleIds.length);
  });
});
