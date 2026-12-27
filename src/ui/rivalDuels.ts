import {
  benchmarkBuild,
  buildEligibility,
  currentBuildSnapshot,
  type BuildBenchmark,
} from "../simulation/buildComparison";
import { findWorkload } from "../simulation/catalog";
import type { BuildSnapshot, SimulationState } from "../simulation/types";
import { isBuildSnapshotShapeValid } from "../simulation/performanceHistory";

export type DuelRivalId = "oren" | "sana";
export type DuelLevel = 1 | 2 | 3 | 4 | 5;
export type DuelOutcome = "won" | "lost" | "tied";

export interface DuelDefinition {
  id: DuelRivalId;
  name: string;
  role: string;
  objective: string;
  workloadId: string;
  jobs: number;
  rivalRates: readonly number[];
  rivalMargins: readonly number[];
  unlockWins: number;
  reward: string;
}

export const DUEL_DEFINITIONS: readonly DuelDefinition[] = [
  {
    id: "oren",
    name: "Oren",
    role: "speed specialist",
    objective: "Finish the same 20 jobs first.",
    workloadId: "interactive-chat",
    jobs: 20,
    rivalRates: [3.2, 4.2, 5.2, 6.2, 7.4],
    rivalMargins: [1, 1, 1, 1, 1],
    unlockWins: 0,
    reward: "Rivalry insight · +1% future duel prep",
  },
  {
    id: "sana",
    name: "Sana",
    role: "efficiency specialist",
    objective: "Earn more net from the same 20 jobs.",
    workloadId: "batch-classification",
    jobs: 20,
    rivalRates: [3.0, 3.8, 4.8, 5.8, 7.0],
    rivalMargins: [0.88, 0.94, 1, 1.06, 1.12],
    unlockWins: 0,
    reward: "Rivalry insight · +1% future duel prep",
  },
] as const;

export interface DuelAttempt {
  rival: DuelRivalId;
  level: DuelLevel;
  build: BuildSnapshot;
  workloadId: string;
  playerMetric: number;
  rivalMetric: number;
  playerRate: number;
  rivalRate: number;
  bottleneck: string;
  startedAt: number;
  finishedAt: number | null;
  outcome: DuelOutcome | null;
}

export interface DuelResult {
  rival: DuelRivalId;
  level: DuelLevel;
  outcome: DuelOutcome;
  playerMetric: number;
  rivalMetric: number;
  margin: number;
  finishedAt: number;
}

export interface DuelMemory {
  version: 1;
  wins: Record<DuelRivalId, number>;
  clearedLevels: Record<DuelRivalId, DuelLevel[]>;
  trophies: Record<DuelRivalId, number>;
  rivalryPoints: number;
  results: DuelResult[];
  active: DuelAttempt | null;
}

export const DUEL_STORAGE_KEY = "goldilocks-rival-duels-v1";
export const DUEL_RACE_SECONDS = 7;

const rivalIds: readonly DuelRivalId[] = ["oren", "sana"];
const levels: readonly DuelLevel[] = [1, 2, 3, 4, 5];

export function duelDefinition(id: DuelRivalId): DuelDefinition {
  return DUEL_DEFINITIONS.find((definition) => definition.id === id)!;
}

export function createInitialDuelMemory(): DuelMemory {
  return {
    version: 1,
    wins: { oren: 0, sana: 0 },
    clearedLevels: { oren: [], sana: [] },
    trophies: { oren: 0, sana: 0 },
    rivalryPoints: 0,
    results: [],
    active: null,
  };
}

function finite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function nonNegativeInteger(value: unknown): value is number {
  return finite(value) && Number.isInteger(value) && value >= 0;
}

function validBuild(value: unknown): value is BuildSnapshot {
  return isBuildSnapshotShapeValid(value);
}

function validAttempt(value: unknown): value is DuelAttempt {
  if (typeof value !== "object" || value === null) return false;
  const attempt = value as DuelAttempt;
  return (
    (attempt.rival === "oren" || attempt.rival === "sana") &&
    levels.includes(attempt.level) &&
    validBuild(attempt.build) &&
    typeof attempt.workloadId === "string" &&
    finite(attempt.playerMetric) &&
    finite(attempt.rivalMetric) &&
    finite(attempt.playerRate) &&
    finite(attempt.rivalRate) &&
    typeof attempt.bottleneck === "string" &&
    attempt.bottleneck.length > 0 &&
    attempt.playerMetric >= 0 &&
    attempt.rivalMetric >= 0 &&
    attempt.playerRate >= 0 &&
    attempt.rivalRate >= 0 &&
    finite(attempt.startedAt) &&
    (attempt.finishedAt === null || finite(attempt.finishedAt)) &&
    (attempt.outcome === null ||
      attempt.outcome === "won" ||
      attempt.outcome === "lost" ||
      attempt.outcome === "tied")
  );
}

function validMemory(value: unknown): value is DuelMemory {
  if (typeof value !== "object" || value === null) return false;
  const memory = value as DuelMemory;
  if (
    memory.version !== 1 ||
    typeof memory.wins !== "object" ||
    typeof memory.clearedLevels !== "object" ||
    typeof memory.trophies !== "object" ||
    !nonNegativeInteger(memory.rivalryPoints) ||
    memory.rivalryPoints > 10 ||
    !Array.isArray(memory.results) ||
    memory.results.length > 50 ||
    !Array.isArray(memory.clearedLevels?.oren) ||
    !Array.isArray(memory.clearedLevels?.sana) ||
    !rivalIds.every(
      (id) =>
        nonNegativeInteger(memory.wins?.[id]) &&
        nonNegativeInteger(memory.trophies?.[id]),
    ) ||
    !memory.clearedLevels.oren.every((level) => levels.includes(level)) ||
    !memory.clearedLevels.sana.every((level) => levels.includes(level)) ||
    (memory.active !== null && !validAttempt(memory.active))
  )
    return false;
  return memory.results.every(
    (result) =>
      (result.rival === "oren" || result.rival === "sana") &&
      levels.includes(result.level) &&
      (result.outcome === "won" ||
        result.outcome === "lost" ||
        result.outcome === "tied") &&
      finite(result.playerMetric) &&
      finite(result.rivalMetric) &&
      finite(result.margin) &&
      finite(result.finishedAt),
  );
}

export function loadDuelMemory(): DuelMemory {
  if (typeof window === "undefined") return createInitialDuelMemory();
  try {
    const raw = window.localStorage.getItem(DUEL_STORAGE_KEY);
    if (!raw) return createInitialDuelMemory();
    const parsed: unknown = JSON.parse(raw);
    if (!validMemory(parsed)) return createInitialDuelMemory();
    return {
      ...parsed,
      clearedLevels: {
        oren: [...new Set(parsed.clearedLevels.oren)].sort((a, b) => a - b),
        sana: [...new Set(parsed.clearedLevels.sana)].sort((a, b) => a - b),
      },
      results: parsed.results.slice(-50),
    };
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
  _level: DuelLevel,
  build: BuildSnapshot = currentBuildSnapshot(state),
): {
  definition: DuelDefinition;
  benchmark: BuildBenchmark;
  eligible: boolean;
  reason: string;
} {
  if (!rivalIds.includes(rival) || !levels.includes(_level)) {
    const definition = DUEL_DEFINITIONS[0]!;
    return {
      definition,
      benchmark: benchmarkBuild(state, build),
      eligible: false,
      reason: "The selected duel is unavailable.",
    };
  }
  const definition = duelDefinition(rival);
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
    horizonMinutes: 10,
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

export function startDuel(
  state: SimulationState,
  memory: DuelMemory,
  rival: DuelRivalId,
  level: DuelLevel,
  now = Date.now(),
): { memory: DuelMemory; error: string | null } {
  if (!duelUnlocked(memory, rival, level))
    return { memory, error: "Clear the earlier duel level first." };
  if (memory.active) return { memory, error: "Finish the active duel first." };
  const build = currentBuildSnapshot(state);
  const projected = duelBuildBenchmark(state, rival, level, build);
  if (!projected.eligible) return { memory, error: projected.reason };
  const playerRate =
    rival === "oren"
      ? Math.max(0.05, projected.benchmark.jobsPerMinute ?? 0)
      : Math.max(0, (projected.benchmark.expectedNet ?? 0) / DUEL_RACE_SECONDS);
  // First-clear insight is a durable, deliberately small advantage. It only
  // softens the rival's deterministic target; it never changes the workload,
  // the player's build snapshot, or the live simulation economy.
  const prepMultiplier = Math.max(0.9, 1 - memory.rivalryPoints * 0.01);
  const rivalRate =
    projected.definition.rivalRates[level - 1]! * prepMultiplier;
  const playerMetric =
    rival === "oren"
      ? projected.definition.jobs
      : Math.max(0, projected.benchmark.expectedNet ?? 0);
  const rivalMetric =
    rival === "oren"
      ? projected.definition.jobs
      : Math.max(
          0,
          playerMetric *
            projected.definition.rivalMargins[level - 1]! *
            prepMultiplier,
        );
  return {
    memory: {
      ...memory,
      active: {
        rival,
        level,
        build,
        workloadId: projected.definition.workloadId,
        playerMetric,
        rivalMetric,
        playerRate,
        rivalRate,
        bottleneck:
          projected.benchmark.metrics?.dominantBottleneck ??
          "balanced pipeline",
        startedAt: now,
        finishedAt: null,
        outcome: null,
      },
    },
    error: null,
  };
}

export function duelProgress(
  attempt: DuelAttempt,
  now = Date.now(),
): { elapsed: number; player: number; rival: number; done: boolean } {
  if (!validAttempt(attempt))
    return { elapsed: 0, player: 0, rival: 0, done: false };
  const elapsed = Math.min(
    DUEL_RACE_SECONDS,
    Math.max(0, (now - attempt.startedAt) / 1000),
  );
  if (attempt.rival === "oren") {
    const fastestRate = Math.max(attempt.playerRate, attempt.rivalRate, 0.05);
    return {
      elapsed,
      player: Math.min(
        attempt.playerMetric,
        attempt.playerMetric *
          (elapsed / DUEL_RACE_SECONDS) *
          (attempt.playerRate / fastestRate),
      ),
      rival: Math.min(
        attempt.rivalMetric,
        attempt.rivalMetric *
          (elapsed / DUEL_RACE_SECONDS) *
          (attempt.rivalRate / fastestRate),
      ),
      done: elapsed >= DUEL_RACE_SECONDS,
    };
  }
  return {
    elapsed,
    player: Math.min(
      attempt.playerMetric,
      attempt.playerMetric * (elapsed / DUEL_RACE_SECONDS),
    ),
    rival: Math.min(
      attempt.rivalMetric,
      attempt.rivalMetric * (elapsed / DUEL_RACE_SECONDS),
    ),
    done: elapsed >= DUEL_RACE_SECONDS,
  };
}

export function duelMargin(attempt: DuelAttempt): number {
  return attempt.rival === "oren"
    ? attempt.rivalMetric / Math.max(0.05, attempt.rivalRate * 60) -
        attempt.playerMetric / Math.max(0.05, attempt.playerRate * 60)
    : attempt.playerMetric - attempt.rivalMetric;
}

export function finishDuel(memory: DuelMemory, now = Date.now()): DuelMemory {
  const attempt = memory.active;
  if (!attempt || !validAttempt(attempt) || attempt.outcome !== null)
    return memory;
  const progress = duelProgress(attempt, now);
  if (!progress.done) return memory;
  const playerMetric = attempt.playerMetric;
  const rivalMetric = attempt.rivalMetric;
  const margin = duelMargin(attempt);
  const outcome: DuelOutcome =
    Math.abs(margin) < 0.005 ? "tied" : margin > 0 ? "won" : "lost";
  const result: DuelResult = {
    rival: attempt.rival,
    level: attempt.level,
    outcome,
    playerMetric,
    rivalMetric,
    margin,
    finishedAt: now,
  };
  const alreadyCleared = memory.clearedLevels[attempt.rival].includes(
    attempt.level,
  );
  const nextCleared =
    outcome === "won" && !alreadyCleared
      ? [...memory.clearedLevels[attempt.rival], attempt.level].sort(
          (a, b) => a - b,
        )
      : memory.clearedLevels[attempt.rival];
  return {
    ...memory,
    active: { ...attempt, finishedAt: now, outcome },
    wins: {
      ...memory.wins,
      [attempt.rival]:
        memory.wins[attempt.rival] +
        (outcome === "won" && !alreadyCleared ? 1 : 0),
    },
    clearedLevels: { ...memory.clearedLevels, [attempt.rival]: nextCleared },
    trophies: {
      ...memory.trophies,
      [attempt.rival]:
        memory.trophies[attempt.rival] +
        (outcome === "won" && !alreadyCleared ? 1 : 0),
    },
    rivalryPoints: Math.min(
      10,
      memory.rivalryPoints + (outcome === "won" && !alreadyCleared ? 1 : 0),
    ),
    results: [...memory.results, result].slice(-50),
  };
}

export function duelDisplayMetric(
  attempt: DuelAttempt | null,
  value: number,
): string {
  if (!attempt) return "—";
  return attempt.rival === "oren"
    ? `${value.toFixed(1)} jobs`
    : `$${value.toFixed(2)}`;
}
