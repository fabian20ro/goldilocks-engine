import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialOfflineAutomation,
  restoreSimulationState,
  sealSimulationState,
} from "./engine";

function armed(seed = 193_001) {
  const base = createEstablishedScenarioState(seed);
  const state = sealSimulationState({
    ...base,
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
    career: {
      ...base.career,
      offlineAutomation: {
        ...createInitialOfflineAutomation(),
        enabled: true,
        maxHours: 1,
        spendingCap: 10,
        maxRetries: 1,
        maxRisk: 1,
        minEvaluationCoverage: 0,
        reserveCash: 1,
      },
    },
  });
  return applyCommand(state, {
    type: "APPLY_OFFLINE_AUTOMATION",
    requestedHours: 1,
  });
}

describe("Round 193 independent Offline Automation probes", () => {
  it("rejects cumulative spend that is not backed by durable rails", () => {
    const state = armed();
    const malformed = sealSimulationState({
      ...state,
      career: {
        ...state.career,
        offlineAutomation: {
          ...state.career.offlineAutomation!,
          totalSpend: 99,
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
    expect(restored.jobs).toEqual(state.jobs);
    expect(restored.resources).toEqual(state.resources);
  });

  it("rejects cumulative applied hours that exceed the restored clock", () => {
    const state = armed(193_002);
    const malformed = sealSimulationState({
      ...state,
      career: {
        ...state.career,
        offlineAutomation: {
          ...state.career.offlineAutomation!,
          totalAppliedHours: 99,
        },
      },
    });
    const restored = restoreSimulationState(
      JSON.parse(JSON.stringify(malformed)),
      state.seed,
    );
    expect(restored.career.offlineAutomation?.enabled).toBe(false);
    expect(restored.career.offlineAutomation?.lastReport).toBeNull();
    expect(restored.tick).toBe(state.tick);
  });

  it("keeps valid policy edits after a bounded report", () => {
    const state = armed(193_003);
    const edited = applyCommand(state, {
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
      lastReport: edited.career.offlineAutomation?.lastReport,
    });
  });
});
