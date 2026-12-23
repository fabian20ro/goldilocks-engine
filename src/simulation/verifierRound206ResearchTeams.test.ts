import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createInitialState,
  restoreSimulationState,
  sealSimulationState,
  tick,
} from "./engine";
import {
  createInitialLaboratoryMegaprojectState,
  isLaboratoryMegaprojectStateShapeValid,
  laboratoryMegaprojectReadiness,
} from "./labMegaprojects";
import { isLaboratoryStateShapeValid } from "./laboratory";
import type { SimulationState } from "./types";

function establishedState(seed = 206_901): SimulationState {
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

describe("Round 206 independent research-team probes", () => {
  it("does not infer stage credit from completed work that predates a project", () => {
    const state = establishedState();
    const withHistory = sealSimulationState({
      ...state,
      laboratory: {
        ...state.laboratory,
        pipelines: state.laboratory.pipelines.map((pipeline) =>
          pipeline.id === "reproducibility"
            ? { ...pipeline, completedRuns: 3, lastRunTick: 12 }
            : pipeline,
        ),
      },
    });
    const started = applyCommand(withHistory, {
      type: "START_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      leadResearcherId: "mira-voss",
      supportResearcherIds: ["eli-sato"],
    });
    const record = started.laboratory.megaprojects?.records.find(
      (item) => item.id === "evidence-atlas",
    );
    expect(record?.stageProgress).toBe(0);
    expect(record?.successfulRuns).toBe(0);
  });

  it("resets only malformed megaproject state and preserves the Lab run", () => {
    const state = establishedState(206_902);
    const malformed = sealSimulationState({
      ...state,
      resources: { ...state.resources, money: 77.25 },
      laboratory: {
        ...state.laboratory,
        machines: [{ id: "bench-node", acquiredAtTick: 0 }],
        megaprojects: {
          records: [{ id: "evidence-atlas", status: "active", stageIndex: 99 }],
          activeProjectId: "evidence-atlas",
          lastProjectId: null,
        },
      },
    } as unknown as SimulationState);
    const restored = restoreSimulationState(
      JSON.parse(JSON.stringify(malformed)),
      state.seed,
    );
    expect(restored.resources.money).toBe(77.25);
    expect(restored.laboratory.machines).toEqual([
      {
        id: "bench-node",
        acquiredAtTick: 0,
        specialization: "generalist",
      },
    ]);
    expect(restored.laboratory.megaprojects?.activeProjectId).toBeNull();
    expect(restored.laboratory.megaprojects?.records).toHaveLength(3);
  });

  it("rejects a project choice from a different stage without mutating rewards", () => {
    const started = applyCommand(establishedState(206_903), {
      type: "START_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      leadResearcherId: "mira-voss",
      supportResearcherIds: ["eli-sato"],
    });
    const rejected = applyCommand(started, {
      type: "CHOOSE_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      choiceId: "atlas-open-protocol",
    });
    expect(rejected.laboratory.megaprojects).toEqual(
      started.laboratory.megaprojects,
    );
    expect(rejected.research.strategicOptionIds).toEqual(
      started.research.strategicOptionIds,
    );
    expect(rejected.ledger.at(-1)?.kind).toBe("warning");
  });

  it("keeps stage credit idempotent through restore and queued completion", () => {
    let state = applyCommand(establishedState(206_904), {
      type: "START_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      leadResearcherId: "mira-voss",
      supportResearcherIds: ["eli-sato"],
    });
    state = applyCommand(state, {
      type: "QUEUE_LAB_RUN",
      pipelineId: "reproducibility",
    });
    const restoredBeforeRun = restoreSimulationState(
      JSON.parse(JSON.stringify(sealSimulationState(state))),
      state.seed,
    );
    const completed = tick(restoredBeforeRun, 600);
    const record = completed.laboratory.megaprojects?.records.find(
      (item) => item.id === "evidence-atlas",
    );
    expect(
      (record?.successfulRuns ?? 0) + (record?.failedRuns ?? 0),
    ).toBeGreaterThan(0);
    const replay = tick(
      restoreSimulationState(
        JSON.parse(JSON.stringify(sealSimulationState(completed))),
        completed.seed,
      ),
      0,
    );
    const replayRecord = replay.laboratory.megaprojects?.records.find(
      (item) => item.id === "evidence-atlas",
    );
    expect(replayRecord?.successfulRuns).toBe(record?.successfulRuns);
    expect(replayRecord?.failedRuns).toBe(record?.failedRuns);
  });

  it("reports concrete prerequisites for an incompatible team and lab", () => {
    const state = establishedState(206_905);
    const readiness = laboratoryMegaprojectReadiness(
      {
        ...state.laboratory,
        machines: state.laboratory.machines.map((machine) => ({
          ...machine,
          specialization: "generalist",
        })),
        infrastructure: {
          ...state.laboratory.infrastructure!,
          powerTier: 0,
        },
      },
      "adaptive-grid",
      "mira-voss",
      ["mira-voss"],
    );
    expect(readiness.ready).toBe(false);
    expect(readiness.reasons.join(" ")).toMatch(
      /research|delivery|power|Lead and support|support collaborator/i,
    );
  });

  it("resets semantically inconsistent optional-rail counters instead of preserving ghost credits", () => {
    const state = establishedState(206_906);
    expect(isLaboratoryStateShapeValid(state.laboratory, state.tick)).toBe(
      true,
    );
    const malformed = sealSimulationState({
      ...state,
      laboratory: {
        ...state.laboratory,
        megaprojects: {
          records: state.laboratory.megaprojects!.records.map((record) =>
            record.id === "evidence-atlas"
              ? {
                  ...record,
                  creditedRunKeys: ["ghost-run"],
                  successfulRuns: 1,
                  teamScore: 0.9,
                }
              : record,
          ),
          activeProjectId: null,
          lastProjectId: null,
        },
      },
    });
    const restored = restoreSimulationState(
      JSON.parse(JSON.stringify(malformed)),
      state.seed,
    );
    expect(restored.resources.money).toBe(120);
    const atlas = restored.laboratory.megaprojects?.records.find(
      (record) => record.id === "evidence-atlas",
    );
    expect(atlas?.creditedRunKeys).toEqual([]);
    expect(atlas?.successfulRuns).toBe(0);
    expect(atlas?.teamScore).toBe(0);
  });

  it("does not retain a final reward on an unfinished project rail", () => {
    const state = establishedState(206_907);
    expect(
      isLaboratoryMegaprojectStateShapeValid(
        state.laboratory.megaprojects,
        state.laboratory,
        state.tick,
      ),
    ).toBe(true);
    const malformed = sealSimulationState({
      ...state,
      laboratory: {
        ...state.laboratory,
        megaprojects: {
          records: state.laboratory.megaprojects!.records.map((record) =>
            record.id === "evidence-atlas"
              ? {
                  ...record,
                  status: "active" as const,
                  leadResearcherId: "mira-voss" as const,
                  supportResearcherIds: ["eli-sato"] as const,
                  startedAtTick: 0,
                  rewardId: "atlas-open-protocol" as const,
                }
              : record,
          ),
          activeProjectId: "evidence-atlas" as const,
          lastProjectId: null,
        },
      },
    });
    const restored = restoreSimulationState(
      JSON.parse(JSON.stringify(malformed)),
      state.seed,
    );
    expect(restored.resources.money).toBe(120);
    const atlas = restored.laboratory.megaprojects?.records.find(
      (record) => record.id === "evidence-atlas",
    );
    expect(atlas?.status).toBe("available");
    expect(atlas?.rewardId).toBeNull();
    expect(restored.laboratory.megaprojects?.activeProjectId).toBeNull();
  });
});
