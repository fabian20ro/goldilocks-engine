import { describe, expect, it } from "vitest";
import {
  applyCommand,
  autoUpgradesPreview,
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialAutoUpgradesState,
  restoreSimulationState,
  sealSimulationState,
  tick,
} from "./engine";
import type { SimulationState } from "./types";

function readyState(seed = 183_001): SimulationState {
  const base = createEstablishedScenarioState(seed);
  return sealSimulationState({
    ...base,
    jobs: {
      ...base.jobs,
      completed: 6,
      grossEarned: 100,
    },
    resources: { ...base.resources, money: 50, reputation: 0.5 },
    autoJobs: {
      ...createInitialAutoJobsState(),
      unlocked: true,
      manualCompleted: 6,
      unlockEarnedAtManualCompleted: 3,
    },
    autoUpgrades: {
      ...createInitialAutoUpgradesState(),
      unlocked: true,
      manualCompleted: 6,
      unlockEarnedAtManualCompleted: 6,
      reinvestmentPool: 50,
      enabled: true,
    },
  });
}

describe("Auto Upgrades", () => {
  it("stays locked until Auto Jobs, manual progress, and reputation are earned", () => {
    const state = createEstablishedScenarioState(183_002);
    const preview = autoUpgradesPreview(state);
    expect(preview.action).toBe("blocked");
    const rejected = applyCommand(state, {
      type: "SET_AUTO_UPGRADES",
      enabled: true,
    });
    expect(rejected.autoUpgrades?.enabled).toBe(false);
    expect(rejected.autoUpgrades?.lastStopReason).toBe("locked");
  });

  it("ranks the catalogue and exposes the next purchase from the pool", () => {
    const state = readyState();
    const preview = autoUpgradesPreview(state);
    expect(preview.candidates.length).toBeGreaterThan(0);
    expect(preview.selected).not.toBeNull();
    expect(preview.action).toBe("buy");
    expect(preview.selected?.cost).toBeLessThanOrEqual(50);
    expect(preview.selected?.benefit).toMatch(/forecast|positions/i);
  });

  it("buys once after a realized settlement, protects the reserve, and leaves equip explicit", () => {
    let state = readyState(183_003);
    const before = autoUpgradesPreview(state).selected;
    expect(before).not.toBeNull();
    state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
    const settled = tick(state, 60);
    expect(settled.autoUpgrades?.purchased).toBe(1);
    expect(settled.autoUpgrades?.lastPurchaseId).toBe(before?.itemId);
    expect(settled.resources.money).toBeGreaterThanOrEqual(
      settled.autoUpgrades!.reserveCash,
    );
    expect(settled.hardwareId).toBe("bedroom-cpu");
    expect(settled.slots.some((slot) => slot.moduleId === before?.itemId)).toBe(
      false,
    );
  });

  it("keeps a pool when the cash reserve blocks purchase and survives reload", () => {
    const blocked = sealSimulationState({
      ...readyState(183_004),
      resources: { ...readyState(183_004).resources, money: 1 },
      autoUpgrades: {
        ...readyState(183_004).autoUpgrades!,
        reserveCash: 1,
        reinvestmentPool: 50,
      },
    });
    const preview = autoUpgradesPreview(blocked);
    expect(preview.action).toBe("wait");
    expect(preview.reason).toMatch(/reserve/i);
    const restored = restoreSimulationState(blocked, blocked.seed);
    expect(restored.autoUpgrades).toMatchObject({
      enabled: true,
      reinvestmentPool: 50,
    });
  });

  it("fails closed for malformed persisted policy without touching the owned catalogue", () => {
    const state = readyState(183_005);
    const malformed = sealSimulationState({
      ...state,
      autoUpgrades: {
        ...state.autoUpgrades!,
        investmentPercent: Number.NaN,
        enabled: true,
      },
    });
    const restored = restoreSimulationState(malformed, state.seed);
    expect(restored.autoUpgrades?.enabled).toBe(false);
    expect(restored.autoUpgrades?.purchased).toBe(0);
    expect(restored.ownedModuleIds).toEqual(state.ownedModuleIds);
  });

  it("fails closed for missing or future unlock provenance", () => {
    const state = readyState(183_006);
    const missingProvenance = { ...state.autoUpgrades! } as Record<
      string,
      unknown
    >;
    delete missingProvenance.unlockEarnedAtManualCompleted;
    const missing = restoreSimulationState(
      sealSimulationState({
        ...state,
        autoUpgrades: missingProvenance as never,
      }),
      state.seed,
    );
    expect(missing.autoUpgrades).toMatchObject({
      enabled: false,
      unlocked: false,
      reinvestmentPool: 0,
    });

    const future = restoreSimulationState(
      sealSimulationState({
        ...state,
        autoUpgrades: {
          ...state.autoUpgrades!,
          unlockEarnedAtManualCompleted: 99,
        },
      }),
      state.seed,
    );
    expect(future.autoUpgrades).toMatchObject({
      enabled: false,
      unlocked: false,
      reinvestmentPool: 0,
    });

    const malformed = restoreSimulationState(
      sealSimulationState({
        ...state,
        autoUpgrades: {
          ...state.autoUpgrades!,
          unlockEarnedAtManualCompleted: "six" as never,
        },
      }),
      state.seed,
    );
    expect(malformed.autoUpgrades).toMatchObject({
      enabled: false,
      unlocked: false,
      reinvestmentPool: 0,
    });
  });

  it("rejects fabricated pool plus spend while preserving a valid restore", () => {
    const valid = restoreSimulationState(readyState(183_007), 183_007);
    expect(valid.autoUpgrades).toMatchObject({
      enabled: true,
      unlocked: true,
      reinvestmentPool: 50,
      spent: 0,
    });

    const forged = restoreSimulationState(
      sealSimulationState({
        ...readyState(183_008),
        autoUpgrades: {
          ...readyState(183_008).autoUpgrades!,
          reinvestmentPool: 100,
          spent: 100,
          purchased: 1,
        },
      }),
      183_008,
    );
    expect(forged.autoUpgrades).toMatchObject({
      enabled: false,
      unlocked: false,
      reinvestmentPool: 0,
      spent: 0,
      purchased: 0,
    });
  });
});
