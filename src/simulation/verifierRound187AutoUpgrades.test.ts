import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialAutoUpgradesState,
  restoreSimulationState,
  sealSimulationState,
} from "./engine";
import { formatExactCurrency } from "./currency";
import { modules } from "./catalog";

function readyState(seed = 187_001) {
  const base = createEstablishedScenarioState(seed);
  return sealSimulationState({
    ...base,
    jobs: {
      ...base.jobs,
      completed: 6,
      grossEarned: 100,
      operatingCostsPaid: 100,
    },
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

describe("Round 187 independent Auto Upgrades accounting probes", () => {
  it("rejects a pool backed only by gross payout when realized net is zero", () => {
    const state = readyState();
    const restored = restoreSimulationState(state, state.seed);
    expect(restored.autoUpgrades).toMatchObject({
      enabled: false,
      unlocked: false,
      reinvestmentPool: 0,
      purchased: 0,
      spent: 0,
    });
  });

  it("does not accept a manual purchase copied with the automated provenance marker", () => {
    const state = readyState(187_002);
    const manual = applyCommand(
      {
        ...state,
        autoUpgrades: {
          ...state.autoUpgrades!,
          enabled: false,
          reinvestmentPool: 0,
        },
      },
      { type: "BUY_MODULE", moduleId: "precision-cleaner" },
    );
    const purchase = manual.ledger.at(-1)!;
    const item = modules.find(
      (candidate) => candidate.id === "precision-cleaner",
    )!;
    const copiedNotice = {
      id: `evt-${manual.tick}-${manual.eventSequence + 1}`,
      tick: manual.tick,
      kind: "info" as const,
      message: `Auto Upgrades reinvested ${formatExactCurrency(item.purchaseCost)} in ${item.name}. Ownership is ready; equip, place, or activate it explicitly.`,
    };
    const restored = restoreSimulationState(
      sealSimulationState({
        ...manual,
        eventSequence: manual.eventSequence + 1,
        ledger: [
          ...manual.ledger.map((event) =>
            event.capitalPurchaseId === undefined
              ? event
              : { ...event, capitalPurchaseSource: "auto-upgrades" as const },
          ),
          copiedNotice,
        ],
        autoUpgrades: {
          ...manual.autoUpgrades!,
          purchased: 1,
          spent: purchase.capitalPurchaseCost!,
          lastPurchaseId: purchase.capitalPurchaseId!,
          lastPurchaseKind: purchase.capitalPurchaseType!,
          purchaseHistory: [
            {
              ledgerEventId: purchase.id,
              noticeEventId: copiedNotice.id,
              provenance: "auto-upgrades" as const,
              itemId: purchase.capitalPurchaseId!,
              kind: purchase.capitalPurchaseType!,
              cost: purchase.capitalPurchaseCost!,
              tick: purchase.tick,
            },
          ],
        },
      }),
      state.seed,
    );
    expect(restored.autoUpgrades?.purchased).toBe(0);
    expect(restored.autoUpgrades?.spent).toBe(0);
  });
});
