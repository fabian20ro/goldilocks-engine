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
import { modules } from "./catalog";
import { formatExactCurrency } from "./currency";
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
    expect(settled.autoUpgrades?.purchaseHistory).toHaveLength(1);
    expect(settled.autoUpgrades?.purchaseHistory?.[0]?.provenance).toBe(
      "auto-upgrades",
    );
    expect(
      settled.autoUpgrades?.purchaseHistory?.[0]?.funding?.settlementEventId,
    ).toBe(settled.lastSettlement?.ledgerEventId);
    expect(settled.autoUpgrades?.positiveRealizedNet).toBeGreaterThan(0);
    expect(
      settled.ledger.some(
        (event) =>
          event.id ===
            settled.autoUpgrades?.purchaseHistory?.[0]?.ledgerEventId &&
          event.capitalPurchaseId === before?.itemId &&
          event.capitalPurchaseSource === "auto-upgrades",
      ),
    ).toBe(true);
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

  it("keeps prior positive funding valid after a later cumulative loss", () => {
    const purchased = tick(
      applyCommand(readyState(183_011), { type: "QUEUE_JOBS", count: 1 }),
      60,
    );
    expect(purchased.autoUpgrades?.spent).toBeGreaterThan(0);
    const laterLoss = sealSimulationState({
      ...purchased,
      jobs: {
        ...purchased.jobs,
        operatingCostsPaid: purchased.jobs.grossEarned + 10,
      },
    });
    const restored = restoreSimulationState(laterLoss, laterLoss.seed);
    expect(restored.autoUpgrades).toMatchObject({
      enabled: true,
      purchased: purchased.autoUpgrades?.purchased,
      spent: purchased.autoUpgrades?.spent,
      reinvestmentPool: purchased.autoUpgrades?.reinvestmentPool,
    });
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

  it("derives exact automated accounting from unique paid ownership evidence", () => {
    const purchased = tick(
      applyCommand(readyState(183_009), { type: "QUEUE_JOBS", count: 1 }),
      60,
    );
    const history = purchased.autoUpgrades?.purchaseHistory ?? [];
    expect(history).toHaveLength(1);
    const record = history[0]!;
    expect(purchased.autoUpgrades?.spent).toBe(record.cost);
    expect(purchased.autoUpgrades?.purchased).toBe(1);

    const legacyRestore = restoreSimulationState(
      sealSimulationState({
        ...purchased,
        autoUpgrades: {
          ...purchased.autoUpgrades!,
          purchaseHistory: undefined,
        },
      }),
      purchased.seed,
    );
    expect(legacyRestore.autoUpgrades?.purchaseHistory).toEqual(history);
    expect(legacyRestore.autoUpgrades?.spent).toBe(record.cost);

    const noticeIndex = purchased.ledger.findIndex(
      (event) => event.id === record.noticeEventId,
    );
    expect(noticeIndex).toBeGreaterThanOrEqual(0);
    const partialRollover = restoreSimulationState(
      sealSimulationState({
        ...purchased,
        ledger: purchased.ledger.slice(noticeIndex),
      }),
      purchased.seed,
    );
    expect(partialRollover.autoUpgrades?.purchaseHistory).toEqual(history);
    expect(partialRollover.autoUpgrades?.spent).toBe(record.cost);

    const untypedLegacyEvent = sealSimulationState({
      ...purchased,
      ledger: purchased.ledger.map((event) =>
        event.id === record.ledgerEventId
          ? { ...event, capitalPurchaseSource: undefined }
          : event,
      ),
      autoUpgrades: {
        ...purchased.autoUpgrades!,
        purchaseHistory: undefined,
      },
    });
    const untypedLegacyRestore = restoreSimulationState(
      untypedLegacyEvent,
      purchased.seed,
    );
    expect(untypedLegacyRestore.autoUpgrades).toMatchObject({
      enabled: false,
      unlocked: false,
      purchased: 0,
      spent: 0,
    });

    const inconsistentHistory = restoreSimulationState(
      sealSimulationState({
        ...purchased,
        autoUpgrades: {
          ...purchased.autoUpgrades!,
          purchaseHistory: [{ ...record, provenance: "copied" as never }],
        },
      }),
      purchased.seed,
    );
    expect(inconsistentHistory.seed).toBe(purchased.seed);
    expect(inconsistentHistory.tick).toBe(purchased.tick);
    expect(inconsistentHistory.resources.money).toBe(purchased.resources.money);
    expect(inconsistentHistory.autoUpgrades).toMatchObject({
      enabled: false,
      unlocked: false,
      purchased: 0,
      spent: 0,
    });

    const mismatch = restoreSimulationState(
      sealSimulationState({
        ...purchased,
        autoUpgrades: {
          ...purchased.autoUpgrades!,
          spent: record.cost + 1,
        },
      }),
      purchased.seed,
    );
    expect(mismatch.autoUpgrades?.purchased).toBe(0);
    expect(mismatch.autoUpgrades?.spent).toBe(0);

    const countMismatch = restoreSimulationState(
      sealSimulationState({
        ...purchased,
        autoUpgrades: {
          ...purchased.autoUpgrades!,
          purchased: 2,
        },
      }),
      purchased.seed,
    );
    expect(countMismatch.autoUpgrades?.purchased).toBe(0);

    const staleIdentity = restoreSimulationState(
      sealSimulationState({
        ...purchased,
        autoUpgrades: {
          ...purchased.autoUpgrades!,
          lastPurchaseId: "stale-catalogue-id",
        },
      }),
      purchased.seed,
    );
    expect(staleIdentity.autoUpgrades?.purchased).toBe(0);

    const staleLedgerIdentity = restoreSimulationState(
      sealSimulationState({
        ...purchased,
        autoUpgrades: {
          ...purchased.autoUpgrades!,
          purchaseHistory: [{ ...record, ledgerEventId: "stale-ledger-event" }],
        },
      }),
      purchased.seed,
    );
    expect(staleLedgerIdentity.autoUpgrades?.purchased).toBe(0);

    const missingOwnership = restoreSimulationState(
      sealSimulationState({
        ...purchased,
        ownedHardwareIds:
          record.kind === "hardware"
            ? purchased.ownedHardwareIds.filter((id) => id !== record.itemId)
            : purchased.ownedHardwareIds,
        ownedModuleIds:
          record.kind === "module"
            ? purchased.ownedModuleIds.filter((id) => id !== record.itemId)
            : purchased.ownedModuleIds,
        ownedExpansionIds:
          record.kind === "expansion"
            ? purchased.ownedExpansionIds.filter((id) => id !== record.itemId)
            : purchased.ownedExpansionIds,
      }),
      purchased.seed,
    );
    expect(missingOwnership.autoUpgrades?.purchased).toBe(0);

    const impossibleId = restoreSimulationState(
      sealSimulationState({
        ...purchased,
        autoUpgrades: {
          ...purchased.autoUpgrades!,
          purchaseHistory: [{ ...record, itemId: "not-a-catalogue-item" }],
        },
      }),
      purchased.seed,
    );
    expect(impossibleId.autoUpgrades?.purchased).toBe(0);
  });

  it("keeps multiple automated purchases valid after ledger rollover and manual buying", () => {
    let state = {
      ...readyState(183_010),
      resources: { ...readyState(183_010).resources, money: 100 },
    };
    state = tick(applyCommand(state, { type: "QUEUE_JOBS", count: 1 }), 60);
    const firstHistory = state.autoUpgrades?.purchaseHistory ?? [];
    expect(firstHistory).toHaveLength(1);

    state = tick(applyCommand(state, { type: "QUEUE_JOBS", count: 1 }), 60);
    const secondHistory = state.autoUpgrades?.purchaseHistory ?? [];
    expect(secondHistory.length).toBeGreaterThanOrEqual(2);
    expect(new Set(secondHistory.map((entry) => entry.itemId)).size).toBe(
      secondHistory.length,
    );

    const reordered = restoreSimulationState(
      sealSimulationState({
        ...state,
        autoUpgrades: {
          ...state.autoUpgrades!,
          purchaseHistory: [...secondHistory].reverse(),
        },
      }),
      state.seed,
    );
    expect(reordered.autoUpgrades?.purchased).toBe(0);

    const swappedNotices = restoreSimulationState(
      sealSimulationState({
        ...state,
        autoUpgrades: {
          ...state.autoUpgrades!,
          purchaseHistory: secondHistory.map((record, index) => ({
            ...record,
            noticeEventId:
              secondHistory[(index + 1) % secondHistory.length]!.noticeEventId,
          })),
        },
      }),
      state.seed,
    );
    expect(swappedNotices.autoUpgrades?.purchased).toBe(0);

    let noisy = state;
    for (let index = 0; index < 100; index += 1)
      noisy = applyCommand(noisy, {
        type: "SET_WORKLOAD",
        workloadId: "interactive-chat",
      });
    const restored = restoreSimulationState(noisy, noisy.seed);
    expect(restored.autoUpgrades?.purchaseHistory).toEqual(secondHistory);
    expect(restored.autoUpgrades?.spent).toBe(state.autoUpgrades?.spent);

    const manualModule = modules.find(
      (module) =>
        module.purchaseCost > 0 &&
        !module.projectRewardOnly &&
        !secondHistory.some((entry) => entry.itemId === module.id),
    );
    expect(manualModule).toBeDefined();
    const manual = applyCommand(restored, {
      type: "BUY_MODULE",
      moduleId: manualModule!.id,
    });
    expect(manual.ownedModuleIds).toContain(manualModule!.id);
    expect(manual.autoUpgrades?.purchaseHistory).toEqual(secondHistory);
    expect(
      restoreSimulationState(manual, manual.seed).autoUpgrades?.purchaseHistory,
    ).toEqual(secondHistory);
  });

  it("rejects copied Worker markers on a manual purchase after positive earnings", () => {
    const disabled = sealSimulationState({
      ...readyState(183_012),
      autoUpgrades: {
        ...readyState(183_012).autoUpgrades!,
        enabled: false,
        reinvestmentPool: 0,
      },
    });
    const earned = tick(
      applyCommand(disabled, { type: "QUEUE_JOBS", count: 1 }),
      60,
    );
    expect(earned.lastSettlement?.netChange).toBeGreaterThan(0);
    const manual = applyCommand(earned, {
      type: "BUY_MODULE",
      moduleId: "precision-cleaner",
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
          message: `Auto Upgrades reinvested ${formatExactCurrency(purchase.capitalPurchaseCost!)} in Precision Cleaner. Ownership is ready; equip, place, or activate it explicitly.`,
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
});
