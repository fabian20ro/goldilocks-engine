import { JOB_SETTLEMENT_FAILURE_CAUSE_TEXT } from "../simulation/types";
import type {
  JobSettlement,
  LedgerEvent,
  PipelineMetrics,
  SimulationState,
} from "../simulation/types";
import { selectProgressionDisclosure } from "./progressionDisclosure";

export type ProgressTransition = SettlementTransition | UpgradeTransition;

/**
 * UI-only delivery chain. It is intentionally kept outside the simulation
 * state, so it cannot change cash, reputation, or any other reward.
 */
export function nextRewardChain(
  previous: number,
  transition: ProgressTransition | null,
): number {
  if (!transition || transition.kind !== "settlement") return previous;
  if (transition.failedCount > 0 || transition.completedCount <= 0) return 0;
  return previous + transition.completedCount;
}

export interface SettlementTransition {
  kind: "settlement";
  key: string;
  settlement: JobSettlement;
  settlementCount: number;
  completedCount: number;
  failedCount: number;
  netChange: number;
  grossPayout: number;
  operatingCost: number;
  operatingCostPaid: number;
  failureCause?: string;
  completedJobsAfter: number;
  milestones: readonly string[];
  unlockedFeatures: readonly string[];
}

export type UpgradeTransitionPhase =
  | "purchase"
  | "equip"
  | "placement"
  | "activation"
  | "removal"
  | "change";

export interface MetricDelta {
  throughputPerMinute: number;
  latencySeconds: number;
  memoryUsed: number;
  memoryAvailable: number;
  reliability: number;
  operatingCost: number;
  thermalPressure: number;
  predictedQuality: number;
}

export interface UpgradeTransition {
  kind: "upgrade";
  key: string;
  phase: UpgradeTransitionPhase;
  itemId: string | null;
  notice: string;
  beforeMetrics: PipelineMetrics;
  afterMetrics: PipelineMetrics;
  metrics: MetricDelta;
}

function settlementKey(settlement: JobSettlement | null): string | null {
  if (!settlement) return null;
  return settlement.ledgerEventId ?? `${settlement.taskId}:${settlement.tick}`;
}

function newLedgerEvents(
  before: SimulationState,
  after: SimulationState,
): readonly LedgerEvent[] {
  const known = new Set(before.ledger.map((event) => event.id));
  return after.ledger.filter((event) => !known.has(event.id));
}

function settlementEvents(
  events: readonly LedgerEvent[],
): readonly LedgerEvent[] {
  return events.filter(
    (event) =>
      event.settlementTaskId !== undefined &&
      event.settlementNetChange !== undefined &&
      event.settlementGrossPayout !== undefined &&
      event.settlementOperatingCost !== undefined,
  );
}

const PRESENTATION_MILESTONES = [
  [1, "First delivery"],
  [5, "Five deliveries"],
  [12, "Twelve deliveries"],
] as const;

/** Returns the presentation-only recognition earned at this settlement. */
export function newlyEarnedMilestones(
  beforeCompleted: number,
  afterCompleted: number,
): readonly string[] {
  return PRESENTATION_MILESTONES.filter(
    ([threshold]) => beforeCompleted < threshold && afterCompleted >= threshold,
  ).map(([, label]) => label);
}

function newlyUnlockedFeatures(
  before: SimulationState,
  after: SimulationState,
): readonly string[] {
  const beforeFeatures = new Map(
    selectProgressionDisclosure(before).features.map((feature) => [
      feature.id,
      feature,
    ]),
  );
  return selectProgressionDisclosure(after)
    .features.filter((feature) => {
      const previous = beforeFeatures.get(feature.id);
      return (
        previous?.status === "locked" &&
        (feature.status === "available" || feature.status === "complete")
      );
    })
    .map((feature) => feature.label);
}

/**
 * Detects a newly committed settlement at the Worker response boundary. The
 * durable lastSettlement may remain visible after reload, so this function is
 * intentionally boundary-based and never treats the restored record as fresh.
 */
export function selectSettlementTransition(
  before: SimulationState,
  after: SimulationState,
): SettlementTransition | null {
  const settlement = after.lastSettlement;
  if (
    !settlement ||
    settlementKey(settlement) === settlementKey(before.lastSettlement)
  )
    return null;

  const events = settlementEvents(newLedgerEvents(before, after));
  const failureCause = events.find(
    (event) => event.kind === "failure" && event.settlementFailureCause,
  )?.settlementFailureCause;
  const completedCount = events.filter(
    (event) => event.kind === "success",
  ).length;
  const failedCount = events.filter((event) => event.kind === "failure").length;
  const settlementCount = Math.max(1, events.length);
  return {
    kind: "settlement",
    key: settlementKey(settlement) ?? `${settlement.taskId}:${settlement.tick}`,
    settlement,
    settlementCount,
    completedCount: completedCount || (settlement.completed === 1 ? 1 : 0),
    failedCount: failedCount || (settlement.failed === 1 ? 1 : 0),
    netChange:
      events.length > 0
        ? events.reduce(
            (total, event) => total + (event.settlementNetChange ?? 0),
            0,
          )
        : settlement.netChange,
    grossPayout:
      events.length > 0
        ? events.reduce(
            (total, event) => total + (event.settlementGrossPayout ?? 0),
            0,
          )
        : settlement.grossPayout,
    operatingCost:
      events.length > 0
        ? events.reduce(
            (total, event) => total + (event.settlementOperatingCost ?? 0),
            0,
          )
        : settlement.operatingCost,
    operatingCostPaid:
      events.length > 0
        ? events.reduce(
            (total, event) =>
              total +
              (event.settlementOperatingCostPaid ??
                event.settlementOperatingCost ??
                0),
            0,
          )
        : settlement.operatingCost,
    failureCause: failureCause
      ? JOB_SETTLEMENT_FAILURE_CAUSE_TEXT[failureCause]
      : undefined,
    completedJobsAfter: after.jobs.completed,
    milestones: newlyEarnedMilestones(
      before.jobs.completed,
      after.jobs.completed,
    ),
    unlockedFeatures: newlyUnlockedFeatures(before, after),
  };
}

function metricDelta(
  before: PipelineMetrics,
  after: PipelineMetrics,
): MetricDelta {
  return {
    throughputPerMinute: after.throughputPerMinute - before.throughputPerMinute,
    latencySeconds: after.latencySeconds - before.latencySeconds,
    memoryUsed: after.memoryUsed - before.memoryUsed,
    memoryAvailable: after.memoryAvailable - before.memoryAvailable,
    reliability: after.reliability - before.reliability,
    operatingCost: after.operatingCost - before.operatingCost,
    thermalPressure: after.thermalPressure - before.thermalPressure,
    predictedQuality: after.predictedQuality - before.predictedQuality,
  };
}

function hasMetricChange(delta: MetricDelta): boolean {
  return Object.values(delta).some((value) => Math.abs(value) > 0.0001);
}

function changedId(
  before: readonly string[],
  after: readonly string[],
): string | null {
  return after.find((id) => !before.includes(id)) ?? null;
}

/**
 * Finds a player-confirmed equipment transition. Purchase, equip, placement,
 * and activation remain separate so the UI never implies a purchase changed
 * live throughput before the player installs or equips it.
 */
export function selectUpgradeTransition(
  before: SimulationState,
  after: SimulationState,
): UpgradeTransition | null {
  const notice = after.lastUpgradeNotice;
  const events = newLedgerEvents(before, after);
  const upgradeEvents = events.filter(
    (candidate) =>
      candidate.capitalPurchaseId !== undefined ||
      candidate.modulePlacementId !== undefined ||
      candidate.expansionActivationId !== undefined ||
      candidate.moduleRemovalId !== undefined,
  );
  if (!notice || notice.kind === "warning") return null;
  if (
    notice.message === before.lastUpgradeNotice?.message &&
    upgradeEvents.length === 0
  )
    return null;
  const event = [...upgradeEvents].reverse()[0];
  const delta = metricDelta(before.metrics, after.metrics);
  let phase: UpgradeTransitionPhase = "change";
  let itemId: string | null = null;
  if (event?.capitalPurchaseId !== undefined) {
    phase = "purchase";
    itemId = event.capitalPurchaseId;
  } else if (event?.modulePlacementId !== undefined) {
    phase = "placement";
    itemId = event.modulePlacementId;
  } else if (event?.expansionActivationId !== undefined) {
    phase = "activation";
    itemId = event.expansionActivationId;
  } else if (event?.moduleRemovalId !== undefined) {
    phase = "removal";
    itemId = event.moduleRemovalId;
  } else if (before.hardwareId !== after.hardwareId) {
    phase = "equip";
    itemId = after.hardwareId;
  }

  const changedTopology =
    JSON.stringify(before.slots) !== JSON.stringify(after.slots) ||
    before.activeExpansionId !== after.activeExpansionId ||
    before.hardwareId !== after.hardwareId;
  const changedOwnership =
    changedId(before.ownedModuleIds, after.ownedModuleIds) !== null ||
    changedId(before.ownedHardwareIds, after.ownedHardwareIds) !== null ||
    changedId(before.ownedExpansionIds, after.ownedExpansionIds) !== null;
  if (
    !event &&
    !changedTopology &&
    !changedOwnership &&
    !hasMetricChange(delta)
  )
    return null;

  return {
    kind: "upgrade",
    key: event?.id ?? `${after.tick}:${notice.kind}:${notice.message}`,
    phase,
    itemId,
    notice: notice.message,
    beforeMetrics: before.metrics,
    afterMetrics: after.metrics,
    metrics: delta,
  };
}

export function selectProgressTransitions(
  before: SimulationState,
  after: SimulationState,
): readonly ProgressTransition[] {
  const settlement = selectSettlementTransition(before, after);
  const upgrade = selectUpgradeTransition(before, after);
  return [settlement, upgrade].filter(
    (transition): transition is ProgressTransition => transition !== null,
  );
}
