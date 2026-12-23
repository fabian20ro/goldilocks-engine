import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createInitialState,
  restoreSimulationState,
  sealSimulationState,
} from "./engine";
import type { LaboratoryMegaprojectRecord, SimulationState } from "./types";

function establishedState(seed = 209_001): SimulationState {
  const initial = createInitialState(seed);
  return sealSimulationState({
    ...initial,
    resources: { ...initial.resources, money: 100, reputation: 1 },
    research: {
      ...initial.research,
      availableResearcherIds: [],
      recruitedResearcherIds: ["mira-voss", "eli-sato"],
    },
    laboratory: {
      ...initial.laboratory,
      unlocked: true,
      unlockedAtTick: 0,
      scenarioId: "limited-hardware",
      scenarioUnlockIds: ["limited-hardware"],
      scenarioProgress: {
        ...initial.laboratory.scenarioProgress,
        "limited-hardware": 1,
      },
      machines: [
        {
          id: "bench-node",
          acquiredAtTick: 0,
          specialization: "reproducibility",
        },
        { id: "parallel-rack", acquiredAtTick: 0, specialization: "research" },
      ],
      pipelines: [
        { ...initial.laboratory.pipelines[0]!, machineIds: ["bench-node"] },
        {
          id: "research",
          machineIds: ["parallel-rack"],
          waitingRuns: 0,
          activeRun: null,
          completedRuns: 0,
          failedRuns: 0,
          lastRunTick: null,
        },
      ],
      collaboratorIds: ["mira-voss", "eli-sato"],
      infrastructure: {
        ...(initial.laboratory.infrastructure ?? {
          powerTier: 0,
          coolingTier: 0,
          spaceTier: 0,
          mode: "balanced" as const,
          totalInvestment: 0,
          lastActionTick: null,
        }),
        powerTier: 1,
        coolingTier: 1,
        spaceTier: 1,
        totalInvestment: 18,
      },
    },
  });
}

function startedState(): SimulationState {
  return applyCommand(establishedState(), {
    type: "START_LAB_MEGAPROJECT",
    projectId: "evidence-atlas",
    leadResearcherId: "mira-voss",
    supportResearcherIds: ["eli-sato"],
  });
}

function restoreWithPipelineMismatch(
  state: SimulationState,
  recordPatch: Partial<LaboratoryMegaprojectRecord>,
): SimulationState {
  const rail = state.laboratory.megaprojects!;
  const next = sealSimulationState({
    ...state,
    tick: 10,
    laboratory: {
      ...state.laboratory,
      pipelines: state.laboratory.pipelines.map((pipeline) =>
        pipeline.id === "reproducibility"
          ? { ...pipeline, completedRuns: 0, failedRuns: 1, lastRunTick: 10 }
          : { ...pipeline, completedRuns: 1, failedRuns: 0, lastRunTick: 10 },
      ),
      megaprojects: {
        ...rail,
        records: rail.records.map((record) =>
          record.id === "evidence-atlas"
            ? { ...record, ...recordPatch }
            : record,
        ),
      },
    },
  });
  return restoreSimulationState(JSON.parse(JSON.stringify(next)), state.seed);
}

describe("Round 209 Research Teams pipeline provenance", () => {
  it("rejects successful megaproject credit backed only by a failed stage pipeline", () => {
    const state = startedState();
    const restored = restoreWithPipelineMismatch(state, {
      status: "active",
      stageIndex: 1,
      stageProgress: 0,
      successfulRuns: 1,
      failedRuns: 0,
      choiceIds: ["atlas-small-slice"],
      creditedRunKeys: ["reproducibility:1"],
    });
    expect(restored.laboratory.megaprojects?.activeProjectId).toBeNull();
    expect(restored.laboratory.megaprojects?.records[0]?.status).toBe(
      "available",
    );
  });
});
