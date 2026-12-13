import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  isStateValid,
  sealSaveRecord,
} from "../simulation/engine";
import { dispatchPlanById, dispatchPlanOptions } from "./dispatchPlans";

describe("verifier round 120 dispatch-plan boundaries", () => {
  it("includes existing accepted reservations in the displayed quote forecast", () => {
    let state = createEstablishedScenarioState(120_120);
    const initial = dispatchPlanById(state, "market-rotation");
    expect(initial).not.toBeNull();
    const firstWorkload = initial!.workloadIds[0]!;
    state = applyCommand(state, {
      type: "SET_WORKLOAD",
      workloadId: firstWorkload,
    });
    state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });

    const plan = dispatchPlanById(state, "market-rotation");
    expect(plan).not.toBeNull();
    const queued = plan!.commands.reduce(applyCommand, state);
    expect(queued.jobs.waitingTasks).toHaveLength(4);
    expect(
      queued.jobs.waitingTasks.slice(1).map((task) => task.lockedGrossQuote),
    ).toEqual(plan!.lockedQuotes);
    expect(isStateValid(queued)).toBe(true);
  });

  it("keeps plan presentation hidden during onboarding and safe at queue capacity", () => {
    const onboarding = dispatchPlanOptions({
      ...createEstablishedScenarioState(120_121),
      firstSession: {
        step: "queue-starter",
        starterTaskId: null,
        observedSettlementTaskId: null,
        purchasedModuleId: null,
      },
    });
    expect(onboarding).toEqual([]);

    let full = createEstablishedScenarioState(120_122);
    full = applyCommand(full, { type: "QUEUE_JOBS", count: 50 });
    full = applyCommand(full, { type: "QUEUE_JOBS", count: 46 });
    expect(full.jobs.queued).toBe(96);
    expect(dispatchPlanOptions(full)).toHaveLength(2);
    expect(full.jobs.queued).toBeLessThanOrEqual(99);
    const saved = sealSaveRecord({ ...full });
    expect(saved.integrity).toBeDefined();
  });
});
