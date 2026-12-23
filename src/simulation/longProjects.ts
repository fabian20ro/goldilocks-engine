import {
  createInitialRelationshipState,
  relationshipRecord,
} from "./relationships";
import type {
  LongProjectChoiceId,
  LongProjectId,
  LongProjectRecord,
  LongProjectRewardId,
  LongProjectState,
  LongProjectStatus,
  CareerRoute,
  RelationshipId,
  SimulationState,
} from "./types";

const PROJECT_NIGHTS = 3 as const;

export interface LongProjectChoice {
  id: LongProjectChoiceId;
  label: string;
  summary: string;
  stakes: string;
  cashCost: number;
  reputationDelta: number;
  retainedKnowledgeDelta: number;
  institutionalKnowledgeDelta: number;
  rewardId: LongProjectRewardId;
}

export interface LongProjectNight {
  label: string;
  route: CareerRoute;
  hours: number;
}

export interface LongProjectSpec {
  id: LongProjectId;
  shortTitle: string;
  title: string;
  characterId: RelationshipId;
  kicker: string;
  summary: string;
  details: string;
  planHint: string;
  upfrontCost: number;
  nights: readonly [LongProjectNight, LongProjectNight, LongProjectNight];
  prerequisite: (state: SimulationState) => boolean;
  lockedReason: (state: SimulationState) => string;
  choices: readonly [LongProjectChoice, LongProjectChoice];
}

export interface LongProjectActionResult {
  state: SimulationState;
  accepted: boolean;
  message: string;
}

const choice = (
  id: LongProjectChoiceId,
  label: string,
  summary: string,
  stakes: string,
  rewardId: LongProjectRewardId,
  cashCost = 0,
  reputationDelta = 0,
  retainedKnowledgeDelta = 0,
  institutionalKnowledgeDelta = 0,
): LongProjectChoice => ({
  id,
  label,
  summary,
  stakes,
  cashCost,
  reputationDelta,
  retainedKnowledgeDelta,
  institutionalKnowledgeDelta,
  rewardId,
});

const relationshipStage = (
  state: SimulationState,
  id: RelationshipId,
): number =>
  relationshipRecord(
    state.relationships ?? createInitialRelationshipState(),
    id,
  ).stage;

const projectSpecs: readonly LongProjectSpec[] = [
  {
    id: "launch-day",
    shortTitle: "Launch Day",
    title: "Launch Day with Sana",
    characterId: "sana-creator",
    kicker: "PRODUCT LAUNCH",
    summary: "Turn Deskflow's quiet build into a launch Sana can stand behind.",
    details:
      "Three evenings: rehearse the story, make the hard choice, then close the launch plan. The launch never releases Deskflow for you.",
    planHint: "Deskflow + maintenance",
    upfrontCost: 5,
    nights: [
      { label: "rehearse the handoff", route: "product", hours: 2 },
      { label: "test the rough edges", route: "maintenance", hours: 1 },
      { label: "support the launch", route: "product", hours: 2 },
    ],
    prerequisite: (state) =>
      relationshipStage(state, "sana-creator") >= 2 &&
      state.career.product.released,
    lockedReason: (state) =>
      relationshipStage(state, "sana-creator") < 2
        ? "Reach Sana's studio conversation first."
        : "Release Deskflow Local before planning its launch.",
    choices: [
      choice(
        "primary",
        "Show the rough edges",
        "Sana hosts a public demo with the failure cases in view.",
        "$1.50 demo budget · stronger shipping discipline",
        "launch-orchestrator",
        1.5,
        0.25,
      ),
      choice(
        "alternative",
        "Pilot quietly",
        "A small group gets the build first; feedback stays close.",
        "$0.50 pilot budget · tighter validation",
        "launch-observer",
        0.5,
        0.1,
      ),
    ],
  },
  {
    id: "the-invitational",
    shortTitle: "Invitational",
    title: "The Invitational with Oren",
    characterId: "oren-rival",
    kicker: "MAJOR CUP",
    summary: "Make the Bedroom Benchmark Cup a real test, not a victory lap.",
    details:
      "Three evenings: prepare the bracket, choose how open the rematch is, then lock the evidence kit. It never submits your Cup entry.",
    planHint: "Cup + evidence",
    upfrontCost: 4,
    nights: [
      { label: "seed the bracket", route: "competition", hours: 2 },
      { label: "replay the hard case", route: "competition", hours: 3 },
      { label: "hold the evidence line", route: "maintenance", hours: 1 },
    ],
    prerequisite: (state) =>
      relationshipStage(state, "oren-rival") >= 2 &&
      state.career.competition.submissions >= 1,
    lockedReason: (state) =>
      relationshipStage(state, "oren-rival") < 2
        ? "Build the rivalry with Oren first."
        : "Submit one Cup entry before accepting an Invitational.",
    choices: [
      choice(
        "primary",
        "Open the bracket",
        "Oren gets the seeds and the public can reproduce the rematch.",
        "$1.25 evidence room · visible reputation",
        "cup-trace-harness",
        1.25,
        0.35,
      ),
      choice(
        "alternative",
        "Closed rematch",
        "The two of you keep the first round private and inspect it harder.",
        "no extra spend · slower, safer preparation",
        "cup-bracket-replay",
        0,
        0.15,
      ),
    ],
  },
  {
    id: "research-breakthrough",
    shortTitle: "Breakthrough",
    title: "Research Breakthrough with Ivo",
    characterId: "ivo-researcher",
    kicker: "NEW TECHNOLOGY",
    summary:
      "Carry Ivo's next notebook from a promising result to a usable tool.",
    details:
      "Three evenings: reproduce the clue, choose who gets the result, then close the notebook. It never starts a Research run for you.",
    planHint: "Research + build",
    upfrontCost: 6,
    nights: [
      { label: "reproduce the clue", route: "competition", hours: 1 },
      { label: "turn it into a tool", route: "product", hours: 2 },
      { label: "document the result", route: "maintenance", hours: 1 },
    ],
    prerequisite: (state) =>
      relationshipStage(state, "ivo-researcher") >= 2 &&
      state.research.frontier.completedProjectIds.length >= 1,
    lockedReason: (state) =>
      relationshipStage(state, "ivo-researcher") < 2
        ? "Share a Research collaboration with Ivo first."
        : "Complete one Research question before funding a breakthrough.",
    choices: [
      choice(
        "primary",
        "Publish the notebook",
        "The method becomes public, with more eyes on the result.",
        "$1.25 release cost · +institutional knowledge",
        "breakthrough-context-engine",
        1.25,
        0.2,
        0,
        2,
      ),
      choice(
        "alternative",
        "Keep it private",
        "Ivo and you retain the method while the evidence matures.",
        "no extra spend · +retained knowledge",
        "research-cache",
        0,
        0.05,
        2,
        0,
      ),
    ],
  },
  {
    id: "enterprise-deal",
    shortTitle: "Enterprise Deal",
    title: "Enterprise Deal with Mara",
    characterId: "mara-client",
    kicker: "INFRASTRUCTURE",
    summary:
      "Trade Mara's confidence for infrastructure that changes the lab's shape.",
    details:
      "Three evenings: scope the deal, pick the reinvestment, then close it. The deal never runs a lab pipeline or activates an expansion for you.",
    planHint: "Cash + infrastructure",
    upfrontCost: 8,
    nights: [
      { label: "scope the service", route: "freelance", hours: 2 },
      { label: "reserve the machine", route: "maintenance", hours: 1 },
      { label: "prove continuity", route: "product", hours: 2 },
    ],
    prerequisite: (state) =>
      relationshipStage(state, "mara-client") >= 3 &&
      state.relationships?.contract?.id === "mara-retainer" &&
      state.laboratory.unlocked,
    lockedReason: (state) => {
      if (relationshipStage(state, "mara-client") < 3)
        return "Earn Mara's retainer trust first.";
      if (state.relationships?.contract?.id !== "mara-retainer")
        return "Accept Mara's retainer before scoping infrastructure.";
      return "Open the Local Laboratory before taking the infrastructure deal.";
    },
    choices: [
      choice(
        "primary",
        "Reinvest in the lab",
        "Mara's capital buys a fourth bounded pipeline slot; the machine still costs extra.",
        "$2.50 reinvestment · fourth pipeline capacity",
        "lab-capacity-4",
        2.5,
        0.2,
      ),
      choice(
        "alternative",
        "Take the runway",
        "Keep the cash runway and put a dedicated Enterprise Node in your hands.",
        "no extra spend · expansion remains a manual activation",
        "enterprise-node",
        0,
        0.1,
      ),
    ],
  },
] as const;

export const LONG_PROJECT_IDS: readonly LongProjectId[] = projectSpecs.map(
  (project) => project.id,
);

export const LONG_PROJECT_REWARD_IDS: readonly LongProjectRewardId[] = [
  "launch-orchestrator",
  "launch-observer",
  "cup-trace-harness",
  "cup-bracket-replay",
  "breakthrough-context-engine",
  "research-cache",
  "lab-capacity-4",
  "enterprise-node",
] as const;

export const LONG_PROJECT_MODULE_REWARD_IDS: readonly LongProjectRewardId[] = [
  "launch-orchestrator",
  "launch-observer",
  "cup-trace-harness",
  "cup-bracket-replay",
  "breakthrough-context-engine",
  "research-cache",
] as const;

export function longProjectRewardIsModule(
  rewardId: LongProjectRewardId,
): boolean {
  return LONG_PROJECT_MODULE_REWARD_IDS.includes(rewardId);
}

const LONG_PROJECT_STATUSES: readonly LongProjectStatus[] = [
  "available",
  "active",
  "choice",
  "ready",
  "completed",
] as const;

export function longProjectSpecs(): readonly LongProjectSpec[] {
  return projectSpecs;
}

export function findLongProject(id: unknown): LongProjectSpec | undefined {
  return typeof id === "string"
    ? projectSpecs.find((project) => project.id === id)
    : undefined;
}

export function longProjectChoice(
  project: LongProjectSpec,
  id: LongProjectChoiceId,
): LongProjectChoice {
  return project.choices.find((item) => item.id === id) ?? project.choices[0];
}

function initialRecord(id: LongProjectId): LongProjectRecord {
  return {
    id,
    status: "available",
    nightsCompleted: 0,
    totalNights: PROJECT_NIGHTS,
    startedAtTick: null,
    choiceId: null,
    rewardId: null,
    upfrontCostPaid: 0,
    choiceCostPaid: 0,
    completedAtTick: null,
    lastCreditedEvening: 0,
  };
}

export function createInitialLongProjectState(): LongProjectState {
  return {
    records: LONG_PROJECT_IDS.map(initialRecord),
    activeProjectId: null,
    lastProjectId: null,
  };
}

export function longProjectStateFor(state: SimulationState): LongProjectState {
  return state.longProjects ?? createInitialLongProjectState();
}

export function longProjectRecord(
  state: SimulationState,
  id: LongProjectId,
): LongProjectRecord {
  return (
    longProjectStateFor(state).records.find((record) => record.id === id) ??
    initialRecord(id)
  );
}

export function longProjectAvailability(
  state: SimulationState,
  id: LongProjectId,
): { available: boolean; reason: string } {
  const project = findLongProject(id);
  if (!project) return { available: false, reason: "Unknown project." };
  const record = longProjectRecord(state, id);
  if (record.status === "completed")
    return { available: false, reason: "Completed this run." };
  const active = longProjectStateFor(state).activeProjectId;
  if (active && active !== id)
    return { available: false, reason: "Finish the active project first." };
  if (!project.prerequisite(state))
    return { available: false, reason: project.lockedReason(state) };
  if (state.resources.money < project.upfrontCost)
    return {
      available: false,
      reason: `Needs $${project.upfrontCost.toFixed(2)} liquid for the upfront plan.`,
    };
  return { available: true, reason: "Ready to start." };
}

export function longProjectStatusLabel(record: LongProjectRecord): string {
  switch (record.status) {
    case "available":
      return "READY";
    case "active":
      return `NIGHT ${record.nightsCompleted + 1} / ${record.totalNights}`;
    case "choice":
      return "CHOICE DUE";
    case "ready":
      return "FINISH NOW";
    case "completed":
      return "UNLOCKED";
  }
}

export function longProjectRewardLabel(rewardId: LongProjectRewardId): string {
  switch (rewardId) {
    case "lab-capacity-4":
      return "fourth Lab pipeline slot";
    case "enterprise-node":
      return "Enterprise Node machine";
    case "launch-orchestrator":
      return "Launch Orchestrator module";
    case "launch-observer":
      return "Launch Observer module";
    case "cup-trace-harness":
      return "Cup Trace Harness module";
    case "cup-bracket-replay":
      return "Bracket Replay module";
    case "breakthrough-context-engine":
      return "Breakthrough Context Engine module";
    case "research-cache":
      return "Research Cache module";
  }
}

export function hasLongProjectReward(
  state: SimulationState,
  rewardId: LongProjectRewardId,
): boolean {
  return longProjectStateFor(state).records.some(
    (record) => record.status === "completed" && record.rewardId === rewardId,
  );
}

function replaceRecord(
  state: SimulationState,
  record: LongProjectRecord,
  activeProjectId: LongProjectId | null,
  lastProjectId = longProjectStateFor(state).lastProjectId,
): SimulationState {
  const current = longProjectStateFor(state);
  return {
    ...state,
    longProjects: {
      records: current.records.map((item) =>
        item.id === record.id ? record : item,
      ),
      activeProjectId,
      lastProjectId,
    },
  };
}

function rejected(
  state: SimulationState,
  message: string,
): LongProjectActionResult {
  return { state, accepted: false, message };
}

export function startLongProject(
  state: SimulationState,
  id: LongProjectId,
): LongProjectActionResult {
  const project = findLongProject(id);
  if (!project)
    return rejected(state, "Long project rejected: unknown project.");
  const current = longProjectStateFor(state);
  if (current.activeProjectId)
    return rejected(
      state,
      "Long project rejected: finish the active project before starting another.",
    );
  const record = longProjectRecord(state, id);
  if (record.status === "completed")
    return rejected(
      state,
      "Long project rejected: this project is already complete.",
    );
  if (!project.prerequisite(state))
    return rejected(
      state,
      `Long project rejected: ${project.lockedReason(state)}`,
    );
  if (state.resources.money < project.upfrontCost)
    return rejected(
      state,
      `Long project rejected: $${project.upfrontCost.toFixed(3)} upfront cost is not available; no cash was spent.`,
    );
  const nextRecord: LongProjectRecord = {
    ...record,
    status: "active",
    startedAtTick: state.tick,
    upfrontCostPaid: project.upfrontCost,
    lastCreditedEvening: state.career.schedule.completedEvenings,
  };
  return {
    state: replaceRecord(
      {
        ...state,
        resources: {
          ...state.resources,
          money: Number(
            (state.resources.money - project.upfrontCost).toFixed(3),
          ),
        },
      },
      nextRecord,
      id,
    ),
    accepted: true,
    message: `${project.title} started for $${project.upfrontCost.toFixed(3)}. Three evenings are committed; choose the mid-course fork after night one.`,
  };
}

export function chooseLongProject(
  state: SimulationState,
  id: LongProjectId,
  choiceId: LongProjectChoiceId,
): LongProjectActionResult {
  const project = findLongProject(id);
  const record = longProjectRecord(state, id);
  if (!project || longProjectStateFor(state).activeProjectId !== id)
    return rejected(
      state,
      "Long project choice rejected: no matching active project.",
    );
  if (record.status !== "choice")
    return rejected(
      state,
      "Long project choice rejected: the fork is not open yet.",
    );
  const selected = project.choices.find((item) => item.id === choiceId);
  if (!selected)
    return rejected(state, "Long project choice rejected: unknown fork.");
  if (state.resources.money < selected.cashCost)
    return rejected(
      state,
      `Long project choice rejected: ${selected.label} needs $${selected.cashCost.toFixed(3)}; no cash was spent.`,
    );
  const nextRecord: LongProjectRecord = {
    ...record,
    status: "active",
    choiceId: selected.id,
    rewardId: selected.rewardId,
    choiceCostPaid: selected.cashCost,
  };
  return {
    state: replaceRecord(
      {
        ...state,
        resources: {
          ...state.resources,
          money: Number((state.resources.money - selected.cashCost).toFixed(3)),
          reputation: Math.max(
            0,
            Number(
              (state.resources.reputation + selected.reputationDelta).toFixed(
                3,
              ),
            ),
          ),
        },
        research: {
          ...state.research,
          retainedKnowledge: Math.max(
            0,
            Number(
              (
                state.research.retainedKnowledge +
                selected.retainedKnowledgeDelta
              ).toFixed(3),
            ),
          ),
          institutionalKnowledge: Math.max(
            0,
            Number(
              (
                state.research.institutionalKnowledge +
                selected.institutionalKnowledgeDelta
              ).toFixed(3),
            ),
          ),
        },
      },
      nextRecord,
      id,
    ),
    accepted: true,
    message: `${project.title}: ${selected.label} committed. ${selected.summary}`,
  };
}

export function advanceLongProjectAfterEvening(
  state: SimulationState,
  allocations: Readonly<Record<CareerRoute, number>>,
): { state: SimulationState; message: string | null } {
  const current = longProjectStateFor(state);
  if (!current.activeProjectId) return { state, message: null };
  const record = longProjectRecord(state, current.activeProjectId);
  const project = findLongProject(record.id);
  if (!project) return { state, message: null };
  const completedEvenings = state.career.schedule.completedEvenings;
  if (completedEvenings <= record.lastCreditedEvening)
    return { state, message: null };
  if (record.status !== "active") {
    return {
      state: replaceRecord(
        state,
        { ...record, lastCreditedEvening: completedEvenings },
        current.activeProjectId,
      ),
      message: null,
    };
  }
  const requirement = project.nights[record.nightsCompleted];
  const qualifies =
    requirement !== undefined &&
    allocations[requirement.route] >= requirement.hours;
  if (!qualifies) {
    return {
      state: replaceRecord(
        state,
        { ...record, lastCreditedEvening: completedEvenings },
        current.activeProjectId,
      ),
      message: `${project.title} did not credit this evening. Night ${record.nightsCompleted + 1} needs ${requirement?.hours.toFixed(2) ?? "the planned"}h on ${requirement?.route ?? "its target route"}.`,
    };
  }
  const nightsCompleted = Math.min(PROJECT_NIGHTS, record.nightsCompleted + 1);
  const status: LongProjectStatus =
    nightsCompleted >= PROJECT_NIGHTS
      ? "ready"
      : nightsCompleted === 1 && !record.choiceId
        ? "choice"
        : "active";
  const nextRecord = {
    ...record,
    nightsCompleted,
    status,
    lastCreditedEvening: completedEvenings,
  };
  return {
    state: replaceRecord(state, nextRecord, current.activeProjectId),
    message:
      status === "choice"
        ? `${project.title} reached its mid-course fork. Choose deliberately before its next project night.`
        : status === "ready"
          ? `${project.title} has three completed project nights. Finish it explicitly to claim the permanent unlock.`
          : `${project.title} advanced to night ${nightsCompleted + 1} of ${PROJECT_NIGHTS}.`,
  };
}

export function finishLongProject(
  state: SimulationState,
  id: LongProjectId,
): LongProjectActionResult {
  const project = findLongProject(id);
  const current = longProjectStateFor(state);
  const record = longProjectRecord(state, id);
  if (!project || current.activeProjectId !== id)
    return rejected(
      state,
      "Long project finish rejected: no matching active project.",
    );
  if (record.status !== "ready" || !record.rewardId)
    return rejected(
      state,
      "Long project finish rejected: complete all three nights and make the fork first.",
    );
  const rewardId = record.rewardId;
  let next = state;
  let rewardMessage = longProjectRewardLabel(rewardId);
  if (
    rewardId === "lab-capacity-4" &&
    (next.laboratory.pipelineCapacity ?? 3) < 4
  ) {
    next = {
      ...next,
      laboratory: { ...next.laboratory, pipelineCapacity: 4 },
    };
  } else if (rewardId === "enterprise-node") {
    if (!next.laboratory.machines.some((machine) => machine.id === rewardId)) {
      next = {
        ...next,
        laboratory: {
          ...next.laboratory,
          machines: [
            ...next.laboratory.machines,
            {
              id: rewardId,
              acquiredAtTick: state.tick,
              specialization: "generalist",
            },
          ],
        },
      };
    } else rewardMessage = `${rewardMessage} (already owned)`;
  } else if (!next.ownedModuleIds.includes(rewardId)) {
    next = {
      ...next,
      ownedModuleIds: [...next.ownedModuleIds, rewardId],
    };
  } else rewardMessage = `${rewardMessage} (already owned)`;
  const completed: LongProjectRecord = {
    ...record,
    status: "completed",
    completedAtTick: state.tick,
  };
  return {
    state: replaceRecord(next, completed, null, id),
    accepted: true,
    message: `${project.title} finished. Permanent unlock: ${rewardMessage}. Equip or activate it yourself; no work was queued automatically.`,
  };
}

function validRewardId(value: unknown): value is LongProjectRewardId {
  return (
    typeof value === "string" &&
    (LONG_PROJECT_REWARD_IDS as readonly string[]).includes(value)
  );
}

export function isLongProjectStateShapeValid(
  value: unknown,
  simulationTick = Number.MAX_SAFE_INTEGER,
): value is LongProjectState {
  if (typeof value !== "object" || value === null) return false;
  const projects = value as LongProjectState;
  if (
    !Array.isArray(projects.records) ||
    projects.records.length !== LONG_PROJECT_IDS.length ||
    !projects.records.every((record) => {
      if (typeof record !== "object" || record === null) return false;
      const item = record as LongProjectRecord;
      const spec = findLongProject(item.id);
      const selected =
        spec && item.choiceId !== null
          ? spec.choices.find((current) => current.id === item.choiceId)
          : undefined;
      if (
        !spec ||
        !LONG_PROJECT_STATUSES.includes(item.status) ||
        !Number.isSafeInteger(item.nightsCompleted) ||
        item.nightsCompleted < 0 ||
        item.nightsCompleted > PROJECT_NIGHTS ||
        item.totalNights !== PROJECT_NIGHTS ||
        !Number.isFinite(item.upfrontCostPaid) ||
        item.upfrontCostPaid < 0 ||
        item.upfrontCostPaid > 100 ||
        !Number.isFinite(item.choiceCostPaid) ||
        item.choiceCostPaid < 0 ||
        item.choiceCostPaid > 100 ||
        !Number.isSafeInteger(item.lastCreditedEvening) ||
        item.lastCreditedEvening < 0 ||
        item.lastCreditedEvening > 1_000_000 ||
        (item.startedAtTick !== null &&
          (!Number.isSafeInteger(item.startedAtTick) ||
            item.startedAtTick < 0 ||
            item.startedAtTick > simulationTick)) ||
        (item.completedAtTick !== null &&
          (!Number.isSafeInteger(item.completedAtTick) ||
            item.completedAtTick < 0 ||
            item.completedAtTick > simulationTick)) ||
        (item.startedAtTick !== null &&
          item.completedAtTick !== null &&
          item.completedAtTick < item.startedAtTick) ||
        (item.choiceId !== null && selected === undefined) ||
        (item.rewardId !== null && !validRewardId(item.rewardId)) ||
        (item.choiceId === null
          ? item.rewardId !== null
          : item.rewardId !== selected?.rewardId)
      )
        return false;

      if (item.status === "available")
        return (
          item.nightsCompleted === 0 &&
          item.startedAtTick === null &&
          item.choiceId === null &&
          item.rewardId === null &&
          item.upfrontCostPaid === 0 &&
          item.choiceCostPaid === 0 &&
          item.completedAtTick === null &&
          item.lastCreditedEvening === 0
        );

      if (
        item.startedAtTick === null ||
        (item.status !== "completed" && item.completedAtTick !== null) ||
        item.upfrontCostPaid !== spec.upfrontCost
      )
        return false;

      if (item.status === "choice")
        return (
          item.nightsCompleted === 1 &&
          item.choiceId === null &&
          item.rewardId === null &&
          item.choiceCostPaid === 0
        );

      if (item.status === "active") {
        if (item.choiceId === null)
          return (
            item.nightsCompleted === 0 &&
            item.rewardId === null &&
            item.choiceCostPaid === 0
          );
        return (
          item.nightsCompleted >= 1 &&
          item.nightsCompleted < PROJECT_NIGHTS &&
          item.rewardId === selected?.rewardId &&
          item.choiceCostPaid === selected?.cashCost
        );
      }

      if (item.status === "ready")
        return (
          item.nightsCompleted === PROJECT_NIGHTS &&
          item.choiceId !== null &&
          item.rewardId === selected?.rewardId &&
          item.choiceCostPaid === selected?.cashCost
        );

      return (
        item.status === "completed" &&
        item.nightsCompleted === PROJECT_NIGHTS &&
        item.choiceId !== null &&
        item.rewardId === selected?.rewardId &&
        item.choiceCostPaid === selected?.cashCost &&
        item.completedAtTick !== null
      );
    }) ||
    new Set(projects.records.map((record) => record.id)).size !==
      projects.records.length ||
    !LONG_PROJECT_IDS.every((id) =>
      projects.records.some((record) => record.id === id),
    ) ||
    (projects.lastProjectId !== null &&
      !LONG_PROJECT_IDS.includes(projects.lastProjectId))
  )
    return false;

  const activeRecords = projects.records.filter(
    (record) =>
      record.status === "active" ||
      record.status === "choice" ||
      record.status === "ready",
  );
  if (projects.activeProjectId === null) {
    if (activeRecords.length !== 0) return false;
  } else if (
    !LONG_PROJECT_IDS.includes(projects.activeProjectId) ||
    activeRecords.length !== 1 ||
    activeRecords[0]?.id !== projects.activeProjectId
  )
    return false;
  if (projects.lastProjectId !== null) {
    const last = projects.records.find(
      (record) => record.id === projects.lastProjectId,
    );
    if (!last || last.status !== "completed") return false;
  }
  return true;
}
