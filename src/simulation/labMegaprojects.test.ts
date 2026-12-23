import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createInitialState,
  restoreSimulationState,
  sealSimulationState,
  tick,
} from "./engine";
import {
  applyLaboratoryMegaprojectRunProgress,
  createInitialLaboratoryMegaprojectState,
  findLaboratoryMegaproject,
  isLaboratoryMegaprojectStateShapeValid,
  laboratoryMegaprojectReadiness,
  laboratoryMegaprojectTeamFit,
} from "./labMegaprojects";
import type {
  LaboratoryMachineId,
  LaboratoryMegaprojectChoiceId,
  LaboratoryMegaprojectRecord,
  LaboratoryPipelineId,
  SimulationState,
} from "./types";

const pipeline = (
  id: LaboratoryPipelineId,
  machineId: LaboratoryMachineId,
) => ({
  id,
  machineIds: [machineId],
  waitingRuns: 0,
  activeRun: null,
  completedRuns: 0,
  failedRuns: 0,
  lastRunTick: null,
});

function establishedMegaprojectState(seed = 206_001): SimulationState {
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
        { id: "evidence-rig", acquiredAtTick: 0, specialization: "delivery" },
      ],
      pipelines: [
        pipeline("reproducibility", "bench-node"),
        pipeline("research", "parallel-rack"),
        pipeline("delivery", "evidence-rig"),
      ],
      collaboratorIds: ["mira-voss", "noor-adebayo", "eli-sato"],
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
      megaprojects: createInitialLaboratoryMegaprojectState(),
    },
  });
}

function creditRun(
  state: SimulationState,
  pipelineId: LaboratoryPipelineId,
  runKey: string,
  completed = true,
): SimulationState {
  const activeRecord = state.laboratory.megaprojects?.records.find(
    (record) => record.id === state.laboratory.megaprojects?.activeProjectId,
  );
  const activeProject = activeRecord
    ? findLaboratoryMegaproject(activeRecord.id)
    : undefined;
  const parsedSequence = Number(runKey.split(":").at(-1));
  const pipeline = state.laboratory.pipelines.find(
    (item) => item.id === pipelineId,
  );
  const duplicate = activeRecord?.creditedRunKeys.includes(runKey) ?? false;
  const matchingStage =
    activeRecord?.status === "active" &&
    activeProject?.stages[activeRecord.stageIndex]?.pipelineId === pipelineId;
  const existingPipelineRuns = pipeline
    ? pipeline.completedRuns + pipeline.failedRuns
    : Number.NaN;
  const laboratory =
    pipeline && matchingStage && !duplicate
      ? {
          ...state.laboratory,
          pipelines: state.laboratory.pipelines.map((item) =>
            item.id === pipelineId
              ? {
                  ...item,
                  completedRuns: item.completedRuns + (completed ? 1 : 0),
                  failedRuns: item.failedRuns + (completed ? 0 : 1),
                  lastRunTick: state.tick,
                  settledRuns: [
                    ...(item.settledRuns ?? []),
                    {
                      sequence: existingPipelineRuns + 1,
                      completed,
                      startedAtTick: state.tick,
                      finishedAtTick: state.tick,
                    },
                  ],
                }
              : item,
          ),
        }
      : state.laboratory;
  expect(
    !matchingStage || duplicate || parsedSequence === existingPipelineRuns + 1,
  ).toBe(true);
  const result = applyLaboratoryMegaprojectRunProgress(
    laboratory,
    pipelineId,
    completed,
    runKey,
  );
  return sealSimulationState({ ...state, laboratory: result.laboratory });
}

function runStageUntilChoice(
  state: SimulationState,
  pipelineId: LaboratoryPipelineId,
): SimulationState {
  for (let attempt = 0; attempt < 20; attempt += 1) {
    const queued = applyCommand(state, {
      type: "QUEUE_LAB_RUN",
      pipelineId,
    });
    const advanced = tick(queued, 60);
    const active = advanced.laboratory.megaprojects?.activeProjectId;
    const record = advanced.laboratory.megaprojects?.records.find(
      (item) => item.id === active,
    );
    if (record?.status === "choice") return advanced;
    state = advanced;
  }
  throw new Error(`stage did not reach a choice on ${pipelineId}`);
}

function completeProject(
  state: SimulationState,
  projectId: "evidence-atlas" | "adaptive-grid" | "open-foundation",
  leadResearcherId: string,
  supportResearcherIds: readonly string[],
  stagePipelines: readonly LaboratoryPipelineId[],
  choiceIds: readonly LaboratoryMegaprojectChoiceId[],
): SimulationState {
  state = applyCommand(state, {
    type: "START_LAB_MEGAPROJECT",
    projectId,
    leadResearcherId,
    supportResearcherIds,
  });
  for (let index = 0; index < stagePipelines.length; index += 1) {
    state = runStageUntilChoice(state, stagePipelines[index]!);
    expect(
      findLaboratoryMegaproject(projectId)?.stages[index]?.choices.map(
        (choice) => choice.id,
      ),
    ).toContain(choiceIds[index]);
    state = applyCommand(state, {
      type: "CHOOSE_LAB_MEGAPROJECT",
      projectId,
      choiceId: choiceIds[index]!,
    });
    expect(
      state.laboratory.megaprojects?.records
        .find((record) => record.id === projectId)
        ?.choiceIds.at(-1),
    ).toBe(choiceIds[index]);
  }
  return state;
}

describe("Laboratory Research Teams and Megaprojects", () => {
  it("starts with a complementary retained team and exposes a real stage target", () => {
    const base = establishedMegaprojectState();
    expect(
      laboratoryMegaprojectTeamFit(
        base.laboratory,
        "evidence-atlas",
        "mira-voss",
        ["eli-sato"],
      ).valid,
    ).toBe(true);
    expect(
      laboratoryMegaprojectTeamFit(
        base.laboratory,
        "evidence-atlas",
        "mira-voss",
        ["noor-adebayo"],
      ).valid,
    ).toBe(false);
    const started = applyCommand(base, {
      type: "START_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      leadResearcherId: "mira-voss",
      supportResearcherIds: ["eli-sato"],
    });
    const record = started.laboratory.megaprojects?.records.find(
      (item) => item.id === "evidence-atlas",
    );
    expect(record?.status).toBe("active");
    expect(record?.leadResearcherId).toBe("mira-voss");
    expect(record?.supportResearcherIds).toEqual(["eli-sato"]);
    expect(started.laboratory.pendingDecision).toContain("reproducibility");

    const rejected = applyCommand(establishedMegaprojectState(), {
      type: "START_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      leadResearcherId: "mira-voss",
      supportResearcherIds: ["noor-adebayo"],
    });
    expect(rejected.laboratory.megaprojects?.activeProjectId).toBeNull();
    expect(rejected.ledger.at(-1)?.kind).toBe("warning");
  });

  it("keeps inaccessible infrastructure and pipeline setups actionable", () => {
    const base = establishedMegaprojectState(206_006);
    const inaccessible = sealSimulationState({
      ...base,
      laboratory: {
        ...base.laboratory,
        machines: base.laboratory.machines.map((machine) => ({
          id: machine.id,
          acquiredAtTick: machine.acquiredAtTick,
        })),
        infrastructure: {
          ...base.laboratory.infrastructure!,
          powerTier: 0,
          coolingTier: 0,
          spaceTier: 0,
          totalInvestment: 0,
        },
      },
    });
    const readiness = laboratoryMegaprojectReadiness(
      inaccessible.laboratory,
      "adaptive-grid",
      "mira-voss",
      ["noor-adebayo"],
    );
    expect(readiness.ready).toBe(false);
    expect(readiness.reasons).toEqual(
      expect.arrayContaining([
        "Specialize one station for research.",
        "Specialize one station for delivery.",
        "Upgrade power to tier 1.",
      ]),
    );
    const blocked = applyCommand(inaccessible, {
      type: "START_LAB_MEGAPROJECT",
      projectId: "adaptive-grid",
      leadResearcherId: "mira-voss",
      supportResearcherIds: ["noor-adebayo"],
    });
    expect(blocked.laboratory.megaprojects?.activeProjectId).toBeNull();
    expect(
      blocked.ledger.some((event) =>
        event.message.includes("Specialize one station for research"),
      ),
    ).toBe(true);
  });

  it("credits only the matching real pipeline completion and keeps failures useful", () => {
    const started = applyCommand(establishedMegaprojectState(), {
      type: "START_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      leadResearcherId: "mira-voss",
      supportResearcherIds: ["eli-sato"],
    });
    const wrongLane = creditRun(started, "delivery", "delivery:1");
    expect(wrongLane.laboratory.megaprojects?.records[0]?.stageProgress).toBe(
      0,
    );
    const failed = creditRun(
      started,
      "reproducibility",
      "reproducibility:1",
      false,
    );
    expect(failed.laboratory.megaprojects?.records[0]?.failedRuns).toBe(1);
    expect(failed.laboratory.megaprojects?.records[0]?.stageProgress).toBe(0);
    const success = creditRun(started, "reproducibility", "reproducibility:1");
    expect(success.laboratory.megaprojects?.records[0]?.status).toBe("choice");
    const duplicate = creditRun(
      success,
      "reproducibility",
      "reproducibility:1",
    );
    expect(duplicate.laboratory.megaprojects?.records[0]?.stageProgress).toBe(
      1,
    );
  });

  it("runs all stages, applies one distinct reward, and rejects duplicate choices", () => {
    let state = applyCommand(establishedMegaprojectState(), {
      type: "START_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      leadResearcherId: "mira-voss",
      supportResearcherIds: ["eli-sato"],
    });
    const stagePipelines = [
      "reproducibility",
      "research",
      "reproducibility",
    ] as const;
    const sequenceByPipeline = new Map<LaboratoryPipelineId, number>();
    for (const [index, stagePipeline] of stagePipelines.entries()) {
      const sequence = (sequenceByPipeline.get(stagePipeline) ?? 0) + 1;
      sequenceByPipeline.set(stagePipeline, sequence);
      state = creditRun(state, stagePipeline, `${stagePipeline}:${sequence}`);
      const record = state.laboratory.megaprojects?.records.find(
        (item) => item.id === "evidence-atlas",
      );
      expect(record?.status).toBe("choice");
      const choiceId =
        index === 0
          ? "atlas-small-slice"
          : index === 1
            ? "atlas-lock-seed"
            : "atlas-open-protocol";
      state = applyCommand(state, {
        type: "CHOOSE_LAB_MEGAPROJECT",
        projectId: "evidence-atlas",
        choiceId,
      });
    }
    const completed = state.laboratory.megaprojects?.records.find(
      (item) => item.id === "evidence-atlas",
    );
    expect(completed?.status).toBe("completed");
    expect(completed?.rewardId).toBe("atlas-open-protocol");
    expect(state.laboratory.reproducibility.documentedRuns).toBe(3);
    expect(state.research.strategicOptionIds).toContain("atlas-open-protocol");
    const docs = state.laboratory.reproducibility.documentedRuns;
    const duplicate = applyCommand(state, {
      type: "CHOOSE_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      choiceId: "atlas-open-protocol",
    });
    expect(duplicate.laboratory.reproducibility.documentedRuns).toBe(docs);
    expect(duplicate.ledger.at(-1)?.kind).toBe("warning");
  });

  it("uses the actual queue/tick lifecycle and repairs only a malformed optional rail", () => {
    let state = applyCommand(establishedMegaprojectState(206_002), {
      type: "START_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      leadResearcherId: "mira-voss",
      supportResearcherIds: ["eli-sato"],
    });
    state = applyCommand(state, {
      type: "QUEUE_LAB_RUN",
      pipelineId: "reproducibility",
    });
    const advanced = tick(state, 60);
    const record = advanced.laboratory.megaprojects?.records.find(
      (item) => item.id === "evidence-atlas",
    );
    expect(
      (record?.successfulRuns ?? 0) + (record?.failedRuns ?? 0),
    ).toBeGreaterThan(0);
    const malformed = sealSimulationState({
      ...advanced,
      laboratory: {
        ...advanced.laboratory,
        megaprojects: {
          records: [{ status: "active" }],
          activeProjectId: "evidence-atlas",
        },
      },
    } as unknown as SimulationState);
    const restored = restoreSimulationState(
      JSON.parse(JSON.stringify(malformed)),
    );
    expect(restored.laboratory.unlocked).toBe(true);
    expect(restored.laboratory.megaprojects?.activeProjectId).toBeNull();
    expect(
      isLaboratoryMegaprojectStateShapeValid(
        restored.laboratory.megaprojects,
        restored.laboratory,
        restored.tick,
      ),
    ).toBe(true);
    const nullRecord = sealSimulationState({
      ...advanced,
      laboratory: {
        ...advanced.laboratory,
        megaprojects: {
          records: [null],
          activeProjectId: null,
          lastProjectId: null,
        },
      },
    } as unknown as SimulationState);
    expect(() =>
      restoreSimulationState(JSON.parse(JSON.stringify(nullRecord))),
    ).not.toThrow();
  });

  it("completes every authored project through real queue/tick commands", () => {
    let state = establishedMegaprojectState(206_003);
    state = completeProject(
      state,
      "evidence-atlas",
      "mira-voss",
      ["eli-sato"],
      ["reproducibility", "research", "reproducibility"],
      ["atlas-small-slice", "atlas-lock-seed", "atlas-open-protocol"],
    );
    state = completeProject(
      state,
      "adaptive-grid",
      "mira-voss",
      ["noor-adebayo"],
      ["research", "delivery", "research"],
      ["grid-stagger-load", "grid-capacity-first", "grid-publish-map"],
    );
    state = completeProject(
      state,
      "open-foundation",
      "eli-sato",
      ["mira-voss", "noor-adebayo"],
      ["reproducibility", "research", "delivery"],
      [
        "foundation-archive-method",
        "foundation-two-person-review",
        "foundation-open-standard",
      ],
    );
    const records = state.laboratory.megaprojects?.records ?? [];
    expect(records.every((record) => record.status === "completed")).toBe(true);
    expect(records.map((record) => record.rewardId)).toEqual([
      "atlas-open-protocol",
      "grid-capacity-map",
      "foundation-open-standard",
    ]);
    expect(state.research.strategicOptionIds).toEqual(
      expect.arrayContaining([
        "atlas-open-protocol",
        "grid-capacity-map",
        "foundation-open-standard",
      ]),
    );
    expect(state.laboratory.infrastructure?.powerTier).toBe(2);
    expect(state.laboratory.infrastructure?.totalInvestment).toBe(30);
    const restored = restoreSimulationState(
      JSON.parse(JSON.stringify(sealSimulationState(state))),
    );
    expect(
      restored.laboratory.megaprojects?.records.every(
        (record) => record.status === "completed",
      ),
    ).toBe(true);
    const documentedRuns = restored.laboratory.reproducibility.documentedRuns;
    const replay = applyCommand(restored, {
      type: "CHOOSE_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      choiceId: "atlas-open-protocol",
    });
    expect(replay.laboratory.reproducibility.documentedRuns).toBe(
      documentedRuns,
    );
    expect(replay.ledger.at(-1)?.kind).toBe("warning");
  });

  it("allows a reversible project switch, preserves an early active run, and rejects same-tick duplicate starts", () => {
    let state = establishedMegaprojectState(206_004);
    state = applyCommand(state, {
      type: "START_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      leadResearcherId: "mira-voss",
      supportResearcherIds: ["eli-sato"],
    });
    const paused = applyCommand(state, {
      type: "PAUSE_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
    });
    expect(paused.laboratory.megaprojects?.activeProjectId).toBeNull();
    expect(
      paused.laboratory.megaprojects?.records.find(
        (item) => item.id === "evidence-atlas",
      )?.status,
    ).toBe("paused");
    const switched = applyCommand(paused, {
      type: "START_LAB_MEGAPROJECT",
      projectId: "adaptive-grid",
      leadResearcherId: "mira-voss",
      supportResearcherIds: ["noor-adebayo"],
    });
    expect(switched.laboratory.megaprojects?.activeProjectId).toBe(
      "adaptive-grid",
    );
    const back = applyCommand(
      applyCommand(switched, {
        type: "PAUSE_LAB_MEGAPROJECT",
        projectId: "adaptive-grid",
      }),
      {
        type: "START_LAB_MEGAPROJECT",
        projectId: "evidence-atlas",
        leadResearcherId: "mira-voss",
        supportResearcherIds: ["eli-sato"],
      },
    );
    expect(back.laboratory.megaprojects?.activeProjectId).toBe(
      "evidence-atlas",
    );

    const withActiveRun = sealSimulationState({
      ...establishedMegaprojectState(206_005),
      laboratory: {
        ...establishedMegaprojectState(206_005).laboratory,
        pipelines: establishedMegaprojectState(
          206_005,
        ).laboratory.pipelines.map((pipeline) =>
          pipeline.id === "reproducibility"
            ? {
                ...pipeline,
                activeRun: {
                  startedAtTick: 0,
                  elapsedHours: 0.1,
                  expectedDurationHours: 0.2,
                  committedCost: 0.2,
                  outcome: { completed: true, note: "fixture outcome" },
                },
              }
            : pipeline,
        ),
      },
    });
    const started = applyCommand(withActiveRun, {
      type: "START_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      leadResearcherId: "mira-voss",
      supportResearcherIds: ["eli-sato"],
    });
    const duplicateStart = applyCommand(started, {
      type: "START_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      leadResearcherId: "mira-voss",
      supportResearcherIds: ["eli-sato"],
    });
    expect(duplicateStart.laboratory.megaprojects?.records[0]?.stageIndex).toBe(
      0,
    );
    expect(duplicateStart.ledger.at(-1)?.message).toContain("already active");
    const advanced = tick(started, 60);
    expect(advanced.laboratory.megaprojects?.records[0]?.successfulRuns).toBe(
      1,
    );
  });

  it("fails closed on lane/order/duplicate keys while retaining a valid rollover window", () => {
    const started = applyCommand(establishedMegaprojectState(206_008), {
      type: "START_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      leadResearcherId: "mira-voss",
      supportResearcherIds: ["eli-sato"],
    });
    const rail = started.laboratory.megaprojects!;
    const restoreRail = (recordPatch: Partial<LaboratoryMegaprojectRecord>) =>
      restoreSimulationState(
        JSON.parse(
          JSON.stringify(
            sealSimulationState({
              ...started,
              laboratory: {
                ...started.laboratory,
                megaprojects: {
                  ...rail,
                  records: rail.records.map((record) =>
                    record.id === "evidence-atlas"
                      ? { ...record, ...recordPatch }
                      : record,
                  ),
                },
              },
            }),
          ),
        ),
      );

    for (const recordPatch of [
      {
        failedRuns: 1,
        creditedRunKeys: ["research:1"],
      },
      {
        failedRuns: 1,
        creditedRunKeys: ["reproducibility:2", "reproducibility:1"],
      },
      {
        failedRuns: 1,
        creditedRunKeys: ["reproducibility:1", "reproducibility:1"],
      },
    ]) {
      const restored = restoreRail(recordPatch);
      expect(restored.laboratory.megaprojects?.activeProjectId).toBeNull();
    }

    let rollover = started;
    for (let sequence = 1; sequence <= 33; sequence += 1) {
      rollover = creditRun(
        rollover,
        "reproducibility",
        `reproducibility:${sequence}`,
        false,
      );
    }
    const restoredRollover = restoreSimulationState(
      JSON.parse(JSON.stringify(rollover)),
    );
    const restoredAtlas =
      restoredRollover.laboratory.megaprojects?.records.find(
        (record) => record.id === "evidence-atlas",
      );
    expect(restoredRollover.laboratory.megaprojects?.activeProjectId).toBe(
      "evidence-atlas",
    );
    expect(restoredAtlas?.failedRuns).toBe(33);
    expect(restoredAtlas?.creditedRunKeys).toHaveLength(32);
    expect(restoredAtlas?.creditedRunKeys[0]).toBe("reproducibility:2");
  });

  it("reconciles real pipeline totals across projects and outcome kinds", () => {
    const started = applyCommand(establishedMegaprojectState(206_010), {
      type: "START_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      leadResearcherId: "mira-voss",
      supportResearcherIds: ["eli-sato"],
    });
    const rail = started.laboratory.megaprojects!;
    const atlasTeam = laboratoryMegaprojectTeamFit(
      started.laboratory,
      "evidence-atlas",
      "mira-voss",
      ["eli-sato"],
    );
    const gridTeam = laboratoryMegaprojectTeamFit(
      started.laboratory,
      "adaptive-grid",
      "mira-voss",
      ["noor-adebayo"],
    );
    const duplicate = sealSimulationState({
      ...started,
      laboratory: {
        ...started.laboratory,
        pipelines: started.laboratory.pipelines.map((pipeline) =>
          pipeline.id === "reproducibility"
            ? {
                ...pipeline,
                completedRuns: 2,
                lastRunTick: 0,
                settledRuns: [
                  {
                    sequence: 1,
                    completed: true,
                    startedAtTick: 0,
                    finishedAtTick: 0,
                  },
                  {
                    sequence: 2,
                    completed: true,
                    startedAtTick: 0,
                    finishedAtTick: 0,
                  },
                ],
              }
            : pipeline,
        ),
        megaprojects: {
          ...rail,
          activeProjectId: null,
          records: rail.records.map((record) =>
            record.id === "evidence-atlas"
              ? {
                  ...record,
                  status: "paused" as const,
                  stageProgress: 1,
                  successfulRuns: 1,
                  creditedRunKeys: ["reproducibility:1"],
                  teamScore: atlasTeam.score,
                }
              : record.id === "adaptive-grid"
                ? {
                    ...record,
                    status: "paused" as const,
                    leadResearcherId: "mira-voss",
                    supportResearcherIds: ["noor-adebayo"],
                    startedAtTick: 0,
                    stageProgress: 1,
                    successfulRuns: 1,
                    creditedRunKeys: ["reproducibility:1"],
                    teamScore: gridTeam.score,
                  }
                : record,
          ),
        },
      },
    });
    const duplicateRestored = restoreSimulationState(
      JSON.parse(JSON.stringify(duplicate)),
    );
    expect(duplicateRestored.laboratory.megaprojects?.activeProjectId).toBe(
      null,
    );
    expect(
      duplicateRestored.laboratory.megaprojects?.records.every(
        (record) => record.status === "available",
      ),
    ).toBe(true);

    const wrongOutcome = sealSimulationState({
      ...started,
      laboratory: {
        ...started.laboratory,
        pipelines: started.laboratory.pipelines.map((pipeline) =>
          pipeline.id === "reproducibility"
            ? {
                ...pipeline,
                failedRuns: 1,
                lastRunTick: 0,
                settledRuns: [
                  {
                    sequence: 1,
                    completed: false,
                    startedAtTick: 0,
                    finishedAtTick: 0,
                  },
                ],
              }
            : pipeline,
        ),
        megaprojects: {
          ...rail,
          records: rail.records.map((record) =>
            record.id === "evidence-atlas"
              ? {
                  ...record,
                  status: "choice" as const,
                  stageProgress: 1,
                  successfulRuns: 1,
                  creditedRunKeys: ["reproducibility:1"],
                  teamScore: atlasTeam.score,
                }
              : record,
          ),
        },
      },
    });
    const wrongOutcomeRestored = restoreSimulationState(
      JSON.parse(JSON.stringify(wrongOutcome)),
    );
    expect(wrongOutcomeRestored.laboratory.megaprojects?.activeProjectId).toBe(
      null,
    );
  });

  it("replays typed outcomes per lane and rejects contradictory settlement evidence", () => {
    let state = applyCommand(establishedMegaprojectState(206_011), {
      type: "START_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      leadResearcherId: "mira-voss",
      supportResearcherIds: ["eli-sato"],
    });
    state = creditRun(state, "reproducibility", "reproducibility:1", true);
    state = applyCommand(state, {
      type: "CHOOSE_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      choiceId: "atlas-small-slice",
    });
    state = creditRun(state, "research", "research:1", false);
    state = creditRun(state, "research", "research:2", true);
    state = applyCommand(state, {
      type: "CHOOSE_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      choiceId: "atlas-lock-seed",
    });
    state = creditRun(state, "reproducibility", "reproducibility:2", false);
    state = creditRun(state, "reproducibility", "reproducibility:3", true);

    const restored = restoreSimulationState(
      JSON.parse(JSON.stringify(state)),
      state.seed,
    );
    const restoredAtlas = restored.laboratory.megaprojects?.records[0];
    expect(restored.laboratory.megaprojects?.activeProjectId).toBe(
      "evidence-atlas",
    );
    expect(restoredAtlas?.successfulRuns).toBe(3);
    expect(restoredAtlas?.failedRuns).toBe(2);
    expect(
      restored.laboratory.pipelines.find(
        (pipeline) => pipeline.id === "research",
      )?.settledRuns,
    ).toEqual([
      {
        sequence: 1,
        completed: false,
        startedAtTick: 0,
        finishedAtTick: 0,
      },
      {
        sequence: 2,
        completed: true,
        startedAtTick: 0,
        finishedAtTick: 0,
      },
    ]);

    const contradictoryOutcome = sealSimulationState({
      ...state,
      laboratory: {
        ...state.laboratory,
        pipelines: state.laboratory.pipelines.map((pipeline) =>
          pipeline.id === "research"
            ? {
                ...pipeline,
                settledRuns: pipeline.settledRuns?.map((settlement) =>
                  settlement.sequence === 1
                    ? { ...settlement, completed: true }
                    : settlement,
                ),
              }
            : pipeline,
        ),
      },
    });
    const contradictoryRestored = restoreSimulationState(
      JSON.parse(JSON.stringify(contradictoryOutcome)),
      state.seed,
    );
    expect(contradictoryRestored.laboratory.megaprojects?.activeProjectId).toBe(
      null,
    );

    const contradictoryLastRun = sealSimulationState({
      ...state,
      laboratory: {
        ...state.laboratory,
        pipelines: state.laboratory.pipelines.map((pipeline) =>
          pipeline.id === "research"
            ? { ...pipeline, lastRunTick: 1 }
            : pipeline,
        ),
      },
    });
    const lastRunRestored = restoreSimulationState(
      JSON.parse(JSON.stringify(contradictoryLastRun)),
      state.seed,
    );
    expect(lastRunRestored.laboratory.megaprojects?.activeProjectId).toBeNull();
  });

  it("resumes a paused post-choice stage with its persisted team", () => {
    let state = applyCommand(establishedMegaprojectState(206_009), {
      type: "START_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      leadResearcherId: "mira-voss",
      supportResearcherIds: ["eli-sato"],
    });
    state = creditRun(state, "reproducibility", "reproducibility:1");
    state = applyCommand(state, {
      type: "CHOOSE_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      choiceId: "atlas-small-slice",
    });
    state = applyCommand(state, {
      type: "PAUSE_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
    });
    expect(state.laboratory.megaprojects?.records[0]?.status).toBe("paused");
    state = applyCommand(state, {
      type: "START_LAB_MEGAPROJECT",
      projectId: "evidence-atlas",
      leadResearcherId: "mira-voss",
      supportResearcherIds: ["eli-sato"],
    });
    expect(state.laboratory.megaprojects?.records[0]?.status).toBe("active");
    expect(state.laboratory.megaprojects?.activeProjectId).toBe(
      "evidence-atlas",
    );
  });
});
