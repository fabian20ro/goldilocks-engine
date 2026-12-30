import type { BuildSnapshot, SimulationState } from "../simulation/types";
import {
  DUEL_RACE_SECONDS,
  createInitialDuelMemory,
  duelDefinition,
  duelMargin,
  finishDuel,
  startDuel,
  type DuelAttempt,
  type DuelBuildOption,
  type DuelLevel,
  type DuelMemory,
  type DuelOutcome,
  type DuelRivalId,
  type DuelSeasonEffects,
  type DuelSeasonModifierId,
} from "./rivalDuels";

export const CHAMPIONSHIP_STORAGE_KEY = "goldilocks-rival-championship-v1";
export const CHAMPIONSHIP_VERSION = 1 as const;
export const CHAMPIONSHIP_CONFIG_CHANGES = 2;
export const CHAMPIONSHIP_INTRO_SEASONS = 5;

export const CHAMPIONSHIP_ORDER: readonly DuelRivalId[] = [
  "oren",
  "sana",
  "ivo",
  "mara",
] as const;

export type ChampionshipStatus = "ready" | "active" | "complete";
export type ChampionshipMedal = "bronze" | "silver" | "gold" | "platinum";

export const CHAMPIONSHIP_MEDALS: readonly ChampionshipMedal[] = [
  "bronze",
  "silver",
  "gold",
  "platinum",
] as const;

export interface ChampionshipStageResult {
  season: number;
  stage: number;
  rival: DuelRivalId;
  level: DuelLevel;
  outcome: DuelOutcome;
  points: number;
  margin: number;
  buildId: string;
  buildSignature: string;
  changedBuild: boolean;
  finishedAt: number;
  /** Present on newly settled stages; absent means a legacy 3/1/0 record. */
  modifierIds?: readonly ChampionshipModifierId[];
}

export interface ChampionshipSeasonRecord {
  season: number;
  score: number;
  medal: ChampionshipMedal | null;
  reward: string;
  completedAt: number;
  stages: readonly ChampionshipStageResult[];
  modifierIds?: readonly ChampionshipModifierId[];
}

export interface ChampionshipMemory {
  version: 1;
  season: number;
  status: ChampionshipStatus;
  stageResults: ChampionshipStageResult[];
  activeStage: number | null;
  activeBuildId: string | null;
  activeBuildSignature: string | null;
  configChangesUsed: number;
  seasons: ChampionshipSeasonRecord[];
  /** Permanent collectible set; unlike season history it never ages out. */
  collectedCrests: ChampionshipMedal[];
  bestScore: number;
  mastery?: ChampionshipMasteryRecord[];
}

export type ChampionshipModifierId = DuelSeasonModifierId;

export interface ChampionshipModifierDefinition {
  id: ChampionshipModifierId;
  name: string;
  short: string;
  description: string;
}

export interface ChampionshipMasteryRecord {
  id: ChampionshipModifierId;
  clears: number;
  bestScore: number;
  reward: string;
  lastSeason: number;
}

export const CHAMPIONSHIP_MODIFIERS: readonly ChampionshipModifierDefinition[] =
  [
    {
      id: "energy-crisis",
      name: "Energy Crisis",
      short: "+50% energy cost",
      description: "Operating cost is 50% higher across every lane.",
    },
    {
      id: "hardware-shortage",
      name: "Hardware Shortage",
      short: "−30% Ivo budget",
      description: "Ivo's temporary budget is reduced by 30%.",
    },
    {
      id: "overclock-festival",
      name: "Overclock Festival",
      short: "+15% speed · −6% reliability",
      description:
        "Every lane runs 15% faster, with 6 points of reliability risk.",
    },
    {
      id: "ironman",
      name: "Ironman",
      short: "1 rig change",
      description: "The season allows one configuration change.",
    },
    {
      id: "high-stakes",
      name: "High Stakes",
      short: "finale ×2 points",
      description: "The Mara finale awards double points to every contender.",
    },
    {
      id: "unstable-network",
      name: "Unstable Network",
      short: "+2.2s mixed latency",
      description:
        "Batch and long-document deliveries gain 2.2 seconds of latency.",
    },
  ] as const;

const DYNAMIC_ROTATION: readonly ChampionshipModifierId[] = [
  "energy-crisis",
  "hardware-shortage",
  "overclock-festival",
  "ironman",
  "high-stakes",
  "unstable-network",
] as const;

const DYNAMIC_COMBINATIONS: readonly (readonly ChampionshipModifierId[])[] = [
  ["energy-crisis", "overclock-festival"],
  ["hardware-shortage", "unstable-network"],
  ["ironman", "high-stakes"],
  ["energy-crisis", "unstable-network"],
] as const;

const MEDAL_ORDER = CHAMPIONSHIP_MEDALS;

const RIVAL_FORM: Record<
  DuelRivalId,
  readonly [number, number, number, number]
> = {
  oren: [1, 3, 3, 1],
  sana: [3, 1, 3, 3],
  ivo: [0, 3, 1, 3],
  mara: [3, 0, 3, 1],
};

function finite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function validRival(value: unknown): value is DuelRivalId {
  return (
    value === "oren" || value === "sana" || value === "ivo" || value === "mara"
  );
}

function validOutcome(value: unknown): value is DuelOutcome {
  return value === "won" || value === "lost" || value === "tied";
}

function validLevel(value: unknown): value is DuelLevel {
  return (
    value === 1 || value === 2 || value === 3 || value === 4 || value === 5
  );
}

function validMedal(value: unknown): value is ChampionshipMedal {
  return MEDAL_ORDER.includes(value as ChampionshipMedal);
}

function validModifier(value: unknown): value is ChampionshipModifierId {
  return CHAMPIONSHIP_MODIFIERS.some((modifier) => modifier.id === value);
}

function validModifierIds(value: unknown): value is ChampionshipModifierId[] {
  return (
    Array.isArray(value) &&
    value.length <= DYNAMIC_COMBINATIONS[0]!.length &&
    new Set(value).size === value.length &&
    value.every(validModifier)
  );
}

/**
 * Pre-dynamic saves stored the original 3/1/0 stage score. Keep accepting
 * that value so an ongoing season can be resumed after High Stakes appears;
 * newly settled stages always write the current seasonal score.
 */
function championshipLegacyStageScore(outcome: DuelOutcome): number {
  return championshipScoreForOutcome(outcome);
}

function validMastery(value: unknown): value is ChampionshipMasteryRecord[] {
  return (
    Array.isArray(value) &&
    value.length <= CHAMPIONSHIP_MODIFIERS.length &&
    new Set(value.map((item) => (item as ChampionshipMasteryRecord)?.id))
      .size === value.length &&
    value.every((item) => {
      if (typeof item !== "object" || item === null) return false;
      const record = item as ChampionshipMasteryRecord;
      return (
        validModifier(record.id) &&
        Number.isInteger(record.clears) &&
        record.clears >= 0 &&
        finite(record.bestScore) &&
        record.bestScore >= 0 &&
        record.bestScore <= 15 &&
        typeof record.reward === "string" &&
        record.reward.length > 0 &&
        Number.isInteger(record.lastSeason) &&
        record.lastSeason >= 1
      );
    })
  );
}

function validStageResult(value: unknown): value is ChampionshipStageResult {
  if (typeof value !== "object" || value === null) return false;
  const result = value as ChampionshipStageResult;
  return (
    Number.isInteger(result.season) &&
    result.season >= 1 &&
    result.stage >= 0 &&
    result.stage < CHAMPIONSHIP_ORDER.length &&
    validRival(result.rival) &&
    CHAMPIONSHIP_ORDER[result.stage] === result.rival &&
    validLevel(result.level) &&
    result.level === championshipStageLevel(result.season) &&
    validOutcome(result.outcome) &&
    finite(result.points) &&
    result.points >= 0 &&
    result.points <= 6 &&
    (result.points ===
      championshipScoreForStage(result.season, result.stage, result.outcome) ||
      result.points === championshipLegacyStageScore(result.outcome)) &&
    (result.modifierIds === undefined ||
      (validModifierIds(result.modifierIds) &&
        JSON.stringify(result.modifierIds) ===
          JSON.stringify(championshipModifierIds(result.season)))) &&
    finite(result.margin) &&
    typeof result.buildId === "string" &&
    result.buildId.length > 0 &&
    typeof result.buildSignature === "string" &&
    result.buildSignature.length > 0 &&
    typeof result.changedBuild === "boolean" &&
    finite(result.finishedAt) &&
    result.finishedAt >= 0
  );
}

function validSeasonRecord(value: unknown): value is ChampionshipSeasonRecord {
  if (typeof value !== "object" || value === null) return false;
  const record = value as ChampionshipSeasonRecord;
  return (
    Number.isInteger(record.season) &&
    record.season >= 1 &&
    finite(record.score) &&
    record.score >= 0 &&
    record.score <= 15 &&
    (record.medal === null || validMedal(record.medal)) &&
    typeof record.reward === "string" &&
    record.reward.length > 0 &&
    finite(record.completedAt) &&
    record.completedAt >= 0 &&
    Array.isArray(record.stages) &&
    record.stages.length === CHAMPIONSHIP_ORDER.length &&
    record.stages.every(
      (stage, index) =>
        validStageResult(stage) &&
        stage.season === record.season &&
        stage.stage === index,
    ) &&
    record.medal === championshipMedalForScore(record.score) &&
    (record.modifierIds === undefined ||
      (validModifierIds(record.modifierIds) &&
        JSON.stringify(record.modifierIds) ===
          JSON.stringify(championshipModifierIds(record.season)))) &&
    (record.score ===
      record.stages.reduce(
        (total, stage) =>
          total +
          championshipScoreForStage(record.season, stage.stage, stage.outcome),
        0,
      ) ||
      record.score ===
        record.stages.reduce(
          (total, stage) => total + championshipLegacyStageScore(stage.outcome),
          0,
        ))
  );
}

function sameStageResult(
  left: ChampionshipStageResult,
  right: ChampionshipStageResult,
): boolean {
  return (
    left.season === right.season &&
    left.stage === right.stage &&
    left.rival === right.rival &&
    left.level === right.level &&
    left.outcome === right.outcome &&
    left.points === right.points &&
    left.margin === right.margin &&
    left.buildId === right.buildId &&
    left.buildSignature === right.buildSignature &&
    left.changedBuild === right.changedBuild &&
    left.finishedAt === right.finishedAt &&
    JSON.stringify(left.modifierIds ?? null) ===
      JSON.stringify(right.modifierIds ?? null)
  );
}

function validCompletedArchive(memory: ChampionshipMemory): boolean {
  if (memory.status !== "complete") return true;
  const record = memory.seasons.find(
    (candidate) => candidate.season === memory.season,
  );
  return (
    memory.stageResults.length === CHAMPIONSHIP_ORDER.length &&
    record !== undefined &&
    record.stages.length === CHAMPIONSHIP_ORDER.length &&
    record.stages.every((stage, index) => {
      const current = memory.stageResults[index];
      return current !== undefined && sameStageResult(stage, current);
    })
  );
}

function validMemory(value: unknown): value is ChampionshipMemory {
  if (typeof value !== "object" || value === null) return false;
  const memory = value as ChampionshipMemory;
  return (
    memory.version === CHAMPIONSHIP_VERSION &&
    Number.isInteger(memory.season) &&
    memory.season >= 1 &&
    (memory.status === "ready" ||
      memory.status === "active" ||
      memory.status === "complete") &&
    Array.isArray(memory.stageResults) &&
    memory.stageResults.length <= CHAMPIONSHIP_ORDER.length &&
    memory.stageResults.every(
      (result, index) =>
        validStageResult(result) &&
        result.stage === index &&
        result.season === memory.season,
    ) &&
    (memory.activeStage === null ||
      (Number.isInteger(memory.activeStage) &&
        memory.activeStage >= 0 &&
        memory.activeStage < CHAMPIONSHIP_ORDER.length)) &&
    (memory.activeStage === null
      ? memory.status !== "active"
      : memory.status === "active") &&
    (memory.activeBuildId === null ||
      (typeof memory.activeBuildId === "string" &&
        memory.activeBuildId.length > 0)) &&
    (memory.activeBuildSignature === null ||
      (typeof memory.activeBuildSignature === "string" &&
        memory.activeBuildSignature.length > 0)) &&
    (memory.activeStage === null ||
      (memory.activeBuildId !== null &&
        memory.activeBuildSignature !== null)) &&
    Number.isInteger(memory.configChangesUsed) &&
    memory.configChangesUsed >= 0 &&
    memory.configChangesUsed <= CHAMPIONSHIP_CONFIG_CHANGES &&
    Array.isArray(memory.seasons) &&
    memory.seasons.length <= 100 &&
    memory.seasons.every(validSeasonRecord) &&
    (memory.mastery === undefined || validMastery(memory.mastery)) &&
    validCompletedArchive(memory) &&
    (memory.collectedCrests === undefined ||
      (Array.isArray(memory.collectedCrests) &&
        memory.collectedCrests.length <= CHAMPIONSHIP_MEDALS.length &&
        new Set(memory.collectedCrests).size ===
          memory.collectedCrests.length &&
        memory.collectedCrests.every(validMedal))) &&
    finite(memory.bestScore) &&
    memory.bestScore >= 0 &&
    memory.bestScore <= 15
  );
}

export function createInitialChampionshipMemory(): ChampionshipMemory {
  return {
    version: 1,
    season: 1,
    status: "ready",
    stageResults: [],
    activeStage: null,
    activeBuildId: null,
    activeBuildSignature: null,
    configChangesUsed: 0,
    seasons: [],
    collectedCrests: [],
    bestScore: 0,
    mastery: [],
  };
}

export function loadChampionshipMemory(): ChampionshipMemory {
  if (typeof window === "undefined") return createInitialChampionshipMemory();
  try {
    const raw = window.localStorage.getItem(CHAMPIONSHIP_STORAGE_KEY);
    if (!raw) return createInitialChampionshipMemory();
    const parsed: unknown = JSON.parse(raw);
    return validMemory(parsed)
      ? normalizeChampionshipMemory(parsed)
      : createInitialChampionshipMemory();
  } catch {
    return createInitialChampionshipMemory();
  }
}

export function persistChampionshipMemory(memory: ChampionshipMemory): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      CHAMPIONSHIP_STORAGE_KEY,
      JSON.stringify(memory),
    );
  } catch {
    // Championship recognition is independent from campaign progress.
  }
}

function normalizeChampionshipMemory(
  memory: ChampionshipMemory,
): ChampionshipMemory {
  const stageResults = [...memory.stageResults]
    .filter((result) => result.season === memory.season)
    .sort((left, right) => left.stage - right.stage)
    .slice(0, CHAMPIONSHIP_ORDER.length);
  const expectedActive =
    memory.activeStage === null ? null : stageResults.length;
  const activeStage =
    memory.activeStage === expectedActive ? memory.activeStage : null;
  const status: ChampionshipStatus =
    activeStage !== null
      ? "active"
      : stageResults.length === CHAMPIONSHIP_ORDER.length
        ? "complete"
        : "ready";
  const seasons = memory.seasons
    .filter((record) => record.season <= memory.season)
    .slice(-100);
  const collectedCrests = [
    ...new Set([
      ...(Array.isArray(memory.collectedCrests) ? memory.collectedCrests : []),
      ...memory.seasons
        .map((record) => record.medal)
        .filter((medal): medal is ChampionshipMedal => medal !== null),
    ]),
  ];
  const mastery = Array.isArray(memory.mastery) ? [...memory.mastery] : [];
  return {
    ...memory,
    status,
    stageResults,
    activeStage,
    activeBuildId: activeStage === null ? null : memory.activeBuildId,
    activeBuildSignature:
      activeStage === null ? null : memory.activeBuildSignature,
    seasons,
    collectedCrests,
    mastery,
    bestScore: Math.max(
      memory.bestScore,
      ...seasons.map((record) => record.score),
      0,
    ),
  };
}

export function championshipModifierDefinition(
  id: ChampionshipModifierId,
): ChampionshipModifierDefinition {
  return CHAMPIONSHIP_MODIFIERS.find((modifier) => modifier.id === id)!;
}

export function championshipModifierIds(
  season: number,
): readonly ChampionshipModifierId[] {
  const safeSeason = Math.max(1, Math.floor(season));
  if (safeSeason <= CHAMPIONSHIP_INTRO_SEASONS) return [];
  const offset = safeSeason - CHAMPIONSHIP_INTRO_SEASONS - 1;
  if (offset < DYNAMIC_ROTATION.length) return [DYNAMIC_ROTATION[offset]!];
  return DYNAMIC_COMBINATIONS[
    (offset - DYNAMIC_ROTATION.length) % DYNAMIC_COMBINATIONS.length
  ]!;
}

export function championshipSeasonEffects(
  season: number,
): DuelSeasonEffects | undefined {
  const ids = championshipModifierIds(season);
  return ids.length > 0 ? { ids } : undefined;
}

export function championshipSeasonModifierDefinitions(
  season: number,
): readonly ChampionshipModifierDefinition[] {
  return championshipModifierIds(season).map(championshipModifierDefinition);
}

export function championshipConfigChangeLimit(season: number): number {
  return championshipModifierIds(season).includes("ironman")
    ? 1
    : CHAMPIONSHIP_CONFIG_CHANGES;
}

export function championshipSeasonLabel(season: number): string {
  const labels = [
    "Open field",
    "Tight margins",
    "Rivals adapt",
    "Mixed pressure",
    "Final bracket",
  ];
  const safeSeason = Math.max(1, Math.floor(season));
  if (safeSeason <= labels.length) return labels[safeSeason - 1]!;
  return championshipModifierIds(safeSeason)
    .map((id) => championshipModifierDefinition(id).name)
    .join(" + ");
}

export interface ChampionshipCalendarEntry {
  season: number;
  label: string;
  modifierIds: readonly ChampionshipModifierId[];
  modifiers: readonly ChampionshipModifierDefinition[];
  changes: number;
}

export function championshipSeasonCalendar(
  season: number,
  count = 4,
): readonly ChampionshipCalendarEntry[] {
  const safeCount = Math.max(1, Math.min(4, Math.floor(count)));
  return Array.from({ length: safeCount }, (_, index) => {
    const nextSeason = Math.max(1, Math.floor(season)) + index;
    const modifierIds = championshipModifierIds(nextSeason);
    return {
      season: nextSeason,
      label: championshipSeasonLabel(nextSeason),
      modifierIds,
      modifiers: modifierIds.map(championshipModifierDefinition),
      changes: championshipConfigChangeLimit(nextSeason),
    };
  });
}

export function championshipMasteryReward(id: ChampionshipModifierId): string {
  return `${championshipModifierDefinition(id).name} badge · permanent mastery`;
}

export function championshipScoreForStage(
  season: number,
  stage: number,
  outcome: DuelOutcome,
): number {
  const base = championshipScoreForOutcome(outcome);
  return championshipModifierIds(season).includes("high-stakes") &&
    stage === CHAMPIONSHIP_ORDER.length - 1
    ? base * 2
    : base;
}

function championshipStageUsesSeasonalScore(
  memory: ChampionshipMemory,
  result: Pick<
    ChampionshipStageResult,
    "season" | "stage" | "outcome" | "points" | "modifierIds"
  >,
): boolean {
  if (result.modifierIds !== undefined) return true;
  const archived = memory.seasons.find(
    (record) => record.season === result.season,
  );
  if (archived?.modifierIds !== undefined) return true;
  const knownStages = [
    ...memory.stageResults,
    ...(archived?.stages ?? []),
  ].filter((stage) => stage.season === result.season);
  if (
    knownStages.some(
      (stage) => stage.points !== championshipLegacyStageScore(stage.outcome),
    )
  ) {
    return true;
  }
  // A pre-marker save can still be mid-season. There is no completed archive
  // to identify it as a legacy 3/1/0 record, so keep the active high-stakes
  // season on its original seasonal contract.
  if (
    archived === undefined &&
    memory.status !== "complete" &&
    championshipModifierIds(result.season).includes("high-stakes")
  ) {
    return true;
  }
  // Before seasonal scoring shipped, persisted stages had no marker and used
  // the classic 3/1/0 table. High Stakes losses are numerically identical
  // (both award zero), so classify an unmarked zero as legacy unless a
  // non-zero persisted value proves that the seasonal finale was applied.
  const seasonalWon = championshipScoreForStage(
    result.season,
    result.stage,
    "won",
  );
  if (seasonalWon === championshipScoreForOutcome("won")) return true;
  return result.points !== championshipLegacyStageScore(result.outcome);
}

function championshipStageScoreForOutcome(
  memory: ChampionshipMemory,
  result: ChampionshipStageResult,
  outcome: DuelOutcome,
): number {
  return championshipStageUsesSeasonalScore(memory, result)
    ? championshipScoreForStage(memory.season, result.stage, outcome)
    : championshipScoreForOutcome(outcome);
}

export function championshipStageLevel(season: number): DuelLevel {
  return Math.max(1, Math.min(5, Math.floor(season))) as DuelLevel;
}

export function championshipPressureLabel(season: number): string {
  return `level ${championshipStageLevel(season)} conditions`;
}

export function championshipCurrentStage(memory: ChampionshipMemory): number {
  return (
    memory.activeStage ??
    Math.min(memory.stageResults.length, CHAMPIONSHIP_ORDER.length - 1)
  );
}

export function championshipScoreForOutcome(outcome: DuelOutcome): number {
  return outcome === "won" ? 3 : outcome === "tied" ? 1 : 0;
}

function championshipRivalScoreForOutcome(outcome: DuelOutcome): number {
  return outcome === "won" ? 0 : outcome === "tied" ? 1 : 3;
}

function championshipRivalScoreForStage(
  season: number,
  stage: number,
  outcome: DuelOutcome,
): number {
  const multiplier =
    championshipModifierIds(season).includes("high-stakes") &&
    stage === CHAMPIONSHIP_ORDER.length - 1
      ? 2
      : 1;
  return championshipRivalScoreForOutcome(outcome) * multiplier;
}

export function championshipMedalForScore(
  score: number,
): ChampionshipMedal | null {
  if (score >= 12) return "platinum";
  if (score >= 9) return "gold";
  if (score >= 6) return "silver";
  if (score >= 3) return "bronze";
  return null;
}

/** Deterministic parallel form gives every contender four 0/1/3-point rounds. */
export function championshipRivalStagePoints(
  season: number,
  stage: number,
  rival: DuelRivalId,
): number {
  return championshipRivalStagePointsAt(season, stage, rival, true);
}

function championshipRivalStagePointsAt(
  season: number,
  stage: number,
  rival: DuelRivalId,
  seasonal: boolean,
): number {
  const safeSeason = Math.max(1, Math.floor(season));
  const safeStage = Math.max(0, Math.floor(stage));
  const rivalOffset = CHAMPIONSHIP_ORDER.indexOf(rival);
  const multiplier =
    seasonal &&
    championshipModifierIds(safeSeason).includes("high-stakes") &&
    safeStage === CHAMPIONSHIP_ORDER.length - 1
      ? 2
      : 1;
  if ((safeSeason - 1) % CHAMPIONSHIP_ORDER.length === rivalOffset)
    return 3 * multiplier;
  const form = RIVAL_FORM[rival];
  return (
    form[(safeSeason - 1 + safeStage + rivalOffset) % form.length]! * multiplier
  );
}

export function championshipRewardForMedal(medal: ChampionshipMedal): string {
  switch (medal) {
    case "platinum":
      return "Platinum crest · perfect season archive";
    case "gold":
      return "Gold crest · champion archive";
    case "silver":
      return "Silver crest · podium archive";
    case "bronze":
      return "Bronze crest · season archive";
  }
}

export function championshipCanChangeBuild(
  memory: ChampionshipMemory,
  buildSignature: string,
): { allowed: boolean; cost: number; reason: string } {
  if (memory.activeStage !== null) {
    return {
      allowed: false,
      cost: 0,
      reason: "Finish the active stage first.",
    };
  }
  const previous = memory.stageResults.at(-1)?.buildSignature;
  const changing = previous !== undefined && previous !== buildSignature;
  const cost = changing ? 1 : 0;
  const changeLimit = championshipConfigChangeLimit(memory.season);
  if (memory.configChangesUsed + cost > changeLimit) {
    return {
      allowed: false,
      cost,
      reason: `No configuration changes left this season (${changeLimit}).`,
    };
  }
  return {
    allowed: true,
    cost,
    reason: changing
      ? "Uses one configuration change."
      : "Keeps the current configuration.",
  };
}

export function beginChampionshipStage(
  memory: ChampionshipMemory,
  stage: number,
  buildId: string,
  buildSignature: string,
): { memory: ChampionshipMemory; error: string | null } {
  if (memory.status === "complete")
    return { memory, error: "Start the next season first." };
  if (memory.activeStage !== null)
    return { memory, error: "Finish the active championship stage first." };
  if (
    stage !== memory.stageResults.length ||
    stage < 0 ||
    stage >= CHAMPIONSHIP_ORDER.length
  ) {
    return { memory, error: "Championship stages must be played in order." };
  }
  const change = championshipCanChangeBuild(memory, buildSignature);
  if (!change.allowed) return { memory, error: change.reason };
  return {
    memory: {
      ...memory,
      status: "active",
      activeStage: stage,
      activeBuildId: buildId,
      activeBuildSignature: buildSignature,
      configChangesUsed: memory.configChangesUsed + change.cost,
    },
    error: null,
  };
}

export function recordChampionshipStage(
  memory: ChampionshipMemory,
  result: Omit<ChampionshipStageResult, "season"> & { season?: number },
): ChampionshipMemory {
  if (memory.activeStage === null || result.stage !== memory.activeStage)
    return memory;
  if (
    memory.stageResults.some(
      (item) => item.stage === result.stage && item.season === memory.season,
    )
  )
    return memory;
  const stageResult: ChampionshipStageResult = {
    ...result,
    season: memory.season,
    modifierIds: championshipModifierIds(memory.season),
    points: championshipScoreForStage(
      memory.season,
      result.stage,
      result.outcome,
    ),
  };
  const stageResults = [...memory.stageResults, stageResult].sort(
    (left, right) => left.stage - right.stage,
  );
  const score = stageResults.reduce(
    (total, item) =>
      total +
      championshipScoreForStage(memory.season, item.stage, item.outcome),
    0,
  );
  if (stageResults.length < CHAMPIONSHIP_ORDER.length) {
    return {
      ...memory,
      status: "ready",
      stageResults,
      activeStage: null,
      activeBuildId: null,
      activeBuildSignature: null,
    };
  }
  const medal = championshipMedalForScore(score);
  const record: ChampionshipSeasonRecord = {
    season: memory.season,
    score,
    medal,
    reward: medal
      ? championshipRewardForMedal(medal)
      : "No medal · review the replay archive",
    completedAt: stageResult.finishedAt,
    stages: stageResults,
    modifierIds: championshipModifierIds(memory.season),
  };
  const collectedCrests = medal
    ? [...new Set([...(memory.collectedCrests ?? []), medal])]
    : (memory.collectedCrests ?? []);
  const activeModifiers = championshipModifierIds(memory.season);
  const mastery = [...(memory.mastery ?? [])];
  for (const id of activeModifiers) {
    const previous = mastery.find((record) => record.id === id);
    const next = {
      id,
      clears: (previous?.clears ?? 0) + 1,
      bestScore: Math.max(previous?.bestScore ?? 0, score),
      reward: championshipMasteryReward(id),
      lastSeason: memory.season,
    };
    const index = mastery.findIndex((record) => record.id === id);
    if (index >= 0) mastery[index] = next;
    else mastery.push(next);
  }
  return {
    ...memory,
    status: "complete",
    stageResults,
    activeStage: null,
    activeBuildId: null,
    activeBuildSignature: null,
    collectedCrests,
    mastery,
    seasons: [
      ...memory.seasons.filter((item) => item.season !== record.season),
      record,
    ].slice(-100),
    bestScore: Math.max(memory.bestScore, score),
  };
}

export function startNextChampionshipSeason(
  memory: ChampionshipMemory,
): ChampionshipMemory {
  if (memory.status !== "complete") return memory;
  return {
    ...memory,
    season: memory.season + 1,
    status: "ready",
    stageResults: [],
    activeStage: null,
    activeBuildId: null,
    activeBuildSignature: null,
    configChangesUsed: 0,
  };
}

export interface ChampionshipStanding {
  id: "player" | DuelRivalId;
  name: string;
  points: number;
  rank: number;
}

export function championshipStandings(
  memory: ChampionshipMemory,
): ChampionshipStanding[] {
  const points: Record<string, number> = {
    player: 0,
    oren: 0,
    sana: 0,
    ivo: 0,
    mara: 0,
  };
  for (const result of memory.stageResults) {
    // Persisted points are authoritative for legacy records. Newly settled
    // stages carry modifierIds and already contain their seasonal score.
    points.player = (points.player ?? 0) + result.points;
    const seasonal = championshipStageUsesSeasonalScore(memory, result);
    for (const rival of CHAMPIONSHIP_ORDER) {
      points[rival] =
        (points[rival] ?? 0) +
        (rival === result.rival
          ? seasonal
            ? championshipRivalScoreForStage(
                memory.season,
                result.stage,
                result.outcome,
              )
            : championshipRivalScoreForOutcome(result.outcome)
          : championshipRivalStagePointsAt(
              memory.season,
              result.stage,
              rival,
              seasonal,
            ));
    }
  }
  const names: Record<string, string> = {
    player: "You",
    oren: "Oren",
    sana: "Sana",
    ivo: "Ivo",
    mara: "Mara",
  };
  const sorted = Object.entries(points)
    .map(([id, value]) => ({
      id: id as ChampionshipStanding["id"],
      name: names[id]!,
      points: value,
      rank: 0,
    }))
    .sort(
      (left, right) =>
        right.points - left.points ||
        ["player", ...CHAMPIONSHIP_ORDER].indexOf(left.id) -
          ["player", ...CHAMPIONSHIP_ORDER].indexOf(right.id),
    );
  let lastPoints: number | null = null;
  let lastRank = 0;
  return sorted.map((standing, index) => {
    if (lastPoints !== standing.points) {
      lastPoints = standing.points;
      lastRank = index + 1;
    }
    return { ...standing, rank: lastRank };
  });
}

export const CHAMPIONSHIP_PLANNER_STORAGE_KEY =
  "goldilocks-rival-championship-planner-v1";

export type ChampionshipPlannerSlot = "A" | "B";

export interface ChampionshipPlannerMemory {
  version: 1;
  activePlan: ChampionshipPlannerSlot;
  planA: string[];
  planB: string[];
}

function validPlannerPlan(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.length === CHAMPIONSHIP_ORDER.length &&
    value.every((item) => typeof item === "string" && item.length > 0)
  );
}

export function createInitialChampionshipPlannerMemory(
  buildId = "current",
): ChampionshipPlannerMemory {
  return {
    version: 1,
    activePlan: "A",
    planA: Array(CHAMPIONSHIP_ORDER.length).fill(buildId),
    planB: Array(CHAMPIONSHIP_ORDER.length).fill(buildId),
  };
}

export function loadChampionshipPlannerMemory(
  fallbackBuildId = "current",
): ChampionshipPlannerMemory {
  const fallback = createInitialChampionshipPlannerMemory(fallbackBuildId);
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(CHAMPIONSHIP_PLANNER_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return fallback;
    const value = parsed as Partial<ChampionshipPlannerMemory>;
    if (
      value.version !== 1 ||
      (value.activePlan !== "A" && value.activePlan !== "B") ||
      !validPlannerPlan(value.planA) ||
      !validPlannerPlan(value.planB)
    )
      return fallback;
    return {
      version: 1,
      activePlan: value.activePlan,
      planA: [...value.planA],
      planB: [...value.planB],
    };
  } catch {
    return fallback;
  }
}

export function persistChampionshipPlannerMemory(
  memory: ChampionshipPlannerMemory,
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      CHAMPIONSHIP_PLANNER_STORAGE_KEY,
      JSON.stringify(memory),
    );
  } catch {
    // Planning is a read-only aid. A storage failure cannot affect the season.
  }
}

export interface ChampionshipForecastStage {
  stage: number;
  rival: DuelRivalId;
  level: DuelLevel;
  buildId: string;
  buildSignature: string;
  settled: boolean;
  eligible: boolean;
  changedBuild: boolean;
  changeCost: number;
  outcome: DuelOutcome | null;
  points: number;
  margin: number | null;
  playerMetric: number | null;
  rivalMetric: number | null;
  error: string | null;
  attempt: DuelAttempt | null;
}

export interface ChampionshipForecast {
  stages: ChampionshipForecastStage[];
  score: number;
  rank: number;
  standings: ChampionshipStanding[];
  changesUsed: number;
  feasible: boolean;
  error: string | null;
}

function buildSignatureForPlanner(build: BuildSnapshot): string {
  return JSON.stringify(build);
}

function settledForecastStage(
  result: ChampionshipStageResult,
): ChampionshipForecastStage {
  return {
    stage: result.stage,
    rival: result.rival,
    level: result.level,
    buildId: result.buildId,
    buildSignature: result.buildSignature,
    settled: true,
    eligible: true,
    changedBuild: result.changedBuild,
    changeCost: result.changedBuild ? 1 : 0,
    outcome: result.outcome,
    points: result.points,
    margin: result.margin,
    playerMetric: null,
    rivalMetric: null,
    error: null,
    attempt: null,
  };
}

function forecastStage(
  state: SimulationState,
  duelMemory: DuelMemory,
  season: number,
  stage: number,
  level: DuelLevel,
  buildId: string,
  build: BuildSnapshot,
  seasonEffects?: DuelSeasonEffects,
): ChampionshipForecastStage {
  const rival = CHAMPIONSHIP_ORDER[stage]!;
  const started = startDuel(
    state,
    { ...duelMemory, active: null },
    rival,
    level,
    0,
    build,
    { championship: true, seasonEffects },
  );
  if (started.error || !started.memory.active) {
    return {
      stage,
      rival,
      level,
      buildId,
      buildSignature: buildSignatureForPlanner(build),
      settled: false,
      eligible: false,
      changedBuild: false,
      changeCost: 0,
      outcome: null,
      points: 0,
      margin: null,
      playerMetric: null,
      rivalMetric: null,
      error: started.error ?? "The forecast lane is unavailable.",
      attempt: null,
    };
  }
  const finished = finishDuel(started.memory, DUEL_RACE_SECONDS * 1000 + 1);
  const attempt = finished.active;
  if (!attempt || attempt.outcome === null) {
    return {
      stage,
      rival,
      level,
      buildId,
      buildSignature: buildSignatureForPlanner(build),
      settled: false,
      eligible: false,
      changedBuild: false,
      changeCost: 0,
      outcome: null,
      points: 0,
      margin: null,
      playerMetric: null,
      rivalMetric: null,
      error: "The forecast did not settle inside the duel window.",
      attempt: null,
    };
  }
  return {
    stage,
    rival,
    level,
    buildId,
    buildSignature: buildSignatureForPlanner(build),
    settled: false,
    eligible: true,
    changedBuild: false,
    changeCost: 0,
    outcome: attempt.outcome,
    points: championshipScoreForStage(season, stage, attempt.outcome),
    margin: duelMargin(attempt),
    playerMetric: attempt.playerMetric,
    rivalMetric: attempt.rivalMetric,
    error: null,
    attempt,
  };
}

export function championshipForecastPlan(
  state: SimulationState,
  memory: ChampionshipMemory,
  buildIds: readonly string[],
  builds: readonly (BuildSnapshot | null)[],
  duelMemory: DuelMemory = createInitialDuelMemory(),
): ChampionshipForecast {
  const stages: ChampionshipForecastStage[] = [];
  const projectedResults: ChampionshipStageResult[] = [...memory.stageResults];
  let changesUsed = memory.configChangesUsed;
  const changeLimit = championshipConfigChangeLimit(memory.season);
  let previousSignature = memory.stageResults.at(-1)?.buildSignature;
  let feasible = memory.activeStage === null;
  let error =
    memory.activeStage === null ? null : "Finish the active stage first.";

  for (let stage = 0; stage < CHAMPIONSHIP_ORDER.length; stage += 1) {
    const settled = memory.stageResults[stage];
    if (settled) {
      stages.push(settledForecastStage(settled));
      previousSignature = settled.buildSignature;
      continue;
    }
    const build = builds[stage] ?? null;
    const buildId = buildIds[stage] ?? "current";
    if (!build) {
      feasible = false;
      error ??= `Choose a build for ${duelDefinition(CHAMPIONSHIP_ORDER[stage]!).name}.`;
      stages.push({
        stage,
        rival: CHAMPIONSHIP_ORDER[stage]!,
        level: championshipStageLevel(memory.season),
        buildId,
        buildSignature: "",
        settled: false,
        eligible: false,
        changedBuild: false,
        changeCost: 0,
        outcome: null,
        points: 0,
        margin: null,
        playerMetric: null,
        rivalMetric: null,
        error: error,
        attempt: null,
      });
      continue;
    }
    const signature = buildSignatureForPlanner(build);
    const changedBuild =
      previousSignature !== undefined && previousSignature !== signature;
    const changeCost = changedBuild ? 1 : 0;
    if (changesUsed + changeCost > changeLimit) {
      feasible = false;
      const changeLimitLabel =
        changeLimit === 1
          ? "one"
          : changeLimit === 2
            ? "two"
            : `${changeLimit}`;
      error ??= `This plan needs more than ${changeLimitLabel} configuration change${changeLimit === 1 ? "" : "s"}.`;
      stages.push({
        stage,
        rival: CHAMPIONSHIP_ORDER[stage]!,
        level: championshipStageLevel(memory.season),
        buildId,
        buildSignature: signature,
        settled: false,
        eligible: false,
        changedBuild,
        changeCost,
        outcome: null,
        points: 0,
        margin: null,
        playerMetric: null,
        rivalMetric: null,
        error: `Only ${changeLimit} rig change${changeLimit === 1 ? " is" : "s are"} available.`,
        attempt: null,
      });
      continue;
    }
    const projected = forecastStage(
      state,
      duelMemory,
      memory.season,
      stage,
      championshipStageLevel(memory.season),
      buildId,
      build,
      championshipSeasonEffects(memory.season),
    );
    projected.changedBuild = changedBuild;
    projected.changeCost = changeCost;
    stages.push(projected);
    if (!projected.eligible || projected.outcome === null) {
      feasible = false;
      error ??= projected.error ?? "The forecast lane is unavailable.";
      continue;
    }
    changesUsed += changeCost;
    previousSignature = signature;
    projectedResults.push({
      season: memory.season,
      stage,
      rival: projected.rival,
      level: projected.level,
      outcome: projected.outcome,
      points: projected.points,
      margin: projected.margin ?? 0,
      buildId,
      buildSignature: signature,
      changedBuild,
      finishedAt: 0,
      modifierIds: championshipModifierIds(memory.season),
    });
  }
  const standings = championshipStandings({
    ...memory,
    stageResults: projectedResults,
  });
  const player = standings.find((standing) => standing.id === "player");
  return {
    stages,
    score: stages.reduce((total, stage) => total + stage.points, 0),
    rank: player?.rank ?? standings.length,
    standings,
    changesUsed,
    feasible,
    error,
  };
}

export interface ChampionshipOdds {
  remaining: number;
  currentScore: number;
  currentRank: number;
  sharedFirst: readonly DuelOutcome[] | null;
  outrightFirst: readonly DuelOutcome[] | null;
  sharedPoints: number | null;
  outrightPoints: number | null;
}

function outcomeSequences(length: number): DuelOutcome[][] {
  if (length <= 0) return [[]];
  const previous = outcomeSequences(length - 1);
  return previous.flatMap((sequence) =>
    (["won", "tied", "lost"] as const).map((outcome) => [...sequence, outcome]),
  );
}

function projectedResultForOutcome(
  memory: ChampionshipMemory,
  stage: number,
  outcome: DuelOutcome,
): ChampionshipStageResult {
  return {
    season: memory.season,
    stage,
    rival: CHAMPIONSHIP_ORDER[stage]!,
    level: championshipStageLevel(memory.season),
    outcome,
    points: championshipScoreForStage(memory.season, stage, outcome),
    margin: 0,
    buildId: "odds",
    buildSignature: `odds-${stage}`,
    changedBuild: false,
    finishedAt: 0,
    modifierIds: championshipModifierIds(memory.season),
  };
}

function sequencePoints(
  sequence: readonly DuelOutcome[],
  season = 1,
  startStage = 0,
): number {
  return sequence.reduce(
    (total, outcome, index) =>
      total + championshipScoreForStage(season, startStage + index, outcome),
    0,
  );
}

function betterSequence(
  left: readonly DuelOutcome[],
  right: readonly DuelOutcome[],
  season = 1,
  startStage = 0,
): boolean {
  const leftPoints = sequencePoints(left, season, startStage);
  const rightPoints = sequencePoints(right, season, startStage);
  if (leftPoints !== rightPoints) return leftPoints < rightPoints;
  const leftWins = left.filter((outcome) => outcome === "won").length;
  const rightWins = right.filter((outcome) => outcome === "won").length;
  return leftWins < rightWins;
}

export function championshipOdds(memory: ChampionshipMemory): ChampionshipOdds {
  const currentStandings = championshipStandings(memory);
  const currentPlayer = currentStandings.find(
    (standing) => standing.id === "player",
  );
  const remaining = Math.max(
    0,
    CHAMPIONSHIP_ORDER.length - memory.stageResults.length,
  );
  let sharedFirst: readonly DuelOutcome[] | null = null;
  let outrightFirst: readonly DuelOutcome[] | null = null;
  for (const sequence of outcomeSequences(remaining)) {
    const projected = {
      ...memory,
      stageResults: [
        ...memory.stageResults,
        ...sequence.map((outcome, index) =>
          projectedResultForOutcome(
            memory,
            memory.stageResults.length + index,
            outcome,
          ),
        ),
      ],
    };
    const standings = championshipStandings(projected);
    const player = standings.find((standing) => standing.id === "player");
    if (!player || player.rank !== 1) continue;
    const outright = standings.every(
      (standing) => standing.id === "player" || standing.points < player.points,
    );
    if (
      sharedFirst === null ||
      betterSequence(
        sequence,
        sharedFirst,
        memory.season,
        memory.stageResults.length,
      )
    )
      sharedFirst = sequence;
    if (
      outright &&
      (outrightFirst === null ||
        betterSequence(
          sequence,
          outrightFirst,
          memory.season,
          memory.stageResults.length,
        ))
    )
      outrightFirst = sequence;
  }
  return {
    remaining,
    currentScore: memory.stageResults.reduce(
      (total, result) => total + result.points,
      0,
    ),
    currentRank: currentPlayer?.rank ?? 1,
    sharedFirst,
    outrightFirst,
    sharedPoints: sharedFirst
      ? sequencePoints(sharedFirst, memory.season, memory.stageResults.length) +
        (currentPlayer?.points ?? 0)
      : null,
    outrightPoints: outrightFirst
      ? sequencePoints(
          outrightFirst,
          memory.season,
          memory.stageResults.length,
        ) + (currentPlayer?.points ?? 0)
      : null,
  };
}

export interface ChampionshipDebrief {
  lostPoints: number;
  missedStages: number;
  alternative: {
    stage: number;
    rival: DuelRivalId;
    buildId: string;
    outcome: DuelOutcome;
    gain: number;
  } | null;
  fallback: string | null;
}

export function championshipDebrief(
  state: SimulationState,
  memory: ChampionshipMemory,
  candidates: readonly DuelBuildOption[],
  duelMemory: DuelMemory = createInitialDuelMemory(),
): ChampionshipDebrief {
  const missed = memory.stageResults.filter(
    (result) =>
      result.points < championshipStageScoreForOutcome(memory, result, "won"),
  );
  let alternative: ChampionshipDebrief["alternative"] = null;
  for (const result of missed) {
    const previousSignature =
      result.stage === 0
        ? undefined
        : memory.stageResults[result.stage - 1]?.buildSignature;
    const usedBefore = memory.stageResults
      .slice(0, result.stage)
      .filter((item) => item.changedBuild).length;
    const changeLimit = championshipConfigChangeLimit(memory.season);
    for (const candidate of candidates) {
      const signature = buildSignatureForPlanner(candidate.build);
      const changeCost =
        previousSignature !== undefined && previousSignature !== signature
          ? 1
          : 0;
      if (usedBefore + changeCost > changeLimit) continue;
      const forecast = forecastStage(
        state,
        duelMemory,
        memory.season,
        result.stage,
        result.level,
        candidate.id,
        candidate.build,
        championshipSeasonEffects(memory.season),
      );
      if (!forecast.eligible || forecast.outcome === null) continue;
      const gain = forecast.points - result.points;
      if (gain > 0 && (alternative === null || gain > alternative.gain)) {
        alternative = {
          stage: result.stage,
          rival: result.rival,
          buildId: candidate.id,
          outcome: forecast.outcome,
          gain,
        };
      }
    }
  }
  return {
    lostPoints: missed.reduce(
      (total, result) =>
        total +
        (championshipStageScoreForOutcome(memory, result, "won") -
          result.points),
      0,
    ),
    missedStages: missed.length,
    alternative,
    fallback:
      alternative === null
        ? "No current rig clears a missed stage in the same locked lane. Revisit Build Lab before the next season."
        : null,
  };
}
