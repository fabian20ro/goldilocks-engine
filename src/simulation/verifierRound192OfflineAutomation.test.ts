import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialAutoRoutingState,
  createInitialAutoUpgradesState,
  createInitialOfflineAutomation,
  restoreSimulationState,
  sealSimulationState,
} from "./engine";

function armed(seed: number) {
  const base = createEstablishedScenarioState(seed);
  const state = sealSimulationState({
    ...base,
    jobs: { ...base.jobs, completed: 6 },
    resources: { ...base.resources, money: 40, reputation: 0.5 },
    autoJobs: {
      ...createInitialAutoJobsState(),
      unlocked: true,
      enabled: true,
      manualCompleted: 6,
      unlockEarnedAtManualCompleted: 6,
      minMarginPercent: 0,
      reserveCash: 1,
    },
    autoRouting: createInitialAutoRoutingState(),
    autoUpgrades: createInitialAutoUpgradesState(),
    career: {
      ...base.career,
      offlineAutomation: {
        ...createInitialOfflineAutomation(),
        enabled: true,
        maxHours: 1,
        spendingCap: 10,
        maxRetries: 0,
        maxRisk: 1,
        reserveCash: 1,
      },
    },
  });
  return state;
}

describe("Round 192 independent Offline Automation probes", () => {
  it("rejects a report whose request and end tick exceed the bounded state", () => {
    const state = createEstablishedScenarioState(192_901);
    const malformed = sealSimulationState({
      ...state,
      career: {
        ...state.career,
        offlineAutomation: {
          ...createInitialOfflineAutomation(),
          enabled: true,
          lastReport: {
            requestedHours: 999,
            appliedHours: 1,
            completedJobs: 0,
            failedJobs: 0,
            gross: 0,
            operatingCost: 0,
            switchingCost: 0,
            upgradeSpend: 0,
            totalSpend: 0,
            deferredDecisions: [],
            incidents: [],
            newEvidence: [],
            policyActions: [],
            stoppedReason: "forged",
            startTick: 0,
            endTick: state.tick + 999_999,
          },
        },
      },
    });
    const restored = restoreSimulationState(malformed, state.seed);
    expect(restored.career.offlineAutomation).toMatchObject({
      enabled: false,
      lastReport: null,
      totalAppliedHours: 0,
      totalSpend: 0,
    });
  });

  it("stops after the first failure when the delegated retry limit is zero", () => {
    let found = false;
    for (let seed = 1; seed <= 80 && !found; seed += 1) {
      const state = armed(seed);
      const applied = applyCommand(state, {
        type: "APPLY_OFFLINE_AUTOMATION",
        requestedHours: 1,
      });
      const report = applied.career.offlineAutomation?.lastReport;
      if ((report?.failedJobs ?? 0) > 0) {
        found = true;
        expect(report?.failedJobs).toBe(1);
        expect(report?.stoppedReason).toBe("retry limit reached");
      }
    }
    expect(found).toBe(true);
  });
});
