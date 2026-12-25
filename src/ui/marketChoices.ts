import {
  calculateMetrics,
  estimateWorkloadOffer,
  getWorkloadQuote,
} from "../simulation/engine";
import { getWorkload, modules } from "../simulation/catalog";
import type {
  ModuleSpec,
  PipelineMetrics,
  SimulationState,
  WorkloadQuote,
  WorkloadSpec,
} from "../simulation/types";

/** The two early markets form the first explicit rotate-or-specialize choice. */
export const EARLY_MARKET_WORKLOAD_IDS = [
  "interactive-chat",
  "batch-classification",
] as const;

export interface MarketChoice {
  workload: WorkloadSpec;
  quote: WorkloadQuote;
  metrics: PipelineMetrics;
  expectedNet: number;
  expectedGrossPayout: number;
  guaranteedFailure: boolean;
  fundingTarget: ModuleSpec | null;
  fundingRemaining: number;
  fundingPercent: number;
  estimatedDeliveries: number | null;
}

function roundCurrency(value: number): number {
  return Math.round(value * 1000) / 1000;
}

export function projectDeliveriesToTarget(
  state: SimulationState,
  workloadId: string,
  targetCost: number,
  metrics: PipelineMetrics,
  liveOffer: ReturnType<typeof estimateWorkloadOffer>,
): number | null {
  if (state.resources.money >= targetCost) return 0;
  if (liveOffer.guaranteedFailure || liveOffer.expectedNet <= 0) return null;

  // Forecast one explicit settlement at a time. The first quote is the live
  // quote (including current reservations); later quotes use the engine's
  // demand saturation after each expected successful completion.
  let forecastState: SimulationState = {
    ...state,
    jobs: {
      ...state.jobs,
      activeTask: null,
      waitingTasks: [],
      queued: 0,
    },
  };
  let projectedMoney = state.resources.money;
  let useLiveQuote = true;
  for (let delivery = 1; delivery <= 1_000; delivery += 1) {
    const quote = useLiveQuote
      ? getWorkloadQuote(state, workloadId)
      : getWorkloadQuote(forecastState, workloadId);
    const offer = useLiveQuote
      ? liveOffer
      : estimateWorkloadOffer(metrics, quote);
    useLiveQuote = false;
    if (offer.guaranteedFailure || offer.expectedNet <= 0) return null;
    projectedMoney = roundCurrency(projectedMoney + offer.expectedNet);
    if (projectedMoney >= targetCost) return delivery;

    const workload = getWorkload(workloadId);
    forecastState = {
      ...forecastState,
      workloadDemand: forecastState.workloadDemand.map((demand) =>
        demand.workloadId === workloadId
          ? {
              ...demand,
              level: roundCurrency(
                Math.max(0, demand.level - workload.saturationPerSuccess),
              ),
              previousQuote: quote.grossQuote,
              successfulCompletions: demand.successfulCompletions + 1,
            }
          : demand,
      ),
    };
  }
  return null;
}

function nextFundingTarget(
  state: SimulationState,
  preferredId: string | null,
): ModuleSpec | null {
  const unowned = modules
    .filter(
      (module) =>
        module.purchaseCost > 0 && !state.ownedModuleIds.includes(module.id),
    )
    .sort((left, right) => left.purchaseCost - right.purchaseCost);
  if (!unowned.length) return null;
  return (
    (preferredId
      ? unowned.find((module) => module.id === preferredId)
      : null) ?? unowned[0]!
  );
}

export function selectMarketChoices(
  state: SimulationState,
  preferredTargetId: string | null = null,
): readonly MarketChoice[] {
  const target = nextFundingTarget(state, preferredTargetId);
  return EARLY_MARKET_WORKLOAD_IDS.map((workloadId) => {
    const workload = getWorkload(workloadId);
    const quote = getWorkloadQuote(state, workloadId);
    const metrics = calculateMetrics({ ...state, workloadId });
    const offer = estimateWorkloadOffer(metrics, quote);
    const fundingRemaining = target
      ? Math.max(0, target.purchaseCost - state.resources.money)
      : 0;
    const estimatedDeliveries = projectDeliveriesToTarget(
      state,
      workloadId,
      target?.purchaseCost ?? 0,
      metrics,
      offer,
    );
    return {
      workload,
      quote,
      metrics,
      expectedNet: offer.expectedNet,
      expectedGrossPayout: offer.expectedGrossPayout,
      guaranteedFailure: offer.guaranteedFailure,
      fundingTarget: target,
      fundingRemaining,
      fundingPercent: target
        ? Math.min(100, (state.resources.money / target.purchaseCost) * 100)
        : 100,
      estimatedDeliveries,
    };
  });
}
