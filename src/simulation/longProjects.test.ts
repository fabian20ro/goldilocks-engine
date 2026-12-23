import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createInitialState,
  isStateValid,
  restoreSimulationState,
  sealSimulationState,
} from "./engine";
import {
  applyRelationshipChoice,
  createInitialRelationshipState,
} from "./relationships";
import { isLongProjectStateShapeValid } from "./longProjects";
import { laboratoryInfrastructureMetrics } from "./laboratory";

function establishedState() {
  let relationships = createInitialRelationshipState();
  for (const [opportunityId, choiceId] of [
    ["creator-review", "primary"],
    ["creator-studio", "primary"],
  ] as const)
    relationships = applyRelationshipChoice(
      relationships,
      opportunityId,
      choiceId,
      0,
    );
  let state = createInitialState(174_001);
  state = {
    ...state,
    relationships,
    resources: { ...state.resources, money: 30 },
    career: {
      ...state.career,
      product: { ...state.career.product, released: true, buildProgress: 8 },
    },
  };
  return applyCommand(state, { type: "CAPTURE_BASELINE", label: "projects" });
}

function scheduleAndRun(
  state: ReturnType<typeof createInitialState>,
  route: "freelance" | "competition" | "product" | "maintenance",
  hours: number,
) {
  const next = applyCommand(state, {
    type: "SET_EVENING_ALLOCATION",
    route,
    hours,
  });
  return applyCommand(next, { type: "RUN_EVENING" });
}

describe("long-term Career projects", () => {
  it("requires the project activity, explicit fork, and explicit finish", () => {
    let state = establishedState();
    const shopAttempt = applyCommand(state, {
      type: "BUY_MODULE",
      moduleId: "launch-orchestrator",
    });
    expect(shopAttempt.resources.money).toBe(state.resources.money);
    expect(shopAttempt.ownedModuleIds).not.toContain("launch-orchestrator");
    const started = applyCommand(state, {
      type: "START_LONG_PROJECT",
      projectId: "launch-day",
    });
    expect(started.resources.money).toBe(25);
    expect(started.longProjects?.activeProjectId).toBe("launch-day");

    const wrongNight = scheduleAndRun(started, "freelance", 1);
    expect(wrongNight.longProjects?.records[0]?.nightsCompleted).toBe(0);
    expect(wrongNight.resources.money).toBeGreaterThan(started.resources.money);

    state = scheduleAndRun(wrongNight, "product", 2);
    const launch = state.longProjects?.records.find(
      (record) => record.id === "launch-day",
    );
    expect(launch?.status).toBe("choice");
    expect(launch?.nightsCompleted).toBe(1);

    const chosen = applyCommand(state, {
      type: "CHOOSE_LONG_PROJECT",
      projectId: "launch-day",
      choiceId: "primary",
    });
    expect(chosen.resources.money).toBeCloseTo(state.resources.money - 1.5, 3);
    expect(
      chosen.longProjects?.records.find((record) => record.id === "launch-day")
        ?.rewardId,
    ).toBe("launch-orchestrator");

    state = scheduleAndRun(chosen, "maintenance", 1);
    expect(
      state.longProjects?.records.find((record) => record.id === "launch-day")
        ?.nightsCompleted,
    ).toBe(2);
    state = scheduleAndRun(state, "product", 2);
    expect(
      state.longProjects?.records.find((record) => record.id === "launch-day")
        ?.status,
    ).toBe("ready");
    expect(state.ownedModuleIds).not.toContain("launch-orchestrator");

    state = applyCommand(state, {
      type: "FINISH_LONG_PROJECT",
      projectId: "launch-day",
    });
    expect(state.ownedModuleIds).toContain("launch-orchestrator");
    state = applyCommand(state, {
      type: "PLACE_MODULE",
      moduleId: "launch-orchestrator",
      slotId: "sink",
    });
    expect(state.slots.find((slot) => slot.slotId === "sink")?.moduleId).toBe(
      "launch-orchestrator",
    );
    expect(state.longProjects?.activeProjectId).toBeNull();
    const duplicate = applyCommand(state, {
      type: "FINISH_LONG_PROJECT",
      projectId: "launch-day",
    });
    expect(
      duplicate.ownedModuleIds.filter((id) => id === "launch-orchestrator"),
    ).toHaveLength(1);
    expect(
      duplicate.longProjects?.records.find(
        (record) => record.id === "launch-day",
      )?.status,
    ).toBe("completed");
    expect(isStateValid(state)).toBe(true);
  });

  it("restores an in-flight project without idle or reload progression", () => {
    const state = applyCommand(establishedState(), {
      type: "START_LONG_PROJECT",
      projectId: "launch-day",
    });
    const before = state.longProjects;
    const restored = restoreSimulationState(
      JSON.parse(JSON.stringify(state)),
      174_001,
    );
    expect(restored.longProjects).toEqual(before);
    const idle = applyCommand(restored, { type: "TOGGLE_PAUSE" });
    expect(idle.longProjects).toEqual(before);
  });

  it("rejects stale project pointers and reward assets without a completed record", () => {
    const state = establishedState();
    const initial = structuredClone(state.longProjects!);
    expect(isLongProjectStateShapeValid(initial, state.tick)).toBe(true);

    const staleActive = structuredClone(initial);
    staleActive.activeProjectId = "launch-day";
    expect(isLongProjectStateShapeValid(staleActive, state.tick)).toBe(false);

    const staleLast = structuredClone(initial);
    staleLast.lastProjectId = "launch-day";
    expect(isLongProjectStateShapeValid(staleLast, state.tick)).toBe(false);

    const unearnedModule = {
      ...state,
      ownedModuleIds: [...state.ownedModuleIds, "launch-orchestrator"],
    };
    expect(isStateValid(unearnedModule)).toBe(false);
  });

  it("keeps the enterprise fourth pipeline gated and concurrent only after the reward", () => {
    let relationships = createInitialRelationshipState();
    for (const [opportunityId, choiceId] of [
      ["urgent-client", "primary"],
      ["client-contract", "primary"],
      ["client-retainer", "primary"],
    ] as const)
      relationships = applyRelationshipChoice(
        relationships,
        opportunityId,
        choiceId,
        0,
      );
    const base = establishedState();
    const state = applyCommand(
      sealSimulationState({
        ...base,
        relationships,
        resources: { ...base.resources, money: 100 },
        laboratory: {
          ...base.laboratory,
          unlocked: true,
          unlockedAtTick: 0,
          scenarioUnlockIds: [base.laboratory.scenarioId],
          scenarioProgress: {
            ...base.laboratory.scenarioProgress,
            [base.laboratory.scenarioId]: 1,
          },
        },
      }),
      { type: "CAPTURE_BASELINE", label: "enterprise" },
    );
    expect(
      applyCommand(state, {
        type: "ADD_LAB_PIPELINE",
        pipelineId: "continuity",
      }).laboratory.pipelines.some((pipeline) => pipeline.id === "continuity"),
    ).toBe(false);

    let project = applyCommand(state, {
      type: "START_LONG_PROJECT",
      projectId: "enterprise-deal",
    });
    project = scheduleAndRun(project, "freelance", 2);
    project = applyCommand(project, {
      type: "CHOOSE_LONG_PROJECT",
      projectId: "enterprise-deal",
      choiceId: "primary",
    });
    project = scheduleAndRun(project, "maintenance", 1);
    project = scheduleAndRun(project, "product", 2);

    // Infrastructure is a real late-game constraint: fill the rack before
    // claiming the rare Enterprise Node reward, then make the reward's
    // over-capacity consequence explicit and recover with a paid expansion.
    for (const upgrade of ["space", "space"] as const)
      project = applyCommand(project, {
        type: "UPGRADE_LAB_INFRASTRUCTURE",
        upgrade,
      });
    for (const machineId of [
      "parallel-rack",
      "evidence-rig",
      "archive-node",
    ] as const)
      project = applyCommand(project, { type: "BUY_LAB_MACHINE", machineId });
    for (const pipelineId of ["research", "delivery"] as const)
      project = applyCommand(project, { type: "ADD_LAB_PIPELINE", pipelineId });
    for (const [pipelineId, machineId] of [
      ["research", "parallel-rack"],
      ["delivery", "evidence-rig"],
    ] as const)
      project = applyCommand(project, {
        type: "ASSIGN_LAB_MACHINE",
        pipelineId,
        machineId,
      });
    project = applyCommand(project, {
      type: "FINISH_LONG_PROJECT",
      projectId: "enterprise-deal",
    });
    expect(project.laboratory.pipelineCapacity).toBe(4);
    expect(
      project.laboratory.machines.some(
        (machine) => machine.id === "enterprise-node",
      ),
    ).toBe(false);
    expect(
      laboratoryInfrastructureMetrics(project.laboratory).spaceOverload,
    ).toBe(false);

    project = applyCommand(project, {
      type: "UPGRADE_LAB_INFRASTRUCTURE",
      upgrade: "space",
    });
    project = applyCommand(project, {
      type: "ADD_LAB_PIPELINE",
      pipelineId: "continuity",
    });
    project = applyCommand(project, {
      type: "ASSIGN_LAB_MACHINE",
      pipelineId: "continuity",
      machineId: "archive-node",
    });
    for (const pipelineId of [
      "reproducibility",
      "research",
      "delivery",
      "continuity",
    ] as const)
      project = applyCommand(project, {
        type: "QUEUE_LAB_RUN",
        pipelineId,
      });
    const concurrent = project.laboratory.pipelines.filter(
      (pipeline) => pipeline.activeRun !== null || pipeline.waitingRuns > 0,
    );
    expect(concurrent).toHaveLength(4);
    expect(isStateValid(project)).toBe(true);
  });

  it("awards the rare Enterprise Node on a full rack, then exposes the space debt", () => {
    let relationships = createInitialRelationshipState();
    for (const [opportunityId, choiceId] of [
      ["urgent-client", "primary"],
      ["client-contract", "primary"],
      ["client-retainer", "primary"],
    ] as const)
      relationships = applyRelationshipChoice(
        relationships,
        opportunityId,
        choiceId,
        0,
      );
    const base = establishedState();
    const state = applyCommand(
      sealSimulationState({
        ...base,
        relationships,
        resources: { ...base.resources, money: 100 },
        laboratory: {
          ...base.laboratory,
          unlocked: true,
          unlockedAtTick: 0,
          scenarioUnlockIds: [base.laboratory.scenarioId],
          scenarioProgress: {
            ...base.laboratory.scenarioProgress,
            [base.laboratory.scenarioId]: 1,
          },
        },
      }),
      { type: "CAPTURE_BASELINE", label: "enterprise-node" },
    );
    let project = applyCommand(state, {
      type: "START_LONG_PROJECT",
      projectId: "enterprise-deal",
    });
    project = scheduleAndRun(project, "freelance", 2);
    project = applyCommand(project, {
      type: "CHOOSE_LONG_PROJECT",
      projectId: "enterprise-deal",
      choiceId: "alternative",
    });
    project = scheduleAndRun(project, "maintenance", 1);
    project = scheduleAndRun(project, "product", 2);
    for (const upgrade of ["space", "space"] as const)
      project = applyCommand(project, {
        type: "UPGRADE_LAB_INFRASTRUCTURE",
        upgrade,
      });
    for (const machineId of [
      "parallel-rack",
      "evidence-rig",
      "archive-node",
    ] as const)
      project = applyCommand(project, { type: "BUY_LAB_MACHINE", machineId });
    for (const pipelineId of ["research", "delivery"] as const)
      project = applyCommand(project, { type: "ADD_LAB_PIPELINE", pipelineId });
    expect(
      laboratoryInfrastructureMetrics(project.laboratory).spaceOverload,
    ).toBe(false);

    project = applyCommand(project, {
      type: "FINISH_LONG_PROJECT",
      projectId: "enterprise-deal",
    });
    expect(project.laboratory.pipelineCapacity).toBe(3);
    expect(
      project.laboratory.machines.some(
        (machine) => machine.id === "enterprise-node",
      ),
    ).toBe(true);
    expect(
      laboratoryInfrastructureMetrics(project.laboratory).spaceOverload,
    ).toBe(true);
    expect(isStateValid(project)).toBe(true);
  });

  it("completes every relationship project branch with its distinct permanent unlock", () => {
    const makeState = (
      projectId:
        | "launch-day"
        | "the-invitational"
        | "research-breakthrough"
        | "enterprise-deal",
    ) => {
      let state = establishedState();
      let relationships = state.relationships!;
      if (projectId === "the-invitational") {
        relationships = applyRelationshipChoice(
          relationships,
          "rival-cup",
          "primary",
          0,
        );
        relationships = applyRelationshipChoice(
          relationships,
          "rival-ally",
          "primary",
          0,
        );
        state = {
          ...state,
          career: {
            ...state.career,
            competition: { ...state.career.competition, submissions: 1 },
          },
        };
      } else if (projectId === "research-breakthrough") {
        relationships = applyRelationshipChoice(
          relationships,
          "research-lead",
          "primary",
          0,
        );
        relationships = applyRelationshipChoice(
          relationships,
          "research-collab",
          "primary",
          0,
        );
        state = {
          ...state,
          research: {
            ...state.research,
            frontier: {
              ...state.research.frontier,
              inspectedProjectIds: ["context-reconstruction"],
              completedProjectIds: ["context-reconstruction"],
            },
          },
        };
      } else if (projectId === "enterprise-deal") {
        for (const [opportunityId, choiceId] of [
          ["urgent-client", "primary"],
          ["client-contract", "primary"],
          ["client-retainer", "primary"],
        ] as const)
          relationships = applyRelationshipChoice(
            relationships,
            opportunityId,
            choiceId,
            0,
          );
        state = {
          ...state,
          laboratory: {
            ...state.laboratory,
            unlocked: true,
            unlockedAtTick: 0,
            scenarioUnlockIds: [state.laboratory.scenarioId],
            scenarioProgress: {
              ...state.laboratory.scenarioProgress,
              [state.laboratory.scenarioId]: 1,
            },
          },
        };
      }
      return applyCommand(
        { ...state, relationships },
        { type: "CAPTURE_BASELINE", label: `branch-${projectId}` },
      );
    };

    const branches = [
      {
        projectId: "launch-day" as const,
        choiceId: "alternative" as const,
        routes: [
          ["product", 2],
          ["maintenance", 1],
          ["product", 2],
        ] as const,
        reward: "launch-observer",
      },
      {
        projectId: "the-invitational" as const,
        choiceId: "primary" as const,
        routes: [
          ["competition", 2],
          ["competition", 3],
          ["maintenance", 1],
        ] as const,
        reward: "cup-trace-harness",
      },
      {
        projectId: "research-breakthrough" as const,
        choiceId: "alternative" as const,
        routes: [
          ["competition", 1],
          ["product", 2],
          ["maintenance", 1],
        ] as const,
        reward: "research-cache",
      },
      {
        projectId: "enterprise-deal" as const,
        choiceId: "primary" as const,
        routes: [
          ["freelance", 2],
          ["maintenance", 1],
          ["product", 2],
        ] as const,
        reward: "lab-capacity-4",
      },
    ] as const;

    for (const branch of branches) {
      let state = makeState(branch.projectId);
      const started = applyCommand(state, {
        type: "START_LONG_PROJECT",
        projectId: branch.projectId,
      });
      expect(started.resources.money).toBeLessThan(state.resources.money);
      state = scheduleAndRun(started, branch.routes[0][0], branch.routes[0][1]);
      state = applyCommand(state, {
        type: "CHOOSE_LONG_PROJECT",
        projectId: branch.projectId,
        choiceId: branch.choiceId,
      });
      state = scheduleAndRun(state, branch.routes[1][0], branch.routes[1][1]);
      state = scheduleAndRun(state, branch.routes[2][0], branch.routes[2][1]);
      expect(
        state.longProjects?.records.find(
          (record) => record.id === branch.projectId,
        )?.status,
      ).toBe("ready");
      state = applyCommand(state, {
        type: "FINISH_LONG_PROJECT",
        projectId: branch.projectId,
      });
      expect(state.longProjects?.activeProjectId).toBeNull();
      if (branch.reward === "lab-capacity-4")
        expect(state.laboratory.pipelineCapacity).toBe(4);
      else expect(state.ownedModuleIds).toContain(branch.reward);
      expect(isStateValid(state)).toBe(true);
    }
  });
});
