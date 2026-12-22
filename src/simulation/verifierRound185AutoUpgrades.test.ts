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

function readyState(seed = 185_001) {
  const base = createEstablishedScenarioState(seed);
  return sealSimulationState({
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
}

describe("Round 185 independent Auto Upgrades probes", () => {
  it("rejects a future-looking purchase event that is absent from the bounded ledger", () => {
    const purchased = tick(
      applyCommand(readyState(), { type: "QUEUE_JOBS", count: 1 }),
      60,
    );
    const policy = purchased.autoUpgrades!;
    const record = policy.purchaseHistory![0]!;
    const forged = sealSimulationState({
      ...purchased,
      autoUpgrades: {
        ...policy,
        purchaseHistory: [
          {
            ...record,
            ledgerEventId: `evt-${record.tick}-${purchased.eventSequence + 100}`,
          },
        ],
      },
    });
    const restored = restoreSimulationState(forged, forged.seed);
    expect(restored.autoUpgrades).toMatchObject({
      enabled: false,
      unlocked: false,
      purchased: 0,
      spent: 0,
      reinvestmentPool: 0,
    });
  });

  it("does not attribute a manual capital purchase to Auto Upgrades", () => {
    const state = sealSimulationState({
      ...readyState(185_002),
      autoUpgrades: {
        ...readyState(185_002).autoUpgrades!,
        enabled: false,
        reinvestmentPool: 0,
      },
    });
    const manuallyPurchased = applyCommand(state, {
      type: "BUY_MODULE",
      moduleId: "precision-cleaner",
    });
    const purchase = manuallyPurchased.ledger.at(-1)!;
    const forged = sealSimulationState({
      ...manuallyPurchased,
      autoUpgrades: {
        ...manuallyPurchased.autoUpgrades!,
        purchased: 1,
        spent: purchase.capitalPurchaseCost!,
        lastPurchaseId: purchase.capitalPurchaseId!,
        lastPurchaseKind: purchase.capitalPurchaseType!,
        purchaseHistory: [
          {
            ledgerEventId: purchase.id,
            itemId: purchase.capitalPurchaseId!,
            kind: purchase.capitalPurchaseType!,
            cost: purchase.capitalPurchaseCost!,
            tick: purchase.tick,
          },
        ],
      },
    });
    const restored = restoreSimulationState(forged, forged.seed);
    expect(restored.autoUpgrades).toMatchObject({
      enabled: false,
      purchased: 0,
      spent: 0,
    });
  });

  it("keeps a valid purchase after unrelated ledger events and restore", () => {
    let state = tick(
      applyCommand(readyState(185_003), { type: "QUEUE_JOBS", count: 1 }),
      60,
    );
    const history = state.autoUpgrades!.purchaseHistory!;
    for (let index = 0; index < 30; index += 1)
      state = applyCommand(state, {
        type: "SET_WORKLOAD",
        workloadId: "interactive-chat",
      });
    const restored = restoreSimulationState(state, state.seed);
    expect(restored.autoUpgrades?.purchaseHistory).toEqual(history);
    expect(restored.autoUpgrades?.spent).toBe(state.autoUpgrades?.spent);
  });
});
