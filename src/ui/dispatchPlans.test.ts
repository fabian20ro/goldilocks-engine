import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  isStateValid,
  tick,
} from "../simulation/engine";
import { validateDispatchPlanEconomy } from "../simulation/dispatchPlanBalance";
import { dispatchPlanById, dispatchPlanOptions } from "./dispatchPlans";
import { measureDynamicDispatchRounds } from "./dispatchPlanDynamicBalance";

function settleAllQueued(
  state: ReturnType<typeof createEstablishedScenarioState>,
) {
  let next = state;
  for (let quantum = 0; quantum < 1_000 && next.jobs.queued > 0; quantum += 1)
    next = tick(next, 0.5);
  return next;
}

describe("player-directed dispatch plans", () => {
  it("normal: exposes a profitable sprint and a distinct market rotation", () => {
    const state = createEstablishedScenarioState(12_001);
    const plans = dispatchPlanOptions(state);

    expect(plans.map((plan) => plan.id)).toEqual([
      "cash-sprint",
      "market-rotation",
    ]);
    expect(plans.every((plan) => plan.taskCount > 0)).toBe(true);
    expect(plans.every((plan) => plan.expectedNet > 0)).toBe(true);
    const sprint = plans[0]!;
    const rotation = plans[1]!;
    expect(sprint.workloadIds).toHaveLength(3);
    expect(new Set(rotation.workloadIds).size).toBeGreaterThan(1);
    expect(sprint.lastQuote).toBeLessThan(sprint.firstQuote);
    expect(rotation.workloadIds).not.toEqual(sprint.workloadIds);
  });

  it("boundary: refuses onboarding and warns before an unsafe configuration", () => {
    const onboarding = dispatchPlanOptions({
      ...createEstablishedScenarioState(12_002),
      firstSession: {
        step: "queue-starter",
        starterTaskId: null,
        observedSettlementTaskId: null,
        purchasedModuleId: null,
      },
    });
    expect(onboarding).toEqual([]);

    let unsafeState = createEstablishedScenarioState(12_003);
    for (const slotId of ["prepare", "runtime", "verify"])
      unsafeState = applyCommand(unsafeState, {
        type: "REMOVE_MODULE",
        slotId,
      });
    const unsafe = dispatchPlanById(unsafeState, "cash-sprint");
    expect(unsafe?.guaranteedFailure).toBe(true);
    expect(unsafe?.nextAction).toMatch(/reconfigure/i);
  });

  it("lifecycle: dispatching a plan uses normal queue identity and exact quotes", () => {
    const initial = createEstablishedScenarioState(12_004);
    const plan = dispatchPlanById(initial, "market-rotation");
    expect(plan).not.toBeNull();
    const queued = plan!.commands.reduce(applyCommand, initial);

    expect(queued.jobs.waitingTasks).toHaveLength(plan!.taskCount);
    expect(queued.jobs.waitingTasks.map((task) => task.workloadId)).toEqual(
      plan!.workloadIds,
    );
    expect(
      queued.jobs.waitingTasks.map((task) => task.lockedGrossQuote),
    ).toEqual(plan!.lockedQuotes);
    expect(isStateValid(queued)).toBe(true);

    const settled = settleAllQueued(queued);
    expect(settled.jobs.queued).toBe(0);
    expect(settled.jobs.completed + settled.jobs.failed).toBe(plan!.taskCount);
    expect(isStateValid(settled)).toBe(true);
  });

  // Coverage instrumentation can exceed Vitest's default 5s on CI. Keep the
  // complete seven-seed computational sweep and give only this test more time.
  it("lifecycle: repeats the UI selector across rounds and beats the static comparator", () => {
    const seeds = [1, 7, 41, 20_260_716, -17, -10_000, 10_000];
    for (const seed of seeds) {
      const dynamic = measureDynamicDispatchRounds(seed);
      const staticComparison = validateDispatchPlanEconomy(seed);

      expect(dynamic.valid).toBe(true);
      expect(dynamic.rounds).toHaveLength(4);
      expect(dynamic.rounds.every((round) => round.expectedNet > 0)).toBe(true);
      expect(
        dynamic.rounds.every((round) => round.completed + round.failed === 3),
      ).toBe(true);
      expect(
        new Set(dynamic.rounds.map((round) => round.workloadIds.join("|")))
          .size,
      ).toBeGreaterThan(1);
      expect(dynamic.finalMoney).toBeGreaterThan(0);
      expect(dynamic.finalReputation).toBeGreaterThanOrEqual(
        staticComparison.repeat.reputation,
      );
      expect(dynamic.simulatedHours).toBeLessThan(
        staticComparison.repeat.simulatedHours,
      );
    }
  }, 20_000);
});
