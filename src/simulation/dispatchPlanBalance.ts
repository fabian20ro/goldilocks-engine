import {
  applyCommand,
  createEstablishedScenarioState,
  getSimulationAgeHours,
  getWorkloadQuote,
  isStateValid,
  tick,
} from "./engine";
import type { SimulationState } from "./types";

export interface DispatchRouteSnapshot {
  strategy: "repeat" | "rotation";
  completed: number;
  failed: number;
  money: number;
  reputation: number;
  simulatedHours: number;
  batchQuote: number;
  chatQuote: number;
}

export interface DispatchPlanBalanceResult {
  seed: number;
  repeat: DispatchRouteSnapshot;
  rotation: DispatchRouteSnapshot;
  rotationFinishesFaster: boolean;
  rotationPreservesMarketValue: boolean;
  bothRoutesPositive: boolean;
  valid: boolean;
}

function settleOne(
  state: SimulationState,
  workloadId: string,
): SimulationState {
  let next = applyCommand(state, { type: "SET_WORKLOAD", workloadId });
  next = applyCommand(next, { type: "QUEUE_JOBS", count: 1 });
  const settledBefore = next.jobs.completed + next.jobs.failed;
  for (
    let quantum = 0;
    quantum < 1_000 && next.jobs.completed + next.jobs.failed === settledBefore;
    quantum += 1
  )
    next = tick(next, 0.5);
  return next;
}

function runRoute(
  seed: number,
  strategy: DispatchRouteSnapshot["strategy"],
): DispatchRouteSnapshot & { state: SimulationState } {
  let state = createEstablishedScenarioState(seed);
  for (let index = 0; index < 12; index += 1) {
    const workloadId =
      strategy === "repeat"
        ? "batch-classification"
        : index % 2 === 0
          ? "interactive-chat"
          : "batch-classification";
    state = settleOne(state, workloadId);
  }
  return {
    strategy,
    completed: state.jobs.completed,
    failed: state.jobs.failed,
    money: state.resources.money,
    reputation: state.resources.reputation,
    simulatedHours: Number(getSimulationAgeHours(state).toFixed(3)),
    batchQuote: getWorkloadQuote(state, "batch-classification").grossQuote,
    chatQuote: getWorkloadQuote(state, "interactive-chat").grossQuote,
    state,
  };
}

/**
 * Early-route evidence for the visible dispatch-plan choice. Repeating the
 * higher-paying batch route produces more immediate cash when it behaves, but
 * rotation finishes the same twelve accepted tasks sooner and keeps a second
 * market valuable after one route saturates.
 */
export function validateDispatchPlanEconomy(
  seed: number,
): DispatchPlanBalanceResult {
  const repeat = runRoute(seed, "repeat");
  const rotation = runRoute(seed, "rotation");
  return {
    seed: repeat.state.seed,
    repeat,
    rotation,
    rotationFinishesFaster:
      rotation.simulatedHours < repeat.simulatedHours &&
      rotation.completed >= repeat.completed,
    rotationPreservesMarketValue:
      rotation.batchQuote >= repeat.batchQuote ||
      rotation.chatQuote >= repeat.chatQuote,
    bothRoutesPositive: repeat.money > 0 && rotation.money > 0,
    valid: isStateValid(repeat.state) && isStateValid(rotation.state),
  };
}
