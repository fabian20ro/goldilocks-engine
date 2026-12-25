import {
  getSimulationAgeHours,
  SIMULATION_TIME_SCALE,
} from "../simulation/engine";
import { findResearcher } from "../simulation/researchCatalog";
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

export type RivalEventLane = "cup" | "launch";
export type RivalEventAction = "submitted" | "released";
export type RivalEventOutcome = "locked" | "awaiting" | "won" | "lost" | "tied";

export interface ActiveRivalEvent {
  id: "oren-cup" | "sana-launch";
  relationshipId: "oren-rival" | "sana-creator";
  lane: RivalEventLane;
  rivalName: string;
  action: RivalEventAction;
  round: number;
  eventTick: number;
  available: boolean;
  rivalScore: number;
  playerScore: number | null;
  maximum: 100;
  scoreUnit: "Cup score" | "launch result";
  outcome: RivalEventOutcome;
  statusLabel: string;
  eventLabel: string;
  eventSummary: string;
  requirement: string;
  nextAction: string;
  consequence: string;
  historyLabel: string;
}

const CUP_INTERVAL_HOURS = 6;
const LAUNCH_INTERVAL_HOURS = 8;

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

const roundScore = (value: number) =>
  Math.round(clamp(value, 0, 100) * 10) / 10;

function positiveMod(value: number, modulus: number): number {
  return ((value % modulus) + modulus) % modulus;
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

function currentRound(ageHours: number, intervalHours: number): number {
  return Math.max(1, Math.floor(Math.max(0, ageHours) / intervalHours) + 1);
}

function roundStartTick(round: number, intervalHours: number): number {
  return Math.round(
    ((Math.max(1, round) - 1) * intervalHours * 3_600_000) /
      SIMULATION_TIME_SCALE,
  );
}

function branchAdjustment(record: RelationshipRecord): number {
  if (record.relationshipBranch === "primary") return 2.5;
  if (record.relationshipBranch === "alternative") return -1.5;
  return 0;
}

function compareOutcome(
  available: boolean,
  playerScore: number | null,
  rivalScore: number,
): RivalEventOutcome {
  if (!available) return "locked";
  if (playerScore === null) return "awaiting";
  if (Math.abs(playerScore - rivalScore) < 0.05) return "tied";
  return playerScore > rivalScore ? "won" : "lost";
}

function statusLabel(outcome: RivalEventOutcome, rivalName: string): string {
  switch (outcome) {
    case "won":
      return "You lead";
    case "lost":
      return `${rivalName} leads`;
    case "tied":
      return "Photo finish";
    case "awaiting":
      return "Your result pending";
    case "locked":
      return "Lane locked";
  }
}

function cupEvent(state: SimulationState): ActiveRivalEvent {
  const record = safeRecord(state, "oren-rival");
  const competition = state.career.competition;
  const ageHours = getSimulationAgeHours(state);
  const round = currentRound(ageHours, CUP_INTERVAL_HOURS);
  const available =
    record.stage > 0 || competition.progress > 0 || competition.submissions > 0;
  const rivalScore = roundScore(
    60 +
      positiveMod(state.seed * 7 + round * 19 + 3, 29) +
      record.stage * 2 +
      branchAdjustment(record),
  );
  const playerScore =
    competition.bestScore > 0 ? roundScore(competition.bestScore) : null;
  const outcome = compareOutcome(available, playerScore, rivalScore);

  return {
    id: "oren-cup",
    relationshipId: "oren-rival",
    lane: "cup",
    rivalName: relationshipSpec("oren-rival").name,
    action: "submitted",
    round,
    eventTick: roundStartTick(round, CUP_INTERVAL_HOURS),
    available,
    rivalScore,
    playerScore,
    maximum: 100,
    scoreUnit: "Cup score",
    outcome,
    statusLabel: statusLabel(outcome, relationshipSpec("oren-rival").name),
    eventLabel: `Cup round ${round}`,
    eventSummary: `Oren submitted ${rivalScore.toFixed(1)}`,
    requirement: "Build 8.00 Cup progress, then submit an entry.",
    nextAction:
      outcome === "lost"
        ? "Use Career to submit a better Cup entry; the next round is not rubber-banded."
        : outcome === "won"
          ? "Protect the lead with another evaluated entry before the next Cup round."
          : "Build the entry, then submit it through Career to answer Oren's result.",
    consequence:
      record.relationshipBranch === "alternative"
        ? "Your private branch keeps the rematch quiet and preserves evidence quality."
        : "Your open branch makes the score reusable and raises the public bar.",
    historyLabel:
      competition.submissions > 0
        ? `${competition.submissions} player Cup result${competition.submissions === 1 ? "" : "s"}; personal best retained.`
        : "No player Cup result yet; Oren's score is a live round event.",
  };
}

function launchScore(state: SimulationState): number | null {
  const product = state.career.product;
  if (!product.released) return null;
  const reliabilityPenalty = Math.max(0, 1 - state.metrics.reliability) * 22;
  const shiftPenalty = state.career.evaluation.distributionShiftRisk * 12;
  return roundScore(
    54 +
      Math.min(24, product.lifetimeRevenue * 6) +
      Math.min(12, product.releases * 6) -
      Math.min(18, product.serviceDebt * 1.5) -
      reliabilityPenalty -
      shiftPenalty,
  );
}

function launchEvent(state: SimulationState): ActiveRivalEvent {
  const record = safeRecord(state, "sana-creator");
  const product = state.career.product;
  const ageHours = getSimulationAgeHours(state);
  const round = currentRound(ageHours, LAUNCH_INTERVAL_HOURS);
  const available =
    record.stage > 0 || product.buildProgress > 0 || product.released;
  const rivalScore = roundScore(
    58 +
      positiveMod(state.seed * 11 + round * 23 + 5, 33) +
      record.stage * 2 +
      branchAdjustment(record),
  );
  const playerScore = launchScore(state);
  const outcome = compareOutcome(available, playerScore, rivalScore);

  return {
    id: "sana-launch",
    relationshipId: "sana-creator",
    lane: "launch",
    rivalName: relationshipSpec("sana-creator").name,
    action: "released",
    round,
    eventTick: roundStartTick(round, LAUNCH_INTERVAL_HOURS),
    available,
    rivalScore,
    playerScore,
    maximum: 100,
    scoreUnit: "launch result",
    outcome,
    statusLabel: statusLabel(outcome, relationshipSpec("sana-creator").name),
    eventLabel: `Launch round ${round}`,
    eventSummary: `Sana released ${rivalScore.toFixed(1)}`,
    requirement: "Build Deskflow to 8.00, then release it.",
    nextAction:
      outcome === "lost"
        ? "Route more Product hours or pay down service debt before the next launch result."
        : outcome === "won"
          ? "Keep reliability and revenue healthy; Sana's next launch still moves."
          : "Release Deskflow through Career to answer Sana's launch.",
    consequence:
      record.relationshipBranch === "alternative"
        ? "The quiet pilot buys validation time and delays public reach."
        : "The public launch earns reach while making reliability visible.",
    historyLabel: product.released
      ? `${product.releases} player release${product.releases === 1 ? "" : "s"}; revenue and debt shape the result.`
      : "No player launch result yet; Sana's release is a live round event.",
  };
}

export function selectActiveRivalEvents(
  state: SimulationState,
): readonly ActiveRivalEvent[] {
  return [cupEvent(state), launchEvent(state)];
}

export function recruitedCollaborators(state: SimulationState) {
  return (state.research?.recruitedResearcherIds ?? [])
    .map((researcherId) => findResearcher(researcherId))
    .filter((researcher): researcher is NonNullable<typeof researcher> =>
      Boolean(researcher),
    )
    .map((researcher) => ({
      researcherId: researcher.id,
      name: researcher.name,
      role: researcher.archetype,
      portraitId: "ivo-researcher" as const,
    }));
}
