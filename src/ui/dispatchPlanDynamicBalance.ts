import {
  applyCommand,
  createEstablishedScenarioState,
  getSimulationAgeHours,
  isStateValid,
  tick,
} from "../simulation/engine";
import type { SimulationState } from "../simulation/types";
import { dispatchPlanById, type DispatchPlanId } from "./dispatchPlans";

export interface DynamicDispatchRound {
  round: number;
  planId: DispatchPlanId;
  workloadIds: readonly string[];
  lockedQuotes: readonly number[];
  expectedNet: number;
  actualNet: number;
  completed: number;
  failed: number;
  moneyAfter: number;
}

export interface DynamicDispatchMeasurement {
  seed: number;
  rounds: readonly DynamicDispatchRound[];
  finalMoney: number;
  finalReputation: number;
  simulatedHours: number;
  valid: boolean;
}

function settleAllQueued(state: SimulationState): SimulationState {
  let next = state;
  for (let quantum = 0; quantum < 1_000 && next.jobs.queued > 0; quantum += 1)
    next = tick(next, 0.5);
  return next;
}

/**
 * Exercises the exact derived selector used by Jobs through repeated rounds.
 * This remains measurement tooling. It sends only the plan's existing command
 * batch and records actual settlement deltas after every three-task window.
 */
export function measureDynamicDispatchRounds(
  seed: number,
  roundCount = 4,
): DynamicDispatchMeasurement {
  let state = createEstablishedScenarioState(seed);
  const rounds: DynamicDispatchRound[] = [];
  for (let round = 0; round < roundCount; round += 1) {
    const planId: DispatchPlanId =
      round % 2 === 0 ? "cash-sprint" : "market-rotation";
    const plan = dispatchPlanById(state, planId);
    if (!plan) break;
    const moneyBefore = state.resources.money;
    const completedBefore = state.jobs.completed;
    const failedBefore = state.jobs.failed;
    const queued = plan.commands.reduce(applyCommand, state);
    const queuedQuotes = queued.jobs.waitingTasks.map(
      (task) => task.lockedGrossQuote,
    );
    if (
      queued.jobs.waitingTasks.length !== plan.taskCount ||
      JSON.stringify(queuedQuotes) !== JSON.stringify(plan.lockedQuotes)
    )
      break;
    state = settleAllQueued(queued);
    rounds.push({
      round,
      planId,
      workloadIds: plan.workloadIds,
      lockedQuotes: plan.lockedQuotes,
      expectedNet: plan.expectedNet,
      actualNet: Number((state.resources.money - moneyBefore).toFixed(3)),
      completed: state.jobs.completed - completedBefore,
      failed: state.jobs.failed - failedBefore,
      moneyAfter: state.resources.money,
    });
  }
  return {
    seed: state.seed,
    rounds,
    finalMoney: state.resources.money,
    finalReputation: state.resources.reputation,
    simulatedHours: Number(getSimulationAgeHours(state).toFixed(3)),
    valid: rounds.length === roundCount && isStateValid(state),
  };
}
