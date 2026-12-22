import { describe, expect, it } from "vitest";
import {
  applyCommand,
  autoUpgradesPreview,
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialAutoRoutingState,
  createInitialAutoUpgradesState,
  restoreSimulationState,
  sealSimulationState,
} from "./engine";
import type { AutoRoutingPreset, SimulationState } from "./types";

function readyState(seed = 192_001): SimulationState {
  const base = createEstablishedScenarioState(seed);
  return sealSimulationState({
    ...base,
    jobs: { ...base.jobs, completed: 3 },
    resources: { ...base.resources, money: 40, reputation: 0.2 },
    autoJobs: {
      ...createInitialAutoJobsState(),
      minMarginPercent: 0,
      reserveCash: 1,
    },
    autoRouting: createInitialAutoRoutingState(),
    autoUpgrades: createInitialAutoUpgradesState(),
  });
}

function armed(seed = 192_002): SimulationState {
  let state = readyState(seed);
  state = applyCommand(state, {
    type: "SET_AUTO_JOBS",
    enabled: true,
    minMarginPercent: 0,
    reserveCash: 1,
  });
  return applyCommand(state, {
    type: "SET_OFFLINE_AUTOMATION",
    enabled: true,
    maxHours: 1,
    spendingCap: 1,
    maxRetries: 1,
    maxRisk: 0.5,
    minEvaluationCoverage: 0,
    reserveCash: 2,
  });
}

function routePreset(
  state: SimulationState,
  id: string,
  changes: Partial<AutoRoutingPreset> = {},
): AutoRoutingPreset {
  return {
    id,
    name: id,
    slots: state.slots.map((slot) => ({ ...slot })),
    hardwareId: state.hardwareId,
    workloadId: "batch-classification",
    branchEnabled: state.branchEnabled,
    computeAllocation: state.computeAllocation,
    memoryReserve: state.memoryReserve,
    activeExpansionId: state.activeExpansionId,
    ...changes,
  };
}

describe("Offline Automation", () => {
  it("continues an already configured Auto Jobs policy and returns a bounded report", () => {
    const state = applyCommand(armed(), {
      type: "APPLY_OFFLINE_AUTOMATION",
      requestedHours: 1,
    });
    expect(state.career.offlineAutomation?.lastReport).toMatchObject({
      requestedHours: 1,
      appliedHours: 1,
    });
    expect(
      state.career.offlineAutomation?.lastReport?.totalSpend,
    ).toBeLessThanOrEqual(1);
    expect(
      state.career.offlineAutomation?.lastReport?.policyActions.length,
    ).toBeGreaterThan(0);
  });

  it("preserves manual priority and stops at the delegated cash reserve", () => {
    const state = armed();
    const withManual = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
    const deferred = applyCommand(withManual, {
      type: "APPLY_OFFLINE_AUTOMATION",
      requestedHours: 1,
    });
    expect(deferred.career.offlineAutomation?.lastReport).toMatchObject({
      appliedHours: 0,
      stoppedReason: "manual work has priority",
    });

    const capped = applyCommand(armed(192_003), {
      type: "SET_OFFLINE_AUTOMATION",
      enabled: true,
      maxHours: 1,
      spendingCap: 0,
      maxRetries: 0,
      maxRisk: 0.5,
      minEvaluationCoverage: 0,
      reserveCash: 2,
    });
    const report = applyCommand(capped, {
      type: "APPLY_OFFLINE_AUTOMATION",
      requestedHours: 1,
    }).career.offlineAutomation?.lastReport;
    expect(report?.totalSpend).toBe(0);
    expect(report?.stoppedReason).toMatch(/cap|completed|eligible/i);
  });

  it("keeps the processing pause protected during an offline return", () => {
    const paused = applyCommand(armed(192_012), { type: "TOGGLE_PAUSE" });
    const returned = applyCommand(paused, {
      type: "APPLY_OFFLINE_AUTOMATION",
      requestedHours: 1,
    });
    expect(returned.tick).toBe(paused.tick);
    expect(returned.jobs).toEqual(paused.jobs);
    expect(returned.career.offlineAutomation?.lastReport).toMatchObject({
      appliedHours: 0,
      stoppedReason: "processing paused",
    });
  });

  it("persists one return report and does not apply the same report twice on restore", () => {
    const applied = applyCommand(armed(192_004), {
      type: "APPLY_OFFLINE_AUTOMATION",
      requestedHours: 0.5,
    });
    const restored = restoreSimulationState(
      JSON.parse(JSON.stringify(applied)),
      applied.seed,
    );
    expect(restored.career.offlineAutomation?.lastReport).toEqual(
      applied.career.offlineAutomation?.lastReport,
    );
    expect(restored.autoJobs?.completed).toBe(applied.autoJobs?.completed);
    const second = applyCommand(restored, {
      type: "APPLY_OFFLINE_AUTOMATION",
      requestedHours: 0,
    });
    expect(second.career.offlineAutomation?.lastReport?.appliedHours).toBe(0);
    expect(second.resources.money).toBe(restored.resources.money);
    expect(second.autoJobs?.accepted).toBe(restored.autoJobs?.accepted);
    expect(second.autoJobs?.completed).toBe(restored.autoJobs?.completed);
  });

  it("keeps the scaled elapsed clock stable when a return is split into two visible slices", () => {
    const oneSlice = applyCommand(armed(192_008), {
      type: "APPLY_OFFLINE_AUTOMATION",
      requestedHours: 1,
    });
    const firstSlice = applyCommand(armed(192_008), {
      type: "APPLY_OFFLINE_AUTOMATION",
      requestedHours: 0.5,
    });
    const twoSlices = applyCommand(firstSlice, {
      type: "APPLY_OFFLINE_AUTOMATION",
      requestedHours: 0.5,
    });
    expect(twoSlices.tick).toBe(oneSlice.tick);
    expect(twoSlices.autoJobs?.accepted).toBe(oneSlice.autoJobs?.accepted);
    expect(twoSlices.autoJobs?.completed).toBe(oneSlice.autoJobs?.completed);
    expect(twoSlices.career.offlineAutomation?.totalAppliedHours).toBe(1);
    expect(twoSlices.resources.money).toBe(oneSlice.resources.money);
  });

  it("continues routing setup and an eligible upgrade, then restores every rail and report", () => {
    const base = readyState(192_007);
    const unsafe = sealSimulationState({
      ...base,
      jobs: { ...base.jobs, completed: 6, grossEarned: 100 },
      resources: { ...base.resources, money: 80, reputation: 0.5 },
      workloadId: "long-document",
      autoUpgrades: {
        ...createInitialAutoUpgradesState(),
        unlocked: true,
        enabled: true,
        manualCompleted: 6,
        unlockEarnedAtManualCompleted: 6,
        reinvestmentPool: 50,
        reserveCash: 3,
      },
      autoJobs: {
        ...createInitialAutoJobsState(),
        unlocked: true,
        manualCompleted: 6,
        unlockEarnedAtManualCompleted: 6,
        minMarginPercent: 0,
        reserveCash: 1,
      },
    });
    const withJobs = applyCommand(unsafe, {
      type: "SET_AUTO_JOBS",
      enabled: true,
      minMarginPercent: 0,
      reserveCash: 1,
      preferredWorkloadId: "interactive-chat",
    });
    const routed = applyCommand(withJobs, {
      type: "SET_AUTO_ROUTING",
      enabled: true,
      strategy: "profit-per-hour",
      presets: [
        routePreset(base, "away-interactive-route", {
          workloadId: "interactive-chat",
        }),
      ],
    });
    const armedOffline = applyCommand(routed, {
      type: "SET_OFFLINE_AUTOMATION",
      enabled: true,
      maxHours: 1,
      spendingCap: 100,
      maxRetries: 1,
      maxRisk: 0.5,
      minEvaluationCoverage: 0,
      reserveCash: 3,
    });
    const expectedUpgrade = autoUpgradesPreview(armedOffline).selected;
    expect(expectedUpgrade).not.toBeNull();

    const away = applyCommand(armedOffline, {
      type: "APPLY_OFFLINE_AUTOMATION",
      requestedHours: 1,
    });
    const report = away.career.offlineAutomation?.lastReport;
    expect(report?.appliedHours).toBe(1);
    expect(report?.switchingCost).toBeGreaterThan(0);
    expect(report?.upgradeSpend).toBeGreaterThan(0);
    expect(away.autoRouting?.activePresetId).toBe("away-interactive-route");
    expect(away.autoRouting?.setupRemainingSeconds).toBe(0);
    expect(away.autoRouting?.switches).toBeGreaterThan(0);
    expect(
      away.ledger.some(
        (event) =>
          event.routingAction === "switch" &&
          (event.routingSetupDelaySeconds ?? 0) > 0,
      ),
    ).toBe(true);
    expect(away.autoJobs?.accepted).toBeGreaterThan(0);
    expect(away.autoUpgrades?.purchased).toBeGreaterThan(0);
    expect(away.autoUpgrades?.spent).toBe(report?.upgradeSpend);
    const purchasedId = away.autoUpgrades?.lastPurchaseId;
    const purchasedKind = away.autoUpgrades?.lastPurchaseKind;
    expect(purchasedId).toBeTruthy();
    if (purchasedKind === "hardware")
      expect(away.ownedHardwareIds).toContain(purchasedId);
    else if (purchasedKind === "module")
      expect(away.ownedModuleIds).toContain(purchasedId);
    else if (purchasedKind === "expansion")
      expect(away.ownedExpansionIds).toContain(purchasedId);
    if (purchasedKind === "module")
      expect(away.slots.some((slot) => slot.moduleId === purchasedId)).toBe(
        false,
      );

    const restored = restoreSimulationState(
      JSON.parse(JSON.stringify(away)),
      away.seed,
    );
    expect(restored.career.offlineAutomation?.lastReport).toEqual(report);
    expect(restored.autoRouting).toMatchObject({
      activePresetId: "away-interactive-route",
      switches: away.autoRouting?.switches,
      switchingCostsPaid: away.autoRouting?.switchingCostsPaid,
    });
    expect(restored.autoUpgrades).toMatchObject({
      purchased: away.autoUpgrades?.purchased,
      spent: away.autoUpgrades?.spent,
    });
    expect(restored.ownedHardwareIds).toEqual(away.ownedHardwareIds);
    expect(restored.ownedModuleIds).toEqual(away.ownedModuleIds);
    expect(restored.ownedExpansionIds).toEqual(away.ownedExpansionIds);
    expect(restored.resources.money).toBe(away.resources.money);
  });

  it("fails closed for malformed optional automation without resetting the run", () => {
    const state = armed(192_005);
    const malformed = sealSimulationState({
      ...state,
      career: {
        ...state.career,
        offlineAutomation: {
          ...state.career.offlineAutomation!,
          spendingCap: Number.NaN,
          enabled: true,
        },
      },
    });
    const restored = restoreSimulationState(malformed, state.seed);
    expect(restored.seed).toBe(state.seed);
    expect(restored.career.offlineAutomation?.enabled).toBe(false);
    expect(restored.jobs.completed).toBe(state.jobs.completed);
  });

  it("fails closed for inconsistent return-report timing, caps, totals, and accounting", () => {
    const state = applyCommand(armed(192_010), {
      type: "APPLY_OFFLINE_AUTOMATION",
      requestedHours: 1,
    });
    const report = state.career.offlineAutomation?.lastReport;
    expect(report).not.toBeNull();
    if (!report) return;
    const cases = [
      { requestedHours: 999 },
      { appliedHours: report.requestedHours + 0.25 },
      { endTick: state.tick + 1_000_000 },
      { totalSpend: report.totalSpend + 1 },
      { operatingCost: report.operatingCost + 1 },
      { completedJobs: state.jobs.completed + 1 },
      { totalAppliedHours: 0 },
    ] as const;

    for (const change of cases) {
      const malformed = sealSimulationState({
        ...state,
        career: {
          ...state.career,
          offlineAutomation: {
            ...state.career.offlineAutomation!,
            ...("totalAppliedHours" in change ? change : {}),
            lastReport: {
              ...report,
              ...(change as Partial<typeof report>),
            },
          },
        },
      });
      const restored = restoreSimulationState(
        JSON.parse(JSON.stringify(malformed)),
        state.seed,
      );
      expect(restored.career.offlineAutomation).toMatchObject({
        enabled: false,
        lastReport: null,
        totalAppliedHours: 0,
        totalSpend: 0,
      });
      expect(restored.seed).toBe(state.seed);
      expect(restored.tick).toBe(state.tick);
      expect(restored.jobs).toEqual(state.jobs);
      expect(restored.resources).toEqual(state.resources);
    }
  });

  it("keeps a legitimate bounded long absence after a later policy edit", () => {
    const configured = applyCommand(armed(192_011), {
      type: "SET_OFFLINE_AUTOMATION",
      enabled: true,
      maxHours: 8,
      spendingCap: 100,
      maxRetries: 1,
      maxRisk: 0.5,
      minEvaluationCoverage: 0,
      reserveCash: 2,
    });
    const away = applyCommand(configured, {
      type: "APPLY_OFFLINE_AUTOMATION",
      requestedHours: 24,
    });
    const report = away.career.offlineAutomation?.lastReport;
    expect(report).toMatchObject({ requestedHours: 8 });
    expect(report?.appliedHours).toBeLessThanOrEqual(8);

    const edited = applyCommand(away, {
      type: "SET_OFFLINE_AUTOMATION",
      enabled: true,
      maxHours: 0,
      spendingCap: 0,
      maxRetries: 0,
      maxRisk: 0,
      minEvaluationCoverage: 1,
      reserveCash: 25,
    });
    const restored = restoreSimulationState(
      JSON.parse(JSON.stringify(edited)),
      edited.seed,
    );
    expect(restored.career.offlineAutomation).toMatchObject({
      enabled: true,
      maxHours: 0,
      spendingCap: 0,
      maxRetries: 0,
      maxRisk: 0,
      minEvaluationCoverage: 1,
      reserveCash: 25,
      lastReport: report,
    });
  });

  it("rejects malformed command numbers without corrupting the delegated rail", () => {
    const state = armed(192_009);
    const configured = applyCommand(state, {
      type: "SET_OFFLINE_AUTOMATION",
      enabled: true,
      maxHours: Number.NaN,
      spendingCap: Number.POSITIVE_INFINITY,
      maxRetries: Number.NaN,
      maxRisk: Number.NaN,
      minEvaluationCoverage: Number.NaN,
      reserveCash: Number.NaN,
    });
    expect(configured.career.offlineAutomation).toMatchObject({
      enabled: true,
      maxHours: state.career.offlineAutomation?.maxHours,
      spendingCap: state.career.offlineAutomation?.spendingCap,
    });
    const applied = applyCommand(configured, {
      type: "APPLY_OFFLINE_AUTOMATION",
      requestedHours: Number.NaN,
    });
    expect(applied).toEqual(configured);
    expect(applied.career.offlineAutomation?.lastReport).toBeNull();
  });
});
