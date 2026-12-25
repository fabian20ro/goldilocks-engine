import { estimateWorkloadOffer, getWorkloadQuote } from "../simulation/engine";
import type {
  LedgerEvent,
  PipelineMetrics,
  SimulationState,
  WorkloadQuote,
} from "../simulation/types";
import type { PipelineImpactProjection } from "./pipelineExperience";

/** The player-facing metric that can own the compact live dashboard. */
export type EconomyMetricId = "net-rate" | "deliveries" | "success-rate";

export interface EconomySettlementSample {
  tick: number;
  workloadId: string;
  gross: number;
  configuredCost: number;
  paidCost: number;
  economicNet: number;
  cashNet: number;
  success: boolean;
}

export interface EconomySummary {
  samples: readonly EconomySettlementSample[];
  gross: number;
  configuredCost: number;
  paidCost: number;
  economicNet: number;
  cashNet: number;
  successes: number;
  failures: number;
  observationTicks: number | null;
  observationHours: number | null;
  hasRateWindow: boolean;
  economicNetPerHour: number | null;
  cashNetPerHour: number | null;
  deliveriesPerMinute: number | null;
  successRate: number | null;
  /** Raw observed economic net values, oldest first; presentation draws the line. */
  sparkline: readonly number[];
  sourceLabel: string;
}

export interface UpgradeRoiProjection {
  price: number;
  quoteGross: number;
  quoteSource: "locked task quote" | "current queue quote";
  demandPercent: number;
  demandTrend: WorkloadQuote["trend"];
  baselineExpectedNetPerJob: number;
  projectedExpectedNetPerJob: number;
  baselineNetPerHour: number;
  projectedNetPerHour: number;
  upliftPerHour: number;
  paybackHours: number | null;
  baselineGuaranteedFailure: boolean;
  projectedGuaranteedFailure: boolean;
  status: "payback" | "loss-making" | "no-uplift" | "invalid";
  reason: string;
}

const MILLIS_PER_HOUR = 3_600_000;

function finite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function settlementSample(event: LedgerEvent): EconomySettlementSample | null {
  if (
    !event.settlementTaskId ||
    (event.kind !== "success" && event.kind !== "failure") ||
    event.capitalPurchaseId ||
    event.capitalPurchaseType ||
    event.expansionActivationId ||
    event.routingAction ||
    event.routingSwitchCost !== undefined ||
    !finite(event.tick) ||
    !event.settlementWorkloadId ||
    !finite(event.settlementGrossPayout) ||
    !finite(event.settlementOperatingCost) ||
    !finite(event.settlementOperatingCostPaid) ||
    !finite(event.settlementNetChange) ||
    event.settlementGrossPayout < 0 ||
    event.settlementOperatingCost < 0 ||
    event.settlementOperatingCostPaid < 0
  ) {
    return null;
  }
  return {
    tick: event.tick,
    workloadId: event.settlementWorkloadId,
    gross: event.settlementGrossPayout,
    configuredCost: event.settlementOperatingCost,
    paidCost: event.settlementOperatingCostPaid,
    economicNet: event.settlementGrossPayout - event.settlementOperatingCost,
    cashNet: event.settlementNetChange,
    success: event.kind === "success",
  };
}

/**
 * Returns only structured settlement records. Capital purchases, deposits,
 * warnings, and descriptive ledger prose cannot enter this dashboard.
 */
export function selectSettlementSamples(
  state: Pick<SimulationState, "ledger">,
  limit = 12,
): readonly EconomySettlementSample[] {
  const safeLimit = Number.isFinite(limit)
    ? Math.max(1, Math.floor(limit))
    : 12;
  return state.ledger
    .map(settlementSample)
    .filter((sample): sample is EconomySettlementSample => sample !== null)
    .sort((left, right) => left.tick - right.tick)
    .slice(-safeLimit);
}

function sum(values: readonly number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

/**
 * Summarizes observed settlement economics using 1× elapsed time between the
 * first and last retained settlement. The first tick is a baseline marker:
 * totals include it, while rates use the half-open interval (first,last].
 * A single/zero-span result never becomes a rate.
 */
export function summarizeEconomy(
  state: Pick<SimulationState, "ledger">,
): EconomySummary {
  const samples = selectSettlementSamples(state);
  const first = samples[0];
  const last = samples.at(-1);
  const observationTicks =
    first && last && last.tick > first.tick ? last.tick - first.tick : null;
  const observationHours = observationTicks
    ? observationTicks / MILLIS_PER_HOUR
    : null;
  const hasRateWindow = observationHours !== null && observationHours > 0;
  const firstTick = first?.tick;
  const rateSamples =
    firstTick === undefined
      ? []
      : samples.filter((sample) => sample.tick > firstTick);
  const gross = sum(samples.map((sample) => sample.gross));
  const configuredCost = sum(samples.map((sample) => sample.configuredCost));
  const paidCost = sum(samples.map((sample) => sample.paidCost));
  const economicNet = gross - configuredCost;
  const cashNet = sum(samples.map((sample) => sample.cashNet));
  const successes = samples.filter((sample) => sample.success).length;
  const failures = samples.length - successes;
  const rateEconomicNet = sum(rateSamples.map((sample) => sample.economicNet));
  const rateCashNet = sum(rateSamples.map((sample) => sample.cashNet));
  const economicNetPerHour =
    hasRateWindow && rateSamples.length > 0
      ? rateEconomicNet / observationHours!
      : null;
  const cashNetPerHour =
    hasRateWindow && rateSamples.length > 0
      ? rateCashNet / observationHours!
      : null;
  const deliveriesPerMinute =
    hasRateWindow && rateSamples.length > 0
      ? rateSamples.filter((sample) => sample.success).length /
        (observationHours! * 60)
      : null;
  const successRate =
    hasRateWindow && rateSamples.length > 0
      ? (rateSamples.filter((sample) => sample.success).length /
          rateSamples.length) *
        100
      : null;
  let sourceLabel: string;
  if (samples.length === 0) {
    sourceLabel = "No settlements yet · waiting for a completed job";
  } else if (!hasRateWindow) {
    sourceLabel =
      samples.length === 1
        ? "1 settlement · rates wait for a second result"
        : `${samples.length} settlements · rates need distinct elapsed time`;
  } else {
    sourceLabel = `${samples.length} settlements · 1× elapsed time`;
  }
  return {
    samples,
    gross,
    configuredCost,
    paidCost,
    economicNet,
    cashNet,
    successes,
    failures,
    observationTicks,
    observationHours,
    hasRateWindow,
    economicNetPerHour,
    cashNetPerHour,
    deliveriesPerMinute,
    successRate,
    sparkline: samples.map((sample) => sample.economicNet),
    sourceLabel,
  };
}

function activeComparableTask(state: SimulationState) {
  return (
    state.jobs.activeTask ??
    state.jobs.parallelTask ??
    state.jobs.waitingTasks.find((task) => task.workloadId === state.workloadId)
  );
}

/**
 * Uses a currently locked task quote when the projected pipeline is processing
 * one; otherwise uses the current queue quote. This keeps Compare honest about
 * the same workload and quote without extrapolating future demand.
 */
export function comparableUpgradeQuote(state: SimulationState): WorkloadQuote {
  const task = activeComparableTask(state);
  const workloadId =
    task?.workloadId ?? state.jobs.activeTask?.workloadId ?? state.workloadId;
  const current = getWorkloadQuote(state, workloadId);
  if (task && task.workloadId === workloadId && finite(task.lockedGrossQuote)) {
    return {
      ...current,
      grossQuote: task.lockedGrossQuote,
      reason: `${current.reason} Existing task's locked quote is used for this comparison.`,
    };
  }
  return current;
}

function netPerHour(
  metrics: PipelineMetrics,
  expectedNetPerJob: number,
): number {
  if (!finite(metrics.throughputPerMinute) || metrics.throughputPerMinute < 0)
    return Number.NaN;
  return expectedNetPerJob * metrics.throughputPerMinute * 60;
}

/**
 * Projects payback with the same workload quote and the engine's offer math.
 * It deliberately refuses to manufacture a payback for invalid prices,
 * guaranteed-failure projections, or upgrades that remain loss-making.
 */
export function projectUpgradeRoi(
  state: SimulationState,
  projection: PipelineImpactProjection,
  price: number,
): UpgradeRoiProjection {
  const quote = comparableUpgradeQuote(state);
  const baselineOffer = estimateWorkloadOffer(projection.baseline, quote);
  const projectedOffer = estimateWorkloadOffer(projection.projected, quote);
  const baselineNetPerHour = netPerHour(
    projection.baseline,
    baselineOffer.expectedNet,
  );
  const projectedNetPerHour = netPerHour(
    projection.projected,
    projectedOffer.expectedNet,
  );
  const upliftPerHour = projectedNetPerHour - baselineNetPerHour;
  const valid =
    finite(price) &&
    price > 0 &&
    finite(baselineNetPerHour) &&
    finite(projectedNetPerHour);
  let status: UpgradeRoiProjection["status"] = "invalid";
  let reason = "ROI unavailable for this structural or invalid comparison.";
  let paybackHours: number | null = null;
  if (valid && projectedOffer.guaranteedFailure) {
    status = "loss-making";
    reason =
      "Projected workload is guaranteed to fail at this configuration; no payback promise.";
  } else if (valid && projectedNetPerHour <= 0) {
    status = "loss-making";
    reason =
      "Projected workload remains loss-making at this quote; no payback promise.";
  } else if (valid && upliftPerHour <= 0) {
    status = "no-uplift";
    reason =
      "No positive incremental net rate on the same workload and quote; no extrapolation.";
  } else if (valid && upliftPerHour > 0) {
    status = "payback";
    paybackHours = price / upliftPerHour;
    reason =
      "Current quote estimate; demand and saturation can change future returns.";
  }
  return {
    price,
    quoteGross: quote.grossQuote,
    quoteSource:
      activeComparableTask(state)?.workloadId === quote.workloadId
        ? "locked task quote"
        : "current queue quote",
    demandPercent: quote.demandPercent,
    demandTrend: quote.trend,
    baselineExpectedNetPerJob: baselineOffer.expectedNet,
    projectedExpectedNetPerJob: projectedOffer.expectedNet,
    baselineNetPerHour,
    projectedNetPerHour,
    upliftPerHour,
    paybackHours,
    baselineGuaranteedFailure: baselineOffer.guaranteedFailure,
    projectedGuaranteedFailure: projectedOffer.guaranteedFailure,
    status,
    reason,
  };
}
