import { describe, expect, it } from "vitest";
import { applyCommand, createEstablishedScenarioState } from "./engine";
import { benchmarkBuild, currentBuildSnapshot } from "./buildComparison";

describe("round 243 Build Lab trust-boundary probes", () => {
  it("rejects an unknown workload build without throwing or changing the rig", () => {
    const state = createEstablishedScenarioState(243_901);
    const build = {
      ...currentBuildSnapshot(state),
      workloadId: "future-workload",
    };
    const hostileState = {
      ...state,
      unlockedWorkloadIds: [...state.unlockedWorkloadIds, "future-workload"],
    };

    expect(() =>
      applyCommand(hostileState, { type: "RESTORE_BUILD", build }),
    ).not.toThrow();
    const rejected = applyCommand(hostileState, {
      type: "RESTORE_BUILD",
      build,
    });
    expect(rejected.hardwareId).toBe(state.hardwareId);
    expect(rejected.workloadId).toBe(state.workloadId);
    expect(rejected.ledger).toEqual(hostileState.ledger);
  });

  it("rejects an unknown model build without entering metric calculation", () => {
    const state = createEstablishedScenarioState(243_902);
    const build = {
      ...currentBuildSnapshot(state),
      modelTierId: "future-model-tier",
    };
    const hostileState = {
      ...state,
      career: {
        ...state.career,
        unlockedModelTierIds: [
          ...state.career.unlockedModelTierIds,
          "future-model-tier",
        ],
      },
    };

    expect(() =>
      applyCommand(hostileState, { type: "RESTORE_BUILD", build }),
    ).not.toThrow();
    const rejected = applyCommand(hostileState, {
      type: "RESTORE_BUILD",
      build,
    });
    expect(rejected.career.activeModelTierId).toBe(
      state.career.activeModelTierId,
    );
    expect(rejected.ledger).toEqual(hostileState.ledger);
  });

  it("fails closed for a shape-valid but topologically malformed benchmark", () => {
    const state = createEstablishedScenarioState(243_903);
    const current = currentBuildSnapshot(state);
    const malformed = {
      ...current,
      slots: current.slots.map((slot, index) =>
        index === current.slots.length - 1
          ? { ...slot, slotId: "runtime", moduleId: null }
          : { ...slot },
      ),
    };

    const result = benchmarkBuild(state, malformed);
    expect(result.eligibility.eligible).toBe(false);
    expect(result.projectionAvailable).toBe(false);
    expect(result.metrics).toBeNull();
    expect(result.expectedNetPerHour).toBeNull();
  });
});
