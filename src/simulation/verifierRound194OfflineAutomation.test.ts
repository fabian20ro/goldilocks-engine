import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialOfflineAutomation,
  restoreSimulationState,
  sealSimulationState,
} from "./engine";

function armed(seed: number) {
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

describe("Round 194 independent Offline Automation probes", () => {
  it("keeps a valid bounded return report after restore", () => {
    const state = armed(194_001);
    const restored = restoreSimulationState(
      JSON.parse(JSON.stringify(sealSimulationState(state))),
      state.seed,
    );
    expect(restored.career.offlineAutomation).toEqual(
      state.career.offlineAutomation,
    );
    expect(restored.tick).toBe(state.tick);
  });

  it("rejects a report interval with a negative start tick", () => {
    const state = armed(194_002);
    const malformed = sealSimulationState({
      ...state,
      career: {
        ...state.career,
        offlineAutomation: {
          ...state.career.offlineAutomation!,
          lastReport: {
            ...state.career.offlineAutomation!.lastReport!,
            startTick: -1,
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
      totalAppliedHours: 0,
      totalSpend: 0,
      lastReport: null,
    });
    expect(restored.jobs).toEqual(state.jobs);
    expect(restored.resources).toEqual(state.resources);
  });

  it("does not consume another interval when a zero-hour command follows a return", () => {
    const state = armed(194_003);
    const before = state.career.offlineAutomation!.totalAppliedHours;
    const again = applyCommand(state, {
      type: "APPLY_OFFLINE_AUTOMATION",
      requestedHours: 0,
    });
    expect(again.career.offlineAutomation!.totalAppliedHours).toBe(before);
    expect(again.tick).toBe(state.tick);
    expect(again.resources.money).toBe(state.resources.money);
  });
});
