import type { DuelLevel, DuelOutcome, DuelRivalId } from "./rivalDuels";

export const CHAMPIONSHIP_STORAGE_KEY = "goldilocks-rival-championship-v1";
export const CHAMPIONSHIP_VERSION = 1 as const;
export const CHAMPIONSHIP_CONFIG_CHANGES = 2;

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
}

export interface ChampionshipSeasonRecord {
  season: number;
  score: number;
  medal: ChampionshipMedal | null;
  reward: string;
  completedAt: number;
  stages: readonly ChampionshipStageResult[];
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
}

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
    result.points <= 3 &&
    result.points === championshipScoreForOutcome(result.outcome) &&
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
    record.score <= 12 &&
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
    record.score ===
      record.stages.reduce(
        (total, stage) => total + championshipScoreForOutcome(stage.outcome),
        0,
      )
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
    left.finishedAt === right.finishedAt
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
    validCompletedArchive(memory) &&
    (memory.collectedCrests === undefined ||
      (Array.isArray(memory.collectedCrests) &&
        memory.collectedCrests.length <= CHAMPIONSHIP_MEDALS.length &&
        new Set(memory.collectedCrests).size ===
          memory.collectedCrests.length &&
        memory.collectedCrests.every(validMedal))) &&
    finite(memory.bestScore) &&
    memory.bestScore >= 0 &&
    memory.bestScore <= 12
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
    bestScore: Math.max(
      memory.bestScore,
      ...seasons.map((record) => record.score),
      0,
    ),
  };
}

export function championshipStageLevel(season: number): DuelLevel {
  return Math.max(1, Math.min(5, Math.floor(season))) as DuelLevel;
}

export function championshipSeasonLabel(season: number): string {
  const labels = [
    "Open field",
    "Tight margins",
    "Rivals adapt",
    "Mixed pressure",
    "Final bracket",
  ];
  return labels[
    Math.min(labels.length - 1, Math.max(0, Math.floor(season) - 1))
  ]!;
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
  const safeSeason = Math.max(1, Math.floor(season));
  const safeStage = Math.max(0, Math.floor(stage));
  const rivalOffset = CHAMPIONSHIP_ORDER.indexOf(rival);
  if ((safeSeason - 1) % CHAMPIONSHIP_ORDER.length === rivalOffset) return 3;
  const form = RIVAL_FORM[rival];
  return form[(safeSeason - 1 + safeStage + rivalOffset) % form.length]!;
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
  if (memory.configChangesUsed + cost > CHAMPIONSHIP_CONFIG_CHANGES) {
    return {
      allowed: false,
      cost,
      reason: "No configuration changes left this season.",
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
  };
  const stageResults = [...memory.stageResults, stageResult].sort(
    (left, right) => left.stage - right.stage,
  );
  const score = stageResults.reduce((total, item) => total + item.points, 0);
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
  };
  const collectedCrests = medal
    ? [...new Set([...(memory.collectedCrests ?? []), medal])]
    : (memory.collectedCrests ?? []);
  return {
    ...memory,
    status: "complete",
    stageResults,
    activeStage: null,
    activeBuildId: null,
    activeBuildSignature: null,
    collectedCrests,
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
    points.player = (points.player ?? 0) + result.points;
    for (const rival of CHAMPIONSHIP_ORDER) {
      points[rival] =
        (points[rival] ?? 0) +
        (rival === result.rival
          ? championshipRivalScoreForOutcome(result.outcome)
          : championshipRivalStagePoints(memory.season, result.stage, rival));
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
