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

function readyState(seed = 186_001) {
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

function malformedFutureLedgerIds(state: ReturnType<typeof readyState>) {
  const purchase = state.autoUpgrades!.purchaseHistory![0]!;
  const purchaseIndex = state.ledger.findIndex(
    (event) => event.id === purchase.ledgerEventId,
  );
  const noticeIndex = state.ledger.findIndex(
    (event) => event.id === purchase.noticeEventId,
  );
  expect(noticeIndex).toBe(purchaseIndex + 1);
  const futurePurchaseId = `evt-${purchase.tick}-${state.eventSequence + 100}`;
  const futureNoticeId = `evt-${purchase.tick}-${state.eventSequence + 101}`;
  const ledger = state.ledger.map((event, index) =>
    index === purchaseIndex
      ? { ...event, id: futurePurchaseId }
      : index === noticeIndex
        ? { ...event, id: futureNoticeId }
        : event,
  );
  return sealSimulationState({
    ...state,
    ledger,
    autoUpgrades: {
      ...state.autoUpgrades!,
      purchaseHistory: [
        {
          ...purchase,
          ledgerEventId: futurePurchaseId,
          noticeEventId: futureNoticeId,
        },
      ],
    },
  });
}

describe("Round 186 independent Auto Upgrades provenance probes", () => {
  it("rejects a retained purchase and notice whose ledger IDs are beyond eventSequence", () => {
    const purchased = tick(
      applyCommand(readyState(), { type: "QUEUE_JOBS", count: 1 }),
      60,
    );
    const restored = restoreSimulationState(
      malformedFutureLedgerIds(purchased),
      purchased.seed,
    );
    expect(restored.autoUpgrades).toMatchObject({
      enabled: false,
      unlocked: false,
      purchased: 0,
      spent: 0,
      reinvestmentPool: 0,
    });
  });

  it("rejects a manual purchase even when a copied Auto Upgrades notice is inserted beside it", () => {
    const base = readyState(186_002);
    const disabled = sealSimulationState({
      ...base,
      autoUpgrades: {
        ...base.autoUpgrades!,
        enabled: false,
        reinvestmentPool: 0,
      },
    });
    const manuallyPurchased = applyCommand(disabled, {
      type: "BUY_MODULE",
      moduleId: "precision-cleaner",
    });
    const purchase = manuallyPurchased.ledger.at(-1)!;
    const item = modules.find(
      (candidate) => candidate.id === "precision-cleaner",
    )!;
    const noticeId = `evt-${manuallyPurchased.tick}-${manuallyPurchased.eventSequence + 1}`;
    const forged = sealSimulationState({
      ...manuallyPurchased,
      eventSequence: manuallyPurchased.eventSequence + 1,
      ledger: [
        ...manuallyPurchased.ledger,
        {
          id: noticeId,
          tick: manuallyPurchased.tick,
          kind: "info" as const,
          message: `Auto Upgrades reinvested ${formatExactCurrency(item.purchaseCost)} in ${item.name}. Ownership is ready; equip, place, or activate it explicitly.`,
        },
      ],
      autoUpgrades: {
        ...manuallyPurchased.autoUpgrades!,
        purchased: 1,
        spent: purchase.capitalPurchaseCost!,
        lastPurchaseId: purchase.capitalPurchaseId!,
        lastPurchaseKind: purchase.capitalPurchaseType!,
        purchaseHistory: [
          {
            ledgerEventId: purchase.id,
            noticeEventId: noticeId,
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
});
