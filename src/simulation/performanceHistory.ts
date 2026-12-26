import type {
  LedgerEvent,
  PerformanceHistory,
  PerformanceHistoryEntry,
  PerformanceRecordMetric,
  PersonalPerformanceRecord,
  PerformanceRecordSet,
  BuildSnapshot,
  PipelineSlotState,
  SimulationState,
} from "./types";

export const MAX_PERFORMANCE_HISTORY_ENTRIES = 12;
export const PERFORMANCE_RATE_WINDOW = 3;
const MAX_PERFORMANCE_COUNTER = 1_000_000_000;
const MILLIS_PER_HOUR = 3_600_000;
const MILLIS_PER_MINUTE = 60_000;

export interface PerformanceWindowMetrics {
  net: number | null;
  netPerHour: number | null;
  deliveriesPerMinute: number | null;
  successRate: number | null;
  sampleSize: number;
}

/** Captures only the configuration inputs used by the pipeline metric model. */
export function buildSnapshotFromState(
  state: Pick<
    SimulationState,
    | "hardwareId"
    | "workloadId"
    | "slots"
    | "branchEnabled"
    | "computeAllocation"
    | "memoryReserve"
    | "activeExpansionId"
    | "career"
  >,
): BuildSnapshot {
  return {
    hardwareId: state.hardwareId,
    workloadId: state.workloadId,
    slots: state.slots.map((slot) => ({ ...slot })),
    branchEnabled: state.branchEnabled,
    computeAllocation: state.computeAllocation,
    memoryReserve: state.memoryReserve,
    activeExpansionId: state.activeExpansionId,
    modelTierId: state.career.activeModelTierId,
    quantization: state.career.quantization,
    careerSpecialization: state.career.specialization ?? null,
  };
}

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
    record.sampleSize > 0 &&
    (record.build === undefined ||
      (isBuildSnapshotShapeValid(record.build) &&
        record.build.workloadId === record.workloadId))
  );
}

export function isBuildSnapshotShapeValid(
  value: unknown,
): value is BuildSnapshot {
  if (typeof value !== "object" || value === null) return false;
  const build = value as BuildSnapshot;
  return (
    validText(build.hardwareId, 64) &&
    validText(build.workloadId, 64) &&
    Array.isArray(build.slots) &&
    build.slots.length >= 5 &&
    build.slots.length <= 8 &&
    build.slots.every((slot: PipelineSlotState) =>
      Boolean(
        slot &&
          validText(slot.slotId, 64) &&
          (slot.moduleId === null || validText(slot.moduleId, 64)),
      ),
    ) &&
    typeof build.branchEnabled === "boolean" &&
    finite(build.computeAllocation) &&
    build.computeAllocation >= 25 &&
    build.computeAllocation <= 100 &&
    finite(build.memoryReserve) &&
    build.memoryReserve >= 0 &&
    build.memoryReserve <= 30 &&
    (build.activeExpansionId === null ||
      validText(build.activeExpansionId, 64)) &&
    validText(build.modelTierId, 64) &&
    (build.quantization === "q4" || build.quantization === "q8") &&
    (build.careerSpecialization === null ||
      validText(build.careerSpecialization, 64))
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
    validCounter(entry.runId) &&
    (entry.build === undefined ||
      (isBuildSnapshotShapeValid(entry.build) &&
        entry.build.workloadId === entry.workloadId))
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

function windowEntries(
  history: PerformanceHistory,
): readonly PerformanceHistoryEntry[] {
  return history.recent
    .filter((entry) => entry.runId === history.runId)
    .slice(-PERFORMANCE_RATE_WINDOW);
}

function metricsForEntries(
  entries: readonly PerformanceHistoryEntry[],
): PerformanceWindowMetrics {
  const latest = entries.at(-1);
  if (!latest) {
    return {
      net: null,
      netPerHour: null,
      deliveriesPerMinute: null,
      successRate: null,
      sampleSize: 0,
    };
  }
  const successes = entries.filter((entry) => entry.success).length;
  const first = entries[0];
  const elapsedTicks =
    first && latest.tick > first.tick ? latest.tick - first.tick : null;
  const elapsedHours =
    elapsedTicks === null ? null : elapsedTicks / MILLIS_PER_HOUR;
  const elapsedMinutes =
    elapsedTicks === null ? null : elapsedTicks / MILLIS_PER_MINUTE;
  const rateReady =
    entries.length >= PERFORMANCE_RATE_WINDOW &&
    elapsedHours !== null &&
    elapsedHours > 0;
  const net = entries.reduce((total, entry) => total + entry.economicNet, 0);
  return {
    net: latest.economicNet,
    netPerHour: rateReady ? net / elapsedHours! : null,
    deliveriesPerMinute:
      rateReady && elapsedMinutes! > 0 ? successes / elapsedMinutes! : null,
    successRate: (successes / entries.length) * 100,
    sampleSize: entries.length,
  };
}

export function currentPerformanceWindow(
  history: PerformanceHistory,
): PerformanceWindowMetrics {
  return metricsForEntries(windowEntries(history));
}

function record(
  metric: PerformanceRecordMetric,
  value: number,
  event: LedgerEvent,
  runId: number,
  sampleSize: number,
  build?: BuildSnapshot,
): PersonalPerformanceRecord {
  return {
    metric,
    value: rounded(value),
    tick: event.tick,
    workloadId: event.settlementWorkloadId!,
    settlementEventId: event.id,
    runId,
    sampleSize,
    ...(build ? { build } : {}),
  };
}

function buildSnapshotForSettlement(
  event: LedgerEvent,
  build: BuildSnapshot | undefined,
): BuildSnapshot | undefined {
  if (
    !build ||
    !isBuildSnapshotShapeValid(build) ||
    build.workloadId !== event.settlementWorkloadId
  )
    return undefined;
  return {
    ...build,
    slots: build.slots.map((slot) => ({ ...slot })),
  };
}

function sameBuild(left: BuildSnapshot, right: BuildSnapshot): boolean {
  return (
    left.hardwareId === right.hardwareId &&
    left.workloadId === right.workloadId &&
    left.branchEnabled === right.branchEnabled &&
    left.computeAllocation === right.computeAllocation &&
    left.memoryReserve === right.memoryReserve &&
    left.activeExpansionId === right.activeExpansionId &&
    left.modelTierId === right.modelTierId &&
    left.quantization === right.quantization &&
    left.careerSpecialization === right.careerSpecialization &&
    left.slots.length === right.slots.length &&
    left.slots.every(
      (slot, index) =>
        slot.slotId === right.slots[index]?.slotId &&
        slot.moduleId === right.slots[index]?.moduleId,
    )
  );
}

function uniformWindowBuild(
  entries: readonly PerformanceHistoryEntry[],
): BuildSnapshot | undefined {
  if (entries.length < PERFORMANCE_RATE_WINDOW) return undefined;
  const first = entries[0];
  const build = first?.build;
  if (!first || !build) return undefined;
  if (
    entries.some(
      (entry) =>
        entry.workloadId !== first.workloadId ||
        !entry.build ||
        entry.build.workloadId !== entry.workloadId ||
        !sameBuild(entry.build, build),
    )
  )
    return undefined;
  return build;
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
  build?: BuildSnapshot,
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
  // Worker snapshots may replay an older retained event after a newer one.
  // The bounded recent rail is the durable identity set for those events;
  // checking only the latest ID would append the older event a second time.
  if (
    history.lastSettlementEventId === event.id ||
    history.recent.some((entry) => entry.settlementEventId === event.id)
  )
    return history;

  const economicNet =
    event.settlementGrossPayout - event.settlementOperatingCost;
  const success = event.kind === "success";
  const runSettlements = history.runSettlements + 1;
  const runSuccesses = history.runSuccesses + (success ? 1 : 0);
  const settlementBuild = buildSnapshotForSettlement(event, build);
  const entry: PerformanceHistoryEntry = {
    settlementEventId: event.id,
    tick: event.tick,
    workloadId: event.settlementWorkloadId,
    economicNet: rounded(economicNet),
    success,
    runId: history.runId,
    ...(settlementBuild ? { build: settlementBuild } : {}),
  };
  const rollingEntries = [...windowEntries(history), entry].slice(
    -PERFORMANCE_RATE_WINDOW,
  );
  const rolling = metricsForEntries(rollingEntries);
  const rollingBuild = uniformWindowBuild(rollingEntries);
  const candidates: PersonalPerformanceRecord[] = [];
  if (economicNet > 0) {
    const netRecord = record(
      "net",
      economicNet,
      event,
      history.runId,
      1,
      settlementBuild,
    );
    if (better(history.best.net, netRecord)) candidates.push(netRecord);
  }
  if (
    rolling.netPerHour !== null &&
    rolling.netPerHour > 0 &&
    rolling.sampleSize >= PERFORMANCE_RATE_WINDOW
  ) {
    const rateRecord = record(
      "net-per-hour",
      rolling.netPerHour,
      event,
      history.runId,
      rolling.sampleSize,
      rollingBuild,
    );
    if (better(history.best.netPerHour, rateRecord))
      candidates.push(rateRecord);
  }
  if (
    rolling.deliveriesPerMinute !== null &&
    rolling.deliveriesPerMinute > 0 &&
    rolling.sampleSize >= PERFORMANCE_RATE_WINDOW
  ) {
    const deliveryRecord = record(
      "deliveries-per-minute",
      rolling.deliveriesPerMinute,
      event,
      history.runId,
      rolling.sampleSize,
      rollingBuild,
    );
    if (better(history.best.deliveriesPerMinute, deliveryRecord))
      candidates.push(deliveryRecord);
  }
  if (
    rolling.successRate !== null &&
    rolling.sampleSize >= PERFORMANCE_RATE_WINDOW
  ) {
    const successRecord = record(
      "success-rate",
      rolling.successRate,
      event,
      history.runId,
      rolling.sampleSize,
      rollingBuild,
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
