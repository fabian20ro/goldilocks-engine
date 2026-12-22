import { describe, expect, it } from "vitest";
import {
  createInitialState,
  createEstablishedScenarioState,
  isStateValid,
  restoreSimulationState,
  sealSimulationState,
} from "./engine";

describe("Round 189 independent Breakthroughs probes", () => {
  it("fails closed when a sealed save claims a locked breakthrough is active", () => {
    const state = createInitialState(189001);
    const forged = sealSimulationState({
      ...state,
      breakthroughs: {
        ...state.breakthroughs!,
        discoveredIds: ["parallel-processing"],
        activeIds: ["parallel-processing"],
      },
    });
    expect(isStateValid(forged)).toBe(true);
    const restored = restoreSimulationState(forged, state.seed);
    expect(restored.breakthroughs?.activeIds).toEqual([]);
    expect(restored.breakthroughs?.discoveredIds).toEqual([]);
  });

  it("keeps a legacy save without the optional rail undiscovered", () => {
    const base = createEstablishedScenarioState(189002);
    const state = sealSimulationState({
      ...base,
      jobs: { ...base.jobs, completed: 14 },
      ownedExpansionIds: ["workstation-expansion-i"],
      resources: { ...base.resources, electricityKwh: 0.2, reputation: 0.6 },
      autoJobs: {
        ...base.autoJobs!,
        unlocked: true,
        manualCompleted: 14,
        unlockEarnedAtManualCompleted: 3,
        accepted: 0,
        completed: 0,
        failed: 0,
      },
    });
    const withoutRail = { ...state, breakthroughs: undefined };
    const restored = restoreSimulationState(sealSimulationState(withoutRail));
    expect(restored.breakthroughs?.discoveredIds).toEqual([]);
    expect(restored.breakthroughs?.activeIds).toEqual([]);
  });

  it("rejects optimization progress for a workload outside the catalog", () => {
    const state = createInitialState(189003);
    const forged = sealSimulationState({
      ...state,
      breakthroughs: {
        ...state.breakthroughs!,
        optimizationByWorkload: { "deleted-workload": 5 },
      },
    });
    const restored = restoreSimulationState(forged, state.seed);
    expect(restored.breakthroughs?.optimizationByWorkload).toEqual({});
  });
});
