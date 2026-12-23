import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createInitialState,
  restoreSimulationState,
  sealSimulationState,
} from "./engine";
import type { LaboratoryPipelineId, SimulationState } from "./types";
import { createInitialLaboratoryMegaprojectState } from "./labMegaprojects";

const pipeline = (
  id: LaboratoryPipelineId,
  machineId: "bench-node" | "parallel-rack",
  settledRuns: readonly {
    sequence: number;
    completed: boolean;
    startedAtTick: number;
    finishedAtTick: number;
  }[] = [],
) => ({
  id,
  machineIds: [machineId],
  waitingRuns: 0,
  activeRun: null,
  completedRuns: settledRuns.filter((run) => run.completed).length,
  failedRuns: settledRuns.filter((run) => !run.completed).length,
  lastRunTick: settledRuns.at(-1)?.finishedAtTick ?? null,
  settledRuns,
});

function establishedState(seed = 210_001): SimulationState {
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
      machines: [
        {
          id: "bench-node",
          acquiredAtTick: 0,
          specialization: "reproducibility",
        },
        { id: "parallel-rack", acquiredAtTick: 0, specialization: "research" },
      ],
      pipelines: [
        pipeline("reproducibility", "bench-node"),
        pipeline("research", "parallel-rack"),
      ],
      collaboratorIds: ["mira-voss", "eli-sato"],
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

function startedState(): SimulationState {
  return applyCommand(establishedState(), {
    type: "START_LAB_MEGAPROJECT",
    projectId: "evidence-atlas",
    leadResearcherId: "mira-voss",
    supportResearcherIds: ["eli-sato"],
  });
}

function restoreWithPipeline(
  state: SimulationState,
  settlementRuns: readonly {
    sequence: number;
    completed: boolean;
    startedAtTick: number;
    finishedAtTick: number;
  }[],
  recordPatch: Record<string, unknown>,
  pipelinePatch: Record<string, unknown> = {},
) {
  const rail = state.laboratory.megaprojects!;
  const next = sealSimulationState({
    ...state,
    tick: 20,
    laboratory: {
      ...state.laboratory,
      pipelines: state.laboratory.pipelines.map((item) =>
        item.id === "reproducibility"
          ? {
              ...pipeline("reproducibility", "bench-node", settlementRuns),
              ...pipelinePatch,
            }
          : item,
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

describe("Round 210 independent typed settlement provenance", () => {
  it("accepts mixed outcomes only when the credited success is the same pipeline settlement", () => {
    const restored = restoreWithPipeline(
      startedState(),
      [
        { sequence: 1, completed: false, startedAtTick: 8, finishedAtTick: 10 },
        { sequence: 2, completed: true, startedAtTick: 12, finishedAtTick: 20 },
      ],
      {
        status: "choice",
        stageIndex: 0,
        stageProgress: 1,
        successfulRuns: 1,
        failedRuns: 1,
        creditedRunKeys: ["reproducibility:1", "reproducibility:2"],
      },
    );
    expect(restored.laboratory.megaprojects?.activeProjectId).toBe(
      "evidence-atlas",
    );
    expect(restored.laboratory.megaprojects?.records[0]?.stageIndex).toBe(0);
  });

  it("rejects a success claim when the same pipeline sequence is failed", () => {
    const restored = restoreWithPipeline(
      startedState(),
      [
        { sequence: 1, completed: false, startedAtTick: 8, finishedAtTick: 10 },
        {
          sequence: 2,
          completed: false,
          startedAtTick: 12,
          finishedAtTick: 20,
        },
      ],
      {
        status: "choice",
        stageIndex: 0,
        stageProgress: 1,
        successfulRuns: 1,
        failedRuns: 1,
        creditedRunKeys: ["reproducibility:1", "reproducibility:2"],
      },
    );
    expect(restored.laboratory.megaprojects?.activeProjectId).toBeNull();
    expect(restored.laboratory.megaprojects?.records[0]?.status).toBe(
      "available",
    );
  });

  it("rejects an outcome that belongs to another lane even when aggregate counters match", () => {
    const state = startedState();
    const next = sealSimulationState({
      ...state,
      tick: 20,
      laboratory: {
        ...state.laboratory,
        pipelines: state.laboratory.pipelines.map((item) =>
          item.id === "research"
            ? pipeline("research", "parallel-rack", [
                {
                  sequence: 1,
                  completed: true,
                  startedAtTick: 8,
                  finishedAtTick: 20,
                },
              ])
            : item,
        ),
        megaprojects: {
          ...state.laboratory.megaprojects!,
          records: state.laboratory.megaprojects!.records.map((record) =>
            record.id === "evidence-atlas"
              ? {
                  ...record,
                  status: "choice" as const,
                  stageIndex: 0,
                  stageProgress: 1,
                  successfulRuns: 1,
                  failedRuns: 0,
                  creditedRunKeys: ["reproducibility:1"],
                }
              : record,
          ),
        },
      },
    });
    const restored = restoreSimulationState(
      JSON.parse(JSON.stringify(next)),
      state.seed,
    );
    expect(restored.laboratory.megaprojects?.activeProjectId).toBeNull();
  });

  it.each([
    {
      label: "out-of-order settlement history",
      runs: [
        { sequence: 2, completed: true, startedAtTick: 8, finishedAtTick: 10 },
        {
          sequence: 1,
          completed: false,
          startedAtTick: 12,
          finishedAtTick: 20,
        },
      ],
      pipelinePatch: {},
    },
    {
      label: "duplicate settlement sequence",
      runs: [
        { sequence: 1, completed: true, startedAtTick: 8, finishedAtTick: 10 },
        {
          sequence: 1,
          completed: false,
          startedAtTick: 12,
          finishedAtTick: 20,
        },
      ],
      pipelinePatch: {},
    },
    {
      label: "last-run tick mismatch",
      runs: [
        { sequence: 1, completed: true, startedAtTick: 8, finishedAtTick: 20 },
      ],
      pipelinePatch: { lastRunTick: 19 },
    },
  ])("resets the optional rail for $label", ({ runs, pipelinePatch }) => {
    const restored = restoreWithPipeline(
      startedState(),
      runs,
      {
        status: "choice",
        stageIndex: 0,
        stageProgress: 1,
        successfulRuns: 1,
        failedRuns: 0,
        creditedRunKeys: ["reproducibility:1"],
      },
      pipelinePatch,
    );
    expect(restored.laboratory.megaprojects?.activeProjectId).toBeNull();
    expect(restored.laboratory.megaprojects?.records[0]?.status).toBe(
      "available",
    );
  });
});
