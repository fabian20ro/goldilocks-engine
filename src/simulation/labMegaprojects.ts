import { findLaboratoryPipeline } from "./laboratoryCatalog";
import { findResearcher } from "./researchCatalog";
import { researchTeamProfile } from "./research";
import type {
  LaboratoryInfrastructureMode,
  LaboratoryMegaprojectChoiceId,
  LaboratoryMegaprojectId,
  LaboratoryMegaprojectRecord,
  LaboratoryMegaprojectRewardId,
  LaboratoryMegaprojectState,
  LaboratoryMegaprojectStatus,
  LaboratoryPipelineId,
  LaboratoryPipelineSettlement,
  LaboratoryState,
  LaboratoryMachineSpecialization,
} from "./types";

export interface LaboratoryMegaprojectStage {
  id: string;
  name: string;
  pipelineId: LaboratoryPipelineId;
  targetRuns: number;
  choices: readonly LaboratoryMegaprojectChoice[];
}

export interface LaboratoryMegaprojectChoice {
  id: LaboratoryMegaprojectChoiceId;
  label: string;
  description: string;
  rewardId?: LaboratoryMegaprojectRewardId;
}

export interface LaboratoryMegaprojectSpec {
  id: LaboratoryMegaprojectId;
  name: string;
  shortName: string;
  description: string;
  preferredDisciplines: readonly string[];
  complementaryDisciplines: readonly string[];
  minSupportResearchers: number;
  minMachines: number;
  minInfrastructureTier?: {
    upgrade: "power" | "cooling" | "space";
    tier: number;
  };
  requiredSpecializations: readonly LaboratoryMachineSpecialization[];
  requiredPipelines: readonly LaboratoryPipelineId[];
  stages: readonly LaboratoryMegaprojectStage[];
}

const PROJECT_IDS: readonly LaboratoryMegaprojectId[] = [
  "evidence-atlas",
  "adaptive-grid",
  "open-foundation",
];

const CHOICE_IDS: readonly LaboratoryMegaprojectChoiceId[] = [
  "atlas-small-slice",
  "atlas-wide-slice",
  "atlas-lock-seed",
  "atlas-independent-slice",
  "atlas-open-protocol",
  "atlas-private-validation",
  "grid-stagger-load",
  "grid-batch-load",
  "grid-capacity-first",
  "grid-efficiency-first",
  "grid-publish-map",
  "grid-keep-local",
  "foundation-archive-method",
  "foundation-teach-method",
  "foundation-two-person-review",
  "foundation-fast-review",
  "foundation-open-standard",
  "foundation-local-charter",
];

const choice = (
  id: LaboratoryMegaprojectChoiceId,
  label: string,
  description: string,
  rewardId?: LaboratoryMegaprojectRewardId,
): LaboratoryMegaprojectChoice => ({ id, label, description, rewardId });

export const LAB_MEGAPROJECTS: readonly LaboratoryMegaprojectSpec[] = [
  {
    id: "evidence-atlas",
    name: "Evidence Atlas",
    shortName: "Atlas",
    description:
      "Turn one reliable result into a repeatable map of what the lab actually knows.",
    preferredDisciplines: ["evaluation", "data"],
    complementaryDisciplines: ["systems", "theory"],
    minSupportResearchers: 1,
    minMachines: 1,
    requiredSpecializations: ["reproducibility"],
    requiredPipelines: ["reproducibility", "research"],
    stages: [
      {
        id: "anchor",
        name: "Anchor the claim",
        pipelineId: "reproducibility",
        targetRuns: 1,
        choices: [
          choice(
            "atlas-small-slice",
            "Keep a small slice",
            "Lower coordination cost; retain one extra documented trace.",
          ),
          choice(
            "atlas-wide-slice",
            "Widen the slice",
            "Spend more coordination for a stronger institutional comparison.",
          ),
        ],
      },
      {
        id: "map",
        name: "Map the unknowns",
        pipelineId: "research",
        targetRuns: 1,
        choices: [
          choice(
            "atlas-lock-seed",
            "Lock the seed",
            "Favor a replayable route; add a durable seed boundary.",
          ),
          choice(
            "atlas-independent-slice",
            "Use an independent slice",
            "Favor disagreement that can falsify the first result.",
          ),
        ],
      },
      {
        id: "publish",
        name: "Name the boundary",
        pipelineId: "reproducibility",
        targetRuns: 1,
        choices: [
          choice(
            "atlas-open-protocol",
            "Open the protocol",
            "Share a durable method: more documentation and institutional memory.",
            "atlas-open-protocol",
          ),
          choice(
            "atlas-private-validation",
            "Validate privately",
            "Protect a careful internal replay path before wider publication.",
            "atlas-private-validation",
          ),
        ],
      },
    ],
  },
  {
    id: "adaptive-grid",
    name: "Adaptive Grid",
    shortName: "Grid",
    description:
      "Coordinate research and delivery without letting one overloaded lane erase the other.",
    preferredDisciplines: ["systems", "evaluation"],
    complementaryDisciplines: ["data", "education"],
    minSupportResearchers: 1,
    minMachines: 2,
    minInfrastructureTier: { upgrade: "power", tier: 1 },
    requiredSpecializations: ["research", "delivery"],
    requiredPipelines: ["research", "delivery"],
    stages: [
      {
        id: "load",
        name: "Shape the load",
        pipelineId: "research",
        targetRuns: 1,
        choices: [
          choice(
            "grid-stagger-load",
            "Stagger the load",
            "Protect heat and power now; parallel throughput is slower.",
          ),
          choice(
            "grid-batch-load",
            "Batch the load",
            "Keep balanced parallel work; accept a tighter headroom margin.",
          ),
        ],
      },
      {
        id: "route",
        name: "Route the tradeoff",
        pipelineId: "delivery",
        targetRuns: 1,
        choices: [
          choice(
            "grid-capacity-first",
            "Capacity first",
            "Turn the next result into more power headroom.",
          ),
          choice(
            "grid-efficiency-first",
            "Efficiency first",
            "Turn the next result into retained method knowledge instead.",
          ),
        ],
      },
      {
        id: "prove",
        name: "Prove the grid",
        pipelineId: "research",
        targetRuns: 1,
        choices: [
          choice(
            "grid-publish-map",
            "Publish the capacity map",
            "Make the operating envelope legible to the next team.",
            "grid-capacity-map",
          ),
          choice(
            "grid-keep-local",
            "Keep the map local",
            "Prefer a smaller, more efficient lab playbook.",
            "grid-efficiency-map",
          ),
        ],
      },
    ],
  },
  {
    id: "open-foundation",
    name: "Open Foundation",
    shortName: "Foundation",
    description:
      "Make the laboratory teachable so its method survives the people who started it.",
    preferredDisciplines: ["theory", "education"],
    complementaryDisciplines: ["systems", "evaluation", "data"],
    minSupportResearchers: 2,
    minMachines: 2,
    minInfrastructureTier: { upgrade: "space", tier: 1 },
    requiredSpecializations: ["reproducibility", "research"],
    requiredPipelines: ["reproducibility", "research", "delivery"],
    stages: [
      {
        id: "archive",
        name: "Archive the method",
        pipelineId: "reproducibility",
        targetRuns: 1,
        choices: [
          choice(
            "foundation-archive-method",
            "Archive the method",
            "Slow the handoff; leave a trace another person can replay.",
          ),
          choice(
            "foundation-teach-method",
            "Teach the method",
            "Spend mentor attention now; spread the shared vocabulary sooner.",
          ),
        ],
      },
      {
        id: "review",
        name: "Review together",
        pipelineId: "research",
        targetRuns: 1,
        choices: [
          choice(
            "foundation-two-person-review",
            "Two-person review",
            "Trade speed for a stronger institutional handoff.",
          ),
          choice(
            "foundation-fast-review",
            "Fast review",
            "Ship the lesson sooner; accept less shared context.",
          ),
        ],
      },
      {
        id: "handoff",
        name: "Choose the handoff",
        pipelineId: "delivery",
        targetRuns: 1,
        choices: [
          choice(
            "foundation-open-standard",
            "Open standard",
            "Publish a method others can adopt; reputation follows the evidence.",
            "foundation-open-standard",
          ),
          choice(
            "foundation-local-charter",
            "Local charter",
            "Keep the lab smaller while investing in retained institutional memory.",
            "foundation-local-charter",
          ),
        ],
      },
    ],
  },
];

const PROJECT_MAP = new Map(
  LAB_MEGAPROJECTS.map((project) => [project.id, project]),
);

export function isLaboratoryMegaprojectId(
  value: unknown,
): value is LaboratoryMegaprojectId {
  return (
    typeof value === "string" &&
    (PROJECT_IDS as readonly string[]).includes(value)
  );
}

export function isLaboratoryMegaprojectChoiceId(
  value: unknown,
): value is LaboratoryMegaprojectChoiceId {
  return (
    typeof value === "string" &&
    (CHOICE_IDS as readonly string[]).includes(value)
  );
}

export function findLaboratoryMegaproject(
  id: unknown,
): LaboratoryMegaprojectSpec | undefined {
  return isLaboratoryMegaprojectId(id) ? PROJECT_MAP.get(id) : undefined;
}

export function laboratoryMegaprojectStage(
  project: LaboratoryMegaprojectSpec,
  stageIndex: number,
): LaboratoryMegaprojectStage | undefined {
  return project.stages[stageIndex];
}

function emptyCreditKeys(): readonly string[] {
  return [];
}

function initialMegaprojectRecord(
  id: LaboratoryMegaprojectId,
): LaboratoryMegaprojectRecord {
  return {
    id,
    status: "available",
    stageIndex: 0,
    stageProgress: 0,
    leadResearcherId: null,
    supportResearcherIds: [],
    choiceIds: [],
    creditedRunKeys: emptyCreditKeys(),
    teamScore: 0,
    startedAtTick: null,
    completedAtTick: null,
    successfulRuns: 0,
    failedRuns: 0,
    rewardId: null,
  };
}

export function createInitialLaboratoryMegaprojectState(): LaboratoryMegaprojectState {
  return {
    records: PROJECT_IDS.map(initialMegaprojectRecord),
    activeProjectId: null,
    lastProjectId: null,
  };
}

function finiteSafeTick(value: unknown, maxTick: number): boolean {
  return (
    Number.isSafeInteger(value) &&
    (value as number) >= 0 &&
    (value as number) <= maxTick
  );
}

function projectChoice(
  project: LaboratoryMegaprojectSpec,
  choiceId: LaboratoryMegaprojectChoiceId,
  stageIndex: number,
): LaboratoryMegaprojectChoice | undefined {
  return project.stages[stageIndex]?.choices.find(
    (item) => item.id === choiceId,
  );
}

function allChoiceIds(project: LaboratoryMegaprojectSpec): Set<string> {
  return new Set(
    project.stages.flatMap((stage) => stage.choices.map((item) => item.id)),
  );
}

type LaboratoryMegaprojectValidationContext = Pick<
  LaboratoryState,
  "collaboratorIds" | "pipelines"
>;

interface LaboratoryMegaprojectRunKey {
  pipelineId: LaboratoryPipelineId;
  sequence: number;
}

interface LaboratoryMegaprojectCreditedRun extends LaboratoryMegaprojectRunKey {
  completed: boolean;
  finishedAtTick: number;
}

interface LaboratoryMegaprojectPipelineAccounting {
  completedRuns: number;
  failedRuns: number;
  totalRuns: number;
  lastRunTick: number | null;
  settledRuns?: readonly LaboratoryPipelineSettlement[];
}

interface LaboratoryMegaprojectHistoryCursor {
  stageIndex: number;
  stageProgress: number;
  successes: number;
}

function parseLaboratoryMegaprojectRunKey(
  key: unknown,
  project: LaboratoryMegaprojectSpec,
): LaboratoryMegaprojectRunKey | null {
  if (typeof key !== "string") return null;
  const match = /^([a-z][a-z0-9-]*):([1-9][0-9]*)$/.exec(key);
  if (!match) return null;
  const sequence = Number(match[2]);
  if (!Number.isSafeInteger(sequence)) return null;
  const pipelineId = match[1] as LaboratoryPipelineId;
  if (!project.stages.some((stage) => stage.pipelineId === pipelineId))
    return null;
  return { pipelineId, sequence };
}

function parseLaboratoryMegaprojectRunKeys(
  project: LaboratoryMegaprojectSpec,
  record: LaboratoryMegaprojectRecord,
): LaboratoryMegaprojectRunKey[] | null {
  const parsedKeys: LaboratoryMegaprojectRunKey[] = [];
  const lastSequenceByLane = new Map<LaboratoryPipelineId, number>();
  for (const key of record.creditedRunKeys) {
    const parsed = parseLaboratoryMegaprojectRunKey(key, project);
    if (!parsed) return null;
    const previous = lastSequenceByLane.get(parsed.pipelineId);
    if (previous !== undefined && parsed.sequence <= previous) return null;
    lastSequenceByLane.set(parsed.pipelineId, parsed.sequence);
    parsedKeys.push(parsed);
  }
  return parsedKeys;
}

function parseLaboratoryMegaprojectSettledRuns(
  value: unknown,
  completedRuns: number,
  failedRuns: number,
  lastRunTick: number | null,
  simulationTick: number,
): readonly LaboratoryPipelineSettlement[] | undefined | null {
  if (value === undefined) return undefined;
  if (!Array.isArray(value) || value.length > 65_536) return null;
  const totalRuns = completedRuns + failedRuns;
  if (!Number.isSafeInteger(totalRuns)) return null;
  if (value.length === 0)
    return totalRuns === 0 && lastRunTick === null ? [] : null;

  const parsed: LaboratoryPipelineSettlement[] = [];
  let completed = 0;
  let failed = 0;
  let previousSequence = 0;
  let previousFinishedAtTick = -1;
  for (const [index, rawSettlement] of value.entries()) {
    if (typeof rawSettlement !== "object" || rawSettlement === null)
      return null;
    const settlement = rawSettlement as Record<string, unknown>;
    const sequence = settlement.sequence;
    const outcome = settlement.completed;
    const startedAtTick = settlement.startedAtTick;
    const finishedAtTick = settlement.finishedAtTick;
    if (
      typeof sequence !== "number" ||
      !Number.isSafeInteger(sequence) ||
      sequence < 1 ||
      (index > 0 && sequence !== previousSequence + 1) ||
      typeof outcome !== "boolean" ||
      typeof startedAtTick !== "number" ||
      !Number.isSafeInteger(startedAtTick) ||
      typeof finishedAtTick !== "number" ||
      !Number.isSafeInteger(finishedAtTick) ||
      startedAtTick < 0 ||
      finishedAtTick < startedAtTick ||
      !finiteSafeTick(finishedAtTick, simulationTick) ||
      finishedAtTick < previousFinishedAtTick
    )
      return null;
    previousSequence = sequence;
    previousFinishedAtTick = finishedAtTick;
    if (outcome) completed += 1;
    else failed += 1;
    parsed.push({
      sequence,
      completed: outcome,
      startedAtTick,
      finishedAtTick,
    });
  }
  const last = parsed.at(-1);
  if (
    !last ||
    last.sequence !== totalRuns ||
    lastRunTick !== last.finishedAtTick ||
    completed > completedRuns ||
    failed > failedRuns
  )
    return null;
  if (
    parsed[0]?.sequence === 1 &&
    parsed.length === totalRuns &&
    (completed !== completedRuns || failed !== failedRuns)
  )
    return null;
  return parsed;
}

function laboratoryMegaprojectPipelineAccounting(
  laboratory: LaboratoryMegaprojectValidationContext,
  simulationTick: number,
): Map<LaboratoryPipelineId, LaboratoryMegaprojectPipelineAccounting> | null {
  const accounting = new Map<
    LaboratoryPipelineId,
    LaboratoryMegaprojectPipelineAccounting
  >();
  for (const pipeline of laboratory.pipelines) {
    if (typeof pipeline !== "object" || pipeline === null) return null;
    const raw = pipeline as unknown as Record<string, unknown>;
    const id = raw.id;
    const completedRuns = raw.completedRuns;
    const failedRuns = raw.failedRuns;
    const lastRunTick = raw.lastRunTick;
    const settledRuns = raw.settledRuns;
    const totalRuns =
      typeof completedRuns === "number" && typeof failedRuns === "number"
        ? completedRuns + failedRuns
        : Number.NaN;
    if (
      typeof id !== "string" ||
      !Number.isSafeInteger(completedRuns) ||
      (completedRuns as number) < 0 ||
      !Number.isSafeInteger(failedRuns) ||
      (failedRuns as number) < 0 ||
      !Number.isSafeInteger(totalRuns) ||
      (lastRunTick !== null && !finiteSafeTick(lastRunTick, simulationTick)) ||
      accounting.has(id as LaboratoryPipelineId)
    )
      return null;
    const parsedSettledRuns = parseLaboratoryMegaprojectSettledRuns(
      settledRuns,
      completedRuns as number,
      failedRuns as number,
      lastRunTick as number | null,
      simulationTick,
    );
    if (parsedSettledRuns === null) return null;
    accounting.set(id as LaboratoryPipelineId, {
      completedRuns: completedRuns as number,
      failedRuns: failedRuns as number,
      totalRuns,
      lastRunTick: lastRunTick as number | null,
      ...(parsedSettledRuns === undefined
        ? {}
        : { settledRuns: parsedSettledRuns }),
    });
  }
  return accounting;
}

function normalizeMegaprojectHistoryCursor(
  project: LaboratoryMegaprojectSpec,
  targetStageIndex: number,
  cursor: LaboratoryMegaprojectHistoryCursor,
): LaboratoryMegaprojectHistoryCursor {
  let next = cursor;
  while (
    next.stageIndex < targetStageIndex &&
    next.stageIndex < project.stages.length &&
    next.stageProgress >= project.stages[next.stageIndex]!.targetRuns
  ) {
    next = { ...next, stageIndex: next.stageIndex + 1, stageProgress: 0 };
  }
  return next;
}

function megaprojectSuccessfulRunBudget(
  project: LaboratoryMegaprojectSpec,
  record: LaboratoryMegaprojectRecord,
): number {
  const completedStageRuns = project.stages
    .slice(0, record.stageIndex)
    .reduce((sum, stage) => sum + stage.targetRuns, 0);
  return record.status === "completed"
    ? completedStageRuns
    : completedStageRuns + record.stageProgress;
}

function megaprojectRunHistoryIsCoherent(
  project: LaboratoryMegaprojectSpec,
  record: LaboratoryMegaprojectRecord,
  creditedRuns: readonly LaboratoryMegaprojectCreditedRun[],
): boolean {
  const totalRuns = record.successfulRuns + record.failedRuns;
  if (!Number.isSafeInteger(totalRuns) || totalRuns < 0) return false;
  if (record.creditedRunKeys.length !== Math.min(totalRuns, 32)) return false;
  if (creditedRuns.length !== record.creditedRunKeys.length) return false;

  const omittedRuns = totalRuns - creditedRuns.length;
  const targetStageIndex = record.stageIndex;
  const starts: LaboratoryMegaprojectHistoryCursor[] = [];
  if (omittedRuns === 0) {
    starts.push({ stageIndex: 0, stageProgress: 0, successes: 0 });
  } else {
    for (let stageIndex = 0; stageIndex <= targetStageIndex; stageIndex += 1) {
      const stage = project.stages[stageIndex];
      const maxProgress =
        stageIndex === targetStageIndex && stageIndex < project.stages.length
          ? (stage?.targetRuns ?? 0)
          : Math.max(0, (stage?.targetRuns ?? 1) - 1);
      for (
        let stageProgress = 0;
        stageProgress <= maxProgress;
        stageProgress += 1
      ) {
        const successes =
          project.stages
            .slice(0, stageIndex)
            .reduce((sum, item) => sum + item.targetRuns, 0) + stageProgress;
        if (successes <= record.successfulRuns && successes <= omittedRuns) {
          starts.push({ stageIndex, stageProgress, successes });
        }
      }
    }
  }
  if (starts.length === 0) return false;

  let cursors = starts;
  for (const creditedRun of creditedRuns) {
    const next = new Map<string, LaboratoryMegaprojectHistoryCursor>();
    for (const rawCursor of cursors) {
      const cursor = normalizeMegaprojectHistoryCursor(
        project,
        targetStageIndex,
        rawCursor,
      );
      const stage = project.stages[cursor.stageIndex];
      if (!stage || stage.pipelineId !== creditedRun.pipelineId) continue;

      if (creditedRun.completed) {
        const normalizedSuccess = normalizeMegaprojectHistoryCursor(
          project,
          targetStageIndex,
          {
            stageIndex: cursor.stageIndex,
            stageProgress: cursor.stageProgress + 1,
            successes: cursor.successes + 1,
          },
        );
        next.set(
          `${normalizedSuccess.stageIndex}:${normalizedSuccess.stageProgress}:${normalizedSuccess.successes}`,
          normalizedSuccess,
        );
      } else {
        next.set(
          `${cursor.stageIndex}:${cursor.stageProgress}:${cursor.successes}`,
          cursor,
        );
      }
    }
    cursors = [...next.values()];
    if (cursors.length === 0) return false;
  }

  return cursors.some((rawCursor) => {
    const cursor = normalizeMegaprojectHistoryCursor(
      project,
      targetStageIndex,
      rawCursor,
    );
    return (
      cursor.stageIndex === record.stageIndex &&
      cursor.stageProgress === record.stageProgress &&
      cursor.successes === record.successfulRuns
    );
  });
}

export function isLaboratoryMegaprojectStateShapeValid(
  value: unknown,
  laboratory: LaboratoryMegaprojectValidationContext,
  simulationTick = Number.MAX_SAFE_INTEGER,
): value is LaboratoryMegaprojectState {
  if (typeof value !== "object" || value === null) return false;
  if (
    !Array.isArray(laboratory.collaboratorIds) ||
    !Array.isArray(laboratory.pipelines)
  )
    return false;
  const rail = value as LaboratoryMegaprojectState;
  if (
    !Array.isArray(rail.records) ||
    rail.records.length !== PROJECT_IDS.length ||
    new Set(rail.records.map((record) => record?.id)).size !==
      rail.records.length ||
    !rail.records.every((record, index) => record?.id === PROJECT_IDS[index])
  )
    return false;
  const activeStatuses = rail.records.filter(
    (record) => record.status === "active" || record.status === "choice",
  );
  if (
    (rail.activeProjectId === null && activeStatuses.length > 0) ||
    (rail.activeProjectId !== null &&
      (!activeStatuses.some((record) => record.id === rail.activeProjectId) ||
        activeStatuses.length !== 1)) ||
    (rail.activeProjectId !== null &&
      !isLaboratoryMegaprojectId(rail.activeProjectId)) ||
    (rail.lastProjectId !== null &&
      !isLaboratoryMegaprojectId(rail.lastProjectId))
  )
    return false;
  if (rail.lastProjectId !== null) {
    const last = rail.records.find(
      (record) => record.id === rail.lastProjectId,
    );
    if (!last || last.status !== "completed") return false;
  }
  const pipelineAccounting = laboratoryMegaprojectPipelineAccounting(
    laboratory,
    simulationTick,
  );
  if (!pipelineAccounting) return false;
  const globallyCreditedRunKeys = new Set<string>();
  let aggregateSuccessfulRuns = 0;
  let aggregateFailedRuns = 0;
  let actualCompletedRuns = 0;
  let actualFailedRuns = 0;
  for (const pipeline of pipelineAccounting.values()) {
    actualCompletedRuns += pipeline.completedRuns;
    actualFailedRuns += pipeline.failedRuns;
  }
  const collaboratorSet = new Set(laboratory.collaboratorIds);
  const recordsValid = rail.records.every((record) => {
    if (typeof record !== "object" || record === null) return false;
    if (!isLaboratoryMegaprojectId(record.id)) return false;
    const project = findLaboratoryMegaproject(record.id);
    if (!project) return false;
    const status: LaboratoryMegaprojectStatus = record.status;
    if (
      !["available", "active", "choice", "paused", "completed"].includes(status)
    )
      return false;
    if (
      !Number.isSafeInteger(record.stageIndex) ||
      record.stageIndex < 0 ||
      record.stageIndex > project.stages.length ||
      !Number.isFinite(record.stageProgress) ||
      record.stageProgress < 0 ||
      record.stageProgress >
        (project.stages[record.stageIndex]?.targetRuns ?? 0) ||
      !Array.isArray(record.supportResearcherIds) ||
      record.supportResearcherIds.length > 2 ||
      new Set(record.supportResearcherIds).size !==
        record.supportResearcherIds.length ||
      !record.supportResearcherIds.every(
        (id: string) =>
          typeof id === "string" &&
          collaboratorSet.has(id) &&
          Boolean(findResearcher(id)),
      ) ||
      (record.leadResearcherId !== null &&
        (typeof record.leadResearcherId !== "string" ||
          !collaboratorSet.has(record.leadResearcherId) ||
          !findResearcher(record.leadResearcherId) ||
          record.supportResearcherIds.includes(record.leadResearcherId))) ||
      !Array.isArray(record.choiceIds) ||
      record.choiceIds.length > project.stages.length ||
      new Set(record.choiceIds).size !== record.choiceIds.length ||
      !record.choiceIds.every(
        (id: LaboratoryMegaprojectChoiceId) =>
          isLaboratoryMegaprojectChoiceId(id) && allChoiceIds(project).has(id),
      ) ||
      (record.status !== "available" &&
        record.choiceIds.length !== record.stageIndex) ||
      !record.choiceIds.every(
        (id: LaboratoryMegaprojectChoiceId, index: number) =>
          project.stages[index]?.choices.some((item) => item.id === id) ===
          true,
      ) ||
      !Array.isArray(record.creditedRunKeys) ||
      record.creditedRunKeys.length > 32 ||
      new Set(record.creditedRunKeys).size !== record.creditedRunKeys.length ||
      !record.creditedRunKeys.every(
        (key: string) =>
          typeof key === "string" && key.length > 0 && key.length <= 96,
      ) ||
      !Number.isFinite(record.teamScore) ||
      record.teamScore < 0 ||
      record.teamScore > 1 ||
      !Number.isSafeInteger(record.successfulRuns) ||
      record.successfulRuns < 0 ||
      !Number.isSafeInteger(record.failedRuns) ||
      record.failedRuns < 0 ||
      !Number.isSafeInteger(record.successfulRuns + record.failedRuns) ||
      (record.startedAtTick !== null &&
        !finiteSafeTick(record.startedAtTick, simulationTick)) ||
      (record.completedAtTick !== null &&
        !finiteSafeTick(record.completedAtTick, simulationTick)) ||
      (record.startedAtTick !== null &&
        record.completedAtTick !== null &&
        record.completedAtTick < record.startedAtTick) ||
      (record.status === "available" &&
        (record.leadResearcherId !== null ||
          record.supportResearcherIds.length > 0 ||
          record.choiceIds.length > 0 ||
          record.stageIndex !== 0 ||
          record.startedAtTick !== null ||
          record.completedAtTick !== null ||
          record.rewardId !== null ||
          record.creditedRunKeys.length > 0 ||
          record.successfulRuns !== 0 ||
          record.failedRuns !== 0 ||
          record.teamScore !== 0)) ||
      ((record.status === "active" || record.status === "choice") &&
        (record.leadResearcherId === null || record.startedAtTick === null)) ||
      (record.status === "paused" &&
        (record.leadResearcherId === null ||
          record.startedAtTick === null ||
          record.stageIndex >= project.stages.length ||
          record.rewardId !== null ||
          record.completedAtTick !== null)) ||
      (record.status !== "completed" && record.completedAtTick !== null) ||
      (record.status === "choice" &&
        (record.stageIndex >= project.stages.length ||
          record.stageProgress !==
            (project.stages[record.stageIndex]?.targetRuns ?? 0))) ||
      (record.status === "active" &&
        record.stageProgress >=
          (project.stages[record.stageIndex]?.targetRuns ?? 0)) ||
      (record.status !== "completed" && record.rewardId !== null) ||
      ((record.status === "active" ||
        record.status === "choice" ||
        record.status === "paused" ||
        record.status === "completed") &&
        record.startedAtTick === null) ||
      (record.status === "completed" &&
        (record.stageIndex !== project.stages.length ||
          record.rewardId === null ||
          record.completedAtTick === null ||
          record.stageProgress !== 0)) ||
      (record.rewardId !== null &&
        !project.stages.some((stage) =>
          stage.choices.some((item) => item.rewardId === record.rewardId),
        ))
    )
      return false;

    if (record.status !== "available") {
      if (record.leadResearcherId === null) return false;
      const team = laboratoryMegaprojectTeamFit(
        laboratory,
        project.id,
        record.leadResearcherId,
        record.supportResearcherIds,
      );
      if (!team.valid || record.teamScore !== team.score) return false;
    }

    const parsedRunKeys = parseLaboratoryMegaprojectRunKeys(project, record);
    if (!parsedRunKeys) return false;
    const creditedRuns: LaboratoryMegaprojectCreditedRun[] = [];
    for (const [index, parsed] of parsedRunKeys.entries()) {
      const pipeline = pipelineAccounting.get(parsed.pipelineId);
      const rawKey = record.creditedRunKeys[index];
      const settlement = pipeline?.settledRuns?.find(
        (item) => item.sequence === parsed.sequence,
      );
      if (
        !pipeline ||
        parsed.sequence > pipeline.totalRuns ||
        pipeline.totalRuns === 0 ||
        pipeline.lastRunTick === null ||
        (record.startedAtTick !== null &&
          pipeline.lastRunTick < record.startedAtTick) ||
        !settlement ||
        settlement.sequence !== parsed.sequence ||
        settlement.finishedAtTick < (record.startedAtTick ?? 0) ||
        typeof rawKey !== "string" ||
        globallyCreditedRunKeys.has(rawKey)
      )
        return false;
      globallyCreditedRunKeys.add(rawKey);
      creditedRuns.push({
        pipelineId: parsed.pipelineId,
        sequence: parsed.sequence,
        completed: settlement.completed,
        finishedAtTick: settlement.finishedAtTick,
      });
    }
    const knownSuccessfulRuns = creditedRuns.filter(
      (run) => run.completed,
    ).length;
    const knownFailedRuns = creditedRuns.length - knownSuccessfulRuns;
    if (
      knownSuccessfulRuns > record.successfulRuns ||
      knownFailedRuns > record.failedRuns
    )
      return false;
    aggregateSuccessfulRuns += record.successfulRuns;
    aggregateFailedRuns += record.failedRuns;
    const expectedSuccessfulRuns = megaprojectSuccessfulRunBudget(
      project,
      record,
    );
    return (
      record.successfulRuns === expectedSuccessfulRuns &&
      megaprojectRunHistoryIsCoherent(project, record, creditedRuns) &&
      (record.status !== "completed" ||
        project.stages
          .at(-1)
          ?.choices.find((item) => item.id === record.choiceIds.at(-1))
          ?.rewardId === record.rewardId)
    );
  });
  return (
    recordsValid &&
    aggregateSuccessfulRuns <= actualCompletedRuns &&
    aggregateFailedRuns <= actualFailedRuns
  );
}

/** Optional-rail recovery: malformed megaproject data cannot invalidate the Lab. */
export function normalizeLaboratoryMegaprojectState(
  value: unknown,
  laboratory: LaboratoryMegaprojectValidationContext = {
    collaboratorIds: [],
    pipelines: [],
  },
  simulationTick = Number.MAX_SAFE_INTEGER,
): LaboratoryMegaprojectState {
  return isLaboratoryMegaprojectStateShapeValid(
    value,
    laboratory,
    simulationTick,
  )
    ? value
    : createInitialLaboratoryMegaprojectState();
}

export interface LaboratoryMegaprojectTeamFit {
  valid: boolean;
  score: number;
  coordinationLoad: number;
  reasons: readonly string[];
  leadName: string;
  supportNames: readonly string[];
}

export function laboratoryMegaprojectTeamFit(
  laboratory: Pick<LaboratoryState, "collaboratorIds">,
  projectId: LaboratoryMegaprojectId,
  leadResearcherId: string,
  supportResearcherIds: readonly string[],
): LaboratoryMegaprojectTeamFit {
  const project = findLaboratoryMegaproject(projectId);
  const reasons: string[] = [];
  const collaborators = new Set(laboratory.collaboratorIds);
  const lead = findResearcher(leadResearcherId);
  const supports = supportResearcherIds.flatMap((id) => {
    const researcher = findResearcher(id);
    return researcher ? [researcher] : [];
  });
  if (!project) reasons.push("Unknown megaproject.");
  if (!lead || !collaborators.has(leadResearcherId))
    reasons.push("Choose a retained collaborator as lead.");
  if (supportResearcherIds.length < (project?.minSupportResearchers ?? 1))
    reasons.push(
      `Add ${project?.minSupportResearchers ?? 1} support collaborator${(project?.minSupportResearchers ?? 1) === 1 ? "" : "s"}.`,
    );
  if (supportResearcherIds.length > 2)
    reasons.push("A team has at most two support collaborators.");
  if (new Set(supportResearcherIds).size !== supportResearcherIds.length)
    reasons.push("A collaborator cannot support twice.");
  if (supportResearcherIds.includes(leadResearcherId))
    reasons.push("Lead and support must be different people.");
  if (
    supportResearcherIds.some(
      (id) => !collaborators.has(id) || !findResearcher(id),
    )
  )
    reasons.push("Every support choice must be retained in the laboratory.");
  const leadDisciplineFit =
    lead && project
      ? lead.disciplines.some((discipline) =>
          project.preferredDisciplines.includes(discipline),
        )
      : false;
  if (!leadDisciplineFit)
    reasons.push(
      "Lead needs a discipline that matches this project's question.",
    );
  const leadDisciplines = new Set(lead?.disciplines ?? []);
  const complementary = supports.some((researcher) =>
    researcher.disciplines.some(
      (discipline) =>
        !leadDisciplines.has(discipline) &&
        (project?.complementaryDisciplines.includes(discipline) ?? false),
    ),
  );
  if (!complementary)
    reasons.push(
      "Choose support with a complementary discipline, not a duplicate specialty.",
    );
  if (!project || !lead) {
    return {
      valid: false,
      score: 0,
      coordinationLoad: supports.length * 0.1,
      reasons,
      leadName: lead?.name ?? leadResearcherId,
      supportNames: supports.map((researcher) => researcher.name),
    };
  }
  const profile = researchTeamProfile([
    lead.id,
    ...supports.map((researcher) => researcher.id),
  ]);
  const coverage =
    new Set([lead, ...supports].flatMap((researcher) => researcher.disciplines))
      .size / Math.max(1, project.preferredDisciplines.length + 1);
  const leadFocus =
    (lead.traits.depth + lead.traits.execution + lead.traits.integrity) / 3;
  const supportCare =
    supports.length === 0
      ? 0
      : supports.reduce(
          (sum, researcher) =>
            sum +
            (researcher.traits.mentorship + researcher.traits.integrity) / 2,
          0,
        ) / supports.length;
  const score = Math.min(
    1,
    Math.max(
      0,
      0.28 +
        coverage * 0.2 +
        leadFocus * 0.22 +
        supportCare * 0.14 +
        profile.chemistry * 0.1 +
        (complementary ? 0.14 : 0),
    ),
  );
  return {
    valid: reasons.length === 0,
    score: Number(score.toFixed(3)),
    coordinationLoad: Number((0.08 + supports.length * 0.08).toFixed(3)),
    reasons,
    leadName: lead.name,
    supportNames: supports.map((researcher) => researcher.name),
  };
}

export interface LaboratoryMegaprojectReadiness {
  ready: boolean;
  reasons: readonly string[];
  nextAction: string;
}

function infrastructureTier(
  laboratory: Pick<LaboratoryState, "infrastructure">,
  upgrade: "power" | "cooling" | "space",
): number {
  return laboratory.infrastructure?.[`${upgrade}Tier`] ?? 0;
}

export function laboratoryMegaprojectReadiness(
  laboratory: LaboratoryState,
  projectId: LaboratoryMegaprojectId,
  leadResearcherId: string,
  supportResearcherIds: readonly string[],
): LaboratoryMegaprojectReadiness {
  const project = findLaboratoryMegaproject(projectId);
  const rail =
    laboratory.megaprojects ?? createInitialLaboratoryMegaprojectState();
  const record = rail.records.find((item) => item.id === projectId);
  const reasons: string[] = [];
  if (!project || !record) reasons.push("This project is not available.");
  if (!laboratory.unlocked) reasons.push("Unlock the Laboratory first.");
  if (record?.status === "completed")
    reasons.push("This project is already complete.");
  if (record?.status === "active" || record?.status === "choice")
    reasons.push("This project is already active; continue its current stage.");
  if (rail.activeProjectId !== null && rail.activeProjectId !== projectId)
    reasons.push("Finish the active megaproject before starting another.");
  if (project) {
    for (const pipelineId of project.requiredPipelines) {
      if (!laboratory.pipelines.some((pipeline) => pipeline.id === pipelineId))
        reasons.push(
          `Add the ${findLaboratoryPipeline(pipelineId)?.name ?? pipelineId}.`,
        );
    }
    if (laboratory.machines.length < project.minMachines)
      reasons.push(
        `Acquire ${project.minMachines - laboratory.machines.length} more machine${project.minMachines - laboratory.machines.length === 1 ? "" : "s"}.`,
      );
    for (const specialization of project.requiredSpecializations) {
      if (
        !laboratory.machines.some(
          (machine) => machine.specialization === specialization,
        )
      )
        reasons.push(`Specialize one station for ${specialization}.`);
    }
    if (project.minInfrastructureTier) {
      const current = infrastructureTier(
        laboratory,
        project.minInfrastructureTier.upgrade,
      );
      if (current < project.minInfrastructureTier.tier)
        reasons.push(
          `Upgrade ${project.minInfrastructureTier.upgrade} to tier ${project.minInfrastructureTier.tier}.`,
        );
    }
  }
  const team = project
    ? laboratoryMegaprojectTeamFit(
        laboratory,
        project.id,
        leadResearcherId,
        supportResearcherIds,
      )
    : null;
  if (team) reasons.push(...team.reasons);
  const uniqueReasons = [...new Set(reasons)];
  return {
    ready: uniqueReasons.length === 0,
    reasons: uniqueReasons,
    nextAction:
      uniqueReasons[0] ??
      `Start ${project?.shortName ?? "the project"}; run the highlighted pipeline, then choose at each stage.`,
  };
}

export function startLaboratoryMegaproject(
  laboratory: LaboratoryState,
  projectId: LaboratoryMegaprojectId,
  leadResearcherId: string,
  supportResearcherIds: readonly string[],
  tick: number,
): { laboratory: LaboratoryState; team: LaboratoryMegaprojectTeamFit } | null {
  const rail =
    laboratory.megaprojects ?? createInitialLaboratoryMegaprojectState();
  const project = findLaboratoryMegaproject(projectId);
  const team = laboratoryMegaprojectTeamFit(
    laboratory,
    projectId,
    leadResearcherId,
    supportResearcherIds,
  );
  if (!project || !team.valid) return null;
  const readiness = laboratoryMegaprojectReadiness(
    laboratory,
    projectId,
    leadResearcherId,
    supportResearcherIds,
  );
  if (!readiness.ready) return null;
  const records = rail.records.map((record) =>
    record.id === projectId
      ? (() => {
          const resuming = record.status === "paused";
          const currentStage = project.stages[record.stageIndex];
          return {
            ...record,
            status:
              resuming &&
              currentStage &&
              record.stageProgress >= currentStage.targetRuns
                ? ("choice" as const)
                : ("active" as const),
            ...(resuming
              ? {}
              : {
                  stageIndex: 0,
                  stageProgress: 0,
                  choiceIds: [],
                  creditedRunKeys: [],
                  startedAtTick: tick,
                  completedAtTick: null,
                  successfulRuns: 0,
                  failedRuns: 0,
                  rewardId: null,
                }),
            leadResearcherId,
            supportResearcherIds: [...supportResearcherIds],
            teamScore: team.score,
          };
        })()
      : record,
  );
  return {
    laboratory: {
      ...laboratory,
      megaprojects: {
        ...rail,
        records,
        activeProjectId: project.id,
      },
      pendingDecision: `${project.name} started. Run ${project.stages[0]?.pipelineId ?? "the highlighted pipeline"}, then choose the stage direction.`,
    },
    team,
  };
}

export function pauseLaboratoryMegaproject(
  laboratory: LaboratoryState,
  projectId: LaboratoryMegaprojectId,
): LaboratoryState | null {
  const rail =
    laboratory.megaprojects ?? createInitialLaboratoryMegaprojectState();
  const record = rail.records.find((item) => item.id === projectId);
  if (
    !record ||
    rail.activeProjectId !== projectId ||
    (record.status !== "active" && record.status !== "choice")
  )
    return null;
  const project = findLaboratoryMegaproject(projectId);
  if (!project) return null;
  return {
    ...laboratory,
    megaprojects: {
      ...rail,
      activeProjectId: null,
      records: rail.records.map((item) =>
        item.id === projectId ? { ...item, status: "paused" as const } : item,
      ),
    },
    pendingDecision: `${project.name} paused. Resume it or select another project; stage progress and paid Lab work remain intact.`,
  };
}

export interface LaboratoryMegaprojectProgressResult {
  laboratory: LaboratoryState;
  changed: boolean;
  stageCompleted: boolean;
  projectCompleted: boolean;
  message: string | null;
}

export function applyLaboratoryMegaprojectRunProgress(
  laboratory: LaboratoryState,
  pipelineId: LaboratoryPipelineId,
  completed: boolean,
  runKey: string,
): LaboratoryMegaprojectProgressResult {
  const rail =
    laboratory.megaprojects ?? createInitialLaboratoryMegaprojectState();
  if (!rail.activeProjectId)
    return {
      laboratory,
      changed: false,
      stageCompleted: false,
      projectCompleted: false,
      message: null,
    };
  const record = rail.records.find((item) => item.id === rail.activeProjectId);
  const project = record ? findLaboratoryMegaproject(record.id) : undefined;
  const stage =
    record && project
      ? laboratoryMegaprojectStage(project, record.stageIndex)
      : undefined;
  if (
    !record ||
    !project ||
    record.status !== "active" ||
    !stage ||
    stage.pipelineId !== pipelineId
  )
    return {
      laboratory,
      changed: false,
      stageCompleted: false,
      projectCompleted: false,
      message: null,
    };
  const parsedRunKey = parseLaboratoryMegaprojectRunKey(runKey, project);
  const pipeline = laboratory.pipelines.find((item) => item.id === pipelineId);
  const pipelineTotalRuns = pipeline
    ? pipeline.completedRuns + pipeline.failedRuns
    : Number.NaN;
  const settlement = pipeline?.settledRuns?.find(
    (item) => item.sequence === parsedRunKey?.sequence,
  );
  const duplicateAcrossRail = rail.records.some(
    (item) => item.id !== record.id && item.creditedRunKeys.includes(runKey),
  );
  if (
    !parsedRunKey ||
    parsedRunKey.pipelineId !== pipelineId ||
    !pipeline ||
    !Number.isSafeInteger(pipelineTotalRuns) ||
    parsedRunKey.sequence !== pipelineTotalRuns ||
    pipelineTotalRuns === 0 ||
    pipeline.lastRunTick === null ||
    !settlement ||
    settlement.completed !== completed ||
    settlement.finishedAtTick !== pipeline.lastRunTick ||
    (record.startedAtTick !== null &&
      (pipeline.lastRunTick < record.startedAtTick ||
        settlement.finishedAtTick < record.startedAtTick)) ||
    duplicateAcrossRail
  )
    return {
      laboratory,
      changed: false,
      stageCompleted: false,
      projectCompleted: false,
      message: null,
    };
  if (record.creditedRunKeys.includes(runKey))
    return {
      laboratory,
      changed: false,
      stageCompleted: false,
      projectCompleted: false,
      message: null,
    };
  const creditedRunKeys = [...record.creditedRunKeys, runKey].slice(-32);
  if (!completed) {
    const nextRecord = {
      ...record,
      creditedRunKeys,
      failedRuns: record.failedRuns + 1,
    };
    return {
      laboratory: {
        ...laboratory,
        megaprojects: {
          ...rail,
          records: rail.records.map((item) =>
            item.id === record.id ? nextRecord : item,
          ),
        },
        pendingDecision: `${project.shortName} kept the failed trace. Repeat ${stage.pipelineId} when the team is ready.`,
      },
      changed: true,
      stageCompleted: false,
      projectCompleted: false,
      message: `${project.name} retained a failed ${stage.pipelineId} trace; no stage credit was granted.`,
    };
  }
  const progress = record.stageProgress + 1;
  const successfulRuns = record.successfulRuns + 1;
  const stageCompleted = progress >= stage.targetRuns;
  const nextRecord = {
    ...record,
    creditedRunKeys,
    successfulRuns,
    stageProgress: stageCompleted ? progress : progress,
    status: stageCompleted ? ("choice" as const) : ("active" as const),
  };
  return {
    laboratory: {
      ...laboratory,
      megaprojects: {
        ...rail,
        records: rail.records.map((item) =>
          item.id === record.id ? nextRecord : item,
        ),
      },
      pendingDecision: stageCompleted
        ? `${project.name}: choose how to continue ${stage.name.toLowerCase()}.`
        : `${project.name}: ${stage.name} is ${progress}/${stage.targetRuns}.`,
    },
    changed: true,
    stageCompleted,
    projectCompleted: false,
    message: stageCompleted
      ? `${project.name} reached ${stage.name}. Choose the next direction.`
      : `${project.name} advanced ${stage.name} to ${progress}/${stage.targetRuns}.`,
  };
}

export interface LaboratoryMegaprojectChoiceEffect {
  documentedRunsDelta: number;
  institutionalKnowledgeDelta: number;
  retainedKnowledgeDelta: number;
  reputationDelta: number;
  setVersionedConfigs?: boolean;
  setLockedSeeds?: boolean;
  setIndependentEvaluation?: boolean;
  infrastructureMode?: LaboratoryInfrastructureMode;
  powerTierDelta?: number;
  strategicOptionId: string;
}

const ZERO_EFFECT: LaboratoryMegaprojectChoiceEffect = {
  documentedRunsDelta: 0,
  institutionalKnowledgeDelta: 0,
  retainedKnowledgeDelta: 0,
  reputationDelta: 0,
  strategicOptionId: "lab-choice",
};

export function laboratoryMegaprojectChoiceEffect(
  projectId: LaboratoryMegaprojectId,
  choiceId: LaboratoryMegaprojectChoiceId,
): LaboratoryMegaprojectChoiceEffect {
  switch (choiceId) {
    case "atlas-small-slice":
      return {
        ...ZERO_EFFECT,
        documentedRunsDelta: 1,
        strategicOptionId: "atlas-small-slice",
      };
    case "atlas-wide-slice":
      return {
        ...ZERO_EFFECT,
        institutionalKnowledgeDelta: 0.08,
        strategicOptionId: "atlas-wide-slice",
      };
    case "atlas-lock-seed":
      return {
        ...ZERO_EFFECT,
        setLockedSeeds: true,
        strategicOptionId: "atlas-lock-seed",
      };
    case "atlas-independent-slice":
      return {
        ...ZERO_EFFECT,
        setIndependentEvaluation: true,
        strategicOptionId: "atlas-independent-slice",
      };
    case "atlas-open-protocol":
      return {
        ...ZERO_EFFECT,
        documentedRunsDelta: 2,
        institutionalKnowledgeDelta: 0.24,
        setVersionedConfigs: true,
        setIndependentEvaluation: true,
        strategicOptionId: "atlas-open-protocol",
      };
    case "atlas-private-validation":
      return {
        ...ZERO_EFFECT,
        retainedKnowledgeDelta: 0.35,
        setLockedSeeds: true,
        strategicOptionId: "atlas-private-validation",
      };
    case "grid-stagger-load":
      return {
        ...ZERO_EFFECT,
        infrastructureMode: "staggered",
        strategicOptionId: "grid-stagger-load",
      };
    case "grid-batch-load":
      return {
        ...ZERO_EFFECT,
        infrastructureMode: "balanced",
        strategicOptionId: "grid-batch-load",
      };
    case "grid-capacity-first":
      return {
        ...ZERO_EFFECT,
        powerTierDelta: 1,
        institutionalKnowledgeDelta: 0.08,
        strategicOptionId: "grid-capacity-first",
      };
    case "grid-efficiency-first":
      return {
        ...ZERO_EFFECT,
        documentedRunsDelta: 1,
        institutionalKnowledgeDelta: 0.22,
        strategicOptionId: "grid-efficiency-first",
      };
    case "grid-publish-map":
      return {
        ...ZERO_EFFECT,
        documentedRunsDelta: 2,
        reputationDelta: 0.04,
        strategicOptionId: "grid-capacity-map",
      };
    case "grid-keep-local":
      return {
        ...ZERO_EFFECT,
        retainedKnowledgeDelta: 0.35,
        strategicOptionId: "grid-efficiency-map",
      };
    case "foundation-archive-method":
      return {
        ...ZERO_EFFECT,
        documentedRunsDelta: 1,
        strategicOptionId: "foundation-archive-method",
      };
    case "foundation-teach-method":
      return {
        ...ZERO_EFFECT,
        institutionalKnowledgeDelta: 0.12,
        strategicOptionId: "foundation-teach-method",
      };
    case "foundation-two-person-review":
      return {
        ...ZERO_EFFECT,
        retainedKnowledgeDelta: 0.18,
        strategicOptionId: "foundation-two-person-review",
      };
    case "foundation-fast-review":
      return {
        ...ZERO_EFFECT,
        reputationDelta: 0.025,
        strategicOptionId: "foundation-fast-review",
      };
    case "foundation-open-standard":
      return {
        ...ZERO_EFFECT,
        documentedRunsDelta: 2,
        reputationDelta: 0.12,
        institutionalKnowledgeDelta: 0.2,
        strategicOptionId: "foundation-open-standard",
      };
    case "foundation-local-charter":
      return {
        ...ZERO_EFFECT,
        retainedKnowledgeDelta: 0.45,
        institutionalKnowledgeDelta: 0.25,
        strategicOptionId: "foundation-local-charter",
      };
    default:
      return { ...ZERO_EFFECT, strategicOptionId: `${projectId}-choice` };
  }
}

export interface LaboratoryMegaprojectChoiceResult {
  laboratory: LaboratoryState;
  effect: LaboratoryMegaprojectChoiceEffect;
  rewardId: LaboratoryMegaprojectRewardId | null;
  final: boolean;
  message: string;
}

export function applyLaboratoryMegaprojectChoice(
  laboratory: LaboratoryState,
  projectId: LaboratoryMegaprojectId,
  choiceId: LaboratoryMegaprojectChoiceId,
  tick: number,
): LaboratoryMegaprojectChoiceResult | null {
  const rail =
    laboratory.megaprojects ?? createInitialLaboratoryMegaprojectState();
  const record = rail.records.find((item) => item.id === projectId);
  const project = findLaboratoryMegaproject(projectId);
  if (!record || !project || record.status !== "choice") return null;
  const currentStage = laboratoryMegaprojectStage(project, record.stageIndex);
  const selected = projectChoice(project, choiceId, record.stageIndex);
  if (!currentStage || !selected || record.choiceIds.includes(choiceId))
    return null;
  const choices = [...record.choiceIds, choiceId];
  const final = record.stageIndex >= project.stages.length - 1;
  const nextStageIndex = record.stageIndex + 1;
  const nextStatus: LaboratoryMegaprojectStatus = final
    ? "completed"
    : "active";
  const nextRecord: LaboratoryMegaprojectRecord = {
    ...record,
    status: nextStatus,
    stageIndex: nextStageIndex,
    stageProgress: 0,
    choiceIds: choices,
    rewardId: selected.rewardId ?? (final ? record.rewardId : null),
    completedAtTick: final ? tick : null,
  };
  const effect = laboratoryMegaprojectChoiceEffect(project.id, choiceId);
  const nextRail: LaboratoryMegaprojectState = {
    ...rail,
    records: rail.records.map((item) =>
      item.id === record.id ? nextRecord : item,
    ),
    activeProjectId: final ? null : project.id,
    lastProjectId: final ? project.id : rail.lastProjectId,
  };
  return {
    laboratory: {
      ...laboratory,
      megaprojects: nextRail,
      pendingDecision: final
        ? `${project.name} complete. The ${selected.label.toLowerCase()} reward is retained; choose another target when ready.`
        : `${project.name}: next target is ${project.stages[nextStageIndex]?.name ?? "complete"} on ${project.stages[nextStageIndex]?.pipelineId ?? "the lab"}.`,
    },
    effect,
    rewardId: selected.rewardId ?? null,
    final,
    message: final
      ? `${project.name} completed. ${selected.label} is now a retained lab reward.`
      : `${project.name} chose ${selected.label}. The next stage is ready when its pipeline completes.`,
  };
}

export function laboratoryMegaprojectProgress(laboratory: LaboratoryState): {
  active: LaboratoryMegaprojectRecord | null;
  currentStage: LaboratoryMegaprojectStage | null;
  total: number;
  completed: number;
} {
  const rail =
    laboratory.megaprojects ?? createInitialLaboratoryMegaprojectState();
  const active = rail.activeProjectId
    ? (rail.records.find((record) => record.id === rail.activeProjectId) ??
      null)
    : null;
  const project = active ? findLaboratoryMegaproject(active.id) : null;
  return {
    active,
    currentStage:
      active && project
        ? (laboratoryMegaprojectStage(project, active.stageIndex) ?? null)
        : null,
    total: rail.records.length,
    completed: rail.records.filter((record) => record.status === "completed")
      .length,
  };
}
