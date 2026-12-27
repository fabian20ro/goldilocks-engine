import {
  findHardware,
  findLocalModelTier,
  findModule,
  findPipelineExpansion,
  findSlot,
  findWorkload,
} from "./catalog";
import { isCareerSpecializationId } from "./careerSpecializations";
import { isBuildSnapshotShapeValid } from "./performanceHistory";
import type {
  BuildSnapshot,
  LedgerEvent,
  OptimizationChallengeAward,
  OptimizationChallengeId,
  OptimizationChallengeProgress,
  OptimizationChallengeState,
  PerformanceHistory,
} from "./types";

export interface OptimizationChallengeDefinition {
  id: OptimizationChallengeId;
  title: string;
  summary: string;
  targetLabel: string;
  tiers: readonly [number, number, number];
  unlockAfterPoints: number;
}

export interface OptimizationChallengeBenchmarkInput {
  workloadId: string;
  expectedNet: number | null;
  expectedGross: number | null;
  jobsPerMinute: number | null;
  successRate: number | null;
  powerWatts: number | null;
}

export interface OptimizationChallengeBenchmarkPreview {
  status: "ready" | "miss" | "observed-only";
  summary: string;
}

export const OPTIMIZATION_CHALLENGE_DEFINITIONS: readonly OptimizationChallengeDefinition[] =
  [
    {
      id: "green-computing",
      title: "Green computing",
      summary: "Earn positive net on a build drawing 60 W or less.",
      targetLabel: "profitable low-power jobs",
      tiers: [3, 10, 25],
      unlockAfterPoints: 0,
    },
    {
      id: "speed-demon",
      title: "Speed demon",
      summary: "Hold 15 deliveries per minute across a measured window.",
      targetLabel: "fast windows",
      tiers: [1, 5, 15],
      unlockAfterPoints: 0,
    },
    {
      id: "perfectionist",
      title: "Perfectionist",
      summary: "Build a clean streak of successful deliveries.",
      targetLabel: "success streak",
      tiers: [5, 10, 20],
      unlockAfterPoints: 0,
    },
    {
      id: "budget-genius",
      title: "Budget genius",
      summary: "Earn positive net with hardware costing $50 or less.",
      targetLabel: "profitable budget jobs",
      tiers: [3, 10, 25],
      unlockAfterPoints: 1,
    },
    {
      id: "minimalist",
      title: "Minimalist",
      summary: "Clear Long Document with three process modules or fewer.",
      targetLabel: "lean Long Document jobs",
      tiers: [1, 3, 10],
      unlockAfterPoints: 2,
    },
    {
      id: "heavy-lifter",
      title: "Heavy lifter",
      summary: "Deliver Long Document for positive net repeatedly.",
      targetLabel: "profitable Long Document jobs",
      tiers: [1, 5, 15],
      unlockAfterPoints: 3,
    },
    {
      id: "reliability-first",
      title: "Reliability first",
      summary: "Keep five-job windows completely successful.",
      targetLabel: "perfect five-job windows",
      tiers: [1, 5, 15],
      unlockAfterPoints: 4,
    },
    {
      id: "workload-tour",
      title: "Workload tour",
      summary: "Deliver distinct workloads in one run.",
      targetLabel: "different workloads",
      tiers: [2, 4, 6],
      unlockAfterPoints: 5,
    },
    {
      id: "low-waste",
      title: "Low waste",
      summary:
        "Keep operating cost below 35% of gross payout on profitable jobs.",
      targetLabel: "efficient jobs",
      tiers: [3, 10, 25],
      unlockAfterPoints: 6,
    },
    {
      id: "recovery-artist",
      title: "Recovery artist",
      summary: "Recover from a failed delivery with a successful one.",
      targetLabel: "recovered jobs",
      tiers: [1, 3, 10],
      unlockAfterPoints: 7,
    },
  ] as const;

export const MAX_CHALLENGE_EVENT_IDS = 64;
const MAX_CHALLENGE_COUNTER = 1_000_000_000;

function emptyProgress(
  definition: OptimizationChallengeDefinition,
  runId: number,
): OptimizationChallengeProgress {
  return {
    id: definition.id,
    bestValue: 0,
    currentValue: 0,
    currentStreak: 0,
    currentRunId: runId,
    distinctWorkloadIds: [],
    tier: 0,
    lastSettlementEventId: null,
  };
}

export function createInitialOptimizationChallenges(
  runId = 0,
): OptimizationChallengeState {
  const safeRunId = Number.isSafeInteger(runId) && runId >= 0 ? runId : 0;
  return {
    runId: safeRunId,
    rewardPoints: 0,
    progress: OPTIMIZATION_CHALLENGE_DEFINITIONS.map((definition) =>
      emptyProgress(definition, safeRunId),
    ),
    recentSettlementEventIds: [],
    lastAward: null,
    recentAwards: [],
  };
}

function validCounter(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isSafeInteger(value) &&
    value >= 0 &&
    value <= MAX_CHALLENGE_COUNTER
  );
}

function validText(value: unknown, max = 128): value is string {
  return typeof value === "string" && value.length > 0 && value.length <= max;
}

function validTier(value: unknown): value is 0 | 1 | 2 | 3 {
  return value === 0 || value === 1 || value === 2 || value === 3;
}

function challengeIdsMatch(
  progress: readonly OptimizationChallengeProgress[],
): boolean {
  return (
    progress.length === OPTIMIZATION_CHALLENGE_DEFINITIONS.length &&
    progress.every(
      (item, index) =>
        typeof item === "object" &&
        item !== null &&
        item.id === OPTIMIZATION_CHALLENGE_DEFINITIONS[index]?.id,
    )
  );
}

function awardIsValid(value: unknown): value is OptimizationChallengeAward {
  if (typeof value !== "object" || value === null) return false;
  const award = value as OptimizationChallengeAward;
  return (
    OPTIMIZATION_CHALLENGE_DEFINITIONS.some(
      (definition) => definition.id === award.challengeId,
    ) &&
    validText(award.eventId) &&
    (award.tier === 1 || award.tier === 2 || award.tier === 3) &&
    validCounter(award.rewardPoints) &&
    award.rewardPoints >= 1 &&
    award.rewardPoints <= 3
  );
}

function awardMatchesDurableProgress(
  state: OptimizationChallengeState,
  award: OptimizationChallengeAward,
): boolean {
  const progress = state.progress.find((item) => item.id === award.challengeId);
  return (
    progress !== undefined &&
    progress.tier === award.tier &&
    progress.lastSettlementEventId === award.eventId &&
    state.recentSettlementEventIds.at(-1) === award.eventId &&
    award.rewardPoints <= award.tier
  );
}

export function isOptimizationChallengeStateValid(
  value: unknown,
): value is OptimizationChallengeState {
  if (typeof value !== "object" || value === null) return false;
  const state = value as OptimizationChallengeState;
  if (
    !validCounter(state.runId) ||
    !validCounter(state.rewardPoints) ||
    state.rewardPoints > OPTIMIZATION_CHALLENGE_DEFINITIONS.length * 3 ||
    !Array.isArray(state.progress) ||
    !challengeIdsMatch(state.progress) ||
    !Array.isArray(state.recentSettlementEventIds) ||
    state.recentSettlementEventIds.length > MAX_CHALLENGE_EVENT_IDS ||
    !state.recentSettlementEventIds.every((id) => validText(id)) ||
    new Set(state.recentSettlementEventIds).size !==
      state.recentSettlementEventIds.length ||
    (state.recentAwards !== undefined &&
      (!Array.isArray(state.recentAwards) ||
        state.recentAwards.length > OPTIMIZATION_CHALLENGE_DEFINITIONS.length ||
        !state.recentAwards.every(awardIsValid)))
  )
    return false;
  if (state.lastAward !== null && !awardIsValid(state.lastAward)) return false;
  const totalTierPoints = state.progress.reduce(
    (sum, item) => sum + (validTier(item.tier) ? item.tier : 0),
    0,
  );
  if (totalTierPoints !== state.rewardPoints) return false;
  if (state.recentAwards !== undefined) {
    const lastRecentAward = state.recentAwards.at(-1) ?? null;
    if (
      (state.lastAward === null) !== (lastRecentAward === null) ||
      (state.lastAward !== null &&
        JSON.stringify(state.lastAward) !== JSON.stringify(lastRecentAward))
    )
      return false;
  }
  const retainedAwards =
    state.recentAwards ?? (state.lastAward === null ? [] : [state.lastAward]);
  if (
    retainedAwards.length > 0 &&
    (new Set(retainedAwards.map((award) => award.challengeId)).size !==
      retainedAwards.length ||
      new Set(retainedAwards.map((award) => award.eventId)).size !== 1 ||
      !retainedAwards.every((award) =>
        awardMatchesDurableProgress(state, award),
      ))
  )
    return false;
  return state.progress.every((item) => {
    const definition = challengeDefinition(item.id);
    const valuesValid =
      validCounter(item.bestValue) &&
      validCounter(item.currentValue) &&
      item.currentValue <= item.bestValue &&
      validCounter(item.currentStreak) &&
      item.currentRunId === state.runId &&
      validTier(item.tier) &&
      item.tier === challengeTierFor(definition, item.bestValue) &&
      Array.isArray(item.distinctWorkloadIds) &&
      item.distinctWorkloadIds.length <= 64 &&
      (item.distinctWorkloadIds as readonly unknown[]).every((id: unknown) =>
        validText(id, 64),
      ) &&
      new Set(item.distinctWorkloadIds).size ===
        item.distinctWorkloadIds.length &&
      (item.lastSettlementEventId === null ||
        validText(item.lastSettlementEventId));
    if (!valuesValid) return false;
    if (!challengeIsUnlocked(definition, state)) {
      return (
        item.bestValue === 0 &&
        item.currentValue === 0 &&
        item.currentStreak === 0 &&
        item.tier === 0 &&
        item.distinctWorkloadIds.length === 0 &&
        item.lastSettlementEventId === null
      );
    }
    return true;
  });
}

export function challengeDefinition(
  id: OptimizationChallengeId,
): OptimizationChallengeDefinition {
  return OPTIMIZATION_CHALLENGE_DEFINITIONS.find(
    (definition) => definition.id === id,
  )!;
}

export function challengeTierFor(
  definition: OptimizationChallengeDefinition,
  value: number,
): 0 | 1 | 2 | 3 {
  if (value >= definition.tiers[2]) return 3;
  if (value >= definition.tiers[1]) return 2;
  if (value >= definition.tiers[0]) return 1;
  return 0;
}

export function challengeIsUnlocked(
  definition: OptimizationChallengeDefinition,
  state: OptimizationChallengeState,
): boolean {
  return state.rewardPoints >= definition.unlockAfterPoints;
}

export function resetOptimizationChallengesForRun(
  state: OptimizationChallengeState,
  runId: number,
): OptimizationChallengeState {
  const safeRunId =
    Number.isSafeInteger(runId) && runId >= 0
      ? Math.min(MAX_CHALLENGE_COUNTER, runId)
      : state.runId;
  return {
    ...state,
    runId: safeRunId,
    progress: state.progress.map((item) => ({
      ...item,
      currentValue: 0,
      currentStreak: 0,
      currentRunId: safeRunId,
      distinctWorkloadIds: [],
      lastSettlementEventId: null,
    })),
    recentSettlementEventIds: [],
    lastAward: null,
    recentAwards: [],
  };
}

function recentWindow(
  performance: PerformanceHistory,
  size: number,
): PerformanceHistory["recent"] {
  return performance.recent
    .filter((entry) => entry.runId === performance.runId)
    .slice(-size);
}

function speedWindowQualifies(performance: PerformanceHistory): boolean {
  const entries = recentWindow(performance, 3);
  const successful = entries.filter((entry) => entry.success);
  const first = successful[0];
  const last = successful.at(-1);
  if (successful.length < 2 || !first || !last || last.tick <= first.tick)
    return false;
  const minutes = (last.tick - first.tick) / 60_000;
  // The first successful delivery is the window anchor, not an elapsed
  // interval. Failures remain in the measured window but never inflate the
  // numerator. This matches the engine's delivery cadence rather than
  // counting the anchor as a completed interval.
  return minutes > 0 && (successful.length - 1) / minutes >= 15;
}

function reliabilityWindowQualifies(performance: PerformanceHistory): boolean {
  const entries = recentWindow(performance, 5);
  const first = entries[0];
  const last = entries.at(-1);
  return (
    entries.length >= 5 &&
    first !== undefined &&
    last !== undefined &&
    entries.every((entry) => entry.success) &&
    last.tick >= first.tick
  );
}

function positiveNet(event: LedgerEvent): boolean {
  return (
    event.kind === "success" &&
    typeof event.settlementGrossPayout === "number" &&
    typeof event.settlementOperatingCost === "number" &&
    Number.isFinite(event.settlementGrossPayout) &&
    Number.isFinite(event.settlementOperatingCost) &&
    event.settlementGrossPayout - event.settlementOperatingCost > 0
  );
}

function moduleCount(build: BuildSnapshot): number {
  return build.slots.filter(
    (slot) =>
      slot.moduleId !== null && findSlot(slot.slotId)?.type === "process",
  ).length;
}

function challengeBuildIsKnown(build: BuildSnapshot): boolean {
  const expectedSlotIds = build.activeExpansionId
    ? [
        "source",
        "prepare",
        "runtime",
        "verify",
        "process-4",
        "process-5",
        "process-6",
        "sink",
      ]
    : ["source", "prepare", "runtime", "verify", "sink"];
  if (
    !findHardware(build.hardwareId) ||
    !findWorkload(build.workloadId) ||
    !findLocalModelTier(build.modelTierId) ||
    (build.activeExpansionId !== null &&
      !findPipelineExpansion(build.activeExpansionId)) ||
    (build.careerSpecialization !== null &&
      !isCareerSpecializationId(build.careerSpecialization)) ||
    build.slots.length !== expectedSlotIds.length ||
    build.slots.some((slot, index) => slot.slotId !== expectedSlotIds[index])
  )
    return false;
  const moduleIds = new Set<string>();
  return (
    Boolean(findHardware(build.hardwareId)) &&
    Boolean(findWorkload(build.workloadId)) &&
    Boolean(findLocalModelTier(build.modelTierId)) &&
    build.slots.every((slot) => {
      const catalogSlot = findSlot(slot.slotId);
      if (!catalogSlot) return false;
      if (slot.moduleId === null) return catalogSlot.type === "process";
      const module = findModule(slot.moduleId);
      if (!module || !module.slotTypes.includes(catalogSlot.type)) return false;
      if (moduleIds.has(module.id)) return false;
      moduleIds.add(module.id);
      return true;
    })
  );
}

function tierValue(
  id: OptimizationChallengeId,
  state: OptimizationChallengeState,
  event: LedgerEvent,
  build: BuildSnapshot,
  performance: PerformanceHistory,
): number {
  const current = state.progress.find((item) => item.id === id)!;
  const profitable = positiveNet(event);
  const hardware = findHardware(build.hardwareId);
  if (!hardware) return current.currentValue;
  const hardwareCost = hardware.purchaseCost;
  const previous = performance.recent
    .filter((entry) => entry.runId === performance.runId)
    .at(-2);
  switch (id) {
    case "green-computing":
      return (
        current.currentValue +
        (profitable && hardware.watts * (build.computeAllocation / 100) <= 60
          ? 1
          : 0)
      );
    case "speed-demon":
      return current.currentValue + (speedWindowQualifies(performance) ? 1 : 0);
    case "perfectionist":
      return event.kind === "success" ? current.currentStreak + 1 : 0;
    case "budget-genius":
      return current.currentValue + (profitable && hardwareCost <= 50 ? 1 : 0);
    case "minimalist":
      return (
        current.currentValue +
        (profitable &&
        build.workloadId === "long-document" &&
        moduleCount(build) <= 3
          ? 1
          : 0)
      );
    case "heavy-lifter":
      return (
        current.currentValue +
        (profitable && build.workloadId === "long-document" ? 1 : 0)
      );
    case "reliability-first":
      return (
        current.currentValue + (reliabilityWindowQualifies(performance) ? 1 : 0)
      );
    case "workload-tour":
      return new Set(
        event.kind === "success"
          ? [...current.distinctWorkloadIds, event.settlementWorkloadId]
          : current.distinctWorkloadIds,
      ).size;
    case "low-waste": {
      const gross = event.settlementGrossPayout ?? 0;
      const cost = event.settlementOperatingCost ?? 0;
      return (
        current.currentValue +
        (profitable && gross > 0 && cost / gross <= 0.35 ? 1 : 0)
      );
    }
    case "recovery-artist":
      return (
        current.currentValue +
        (event.kind === "success" && previous?.success === false ? 1 : 0)
      );
  }
}

function currentDistinctWorkloads(
  id: OptimizationChallengeId,
  current: OptimizationChallengeProgress,
  event: LedgerEvent,
): readonly string[] {
  if (id !== "workload-tour" || event.kind !== "success")
    return current.distinctWorkloadIds;
  return [
    ...new Set([...current.distinctWorkloadIds, event.settlementWorkloadId!]),
  ];
}

/**
 * Credits one real engine settlement. Preview/benchmark code never calls this
 * function, so challenge progress cannot be earned from an estimate.
 */
export function recordOptimizationChallenge(
  state: OptimizationChallengeState,
  event: LedgerEvent,
  build: BuildSnapshot | undefined,
  performance: PerformanceHistory,
): OptimizationChallengeState {
  if (
    !isOptimizationChallengeStateValid(state) ||
    !validText(event.id) ||
    !event.settlementTaskId ||
    !validText(event.settlementWorkloadId) ||
    (event.kind !== "success" && event.kind !== "failure") ||
    !build ||
    !isBuildSnapshotShapeValid(build) ||
    !challengeBuildIsKnown(build) ||
    build.workloadId !== event.settlementWorkloadId ||
    state.recentSettlementEventIds.includes(event.id)
  )
    return state;
  const nextRunId = state.runId;
  const eventIds = [...state.recentSettlementEventIds, event.id].slice(
    -MAX_CHALLENGE_EVENT_IDS,
  );
  let rewardPoints = state.rewardPoints;
  let lastAward: OptimizationChallengeAward | null = null;
  const awards: OptimizationChallengeAward[] = [];
  const progress = state.progress.map((current) => {
    const definition = challengeDefinition(current.id);
    if (!challengeIsUnlocked(definition, state))
      return {
        ...current,
        currentValue: 0,
        currentStreak: 0,
        distinctWorkloadIds: [],
        lastSettlementEventId: null,
      };
    const value = tierValue(current.id, state, event, build, performance);
    const bestValue = Math.max(current.bestValue, value);
    const nextTier = challengeTierFor(
      challengeDefinition(current.id),
      bestValue,
    );
    if (nextTier > current.tier) {
      const delta = nextTier - current.tier;
      rewardPoints = Math.min(MAX_CHALLENGE_COUNTER, rewardPoints + delta);
      lastAward = {
        challengeId: current.id,
        tier: nextTier as 1 | 2 | 3,
        eventId: event.id,
        rewardPoints: delta,
      };
      awards.push(lastAward);
    }
    const nextStreak = event.kind === "success" ? current.currentStreak + 1 : 0;
    return {
      ...current,
      bestValue,
      currentValue: value,
      currentStreak: nextStreak,
      currentRunId: nextRunId,
      distinctWorkloadIds: currentDistinctWorkloads(current.id, current, event),
      tier: nextTier,
      lastSettlementEventId: event.id,
    };
  });
  return {
    ...state,
    rewardPoints,
    progress,
    recentSettlementEventIds: eventIds,
    lastAward,
    recentAwards: awards,
  };
}

export function optimizationRewardMultiplier(
  state: OptimizationChallengeState | undefined,
): number {
  const points = state?.rewardPoints ?? 0;
  return 1 + Math.min(0.03, points * 0.001);
}

/**
 * Read-only Build Lab guidance. It describes whether one benchmark window
 * satisfies a challenge's static condition. It never credits a medal.
 */
export function challengeBenchmarkPreview(
  id: OptimizationChallengeId,
  build: BuildSnapshot,
  result: OptimizationChallengeBenchmarkInput,
): OptimizationChallengeBenchmarkPreview {
  const positive = (result.expectedNet ?? -1) > 0;
  const hardware = findHardware(build.hardwareId);
  if (!hardware) return { status: "miss", summary: "Unknown hardware" };
  const power =
    result.powerWatts ?? hardware.watts * (build.computeAllocation / 100);
  const modules = moduleCount(build);
  switch (id) {
    case "green-computing":
      return power <= 60 && positive
        ? { status: "ready", summary: "One profitable low-power job fits" }
        : { status: "miss", summary: "Needs positive net at 60 W or less" };
    case "speed-demon":
      return (result.jobsPerMinute ?? 0) >= 15
        ? { status: "ready", summary: "Window reaches 15 successful jobs/min" }
        : {
            status: "miss",
            summary: "Needs 15 successful jobs/min in a settled window",
          };
    case "perfectionist":
      return (result.successRate ?? 0) >= 99.9
        ? { status: "ready", summary: "Build is reliable enough for a streak" }
        : { status: "miss", summary: "Needs 100% success across the streak" };
    case "budget-genius":
      return hardware.purchaseCost <= 50 && positive
        ? { status: "ready", summary: "Profitable on the budget hardware" }
        : { status: "miss", summary: "Needs positive net with hardware ≤ $50" };
    case "minimalist":
      return build.workloadId === "long-document" && modules <= 3 && positive
        ? { status: "ready", summary: "Lean Long Document build fits" }
        : {
            status: "miss",
            summary: "Needs Long Document, ≤3 process modules, positive net",
          };
    case "heavy-lifter":
      return build.workloadId === "long-document" && positive
        ? { status: "ready", summary: "Long Document is profitable" }
        : { status: "miss", summary: "Needs positive Long Document net" };
    case "reliability-first":
      return (result.successRate ?? 0) >= 99.9
        ? {
            status: "ready",
            summary: "Window can start a perfect five-job run",
          }
        : { status: "miss", summary: "Needs five consecutive successes" };
    case "workload-tour":
      return {
        status: "observed-only",
        summary: "Needs two distinct settled workloads",
      };
    case "low-waste": {
      const gross = result.expectedGross ?? 0;
      const cost = gross - (result.expectedNet ?? 0);
      return positive && gross > 0 && cost / gross <= 0.35
        ? { status: "ready", summary: "Projected operating waste is ≤35%" }
        : { status: "miss", summary: "Needs positive net with ≤35% waste" };
    }
    case "recovery-artist":
      return {
        status: "observed-only",
        summary: "Needs a failed job followed by a settled success",
      };
  }
}
