import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createInitialState,
  restoreSimulationState,
  sealSimulationState,
  tick,
} from "./engine";
import { createInitialBreakthroughState } from "./breakthroughs";
import type { SimulationState } from "./types";

function readyState(seed = 190_001): SimulationState {
  let state = createInitialState(seed);
  state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
  state = tick(state, 60);
  state = applyCommand(
    { ...state, resources: { ...state.resources, money: 4 } },
    { type: "BUY_MODULE", moduleId: "precision-cleaner" },
  );
  state = applyCommand(state, {
    type: "PLACE_MODULE",
    moduleId: "precision-cleaner",
    slotId: "prepare",
  });
  const established = sealSimulationState({
    ...state,
    jobs: { ...state.jobs, completed: 14 },
    ownedExpansionIds: ["workstation-expansion-i"],
    resources: { ...state.resources, reputation: 0.6, electricityKwh: 0.2 },
    workloadDemand: state.workloadDemand.map((item, index) =>
      index === 0 ? { ...item, successfulCompletions: 3 } : item,
    ),
    autoJobs: {
      ...state.autoJobs!,
      unlocked: true,
      manualCompleted: 11,
      unlockEarnedAtManualCompleted: 3,
      accepted: 3,
      completed: 3,
      lastStopReason: "disabled",
    },
    breakthroughs: createInitialBreakthroughState(),
  });
  return applyCommand(established, {
    type: "SET_BREAKTHROUGH",
    id: "parallel-processing",
    active: true,
  });
}

describe("Round 190 independent Breakthroughs recovery probes", () => {
  it("keeps a valid optimization entry while removing an unknown workload key", () => {
    const state = readyState();
    const restored = restoreSimulationState(
      sealSimulationState({
        ...state,
        breakthroughs: {
          ...state.breakthroughs!,
          optimizationByWorkload: {
            [state.workloadId]: 2,
            "deleted-workload": 5,
          },
        },
      }),
    );
    expect(restored.breakthroughs?.optimizationByWorkload).toEqual({
      [state.workloadId]: 2,
    });
    expect(restored.jobs.completed).toBe(state.jobs.completed);
  });

  it("does not reveal a legacy rail until post-restore evidence arrives", () => {
    const state = readyState(190_002);
    const restored = restoreSimulationState(
      sealSimulationState({ ...state, breakthroughs: undefined }),
    );
    expect(restored.breakthroughs?.discoveredIds).toEqual([]);
    const advanced = tick(restored, 0.5);
    expect(advanced.breakthroughs?.discoveredIds).toEqual([]);
  });

  it("preserves a malformed secondary task by returning it to the waiting rail", () => {
    const running = tick(
      applyCommand(readyState(190_003), { type: "QUEUE_JOBS", count: 2 }),
      0.5,
    );
    const secondary = running.jobs.parallelTask!;
    const malformed = sealSimulationState({
      ...running,
      jobs: {
        ...running.jobs,
        parallelTask: { ...secondary, progress: 1.4 },
      },
    });
    const restored = restoreSimulationState(malformed);
    expect(restored.jobs.completed).toBe(running.jobs.completed);
    expect(restored.jobs.parallelTask).toBeNull();
    expect(
      restored.jobs.waitingTasks.some((task) => task.id === secondary.id),
    ).toBe(true);
  });
});
