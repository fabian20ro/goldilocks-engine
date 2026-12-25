import { describe, expect, it } from "vitest";
import { applyCommand, createInitialState, tick } from "../simulation/engine";
import { selectOpeningQueuePlan } from "./openingQueuePlan";

const moduleTarget = {
  id: "precision-cleaner",
  name: "Precision Cleaner",
  kind: "module" as const,
  cost: 4,
};

function afterStarter(): ReturnType<typeof createInitialState> {
  let state = createInitialState(4);
  state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
  while (state.jobs.completed + state.jobs.failed === 0) state = tick(state, 1);
  return state;
}

describe("opening funding queue plan", () => {
  it("offers a bounded batch from the live quote and saturation forecast", () => {
    const plan = selectOpeningQueuePlan(afterStarter(), moduleTarget);

    expect(plan).toMatchObject({
      count: 3,
      target: moduleTarget,
      workloadId: "interactive-chat",
    });
    expect(plan?.quoteFirst).toBeGreaterThan(plan?.quoteLast ?? 0);
    expect(plan?.remaining).toBeCloseTo(2.665, 3);
  });

  it("does not offer a shortcut when it cannot safely forecast or fit capacity", () => {
    const state = afterStarter();
    expect(
      selectOpeningQueuePlan(
        { ...state, jobs: { ...state.jobs, paused: true } },
        moduleTarget,
      ),
    ).toBeNull();
    expect(
      selectOpeningQueuePlan(
        { ...state, jobs: { ...state.jobs, queued: 98 } },
        moduleTarget,
      ),
    ).toBeNull();
    expect(
      selectOpeningQueuePlan(
        { ...state, resources: { ...state.resources, money: 4 } },
        moduleTarget,
      ),
    ).toBeNull();
    expect(
      selectOpeningQueuePlan(
        { ...state, workloadId: "long-document" },
        moduleTarget,
      ),
    ).toBeNull();
  });

  it("can target a selected hardware investment without spending for the player", () => {
    const afterFirstPayout = afterStarter();
    const state = {
      ...afterFirstPayout,
      resources: { ...afterFirstPayout.resources, money: 10 },
    };
    const plan = selectOpeningQueuePlan(state, {
      id: "used-gpu",
      name: "Used 12 GB GPU",
      kind: "hardware",
      cost: 14,
    });

    expect(plan?.count).toBe(4);
    expect(state.resources.money).toBe(10);
    expect(state.jobs.queued).toBe(0);
  });
});
