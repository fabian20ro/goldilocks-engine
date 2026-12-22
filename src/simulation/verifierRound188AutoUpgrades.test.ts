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
import { formatExactCurrency } from "./currency";
import { modules } from "./catalog";
import type { SimulationState } from "./types";

function armedState(seed: number): SimulationState {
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

function completedAutoPurchase(seed: number): SimulationState {
  return tick(
    applyCommand(armedState(seed), { type: "QUEUE_JOBS", count: 1 }),
    60,
  );
}

describe("Round 188 independent Auto Upgrades probes", () => {
  it("preserves a valid funded purchase through restore", () => {
    const purchased = completedAutoPurchase(188_001);
    const record = purchased.autoUpgrades?.purchaseHistory?.[0];
    expect(record?.funding?.positiveNet).toBeGreaterThan(0);
    const restored = restoreSimulationState(purchased, purchased.seed);
    expect(restored.autoUpgrades?.purchaseHistory).toEqual(
      purchased.autoUpgrades?.purchaseHistory,
    );
    expect(restored.autoUpgrades?.spent).toBe(purchased.autoUpgrades?.spent);
    expect(restored.resources.money).toBe(purchased.resources.money);
  });

  it("rejects a purchase whose retained settlement evidence was rewritten", () => {
    const purchased = completedAutoPurchase(188_002);
    const record = purchased.autoUpgrades?.purchaseHistory?.[0];
    expect(record).toBeDefined();
    const forged = sealSimulationState({
      ...purchased,
      autoUpgrades: {
        ...purchased.autoUpgrades!,
        purchaseHistory: [
          {
            ...record!,
            funding: {
              ...record!.funding!,
              positiveNet: record!.funding!.positiveNet + 1,
            },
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
    expect(restored.resources.money).toBe(purchased.resources.money);
  });

  it("rejects a future settlement identity even when the item and notice match", () => {
    const purchased = completedAutoPurchase(188_003);
    const record = purchased.autoUpgrades?.purchaseHistory?.[0];
    expect(record).toBeDefined();
    const identity =
      record!.funding!.settlementEventId.match(/^evt-(\d+)-(\d+)$/);
    expect(identity).not.toBeNull();
    const futureFunding = {
      ...record!.funding!,
      settlementEventId: `evt-${identity![1]}-${purchased.eventSequence + 1}`,
    };
    const restored = restoreSimulationState(
      sealSimulationState({
        ...purchased,
        autoUpgrades: {
          ...purchased.autoUpgrades!,
          purchaseHistory: [{ ...record!, funding: futureFunding }],
          lastFunding: futureFunding,
        },
      }),
      purchased.seed,
    );
    expect(restored.autoUpgrades?.purchased).toBe(0);
    expect(restored.autoUpgrades?.spent).toBe(0);
  });

  it("rejects a copied marker when the manual purchase has no funding evidence", () => {
    const earned = tick(
      applyCommand(
        sealSimulationState({
          ...armedState(188_004),
          autoUpgrades: {
            ...armedState(188_004).autoUpgrades!,
            enabled: false,
            reinvestmentPool: 0,
          },
        }),
        { type: "QUEUE_JOBS", count: 1 },
      ),
      60,
    );
    const item = modules.find(
      (candidate) => candidate.purchaseCost > 0 && !candidate.projectRewardOnly,
    )!;
    const manual = applyCommand(earned, {
      type: "BUY_MODULE",
      moduleId: item.id,
    });
    const purchase = manual.ledger.at(-1)!;
    const noticeId = `evt-${manual.tick}-${manual.eventSequence + 1}`;
    const forged = sealSimulationState({
      ...manual,
      eventSequence: manual.eventSequence + 1,
      ledger: [
        ...manual.ledger.map((event) =>
          event.id === purchase.id
            ? { ...event, capitalPurchaseSource: "auto-upgrades" as const }
            : event,
        ),
        {
          id: noticeId,
          tick: manual.tick,
          kind: "info" as const,
          message: `Auto Upgrades reinvested ${formatExactCurrency(purchase.capitalPurchaseCost!)} in ${item.name}. Ownership is ready; equip, place, or activate it explicitly.`,
        },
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
            noticeEventId: noticeId,
            provenance: "auto-upgrades" as const,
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
      reinvestmentPool: 0,
    });
    expect(restored.resources.money).toBe(manual.resources.money);
  });

  it("keeps valid prior funding when a later job loses money", () => {
    const purchased = completedAutoPurchase(188_005);
    const laterLoss = sealSimulationState({
      ...purchased,
      jobs: {
        ...purchased.jobs,
        operatingCostsPaid: purchased.jobs.grossEarned + 10,
      },
    });
    const restored = restoreSimulationState(laterLoss, laterLoss.seed);
    expect(restored.autoUpgrades?.purchased).toBe(
      purchased.autoUpgrades?.purchased,
    );
    expect(restored.autoUpgrades?.spent).toBe(purchased.autoUpgrades?.spent);
  });
});
