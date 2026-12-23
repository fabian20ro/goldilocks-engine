import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createInitialState,
  restoreSimulationState,
  sealSimulationState,
} from "./engine";
import type { LaboratoryMegaprojectRecord, SimulationState } from "./types";

function establishedState(seed = 208_401): SimulationState {
  const initial = createInitialState(seed);
  return sealSimulationState({
    ...initial,
    resources: { ...initial.resources, money: 100, reputation: 1 },
    research: {
      ...initial.research,
      availableResearcherIds: [],
      recruitedResearcherIds: ["mira-voss", "noor-adebayo", "eli-sato"],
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

function startedState(seed = 208_402): SimulationState {
  return applyCommand(establishedState(seed), {
    type: "START_LAB_MEGAPROJECT",
    projectId: "evidence-atlas",
    leadResearcherId: "mira-voss",
    supportResearcherIds: ["eli-sato"],
  });
}

function restoreWithRecord(
  state: SimulationState,
  recordPatch: Partial<LaboratoryMegaprojectRecord>,
): SimulationState {
  const rail = state.laboratory.megaprojects!;
  const next = sealSimulationState({
    ...state,
    laboratory: {
      ...state.laboratory,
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

describe("Round 208 independent megaproject provenance probes", () => {
  it("rejects a successful stage key absent from the real pipeline counters", () => {
    const state = startedState();
    const restored = restoreWithRecord(state, {
      status: "choice",
      stageProgress: 1,
      successfulRuns: 1,
      failedRuns: 0,
      creditedRunKeys: ["reproducibility:99"],
    });
    expect(restored.laboratory.megaprojects?.activeProjectId).toBeNull();
    expect(restored.laboratory.megaprojects?.records[0]?.status).toBe(
      "available",
    );
  });

  it("rejects a failed stage key absent from the real pipeline counters", () => {
    const state = startedState(208_403);
    const restored = restoreWithRecord(state, {
      status: "active",
      stageProgress: 0,
      successfulRuns: 0,
      failedRuns: 1,
      creditedRunKeys: ["reproducibility:99"],
    });
    expect(restored.laboratory.megaprojects?.activeProjectId).toBeNull();
    expect(restored.laboratory.megaprojects?.records[0]?.failedRuns).toBe(0);
  });

  it("keeps a valid zero-progress active project when no run has settled", () => {
    const state = startedState(208_404);
    const restored = restoreSimulationState(
      JSON.parse(JSON.stringify(sealSimulationState(state))),
      state.seed,
    );
    expect(restored.laboratory.megaprojects?.activeProjectId).toBe(
      "evidence-atlas",
    );
    expect(restored.laboratory.megaprojects?.records[0]?.successfulRuns).toBe(
      0,
    );
  });
});
