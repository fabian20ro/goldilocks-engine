import {
  calculateMetrics,
  estimateWorkloadOffer,
  getWorkloadQuote,
  workloadUnlockProgress,
} from "../simulation/engine";
import { getWorkload, workloads } from "../simulation/catalog";
import type { SimulationCommand, SimulationState } from "../simulation/types";

export type DispatchPlanId = "cash-sprint" | "market-rotation";

export interface DispatchPlanOption {
  id: DispatchPlanId;
  title: string;
  summary: string;
  tradeoff: string;
  nextAction: string;
  workloadIds: readonly string[];
  workloadNames: readonly string[];
  taskCount: number;
  grossQuote: number;
  expectedNet: number;
  firstQuote: number;
  lastQuote: number;
  quoteChange: number;
  lockedQuotes: readonly number[];
  guaranteedFailure: boolean;
  commands: readonly SimulationCommand[];
}

interface WorkloadCandidate {
  id: string;
  expectedNet: number;
}

function candidates(state: SimulationState): WorkloadCandidate[] {
  return workloads
    .filter((workload) => workloadUnlockProgress(state, workload.id).unlocked)
    .map((workload) => {
      const quote = getWorkloadQuote(state, workload.id);
      const offer = estimateWorkloadOffer(
        calculateMetrics({ ...state, workloadId: workload.id }),
        quote,
      );
      return {
        id: workload.id,
        expectedNet: offer.expectedNet,
      };
    })
    .sort((left, right) =>
      right.expectedNet === left.expectedNet
        ? left.id.localeCompare(right.id)
        : right.expectedNet - left.expectedNet,
    );
}

function planSummary(
  state: SimulationState,
  workloadIds: readonly string[],
): Pick<
  DispatchPlanOption,
  | "grossQuote"
  | "expectedNet"
  | "firstQuote"
  | "lastQuote"
  | "quoteChange"
  | "lockedQuotes"
  | "guaranteedFailure"
> {
  let grossQuote = 0;
  let expectedNet = 0;
  let firstQuote = Number.POSITIVE_INFINITY;
  let lastQuote = 0;
  let guaranteedFailure = false;
  const lockedQuotes: number[] = [];
  const reservations = new Map<string, number>();
  for (const [index, workloadId] of workloadIds.entries()) {
    const reservation = reservations.get(workloadId) ?? 0;
    const quote = getWorkloadQuote(state, workloadId, reservation);
    const offer = estimateWorkloadOffer(
      calculateMetrics({ ...state, workloadId }),
      quote,
    );
    reservations.set(workloadId, reservation + 1);
    grossQuote += quote.grossQuote;
    expectedNet += offer.expectedNet;
    lockedQuotes.push(quote.grossQuote);
    if (index === 0) firstQuote = quote.grossQuote;
    lastQuote = quote.grossQuote;
    guaranteedFailure ||= offer.guaranteedFailure;
  }
  if (!Number.isFinite(firstQuote)) firstQuote = 0;
  const quoteChange = lastQuote - firstQuote;
  return {
    grossQuote: Number(grossQuote.toFixed(3)),
    expectedNet: Number(expectedNet.toFixed(3)),
    firstQuote: Number(firstQuote.toFixed(3)),
    lastQuote: Number(lastQuote.toFixed(3)),
    quoteChange: Number(quoteChange.toFixed(3)),
    lockedQuotes,
    guaranteedFailure,
  };
}

function queueCommands(
  workloadIds: readonly string[],
): readonly SimulationCommand[] {
  return workloadIds.flatMap((workloadId) => [
    { type: "SET_WORKLOAD", workloadId } as const,
    { type: "QUEUE_JOBS", count: 1 } as const,
  ]);
}

/**
 * Two explicit early-game dispatch policies. Both use the normal queue and
 * quote-locking commands, so the plan is an interaction shortcut with visible
 * consequences, never an automatic reward or a second simulation.
 */
export function dispatchPlanOptions(
  state: SimulationState,
): readonly DispatchPlanOption[] {
  if (state.firstSession.step !== "complete") return [];
  const available = candidates(state);
  const best = available[0];
  if (!best) return [];
  const alternate = available.find((candidate) => candidate.id !== best.id);
  const cashIds = [best.id, best.id, best.id];
  const rotationIds = alternate ? [best.id, alternate.id, best.id] : [best.id];
  const make = (
    id: DispatchPlanId,
    workloadIds: readonly string[],
  ): DispatchPlanOption => {
    const summary = planSummary(state, workloadIds);
    const names = workloadIds.map((workloadId) => getWorkload(workloadId).name);
    return {
      id,
      title: id === "cash-sprint" ? "Cash sprint" : "Market rotation",
      summary:
        id === "cash-sprint"
          ? `Queue three ${names[0] ?? "selected"} contracts on the highest current expected-net route.`
          : `Alternate ${names[0] ?? "the lead route"} and ${names[1] ?? "a second route"} to keep both markets open.`,
      tradeoff:
        id === "cash-sprint"
          ? "More immediate cash and fewer decisions now. Repeated reservations push later quotes down."
          : "A slightly slower, broader run. Each workload keeps its own queue-time quote and avoids one saturated lane.",
      nextAction:
        summary.guaranteedFailure || summary.expectedNet <= 0
          ? "Reconfigure the pipeline or choose another workload before accepting this plan; its current forecast is not profitable."
          : "Review the locked quotes in the queue, then change or clear waiting work explicitly if conditions shift.",
      workloadIds,
      workloadNames: names,
      taskCount: workloadIds.length,
      ...summary,
      commands: queueCommands(workloadIds),
    };
  };
  return [make("cash-sprint", cashIds), make("market-rotation", rotationIds)];
}

export function dispatchPlanById(
  state: SimulationState,
  id: DispatchPlanId,
): DispatchPlanOption | null {
  return dispatchPlanOptions(state).find((plan) => plan.id === id) ?? null;
}
