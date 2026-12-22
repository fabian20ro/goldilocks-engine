import { findWorkload } from "./catalog";
import type { SimulationState } from "./types";

export const BREAKTHROUGH_IDS = [
  "parallel-processing",
  "adaptive-cooling",
  "self-optimization",
  "predictive-routing",
  "experimental-overclocking",
] as const;

export type BreakthroughId = (typeof BREAKTHROUGH_IDS)[number];

/** Monotone run evidence used to distinguish a newly introduced rail from
 * progress that was actually earned after the rail existed. */
export interface BreakthroughEvidenceSnapshot {
  jobsCompleted: number;
  electricityKwh: number;
  autoJobsCompleted: number;
  workloadCompletions: Readonly<Record<string, number>>;
}

/** Proof captured when a discovery is revealed. Reputation and ownership are
 * intentionally recorded here because those gates can later move backwards. */
export interface BreakthroughDiscoveryProof {
  jobsProgress: number;
  heatExposure: number;
  repeatedWorkload: number;
  autoJobsProgress: number;
  reputation: number;
  hasExpansion: boolean;
  autoJobsUnlocked: boolean;
}

export interface BreakthroughState {
  discoveredIds: readonly BreakthroughId[];
  activeIds: readonly BreakthroughId[];
  optimizationByWorkload: Readonly<Record<string, number>>;
  overclockStress: number;
  lastEvent: string;
  lastEventTick: number | null;
  /** Optional for schema-7 saves written before the progress baseline existed. */
  evidenceBaseline?: BreakthroughEvidenceSnapshot;
  /** Optional proof for discoveries earned before a transient gate changed. */
  discoveryProof?: Readonly<
    Partial<Record<BreakthroughId, BreakthroughDiscoveryProof>>
  >;
}

export interface BreakthroughProgress {
  id: BreakthroughId;
  name: string;
  shortName: string;
  summary: string;
  effect: string;
  unlocked: boolean;
  discovered: boolean;
  active: boolean;
  progress: number;
  target: number;
  requirement: string;
}

export const BREAKTHROUGH_META: Readonly<
  Record<
    BreakthroughId,
    Omit<
      BreakthroughProgress,
      | "id"
      | "unlocked"
      | "discovered"
      | "active"
      | "progress"
      | "target"
      | "requirement"
    >
  >
> = {
  "parallel-processing": {
    name: "Parallel Processing",
    shortName: "Parallel",
    summary: "Run two accepted jobs through the same rig at once.",
    effect:
      "Both lanes remain inside the same rig boundary; each lane runs at 78% speed, increasing total throughput without creating a second rig.",
  },
  "adaptive-cooling": {
    name: "Adaptive Cooling",
    shortName: "Cooling",
    summary: "Trade a small hardware draw for steadier thermal headroom.",
    effect:
      "Thermal load −12%, throughput +3%, thermal throttling is less severe, operating cost −4%.",
  },
  "self-optimization": {
    name: "Self-Optimization",
    shortName: "Optimize",
    summary: "Repeated work on one workload teaches the pipeline its shape.",
    effect:
      "Every successful repeat adds a bounded throughput bonus and lowers cost for that workload.",
  },
  "predictive-routing": {
    name: "Predictive Routing",
    shortName: "Forecast",
    summary: "Use demand trend to price the next accepted workload earlier.",
    effect:
      "Quote forecasts carry 35% of the current demand trend into the next offer.",
  },
  "experimental-overclocking": {
    name: "Experimental Overclocking",
    shortName: "Overclock",
    summary: "Push the rig harder when speed matters more than calm operation.",
    effect:
      "Throughput +18%, thermal load +22%, operating cost +12%, reliability −6 percentage points.",
  },
};

export function createInitialBreakthroughState(): BreakthroughState {
  return {
    discoveredIds: [],
    activeIds: [],
    optimizationByWorkload: {},
    overclockStress: 0,
    lastEvent: "Complete jobs to reveal the first breakthrough.",
    lastEventTick: null,
    evidenceBaseline: {
      jobsCompleted: 0,
      electricityKwh: 0,
      autoJobsCompleted: 0,
      workloadCompletions: {},
    },
  };
}

export function captureBreakthroughEvidence(
  state: SimulationState,
): BreakthroughEvidenceSnapshot {
  return {
    jobsCompleted: Math.max(0, state.jobs.completed),
    electricityKwh: Math.max(0, state.resources.electricityKwh),
    autoJobsCompleted: Math.max(0, state.autoJobs?.completed ?? 0),
    workloadCompletions: Object.fromEntries(
      state.workloadDemand.map((item) => [
        item.workloadId,
        Math.max(0, item.successfulCompletions),
      ]),
    ),
  };
}

export function createBreakthroughStateAtEvidence(
  state: SimulationState,
): BreakthroughState {
  return {
    ...createInitialBreakthroughState(),
    evidenceBaseline: captureBreakthroughEvidence(state),
  };
}

interface BreakthroughProgressSignals {
  jobsCompleted: number;
  heatExposure: number;
  autoJobsCompleted: number;
  repeatedWorkload: number;
}

function progressSignals(state: SimulationState): BreakthroughProgressSignals {
  const baseline = state.breakthroughs?.evidenceBaseline;
  return {
    jobsCompleted: Math.max(
      0,
      state.jobs.completed - (baseline?.jobsCompleted ?? 0),
    ),
    heatExposure: Math.max(
      0,
      state.resources.electricityKwh - (baseline?.electricityKwh ?? 0),
    ),
    autoJobsCompleted: Math.max(
      0,
      (state.autoJobs?.completed ?? 0) - (baseline?.autoJobsCompleted ?? 0),
    ),
    repeatedWorkload: Math.max(
      0,
      ...state.workloadDemand.map(
        (item) =>
          item.successfulCompletions -
          (baseline?.workloadCompletions[item.workloadId] ?? 0),
      ),
    ),
  };
}

function progressFor(
  state: SimulationState,
  id: BreakthroughId,
): { progress: number; target: number; requirement: string } {
  const {
    jobsCompleted: completed,
    heatExposure,
    autoJobsCompleted,
    repeatedWorkload,
  } = progressSignals(state);
  switch (id) {
    case "parallel-processing": {
      const target = 8;
      const progress = Math.min(target, completed);
      return {
        progress,
        target,
        requirement:
          state.ownedExpansionIds.length > 0
            ? `${progress}/${target} successful jobs`
            : `${progress}/${target} successful jobs · own a workstation expansion`,
      };
    }
    case "adaptive-cooling": {
      const target = 5;
      const progress = Math.min(target, completed);
      const visibleHeatExposure = Math.min(0.05, heatExposure);
      return {
        progress,
        target,
        requirement: `${progress}/${target} successful jobs · ${visibleHeatExposure.toFixed(2)}/0.05 kWh heat exposure`,
      };
    }
    case "self-optimization": {
      const target = 10;
      const progress = Math.min(target, completed);
      return {
        progress,
        target,
        requirement: `${progress}/${target} successful jobs · repeat one workload ${Math.min(3, repeatedWorkload)}/3×`,
      };
    }
    case "predictive-routing": {
      const target = 3;
      const progress = Math.min(target, autoJobsCompleted);
      return {
        progress,
        target,
        requirement: `${progress}/${target} automatic jobs completed`,
      };
    }
    case "experimental-overclocking": {
      const target = 12;
      const progress = Math.min(target, completed);
      return {
        progress,
        target,
        requirement: `${progress}/${target} successful jobs · ${Math.min(0.3, state.resources.reputation).toFixed(2)}/0.30 reputation`,
      };
    }
  }
}

export function breakthroughIsUnlocked(
  state: SimulationState,
  id: BreakthroughId,
): boolean {
  const { progress, target } = progressFor(state, id);
  const signals = progressSignals(state);
  if (id === "parallel-processing")
    return progress >= target && state.ownedExpansionIds.length > 0;
  if (id === "adaptive-cooling")
    return progress >= target && signals.heatExposure >= 0.05;
  if (id === "self-optimization")
    return progress >= target && signals.repeatedWorkload >= 3;
  if (id === "predictive-routing")
    return progress >= target && Boolean(state.autoJobs?.unlocked);
  if (id === "experimental-overclocking")
    return progress >= target && state.resources.reputation >= 0.3;
  return progress >= target;
}

export function breakthroughProgress(
  state: SimulationState,
): readonly BreakthroughProgress[] {
  const breakthroughs = state.breakthroughs ?? createInitialBreakthroughState();
  return BREAKTHROUGH_IDS.map((id) => {
    const meta = BREAKTHROUGH_META[id];
    const { progress, target, requirement } = progressFor(state, id);
    const discovered = breakthroughs.discoveredIds.includes(id);
    return {
      id,
      ...meta,
      unlocked: breakthroughIsUnlocked(state, id) || discovered,
      discovered,
      active: breakthroughs.activeIds.includes(id),
      progress,
      target,
      requirement,
    };
  });
}

export function breakthroughActive(
  state: Partial<Pick<SimulationState, "breakthroughs">>,
  id: BreakthroughId,
): boolean {
  return state.breakthroughs?.activeIds.includes(id) ?? false;
}

export function breakthroughOptimizationLevel(
  state: Partial<Pick<SimulationState, "breakthroughs">>,
  workloadId: string,
): number {
  if (!breakthroughActive(state, "self-optimization")) return 0;
  return Math.min(
    5,
    Math.max(0, state.breakthroughs?.optimizationByWorkload[workloadId] ?? 0),
  );
}

function isEvidenceSnapshotValid(
  value: unknown,
): value is BreakthroughEvidenceSnapshot {
  if (typeof value !== "object" || value === null) return false;
  const snapshot = value as BreakthroughEvidenceSnapshot;
  return (
    Number.isSafeInteger(snapshot.jobsCompleted) &&
    snapshot.jobsCompleted >= 0 &&
    Number.isFinite(snapshot.electricityKwh) &&
    snapshot.electricityKwh >= 0 &&
    Number.isSafeInteger(snapshot.autoJobsCompleted) &&
    snapshot.autoJobsCompleted >= 0 &&
    typeof snapshot.workloadCompletions === "object" &&
    snapshot.workloadCompletions !== null &&
    Object.entries(snapshot.workloadCompletions).every(
      ([workloadId, completions]) =>
        findWorkload(workloadId) !== undefined &&
        Number.isSafeInteger(completions) &&
        completions >= 0,
    )
  );
}

function isDiscoveryProofValid(
  value: unknown,
): value is BreakthroughDiscoveryProof {
  if (typeof value !== "object" || value === null) return false;
  const proof = value as BreakthroughDiscoveryProof;
  return (
    Number.isSafeInteger(proof.jobsProgress) &&
    proof.jobsProgress >= 0 &&
    Number.isFinite(proof.heatExposure) &&
    proof.heatExposure >= 0 &&
    Number.isSafeInteger(proof.repeatedWorkload) &&
    proof.repeatedWorkload >= 0 &&
    Number.isSafeInteger(proof.autoJobsProgress) &&
    proof.autoJobsProgress >= 0 &&
    Number.isFinite(proof.reputation) &&
    proof.reputation >= 0 &&
    typeof proof.hasExpansion === "boolean" &&
    typeof proof.autoJobsUnlocked === "boolean"
  );
}

function discoveryProofSatisfiesGate(
  id: BreakthroughId,
  proof: BreakthroughDiscoveryProof,
): boolean {
  if (id === "parallel-processing")
    return proof.jobsProgress >= 8 && proof.hasExpansion;
  if (id === "adaptive-cooling")
    return proof.jobsProgress >= 5 && proof.heatExposure >= 0.05;
  if (id === "self-optimization")
    return proof.jobsProgress >= 10 && proof.repeatedWorkload >= 3;
  if (id === "predictive-routing")
    return proof.autoJobsProgress >= 3 && proof.autoJobsUnlocked;
  return proof.jobsProgress >= 12 && proof.reputation >= 0.3;
}

export function captureBreakthroughDiscoveryProof(
  state: SimulationState,
): BreakthroughDiscoveryProof {
  const signals = progressSignals(state);
  return {
    jobsProgress: signals.jobsCompleted,
    heatExposure: signals.heatExposure,
    repeatedWorkload: signals.repeatedWorkload,
    autoJobsProgress: signals.autoJobsCompleted,
    reputation: state.resources.reputation,
    hasExpansion: state.ownedExpansionIds.length > 0,
    autoJobsUnlocked: Boolean(state.autoJobs?.unlocked),
  };
}

export function breakthroughDiscoveryIsProven(
  state: SimulationState,
  id: BreakthroughId,
): boolean {
  const proof = state.breakthroughs?.discoveryProof?.[id];
  return proof && isDiscoveryProofValid(proof)
    ? discoveryProofSatisfiesGate(id, proof)
    : breakthroughIsUnlocked(state, id);
}

export function isBreakthroughEvidenceCompatible(
  state: SimulationState,
): boolean {
  const rail = state.breakthroughs;
  if (!rail) return true;
  const current = captureBreakthroughEvidence(state);
  const baseline = rail.evidenceBaseline;
  if (baseline) {
    if (
      !isEvidenceSnapshotValid(baseline) ||
      baseline.jobsCompleted > current.jobsCompleted ||
      baseline.electricityKwh > current.electricityKwh ||
      baseline.autoJobsCompleted > current.autoJobsCompleted
    )
      return false;
    for (const [workloadId, completions] of Object.entries(
      baseline.workloadCompletions,
    )) {
      if (completions > (current.workloadCompletions[workloadId] ?? 0))
        return false;
    }
  }
  const signals = progressSignals(state);
  for (const proof of Object.values(rail.discoveryProof ?? {})) {
    if (
      !isDiscoveryProofValid(proof) ||
      proof.jobsProgress > signals.jobsCompleted ||
      proof.heatExposure > signals.heatExposure ||
      proof.autoJobsProgress > signals.autoJobsCompleted ||
      proof.repeatedWorkload > signals.repeatedWorkload
    )
      return false;
  }
  return true;
}

/** Recover only the trusted, catalog-shaped portion of a malformed optional
 * rail. The surrounding simulation remains authoritative; malformed active
 * lanes are deliberately collapsed by the engine after this boundary. */
export function sanitizeBreakthroughState(
  value: unknown,
  state: SimulationState,
): BreakthroughState {
  if (typeof value !== "object" || value === null)
    return createBreakthroughStateAtEvidence(state);
  const record = value as Record<string, unknown>;
  const fallback = createInitialBreakthroughState();
  const hasBaseline = Object.prototype.hasOwnProperty.call(
    record,
    "evidenceBaseline",
  );
  const evidenceBaseline = isEvidenceSnapshotValid(record.evidenceBaseline)
    ? record.evidenceBaseline
    : hasBaseline
      ? captureBreakthroughEvidence(state)
      : fallback.evidenceBaseline;
  const discoveredIds: BreakthroughId[] = [];
  if (Array.isArray(record.discoveredIds)) {
    for (const id of record.discoveredIds) {
      if (
        BREAKTHROUGH_IDS.includes(id as BreakthroughId) &&
        !discoveredIds.includes(id as BreakthroughId)
      )
        discoveredIds.push(id as BreakthroughId);
    }
  }
  const rawActive = record.activeIds;
  const activeIsShapeValid =
    Array.isArray(rawActive) &&
    rawActive.length <= 3 &&
    new Set(rawActive).size === rawActive.length &&
    rawActive.every(
      (id) =>
        BREAKTHROUGH_IDS.includes(id as BreakthroughId) &&
        discoveredIds.includes(id as BreakthroughId),
    );
  const activeIds = activeIsShapeValid ? (rawActive as BreakthroughId[]) : [];
  const optimizationByWorkload: Record<string, number> = {};
  if (
    typeof record.optimizationByWorkload === "object" &&
    record.optimizationByWorkload !== null
  ) {
    for (const [workloadId, level] of Object.entries(
      record.optimizationByWorkload,
    )) {
      if (
        findWorkload(workloadId) &&
        Number.isSafeInteger(level) &&
        level >= 0 &&
        level <= 5
      )
        optimizationByWorkload[workloadId] = level;
    }
  }
  const discoveryProof: Partial<
    Record<BreakthroughId, BreakthroughDiscoveryProof>
  > = {};
  if (typeof record.discoveryProof === "object" && record.discoveryProof) {
    for (const [id, proof] of Object.entries(record.discoveryProof)) {
      if (
        BREAKTHROUGH_IDS.includes(id as BreakthroughId) &&
        isDiscoveryProofValid(proof)
      )
        discoveryProof[id as BreakthroughId] = proof;
    }
  }
  return {
    discoveredIds,
    activeIds,
    optimizationByWorkload,
    overclockStress:
      Number.isFinite(record.overclockStress) &&
      (record.overclockStress as number) >= 0 &&
      (record.overclockStress as number) <= 100
        ? (record.overclockStress as number)
        : fallback.overclockStress,
    lastEvent:
      typeof record.lastEvent === "string" && record.lastEvent.length <= 400
        ? record.lastEvent
        : fallback.lastEvent,
    lastEventTick:
      record.lastEventTick === null ||
      (Number.isSafeInteger(record.lastEventTick) &&
        (record.lastEventTick as number) >= 0 &&
        (record.lastEventTick as number) <= state.tick)
        ? (record.lastEventTick as number | null)
        : null,
    evidenceBaseline,
    ...(Object.prototype.hasOwnProperty.call(record, "discoveryProof")
      ? { discoveryProof }
      : {}),
  };
}

export function isBreakthroughStateValid(
  value: unknown,
): value is BreakthroughState {
  if (typeof value !== "object" || value === null) return false;
  const state = value as BreakthroughState;
  return (
    Array.isArray(state.discoveredIds) &&
    state.discoveredIds.length <= BREAKTHROUGH_IDS.length &&
    state.discoveredIds.every((id) => BREAKTHROUGH_IDS.includes(id)) &&
    new Set(state.discoveredIds).size === state.discoveredIds.length &&
    Array.isArray(state.activeIds) &&
    state.activeIds.length <= 3 &&
    state.activeIds.every(
      (id) => BREAKTHROUGH_IDS.includes(id) && state.discoveredIds.includes(id),
    ) &&
    new Set(state.activeIds).size === state.activeIds.length &&
    typeof state.optimizationByWorkload === "object" &&
    state.optimizationByWorkload !== null &&
    Object.keys(state.optimizationByWorkload).every(
      (workloadId) => findWorkload(workloadId) !== undefined,
    ) &&
    Object.values(state.optimizationByWorkload).every(
      (level) => Number.isSafeInteger(level) && level >= 0 && level <= 5,
    ) &&
    Number.isFinite(state.overclockStress) &&
    state.overclockStress >= 0 &&
    state.overclockStress <= 100 &&
    typeof state.lastEvent === "string" &&
    state.lastEvent.length <= 400 &&
    (state.lastEventTick === null ||
      (Number.isSafeInteger(state.lastEventTick) &&
        state.lastEventTick >= 0)) &&
    (state.evidenceBaseline === undefined ||
      isEvidenceSnapshotValid(state.evidenceBaseline)) &&
    (state.discoveryProof === undefined ||
      (typeof state.discoveryProof === "object" &&
        state.discoveryProof !== null &&
        Object.entries(state.discoveryProof).every(
          ([id, proof]) =>
            BREAKTHROUGH_IDS.includes(id as BreakthroughId) &&
            isDiscoveryProofValid(proof),
        )))
  );
}
