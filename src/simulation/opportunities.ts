import { findHardware } from "./catalog";
import { normalizeSeed } from "./rng";
import type {
  DynamicOpportunity,
  OpportunityChoiceId,
  OpportunityId,
  OpportunityOption,
  OpportunityOutcome,
  OpportunityResolution,
  OpportunityStake,
  OpportunityState,
  SimulationState,
} from "./types";
import {
  EXCLUSIVE_RETAINER_CASH_PER_HOUR,
  STANDARD_RETAINER_CASH_PER_HOUR,
  relationshipEligible,
  relationshipLockedOpportunityIds,
  relationshipWeight,
} from "./relationships";

/** Content IDs are deliberately stable: they are also the art and ledger keys. */
export const OPPORTUNITY_IDS: readonly OpportunityId[] = [
  "urgent-client",
  "client-contract",
  "client-retainer",
  "client-exclusive",
  "rival-cup",
  "rival-ally",
  "deskflow-popularity",
  "used-gpu-deal",
  "research-lead",
  "research-collab",
  "creator-review",
  "creator-studio",
  "reliability-audit",
  "power-window",
  "maintainer-request",
  "maintainer-covenant",
  "benchmark-anomaly",
] as const;

const MAX_RECENT = 6;
const MAX_RESOLVED = 12;
const MAX_TEXT = 240;
const MAX_TICK = Number.MAX_SAFE_INTEGER;

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

function hash32(input: string): number {
  let hash = 0x811c9dc5;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  // Zero is reserved as the pre-rail sentinel. A real progress snapshot must
  // never look uninitialized, even for the (rare but valid) zero hash.
  return hash >>> 0 || 1;
}

function round(value: number, digits = 3): number {
  return Number(value.toFixed(digits));
}

export function isOpportunityId(value: unknown): value is OpportunityId {
  return (
    typeof value === "string" &&
    (OPPORTUNITY_IDS as readonly string[]).includes(value)
  );
}

export function createInitialOpportunityState(
  variant = 20260715,
): OpportunityState {
  return {
    variant: normalizeSeed(variant),
    pending: null,
    recentOpportunityIds: [],
    resolved: [],
    lastResolution: null,
    nextEligibleTick: 0,
    sequence: 0,
    progressMarker: 0,
  };
}

function validOutcome(value: unknown): value is OpportunityOutcome {
  if (typeof value !== "object" || value === null) return false;
  const outcome = value as OpportunityOutcome;
  const deltas = [
    outcome.cashDelta,
    outcome.reputationDelta,
    outcome.attentionDelta,
    outcome.expectationDebtDelta,
    outcome.competitionProgressDelta,
    outcome.competitionOverfitRiskDelta,
    outcome.productBuildProgressDelta,
    outcome.productServiceDebtDelta,
    outcome.productRevenueDelta,
    outcome.researchInstitutionalKnowledgeDelta,
    outcome.researchRetainedKnowledgeDelta,
    outcome.evaluationCoverageDelta,
    outcome.evaluationWarningDelta,
    outcome.freelanceHoursDelta,
    outcome.maintenanceHoursDelta,
    outcome.timeHoursDelta,
    outcome.hardwarePurchaseCost,
  ];
  return (
    deltas.every(
      (delta) =>
        delta === undefined ||
        (isFiniteNumber(delta) && Math.abs(delta) <= 100),
    ) &&
    (outcome.hardwarePurchaseId === undefined ||
      (typeof outcome.hardwarePurchaseId === "string" &&
        findHardware(outcome.hardwarePurchaseId) !== undefined))
  );
}

function validStake(value: unknown): value is OpportunityStake {
  if (typeof value !== "object" || value === null) return false;
  const stake = value as OpportunityStake;
  return (
    typeof stake.label === "string" &&
    stake.label.length > 0 &&
    stake.label.length <= 80 &&
    isFiniteNumber(stake.amount) &&
    Math.abs(stake.amount) <= 100 &&
    [
      "cash",
      "reputation",
      "progress",
      "risk",
      "attention",
      "coverage",
      "knowledge",
      "debt",
      "time",
      "warning",
      "lock",
      "hardware",
    ].includes(stake.unit)
  );
}

function validOption(value: unknown): value is OpportunityOption {
  if (typeof value !== "object" || value === null) return false;
  const option = value as OpportunityOption;
  return (
    (option.id === "primary" || option.id === "alternative") &&
    typeof option.label === "string" &&
    option.label.length > 0 &&
    option.label.length <= 80 &&
    typeof option.summary === "string" &&
    option.summary.length > 0 &&
    option.summary.length <= MAX_TEXT &&
    Array.isArray(option.stakes) &&
    option.stakes.length <= 8 &&
    option.stakes.every(validStake) &&
    validOutcome(option.outcome)
  );
}

function validOffer(value: unknown, tick: number): value is DynamicOpportunity {
  if (typeof value !== "object" || value === null) return false;
  const offer = value as DynamicOpportunity;
  return (
    typeof offer.id === "string" &&
    offer.id.length > 0 &&
    offer.id.length <= 128 &&
    isOpportunityId(offer.opportunityId) &&
    typeof offer.title === "string" &&
    offer.title.length > 0 &&
    offer.title.length <= 100 &&
    typeof offer.kicker === "string" &&
    offer.kicker.length > 0 &&
    offer.kicker.length <= 80 &&
    typeof offer.summary === "string" &&
    offer.summary.length > 0 &&
    offer.summary.length <= MAX_TEXT &&
    typeof offer.details === "string" &&
    offer.details.length > 0 &&
    offer.details.length <= MAX_TEXT &&
    Number.isSafeInteger(offer.createdAtTick) &&
    offer.createdAtTick >= 0 &&
    offer.createdAtTick <= tick &&
    (offer.deferredAtTick === null ||
      (Number.isSafeInteger(offer.deferredAtTick) &&
        offer.deferredAtTick >= offer.createdAtTick &&
        offer.deferredAtTick <= tick)) &&
    Array.isArray(offer.options) &&
    offer.options.length === 2 &&
    offer.options.every(validOption) &&
    offer.options[0]?.id !== offer.options[1]?.id
  );
}

function validResolution(
  value: unknown,
  tick: number,
): value is OpportunityResolution {
  if (typeof value !== "object" || value === null) return false;
  const resolution = value as OpportunityResolution;
  return (
    typeof resolution.offerId === "string" &&
    resolution.offerId.length > 0 &&
    resolution.offerId.length <= 128 &&
    isOpportunityId(resolution.opportunityId) &&
    typeof resolution.title === "string" &&
    resolution.title.length > 0 &&
    resolution.title.length <= 100 &&
    (resolution.choiceId === "primary" ||
      resolution.choiceId === "alternative") &&
    typeof resolution.choiceLabel === "string" &&
    resolution.choiceLabel.length > 0 &&
    resolution.choiceLabel.length <= 80 &&
    Number.isSafeInteger(resolution.resolvedAtTick) &&
    resolution.resolvedAtTick >= 0 &&
    resolution.resolvedAtTick <= tick &&
    typeof resolution.summary === "string" &&
    resolution.summary.length > 0 &&
    resolution.summary.length <= MAX_TEXT &&
    Array.isArray(resolution.stakes) &&
    resolution.stakes.length <= 8 &&
    resolution.stakes.every(validStake) &&
    validOutcome(resolution.outcome)
  );
}

export function isOpportunityStateShapeValid(
  value: unknown,
  tick = MAX_TICK,
): value is OpportunityState {
  if (typeof value !== "object" || value === null) return false;
  const opportunities = value as OpportunityState;
  if (
    !Number.isSafeInteger(opportunities.variant) ||
    opportunities.variant <= 0 ||
    opportunities.variant > 0xffff_ffff ||
    !Number.isSafeInteger(opportunities.nextEligibleTick) ||
    opportunities.nextEligibleTick < 0 ||
    opportunities.nextEligibleTick > MAX_TICK ||
    !Number.isSafeInteger(opportunities.sequence) ||
    opportunities.sequence < 0 ||
    opportunities.sequence > 1_000_000 ||
    !Number.isSafeInteger(opportunities.progressMarker) ||
    opportunities.progressMarker < 0 ||
    opportunities.progressMarker > 0xffff_ffff ||
    (opportunities.pending !== null &&
      !validOffer(opportunities.pending, tick)) ||
    !Array.isArray(opportunities.recentOpportunityIds) ||
    opportunities.recentOpportunityIds.length > MAX_RECENT ||
    !opportunities.recentOpportunityIds.every(isOpportunityId) ||
    new Set(opportunities.recentOpportunityIds).size !==
      opportunities.recentOpportunityIds.length ||
    !Array.isArray(opportunities.resolved) ||
    opportunities.resolved.length > MAX_RESOLVED ||
    !opportunities.resolved.every((item) => validResolution(item, tick)) ||
    (opportunities.lastResolution !== null &&
      !validResolution(opportunities.lastResolution, tick))
  )
    return false;
  return true;
}

function hasSpecialization(
  state: Pick<SimulationState, "career">,
  id: "freelance-specialist" | "competition-specialist" | "product-specialist",
): boolean {
  return state.career.specialization === id;
}

function eligible(state: SimulationState, id: OpportunityId): boolean {
  if (relationshipLockedOpportunityIds(state.relationships).includes(id))
    return false;
  switch (id) {
    case "urgent-client":
      return (
        state.jobs.completed >= 1 &&
        relationshipEligible(state.relationships, id)
      );
    case "rival-cup":
      return (
        (state.career.schedule.completedEvenings >= 1 ||
          state.career.competition.progress >= 0.05) &&
        relationshipEligible(state.relationships, id)
      );
    case "deskflow-popularity":
      return (
        state.career.product.released &&
        state.career.product.lifetimeRevenue > 0 &&
        state.resources.money > 0
      );
    case "used-gpu-deal":
      return (
        state.jobs.completed >= 2 &&
        !state.ownedHardwareIds.includes("used-gpu")
      );
    case "research-lead":
      return (
        state.jobs.completed >= 3 &&
        state.research.institutionalKnowledge < 3 &&
        relationshipEligible(state.relationships, id)
      );
    case "creator-review":
      return (
        state.hypeFear.unlocked &&
        state.hypeFear.attention < 95 &&
        relationshipEligible(state.relationships, id)
      );
    case "reliability-audit":
      return (
        state.jobs.completed >= 3 || state.career.evaluation.coverage >= 0.15
      );
    case "power-window":
      return (
        state.jobs.completed >= 4 ||
        state.career.schedule.completedEvenings >= 1
      );
    case "maintainer-request":
      return (
        (state.career.product.released ||
          state.research.institutionalKnowledge >= 0.5) &&
        relationshipEligible(state.relationships, id)
      );
    case "benchmark-anomaly":
      return (
        state.career.competition.submissions >= 1 ||
        state.career.competition.progress >= 0.15
      );
    default:
      return relationshipEligible(state.relationships, id);
  }
}

export function opportunityWeight(
  state: SimulationState,
  id: OpportunityId,
): number {
  const reputation = state.resources.reputation;
  let value = 1;
  if (id === "urgent-client") {
    value += reputation < 0.35 ? 1.4 : 0.2;
    if (hasSpecialization(state, "freelance-specialist")) value += 2.4;
  }
  if (id === "rival-cup") {
    if (hasSpecialization(state, "competition-specialist")) value += 2.6;
    if (reputation >= 0.3) value += 0.8;
  }
  if (id === "deskflow-popularity") {
    if (hasSpecialization(state, "product-specialist")) value += 2.8;
    if (state.career.product.released) value += 0.8;
  }
  if (id === "used-gpu-deal" && state.resources.money >= 14) value += 1.2;
  if (id === "research-lead" && reputation >= 0.25) value += 1.5;
  if (id === "creator-review" && state.hypeFear.attention < 45) value += 1.1;
  if (id === "reliability-audit" && state.career.evaluation.coverage < 0.35)
    value += 1;
  if (id === "maintainer-request" && state.career.product.released)
    value += 1.4;
  if (id === "benchmark-anomaly" && state.career.competition.overfitRisk > 0.25)
    value += 1.2;
  return value * relationshipWeight(state.relationships, id);
}

export function getEligibleOpportunityIds(
  state: SimulationState,
): readonly OpportunityId[] {
  if (
    state.opportunities.pending ||
    state.tick < state.opportunities.nextEligibleTick
  )
    return [];
  const eligibleIds = OPPORTUNITY_IDS.filter((id) => eligible(state, id));
  const fresh = eligibleIds.filter(
    (id) => !state.opportunities.recentOpportunityIds.includes(id),
  );
  if (fresh.length > 0) return fresh;
  const last = state.opportunities.recentOpportunityIds.at(-1);
  return eligibleIds.filter((id) => id !== last);
}

/**
 * Idle time is not progress.  A completed job/evening, released product,
 * research step, or evaluation change is the only thing that can unlock the
 * next offer after the first one.
 */
export function opportunityProgressMarker(state: SimulationState): number {
  return hash32(
    [
      state.jobs.completed,
      state.jobs.failed,
      state.career.schedule.completedEvenings,
      state.career.competition.submissions,
      Math.round(state.career.competition.progress * 1000),
      Math.round(state.career.product.buildProgress * 100),
      state.career.product.released ? 1 : 0,
      Math.round(state.career.product.lifetimeRevenue * 100),
      state.research.frontier.completedProjectIds.length,
      Math.round(state.research.institutionalKnowledge * 100),
      Math.round(state.career.evaluation.coverage * 100),
      state.hypeFear.unlocked ? 1 : 0,
      ...(state.relationships?.records.flatMap((record) => [
        record.id,
        record.affinity,
        record.stage,
        record.encounters,
        record.relationshipBranch ?? "none",
      ]) ?? []),
      state.relationships?.contract?.exclusive ? 1 : 0,
    ].join(":"),
  );
}

export function chooseOpportunityId(
  state: SimulationState,
): OpportunityId | null {
  const candidates = getEligibleOpportunityIds(state);
  if (candidates.length === 0) return null;
  const cursor =
    hash32(
      `${state.opportunities.variant}:${state.opportunities.sequence}:${state.tick}:${state.jobs.completed}:${state.career.specialization ?? "generalist"}`,
    ) / 0x1_0000_0000;
  const total = candidates.reduce(
    (sum, id) => sum + opportunityWeight(state, id),
    0,
  );
  let threshold = cursor * total;
  for (const id of candidates) {
    threshold -= opportunityWeight(state, id);
    if (threshold <= 0) return id;
  }
  return candidates.at(-1) ?? null;
}

function stake(
  label: string,
  amount: number,
  unit: OpportunityStake["unit"],
): OpportunityStake {
  return { label, amount: round(amount), unit };
}

function option(
  id: OpportunityChoiceId,
  label: string,
  summary: string,
  stakes: readonly OpportunityStake[],
  outcome: OpportunityOutcome,
): OpportunityOption {
  return { id, label, summary, stakes, outcome };
}

function opportunityOptions(
  id: OpportunityId,
): readonly [OpportunityOption, OpportunityOption] {
  switch (id) {
    case "urgent-client": {
      const cash = 3.2;
      return [
        option(
          "primary",
          "Take the rush brief",
          "Deliver a narrow client fix before tonight’s queue.",
          [
            stake("cash", cash, "cash"),
            stake("standing", 0.03, "reputation"),
            stake("freelance time", -0.5, "time"),
          ],
          {
            cashDelta: cash,
            reputationDelta: 0.03,
            timeHoursDelta: -0.5,
            freelanceHoursDelta: 0.5,
          },
        ),
        option(
          "alternative",
          "Protect the queue",
          "Keep the promise small and bank the reliable finish.",
          [
            stake("standing", 0.01, "reputation"),
            stake("reliability warnings", -1, "warning"),
          ],
          { reputationDelta: 0.01, evaluationWarningDelta: -1 },
        ),
      ];
    }
    case "client-contract":
      return [
        option(
          "primary",
          "Take the larger contract",
          "Mara expands the brief because the first delivery held up.",
          [stake("cash", 5.2, "cash"), stake("standing", 0.05, "reputation")],
          { cashDelta: 5.2, reputationDelta: 0.05, freelanceHoursDelta: 0.75 },
        ),
        option(
          "alternative",
          "Keep it scoped",
          "Take a smaller renewal and keep room for other clients.",
          [stake("cash", 1.6, "cash"), stake("standing", 0.02, "reputation")],
          { cashDelta: 1.6, reputationDelta: 0.02, freelanceHoursDelta: 0.25 },
        ),
      ];
    case "client-retainer":
      return [
        option(
          "primary",
          "Accept the retainer",
          "Reserve a small maintenance window each week for Mara’s team.",
          [
            stake("rep", 0.08, "reputation"),
            stake("time", 0.5, "time"),
            stake("rate", STANDARD_RETAINER_CASH_PER_HOUR, "cash"),
          ],
          { reputationDelta: 0.08, freelanceHoursDelta: 0.5 },
        ),
        option(
          "alternative",
          "Stay project-based",
          "Keep the relationship warm without reserving your calendar.",
          [stake("rep", 0.03, "reputation")],
          { reputationDelta: 0.03 },
        ),
      ];
    case "client-exclusive":
      return [
        option(
          "primary",
          "Exclusive",
          "Mara guarantees the retainer, but asks you to skip two public lanes.",
          [
            stake("rep", 0.12, "reputation"),
            stake("locks", 2, "lock"),
            stake("rate", EXCLUSIVE_RETAINER_CASH_PER_HOUR, "cash"),
          ],
          { reputationDelta: 0.12 },
        ),
        option(
          "alternative",
          "Independent",
          "Keep the retainer and leave the public opportunities open.",
          [
            stake("rep", 0.04, "reputation"),
            stake("rate", STANDARD_RETAINER_CASH_PER_HOUR, "cash"),
          ],
          { reputationDelta: 0.04 },
        ),
      ];
    case "rival-cup": {
      const progress = 0.16;
      return [
        option(
          "primary",
          "Enter the sprint",
          "Submit a sharp result while the rival’s leaderboard window is open.",
          [
            stake("Cup progress", progress, "progress"),
            stake("overfit risk", 0.08, "risk"),
            stake("standing", 0.05, "reputation"),
          ],
          {
            competitionProgressDelta: progress,
            competitionOverfitRiskDelta: 0.08,
            reputationDelta: 0.05,
          },
        ),
        option(
          "alternative",
          "Measure first",
          "Run a slower comparison and protect the evidence trail.",
          [
            stake("Cup progress", 0.05, "progress"),
            stake("overfit risk", -0.05, "risk"),
            stake("standing", 0.015, "reputation"),
          ],
          {
            competitionProgressDelta: 0.05,
            competitionOverfitRiskDelta: -0.05,
            reputationDelta: 0.015,
          },
        ),
      ];
    }
    case "rival-ally":
      return [
        option(
          "primary",
          "Share the test harness",
          "Oren trades a private benchmark fixture for a joint Cup route.",
          [
            stake("Cup progress", 0.08, "progress"),
            stake("overfit risk", -0.08, "risk"),
            stake("standing", 0.04, "reputation"),
          ],
          {
            competitionProgressDelta: 0.08,
            competitionOverfitRiskDelta: -0.08,
            reputationDelta: 0.04,
          },
        ),
        option(
          "alternative",
          "Keep the rivalry clean",
          "Decline the shared fixture and earn respect for the boundary.",
          [
            stake("Cup progress", 0.03, "progress"),
            stake("standing", 0.02, "reputation"),
          ],
          { competitionProgressDelta: 0.03, reputationDelta: 0.02 },
        ),
      ];
    case "deskflow-popularity": {
      const revenue = 2.8;
      return [
        option(
          "primary",
          "Open support floodgates",
          "Ride the mention wave; more users arrive with sharp expectations.",
          [
            stake("cash", 2.4, "cash"),
            stake("Deskflow revenue", revenue, "cash"),
            stake("support debt", 0.35, "debt"),
            stake("attention", 8, "attention"),
            stake("expectation debt", 0.08, "debt"),
            stake("standing", 0.04, "reputation"),
          ],
          {
            cashDelta: 2.4,
            productRevenueDelta: revenue,
            productServiceDebtDelta: 0.35,
            attentionDelta: 8,
            expectationDebtDelta: 0.08,
            reputationDelta: 0.04,
          },
        ),
        option(
          "alternative",
          "Keep the beta quiet",
          "Answer the existing users before inviting a wider crowd.",
          [
            stake("cash", 0.5, "cash"),
            stake("support debt", -0.08, "debt"),
            stake("attention", 1, "attention"),
            stake("expectation debt", -0.03, "debt"),
            stake("standing", 0.02, "reputation"),
          ],
          {
            cashDelta: 0.5,
            productServiceDebtDelta: -0.08,
            attentionDelta: 1,
            expectationDebtDelta: -0.03,
            reputationDelta: 0.02,
          },
        ),
      ];
    }
    case "used-gpu-deal":
      return [
        option(
          "primary",
          "Buy the used GPU",
          "Discounted 12 GB card; ownership only.",
          [stake("cash", -9.8, "cash"), stake("hardware", 1, "hardware")],
          {
            cashDelta: -9.8,
            hardwarePurchaseId: "used-gpu",
            hardwarePurchaseCost: 9.8,
          },
        ),
        option(
          "alternative",
          "Keep the reserve",
          "Keep cash for the next bottleneck.",
          [stake("standing", 0.02, "reputation")],
          { reputationDelta: 0.02 },
        ),
      ];
    case "research-lead":
      return [
        option(
          "primary",
          "Share the lead",
          "A researcher opens a reproducible question if you publish your trail.",
          [
            stake("institutional knowledge", 0.25, "knowledge"),
            stake("standing", 0.04, "reputation"),
          ],
          {
            researchInstitutionalKnowledgeDelta: 0.25,
            reputationDelta: 0.04,
          },
        ),
        option(
          "alternative",
          "Keep the notebook",
          "Retain the insight privately and let the next run carry the proof.",
          [
            stake("retained knowledge", 0.08, "knowledge"),
            stake("standing", 0.01, "reputation"),
          ],
          { researchRetainedKnowledgeDelta: 0.08, reputationDelta: 0.01 },
        ),
      ];
    case "research-collab":
      return [
        option(
          "primary",
          "Open the shared notebook",
          "Ivo joins the next question and leaves a reproducible tool behind.",
          [
            stake("institutional knowledge", 0.35, "knowledge"),
            stake("retained knowledge", 0.1, "knowledge"),
            stake("standing", 0.06, "reputation"),
          ],
          {
            researchInstitutionalKnowledgeDelta: 0.35,
            researchRetainedKnowledgeDelta: 0.1,
            reputationDelta: 0.06,
          },
        ),
        option(
          "alternative",
          "Keep the question private",
          "You keep authorship and a smaller insight for the next run.",
          [
            stake("retained knowledge", 0.18, "knowledge"),
            stake("standing", 0.02, "reputation"),
          ],
          { researchRetainedKnowledgeDelta: 0.18, reputationDelta: 0.02 },
        ),
      ];
    case "creator-review":
      return [
        option(
          "primary",
          "Invite the review",
          "Give a creator a clean build and accept the attention spike.",
          [
            stake("attention", 8, "attention"),
            stake("expectation debt", 0.12, "debt"),
            stake("standing", 0.05, "reputation"),
          ],
          {
            attentionDelta: 8,
            expectationDebtDelta: 0.12,
            reputationDelta: 0.05,
          },
        ),
        option(
          "alternative",
          "Send evidence only",
          "Share a bounded clip; the audience grows slowly and stays legible.",
          [
            stake("attention", 2, "attention"),
            stake("expectation debt", -0.03, "debt"),
            stake("standing", 0.02, "reputation"),
          ],
          {
            attentionDelta: 2,
            expectationDebtDelta: -0.03,
            reputationDelta: 0.02,
          },
        ),
      ];
    case "creator-studio":
      return [
        option(
          "primary",
          "Build the studio piece",
          "Sana turns the review into a measured series with shared credit.",
          [
            stake("attention", 6, "attention"),
            stake("standing", 0.07, "reputation"),
            stake("expectation debt", 0.04, "debt"),
          ],
          {
            attentionDelta: 6,
            expectationDebtDelta: 0.04,
            reputationDelta: 0.07,
          },
        ),
        option(
          "alternative",
          "Keep the channel small",
          "Share one careful episode and protect the evidence pace.",
          [
            stake("attention", 2, "attention"),
            stake("expectation debt", -0.02, "debt"),
            stake("standing", 0.03, "reputation"),
          ],
          {
            attentionDelta: 2,
            expectationDebtDelta: -0.02,
            reputationDelta: 0.03,
          },
        ),
      ];
    case "reliability-audit":
      return [
        option(
          "primary",
          "Fund the audit",
          "Pay for a bounded reliability pass before the next public promise.",
          [
            stake("cash", -1.2, "cash"),
            stake("reliability warnings", -1, "warning"),
            stake("standing", 0.05, "reputation"),
          ],
          {
            cashDelta: -1.2,
            evaluationWarningDelta: -1,
            reputationDelta: 0.05,
          },
        ),
        option(
          "alternative",
          "Ship with a warning",
          "Keep the cash, mark the risk, and let users decide if it is worth it.",
          [
            stake("cash", 0.8, "cash"),
            stake("risk", 1, "risk"),
            stake("standing", -0.02, "reputation"),
          ],
          { cashDelta: 0.8, evaluationWarningDelta: 1, reputationDelta: -0.02 },
        ),
      ];
    case "power-window":
      return [
        option(
          "primary",
          "Take the quiet grid slot",
          "Shift a maintenance window into the cheap overnight rate.",
          [
            stake("cash", 1.1, "cash"),
            stake("maintenance hours", 0.25, "time"),
            stake("standing", 0.01, "reputation"),
          ],
          {
            cashDelta: 1.1,
            maintenanceHoursDelta: 0.25,
            reputationDelta: 0.01,
          },
        ),
        option(
          "alternative",
          "Leave the rig idle",
          "Avoid the commitment and keep the schedule clear for paid work.",
          [],
          {},
        ),
      ];
    case "maintainer-request":
      return [
        option(
          "primary",
          "Take the pager",
          "Own the maintenance shift and turn a rough edge into durable knowledge.",
          [
            stake("maintenance hours", 0.75, "time"),
            stake("retained knowledge", 0.16, "knowledge"),
            stake("standing", 0.03, "reputation"),
          ],
          {
            maintenanceHoursDelta: 0.75,
            researchRetainedKnowledgeDelta: 0.16,
            reputationDelta: 0.03,
          },
        ),
        option(
          "alternative",
          "Sell the slot",
          "Take a small cash handoff and keep the evening for your own roadmap.",
          [stake("cash", 0.6, "cash"), stake("standing", -0.02, "reputation")],
          { cashDelta: 0.6, reputationDelta: -0.02 },
        ),
      ];
    case "maintainer-covenant":
      return [
        option(
          "primary",
          "Join the quiet channel",
          "Celia gives you a durable maintenance seat and shared runbooks.",
          [
            stake("maintenance hours", 0.5, "time"),
            stake("retained knowledge", 0.25, "knowledge"),
            stake("standing", 0.06, "reputation"),
          ],
          {
            maintenanceHoursDelta: 0.5,
            researchRetainedKnowledgeDelta: 0.25,
            reputationDelta: 0.06,
          },
        ),
        option(
          "alternative",
          "Keep the roadmap yours",
          "Share one runbook and leave the recurring slot open.",
          [stake("cash", 0.8, "cash"), stake("standing", 0.02, "reputation")],
          { cashDelta: 0.8, reputationDelta: 0.02 },
        ),
      ];
    case "benchmark-anomaly":
      return [
        option(
          "primary",
          "Investigate the anomaly",
          "Pause the claim, compare splits, and leave the evidence stronger.",
          [
            stake("Cup progress", 0.04, "progress"),
            stake("overfit risk", -0.12, "risk"),
            stake("standing", 0.02, "reputation"),
          ],
          {
            competitionProgressDelta: 0.04,
            competitionOverfitRiskDelta: -0.12,
            reputationDelta: 0.02,
          },
        ),
        option(
          "alternative",
          "Ride the headline",
          "Publish the surprising score now and accept that the result may not hold.",
          [
            stake("Cup progress", 0.15, "progress"),
            stake("overfit risk", 0.1, "risk"),
            stake("standing", 0.05, "reputation"),
          ],
          {
            competitionProgressDelta: 0.15,
            competitionOverfitRiskDelta: 0.1,
            reputationDelta: 0.05,
          },
        ),
      ];
  }
}

export function createOpportunityOffer(
  state: SimulationState,
  opportunityId: OpportunityId,
): DynamicOpportunity {
  const index = state.opportunities.sequence + 1;
  const options = opportunityOptions(opportunityId);
  const content = (
    {
      "urgent-client": {
        title: "A client needs the fix tonight",
        kicker: "INCOMING BRIEF",
        summary: "One narrow request. A clean win or a protected queue.",
        details:
          "The scope is fixed at one small delivery. Taking it consumes half an evening of freelance capacity; the alternative protects the queue and trims one reliability warning.",
      },
      "client-contract": {
        title: "Mara has a larger brief",
        kicker: "CLIENT THREAD",
        summary: "The first delivery held. The next one has a real budget.",
        details:
          "A larger contract pays more and opens a path toward a permanent retainer. Keep it scoped if reserving more freelance time would close a better route.",
      },
      "client-retainer": {
        title: "Mara offers a permanent retainer",
        kicker: "TRUSTED CLIENT",
        summary:
          "Reliable weekly income, in exchange for a small reserved window.",
        details: `Accepting the retainer starts $${STANDARD_RETAINER_CASH_PER_HOUR.toFixed(2)} per simulated hour of passive income and unlocks a later exclusive decision. The project-based route keeps every public lane open.`,
      },
      "client-exclusive": {
        title: "Mara asks for the exclusive lane",
        kicker: "CONTRACT FORK",
        summary: "Guaranteed retainer income, with two public lanes closed.",
        details: `Exclusive: $${EXCLUSIVE_RETAINER_CASH_PER_HOUR.toFixed(2)}/h; locks Deskflow popularity + creator review. Independence keeps both lanes at $${STANDARD_RETAINER_CASH_PER_HOUR.toFixed(2)}/h.`,
      },
      "rival-cup": {
        title: "A rival opens the Cup window",
        kicker: "LEADERBOARD PING",
        summary: "Your competitor posted a score and left one slot open.",
        details:
          "The sprint is faster but less insulated from overfit. Measuring first is slower, reduces the risk, and still moves the submission forward.",
      },
      "rival-ally": {
        title: "Oren offers a private fixture",
        kicker: "RIVAL CHANNEL",
        summary: "The rivalry can become a measured collaboration.",
        details:
          "Share the test harness to reduce overfit risk and move the Cup route. Keep the boundary if your evidence should remain fully independent.",
      },
      "deskflow-popularity": {
        title: "Deskflow is suddenly popular",
        kicker: "SUPPORT SPIKE",
        summary: "A mention brings new users—and their support threads.",
        details:
          "Opening the floodgates pays more now and increases reach, but adds service and expectation debt. A quiet beta pays less and reduces support pressure.",
      },
      "used-gpu-deal": {
        title: "A tested GPU is going cheap",
        kicker: "HARDWARE LEAD",
        summary:
          "A 12 GB card is available for $9.80, below the $14.00 shop price.",
        details:
          "Buying records ownership only. It never equips or installs the card for you; the normal Upgrades flow remains the explicit activation path.",
      },
      "research-lead": {
        title: "A researcher shares a lead",
        kicker: "OPEN NOTEBOOK",
        summary: "The next question is useful only if the trail stays visible.",
        details:
          "Sharing grants institutional knowledge and standing. Keeping the notebook retains a smaller private insight without changing the public record.",
      },
      "research-collab": {
        title: "Ivo opens a shared notebook",
        kicker: "RESEARCH THREAD",
        summary: "A private lead has become a reproducible question.",
        details:
          "The shared route grows institutional knowledge and leaves a tool behind. Keeping authorship grants less knowledge but preserves a private line of inquiry.",
      },
      "creator-review": {
        title: "A creator asks for a clean build",
        kicker: "CREATOR REQUEST",
        summary: "The review can widen reach—or keep expectations honest.",
        details:
          "The full review increases attention and expectation debt. Evidence-only sharing grows more slowly and keeps the promise bounded.",
      },
      "creator-studio": {
        title: "Sana proposes a studio series",
        kicker: "CREATOR THREAD",
        summary: "One review can become a recurring evidence-led series.",
        details:
          "The studio route brings reach and shared credit with more expectation debt. A small channel keeps the pace and promise bounded.",
      },
      "reliability-audit": {
        title: "A reliability audit slot opened",
        kicker: "QUALITY WINDOW",
        summary: "Spend now for evidence, or ship with an explicit warning.",
        details:
          "The audit costs $1.20 and clears one reliability warning. Shipping with the warning returns $0.80 but records a risk marker and costs a little standing.",
      },
      "power-window": {
        title: "The grid offers a quiet power window",
        kicker: "UTILITY NOTICE",
        summary:
          "A low-rate slot can turn idle time into maintenance capacity.",
        details:
          "Taking the window adds $1.10 and 0.25 maintenance hours. Leaving the rig idle is safe and keeps the schedule open.",
      },
      "maintainer-request": {
        title: "A maintainer asks for cover",
        kicker: "PAGER NOTE",
        summary: "Own the rough edge, or sell the slot back to the roadmap.",
        details:
          "Taking the pager creates 0.75 maintenance hours and 0.16 retained knowledge. Selling it pays $0.60 and gives up a little standing.",
      },
      "maintainer-covenant": {
        title: "Celia offers a quiet channel",
        kicker: "MAINTAINER THREAD",
        summary: "A rough edge can become a durable maintenance partnership.",
        details:
          "Join the channel to gain runbooks and a recurring maintenance seat. Keep the roadmap yours for a small cash handoff and a lighter obligation.",
      },
      "benchmark-anomaly": {
        title: "The benchmark has an odd spike",
        kicker: "EVIDENCE ALERT",
        summary: "Investigate the split, or publish the surprising number.",
        details:
          "Investigation reduces overfit risk with modest Cup progress. The headline route moves faster but makes the risk visible.",
      },
    } satisfies Record<
      OpportunityId,
      Pick<DynamicOpportunity, "title" | "kicker" | "summary" | "details">
    >
  )[opportunityId];
  return {
    id: `opp-${state.opportunities.variant.toString(16)}-${index}`,
    opportunityId,
    ...content,
    createdAtTick: state.tick,
    deferredAtTick: null,
    options,
  };
}

/** Build a detached receipt for UI/ledger consumers without mutating state. */
export function resolutionFromOffer(
  offer: DynamicOpportunity,
  option: OpportunityOption,
  tick: number,
): OpportunityResolution {
  return {
    offerId: offer.id,
    opportunityId: offer.opportunityId,
    title: offer.title,
    choiceId: option.id,
    choiceLabel: option.label,
    resolvedAtTick: tick,
    summary: option.summary,
    stakes: option.stakes,
    outcome: option.outcome,
  };
}

/** Exposed for focused tests; the engine remains the only mutator. */
export function opportunityOption(
  offer: DynamicOpportunity,
  choiceId: OpportunityChoiceId,
): OpportunityOption | null {
  return offer.options.find((item) => item.id === choiceId) ?? null;
}
