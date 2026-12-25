import type {
  RelationshipId,
  RelationshipRecord,
  SimulationState,
} from "../simulation/types";
import {
  createInitialRelationshipState,
  relationshipRecord,
  relationshipSpec,
} from "../simulation/relationships";
import {
  recruitedCollaborators,
  selectActiveRivalEvents,
  type ActiveRivalEvent,
} from "./activeRivalEvents";

export type CastExpression = "neutral" | "focused" | "warm" | "guarded";
export type RivalLane = "cup" | "launch";
export type RivalStatus = "watching" | "ahead" | "behind" | "tied";

export interface CastMemberSnapshot {
  id: RelationshipId;
  name: string;
  role: string;
  expression: CastExpression;
  stage: number;
  affinity: number;
  presence: "offstage" | "nearby";
  reaction: string;
}

export interface RivalSnapshot {
  id: RelationshipId;
  name: string;
  lane: RivalLane;
  laneLabel: string;
  available: boolean;
  playerValue: number | null;
  rivalValue: number;
  maximum: number;
  unit: string;
  status: RivalStatus;
  statusLabel: string;
  nextMove: string;
  consequence: string;
  expression: CastExpression;
  round: number;
  eventLabel: string;
  eventSummary: string;
  requirement: string;
  historyLabel: string;
}

export interface CollaboratorSnapshot {
  researcherId: string;
  name: string;
  role: string;
  portraitId: "ivo-researcher";
}

export interface CastRivalryBoard {
  cast: readonly CastMemberSnapshot[];
  rivals: readonly RivalSnapshot[];
  collaborators: readonly CollaboratorSnapshot[];
}

function safeRecord(
  state: SimulationState,
  id: RelationshipId,
): RelationshipRecord {
  return relationshipRecord(
    state.relationships ?? createInitialRelationshipState(),
    id,
  );
}

function expressionFor(record: RelationshipRecord): CastExpression {
  if (record.encounters === 0) return "neutral";
  if (record.relationshipBranch === "alternative") return "guarded";
  if (record.stage >= 2) return "warm";
  return "focused";
}

function reactionFor(
  state: SimulationState,
  record: RelationshipRecord,
): string {
  const update = state.relationships?.lastUpdate;
  if (update?.relationshipId === record.id) return update.summary;

  switch (record.id) {
    case "oren-rival":
      if (record.relationshipBranch === "primary")
        return "Oren shares the hard case and waits for your next score.";
      if (record.relationshipBranch === "alternative")
        return "Oren keeps the rematch private until the evidence is ready.";
      return "The first Cup result will put you on the same bracket.";
    case "sana-creator":
      if (record.relationshipBranch === "primary")
        return "Sana wants the rough edges visible before she shares the launch.";
      if (record.relationshipBranch === "alternative")
        return "Sana is watching the quiet pilot for a signal worth showing.";
      return "A useful product gives Sana a reason to bring a camera.";
    case "ivo-researcher":
      return record.stage >= 2
        ? "Ivo is nearby, keeping the notebook open."
        : "A reproducible result opens Ivo's notebook.";
    case "mara-client":
      return record.stage >= 2
        ? "Mara is measuring continuity, not promises."
        : "A reliable delivery earns Mara's next brief.";
    case "celia-maintainer":
      return record.stage >= 2
        ? "Celia is checking the quiet edges of the system."
        : "Celia notices what survives a failed run.";
  }
}

function eventStatus(event: ActiveRivalEvent): RivalStatus {
  if (event.outcome === "won") return "ahead";
  if (event.outcome === "lost") return "behind";
  if (event.outcome === "tied") return "tied";
  return "watching";
}

function eventToRivalSnapshot(
  event: ActiveRivalEvent,
  record: RelationshipRecord,
): RivalSnapshot {
  return {
    id: event.relationshipId,
    name: event.rivalName,
    lane: event.lane,
    laneLabel:
      event.lane === "cup"
        ? "Bedroom Benchmark Cup"
        : "Deskflow launch bracket",
    available: event.available,
    playerValue: event.playerScore,
    rivalValue: event.rivalScore,
    maximum: event.maximum,
    unit: event.scoreUnit,
    status: eventStatus(event),
    statusLabel: event.statusLabel,
    nextMove: event.nextAction,
    consequence: event.consequence,
    expression: expressionFor(record),
    round: event.round,
    eventLabel: event.eventLabel,
    eventSummary: event.eventSummary,
    requirement: event.requirement,
    historyLabel: event.historyLabel,
  };
}

export function selectCastRivalryBoard(
  state: SimulationState,
): CastRivalryBoard {
  const relationshipState =
    state.relationships ?? createInitialRelationshipState();
  const collaborators = recruitedCollaborators(state);
  const cast = relationshipState.records.map((record) => {
    const spec = relationshipSpec(record.id);
    return {
      id: record.id,
      name: spec.name,
      role: spec.role,
      expression: expressionFor(record),
      stage: record.stage,
      affinity: record.affinity,
      presence:
        record.id === "ivo-researcher" && collaborators.length > 0
          ? "nearby"
          : "offstage",
      reaction: reactionFor(state, record),
    } satisfies CastMemberSnapshot;
  });
  const events = selectActiveRivalEvents(state);
  const eventByRelationship = new Map(
    events.map((event) => [event.relationshipId, event]),
  );
  const rivals = (["oren-rival", "sana-creator"] as const).map((id) =>
    eventToRivalSnapshot(eventByRelationship.get(id)!, safeRecord(state, id)),
  );

  return { cast, rivals, collaborators };
}
