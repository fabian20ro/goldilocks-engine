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
import {
  createInitialLongProjectState,
  isLongProjectStateShapeValid,
  longProjectAvailability,
} from "./longProjects";

function launchReadyState() {
  let relationships = createInitialRelationshipState();
  relationships = applyRelationshipChoice(
    relationships,
    "creator-review",
    "primary",
    0,
  );
  relationships = applyRelationshipChoice(
    relationships,
    "creator-studio",
    "primary",
    0,
  );
  const initial = createInitialState(174_902);
  return {
    ...initial,
    relationships,
    resources: { ...initial.resources, money: 30 },
    career: {
      ...initial.career,
      product: { ...initial.career.product, released: true, buildProgress: 8 },
    },
  };
}

function runEvening(
  state: ReturnType<typeof createInitialState>,
  route: "product" | "maintenance",
  hours: number,
) {
  const allocated = applyCommand(state, {
    type: "SET_EVENING_ALLOCATION",
    route,
    hours,
  });
  return applyCommand(allocated, { type: "RUN_EVENING" });
}

describe("round 174 independent long-project boundaries", () => {
  it("does not progress on preview, idle, wrong route, duplicate evening, or reset", () => {
    const initial = launchReadyState();
    const preview = applyCommand(initial, {
      type: "CAPTURE_BASELINE",
      label: "preview only",
    });
    expect(preview.longProjects).toEqual(initial.longProjects);
    expect(
      applyCommand(preview, { type: "TOGGLE_PAUSE" }).longProjects,
    ).toEqual(initial.longProjects);

    const started = applyCommand(preview, {
      type: "START_LONG_PROJECT",
      projectId: "launch-day",
    });
    const wrong = runEvening(started, "maintenance", 1);
    expect(wrong.longProjects?.records[0]?.nightsCompleted).toBe(0);
    const duplicate = applyCommand(wrong, { type: "RUN_EVENING" });
    expect(duplicate.longProjects?.records[0]?.nightsCompleted).toBe(0);
    const reset = applyCommand(wrong, { type: "RESET" });
    expect(reset.longProjects?.activeProjectId).toBeNull();
    expect(
      reset.longProjects?.records.every(
        (record) => record.status === "available",
      ),
    ).toBe(true);
    expect(isStateValid(reset)).toBe(true);
  });

  it("preserves active progress through a sealed restore without completing from idle", () => {
    const started = applyCommand(launchReadyState(), {
      type: "START_LONG_PROJECT",
      projectId: "launch-day",
    });
    const nightOne = runEvening(started, "product", 2);
    expect(nightOne.longProjects?.records[0]?.status).toBe("choice");
    const restored = restoreSimulationState(
      JSON.parse(JSON.stringify(sealSimulationState(nightOne))),
      174_902,
    );
    expect(restored.longProjects).toEqual(nightOne.longProjects);
    expect(
      applyCommand(restored, { type: "TOGGLE_PAUSE" }).longProjects,
    ).toEqual(nightOne.longProjects);
  });

  it("rejects malformed pointers, stale reward ownership, and impossible costs", () => {
    const initial = createInitialLongProjectState();
    expect(isLongProjectStateShapeValid(initial, 0)).toBe(true);

    const activeWithoutPointer = {
      ...initial,
      records: initial.records.map((record, index) =>
        index === 0
          ? {
              ...record,
              status: "active" as const,
              startedAtTick: 0,
              upfrontCostPaid: 5,
            }
          : record,
      ),
    };
    expect(isLongProjectStateShapeValid(activeWithoutPointer, 0)).toBe(false);

    const completedWithoutReward = {
      ...initial,
      records: initial.records.map((record, index) =>
        index === 0
          ? {
              ...record,
              status: "completed" as const,
              nightsCompleted: 3,
              startedAtTick: 0,
              completedAtTick: 0,
              upfrontCostPaid: 5,
              choiceId: "primary" as const,
              rewardId: null,
            }
          : record,
      ),
    };
    expect(isLongProjectStateShapeValid(completedWithoutReward, 0)).toBe(false);

    const impossibleCost = {
      ...initial,
      records: initial.records.map((record, index) =>
        index === 0
          ? {
              ...record,
              status: "active" as const,
              startedAtTick: 0,
              upfrontCostPaid: 999,
            }
          : record,
      ),
    };
    expect(isLongProjectStateShapeValid(impossibleCost, 0)).toBe(false);
  });

  it("keeps project reward modules unavailable to the ordinary shop", () => {
    const state = launchReadyState();
    const result = applyCommand(state, {
      type: "BUY_MODULE",
      moduleId: "launch-observer",
    });
    expect(result.resources.money).toBe(state.resources.money);
    expect(result.ownedModuleIds).not.toContain("launch-observer");
    expect(longProjectAvailability(state, "the-invitational").available).toBe(
      false,
    );
  });
});
