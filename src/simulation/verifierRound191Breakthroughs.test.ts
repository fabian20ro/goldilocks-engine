import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createInitialState,
  isStateValid,
  restoreSimulationState,
  sealSimulationState,
  tick,
} from "./engine";
import { createInitialBreakthroughState } from "./breakthroughs";
import type { SimulationState } from "./types";

function establishedState(seed = 191_001): SimulationState {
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
  state = sealSimulationState({
    ...state,
    jobs: { ...state.jobs, completed: 14 },
    ownedExpansionIds: ["workstation-expansion-i"],
    resources: { ...state.resources, reputation: 0.6, electricityKwh: 0.2 },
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
  return applyCommand(state, {
    type: "SET_BREAKTHROUGH",
    id: "parallel-processing",
    active: true,
  });
}

function taskIds(state: SimulationState): string[] {
  return [
    state.jobs.activeTask?.id,
    state.jobs.parallelTask?.id,
    ...state.jobs.waitingTasks.map((task) => task.id),
  ].filter((id): id is string => id !== undefined);
}

describe("Round 191 independent secondary-lane recovery", () => {
  it("clamps malformed fields and preserves the lane through a later tick", () => {
    const running = tick(
      applyCommand(establishedState(), { type: "QUEUE_JOBS", count: 2 }),
      0.5,
    );
    const secondary = running.jobs.parallelTask!;
    const restored = restoreSimulationState(
      sealSimulationState({
        ...running,
        jobs: {
          ...running.jobs,
          parallelTask: {
            ...secondary,
            progress: 10,
            lockedGrossQuote: Number.POSITIVE_INFINITY,
            acceptedAtTick: Number.MAX_SAFE_INTEGER,
            source: "copied" as never,
          },
        },
      }),
    );
    const recovered = restored.jobs.waitingTasks.find(
      (task) => task.id === secondary.id,
    );
    expect(restored.jobs.completed).toBe(running.jobs.completed);
    expect(recovered).toMatchObject({
      id: secondary.id,
      workloadId: secondary.workloadId,
      progress: 0.999999,
      lockedGrossQuote: 0,
      acceptedAtTick: restored.tick,
    });
    expect(recovered?.source).toBeUndefined();
    expect(restored.jobs.parallelTask).toBeNull();
    expect(restored.jobs.queued).toBe(
      restored.jobs.waitingTasks.length + (restored.jobs.activeTask ? 1 : 0),
    );
    expect(isStateValid(restored)).toBe(true);
    const resumed = tick(restored, 0.5);
    expect(new Set(taskIds(resumed)).size).toBe(taskIds(resumed).length);
  });

  it("drops duplicate or unknown secondary work without resetting the run", () => {
    const running = tick(
      applyCommand(establishedState(191_002), { type: "QUEUE_JOBS", count: 3 }),
      0.5,
    );
    const secondary = running.jobs.parallelTask!;
    const duplicate = restoreSimulationState(
      sealSimulationState({
        ...running,
        jobs: {
          ...running.jobs,
          parallelTask: {
            ...secondary,
            id: running.jobs.waitingTasks[0]!.id,
          },
        },
      }),
    );
    const unknown = restoreSimulationState(
      sealSimulationState({
        ...running,
        jobs: {
          ...running.jobs,
          parallelTask: { ...secondary, workloadId: "removed-workload" },
        },
      }),
    );
    for (const restored of [duplicate, unknown]) {
      expect(restored.jobs.completed).toBe(running.jobs.completed);
      expect(restored.jobs.parallelTask).toBeNull();
      expect(restored.jobs.queued).toBe(
        restored.jobs.waitingTasks.length + (restored.jobs.activeTask ? 1 : 0),
      );
      expect(new Set(taskIds(restored)).size).toBe(taskIds(restored).length);
      expect(isStateValid(restored)).toBe(true);
    }
  });

  it("recovers a secondary task even when the optional rail is missing", () => {
    const running = tick(
      applyCommand(establishedState(191_003), { type: "QUEUE_JOBS", count: 2 }),
      0.5,
    );
    const secondary = running.jobs.parallelTask!;
    const restored = restoreSimulationState(
      sealSimulationState({
        ...running,
        breakthroughs: undefined,
        jobs: {
          ...running.jobs,
          parallelTask: { ...secondary, progress: Number.NaN },
        },
      }),
    );
    expect(restored.jobs.completed).toBe(running.jobs.completed);
    expect(
      restored.jobs.waitingTasks.some((task) => task.id === secondary.id),
    ).toBe(true);
    expect(restored.breakthroughs?.activeIds).toEqual([]);
    expect(isStateValid(restored)).toBe(true);
  });
});
