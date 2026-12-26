import type {
  LedgerEvent,
  PerformanceHistory,
  PerformanceHistoryEntry,
  PerformanceRecordMetric,
  PersonalPerformanceRecord,
  PerformanceRecordSet,
} from "./types";

export const MAX_PERFORMANCE_HISTORY_ENTRIES = 12;
const MAX_PERFORMANCE_COUNTER = 1_000_000_000;
const MILLIS_PER_HOUR = 3_600_000;
const MILLIS_PER_MINUTE = 60_000;

const emptyRecords = (): PerformanceRecordSet => ({
  net: null,
  netPerHour: null,
  deliveriesPerMinute: null,
  successRate: null,
});

export function createInitialPerformanceHistory(runId = 0): PerformanceHistory {
  return {
    runId: Number.isSafeInteger(runId) && runId >= 0 ? runId : 0,
    totalSettlements: 0,
    runSettlements: 0,
    runSuccesses: 0,
    recent: [],
    best: emptyRecords(),
    lastRecord: null,
    lastSettlementEventId: null,
    lastSettlementTick: null,
  };
}

export function resetPerformanceHistoryForRun(
  history: PerformanceHistory,
  runId: number,
): PerformanceHistory {
  const nextRunId =
    Number.isSafeInteger(runId) && runId >= 0
      ? Math.min(MAX_PERFORMANCE_COUNTER, runId)
      : history.runId;
  return {
    ...history,
    runId: nextRunId,
    runSettlements: 0,
    runSuccesses: 0,
    lastRecord: null,
    lastSettlementEventId: null,
    lastSettlementTick: null,
  };
}

function finite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function validText(value: unknown, max = 128): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= max;
}

function validCounter(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 0 &&
    value <= MAX_PERFORMANCE_COUNTER
  );
}

function validMetric(value: unknown): value is PerformanceRecordMetric {
  return (
    value === "net" ||
    value === "net-per-hour" ||
    value === "deliveries-per-minute" ||
    value === "success-rate"
  );
}

function validRecord(
  value: unknown,
): value is PersonalPerformanceRecord | null {
  if (value === null) return true;
  if (typeof value !== "object") return false;
  const record = value as PersonalPerformanceRecord;
  return (
    validMetric(record.metric) &&
    finite(record.value) &&
    record.value >= 0 &&
    validCounter(record.tick) &&
    validText(record.workloadId) &&
    validText(record.settlementEventId) &&
    validCounter(record.runId) &&
    validCounter(record.sampleSize) &&
    record.sampleSize > 0
  );
}

function validRecordSet(value: unknown): value is PerformanceRecordSet {
  if (typeof value !== "object" || value === null) return false;
  const records = value as PerformanceRecordSet;
  return (
    validRecord(records.net) &&
    validRecord(records.netPerHour) &&
    validRecord(records.deliveriesPerMinute) &&
    validRecord(records.successRate)
  );
}

function validEntry(value: unknown): value is PerformanceHistoryEntry {
  if (typeof value !== "object" || value === null) return false;
  const entry = value as PerformanceHistoryEntry;
  return (
    validText(entry.settlementEventId) &&
    validCounter(entry.tick) &&
    validText(entry.workloadId) &&
    finite(entry.economicNet) &&
    entry.economicNet >= -MAX_PERFORMANCE_COUNTER &&
    typeof entry.success === "boolean" &&
    validCounter(entry.runId)
  );
}

export function isPerformanceHistoryValid(
  value: unknown,
): value is PerformanceHistory {
  if (typeof value !== "object" || value === null) return false;
  const history = value as PerformanceHistory;
  return (
    validCounter(history.runId) &&
    validCounter(history.totalSettlements) &&
    validCounter(history.runSettlements) &&
    validCounter(history.runSuccesses) &&
    history.runSuccesses <= history.runSettlements &&
    Array.isArray(history.recent) &&
    history.recent.length <= MAX_PERFORMANCE_HISTORY_ENTRIES &&
    history.recent.every(validEntry) &&
    validRecordSet(history.best) &&
    validRecord(history.lastRecord) &&
    (history.lastSettlementEventId === null ||
      validText(history.lastSettlementEventId)) &&
    (history.lastSettlementTick === null ||
      validCounter(history.lastSettlementTick))
  );
}

function rounded(value: number): number {
  return Number(value.toFixed(3));
}

function record(
  metric: PerformanceRecordMetric,
  value: number,
  event: LedgerEvent,
  runId: number,
  sampleSize: number,
): PersonalPerformanceRecord {
  return {
    metric,
    value: rounded(value),
    tick: event.tick,
    workloadId: event.settlementWorkloadId!,
    settlementEventId: event.id,
    runId,
    sampleSize,
  };
}

function better(
  current: PersonalPerformanceRecord | null,
  candidate: PersonalPerformanceRecord,
): boolean {
  return current === null || candidate.value > current.value + 0.000_001;
}

function pickRecognition(
  candidates: readonly PersonalPerformanceRecord[],
): PersonalPerformanceRecord | null {
  const priority: readonly PerformanceRecordMetric[] = [
    "net-per-hour",
    "net",
    "deliveries-per-minute",
    "success-rate",
  ];
  return (
    priority
      .map((metric) =>
        candidates.find((candidate) => candidate.metric === metric),
      )
      .find(
        (candidate): candidate is PersonalPerformanceRecord =>
          candidate !== undefined,
      ) ?? null
  );
}

/**
 * Adds one engine-owned settlement. Event identity makes this idempotent when
 * a save is restored or a Worker snapshot is observed twice.
 */
export function recordSettlementPerformance(
  history: PerformanceHistory,
  event: LedgerEvent,
): PerformanceHistory {
  if (
    !validText(event.id) ||
    !validCounter(event.tick) ||
    (event.kind !== "success" && event.kind !== "failure") ||
    !event.settlementTaskId ||
    !validText(event.settlementWorkloadId) ||
    !finite(event.settlementGrossPayout) ||
    !finite(event.settlementOperatingCost) ||
    !finite(event.settlementNetChange)
  )
    return history;
  if (history.lastSettlementEventId === event.id) return history;

  const economicNet =
    event.settlementGrossPayout - event.settlementOperatingCost;
  const success = event.kind === "success";
  const runSettlements = history.runSettlements + 1;
  const runSuccesses = history.runSuccesses + (success ? 1 : 0);
  const intervalTicks =
    history.lastSettlementTick !== null &&
    event.tick > history.lastSettlementTick
      ? event.tick - history.lastSettlementTick
      : null;
  const elapsedHours =
    intervalTicks === null ? null : intervalTicks / MILLIS_PER_HOUR;
  const elapsedMinutes =
    intervalTicks === null ? null : intervalTicks / MILLIS_PER_MINUTE;
  const entry: PerformanceHistoryEntry = {
    settlementEventId: event.id,
    tick: event.tick,
    workloadId: event.settlementWorkloadId,
    economicNet: rounded(economicNet),
    success,
    runId: history.runId,
  };
  const candidates: PersonalPerformanceRecord[] = [];
  if (economicNet > 0) {
    const netRecord = record("net", economicNet, event, history.runId, 1);
    if (better(history.best.net, netRecord)) candidates.push(netRecord);
  }
  if (elapsedHours !== null && elapsedHours > 0 && economicNet > 0) {
    const rateRecord = record(
      "net-per-hour",
      economicNet / elapsedHours,
      event,
      history.runId,
      2,
    );
    if (better(history.best.netPerHour, rateRecord))
      candidates.push(rateRecord);
  }
  if (elapsedMinutes !== null && elapsedMinutes > 0 && success) {
    const deliveryRecord = record(
      "deliveries-per-minute",
      1 / elapsedMinutes,
      event,
      history.runId,
      2,
    );
    if (better(history.best.deliveriesPerMinute, deliveryRecord))
      candidates.push(deliveryRecord);
  }
  if (runSettlements >= 3) {
    const successRecord = record(
      "success-rate",
      (runSuccesses / runSettlements) * 100,
      event,
      history.runId,
      runSettlements,
    );
    if (better(history.best.successRate, successRecord))
      candidates.push(successRecord);
  }
  const best = { ...history.best };
  for (const candidate of candidates) {
    if (candidate.metric === "net") best.net = candidate;
    if (candidate.metric === "net-per-hour") best.netPerHour = candidate;
    if (candidate.metric === "deliveries-per-minute")
      best.deliveriesPerMinute = candidate;
    if (candidate.metric === "success-rate") best.successRate = candidate;
  }
  return {
    ...history,
    totalSettlements: Math.min(
      MAX_PERFORMANCE_COUNTER,
      history.totalSettlements + 1,
    ),
    runSettlements: Math.min(MAX_PERFORMANCE_COUNTER, runSettlements),
    runSuccesses: Math.min(MAX_PERFORMANCE_COUNTER, runSuccesses),
    recent: [...history.recent, entry].slice(-MAX_PERFORMANCE_HISTORY_ENTRIES),
    best,
    lastRecord: pickRecognition(candidates),
    lastSettlementEventId: event.id,
    lastSettlementTick: event.tick,
  };
}
