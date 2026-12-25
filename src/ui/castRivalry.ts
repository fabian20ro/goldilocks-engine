import { getSimulationAgeHours } from "../simulation/engine";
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
  playerValue: number;
  rivalValue: number;
  maximum: number;
  unit: string;
  status: RivalStatus;
  statusLabel: string;
  nextMove: string;
  consequence: string;
  expression: CastExpression;
}

export interface CastRivalryBoard {
  cast: readonly CastMemberSnapshot[];
  rivals: readonly RivalSnapshot[];
  collaborators: readonly RelationshipId[];
}

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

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

function compareStatus(playerValue: number, rivalValue: number): RivalStatus {
  if (Math.abs(playerValue - rivalValue) < 0.35) return "tied";
  return playerValue > rivalValue ? "ahead" : "behind";
}

function rivalStatusLabel(status: RivalStatus): string {
  if (status === "ahead") return "You lead";
  if (status === "behind") return "They lead";
  if (status === "tied") return "Within reach";
  return "Watching";
}

function activeRival(
  state: SimulationState,
  id: "oren-rival" | "sana-creator",
): RivalSnapshot {
  const record = safeRecord(state, id);
  const hours = getSimulationAgeHours(state);
  const branchBias = record.relationshipBranch === "primary" ? 0.28 : -0.12;

  if (id === "oren-rival") {
    const available =
      record.stage > 0 ||
      state.career.competition.progress > 0 ||
      state.career.competition.submissions > 0;
    const playerValue = clamp(state.career.competition.progress, 0, 8);
    const rivalValue = clamp(
      1.65 + hours * 0.28 + record.stage * 0.42 + branchBias,
      0,
      8,
    );
    const status = available
      ? compareStatus(playerValue, rivalValue)
      : "watching";
    return {
      id,
      name: relationshipSpec(id).name,
      lane: "cup",
      laneLabel: "Bedroom Benchmark Cup",
      available,
      playerValue,
      rivalValue,
      maximum: 8,
      unit: "Cup progress",
      status,
      statusLabel: available
        ? rivalStatusLabel(status)
        : "First Cup opens this lane",
      nextMove:
        status === "ahead"
          ? "Submit a stronger entry or inspect the private result."
          : "Oren is preparing the next hard case.",
      consequence:
        record.relationshipBranch === "alternative"
          ? "A private rematch protects evidence and slows public momentum."
          : "An open rematch raises the bar and makes the evidence reusable.",
      expression: expressionFor(record),
    };
  }

  const available =
    record.stage > 0 ||
    state.career.product.buildProgress > 0 ||
    state.career.product.released;
  const playerValue = clamp(
    state.career.product.buildProgress +
      (state.career.product.released ? 3 : 0),
    0,
    11,
  );
  const rivalValue = clamp(
    1.25 + hours * 0.2 + record.stage * 0.36 + branchBias,
    0,
    11,
  );
  const status = available
    ? compareStatus(playerValue, rivalValue)
    : "watching";
  return {
    id,
    name: relationshipSpec(id).name,
    lane: "launch",
    laneLabel: "Deskflow launch readiness",
    available,
    playerValue,
    rivalValue,
    maximum: 11,
    unit: "launch readiness",
    status,
    statusLabel: available
      ? rivalStatusLabel(status)
      : "A product opens this lane",
    nextMove:
      status === "ahead"
        ? "Show the rough edges before the next demo."
        : "Sana is testing whether your result survives outside the rig.",
    consequence:
      record.relationshipBranch === "alternative"
        ? "A quiet pilot buys validation time and delays public reach."
        : "A public demo earns reach while making reliability visible.",
    expression: expressionFor(record),
  };
}

export function selectCastRivalryBoard(
  state: SimulationState,
): CastRivalryBoard {
  const relationshipState =
    state.relationships ?? createInitialRelationshipState();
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
        record.stage >= 2 &&
        (record.id === "ivo-researcher" ||
          record.id === "sana-creator" ||
          record.id === "celia-maintainer")
          ? "nearby"
          : "offstage",
      reaction: reactionFor(state, record),
    } satisfies CastMemberSnapshot;
  });
  const collaborators = cast
    .filter((member) => member.presence === "nearby")
    .map((member) => member.id);
  return {
    cast,
    rivals: [
      activeRival(state, "oren-rival"),
      activeRival(state, "sana-creator"),
    ],
    collaborators,
  };
}
