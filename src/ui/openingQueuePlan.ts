import {
  calculateMetrics,
  estimateWorkloadOffer,
  getWorkloadQuote,
  MAX_QUEUED_TASKS,
  workloadUnlockProgress,
} from "../simulation/engine";
import { getWorkload } from "../simulation/catalog";
import type { SimulationState } from "../simulation/types";
import { projectDeliveriesToTarget } from "./marketChoices";

export type OpeningFundingKind = "module" | "hardware" | "expansion";

export interface OpeningFundingTarget {
  id: string;
  name: string;
  kind: OpeningFundingKind;
  cost: number;
}

export interface OpeningQueuePlan {
  count: number;
  target: OpeningFundingTarget;
  remaining: number;
  workloadId: string;
  quoteFirst: number;
  quoteLast: number;
}

const MIN_SHORTCUT_COUNT = 2;
const MAX_SHORTCUT_COUNT = 9;

export function compactOpeningFundingTarget(
  target: OpeningFundingTarget,
): string {
  if (target.kind === "module") return "module";
  if (target.kind === "hardware") return "GPU";
  return "Expansion I";
}

/**
 * Selects a bounded explicit batch only when the current workload has a live,
 * positive forecast for a near-term target. Quotes are the same locked quotes
 * the engine will reserve; the estimate never promises that every delivery
 * succeeds or spends money on the player's behalf.
 */
export function selectOpeningQueuePlan(
  state: SimulationState,
  target: OpeningFundingTarget | null,
): OpeningQueuePlan | null {
  if (!target || state.jobs.paused) return null;
  const remaining = Math.max(0, target.cost - state.resources.money);
  if (remaining <= 0) return null;

  const availableCapacity = MAX_QUEUED_TASKS - state.jobs.queued;
  if (availableCapacity < MIN_SHORTCUT_COUNT) return null;

  const workloadId = state.workloadId;
  if (!workloadUnlockProgress(state, workloadId).unlocked) return null;

  const metrics = calculateMetrics({ ...state, workloadId });
  const liveQuote = getWorkloadQuote(state, workloadId);
  const liveOffer = estimateWorkloadOffer(metrics, liveQuote);
  const estimatedDeliveries = projectDeliveriesToTarget(
    state,
    workloadId,
    target.cost,
    metrics,
    liveOffer,
  );
  if (
    estimatedDeliveries === null ||
    estimatedDeliveries < MIN_SHORTCUT_COUNT ||
    estimatedDeliveries > MAX_SHORTCUT_COUNT ||
    estimatedDeliveries > availableCapacity
  )
    return null;

  return {
    count: estimatedDeliveries,
    target,
    remaining,
    workloadId,
    quoteFirst: liveQuote.grossQuote,
    quoteLast: getWorkloadQuote(
      state,
      workloadId,
      Math.max(0, estimatedDeliveries - 1),
    ).grossQuote,
  };
}

export function openingQueuePlanWorkloadName(plan: OpeningQueuePlan): string {
  return getWorkload(plan.workloadId).name;
}
