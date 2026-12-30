import type {
  DuelJobCondition,
  DuelSeasonEffects,
  DuelTimelinePoint,
} from "./rivalDuels";

export type MaraVerification = "off" | "standard" | "strict";
export type MaraRuleId =
  | "clean-run"
  | "under-pressure"
  | "zero-tolerance"
  | "unstable-system"
  | "mission-critical";

export interface MaraPolicy {
  retries: 0 | 1 | 2;
  verification: MaraVerification;
}

export interface MaraFailureEvent {
  jobIndex: number;
  workloadId: string;
  cause: "quality" | "unstable-system" | "deadline" | "disqualified";
  retries: number;
  /** Number of attempts actually spent on this delivery, including the first. */
  attempts: number;
  /** Delay spent on retries that were actually taken. */
  retryDelaySeconds: number;
  verificationSeconds: number;
  elapsedSeconds: number;
  deadlineSeconds: number;
  /** The initial quality error was recovered before the delivery settled. */
  recovered: boolean;
}

export interface MaraRule {
  id: MaraRuleId;
  name: string;
  objective: string;
  jobs: number;
  deadlineSeconds: number;
  maxFailures: number;
  penaltyIndexes: readonly number[];
  penaltySeconds: number;
  quote: number;
}

export interface MaraWorkloadMetric {
  workloadId: string;
  rate: number;
  reliability: number;
  cost: number;
}

export interface MaraLaneResult {
  timeline: readonly DuelTimelinePoint[];
  duration: number;
  attempts: number;
  successes: number;
  gross: number;
  totalCost: number;
  net: number;
  score: number;
  completed: boolean;
  disqualified: boolean;
  goalMet: boolean;
  deadlineMissed: boolean;
  failures: readonly MaraFailureEvent[];
  recoveredFailures: number;
  unrecoveredFailures: number;
  risk: number;
  riskReason: string;
}

export const MARA_RULES: readonly MaraRule[] = [
  {
    id: "clean-run",
    name: "Clean Run",
    objective: "10 consecutive error-free deliveries",
    jobs: 10,
    deadlineSeconds: 122,
    maxFailures: 0,
    penaltyIndexes: [],
    penaltySeconds: 0,
    quote: 1.65,
  },
  {
    id: "under-pressure",
    name: "Under Pressure",
    objective: "20 deliveries inside the deadline",
    jobs: 20,
    deadlineSeconds: 225,
    maxFailures: 2,
    penaltyIndexes: [],
    penaltySeconds: 0,
    quote: 1.55,
  },
  {
    id: "zero-tolerance",
    name: "Zero Tolerance",
    objective: "One error ends the round",
    jobs: 20,
    deadlineSeconds: 225,
    maxFailures: 0,
    penaltyIndexes: [],
    penaltySeconds: 0,
    quote: 1.75,
  },
  {
    id: "unstable-system",
    name: "Unstable System",
    objective: "Survive three temporary system penalties",
    jobs: 20,
    deadlineSeconds: 230,
    maxFailures: 2,
    penaltyIndexes: [4, 10, 16],
    penaltySeconds: 5.5,
    quote: 1.7,
  },
  {
    id: "mission-critical",
    name: "Mission Critical",
    objective: "Mixed workloads under strict deadlines",
    jobs: 20,
    deadlineSeconds: 700,
    maxFailures: 1,
    penaltyIndexes: [6, 13],
    penaltySeconds: 3.5,
    quote: 2.15,
  },
] as const;

const MARA_WORKLOADS = [
  "interactive-chat",
  "batch-classification",
  "long-document",
] as const;

const CONDITION_BASE = [
  0.72, 0.77, 0.83, 0.74, 0.86, 0.79, 0.88, 0.766, 0.81, 0.73, 0.85, 0.8, 0.89,
  0.75, 0.84, 0.78, 0.87, 0.71, 0.82, 0.894,
] as const;

export const MARA_POLICIES: readonly MaraPolicy[] = [
  { retries: 0, verification: "off" },
  { retries: 1, verification: "standard" },
  { retries: 2, verification: "strict" },
] as const;

export function maraRivalPolicy(level: number): MaraPolicy {
  return level === 1 || level >= 5 ? MARA_POLICIES[2]! : MARA_POLICIES[1]!;
}

export function maraRule(level: number): MaraRule {
  return MARA_RULES[Math.max(0, Math.min(MARA_RULES.length - 1, level - 1))]!;
}

export function maraConditions(level: number): readonly DuelJobCondition[] {
  return CONDITION_BASE.map((difficulty, index) => ({
    index,
    difficulty: Number(
      Math.min(
        0.999,
        (level === 1 && index === 9) ||
          ((level === 2 || level === 4) && index === 19)
          ? 0.98
          : difficulty + (level - 1) * 0.012,
      ).toFixed(3),
    ),
    workloadId:
      level === 5
        ? MARA_WORKLOADS[index % MARA_WORKLOADS.length]
        : "interactive-chat",
  }));
}

export function normalizeMaraPolicy(value: unknown): MaraPolicy {
  if (typeof value !== "object" || value === null) {
    return MARA_POLICIES[1]!;
  }
  const record = value as Record<string, unknown>;
  const retries =
    record.retries === 0 || record.retries === 1 || record.retries === 2
      ? record.retries
      : 1;
  const verification =
    record.verification === "off" ||
    record.verification === "standard" ||
    record.verification === "strict"
      ? record.verification
      : "standard";
  return { retries, verification };
}

function verificationConfig(verification: MaraVerification): {
  seconds: number;
  reliability: number;
} {
  switch (verification) {
    case "strict":
      return { seconds: 2.6, reliability: 0.085 };
    case "standard":
      return { seconds: 1.1, reliability: 0.04 };
    case "off":
      return { seconds: 0, reliability: 0 };
  }
}

function round(value: number): number {
  return Number(value.toFixed(4));
}

function metricFor(
  metrics: readonly MaraWorkloadMetric[],
  workloadId: string,
): MaraWorkloadMetric {
  return (
    metrics.find((item) => item.workloadId === workloadId) ?? {
      workloadId,
      rate: 0.05,
      reliability: 0,
      cost: 0,
    }
  );
}

/** Cost attributable to one delivery, including the retries actually spent. */
export function maraFailureCost(
  metrics: readonly MaraWorkloadMetric[],
  failure: Pick<MaraFailureEvent, "workloadId" | "retries">,
): number {
  const workload = metricFor(metrics, failure.workloadId);
  return round(Math.max(0, workload.cost) * (1 + failure.retries * 0.15));
}

/** Prefer a decisive unrecovered deadline over a rescued earlier error. */
export function maraDecisiveFailureIndex(
  failures: readonly MaraFailureEvent[],
): number {
  const deadline = failures.findIndex(
    (failure) => failure.cause === "deadline" && !failure.recovered,
  );
  if (deadline >= 0) return deadline;
  const unrecovered = failures.findIndex((failure) => !failure.recovered);
  return unrecovered >= 0 ? unrecovered : failures.length > 0 ? 0 : -1;
}

export function maraLaneScore(
  completed: boolean,
  disqualified: boolean,
  successes: number,
  duration: number,
): number {
  if (completed) return round(1000 - duration);
  return round(successes * 12 - (disqualified ? 140 : 100) - duration / 10);
}

export function simulateMaraLane({
  rule,
  conditions,
  metrics,
  policy,
  rival = false,
  seasonEffects,
}: {
  rule: MaraRule;
  conditions: readonly DuelJobCondition[];
  metrics: readonly MaraWorkloadMetric[];
  policy: MaraPolicy;
  rival?: boolean;
  seasonEffects?: DuelSeasonEffects;
}): MaraLaneResult {
  const timeline: DuelTimelinePoint[] = [];
  const failures: MaraFailureEvent[] = [];
  const verification = verificationConfig(policy.verification);
  let duration = 0;
  let attempts = 0;
  let successes = 0;
  let gross = 0;
  let totalCost = 0;
  let disqualified = false;
  let deadlineMissed = false;
  let recoveredFailures = 0;
  let unrecoveredFailures = 0;
  let risk = 0;

  for (let index = 0; index < rule.jobs; index += 1) {
    const condition = conditions[index % conditions.length]!;
    const workload = metricFor(
      metrics,
      condition.workloadId ?? "interactive-chat",
    );
    const energyMultiplier = seasonEffects?.ids.includes("energy-crisis")
      ? 1.5
      : 1;
    const overclock =
      seasonEffects?.ids.includes("overclock-festival") ?? false;
    const networkLatency =
      seasonEffects?.ids.includes("unstable-network") &&
      (condition.workloadId === "batch-classification" ||
        condition.workloadId === "long-document")
        ? 2.2
        : 0;
    const adjustedWorkload = {
      rate: Math.max(0.05, workload.rate * (overclock ? 1.15 : 1)),
      reliability: Math.max(0, workload.reliability + (overclock ? -0.06 : 0)),
      cost: Math.max(0, workload.cost * energyMultiplier),
    };
    const temporaryPenalty = rule.penaltyIndexes.includes(index)
      ? rule.penaltySeconds
      : 0;
    const baseDuration =
      (60 / adjustedWorkload.rate) * (1 + condition.difficulty * 0.1) +
      temporaryPenalty +
      networkLatency;
    const quality = Math.min(
      0.999,
      adjustedWorkload.reliability +
        verification.reliability +
        (rival ? 0.005 : 0),
    );
    const rawSuccess = quality >= condition.difficulty;
    let retries = 0;
    let success = rawSuccess;
    const canRecover = rule.id !== "clean-run" && rule.id !== "zero-tolerance";
    if (!success && canRecover) {
      for (let retry = 1; retry <= policy.retries; retry += 1) {
        retries = retry;
        if (quality + retry * 0.045 >= condition.difficulty) {
          success = true;
          break;
        }
      }
    }
    attempts += 1;
    const retryDelaySeconds = round(
      retries * (60 / adjustedWorkload.rate) * 0.22,
    );
    duration += baseDuration + retryDelaySeconds + verification.seconds;
    const deadlineHit = duration > rule.deadlineSeconds;
    deadlineMissed ||= deadlineHit;
    const delivered = success && !deadlineHit;
    const recovered = !rawSuccess && delivered;
    if (!rawSuccess || deadlineHit) {
      if (!rawSuccess && recovered) recoveredFailures += 1;
      else unrecoveredFailures += 1;
      const cause = deadlineHit ? "deadline" : "quality";
      failures.push({
        jobIndex: index,
        workloadId: condition.workloadId ?? "interactive-chat",
        cause,
        retries,
        attempts: retries + 1,
        retryDelaySeconds,
        verificationSeconds: verification.seconds,
        elapsedSeconds: round(duration),
        deadlineSeconds: rule.deadlineSeconds,
        recovered,
      });
      risk += recovered ? 0.08 : cause === "deadline" ? 0.24 : 0.2;
    }
    if (!delivered) {
      if (rule.id === "clean-run" || rule.id === "zero-tolerance") {
        disqualified = true;
      } else if (deadlineHit || unrecoveredFailures > rule.maxFailures) {
        disqualified = true;
      }
    } else {
      successes += 1;
      gross += rule.quote;
      risk = Math.max(0, risk - 0.035);
    }
    totalCost += adjustedWorkload.cost * (1 + retries * 0.15);
    const roundedGross = round(gross);
    const roundedCost = round(totalCost);
    timeline.push({
      attempt: attempts,
      success: delivered,
      successes,
      elapsedSeconds: round(duration),
      gross: roundedGross,
      cost: roundedCost,
      net: round(roundedGross - roundedCost),
    });
    if (disqualified) break;
  }
  const completed = !disqualified && !deadlineMissed && successes === rule.jobs;
  const goalMet = completed;
  const runwayRisk =
    completed && duration >= rule.deadlineSeconds * 0.9 ? 0.16 : 0;
  const normalizedRisk = Math.max(
    completed ? 0 : disqualified ? 0.88 : 0.72,
    Math.min(1, risk + runwayRisk),
  );
  const riskReason = deadlineMissed
    ? "deadline missed"
    : disqualified
      ? `disqualified after ${unrecoveredFailures} unrecovered error${unrecoveredFailures === 1 ? "" : "s"}`
      : !completed
        ? `${rule.jobs - successes} ${rule.jobs - successes === 1 ? "delivery" : "deliveries"} missing`
        : recoveredFailures > 0
          ? `${recoveredFailures} recovered error${recoveredFailures === 1 ? "" : "s"}`
          : "clear runway";
  return {
    timeline,
    duration: round(duration),
    attempts,
    successes,
    gross: round(gross),
    totalCost: round(totalCost),
    net: round(gross - totalCost),
    score: maraLaneScore(completed, disqualified, successes, duration),
    completed,
    disqualified,
    goalMet,
    deadlineMissed,
    failures,
    recoveredFailures,
    unrecoveredFailures,
    risk: round(normalizedRisk),
    riskReason,
  };
}

export type MaraOutcome = "won" | "lost" | "tied";

/** Objective-first outcome: an incomplete or disqualified player lane cannot win. */
export function maraOutcome(
  player: Pick<MaraLaneResult, "completed" | "disqualified" | "score">,
  rival: Pick<MaraLaneResult, "completed" | "disqualified" | "score">,
): MaraOutcome {
  const playerGoal = player.completed && !player.disqualified;
  const rivalGoal = rival.completed && !rival.disqualified;
  if (!playerGoal) return rivalGoal ? "lost" : "tied";
  if (!rivalGoal) return "won";
  return Math.abs(player.score - rival.score) < 0.1
    ? "tied"
    : player.score > rival.score
      ? "won"
      : "lost";
}

export function maraPolicyLabel(policy: MaraPolicy): string {
  const verification =
    policy.verification === "off"
      ? "no verification"
      : `${policy.verification} verification`;
  return `${policy.retries} ${policy.retries === 1 ? "retry" : "retries"} · ${verification}`;
}
