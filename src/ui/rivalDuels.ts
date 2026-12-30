import {
  benchmarkBuild,
  buildEligibility,
  currentBuildSnapshot,
  type BuildBenchmark,
} from "../simulation/buildComparison";
import {
  hardware,
  modules,
  pipelineExpansions,
  findHardware,
  findModule,
  findPipelineExpansion,
  findSlot,
  findWorkload,
  localModelTiers,
  workloads,
} from "../simulation/catalog";
import type { BuildSnapshot, SimulationState } from "../simulation/types";
import { isBuildSnapshotShapeValid } from "../simulation/performanceHistory";
import { createInitialState } from "../simulation/engine";
import {
  MARA_POLICIES,
  MARA_RULES,
  maraConditions,
  maraRule,
  maraRivalPolicy,
  maraOutcome,
  normalizeMaraPolicy,
  simulateMaraLane,
  type MaraFailureEvent,
  type MaraPolicy,
  type MaraRuleId,
  type MaraWorkloadMetric,
} from "./maraDuels";

export type DuelRivalId = "oren" | "sana" | "ivo" | "mara";
export type DuelLevel = 1 | 2 | 3 | 4 | 5;
export type DuelOutcome = "won" | "lost" | "tied";
/** Seasonal modifiers are owned by the championship, but applied by the
 * deterministic duel lanes so a live race and its planner use one engine. */
export type DuelSeasonModifierId =
  | "energy-crisis"
  | "hardware-shortage"
  | "overclock-festival"
  | "ironman"
  | "high-stakes"
  | "unstable-network";

export interface DuelSeasonEffects {
  ids: readonly DuelSeasonModifierId[];
}
export type IvoBudgetConstraintKind =
  | "max-profit"
  | "reliability"
  | "power"
  | "modules"
  | "mixed";

export interface IvoBudgetRule {
  budget: number;
  kind: IvoBudgetConstraintKind;
  label: string;
  minReliability?: number;
  maxWatts?: number;
  maxProcessingModules?: number;
  workloads: readonly string[];
}

export interface DuelDefinition {
  id: DuelRivalId;
  name: string;
  role: string;
  objective: string;
  workloadId: string;
  jobs: number;
  /** Rival-only target rate. Never derived from the selected player build. */
  rivalRates: readonly number[];
  /** Retained as display/config compatibility; duel outcomes use lane timelines. */
  rivalMargins: readonly number[];
  rivalReliabilities: readonly number[];
  rivalCosts: readonly number[];
  failureDelaySeconds: readonly number[];
  unlockWins: number;
  reward: string;
  budgetRules?: readonly IvoBudgetRule[];
  maraRules?: readonly string[];
}

export const DUEL_DEFINITIONS: readonly DuelDefinition[] = [
  {
    id: "oren",
    name: "Oren",
    role: "speed specialist",
    objective: "Finish the same 20 jobs first.",
    workloadId: "interactive-chat",
    jobs: 20,
    rivalRates: [5.4, 5.75, 6.1, 6.45, 6.8],
    rivalMargins: [1, 1, 1, 1, 1],
    rivalReliabilities: [0.88, 0.9, 0.92, 0.94, 0.96],
    rivalCosts: [0.065, 0.065, 0.065, 0.065, 0.065],
    failureDelaySeconds: [5, 5, 5.5, 5.5, 6],
    unlockWins: 0,
    reward: "Rivalry insight · +0.5% player reliability prep",
  },
  {
    id: "sana",
    name: "Sana",
    role: "efficiency specialist",
    objective: "Earn more net from the same 20 jobs.",
    workloadId: "batch-classification",
    jobs: 20,
    rivalRates: [3.4, 3.8, 4.2, 4.6, 5],
    rivalMargins: [1, 1, 1, 1, 1],
    rivalReliabilities: [0.72, 0.75, 0.78, 0.81, 0.84],
    // Sana's final bracket is expensive to run. The rising operating cost is
    // part of the efficiency challenge: the rival gets better, but a lean,
    // reliable player build can still beat her net at level five.
    rivalCosts: [0.12, 0.13, 0.14, 0.26, 0.445],
    failureDelaySeconds: [2, 2, 2.25, 2.25, 2.5],
    unlockWins: 0,
    reward: "Rivalry insight · +0.5% player reliability prep",
  },
  {
    id: "ivo",
    name: "Ivo",
    role: "budget tactician",
    objective: "Build the strongest rig inside Ivo's fixed budget.",
    workloadId: "interactive-chat",
    jobs: 20,
    rivalRates: [5.1, 5.3, 5.5, 5.7, 5.9],
    rivalMargins: [1, 1, 1, 1, 1],
    rivalReliabilities: [0.92, 0.952, 0.91, 0.93, 0.94],
    rivalCosts: [0.075, 0.08, 0.07, 0.085, 0.095],
    failureDelaySeconds: [2.4, 2.2, 2.6, 2.2, 2.5],
    unlockWins: 0,
    reward: "Budget trophy · independent loaner catalog mastery",
    budgetRules: [
      {
        budget: 25,
        kind: "max-profit",
        label: "Max profit under $25",
        workloads: ["interactive-chat"],
      },
      {
        budget: 50,
        kind: "reliability",
        label: "At least 95% reliability under $50",
        minReliability: 0.95,
        workloads: ["interactive-chat"],
      },
      {
        budget: 75,
        kind: "power",
        label: "Strictly below 100 W under $75",
        maxWatts: 100,
        workloads: ["interactive-chat"],
      },
      {
        budget: 100,
        kind: "modules",
        label: "At most 3 processing modules under $100",
        maxProcessingModules: 3,
        workloads: ["interactive-chat"],
      },
      {
        budget: 150,
        kind: "mixed",
        label: "Mixed workloads under $150",
        workloads: [
          "interactive-chat",
          "batch-classification",
          "long-document",
        ],
      },
    ],
  },
  {
    id: "mara",
    name: "Mara",
    role: "reliability rival",
    objective: "Survive five increasingly strict reliability trials.",
    workloadId: "interactive-chat",
    jobs: 20,
    // The unstable bracket's rival has a faster but less forgiving lane. A
    // balanced policy can edge it; maxing safety misses the shared deadline.
    rivalRates: [6.9, 5.85, 5.7, 6.95, 3],
    rivalMargins: [1, 1, 1, 1, 1],
    rivalReliabilities: [0.89, 0.9, 0.91, 0.92, 0.93],
    rivalCosts: [0.09, 0.095, 0.1, 0.105, 0.115],
    failureDelaySeconds: [2.4, 2.4, 2.6, 2.8, 3],
    unlockWins: 0,
    reward: "Reliability trophy · failure replay mastery",
    maraRules: MARA_RULES.map((rule) => rule.id),
  },
] as const;

export const DUEL_STORAGE_KEY = "goldilocks-rival-duels-v1";
export const DUEL_RACE_SECONDS = 7;
export const DUEL_JOB_COUNT = 20;
export const DUEL_REWARD_PER_CLEAR = 0.005;
export const DUEL_REWARD_CAP = 0.05;
export const DUEL_TOTAL_REWARDS = 10;

// Every Ivo quote is a sealed loaner-bench simulation. Keep the model's
// quality jitter deterministic even when the campaign save has advanced its
// RNG through unrelated jobs.
const IVO_NEUTRAL_RNG_STATE = 257_257;

const rivalIds: readonly DuelRivalId[] = ["oren", "sana", "ivo", "mara"];
const levels: readonly DuelLevel[] = [1, 2, 3, 4, 5];
const DUEL_MAX_ATTEMPTS = 200;
const DUEL_TIE_EPSILON = 0.005;

const SEASON_MODIFIER_IDS: readonly DuelSeasonModifierId[] = [
  "energy-crisis",
  "hardware-shortage",
  "overclock-festival",
  "ironman",
  "high-stakes",
  "unstable-network",
] as const;

function validSeasonEffects(value: unknown): value is DuelSeasonEffects {
  if (typeof value !== "object" || value === null) return false;
  const ids = (value as DuelSeasonEffects).ids;
  return (
    Array.isArray(ids) &&
    ids.length > 0 &&
    ids.length <= SEASON_MODIFIER_IDS.length &&
    new Set(ids).size === ids.length &&
    ids.every((id) => SEASON_MODIFIER_IDS.includes(id))
  );
}

function hasSeasonEffect(
  effects: DuelSeasonEffects | undefined,
  id: DuelSeasonModifierId,
): boolean {
  return effects?.ids.includes(id) ?? false;
}

function seasonCostMultiplier(effects: DuelSeasonEffects | undefined): number {
  return hasSeasonEffect(effects, "energy-crisis") ? 1.5 : 1;
}

function seasonRateMultiplier(effects: DuelSeasonEffects | undefined): number {
  return hasSeasonEffect(effects, "overclock-festival") ? 1.15 : 1;
}

function seasonReliabilityDelta(
  effects: DuelSeasonEffects | undefined,
): number {
  return hasSeasonEffect(effects, "overclock-festival") ? -0.06 : 0;
}

function seasonLatencySeconds(
  effects: DuelSeasonEffects | undefined,
  workloadId: string | undefined,
): number {
  if (!hasSeasonEffect(effects, "unstable-network")) return 0;
  return workloadId === "batch-classification" || workloadId === "long-document"
    ? 2.2
    : 0;
}

/** A locked condition is shared by both lanes and persisted for resume/fairness. */
export interface DuelJobCondition {
  index: number;
  difficulty: number;
  /** Ivo locks the actual workload identity for mixed rounds. */
  workloadId?: string;
}

export interface DuelTimelinePoint {
  attempt: number;
  success: boolean;
  successes: number;
  elapsedSeconds: number;
  gross: number;
  cost: number;
  net: number;
}

export interface DuelBuildOption {
  id: string;
  name: string;
  source: "current" | "preset" | "record" | "tweak";
  build: BuildSnapshot;
}

export interface DuelContestLock {
  quote?: number;
  conditions?: readonly DuelJobCondition[];
  /** Preserve the preparation state that produced the recorded contest. */
  playerPrepBonus?: number;
  /** Budget-duel metadata is persisted so replay and revenge cannot drift. */
  budget?: number;
  constraintKind?: IvoBudgetConstraintKind;
  rivalBuild?: BuildSnapshot;
  rivalSpend?: number;
  quotes?: readonly number[];
  maraPolicy?: MaraPolicy;
  maraRuleId?: MaraRuleId;
  /** Championship entries may use the season's locked level before its solo trophy is cleared. */
  championship?: boolean;
  /** Dynamic championship rules are immutable once a stage starts. */
  seasonEffects?: DuelSeasonEffects;
}

export interface DuelAttempt {
  rival: DuelRivalId;
  level: DuelLevel;
  build: BuildSnapshot;
  workloadId: string;
  /** Final objective values: successful jobs for Oren, signed net for Sana. */
  playerMetric: number;
  rivalMetric: number;
  playerRate: number;
  rivalRate: number;
  playerReliability: number;
  rivalReliability: number;
  playerPrepBonus: number;
  quote: number;
  conditions: readonly DuelJobCondition[];
  playerTimeline: readonly DuelTimelinePoint[];
  rivalTimeline: readonly DuelTimelinePoint[];
  playerDuration: number;
  rivalDuration: number;
  playerAttempts: number;
  rivalAttempts: number;
  playerSuccesses: number;
  rivalSuccesses: number;
  playerGross: number;
  rivalGross: number;
  playerCost: number;
  rivalCost: number;
  bottleneck: string;
  startedAt: number;
  finishedAt: number | null;
  outcome: DuelOutcome | null;
  budget?: number;
  constraintKind?: IvoBudgetConstraintKind;
  playerSpend?: number;
  rivalSpend?: number;
  rivalBuild?: BuildSnapshot;
  quotes?: readonly number[];
  maraPolicy?: MaraPolicy;
  maraRuleId?: MaraRuleId;
  maraDeadlineSeconds?: number;
  maraPlayerCompleted?: boolean;
  maraRivalCompleted?: boolean;
  maraPlayerDisqualified?: boolean;
  maraRivalDisqualified?: boolean;
  maraPlayerGoalMet?: boolean;
  maraRivalGoalMet?: boolean;
  maraPlayerDeadlineMissed?: boolean;
  maraRivalDeadlineMissed?: boolean;
  maraPlayerRisk?: number;
  maraRivalRisk?: number;
  maraPlayerRiskReason?: string;
  maraRivalRiskReason?: string;
  maraPlayerRecoveredFailures?: number;
  maraRivalRecoveredFailures?: number;
  maraPlayerFailures?: readonly MaraFailureEvent[];
  maraRivalFailures?: readonly MaraFailureEvent[];
  maraPlayerMetrics?: readonly MaraWorkloadMetric[];
  maraRivalMetrics?: readonly MaraWorkloadMetric[];
  championship?: boolean;
  seasonEffects?: DuelSeasonEffects;
}

export interface DuelResult {
  rival: DuelRivalId;
  level: DuelLevel;
  outcome: DuelOutcome;
  playerMetric: number;
  rivalMetric: number;
  margin: number;
  finishedAt: number;
  /** Lets the prep board offer a real previously played build. */
  build?: BuildSnapshot;
  /** A rematch reuses the same contest instead of sampling a new quote. */
  quote?: number;
  conditions?: readonly DuelJobCondition[];
  /** Full immutable round snapshot for replay and later analysis. */
  attempt?: DuelAttempt;
}

export interface DuelAnalysis {
  playerDuration: number;
  rivalDuration: number;
  playerFailures: number;
  rivalFailures: number;
  playerFailureTime: number;
  rivalFailureTime: number;
  playerGross: number;
  rivalGross: number;
  playerCost: number;
  rivalCost: number;
  playerNet: number;
  rivalNet: number;
  decisiveLead: string;
  decisiveAtSeconds: number;
  decisiveLeader: "player" | "rival" | "tie";
  leadChanges: number;
  finalMargin: number;
}

export interface DuelReplayPoint {
  elapsedSeconds: number;
  player: number;
  rival: number;
  playerAttempts: number;
  rivalAttempts: number;
  playerSuccesses: number;
  rivalSuccesses: number;
  leader: "player" | "rival" | "tie";
}

export interface DuelRivalStats {
  wins: number;
  losses: number;
  ties: number;
  currentStreak: number;
  bestWinMargin: number | null;
}

export interface DuelStats extends DuelRivalStats {
  latest: DuelResult | null;
}

export interface DuelMemory {
  version: 1;
  wins: Record<DuelRivalId, number>;
  clearedLevels: Record<DuelRivalId, DuelLevel[]>;
  trophies: Record<DuelRivalId, number>;
  rivalryPoints: number;
  results: DuelResult[];
  active: DuelAttempt | null;
  /** Compact per-rival totals survive the bounded recent-result rotation. */
  stats?: Record<DuelRivalId, DuelRivalStats>;
}

export function duelDefinition(id: DuelRivalId): DuelDefinition {
  return DUEL_DEFINITIONS.find((definition) => definition.id === id)!;
}

export function ivoBudgetRule(level: DuelLevel): IvoBudgetRule {
  return duelDefinition("ivo").budgetRules![level - 1]!;
}

export interface IvoBudgetProjection {
  rule: IvoBudgetRule;
  spend: number;
  remaining: number;
  processingModules: number;
  benchmark: BuildBenchmark;
  mixedBenchmarks: readonly BuildBenchmark[];
  estimatedGross: number;
  estimatedCost: number;
  estimatedNet: number;
  workloadEstimates: readonly IvoWorkloadEstimate[];
  eligible: boolean;
  reason: string;
}

export interface IvoWorkloadEstimate {
  workloadId: string;
  gross: number;
  cost: number;
  net: number;
}

/** Price only the temporary duel catalogue; never reads or mutates campaign cash. */
export function ivoBuildCost(build: BuildSnapshot): number {
  const hardwareCost =
    findHardware(build.hardwareId)?.purchaseCost ?? Number.POSITIVE_INFINITY;
  const moduleCost = build.slots.reduce(
    (total, slot) =>
      total +
      (slot.moduleId
        ? (findModule(slot.moduleId)?.purchaseCost ?? Number.POSITIVE_INFINITY)
        : 0),
    0,
  );
  const expansionCost = build.activeExpansionId
    ? (findPipelineExpansion(build.activeExpansionId)?.purchaseCost ??
      Number.POSITIVE_INFINITY)
    : 0;
  return Number.isFinite(hardwareCost + moduleCost + expansionCost)
    ? Number((hardwareCost + moduleCost + expansionCost).toFixed(2))
    : Number.POSITIVE_INFINITY;
}

function ivoProcessingModuleCount(build: BuildSnapshot): number {
  return build.slots.filter(
    (slot) =>
      findSlot(slot.slotId)?.type === "process" && slot.moduleId !== null,
  ).length;
}

function ivoLoanerState(state: SimulationState): SimulationState {
  return {
    ...state,
    rngState: IVO_NEUTRAL_RNG_STATE,
    ownedHardwareIds: hardware.map((item) => item.id),
    ownedModuleIds: modules.map((item) => item.id),
    ownedExpansionIds: pipelineExpansions.map((item) => item.id),
    unlockedWorkloadIds: workloads.map((item) => item.id),
    career: {
      ...state.career,
      activeModelTierId: "lantern-3b",
      unlockedModelTierIds: localModelTiers.map((item) => item.id),
      quantization: "q4",
      specialization: null,
    },
    breakthroughs: undefined,
    meta: {
      ...state.meta,
      challenges: undefined,
    },
  };
}

export function ivoBudgetProjection(
  state: SimulationState,
  level: DuelLevel,
  build: BuildSnapshot,
  seasonEffects?: DuelSeasonEffects,
): IvoBudgetProjection {
  const baseRule = ivoBudgetRule(level);
  const rule = hasSeasonEffect(seasonEffects, "hardware-shortage")
    ? {
        ...baseRule,
        budget: Number((baseRule.budget * 0.7).toFixed(2)),
        label: `${baseRule.label.replace(`$${baseRule.budget}`, `$${(baseRule.budget * 0.7).toFixed(2)}`)} · shortage`,
      }
    : baseRule;
  const loaner = ivoLoanerState(state);
  const eligibility = buildEligibility(loaner, build, { requireOwned: false });
  const spend = ivoBuildCost(build);
  const mixedBenchmarks = rule.workloads.map((workloadId) =>
    benchmarkBuild(loaner, build, {
      workloadId,
      horizonMinutes: DUEL_JOB_COUNT,
    }),
  );
  const workloadEstimates = ivoEstimateForBuild(level, mixedBenchmarks);
  const estimatedGross = Number(
    workloadEstimates.reduce((total, item) => total + item.gross, 0).toFixed(2),
  );
  const estimatedCost = Number(
    workloadEstimates.reduce((total, item) => total + item.cost, 0).toFixed(2),
  );
  const estimatedNet = Number((estimatedGross - estimatedCost).toFixed(2));
  const benchmark = mixedBenchmarks[0]!;
  const processingModules = ivoProcessingModuleCount(build);
  const reasons: string[] = [];
  if (!eligibility.eligible) reasons.push(eligibility.reason);
  if (!Number.isFinite(spend) || spend > rule.budget)
    reasons.push(
      `Spend $${Number.isFinite(spend) ? spend.toFixed(0) : "—"} / $${rule.budget}`,
    );
  if (
    rule.minReliability !== undefined &&
    (benchmark.metrics?.reliability ?? 0) < rule.minReliability
  )
    reasons.push(
      `Reliability ${((benchmark.metrics?.reliability ?? 0) * 100).toFixed(1)}% / ${(rule.minReliability * 100).toFixed(0)}%`,
    );
  if (
    rule.maxWatts !== undefined &&
    (benchmark.powerWatts ?? Number.POSITIVE_INFINITY) >= rule.maxWatts
  )
    reasons.push(
      `Power ${(benchmark.powerWatts ?? 0).toFixed(0)} W must stay below ${rule.maxWatts} W`,
    );
  if (
    rule.maxProcessingModules !== undefined &&
    processingModules > rule.maxProcessingModules
  )
    reasons.push(
      `${processingModules} processing modules / ${rule.maxProcessingModules} max`,
    );
  if (mixedBenchmarks.some((item) => !item.projectionAvailable))
    reasons.push("One mixed workload cannot complete with this rig");
  if (
    mixedBenchmarks.some(
      (item) => item.guaranteedFailure || item.capacityFailure,
    )
  )
    reasons.push("Memory/OOM risk · choose a safer rig");
  return {
    rule,
    spend,
    remaining: Number((rule.budget - spend).toFixed(2)),
    processingModules,
    benchmark,
    mixedBenchmarks,
    estimatedGross,
    estimatedCost,
    estimatedNet,
    workloadEstimates,
    eligible: reasons.length === 0,
    reason: reasons[0] ?? "Ready · temporary loaner parts only",
  };
}

export function createInitialDuelMemory(): DuelMemory {
  return {
    version: 1,
    wins: { oren: 0, sana: 0, ivo: 0, mara: 0 },
    clearedLevels: { oren: [], sana: [], ivo: [], mara: [] },
    trophies: { oren: 0, sana: 0, ivo: 0, mara: 0 },
    rivalryPoints: 0,
    results: [],
    active: null,
    stats: {
      oren: createInitialRivalStats(),
      sana: createInitialRivalStats(),
      ivo: createInitialRivalStats(),
      mara: createInitialRivalStats(),
    },
  };
}

function createInitialRivalStats(): DuelRivalStats {
  return {
    wins: 0,
    losses: 0,
    ties: 0,
    currentStreak: 0,
    bestWinMargin: null,
  };
}

function finite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function nonNegativeInteger(value: unknown): value is number {
  return finite(value) && Number.isInteger(value) && value >= 0;
}

function validRivalStats(value: unknown): value is DuelRivalStats {
  if (typeof value !== "object" || value === null) return false;
  const stats = value as DuelRivalStats;
  return (
    nonNegativeInteger(stats.wins) &&
    nonNegativeInteger(stats.losses) &&
    nonNegativeInteger(stats.ties) &&
    nonNegativeInteger(stats.currentStreak) &&
    stats.currentStreak <= stats.wins &&
    (stats.bestWinMargin === null ||
      (finite(stats.bestWinMargin) && stats.bestWinMargin >= 0))
  );
}

function validRivalStatsEnvelope(
  value: unknown,
): value is Record<DuelRivalId, DuelRivalStats> {
  if (typeof value !== "object" || value === null) return false;
  const stats = value as Record<DuelRivalId, DuelRivalStats>;
  return rivalIds.every((rival) => validRivalStats(stats[rival]));
}

function validBuild(value: unknown): value is BuildSnapshot {
  return isBuildSnapshotShapeValid(value);
}

function validCondition(value: unknown): value is DuelJobCondition {
  if (typeof value !== "object" || value === null) return false;
  const condition = value as DuelJobCondition;
  return (
    nonNegativeInteger(condition.index) &&
    condition.index < DUEL_JOB_COUNT &&
    finite(condition.difficulty) &&
    condition.difficulty >= 0.01 &&
    condition.difficulty <= 1 &&
    (condition.workloadId === undefined ||
      Boolean(findWorkload(condition.workloadId)))
  );
}

function validConditions(value: unknown): value is DuelJobCondition[] {
  return (
    Array.isArray(value) &&
    value.length === DUEL_JOB_COUNT &&
    value.every(
      (condition, index) =>
        validCondition(condition) && condition.index === index,
    )
  );
}

function validMaraPolicy(value: unknown): value is MaraPolicy {
  if (typeof value !== "object" || value === null) return false;
  const policy = value as MaraPolicy;
  return (
    (policy.retries === 0 || policy.retries === 1 || policy.retries === 2) &&
    (policy.verification === "off" ||
      policy.verification === "standard" ||
      policy.verification === "strict")
  );
}

function validMaraFailure(value: unknown): value is MaraFailureEvent {
  if (typeof value !== "object" || value === null) return false;
  const event = value as MaraFailureEvent;
  return (
    nonNegativeInteger(event.jobIndex) &&
    event.jobIndex < DUEL_JOB_COUNT &&
    typeof event.workloadId === "string" &&
    Boolean(findWorkload(event.workloadId)) &&
    (event.cause === "quality" ||
      event.cause === "unstable-system" ||
      event.cause === "deadline" ||
      event.cause === "disqualified") &&
    nonNegativeInteger(event.retries) &&
    event.retries <= 2 &&
    nonNegativeInteger(event.attempts) &&
    event.attempts === event.retries + 1 &&
    finite(event.retryDelaySeconds) &&
    event.retryDelaySeconds >= 0 &&
    finite(event.verificationSeconds) &&
    event.verificationSeconds >= 0 &&
    finite(event.elapsedSeconds) &&
    event.elapsedSeconds >= 0 &&
    finite(event.deadlineSeconds) &&
    event.deadlineSeconds > 0 &&
    typeof event.recovered === "boolean" &&
    (!event.recovered || event.cause === "quality")
  );
}

function validMaraMetrics(value: unknown): value is MaraWorkloadMetric[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.length <= 3 &&
    value.every(
      (metric) =>
        typeof metric === "object" &&
        metric !== null &&
        typeof metric.workloadId === "string" &&
        Boolean(findWorkload(metric.workloadId)) &&
        finite(metric.rate) &&
        metric.rate > 0 &&
        finite(metric.reliability) &&
        metric.reliability >= 0 &&
        metric.reliability <= 1 &&
        finite(metric.cost) &&
        metric.cost >= 0,
    )
  );
}

function validTimeline(value: unknown): value is DuelTimelinePoint[] {
  if (
    !Array.isArray(value) ||
    value.length === 0 ||
    value.length > DUEL_MAX_ATTEMPTS
  )
    return false;
  let previousElapsed = -1;
  let previousAttempt = 0;
  let previousSuccesses = 0;
  let previousGross = 0;
  let previousCost = 0;
  return value.every((point) => {
    if (typeof point !== "object" || point === null) return false;
    const item = point as DuelTimelinePoint;
    const valid =
      nonNegativeInteger(item.attempt) &&
      item.attempt === previousAttempt + 1 &&
      typeof item.success === "boolean" &&
      nonNegativeInteger(item.successes) &&
      item.successes >= previousSuccesses &&
      item.successes <= item.attempt &&
      item.successes - previousSuccesses === (item.success ? 1 : 0) &&
      finite(item.elapsedSeconds) &&
      item.elapsedSeconds >= previousElapsed &&
      finite(item.gross) &&
      item.gross >= previousGross &&
      finite(item.cost) &&
      item.cost >= 0 &&
      item.cost >= previousCost &&
      finite(item.net) &&
      Math.abs(item.net - (item.gross - item.cost)) < 0.0001;
    if (!valid) return false;
    previousAttempt = item.attempt;
    previousElapsed = item.elapsedSeconds;
    previousSuccesses = item.successes;
    previousGross = item.gross;
    previousCost = item.cost;
    return true;
  });
}

function timelineMatchesTotals(
  timeline: readonly DuelTimelinePoint[],
  attempts: number,
  successes: number,
  duration: number,
  gross: number,
  cost: number,
): boolean {
  const last = timeline.at(-1);
  return Boolean(
    last &&
      last.attempt === attempts &&
      last.successes === successes &&
      Math.abs(last.elapsedSeconds - duration) < 0.0001 &&
      Math.abs(last.gross - gross) < 0.0001 &&
      Math.abs(last.cost - cost) < 0.0001 &&
      Math.abs(last.net - (gross - cost)) < 0.0001,
  );
}

let ivoCanonicalState: SimulationState | null = null;
const validAttemptCache = new WeakMap<
  object,
  { fingerprint: string; valid: boolean }
>();

function canonicalIvoState(): SimulationState {
  ivoCanonicalState ??= createInitialState(IVO_NEUTRAL_RNG_STATE);
  return ivoCanonicalState;
}

function closeEnough(left: number, right: number): boolean {
  return Math.abs(left - right) < 0.0001;
}

function sameBuildSnapshot(left: BuildSnapshot, right: BuildSnapshot): boolean {
  return JSON.stringify(left) === JSON.stringify(right);
}

function sameTimeline(
  saved: readonly DuelTimelinePoint[],
  expected: readonly DuelTimelinePoint[],
): boolean {
  return (
    saved.length === expected.length &&
    saved.every((point, index) => {
      const expectedPoint = expected[index];
      return (
        expectedPoint !== undefined &&
        point.attempt === expectedPoint.attempt &&
        point.success === expectedPoint.success &&
        point.successes === expectedPoint.successes &&
        closeEnough(point.elapsedSeconds, expectedPoint.elapsedSeconds) &&
        closeEnough(point.gross, expectedPoint.gross) &&
        closeEnough(point.cost, expectedPoint.cost) &&
        closeEnough(point.net, expectedPoint.net)
      );
    })
  );
}

function sameMaraLane(
  attempt: DuelAttempt,
  side: "player" | "rival",
  expected: ReturnType<typeof simulateMaraLane>,
): boolean {
  const prefix = side === "player" ? "player" : "rival";
  const timeline = attempt[`${prefix}Timeline`];
  return (
    sameTimeline(timeline, expected.timeline) &&
    closeEnough(attempt[`${prefix}Duration`], expected.duration) &&
    attempt[`${prefix}Attempts`] === expected.attempts &&
    attempt[`${prefix}Successes`] === expected.successes &&
    closeEnough(attempt[`${prefix}Gross`], expected.gross) &&
    closeEnough(attempt[`${prefix}Cost`], expected.totalCost) &&
    closeEnough(attempt[`${prefix}Metric`], expected.score) &&
    (side === "player"
      ? attempt.maraPlayerGoalMet === expected.goalMet &&
        attempt.maraPlayerDeadlineMissed === expected.deadlineMissed &&
        attempt.maraPlayerRecoveredFailures === expected.recoveredFailures &&
        attempt.maraPlayerRiskReason === expected.riskReason
      : attempt.maraRivalGoalMet === expected.goalMet &&
        attempt.maraRivalDeadlineMissed === expected.deadlineMissed &&
        attempt.maraRivalRecoveredFailures === expected.recoveredFailures &&
        attempt.maraRivalRiskReason === expected.riskReason) &&
    (side === "player"
      ? JSON.stringify(attempt.maraPlayerFailures) ===
        JSON.stringify(expected.failures)
      : JSON.stringify(attempt.maraRivalFailures) ===
        JSON.stringify(expected.failures))
  );
}

function canonicalMaraAttempt(attempt: DuelAttempt): boolean {
  if (
    attempt.rival !== "mara" ||
    !levels.includes(attempt.level) ||
    !validBuild(attempt.build) ||
    !validMaraPolicy(attempt.maraPolicy) ||
    !validMaraMetrics(attempt.maraPlayerMetrics) ||
    !validMaraMetrics(attempt.maraRivalMetrics) ||
    !Array.isArray(attempt.maraPlayerFailures) ||
    !attempt.maraPlayerFailures.every(validMaraFailure) ||
    !Array.isArray(attempt.maraRivalFailures) ||
    !attempt.maraRivalFailures.every(validMaraFailure)
  )
    return false;
  const rule = maraRule(attempt.level);
  const conditions = maraConditions(attempt.level);
  const expectedWorkloads = maraWorkloadIds(attempt.level);
  const playerWorkloads = attempt.maraPlayerMetrics.map(
    (metric) => metric.workloadId,
  );
  const rivalWorkloads = attempt.maraRivalMetrics.map(
    (metric) => metric.workloadId,
  );
  if (
    attempt.maraRuleId !== rule.id ||
    attempt.maraDeadlineSeconds !== rule.deadlineSeconds ||
    JSON.stringify(attempt.conditions) !== JSON.stringify(conditions) ||
    !closeEnough(attempt.quote, rule.quote) ||
    expectedWorkloads.some(
      (workloadId) => !playerWorkloads.includes(workloadId),
    ) ||
    expectedWorkloads.some(
      (workloadId) => !rivalWorkloads.includes(workloadId),
    ) ||
    playerWorkloads.length !== expectedWorkloads.length ||
    rivalWorkloads.length !== expectedWorkloads.length
  )
    return false;
  const playerLane = simulateMaraLane({
    rule,
    conditions,
    metrics: attempt.maraPlayerMetrics,
    policy: attempt.maraPolicy,
    seasonEffects: attempt.seasonEffects,
  });
  const rivalLane = simulateMaraLane({
    rule,
    conditions,
    metrics: attempt.maraRivalMetrics,
    policy: maraRivalPolicy(attempt.level),
    rival: true,
    seasonEffects: attempt.seasonEffects,
  });
  const expectedOutcome: DuelOutcome = maraOutcome(playerLane, rivalLane);
  return (
    sameMaraLane(attempt, "player", playerLane) &&
    sameMaraLane(attempt, "rival", rivalLane) &&
    attempt.playerRate ===
      round(
        attempt.maraPlayerMetrics.find(
          (metric) => metric.workloadId === "interactive-chat",
        )?.rate ?? attempt.playerRate,
      ) &&
    attempt.rivalRate ===
      round(
        attempt.maraRivalMetrics.find(
          (metric) => metric.workloadId === "interactive-chat",
        )?.rate ?? attempt.rivalRate,
      ) &&
    attempt.playerReliability >= 0 &&
    attempt.rivalReliability >= 0 &&
    attempt.maraPlayerCompleted === playerLane.completed &&
    attempt.maraRivalCompleted === rivalLane.completed &&
    attempt.maraPlayerDisqualified === playerLane.disqualified &&
    attempt.maraRivalDisqualified === rivalLane.disqualified &&
    closeEnough(attempt.maraPlayerRisk ?? Number.NaN, playerLane.risk) &&
    closeEnough(attempt.maraRivalRisk ?? Number.NaN, rivalLane.risk) &&
    (attempt.outcome === null || attempt.outcome === expectedOutcome)
  );
}

function attemptFingerprint(value: object): string | null {
  try {
    const fingerprint = JSON.stringify(value);
    return typeof fingerprint === "string" ? fingerprint : null;
  } catch {
    return null;
  }
}

function sameIvoLane(
  attempt: DuelAttempt,
  side: "player" | "rival",
  expected: ReturnType<typeof simulateIvoLane>,
): boolean {
  const prefix = side === "player" ? "player" : "rival";
  const timeline = attempt[`${prefix}Timeline`];
  return (
    sameTimeline(timeline, expected.timeline) &&
    closeEnough(attempt[`${prefix}Duration`], expected.duration) &&
    attempt[`${prefix}Attempts`] === expected.attempts &&
    attempt[`${prefix}Successes`] === expected.successes &&
    closeEnough(attempt[`${prefix}Gross`], expected.gross) &&
    closeEnough(attempt[`${prefix}Cost`], expected.totalCost) &&
    closeEnough(attempt[`${prefix}Metric`], expected.net) &&
    closeEnough(attempt[`${prefix}Rate`], expected.rate) &&
    closeEnough(attempt[`${prefix}Reliability`], expected.reliability)
  );
}

function canonicalIvoAttempt(attempt: DuelAttempt): boolean {
  if (
    attempt.rival !== "ivo" ||
    !levels.includes(attempt.level) ||
    !validBuild(attempt.build) ||
    !validBuild(attempt.rivalBuild)
  )
    return false;
  const conditions = ivoConditions(attempt.level);
  const quotes = ivoQuotes(conditions);
  if (
    JSON.stringify(attempt.conditions) !== JSON.stringify(conditions) ||
    JSON.stringify(attempt.quotes) !== JSON.stringify(quotes) ||
    !closeEnough(attempt.quote, quotes[0] ?? 0)
  )
    return false;
  const canonicalRivalBuild = ivoRivalBuild(attempt.build, attempt.level);
  if (!sameBuildSnapshot(attempt.rivalBuild, canonicalRivalBuild)) return false;

  const state = canonicalIvoState();
  const playerProjection = ivoBudgetProjection(
    state,
    attempt.level,
    attempt.build,
    attempt.seasonEffects,
  );
  const rivalProjection = ivoBudgetProjection(
    state,
    attempt.level,
    attempt.rivalBuild,
    attempt.seasonEffects,
  );
  if (!playerProjection.eligible || !rivalProjection.eligible) return false;

  const playerLane = simulateIvoLane({
    state,
    build: attempt.build,
    conditions,
    quotes,
    prepBonus: 0,
    rival: false,
    seasonEffects: attempt.seasonEffects,
  });
  const rivalLane = simulateIvoLane({
    state,
    build: attempt.rivalBuild,
    conditions,
    quotes,
    prepBonus: 0,
    rival: true,
    seasonEffects: attempt.seasonEffects,
  });
  if (
    attempt.budget !== playerProjection.rule.budget ||
    attempt.constraintKind !== playerProjection.rule.kind ||
    !closeEnough(attempt.playerSpend ?? Number.NaN, playerProjection.spend) ||
    !closeEnough(attempt.rivalSpend ?? Number.NaN, rivalProjection.spend) ||
    !sameIvoLane(attempt, "player", playerLane) ||
    !sameIvoLane(attempt, "rival", rivalLane) ||
    attempt.bottleneck !== playerLane.bottleneck
  )
    return false;
  if (attempt.outcome !== null) {
    const margin = attempt.playerMetric - attempt.rivalMetric;
    const expectedOutcome =
      Math.abs(margin) < DUEL_TIE_EPSILON
        ? "tied"
        : margin > 0
          ? "won"
          : "lost";
    if (attempt.outcome !== expectedOutcome) return false;
  }
  return true;
}

function validAttempt(value: unknown): value is DuelAttempt {
  if (typeof value !== "object" || value === null) return false;
  const fingerprint = attemptFingerprint(value);
  if (fingerprint === null) return false;
  const cached = validAttemptCache.get(value);
  if (cached?.fingerprint === fingerprint) return cached.valid;
  const attempt = value as DuelAttempt;
  const safeLevel = levels.includes(attempt.level) ? attempt.level : 1;
  const ivoRule = validBuild(attempt.build)
    ? ivoBudgetProjection(
        canonicalIvoState(),
        safeLevel,
        attempt.build,
        attempt.seasonEffects,
      ).rule
    : ivoBudgetRule(safeLevel);
  const playerBuildCost = validBuild(attempt.build)
    ? ivoBuildCost(attempt.build)
    : Number.POSITIVE_INFINITY;
  const rivalBuildCost = validBuild(attempt.rivalBuild)
    ? ivoBuildCost(attempt.rivalBuild)
    : Number.POSITIVE_INFINITY;
  const playerWatts = validBuild(attempt.build)
    ? (findHardware(attempt.build.hardwareId)?.watts ??
        Number.POSITIVE_INFINITY) *
      (attempt.build.computeAllocation / 100)
    : Number.POSITIVE_INFINITY;
  const rivalWatts = validBuild(attempt.rivalBuild)
    ? (findHardware(attempt.rivalBuild.hardwareId)?.watts ??
        Number.POSITIVE_INFINITY) *
      (attempt.rivalBuild.computeAllocation / 100)
    : Number.POSITIVE_INFINITY;
  const ivoMetadataValid =
    attempt.rival !== "ivo" ||
    (finite(attempt.budget) &&
      attempt.budget === ivoRule.budget &&
      finite(attempt.playerSpend) &&
      attempt.playerSpend >= 0 &&
      attempt.playerSpend <= attempt.budget &&
      Math.abs(attempt.playerSpend - playerBuildCost) < 0.001 &&
      finite(attempt.rivalSpend) &&
      attempt.rivalSpend >= 0 &&
      attempt.rivalSpend <= attempt.budget &&
      Math.abs(attempt.rivalSpend - rivalBuildCost) < 0.001 &&
      validBuild(attempt.rivalBuild) &&
      attempt.constraintKind === ivoRule.kind &&
      attempt.playerPrepBonus === 0 &&
      (ivoRule.maxWatts === undefined ||
        (playerWatts < ivoRule.maxWatts && rivalWatts < ivoRule.maxWatts)) &&
      (ivoRule.maxProcessingModules === undefined ||
        (ivoProcessingModuleCount(attempt.build) <=
          ivoRule.maxProcessingModules &&
          ivoProcessingModuleCount(attempt.rivalBuild) <=
            ivoRule.maxProcessingModules)) &&
      (ivoRule.minReliability === undefined ||
        (attempt.playerReliability >= ivoRule.minReliability &&
          attempt.rivalReliability >= ivoRule.minReliability)) &&
      (!attempt.quotes ||
        (attempt.quotes.length === DUEL_JOB_COUNT &&
          attempt.quotes.every((quote) => finite(quote) && quote >= 0))) &&
      attempt.conditions.every((condition) =>
        ivoRule.workloads.includes(condition.workloadId ?? ""),
      ) &&
      (attempt.level !== 5 ||
        new Set(attempt.conditions.map((condition) => condition.workloadId))
          .size === ivoRule.workloads.length));
  const maraMetadataValid =
    attempt.rival !== "mara" || canonicalMaraAttempt(attempt);
  const valid =
    (attempt.rival === "oren" ||
      attempt.rival === "sana" ||
      attempt.rival === "ivo" ||
      attempt.rival === "mara") &&
    levels.includes(attempt.level) &&
    validBuild(attempt.build) &&
    attempt.workloadId === duelDefinition(attempt.rival).workloadId &&
    finite(attempt.playerMetric) &&
    finite(attempt.rivalMetric) &&
    finite(attempt.playerRate) &&
    finite(attempt.rivalRate) &&
    finite(attempt.playerReliability) &&
    finite(attempt.rivalReliability) &&
    attempt.playerRate >= 0 &&
    attempt.rivalRate >= 0 &&
    attempt.playerReliability >= 0 &&
    attempt.playerReliability <= 1 &&
    attempt.rivalReliability >= 0 &&
    attempt.rivalReliability <= 1 &&
    finite(attempt.playerPrepBonus) &&
    attempt.playerPrepBonus >= 0 &&
    attempt.playerPrepBonus <= DUEL_REWARD_CAP &&
    (attempt.seasonEffects === undefined ||
      validSeasonEffects(attempt.seasonEffects)) &&
    (attempt.championship === undefined ||
      typeof attempt.championship === "boolean") &&
    finite(attempt.quote) &&
    attempt.quote >= 0 &&
    validConditions(attempt.conditions) &&
    validTimeline(attempt.playerTimeline) &&
    validTimeline(attempt.rivalTimeline) &&
    finite(attempt.playerDuration) &&
    finite(attempt.rivalDuration) &&
    attempt.playerDuration >= 0 &&
    attempt.rivalDuration >= 0 &&
    nonNegativeInteger(attempt.playerAttempts) &&
    nonNegativeInteger(attempt.rivalAttempts) &&
    nonNegativeInteger(attempt.playerSuccesses) &&
    nonNegativeInteger(attempt.rivalSuccesses) &&
    finite(attempt.playerGross) &&
    finite(attempt.rivalGross) &&
    finite(attempt.playerCost) &&
    finite(attempt.rivalCost) &&
    attempt.playerCost >= 0 &&
    attempt.rivalCost >= 0 &&
    typeof attempt.bottleneck === "string" &&
    attempt.bottleneck.length > 0 &&
    finite(attempt.startedAt) &&
    (attempt.outcome === null
      ? attempt.finishedAt === null
      : finite(attempt.finishedAt)) &&
    (attempt.outcome === null ||
      attempt.outcome === "won" ||
      attempt.outcome === "lost" ||
      attempt.outcome === "tied") &&
    timelineMatchesTotals(
      attempt.playerTimeline,
      attempt.playerAttempts,
      attempt.playerSuccesses,
      attempt.playerDuration,
      attempt.playerGross,
      attempt.playerCost,
    ) &&
    timelineMatchesTotals(
      attempt.rivalTimeline,
      attempt.rivalAttempts,
      attempt.rivalSuccesses,
      attempt.rivalDuration,
      attempt.rivalGross,
      attempt.rivalCost,
    ) &&
    (attempt.rival === "oren"
      ? attempt.playerMetric === attempt.playerSuccesses &&
        attempt.rivalMetric === attempt.rivalSuccesses &&
        attempt.playerSuccesses === DUEL_JOB_COUNT &&
        attempt.rivalSuccesses === DUEL_JOB_COUNT &&
        attempt.playerAttempts >= DUEL_JOB_COUNT &&
        attempt.rivalAttempts >= DUEL_JOB_COUNT
      : attempt.rival === "mara"
        ? finite(attempt.playerMetric) && finite(attempt.rivalMetric)
        : Math.abs(
            attempt.playerMetric - (attempt.playerGross - attempt.playerCost),
          ) < 0.0001 &&
          Math.abs(
            attempt.rivalMetric - (attempt.rivalGross - attempt.rivalCost),
          ) < 0.0001 &&
          attempt.playerAttempts === DUEL_JOB_COUNT &&
          attempt.rivalAttempts === DUEL_JOB_COUNT) &&
    ivoMetadataValid &&
    (attempt.rival !== "ivo" || canonicalIvoAttempt(attempt)) &&
    maraMetadataValid;
  validAttemptCache.set(value, { fingerprint, valid });
  return valid;
}

function resultMatchesAttempt(
  result: DuelResult,
  attempt: DuelAttempt,
): boolean {
  return (
    result.rival === attempt.rival &&
    result.level === attempt.level &&
    result.outcome === attempt.outcome &&
    result.playerMetric === attempt.playerMetric &&
    result.rivalMetric === attempt.rivalMetric &&
    result.finishedAt === attempt.finishedAt &&
    result.margin === round(duelMargin(attempt)) &&
    result.quote === attempt.quote &&
    JSON.stringify(result.conditions) === JSON.stringify(attempt.conditions) &&
    (result.build === undefined ||
      JSON.stringify(result.build) === JSON.stringify(attempt.build))
  );
}

function validClearedLevels(value: unknown): value is DuelLevel[] {
  if (!Array.isArray(value) || value.length > levels.length) return false;
  const unique = Array.from(new Set(value as DuelLevel[])).sort(
    (a, b) => a - b,
  );
  return unique.every(
    (level, index) => levels.includes(level) && level === index + 1,
  );
}

function validResult(value: unknown): value is DuelResult {
  if (typeof value !== "object" || value === null) return false;
  const result = value as DuelResult;
  return (
    (result.rival === "oren" ||
      result.rival === "sana" ||
      result.rival === "ivo" ||
      result.rival === "mara") &&
    levels.includes(result.level) &&
    (result.outcome === "won" ||
      result.outcome === "lost" ||
      result.outcome === "tied") &&
    finite(result.playerMetric) &&
    finite(result.rivalMetric) &&
    finite(result.margin) &&
    finite(result.finishedAt) &&
    (result.build === undefined || validBuild(result.build)) &&
    (result.attempt === undefined ||
      (validAttempt(result.attempt) &&
        result.quote !== undefined &&
        result.conditions !== undefined &&
        resultMatchesAttempt(result, result.attempt))) &&
    ((result.quote === undefined && result.conditions === undefined) ||
      (finite(result.quote) &&
        result.quote >= 0 &&
        validConditions(result.conditions)))
  );
}

function validMemoryEnvelope(value: unknown): value is DuelMemory {
  if (typeof value !== "object" || value === null) return false;
  const memory = value as DuelMemory;
  return (
    memory.version === 1 &&
    typeof memory.wins === "object" &&
    typeof memory.clearedLevels === "object" &&
    typeof memory.trophies === "object" &&
    nonNegativeInteger(memory.rivalryPoints) &&
    memory.rivalryPoints <= 10 &&
    Array.isArray(memory.results) &&
    memory.results.length <= 50 &&
    (memory.stats === undefined || validRivalStatsEnvelope(memory.stats)) &&
    Array.isArray(memory.clearedLevels?.oren) &&
    Array.isArray(memory.clearedLevels?.sana) &&
    Array.isArray(memory.clearedLevels?.ivo) &&
    Array.isArray(memory.clearedLevels?.mara) &&
    rivalIds.every(
      (id) =>
        nonNegativeInteger(memory.wins?.[id]) &&
        memory.wins[id] <= 5 &&
        nonNegativeInteger(memory.trophies?.[id]) &&
        memory.trophies[id] <= 5,
    ) &&
    validClearedLevels(memory.clearedLevels.oren) &&
    validClearedLevels(memory.clearedLevels.sana) &&
    validClearedLevels(memory.clearedLevels.ivo) &&
    validClearedLevels(memory.clearedLevels.mara)
  );
}

function normalizedResults(results: readonly DuelResult[]): DuelResult[] {
  const seen = new Set<string>();
  return results.filter((result) => {
    const key = JSON.stringify([
      result.rival,
      result.level,
      result.outcome,
      result.finishedAt,
      result.margin,
      result.quote,
      result.conditions,
    ]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function applyResultToRivalStats(
  previous: DuelRivalStats,
  result: Pick<DuelResult, "outcome" | "margin">,
): DuelRivalStats {
  return {
    wins: previous.wins + (result.outcome === "won" ? 1 : 0),
    losses: previous.losses + (result.outcome === "lost" ? 1 : 0),
    ties: previous.ties + (result.outcome === "tied" ? 1 : 0),
    currentStreak: result.outcome === "won" ? previous.currentStreak + 1 : 0,
    bestWinMargin:
      result.outcome === "won"
        ? Math.max(previous.bestWinMargin ?? 0, result.margin)
        : previous.bestWinMargin,
  };
}

function statsFromResults(
  results: readonly DuelResult[],
): Record<DuelRivalId, DuelRivalStats> {
  const stats: Record<DuelRivalId, DuelRivalStats> = {
    oren: createInitialRivalStats(),
    sana: createInitialRivalStats(),
    ivo: createInitialRivalStats(),
    mara: createInitialRivalStats(),
  };
  for (const result of results) {
    stats[result.rival] = applyResultToRivalStats(stats[result.rival], result);
  }
  return stats;
}

function validSavedActive(
  active: unknown,
  results: readonly DuelResult[],
  clearedLevels: DuelMemory["clearedLevels"],
): active is DuelAttempt {
  if (!validAttempt(active)) return false;
  if (active.outcome === null) return true;
  if (
    active.outcome === "won" &&
    !clearedLevels[active.rival].includes(active.level)
  )
    return false;
  const margin = round(duelMargin(active));
  return results.some(
    (result) =>
      result.rival === active.rival &&
      result.level === active.level &&
      result.outcome === active.outcome &&
      result.finishedAt === active.finishedAt &&
      result.playerMetric === active.playerMetric &&
      result.rivalMetric === active.rivalMetric &&
      result.quote === active.quote &&
      result.margin === margin &&
      JSON.stringify(result.conditions) === JSON.stringify(active.conditions) &&
      // A finished active is only resumable when it is the exact immutable
      // attempt that produced the persisted result. Summary fields alone can
      // survive a hand-edited build/timeline and make the analysis dishonest.
      result.attempt !== undefined &&
      JSON.stringify(result.attempt) === JSON.stringify(active),
  );
}

function normalizeLoadedMemory(parsed: DuelMemory): DuelMemory {
  const orenLevels = [...new Set(parsed.clearedLevels.oren)].sort(
    (a, b) => a - b,
  );
  const sanaLevels = [...new Set(parsed.clearedLevels.sana)].sort(
    (a, b) => a - b,
  );
  const ivoLevels = [...new Set(parsed.clearedLevels.ivo)].sort(
    (a, b) => a - b,
  );
  const maraLevels = [...new Set(parsed.clearedLevels.mara)].sort(
    (a, b) => a - b,
  );
  // Cleared levels are the canonical trophy ledger. Re-deriving counters here
  // removes duplicate trophy claims and keeps unlocks/rewards coherent after a
  // hand-edited or interrupted local save.
  const wins = {
    oren: orenLevels.length,
    sana: sanaLevels.length,
    ivo: ivoLevels.length,
    mara: maraLevels.length,
  };
  const trophies = {
    oren: orenLevels.length,
    sana: sanaLevels.length,
    ivo: ivoLevels.length,
    mara: maraLevels.length,
  };
  const results = normalizedResults(parsed.results.filter(validResult)).slice(
    -50,
  );
  const stats = parsed.stats
    ? {
        oren: { ...parsed.stats.oren },
        sana: { ...parsed.stats.sana },
        ivo: { ...parsed.stats.ivo },
        mara: { ...parsed.stats.mara },
      }
    : statsFromResults(results);
  const clearedLevels = {
    oren: orenLevels,
    sana: sanaLevels,
    ivo: ivoLevels,
    mara: maraLevels,
  };
  const rivalryPoints = Math.min(DUEL_TOTAL_REWARDS, wins.oren + wins.sana);
  return {
    version: 1,
    wins,
    clearedLevels,
    trophies,
    rivalryPoints,
    results,
    active: validSavedActive(parsed.active, results, clearedLevels)
      ? parsed.active
      : null,
    stats,
  };
}

/**
 * Saved v1 memories from before timelines are still useful for trophies/history.
 * An old or malformed active run is discarded; it is unsafe to resume a race
 * without its locked conditions and opponent lane.
 */
export function loadDuelMemory(): DuelMemory {
  if (typeof window === "undefined") return createInitialDuelMemory();
  try {
    const raw = window.localStorage.getItem(DUEL_STORAGE_KEY);
    if (!raw) return createInitialDuelMemory();
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null)
      return createInitialDuelMemory();
    const legacy = parsed as Record<string, unknown>;
    const wins = legacy.wins as Record<string, unknown> | undefined;
    const clearedLevels = legacy.clearedLevels as
      | Record<string, unknown>
      | undefined;
    const trophies = legacy.trophies as Record<string, unknown> | undefined;
    const stats = legacy.stats as Record<string, unknown> | undefined;
    const migrated = {
      ...legacy,
      wins: { ...wins, ivo: wins?.ivo ?? 0, mara: wins?.mara ?? 0 },
      clearedLevels: {
        ...clearedLevels,
        ivo: clearedLevels?.ivo ?? [],
        mara: clearedLevels?.mara ?? [],
      },
      trophies: {
        ...trophies,
        ivo: trophies?.ivo ?? 0,
        mara: trophies?.mara ?? 0,
      },
      stats: stats
        ? {
            ...stats,
            ivo: stats.ivo ?? createInitialRivalStats(),
            mara: stats.mara ?? createInitialRivalStats(),
          }
        : undefined,
    };
    if (!validMemoryEnvelope(migrated)) return createInitialDuelMemory();
    return normalizeLoadedMemory(migrated);
  } catch {
    return createInitialDuelMemory();
  }
}

export function persistDuelMemory(memory: DuelMemory): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(DUEL_STORAGE_KEY, JSON.stringify(memory));
  } catch {
    // A duel is guidance and recognition. A full localStorage must not affect
    // the simulation or block ordinary Career work.
  }
}

export function duelUnlocked(
  memory: DuelMemory,
  rival: DuelRivalId,
  level: DuelLevel,
): boolean {
  if (!rivalIds.includes(rival) || !levels.includes(level)) return false;
  const definition = duelDefinition(rival);
  if (level === 1) return true;
  return memory.wins[rival] >= definition.unlockWins + level - 1;
}

export function duelBuildBenchmark(
  state: SimulationState,
  rival: DuelRivalId,
  level: DuelLevel,
  build: BuildSnapshot = currentBuildSnapshot(state),
): {
  definition: DuelDefinition;
  benchmark: BuildBenchmark;
  eligible: boolean;
  reason: string;
} {
  if (!rivalIds.includes(rival) || !levels.includes(level)) {
    const definition = DUEL_DEFINITIONS[0]!;
    return {
      definition,
      benchmark: benchmarkBuild(state, build),
      eligible: false,
      reason: "The selected duel is unavailable.",
    };
  }
  const definition = duelDefinition(rival);
  if (rival === "ivo") {
    const projection = ivoBudgetProjection(state, level, build);
    return {
      definition,
      benchmark: projection.benchmark,
      eligible: projection.eligible,
      reason: projection.reason,
    };
  }
  if (rival === "mara") {
    const workloadIds = maraWorkloadIds(level);
    const benchmarks = workloadIds.map((workloadId) =>
      benchmarkBuild(state, build, {
        workloadId,
        horizonMinutes: DUEL_JOB_COUNT,
      }),
    );
    const unavailable = benchmarks.find(
      (benchmark) =>
        !state.unlockedWorkloadIds.includes(benchmark.workloadId) ||
        !benchmark.projectionAvailable ||
        benchmark.guaranteedFailure ||
        benchmark.capacityFailure,
    );
    return {
      definition,
      benchmark: benchmarks[0] ?? benchmarkBuild(state, build),
      eligible: unavailable === undefined,
      reason:
        unavailable === undefined
          ? "Ready for a deterministic reliability trial."
          : !state.unlockedWorkloadIds.includes(unavailable.workloadId)
            ? `${findWorkload(unavailable.workloadId)?.name ?? unavailable.workloadId} is locked for this trial.`
            : `${findWorkload(unavailable.workloadId)?.name ?? unavailable.workloadId} cannot complete safely with this build.`,
    };
  }
  const workload = findWorkload(definition.workloadId);
  const eligibility = buildEligibility(state, build);
  if (!workload) {
    return {
      definition,
      benchmark: benchmarkBuild(state, build, {
        workloadId: definition.workloadId,
      }),
      eligible: false,
      reason: "The duel workload is unavailable.",
    };
  }
  if (!state.unlockedWorkloadIds.includes(definition.workloadId)) {
    return {
      definition,
      benchmark: benchmarkBuild(state, build, {
        workloadId: definition.workloadId,
      }),
      eligible: false,
      reason: `${workload.name} is locked in this run.`,
    };
  }
  if (!eligibility.eligible) {
    return {
      definition,
      benchmark: benchmarkBuild(state, build),
      eligible: false,
      reason: eligibility.reason,
    };
  }
  const benchmark = benchmarkBuild(state, build, {
    workloadId: definition.workloadId,
    // A duel is exactly twenty jobs; this horizon only supplies a stable quote
    // and is never used as the result metric.
    horizonMinutes: 20,
  });
  return {
    definition,
    benchmark,
    eligible: benchmark.projectionAvailable && !benchmark.guaranteedFailure,
    reason:
      benchmark.projectionAvailable && !benchmark.guaranteedFailure
        ? "Ready for a fair duel using this build."
        : "This build cannot complete the duel workload safely.",
  };
}

function maraWorkloadIds(level: DuelLevel): readonly string[] {
  return level === 5
    ? ["interactive-chat", "batch-classification", "long-document"]
    : ["interactive-chat"];
}

export function maraBuildMetrics(
  state: SimulationState,
  build: BuildSnapshot,
  level: DuelLevel,
): MaraWorkloadMetric[] {
  return maraWorkloadIds(level).map((workloadId) => {
    const benchmark = benchmarkBuild(state, build, {
      workloadId,
      horizonMinutes: DUEL_JOB_COUNT,
    });
    return {
      workloadId,
      rate: round(benchmark.metrics?.throughputPerMinute ?? 0.05),
      reliability: round(benchmark.metrics?.reliability ?? 0),
      cost: round(benchmark.metrics?.operatingCost ?? 0),
    };
  });
}

function maraRivalMetrics(level: DuelLevel): MaraWorkloadMetric[] {
  const definition = duelDefinition("mara");
  const baseRate = definition.rivalRates[level - 1]!;
  const baseReliability = definition.rivalReliabilities[level - 1]!;
  const baseCost = definition.rivalCosts[level - 1]!;
  return maraWorkloadIds(level).map((workloadId) => {
    const factor =
      workloadId === "long-document"
        ? 0.72
        : workloadId === "batch-classification"
          ? 0.86
          : 1;
    return {
      workloadId,
      rate: round(baseRate * factor),
      reliability: round(
        Math.max(0.01, baseReliability - (factor < 1 ? 0.025 : 0)),
      ),
      cost: round(baseCost * (factor < 1 ? 1.15 : 1)),
    };
  });
}

/** The same deterministic conditions are replayed by both lanes. */
export function duelConditions(level: DuelLevel): readonly DuelJobCondition[] {
  const base = [
    0.72, 0.77, 0.83, 0.74, 0.86, 0.79, 0.88, 0.766, 0.81, 0.73, 0.85, 0.8,
    0.89, 0.75, 0.84, 0.78, 0.87, 0.71, 0.82, 0.894,
  ];
  return base.map((difficulty, index) => ({
    index,
    difficulty: Number((difficulty + (level - 1) * 0.01).toFixed(3)),
  }));
}

const IVO_MIXED_WORKLOADS = [
  "interactive-chat",
  "batch-classification",
  "long-document",
] as const;

const IVO_MIXED_QUOTES: Record<(typeof IVO_MIXED_WORKLOADS)[number], number> = {
  "interactive-chat": 1.4,
  "batch-classification": 2,
  "long-document": 2.2,
};

function ivoConditions(level: DuelLevel): readonly DuelJobCondition[] {
  const base = duelConditions(level);
  const challengeLift = level === 3 || level === 4 ? 0.04 : 0;
  const workloadsForRound =
    level === 5
      ? base.map(
          (_, index) =>
            IVO_MIXED_WORKLOADS[index % IVO_MIXED_WORKLOADS.length]!,
        )
      : base.map(() => "interactive-chat");
  return base.map((condition, index) => ({
    ...condition,
    difficulty: Number((condition.difficulty + challengeLift).toFixed(3)),
    workloadId: workloadsForRound[index],
  }));
}

function ivoQuotes(conditions: readonly DuelJobCondition[]): readonly number[] {
  return conditions.map(
    (condition) =>
      IVO_MIXED_QUOTES[
        (condition.workloadId ??
          "interactive-chat") as keyof typeof IVO_MIXED_QUOTES
      ] ?? IVO_MIXED_QUOTES["interactive-chat"],
  );
}

function ivoEstimateForBuild(
  level: DuelLevel,
  benchmarks: readonly BuildBenchmark[],
): readonly IvoWorkloadEstimate[] {
  const conditions = ivoConditions(level);
  const quotes = ivoQuotes(conditions);
  const byWorkload = new Map(
    benchmarks.map((benchmark) => [benchmark.workloadId, benchmark]),
  );
  const totals = new Map<string, { gross: number; cost: number }>();
  for (let index = 0; index < conditions.length; index += 1) {
    const workloadId = conditions[index]?.workloadId ?? "interactive-chat";
    const benchmark = byWorkload.get(workloadId);
    const metrics = benchmark?.metrics;
    const success = Boolean(
      metrics &&
        !benchmark?.guaranteedFailure &&
        !benchmark?.capacityFailure &&
        metrics.reliability >= (conditions[index]?.difficulty ?? 1),
    );
    const entry = totals.get(workloadId) ?? { gross: 0, cost: 0 };
    entry.gross += success ? (quotes[index] ?? 0) : 0;
    entry.cost += metrics?.operatingCost ?? 0;
    totals.set(workloadId, entry);
  }
  return [...totals.entries()].map(([workloadId, totalsForWorkload]) => ({
    workloadId,
    gross: Number(totalsForWorkload.gross.toFixed(2)),
    cost: Number(totalsForWorkload.cost.toFixed(2)),
    net: Number((totalsForWorkload.gross - totalsForWorkload.cost).toFixed(2)),
  }));
}

function ivoRivalBuild(
  template: BuildSnapshot,
  level: DuelLevel,
): BuildSnapshot {
  const loadout = [
    {
      hardwareId: "used-gpu",
      prepare: "basic-cleaner",
      runtime: "batch-runtime",
      verify: "smoke-check",
      sink: "fast-export",
    },
    {
      hardwareId: "bedroom-cpu",
      prepare: "basic-cleaner",
      runtime: "cup-bracket-replay",
      verify: "smoke-check",
      sink: "resilient-delivery",
    },
    {
      hardwareId: "bedroom-cpu",
      prepare: "basic-cleaner",
      runtime: "cup-bracket-replay",
      verify: "smoke-check",
      sink: "delivery-gate",
    },
    {
      hardwareId: "bedroom-cpu",
      prepare: "cup-bracket-replay",
      runtime: "smoke-check",
      verify: "trace-eval",
      sink: "delivery-gate",
    },
    {
      hardwareId: "workstation-gpu",
      prepare: "robust-eval",
      runtime: "batch-runtime",
      verify: "cup-trace-harness",
      sink: "fast-export",
    },
  ][level - 1]!;
  const moduleBySlot: Record<string, string> = {
    source: "request-buffer",
    prepare: loadout.prepare,
    runtime: loadout.runtime,
    verify: loadout.verify,
    sink: loadout.sink,
  };
  const starterSlotIds = ["source", "prepare", "runtime", "verify", "sink"];
  return {
    ...template,
    hardwareId: loadout.hardwareId,
    workloadId: "interactive-chat",
    slots: starterSlotIds.map((slotId) => ({
      slotId,
      moduleId: moduleBySlot[slotId] ?? null,
    })),
    branchEnabled: false,
    computeAllocation: 80,
    memoryReserve: 10,
    activeExpansionId: null,
    modelTierId: "lantern-3b",
    quantization: "q4",
    careerSpecialization: null,
  };
}

function round(value: number): number {
  return Number(value.toFixed(4));
}

function simulateLane({
  rival,
  jobs,
  rate,
  reliability,
  cost,
  quote,
  conditions,
  failureDelaySeconds,
  seasonEffects,
}: {
  rival: DuelRivalId;
  jobs: number;
  rate: number;
  reliability: number;
  cost: number;
  quote: number;
  conditions: readonly DuelJobCondition[];
  failureDelaySeconds: number;
  seasonEffects?: DuelSeasonEffects;
}): {
  timeline: readonly DuelTimelinePoint[];
  duration: number;
  attempts: number;
  successes: number;
  gross: number;
  totalCost: number;
  net: number;
} {
  const timeline: DuelTimelinePoint[] = [];
  let duration = 0;
  let attempts = 0;
  let successes = 0;
  let gross = 0;
  let totalCost = 0;
  while (
    attempts < DUEL_MAX_ATTEMPTS &&
    (rival === "oren" ? successes < jobs : attempts < jobs)
  ) {
    const condition = conditions[attempts % conditions.length]!;
    attempts += 1;
    const adjustedReliability = Math.min(
      0.999,
      Math.max(0, reliability + seasonReliabilityDelta(seasonEffects)),
    );
    const success = adjustedReliability >= condition.difficulty;
    const baseDuration =
      (60 / Math.max(rate * seasonRateMultiplier(seasonEffects), 0.05)) *
      (1 + condition.difficulty * 0.12);
    duration +=
      baseDuration +
      seasonLatencySeconds(seasonEffects, condition.workloadId) +
      (success ? 0 : failureDelaySeconds);
    if (success) successes += 1;
    const earned = success ? quote : 0;
    const attemptCost = cost * seasonCostMultiplier(seasonEffects);
    gross += earned;
    totalCost += attemptCost;
    timeline.push({
      attempt: attempts,
      success,
      successes,
      elapsedSeconds: round(duration),
      gross: round(gross),
      cost: round(totalCost),
      net: round(gross - totalCost),
    });
  }
  return {
    timeline,
    duration: round(duration),
    attempts,
    successes,
    gross: round(gross),
    totalCost: round(totalCost),
    net: round(gross - totalCost),
  };
}

function simulateIvoLane({
  state,
  build,
  conditions,
  quotes,
  prepBonus,
  rival,
  seasonEffects,
}: {
  state: SimulationState;
  build: BuildSnapshot;
  conditions: readonly DuelJobCondition[];
  quotes: readonly number[];
  prepBonus: number;
  rival: boolean;
  seasonEffects?: DuelSeasonEffects;
}): {
  timeline: readonly DuelTimelinePoint[];
  duration: number;
  attempts: number;
  successes: number;
  gross: number;
  totalCost: number;
  net: number;
  rate: number;
  reliability: number;
  bottleneck: string;
} {
  const loaner = ivoLoanerState(state);
  const timeline: DuelTimelinePoint[] = [];
  const metricsByWorkload = new Map<string, BuildBenchmark>();
  for (const condition of conditions) {
    const workloadId = condition.workloadId ?? "interactive-chat";
    if (!metricsByWorkload.has(workloadId)) {
      metricsByWorkload.set(
        workloadId,
        benchmarkBuild(loaner, build, {
          workloadId,
          horizonMinutes: DUEL_JOB_COUNT,
        }),
      );
    }
  }
  let duration = 0;
  let successes = 0;
  let gross = 0;
  let totalCost = 0;
  for (let index = 0; index < DUEL_JOB_COUNT; index += 1) {
    const condition = conditions[index]!;
    const benchmark = metricsByWorkload.get(
      condition.workloadId ?? "interactive-chat",
    );
    const metrics = benchmark?.metrics;
    const reliability = Math.min(
      0.999,
      Math.max(
        0,
        (metrics?.reliability ?? 0) +
          (rival ? 0 : prepBonus) +
          seasonReliabilityDelta(seasonEffects),
      ),
    );
    const rate = Math.max(
      0.05,
      (metrics?.throughputPerMinute ?? 0.05) *
        seasonRateMultiplier(seasonEffects),
    );
    const cost =
      Math.max(0, metrics?.operatingCost ?? 0) *
      seasonCostMultiplier(seasonEffects);
    const quote =
      quotes[index] ??
      IVO_MIXED_QUOTES[
        (condition.workloadId ??
          "interactive-chat") as keyof typeof IVO_MIXED_QUOTES
      ] ??
      IVO_MIXED_QUOTES["interactive-chat"];
    const success =
      !benchmark?.guaranteedFailure &&
      !benchmark?.capacityFailure &&
      reliability >= condition.difficulty;
    const baseDuration =
      (60 / rate) * (1 + condition.difficulty * 0.12) +
      seasonLatencySeconds(seasonEffects, condition.workloadId) +
      (success ? 0 : 2.4);
    duration += baseDuration;
    if (success) successes += 1;
    gross += success ? quote : 0;
    totalCost += cost;
    timeline.push({
      attempt: index + 1,
      success,
      successes,
      elapsedSeconds: round(duration),
      gross: round(gross),
      cost: round(totalCost),
      net: round(gross - totalCost),
    });
  }
  const lastBenchmark = metricsByWorkload.values().next().value as
    | BuildBenchmark
    | undefined;
  return {
    timeline,
    duration: round(duration),
    attempts: DUEL_JOB_COUNT,
    successes,
    gross: round(gross),
    totalCost: round(totalCost),
    net: round(gross - totalCost),
    rate: round(
      (lastBenchmark?.metrics?.throughputPerMinute ?? 0.05) *
        seasonRateMultiplier(seasonEffects),
    ),
    reliability: round(
      Math.max(
        0,
        (lastBenchmark?.metrics?.reliability ?? 0) +
          seasonReliabilityDelta(seasonEffects),
      ),
    ),
    bottleneck:
      lastBenchmark?.metrics?.dominantBottleneck ?? "balanced pipeline",
  };
}

function startMaraDuel(
  state: SimulationState,
  memory: DuelMemory,
  level: DuelLevel,
  now: number,
  selectedBuild: BuildSnapshot,
  contest?: DuelContestLock,
): { memory: DuelMemory; error: string | null } {
  const rule = maraRule(level);
  const conditions = contest?.conditions ?? maraConditions(level);
  if (contest?.maraPolicy !== undefined && !validMaraPolicy(contest.maraPolicy))
    return { memory, error: "The rematch conditions are unavailable." };
  if (
    contest?.seasonEffects !== undefined &&
    !validSeasonEffects(contest.seasonEffects)
  )
    return { memory, error: "The seasonal conditions are unavailable." };
  const policy = normalizeMaraPolicy(contest?.maraPolicy ?? MARA_POLICIES[1]);
  if (
    JSON.stringify(conditions) !== JSON.stringify(maraConditions(level)) ||
    (contest?.maraRuleId !== undefined && contest.maraRuleId !== rule.id) ||
    (contest?.quote !== undefined && !closeEnough(contest.quote, rule.quote)) ||
    !validConditions(conditions)
  )
    return { memory, error: "The reliability conditions are unavailable." };
  const projected = duelBuildBenchmark(state, "mara", level, selectedBuild);
  if (!projected.eligible) return { memory, error: projected.reason };
  const playerMetrics = maraBuildMetrics(state, selectedBuild, level);
  const rivalMetrics = maraRivalMetrics(level);
  const playerLane = simulateMaraLane({
    rule,
    conditions,
    metrics: playerMetrics,
    policy,
    seasonEffects: contest?.seasonEffects,
  });
  const rivalLane = simulateMaraLane({
    rule,
    conditions,
    metrics: rivalMetrics,
    policy: maraRivalPolicy(level),
    rival: true,
    seasonEffects: contest?.seasonEffects,
  });
  const playerPrimary = playerMetrics[0]!;
  const rivalPrimary = rivalMetrics[0]!;
  const active: DuelAttempt = {
    rival: "mara",
    level,
    build: selectedBuild,
    workloadId: duelDefinition("mara").workloadId,
    playerMetric: playerLane.score,
    rivalMetric: rivalLane.score,
    playerRate: playerPrimary.rate,
    rivalRate: rivalPrimary.rate,
    playerReliability: playerPrimary.reliability,
    rivalReliability: rivalPrimary.reliability,
    playerPrepBonus: 0,
    quote: rule.quote,
    conditions,
    playerTimeline: playerLane.timeline,
    rivalTimeline: rivalLane.timeline,
    playerDuration: playerLane.duration,
    rivalDuration: rivalLane.duration,
    playerAttempts: playerLane.attempts,
    rivalAttempts: rivalLane.attempts,
    playerSuccesses: playerLane.successes,
    rivalSuccesses: rivalLane.successes,
    playerGross: playerLane.gross,
    rivalGross: rivalLane.gross,
    playerCost: playerLane.totalCost,
    rivalCost: rivalLane.totalCost,
    bottleneck:
      projected.benchmark.metrics?.dominantBottleneck ?? "balanced pipeline",
    startedAt: now,
    finishedAt: null,
    outcome: null,
    maraPolicy: policy,
    maraRuleId: rule.id,
    maraDeadlineSeconds: rule.deadlineSeconds,
    maraPlayerCompleted: playerLane.completed,
    maraRivalCompleted: rivalLane.completed,
    maraPlayerDisqualified: playerLane.disqualified,
    maraRivalDisqualified: rivalLane.disqualified,
    maraPlayerGoalMet: playerLane.goalMet,
    maraRivalGoalMet: rivalLane.goalMet,
    maraPlayerDeadlineMissed: playerLane.deadlineMissed,
    maraRivalDeadlineMissed: rivalLane.deadlineMissed,
    maraPlayerRisk: playerLane.risk,
    maraRivalRisk: rivalLane.risk,
    maraPlayerRiskReason: playerLane.riskReason,
    maraRivalRiskReason: rivalLane.riskReason,
    maraPlayerRecoveredFailures: playerLane.recoveredFailures,
    maraRivalRecoveredFailures: rivalLane.recoveredFailures,
    maraPlayerFailures: playerLane.failures,
    maraRivalFailures: rivalLane.failures,
    maraPlayerMetrics: playerMetrics,
    maraRivalMetrics: rivalMetrics,
    championship: contest?.championship,
    seasonEffects: contest?.seasonEffects,
  };
  if (!validAttempt(active)) {
    return {
      memory,
      error: "This reliability policy cannot complete the duel safely.",
    };
  }
  return { memory: { ...memory, active }, error: null };
}

function startIvoDuel(
  state: SimulationState,
  memory: DuelMemory,
  level: DuelLevel,
  now: number,
  selectedBuild: BuildSnapshot,
  contest?: DuelContestLock,
): { memory: DuelMemory; error: string | null } {
  const projection = ivoBudgetProjection(
    state,
    level,
    selectedBuild,
    contest?.seasonEffects,
  );
  if (!projection.eligible) return { memory, error: projection.reason };
  if (
    contest &&
    ((contest.budget !== undefined &&
      contest.budget !== projection.rule.budget) ||
      (contest.constraintKind !== undefined &&
        contest.constraintKind !== projection.rule.kind) ||
      (contest.rivalSpend !== undefined &&
        (!finite(contest.rivalSpend) || contest.rivalSpend < 0)))
  )
    return { memory, error: "The budget conditions are unavailable." };
  const conditions = contest?.conditions ?? ivoConditions(level);
  const quotes = contest?.quotes ?? ivoQuotes(conditions);
  if (
    quotes.length !== DUEL_JOB_COUNT ||
    quotes.some((quote) => !finite(quote) || quote < 0) ||
    !validConditions(conditions)
  )
    return { memory, error: "The budget conditions are unavailable." };
  const rivalBuild = contest?.rivalBuild ?? ivoRivalBuild(selectedBuild, level);
  const rivalProjection = ivoBudgetProjection(
    state,
    level,
    rivalBuild,
    contest?.seasonEffects,
  );
  if (!rivalProjection.eligible)
    return { memory, error: "Ivo's locked build is unavailable." };
  const playerPrepBonus = 0;
  const playerLane = simulateIvoLane({
    state,
    build: selectedBuild,
    conditions,
    quotes,
    prepBonus: playerPrepBonus,
    rival: false,
    seasonEffects: contest?.seasonEffects,
  });
  const rivalLane = simulateIvoLane({
    state,
    build: rivalBuild,
    conditions,
    quotes,
    prepBonus: 0,
    rival: true,
    seasonEffects: contest?.seasonEffects,
  });
  const active: DuelAttempt = {
    rival: "ivo",
    level,
    build: selectedBuild,
    workloadId: duelDefinition("ivo").workloadId,
    playerMetric: playerLane.net,
    rivalMetric: rivalLane.net,
    playerRate: round(playerLane.rate),
    rivalRate: round(rivalLane.rate),
    playerReliability: round(playerLane.reliability),
    rivalReliability: round(rivalLane.reliability),
    playerPrepBonus: round(playerPrepBonus),
    quote: round(quotes[0]!),
    conditions,
    playerTimeline: playerLane.timeline,
    rivalTimeline: rivalLane.timeline,
    playerDuration: playerLane.duration,
    rivalDuration: rivalLane.duration,
    playerAttempts: playerLane.attempts,
    rivalAttempts: rivalLane.attempts,
    playerSuccesses: playerLane.successes,
    rivalSuccesses: rivalLane.successes,
    playerGross: playerLane.gross,
    rivalGross: rivalLane.gross,
    playerCost: playerLane.totalCost,
    rivalCost: rivalLane.totalCost,
    bottleneck: playerLane.bottleneck,
    startedAt: now,
    finishedAt: null,
    outcome: null,
    budget: projection.rule.budget,
    constraintKind: projection.rule.kind,
    playerSpend: projection.spend,
    rivalSpend: rivalProjection.spend,
    rivalBuild,
    quotes,
    championship: contest?.championship,
    seasonEffects: contest?.seasonEffects,
  };
  if (!validAttempt(active))
    return {
      memory,
      error: "This budget build cannot complete the duel safely.",
    };
  return { memory: { ...memory, active }, error: null };
}

export function startDuel(
  state: SimulationState,
  memory: DuelMemory,
  rival: DuelRivalId,
  level: DuelLevel,
  now = Date.now(),
  selectedBuild: BuildSnapshot = currentBuildSnapshot(state),
  contest?: DuelContestLock,
): { memory: DuelMemory; error: string | null } {
  if (!validMemoryEnvelope(memory))
    return { memory, error: "The duel record is unavailable." };
  if (!duelUnlocked(memory, rival, level) && !contest?.championship)
    return { memory, error: "Clear the earlier duel level first." };
  if (memory.active) return { memory, error: "Finish the active duel first." };
  const projected = duelBuildBenchmark(state, rival, level, selectedBuild);
  if (!projected.eligible) return { memory, error: projected.reason };
  const metrics = projected.benchmark.metrics;
  if (!metrics || projected.benchmark.quote === null)
    return { memory, error: "This build has no stable duel projection." };

  if (rival === "mara")
    return startMaraDuel(state, memory, level, now, selectedBuild, contest);

  const definition = projected.definition;
  const levelIndex = level - 1;
  if (
    contest &&
    ((contest.quote !== undefined &&
      (!finite(contest.quote) || contest.quote < 0)) ||
      (contest.conditions !== undefined &&
        !validConditions(contest.conditions)) ||
      (contest.playerPrepBonus !== undefined &&
        (!finite(contest.playerPrepBonus) ||
          contest.playerPrepBonus < 0 ||
          contest.playerPrepBonus > DUEL_REWARD_CAP)) ||
      (contest.seasonEffects !== undefined &&
        !validSeasonEffects(contest.seasonEffects)))
  )
    return { memory, error: "The rematch conditions are unavailable." };
  if (rival === "ivo")
    return startIvoDuel(state, memory, level, now, selectedBuild, contest);
  const conditions = contest?.conditions ?? duelConditions(level);
  const quote = contest?.quote ?? projected.benchmark.quote;
  // Insight is an explicit player-side preparation perk. It never mutates the
  // rival's fixed rate, reliability, cost, quote, or locked condition sequence.
  const playerPrepBonus =
    contest?.playerPrepBonus ??
    Math.min(DUEL_REWARD_CAP, memory.rivalryPoints * DUEL_REWARD_PER_CLEAR);
  const playerReliability = Math.min(
    0.999,
    Math.max(0, metrics.reliability + playerPrepBonus),
  );
  const playerLane = simulateLane({
    rival,
    jobs: definition.jobs,
    rate: Math.max(0.05, metrics.throughputPerMinute),
    reliability: playerReliability,
    cost: metrics.operatingCost,
    quote,
    conditions,
    failureDelaySeconds: definition.failureDelaySeconds[levelIndex]!,
    seasonEffects: contest?.seasonEffects,
  });
  const rivalRate = definition.rivalRates[levelIndex]!;
  const rivalLane = simulateLane({
    rival,
    jobs: definition.jobs,
    rate: rivalRate,
    reliability: definition.rivalReliabilities[levelIndex]!,
    cost: definition.rivalCosts[levelIndex]!,
    quote,
    conditions,
    failureDelaySeconds: definition.failureDelaySeconds[levelIndex]!,
    seasonEffects: contest?.seasonEffects,
  });
  const playerMetric = rival === "oren" ? playerLane.successes : playerLane.net;
  const rivalMetric = rival === "oren" ? rivalLane.successes : rivalLane.net;
  const active: DuelAttempt = {
    rival,
    level,
    build: selectedBuild,
    workloadId: definition.workloadId,
    playerMetric: round(playerMetric),
    rivalMetric: round(rivalMetric),
    playerRate: round(
      metrics.throughputPerMinute *
        seasonRateMultiplier(contest?.seasonEffects),
    ),
    playerReliability: round(
      Math.min(
        0.999,
        Math.max(
          0,
          playerReliability + seasonReliabilityDelta(contest?.seasonEffects),
        ),
      ),
    ),
    rivalRate: round(rivalRate * seasonRateMultiplier(contest?.seasonEffects)),
    rivalReliability: round(
      Math.max(
        0,
        definition.rivalReliabilities[levelIndex]! +
          seasonReliabilityDelta(contest?.seasonEffects),
      ),
    ),
    playerPrepBonus: round(playerPrepBonus),
    quote: round(quote),
    conditions,
    playerTimeline: playerLane.timeline,
    rivalTimeline: rivalLane.timeline,
    playerDuration: playerLane.duration,
    rivalDuration: rivalLane.duration,
    playerAttempts: playerLane.attempts,
    rivalAttempts: rivalLane.attempts,
    playerSuccesses: playerLane.successes,
    rivalSuccesses: rivalLane.successes,
    playerGross: playerLane.gross,
    rivalGross: rivalLane.gross,
    playerCost: playerLane.totalCost,
    rivalCost: rivalLane.totalCost,
    bottleneck: metrics.dominantBottleneck ?? "balanced pipeline",
    startedAt: now,
    finishedAt: null,
    outcome: null,
    championship: contest?.championship,
    seasonEffects: contest?.seasonEffects,
  };
  // Keep impossible races out of memory and the UI. In particular, Oren's
  // success race must reach twenty successes on both lanes within the bounded
  // simulation; the shared validator also protects the Sana net-workload
  // invariant and every timeline/total relationship.
  if (!validAttempt(active)) {
    return {
      memory,
      error: "This build cannot complete the duel safely.",
    };
  }
  return {
    memory: {
      ...memory,
      active,
    },
    error: null,
  };
}

function timelineAt(
  timeline: readonly DuelTimelinePoint[],
  elapsedSeconds: number,
): DuelTimelinePoint | null {
  let latest: DuelTimelinePoint | null = null;
  for (const point of timeline) {
    if (point.elapsedSeconds > elapsedSeconds) break;
    latest = point;
  }
  return latest;
}

export interface DuelProgress {
  elapsed: number;
  player: number;
  rival: number;
  playerAttempts: number;
  rivalAttempts: number;
  playerSuccesses: number;
  rivalSuccesses: number;
  playerNet: number;
  rivalNet: number;
  done: boolean;
}

export function duelProgress(
  attempt: DuelAttempt,
  now = Date.now(),
): DuelProgress {
  const empty: DuelProgress = {
    elapsed: 0,
    player: 0,
    rival: 0,
    playerAttempts: 0,
    rivalAttempts: 0,
    playerSuccesses: 0,
    rivalSuccesses: 0,
    playerNet: 0,
    rivalNet: 0,
    done: false,
  };
  if (!validAttempt(attempt)) return empty;
  const elapsed = Math.min(
    DUEL_RACE_SECONDS,
    Math.max(0, (now - attempt.startedAt) / 1000),
  );
  const raceDuration = Math.max(
    attempt.playerDuration,
    attempt.rivalDuration,
    0.001,
  );
  const simulatedElapsed = (elapsed / DUEL_RACE_SECONDS) * raceDuration;
  const playerPoint = timelineAt(attempt.playerTimeline, simulatedElapsed);
  const rivalPoint = timelineAt(attempt.rivalTimeline, simulatedElapsed);
  const playerSuccesses = playerPoint?.successes ?? 0;
  const rivalSuccesses = rivalPoint?.successes ?? 0;
  const playerNet = playerPoint?.net ?? 0;
  const rivalNet = rivalPoint?.net ?? 0;
  return {
    elapsed,
    player:
      attempt.rival === "oren" || attempt.rival === "mara"
        ? playerSuccesses
        : playerNet,
    rival:
      attempt.rival === "oren" || attempt.rival === "mara"
        ? rivalSuccesses
        : rivalNet,
    playerAttempts: playerPoint?.attempt ?? 0,
    rivalAttempts: rivalPoint?.attempt ?? 0,
    playerSuccesses,
    rivalSuccesses,
    playerNet,
    rivalNet,
    done: elapsed >= DUEL_RACE_SECONDS,
  };
}

export function duelMargin(attempt: DuelAttempt): number {
  return attempt.rival === "oren"
    ? attempt.rivalDuration - attempt.playerDuration
    : attempt.rival === "mara"
      ? attempt.playerMetric - attempt.rivalMetric
      : attempt.playerMetric - attempt.rivalMetric;
}

function duelOutcomeForAttempt(attempt: DuelAttempt): DuelOutcome {
  if (attempt.outcome !== null) return attempt.outcome;
  if (
    attempt.rival === "mara" &&
    attempt.maraPlayerCompleted !== undefined &&
    attempt.maraRivalCompleted !== undefined
  ) {
    return maraOutcome(
      {
        completed: attempt.maraPlayerCompleted,
        disqualified: attempt.maraPlayerDisqualified ?? false,
        score: attempt.playerMetric,
      },
      {
        completed: attempt.maraRivalCompleted,
        disqualified: attempt.maraRivalDisqualified ?? false,
        score: attempt.rivalMetric,
      },
    );
  }
  const margin = duelMargin(attempt);
  return Math.abs(margin) <
    (attempt.rival === "oren" || attempt.rival === "mara"
      ? 0.1
      : DUEL_TIE_EPSILON)
    ? "tied"
    : margin > 0
      ? "won"
      : "lost";
}

function failedAttemptDuration(timeline: readonly DuelTimelinePoint[]): number {
  let previousElapsed = 0;
  let total = 0;
  for (const point of timeline) {
    const attemptDuration = Math.max(0, point.elapsedSeconds - previousElapsed);
    if (!point.success) total += attemptDuration;
    previousElapsed = point.elapsedSeconds;
  }
  return round(total);
}

function maraFailureTime(
  timeline: readonly DuelTimelinePoint[],
  failures: readonly MaraFailureEvent[],
): number {
  const failed = failedAttemptDuration(timeline);
  const recoveredRetryDelay = failures
    .filter((failure) => failure.recovered)
    .reduce((total, failure) => total + failure.retryDelaySeconds, 0);
  return round(failed + recoveredRetryDelay);
}

export function finishDuel(memory: DuelMemory, now = Date.now()): DuelMemory {
  const attempt = memory.active;
  if (!attempt || !validAttempt(attempt) || attempt.outcome !== null)
    return memory;
  const progress = duelProgress(attempt, now);
  if (!progress.done) return memory;
  const margin = duelMargin(attempt);
  const outcome = duelOutcomeForAttempt(attempt);
  const result: DuelResult = {
    rival: attempt.rival,
    level: attempt.level,
    outcome,
    playerMetric: attempt.playerMetric,
    rivalMetric: attempt.rivalMetric,
    margin: round(margin),
    finishedAt: now,
    build: attempt.build,
    quote: attempt.quote,
    conditions: attempt.conditions,
    attempt: { ...attempt, finishedAt: now, outcome },
  };
  const alreadyCleared = memory.clearedLevels[attempt.rival].includes(
    attempt.level,
  );
  const firstClear = outcome === "won" && !alreadyCleared;
  const previousStats =
    memory.stats?.[attempt.rival] ??
    statsFromResults(memory.results)[attempt.rival];
  const nextStats = applyResultToRivalStats(previousStats, result);
  const nextCleared = firstClear
    ? [...memory.clearedLevels[attempt.rival], attempt.level].sort(
        (a, b) => a - b,
      )
    : memory.clearedLevels[attempt.rival];
  return {
    ...memory,
    active: { ...attempt, finishedAt: now, outcome },
    wins: {
      ...memory.wins,
      [attempt.rival]: memory.wins[attempt.rival] + (firstClear ? 1 : 0),
    },
    clearedLevels: { ...memory.clearedLevels, [attempt.rival]: nextCleared },
    trophies: {
      ...memory.trophies,
      [attempt.rival]: memory.trophies[attempt.rival] + (firstClear ? 1 : 0),
    },
    rivalryPoints: Math.min(
      DUEL_TOTAL_REWARDS,
      memory.rivalryPoints +
        (firstClear && (attempt.rival === "oren" || attempt.rival === "sana")
          ? 1
          : 0),
    ),
    results: [...memory.results, result].slice(-50),
    stats: {
      ...(memory.stats ?? statsFromResults(memory.results)),
      [attempt.rival]: nextStats,
    },
  };
}

function buildSignature(build: BuildSnapshot): string {
  return JSON.stringify(build);
}

/** Current, player presets, and prior recorded builds are all real candidates. */
export function duelBuildCandidates(
  state: SimulationState,
  presets: readonly Pick<DuelBuildOption, "id" | "name" | "build">[] = [],
  memory: DuelMemory = createInitialDuelMemory(),
): DuelBuildOption[] {
  const current = currentBuildSnapshot(state);
  const tuneDelta = current.computeAllocation >= 100 ? -10 : 10;
  const quickTune: BuildSnapshot = {
    ...current,
    computeAllocation: Math.max(
      25,
      Math.min(100, current.computeAllocation + tuneDelta),
    ),
  };
  const candidates: DuelBuildOption[] = [
    {
      id: "current",
      name: "Current build",
      source: "current",
      build: current,
    },
    {
      id: "quick-tune",
      name: `Quick tune · CU ${quickTune.computeAllocation}%`,
      source: "tweak",
      build: quickTune,
    },
    ...presets.map((preset) => ({ ...preset, source: "preset" as const })),
    ...memory.results
      .filter((result) => result.build !== undefined)
      .slice()
      .reverse()
      .map((result, index) => ({
        id: `record-${result.finishedAt}-${index}`,
        name: `${duelDefinition(result.rival).name} L${result.level} ${result.outcome}`,
        source: "record" as const,
        build: result.build!,
      })),
  ];
  const seen = new Set<string>();
  return candidates.filter((candidate) => {
    if (!validBuild(candidate.build)) return false;
    const signature = buildSignature(candidate.build);
    if (seen.has(signature)) return false;
    seen.add(signature);
    return true;
  });
}

export function duelDisplayMetric(
  attempt: DuelAttempt | null,
  value: number,
): string {
  if (!attempt) return "—";
  if (attempt.rival === "oren") return `${value.toFixed(1)} jobs`;
  if (attempt.rival === "mara") return `${value.toFixed(0)} deliveries`;
  return `$${value.toFixed(2)}`;
}

function valueAtPoint(attempt: DuelAttempt, point: DuelTimelinePoint): number {
  return attempt.rival === "oren" || attempt.rival === "mara"
    ? point.successes
    : point.net;
}

/** Returns the immutable round snapshot that should be used for analysis. */
export function duelAttemptFromResult(
  result: DuelResult | null | undefined,
): DuelAttempt | null {
  return result?.attempt &&
    validAttempt(result.attempt) &&
    result.attempt.outcome !== null
    ? result.attempt
    : null;
}

/** Converts persisted lanes into a replay frame. Ratio is clamped and read-only. */
export function duelReplayPoint(
  attempt: DuelAttempt,
  ratio: number,
): DuelReplayPoint {
  if (!validAttempt(attempt)) {
    return {
      elapsedSeconds: 0,
      player: 0,
      rival: 0,
      playerAttempts: 0,
      rivalAttempts: 0,
      playerSuccesses: 0,
      rivalSuccesses: 0,
      leader: "tie",
    };
  }
  const safeRatio = Math.max(
    0,
    Math.min(1, Number.isFinite(ratio) ? ratio : 0),
  );
  const duration = Math.max(
    attempt.playerDuration,
    attempt.rivalDuration,
    0.001,
  );
  const elapsedSeconds = duration * safeRatio;
  const playerPoint = timelineAt(attempt.playerTimeline, elapsedSeconds);
  const rivalPoint = timelineAt(attempt.rivalTimeline, elapsedSeconds);
  const player = playerPoint ? valueAtPoint(attempt, playerPoint) : 0;
  const rival = rivalPoint ? valueAtPoint(attempt, rivalPoint) : 0;
  return {
    elapsedSeconds,
    player,
    rival,
    playerAttempts: playerPoint?.attempt ?? 0,
    rivalAttempts: rivalPoint?.attempt ?? 0,
    playerSuccesses: playerPoint?.successes ?? 0,
    rivalSuccesses: rivalPoint?.successes ?? 0,
    leader:
      Math.abs(player - rival) <
      (attempt.rival === "mara" ? 0.1 : DUEL_TIE_EPSILON)
        ? "tie"
        : player > rival
          ? "player"
          : "rival",
  };
}

/** Detects actual lead changes from the recorded event timelines. */
export function duelLeadChanges(
  attempt: DuelAttempt,
): readonly DuelReplayPoint[] {
  const times = Array.from(
    new Set([
      0,
      ...attempt.playerTimeline.map((point) => point.elapsedSeconds),
      ...attempt.rivalTimeline.map((point) => point.elapsedSeconds),
    ]),
  ).sort((a, b) => a - b);
  const changes: DuelReplayPoint[] = [];
  let previous: Exclude<DuelReplayPoint["leader"], "tie"> | null = null;
  for (const time of times) {
    const point = duelReplayPoint(
      attempt,
      time / Math.max(attempt.playerDuration, attempt.rivalDuration, 0.001),
    );
    // A tie is a neutral state, not an overtake. The first non-tie lead is
    // also not a lead change; only a flip from one lane to the other counts.
    if (point.leader === "tie") continue;
    if (previous !== null && point.leader !== previous) {
      changes.push(point);
    }
    previous = point.leader;
  }
  return changes;
}

/** The objective timestamp, rather than the final equal score, is decisive. */
export function duelDecisivePoint(attempt: DuelAttempt): DuelReplayPoint {
  const outcome = duelOutcomeForAttempt(attempt);
  const duration = Math.max(
    attempt.playerDuration,
    attempt.rivalDuration,
    0.001,
  );
  const decisiveSeconds =
    attempt.rival === "oren"
      ? outcome === "won"
        ? attempt.playerDuration
        : outcome === "lost"
          ? attempt.rivalDuration
          : duration
      : duration;
  return duelReplayPoint(attempt, decisiveSeconds / duration);
}

/** Side-by-side accounting derived only from the settled duel snapshot. */
export function duelAnalysis(attempt: DuelAttempt): DuelAnalysis {
  const definition = duelDefinition(attempt.rival);
  const outcome = duelOutcomeForAttempt(attempt);
  const decisivePoint = duelDecisivePoint(attempt);
  const leadChanges = duelLeadChanges(attempt);
  const decisiveLeader =
    outcome === "won" ? "player" : outcome === "lost" ? "rival" : "tie";
  return {
    playerDuration: attempt.playerDuration,
    rivalDuration: attempt.rivalDuration,
    playerFailures:
      attempt.rival === "mara"
        ? (attempt.maraPlayerFailures?.length ?? 0)
        : Math.max(0, attempt.playerAttempts - attempt.playerSuccesses),
    rivalFailures:
      attempt.rival === "mara"
        ? (attempt.maraRivalFailures?.length ?? 0)
        : Math.max(0, attempt.rivalAttempts - attempt.rivalSuccesses),
    playerFailureTime:
      attempt.rival === "mara"
        ? maraFailureTime(
            attempt.playerTimeline,
            attempt.maraPlayerFailures ?? [],
          )
        : failedAttemptDuration(attempt.playerTimeline),
    rivalFailureTime:
      attempt.rival === "mara"
        ? maraFailureTime(
            attempt.rivalTimeline,
            attempt.maraRivalFailures ?? [],
          )
        : failedAttemptDuration(attempt.rivalTimeline),
    playerGross: attempt.playerGross,
    rivalGross: attempt.rivalGross,
    playerCost: attempt.playerCost,
    rivalCost: attempt.rivalCost,
    playerNet: attempt.playerGross - attempt.playerCost,
    rivalNet: attempt.rivalGross - attempt.rivalCost,
    decisiveLead:
      decisiveLeader === "player"
        ? attempt.rival === "oren"
          ? "You reached 20 first"
          : attempt.rival === "mara"
            ? "You completed the reliability protocol"
            : "You finished with the higher net"
        : decisiveLeader === "rival"
          ? attempt.rival === "oren"
            ? `${definition.name} reached 20 first`
            : attempt.rival === "mara"
              ? `${definition.name} completed the reliability protocol`
              : `${definition.name} finished with the higher net`
          : attempt.rival === "oren"
            ? "Both reached 20 together"
            : attempt.rival === "mara"
              ? "Both protocols settled together"
              : "No decisive net lead",
    decisiveAtSeconds: decisivePoint.elapsedSeconds,
    decisiveLeader,
    leadChanges: leadChanges.length,
    finalMargin: duelMargin(attempt),
  };
}

/** Stable rivalry summary. Results remain the source of truth. */
export function duelStats(memory: DuelMemory, rival: DuelRivalId): DuelStats {
  const results = memory.results.filter((result) => result.rival === rival);
  const summary = memory.stats?.[rival] ?? statsFromResults(results)[rival];
  return {
    ...summary,
    latest: results.at(-1) ?? null,
  };
}

/** Read-only What If projection. It uses the exact locked quote/conditions. */
export function duelWhatIf(
  state: SimulationState,
  memory: DuelMemory,
  attempt: DuelAttempt,
  build: BuildSnapshot,
  maraPolicy: MaraPolicy = attempt.maraPolicy ?? MARA_POLICIES[1]!,
): { attempt: DuelAttempt | null; error: string | null } {
  if (!validAttempt(attempt) || attempt.outcome === null) {
    return { attempt: null, error: "The round analysis is unavailable." };
  }
  const projected = startDuel(
    state,
    { ...memory, active: null },
    attempt.rival,
    attempt.level,
    attempt.startedAt,
    build,
    {
      quote: attempt.quote,
      conditions: attempt.conditions,
      playerPrepBonus: attempt.playerPrepBonus,
      budget: attempt.budget,
      constraintKind: attempt.constraintKind,
      rivalBuild: attempt.rivalBuild,
      rivalSpend: attempt.rivalSpend,
      quotes: attempt.quotes,
      maraPolicy,
      maraRuleId: attempt.maraRuleId,
      championship:
        attempt.championship === true || attempt.seasonEffects !== undefined,
      seasonEffects: attempt.seasonEffects,
    },
  );
  return { attempt: projected.memory.active, error: projected.error };
}
