import { describe, expect, it } from "vitest";
import {
  createInitialState,
  restoreSimulationState,
  sealSimulationState,
} from "./engine";
import { createInitialLaboratoryMegaprojectState } from "./labMegaprojects";
import { isLaboratoryStateShapeValid } from "./laboratory";
import type { SimulationState } from "./types";

function establishedState(seed = 207_901): SimulationState {
  const initial = createInitialState(seed);
  return sealSimulationState({
    ...initial,
    resources: { ...initial.resources, money: 120, reputation: 1 },
    research: {
      ...initial.research,
      availableResearcherIds: [],
      recruitedResearcherIds: ["mira-voss", "noor-adebayo", "eli-sato"],
    },
    laboratory: {
      ...initial.laboratory,
      unlocked: true,
      unlockedAtTick: 0,
      scenarioUnlockIds: [initial.laboratory.scenarioId],
      machines: [
        {
          id: "bench-node",
          acquiredAtTick: 0,
          specialization: "reproducibility",
        },
        { id: "parallel-rack", acquiredAtTick: 0, specialization: "research" },
        { id: "evidence-rig", acquiredAtTick: 0, specialization: "delivery" },
      ],
      pipelines: [
        {
          ...initial.laboratory.pipelines[0]!,
          machineIds: ["bench-node"],
        },
        {
          id: "research",
          machineIds: ["parallel-rack"],
          waitingRuns: 0,
          activeRun: null,
          completedRuns: 0,
          failedRuns: 0,
          lastRunTick: null,
        },
        {
          id: "delivery",
          machineIds: ["evidence-rig"],
          waitingRuns: 0,
          activeRun: null,
          completedRuns: 0,
          failedRuns: 0,
          lastRunTick: null,
        },
      ],
      collaboratorIds: ["mira-voss", "noor-adebayo", "eli-sato"],
      infrastructure: {
        powerTier: 1,
        coolingTier: 1,
        spaceTier: 1,
        mode: "balanced",
        totalInvestment: 18,
        lastActionTick: null,
      },
      megaprojects: createInitialLaboratoryMegaprojectState(),
    },
  });
}

function restoreWithMegaproject(
  megaprojects: unknown,
  seed = 207_901,
  simulationTick = 100,
): SimulationState {
  const state = { ...establishedState(seed), tick: simulationTick };
  if (!isLaboratoryStateShapeValid(state.laboratory, state.tick)) {
    throw new Error("verifier fixture must be a valid Laboratory state");
  }
  const malformed = sealSimulationState({
    ...state,
    laboratory: { ...state.laboratory, megaprojects },
  } as unknown as SimulationState);
  return restoreSimulationState(
    JSON.parse(JSON.stringify(malformed)),
    state.seed,
  );
}

describe("Round 207 independent Research Teams restore probes", () => {
  it("rejects active ghost counters without persisted run keys", () => {
    const state = establishedState();
    const rail = state.laboratory.megaprojects!;
    const restored = restoreWithMegaproject({
      ...rail,
      activeProjectId: "evidence-atlas",
      records: rail.records.map((record) =>
        record.id === "evidence-atlas"
          ? {
              ...record,
              status: "active" as const,
              leadResearcherId: "mira-voss",
              supportResearcherIds: ["eli-sato"],
              startedAtTick: 0,
              successfulRuns: 1,
              failedRuns: 0,
              stageProgress: 0,
              creditedRunKeys: [],
            }
          : record,
      ),
    });
    expect(restored.laboratory.megaprojects?.activeProjectId).toBeNull();
    expect(
      restored.laboratory.megaprojects?.records.every(
        (record) => record.status === "available",
      ),
    ).toBe(true);
  });

  it("rejects a completed record whose reward is from an earlier stage", () => {
    const state = establishedState(207_902);
    const rail = state.laboratory.megaprojects!;
    const restored = restoreWithMegaproject(
      {
        ...rail,
        lastProjectId: "evidence-atlas",
        records: rail.records.map((record) =>
          record.id === "evidence-atlas"
            ? {
                ...record,
                status: "completed" as const,
                leadResearcherId: "mira-voss",
                supportResearcherIds: ["eli-sato"],
                startedAtTick: 0,
                completedAtTick: 20,
                stageIndex: 3,
                choiceIds: [
                  "atlas-small-slice",
                  "atlas-lock-seed",
                  "atlas-private-validation",
                ],
                rewardId: "atlas-open-protocol" as const,
                successfulRuns: 3,
                failedRuns: 0,
                creditedRunKeys: ["r1", "r2", "r3"],
              }
            : record,
        ),
      },
      state.seed,
    );
    expect(restored.laboratory.megaprojects?.lastProjectId).toBeNull();
    expect(
      restored.laboratory.megaprojects?.records.every(
        (record) => record.status === "available",
      ),
    ).toBe(true);
  });

  it("rejects a completed record whose completion precedes its start", () => {
    const state = establishedState(207_903);
    const rail = state.laboratory.megaprojects!;
    const restored = restoreWithMegaproject(
      {
        ...rail,
        lastProjectId: "evidence-atlas",
        records: rail.records.map((record) =>
          record.id === "evidence-atlas"
            ? {
                ...record,
                status: "completed" as const,
                leadResearcherId: "mira-voss",
                supportResearcherIds: ["eli-sato"],
                startedAtTick: 30,
                completedAtTick: 20,
                stageIndex: 3,
                choiceIds: [
                  "atlas-small-slice",
                  "atlas-lock-seed",
                  "atlas-open-protocol",
                ],
                rewardId: "atlas-open-protocol" as const,
                successfulRuns: 3,
                failedRuns: 0,
                creditedRunKeys: ["r1", "r2", "r3"],
              }
            : record,
        ),
      },
      state.seed,
    );
    expect(restored.laboratory.megaprojects?.lastProjectId).toBeNull();
    expect(
      restored.laboratory.megaprojects?.records.every(
        (record) => record.status === "available",
      ),
    ).toBe(true);
  });
});
