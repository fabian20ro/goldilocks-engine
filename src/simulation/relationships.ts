import type {
  OpportunityChoiceId,
  OpportunityId,
  RelationshipContract,
  RelationshipId,
  RelationshipRecord,
  RelationshipStage,
  RelationshipState,
  RelationshipUpdate,
} from "./types";

export const RELATIONSHIP_IDS: readonly RelationshipId[] = [
  "mara-client",
  "oren-rival",
  "ivo-researcher",
  "sana-creator",
  "celia-maintainer",
] as const;

export interface RelationshipSpec {
  id: RelationshipId;
  name: string;
  role: string;
  signature: string;
  accent: "client" | "rival" | "research" | "creator" | "maintainer";
}

export const RELATIONSHIPS: readonly RelationshipSpec[] = [
  {
    id: "mara-client",
    name: "Mara Venn",
    role: "founder / client",
    signature: "precise asks, generous deadlines",
    accent: "client",
  },
  {
    id: "oren-rival",
    name: "Oren Vale",
    role: "benchmark rival",
    signature: "fast scores, sharper questions",
    accent: "rival",
  },
  {
    id: "ivo-researcher",
    name: "Ivo Sato",
    role: "researcher",
    signature: "keeps every notebook open",
    accent: "research",
  },
  {
    id: "sana-creator",
    name: "Sana Reyes",
    role: "technical creator",
    signature: "shows the work behind the result",
    accent: "creator",
  },
  {
    id: "celia-maintainer",
    name: "Celia Noor",
    role: "maintainer",
    signature: "protects the quiet edges",
    accent: "maintainer",
  },
] as const;

const MAX_AFFINITY = 100;

/** Public lanes closed by Mara's exclusive retainer. Keep this list canonical. */
export const EXCLUSIVE_LOCKED_OPPORTUNITY_IDS = [
  "deskflow-popularity",
  "creator-review",
] as const satisfies readonly OpportunityId[];

/** Canonical contract rates. Keep these shared by validation, outcomes, and UI copy. */
export const STANDARD_RETAINER_CASH_PER_HOUR = 0.9;
export const EXCLUSIVE_RETAINER_CASH_PER_HOUR = 1.5;

/**
 * The engine advances its state clock in milliseconds, while passive income
 * receives the canonical real elapsed seconds for the quantum.  Keep the
 * conversion here explicit: a state tick is provenance/order, never a second.
 */
const RETAINER_SIMULATION_TIME_SCALE = 70;
const MAX_RETAINER_CREDITED_SECONDS = 1_000_000_000;
const RETAINER_LEDGER_EPSILON = 1e-8;
/** Tick rounding is nearest-millisecond; allow a small half-millisecond slack
 * for the engine's rounded clock and floating-point representation. */
const RETAINER_TICK_MISMATCH_SECONDS = 0.00051;

interface RetainerLedger {
  totalEarned: number;
  cashRemainder: number;
}

function retainerLedgerFor(
  standardSeconds: number,
  exclusiveSeconds: number,
): RetainerLedger | null {
  if (
    !Number.isFinite(standardSeconds) ||
    !Number.isFinite(exclusiveSeconds) ||
    standardSeconds < 0 ||
    exclusiveSeconds < 0 ||
    standardSeconds > MAX_RETAINER_CREDITED_SECONDS ||
    exclusiveSeconds > MAX_RETAINER_CREDITED_SECONDS
  )
    return null;
  const raw =
    ((standardSeconds * STANDARD_RETAINER_CASH_PER_HOUR +
      exclusiveSeconds * EXCLUSIVE_RETAINER_CASH_PER_HOUR) *
      RETAINER_SIMULATION_TIME_SCALE) /
    3600;
  if (!Number.isFinite(raw)) return null;
  const totalEarned = Math.floor((raw + 1e-6) * 1000) / 1000;
  return {
    totalEarned,
    cashRemainder: Number(Math.max(0, raw - totalEarned).toFixed(9)),
  };
}

function retainerLedgerMatches(contract: RelationshipContract): boolean {
  if (
    typeof contract.creditedStandardSeconds !== "number" ||
    typeof contract.creditedExclusiveSeconds !== "number"
  )
    return false;
  const expected = retainerLedgerFor(
    contract.creditedStandardSeconds,
    contract.creditedExclusiveSeconds,
  );
  return (
    expected !== null &&
    Math.abs(contract.totalEarned - expected.totalEarned) <=
      RETAINER_LEDGER_EPSILON &&
    Math.abs(contract.cashRemainder - expected.cashRemainder) <=
      RETAINER_LEDGER_EPSILON
  );
}

interface RetainerSegmentBounds {
  standardSeconds: number;
  exclusiveSeconds: number;
}

/**
 * Upper bounds derived only from the durable engine-clock cursors.  A saved
 * ledger may carry less than the window when a choice deliberately advanced a
 * cursor without a credit, but it can never claim time beyond that window.
 */
function retainerSegmentBounds(
  contract: RelationshipContract,
): RetainerSegmentBounds | null {
  if (
    !Number.isSafeInteger(contract.startedAtTick) ||
    !Number.isSafeInteger(contract.lastCreditedTick)
  )
    return null;
  if (!contract.exclusive) {
    return {
      standardSeconds: Math.max(
        0,
        (contract.lastCreditedTick! - contract.startedAtTick) / 1000,
      ),
      exclusiveSeconds: 0,
    };
  }
  if (!Number.isSafeInteger(contract.exclusiveStartedAtTick)) return null;
  return {
    standardSeconds: Math.max(
      0,
      (contract.exclusiveStartedAtTick! - contract.startedAtTick) / 1000,
    ),
    exclusiveSeconds: Math.max(
      0,
      (contract.lastCreditedTick! - contract.exclusiveStartedAtTick!) / 1000,
    ),
  };
}

type CanonicalRelationshipTuple = Pick<
  RelationshipRecord,
  "affinity" | "encounters" | "stage" | "lastOpportunityId" | "lastChoiceId"
> & {
  relationshipBranch: OpportunityChoiceId | null;
};

const tuple = (
  affinity: number,
  encounters: number,
  stage: RelationshipStage,
  lastOpportunityId: OpportunityId | null,
  lastChoiceId: OpportunityChoiceId | null,
  relationshipBranch: OpportunityChoiceId | null,
): CanonicalRelationshipTuple => ({
  affinity,
  encounters,
  stage,
  lastOpportunityId,
  lastChoiceId,
  relationshipBranch,
});

/**
 * Every durable relationship record must be reachable through the authored
 * choices below.  This is deliberately finite: affinity and stage are not
 * trusted as independent progress flags, and bounded opportunity history is
 * never used as provenance.
 */
const CANONICAL_RELATIONSHIP_TUPLES: Record<
  RelationshipId,
  readonly CanonicalRelationshipTuple[]
> = {
  "mara-client": [
    tuple(0, 0, 0, null, null, null),
    tuple(7, 1, 0, "urgent-client", "alternative", "alternative"),
    tuple(16, 1, 1, "urgent-client", "primary", "primary"),
    tuple(24, 2, 2, "client-contract", "alternative", "primary"),
    tuple(34, 2, 2, "client-contract", "primary", "primary"),
    tuple(32, 3, 3, "client-retainer", "alternative", "primary"),
    tuple(42, 3, 3, "client-retainer", "alternative", "primary"),
    tuple(48, 3, 3, "client-retainer", "primary", "primary"),
    tuple(58, 3, 3, "client-retainer", "primary", "primary"),
    tuple(52, 4, 4, "client-exclusive", "alternative", "primary"),
    tuple(62, 4, 4, "client-exclusive", "alternative", "primary"),
    tuple(60, 4, 4, "client-exclusive", "primary", "primary"),
    tuple(70, 4, 4, "client-exclusive", "primary", "primary"),
  ],
  "oren-rival": [
    tuple(0, 0, 0, null, null, null),
    tuple(8, 1, 1, "rival-cup", "primary", "primary"),
    tuple(13, 1, 1, "rival-cup", "alternative", "alternative"),
    tuple(28, 2, 2, "rival-ally", "primary", "primary"),
    tuple(14, 2, 2, "rival-ally", "alternative", "primary"),
    tuple(33, 2, 2, "rival-ally", "primary", "alternative"),
    tuple(19, 2, 2, "rival-ally", "alternative", "alternative"),
  ],
  "ivo-researcher": [
    tuple(0, 0, 0, null, null, null),
    tuple(12, 1, 1, "research-lead", "primary", "primary"),
    tuple(8, 1, 1, "research-lead", "alternative", "alternative"),
    tuple(34, 2, 2, "research-collab", "primary", "primary"),
    tuple(19, 2, 2, "research-collab", "alternative", "primary"),
    tuple(30, 2, 2, "research-collab", "primary", "alternative"),
    tuple(15, 2, 2, "research-collab", "alternative", "alternative"),
  ],
  "sana-creator": [
    tuple(0, 0, 0, null, null, null),
    tuple(13, 1, 1, "creator-review", "primary", "primary"),
    tuple(7, 1, 1, "creator-review", "alternative", "alternative"),
    tuple(35, 2, 2, "creator-studio", "primary", "primary"),
    tuple(21, 2, 2, "creator-studio", "alternative", "primary"),
    tuple(29, 2, 2, "creator-studio", "primary", "alternative"),
    tuple(15, 2, 2, "creator-studio", "alternative", "alternative"),
  ],
  "celia-maintainer": [
    tuple(0, 0, 0, null, null, null),
    tuple(13, 1, 1, "maintainer-request", "primary", "primary"),
    tuple(7, 1, 1, "maintainer-request", "alternative", "alternative"),
    tuple(35, 2, 2, "maintainer-covenant", "primary", "primary"),
    tuple(21, 2, 2, "maintainer-covenant", "alternative", "primary"),
    tuple(29, 2, 2, "maintainer-covenant", "primary", "alternative"),
    tuple(15, 2, 2, "maintainer-covenant", "alternative", "alternative"),
  ],
};

function canonicalTupleForRecord(
  record: RelationshipRecord,
): CanonicalRelationshipTuple | null {
  const branch = record.relationshipBranch ?? null;
  return (
    CANONICAL_RELATIONSHIP_TUPLES[record.id]?.find(
      (candidate) =>
        candidate.affinity === record.affinity &&
        candidate.encounters === record.encounters &&
        candidate.stage === record.stage &&
        candidate.lastOpportunityId === record.lastOpportunityId &&
        candidate.lastChoiceId === record.lastChoiceId &&
        candidate.relationshipBranch === branch,
    ) ?? null
  );
}

function relationshipRecordIsInitial(record: RelationshipRecord): boolean {
  const canonical = canonicalTupleForRecord(record);
  return (
    canonical !== null &&
    canonical.encounters === 0 &&
    canonical.lastOpportunityId === null
  );
}

function maraContractMode(
  record: RelationshipRecord,
): "none" | "standard" | "exclusive" {
  if (canonicalTupleForRecord(record) === null) return "none";
  if (
    record.lastOpportunityId === "client-retainer" &&
    record.lastChoiceId === "primary"
  )
    return "standard";
  if (record.lastOpportunityId === "client-exclusive")
    return record.lastChoiceId === "primary" ? "exclusive" : "standard";
  return "none";
}

function contractLocksAreCanonical(contract: RelationshipContract): boolean {
  const ids = contract.lockedOpportunityIds;
  if (!Array.isArray(ids) || new Set(ids).size !== ids.length) return false;
  if (!contract.exclusive) return ids.length === 0;
  return (
    ids.length === EXCLUSIVE_LOCKED_OPPORTUNITY_IDS.length &&
    EXCLUSIVE_LOCKED_OPPORTUNITY_IDS.every((id) => ids.includes(id))
  );
}

function maraContractProgressIsCanonical(
  records: readonly RelationshipRecord[],
  contract: RelationshipContract,
): boolean {
  const mara = records.find((record) => record.id === "mara-client");
  if (!mara) return false;
  return (
    maraContractMode(mara) === (contract.exclusive ? "exclusive" : "standard")
  );
}

/**
 * Returns the lanes that must remain closed even while inspecting an
 * untrusted in-memory state. An exclusive contract fails closed to its full
 * canonical lock set instead of trusting an attacker-controlled empty array.
 */
export function relationshipLockedOpportunityIds(
  state: RelationshipState | undefined,
): readonly OpportunityId[] {
  const contract = state?.contract;
  if (!contract || !Array.isArray(contract.lockedOpportunityIds)) return [];
  if (contract.exclusive) return EXCLUSIVE_LOCKED_OPPORTUNITY_IDS;
  return contract.lockedOpportunityIds.filter(
    (id): id is OpportunityId =>
      id === "deskflow-popularity" || id === "creator-review",
  );
}

const makeRelationshipRecord = (id: RelationshipId): RelationshipRecord => ({
  id,
  affinity: 0,
  encounters: 0,
  stage: 0,
  lastOpportunityId: null,
  lastChoiceId: null,
  lastUpdatedTick: 0,
  relationshipBranch: null,
  retainerAcceptedAtTick: null,
});

export function createInitialRelationshipState(): RelationshipState {
  return {
    records: RELATIONSHIP_IDS.map(makeRelationshipRecord),
    contract: null,
    lastUpdate: null,
  };
}

export function relationshipSpec(id: RelationshipId): RelationshipSpec {
  return RELATIONSHIPS.find((item) => item.id === id) ?? RELATIONSHIPS[0]!;
}

export function relationshipForOpportunity(
  opportunityId: OpportunityId,
): RelationshipId | null {
  if (
    opportunityId === "urgent-client" ||
    opportunityId === "client-contract" ||
    opportunityId === "client-retainer" ||
    opportunityId === "client-exclusive"
  )
    return "mara-client";
  if (opportunityId === "rival-cup" || opportunityId === "rival-ally")
    return "oren-rival";
  if (opportunityId === "research-lead" || opportunityId === "research-collab")
    return "ivo-researcher";
  if (opportunityId === "creator-review" || opportunityId === "creator-studio")
    return "sana-creator";
  if (
    opportunityId === "maintainer-request" ||
    opportunityId === "maintainer-covenant"
  )
    return "celia-maintainer";
  return null;
}

export function isRelationshipFollowupOpportunity(
  opportunityId: OpportunityId,
): boolean {
  return (
    opportunityId === "client-contract" ||
    opportunityId === "client-retainer" ||
    opportunityId === "client-exclusive" ||
    opportunityId === "rival-ally" ||
    opportunityId === "research-collab" ||
    opportunityId === "creator-studio" ||
    opportunityId === "maintainer-covenant"
  );
}

export function isRelationshipStateShapeValid(
  value: unknown,
  tick = Number.MAX_SAFE_INTEGER,
): value is RelationshipState {
  if (typeof value !== "object" || value === null) return false;
  const state = value as RelationshipState;
  if (
    !Array.isArray(state.records) ||
    state.records.length !== RELATIONSHIP_IDS.length ||
    (state.lastUpdate !== null && typeof state.lastUpdate !== "object")
  )
    return false;
  if (
    !RELATIONSHIP_IDS.every((id) =>
      state.records.some((record) => record && record.id === id),
    )
  )
    return false;
  if (
    !state.records.every(
      (record) =>
        record &&
        RELATIONSHIP_IDS.includes(record.id) &&
        Number.isFinite(record.affinity) &&
        record.affinity >= 0 &&
        record.affinity <= MAX_AFFINITY &&
        Number.isSafeInteger(record.encounters) &&
        record.encounters >= 0 &&
        record.encounters <= 1000 &&
        Number.isInteger(record.stage) &&
        record.stage >= 0 &&
        record.stage <= 4 &&
        (record.lastOpportunityId === null ||
          (typeof record.lastOpportunityId === "string" &&
            relationshipForOpportunity(record.lastOpportunityId) ===
              record.id)) &&
        (record.lastChoiceId === null ||
          record.lastChoiceId === "primary" ||
          record.lastChoiceId === "alternative") &&
        (record.relationshipBranch === undefined ||
          record.relationshipBranch === null ||
          record.relationshipBranch === "primary" ||
          record.relationshipBranch === "alternative") &&
        (record.retainerAcceptedAtTick === undefined ||
          record.retainerAcceptedAtTick === null ||
          Number.isSafeInteger(record.retainerAcceptedAtTick)) &&
        Number.isSafeInteger(record.lastUpdatedTick) &&
        record.lastUpdatedTick >= 0 &&
        record.lastUpdatedTick <= tick,
    )
  )
    return false;

  if (
    !state.records.every((record) => canonicalTupleForRecord(record) !== null)
  )
    return false;

  const contract = state.contract;
  const mara = state.records.find((record) => record.id === "mara-client");
  if (!mara) return false;
  const maraRetainerAcceptedAtTick = mara.retainerAcceptedAtTick ?? null;
  if (
    state.records.some(
      (record) =>
        record.id !== "mara-client" && record.retainerAcceptedAtTick != null,
    )
  )
    return false;
  const maraHasRetainer =
    (mara.lastOpportunityId === "client-retainer" &&
      mara.lastChoiceId === "primary") ||
    mara.lastOpportunityId === "client-exclusive";
  if (!maraHasRetainer && maraRetainerAcceptedAtTick !== null) return false;
  if (
    maraHasRetainer &&
    (maraRetainerAcceptedAtTick === null ||
      !Number.isSafeInteger(maraRetainerAcceptedAtTick) ||
      maraRetainerAcceptedAtTick < 0 ||
      (mara.lastOpportunityId === "client-retainer" &&
        maraRetainerAcceptedAtTick !== mara.lastUpdatedTick) ||
      (mara.lastOpportunityId === "client-exclusive" &&
        maraRetainerAcceptedAtTick > mara.lastUpdatedTick))
  )
    return false;
  const contractMode = maraContractMode(mara);
  if (contract === null) {
    if (contractMode !== "none") return false;
  } else {
    if (typeof contract !== "object") return false;
    if (
      contractMode === "none" ||
      (contract.exclusive && contractMode !== "exclusive") ||
      (!contract.exclusive && contractMode !== "standard")
    )
      return false;
    const exclusiveStartedAtTick = contract.exclusiveStartedAtTick ?? null;
    const segmentBounds = retainerSegmentBounds(contract);
    if (
      contract.id !== "mara-retainer" ||
      typeof contract.title !== "string" ||
      contract.title !== "Mara · permanent retainer" ||
      !Number.isFinite(contract.cashPerHour) ||
      contract.cashPerHour !==
        (contract.exclusive
          ? EXCLUSIVE_RETAINER_CASH_PER_HOUR
          : STANDARD_RETAINER_CASH_PER_HOUR) ||
      !Number.isFinite(contract.totalEarned) ||
      contract.totalEarned < 0 ||
      !Number.isFinite(contract.cashRemainder) ||
      contract.cashRemainder < 0 ||
      contract.cashRemainder >= 0.001 ||
      !Number.isSafeInteger(contract.startedAtTick) ||
      contract.startedAtTick < 0 ||
      contract.startedAtTick > tick ||
      contract.startedAtTick !== maraRetainerAcceptedAtTick ||
      !Number.isSafeInteger(contract.lastCreditedTick) ||
      contract.lastCreditedTick! < contract.startedAtTick ||
      contract.lastCreditedTick! > tick ||
      !Number.isFinite(contract.creditedStandardSeconds) ||
      contract.creditedStandardSeconds! < 0 ||
      contract.creditedStandardSeconds! > MAX_RETAINER_CREDITED_SECONDS ||
      !Number.isFinite(contract.creditedExclusiveSeconds) ||
      contract.creditedExclusiveSeconds! < 0 ||
      contract.creditedExclusiveSeconds! > MAX_RETAINER_CREDITED_SECONDS ||
      (contract.exclusive
        ? contract.creditedStandardSeconds! < 0
        : contract.creditedExclusiveSeconds! !== 0) ||
      !retainerLedgerMatches(contract) ||
      segmentBounds === null ||
      contract.creditedStandardSeconds! >
        segmentBounds.standardSeconds + RETAINER_LEDGER_EPSILON ||
      contract.creditedExclusiveSeconds! >
        segmentBounds.exclusiveSeconds + RETAINER_LEDGER_EPSILON ||
      (contract.exclusive
        ? !Number.isSafeInteger(contract.exclusiveStartedAtTick) ||
          exclusiveStartedAtTick! < contract.startedAtTick ||
          exclusiveStartedAtTick! !== mara.lastUpdatedTick ||
          contract.lastCreditedTick! < exclusiveStartedAtTick!
        : exclusiveStartedAtTick !== null) ||
      typeof contract.exclusive !== "boolean" ||
      !contractLocksAreCanonical(contract) ||
      !maraContractProgressIsCanonical(state.records, contract)
    )
      return false;
  }

  if (state.lastUpdate === null) {
    return state.records.every((record) => relationshipRecordIsInitial(record));
  }
  if (!validUpdate(state.lastUpdate, tick)) return false;
  const updatedRecord = state.records.find(
    (record) => record.id === state.lastUpdate?.relationshipId,
  );
  if (
    !updatedRecord ||
    relationshipRecordIsInitial(updatedRecord) ||
    updatedRecord.lastUpdatedTick !== state.lastUpdate.updatedAtTick ||
    state.lastUpdate.characterName !== relationshipSpec(updatedRecord.id).name
  )
    return false;
  const lastOpportunityId = updatedRecord.lastOpportunityId;
  const lastChoiceId = updatedRecord.lastChoiceId;
  if (lastOpportunityId === null || lastChoiceId === null) return false;
  const effect = effectFor(lastOpportunityId, lastChoiceId);
  if (!effect) return false;
  if (
    state.lastUpdate.title !== effect.title ||
    state.lastUpdate.summary !== effect.summary
  )
    return false;
  const latestRelationshipTick = Math.max(
    ...state.records.map((record) => record.lastUpdatedTick),
  );
  return state.lastUpdate.updatedAtTick >= latestRelationshipTick;
}

function validUpdate(value: RelationshipUpdate, tick: number): boolean {
  return (
    RELATIONSHIP_IDS.includes(value.relationshipId) &&
    typeof value.characterName === "string" &&
    value.characterName.length > 0 &&
    typeof value.title === "string" &&
    value.title.length > 0 &&
    typeof value.summary === "string" &&
    value.summary.length > 0 &&
    Number.isSafeInteger(value.updatedAtTick) &&
    value.updatedAtTick >= 0 &&
    value.updatedAtTick <= tick
  );
}

export function relationshipRecord(
  state: RelationshipState,
  id: RelationshipId,
): RelationshipRecord {
  return (
    state.records.find((record) => record.id === id) ??
    makeRelationshipRecord(id)
  );
}

export function relationshipEligible(
  state: RelationshipState | undefined,
  opportunityId: OpportunityId,
): boolean {
  const safeState = state ?? createInitialRelationshipState();
  const id = relationshipForOpportunity(opportunityId);
  if (!id) return true;
  if (!isRelationshipStateShapeValid(safeState)) return false;
  const record = relationshipRecord(safeState, id);
  switch (opportunityId) {
    case "urgent-client":
      // The first Mara brief is a one-shot introduction. Recent history is
      // intentionally insufficient because it is bounded and may evict IDs.
      return relationshipRecordIsInitial(record);
    case "client-contract":
      return (
        id === "mara-client" &&
        record.stage === 1 &&
        record.lastOpportunityId === "urgent-client"
      );
    case "client-retainer":
      return (
        id === "mara-client" &&
        record.stage === 2 &&
        record.lastOpportunityId === "client-contract"
      );
    case "client-exclusive":
      return Boolean(
        safeState.contract &&
          safeState.contract.id === "mara-retainer" &&
          !safeState.contract.exclusive &&
          record.stage === 3 &&
          record.lastOpportunityId === "client-retainer" &&
          record.lastChoiceId === "primary",
      );
    case "rival-cup":
    case "research-lead":
    case "creator-review":
    case "maintainer-request":
      // These introductions are also one-shot. The recent-opportunity list is
      // a presentation throttle, not durable provenance.
      return relationshipRecordIsInitial(record);
    case "rival-ally":
      return record.stage === 1 && record.lastOpportunityId === "rival-cup";
    case "research-collab":
      return record.stage === 1 && record.lastOpportunityId === "research-lead";
    case "creator-studio":
      return (
        record.stage === 1 && record.lastOpportunityId === "creator-review"
      );
    case "maintainer-covenant":
      return (
        record.stage === 1 && record.lastOpportunityId === "maintainer-request"
      );
    default:
      return false;
  }
}

export function relationshipWeight(
  state: RelationshipState | undefined,
  opportunityId: OpportunityId,
): number {
  const safeState = state ?? createInitialRelationshipState();
  const id = relationshipForOpportunity(opportunityId);
  if (!id || !relationshipEligible(safeState, opportunityId)) return 0;
  const record = relationshipRecord(safeState, id);
  const branchBoost =
    record.relationshipBranch === "primary"
      ? 0.3
      : record.relationshipBranch === "alternative"
        ? -0.15
        : 0;
  return opportunityId.includes("exclusive") ||
    opportunityId.includes("retainer")
    ? 2.4
    : record.stage > 0
      ? 1.4 + branchBoost
      : 1;
}

interface ChoiceEffect {
  id: RelationshipId;
  affinity: number;
  stage: RelationshipStage;
  title: string;
  summary: string;
}

function effectFor(
  opportunityId: OpportunityId,
  choiceId: OpportunityChoiceId,
): ChoiceEffect | null {
  const id = relationshipForOpportunity(opportunityId);
  if (!id) return null;
  const primary = choiceId === "primary";
  const byId: Record<RelationshipId, ChoiceEffect> = {
    "mara-client": {
      id,
      affinity:
        opportunityId === "urgent-client"
          ? primary
            ? 16
            : 7
          : opportunityId === "client-contract"
            ? primary
              ? 18
              : 8
            : opportunityId === "client-retainer"
              ? primary
                ? 24
                : 8
              : primary
                ? 12
                : 4,
      stage:
        opportunityId === "urgent-client"
          ? primary
            ? 1
            : 0
          : opportunityId === "client-contract"
            ? 2
            : opportunityId === "client-retainer"
              ? 3
              : primary
                ? 4
                : 4,
      title: primary ? "Mara trusts your call" : "Mara keeps the door open",
      summary: primary
        ? "The next brief will carry this decision forward."
        : "You kept the relationship viable without taking the lock-in.",
    },
    "oren-rival": {
      id,
      affinity:
        opportunityId === "rival-cup" ? (primary ? 8 : 13) : primary ? 20 : 6,
      stage: opportunityId === "rival-cup" ? 1 : 2,
      title: primary ? "Oren respects the risk" : "Oren respects the evidence",
      summary: primary
        ? "The rivalry has become a working channel."
        : "The comparison earns a quieter kind of respect.",
    },
    "ivo-researcher": {
      id,
      affinity:
        opportunityId === "research-lead"
          ? primary
            ? 12
            : 8
          : primary
            ? 22
            : 7,
      stage: opportunityId === "research-lead" ? 1 : 2,
      title: primary
        ? "Ivo shares the next notebook"
        : "Ivo leaves a private lead",
      summary: primary
        ? "A reproducible collaboration is now available."
        : "The private insight remains useful, with the public trail waiting.",
    },
    "sana-creator": {
      id,
      affinity:
        opportunityId === "creator-review"
          ? primary
            ? 13
            : 7
          : primary
            ? 22
            : 8,
      stage: opportunityId === "creator-review" ? 1 : 2,
      title: primary
        ? "Sana asks for the next build"
        : "Sana keeps the review bounded",
      summary: primary
        ? "The next review can become a shared studio piece."
        : "The audience stays small enough to keep expectations honest.",
    },
    "celia-maintainer": {
      id,
      affinity:
        opportunityId === "maintainer-request"
          ? primary
            ? 13
            : 7
          : primary
            ? 22
            : 8,
      stage: opportunityId === "maintainer-request" ? 1 : 2,
      title: primary
        ? "Celia puts you on the quiet channel"
        : "Celia keeps your slot warm",
      summary: primary
        ? "A durable maintenance partnership is now possible."
        : "You kept the roadmap clear and the relationship intact.",
    },
  };
  return byId[id];
}

export function applyRelationshipChoice(
  state: RelationshipState | undefined,
  opportunityId: OpportunityId,
  choiceId: OpportunityChoiceId,
  tick: number,
): RelationshipState {
  const stateTicks =
    state && Array.isArray(state.records)
      ? state.records.flatMap((record) => {
          if (typeof record !== "object" || record === null) return [];
          const value = (record as { lastUpdatedTick?: unknown })
            .lastUpdatedTick;
          return Number.isSafeInteger(value) ? [value as number] : [];
        })
      : [];
  const validationTick = Math.max(
    0,
    tick,
    ...stateTicks,
    ...(state?.lastUpdate ? [state.lastUpdate.updatedAtTick] : []),
    ...(state?.contract
      ? [
          state.contract.startedAtTick,
          state.contract.lastCreditedTick ?? state.contract.startedAtTick,
          ...(typeof state.contract.exclusiveStartedAtTick === "number"
            ? [state.contract.exclusiveStartedAtTick]
            : []),
        ]
      : []),
  );
  if (state && !isRelationshipStateShapeValid(state, validationTick))
    return state;
  const current = state ?? createInitialRelationshipState();
  // The opportunity engine also validates this boundary, but keeping the
  // domain helper idempotent prevents direct callers, stale offers, or replay
  // tools from minting another encounter or payout.
  if (
    (choiceId !== "primary" && choiceId !== "alternative") ||
    !relationshipEligible(current, opportunityId)
  )
    return current;
  const effectiveTick = Math.max(
    tick,
    ...current.records.map((record) => record.lastUpdatedTick),
    ...(current.contract
      ? [current.contract.lastCreditedTick ?? current.contract.startedAtTick]
      : []),
  );
  const effect = effectFor(opportunityId, choiceId);
  if (!effect) return current;
  const existing = relationshipRecord(current, effect.id);
  const spec = relationshipSpec(effect.id);
  const record: RelationshipRecord = {
    ...existing,
    affinity: Math.min(MAX_AFFINITY, existing.affinity + effect.affinity),
    encounters: existing.encounters + 1,
    stage: Math.max(existing.stage, effect.stage) as RelationshipStage,
    lastOpportunityId: opportunityId,
    lastChoiceId: choiceId,
    lastUpdatedTick: effectiveTick,
    relationshipBranch:
      existing.relationshipBranch ??
      (existing.stage === 0 &&
      (opportunityId === "urgent-client" ||
        opportunityId === "rival-cup" ||
        opportunityId === "research-lead" ||
        opportunityId === "creator-review" ||
        opportunityId === "maintainer-request")
        ? choiceId
        : null),
    retainerAcceptedAtTick:
      effect.id === "mara-client" &&
      opportunityId === "client-retainer" &&
      choiceId === "primary"
        ? effectiveTick
        : (existing.retainerAcceptedAtTick ?? null),
  };
  const contract =
    opportunityId === "client-retainer" &&
    choiceId === "primary" &&
    !current.contract
      ? ({
          id: "mara-retainer",
          title: "Mara · permanent retainer",
          cashPerHour: STANDARD_RETAINER_CASH_PER_HOUR,
          totalEarned: 0,
          cashRemainder: 0,
          startedAtTick: effectiveTick,
          lastCreditedTick: effectiveTick,
          creditedStandardSeconds: 0,
          creditedExclusiveSeconds: 0,
          exclusiveStartedAtTick: null,
          exclusive: false,
          lockedOpportunityIds: [],
        } satisfies RelationshipContract)
      : opportunityId === "client-exclusive" &&
          choiceId === "primary" &&
          current.contract
        ? {
            ...current.contract,
            cashPerHour: EXCLUSIVE_RETAINER_CASH_PER_HOUR,
            lastCreditedTick: Math.max(
              current.contract.lastCreditedTick ??
                current.contract.startedAtTick,
              effectiveTick,
            ),
            exclusiveStartedAtTick: effectiveTick,
            exclusive: true,
            lockedOpportunityIds: [
              "deskflow-popularity",
              "creator-review",
            ] as const,
          }
        : current.contract;
  const update: RelationshipUpdate = {
    relationshipId: effect.id,
    characterName: spec.name,
    title: effect.title,
    summary: effect.summary,
    updatedAtTick: effectiveTick,
  };
  return {
    records: current.records.map((item) =>
      item.id === record.id ? record : item,
    ),
    contract,
    lastUpdate: update,
  };
}

export function applyRetainerIncome(
  state: RelationshipState | undefined,
  elapsedSeconds: number,
  tick: number,
): RelationshipState {
  const current =
    state &&
    Number.isSafeInteger(tick) &&
    isRelationshipStateShapeValid(state, tick)
      ? state
      : createInitialRelationshipState();
  if (
    !current.contract ||
    !maraContractProgressIsCanonical(current.records, current.contract)
  )
    return current.contract === null ? current : { ...current, contract: null };
  if (
    !Number.isFinite(elapsedSeconds) ||
    elapsedSeconds <= 0 ||
    !Number.isSafeInteger(tick)
  )
    return current;
  const previousCreditedTick =
    current.contract.lastCreditedTick ?? current.contract.startedAtTick;
  const elapsedMilliseconds = tick - previousCreditedTick;
  if (elapsedMilliseconds <= 0) return current;
  const canonicalElapsedSeconds = elapsedMilliseconds / 1000;
  if (
    Math.abs(elapsedSeconds - canonicalElapsedSeconds) >
    RETAINER_TICK_MISMATCH_SECONDS
  )
    return current;
  const standardMilliseconds = current.contract.exclusive
    ? Math.max(
        0,
        Math.min(tick, current.contract.exclusiveStartedAtTick!) -
          Math.min(
            previousCreditedTick,
            current.contract.exclusiveStartedAtTick!,
          ),
      )
    : elapsedMilliseconds;
  const exclusiveMilliseconds = current.contract.exclusive
    ? Math.max(
        0,
        tick -
          Math.max(
            previousCreditedTick,
            current.contract.exclusiveStartedAtTick!,
          ),
      )
    : 0;
  const creditedStandardSeconds = current.contract.creditedStandardSeconds ?? 0;
  const creditedExclusiveSeconds =
    current.contract.creditedExclusiveSeconds ?? 0;
  const standardSeconds = creditedStandardSeconds + standardMilliseconds / 1000;
  const exclusiveSeconds =
    creditedExclusiveSeconds + exclusiveMilliseconds / 1000;
  const ledger = retainerLedgerFor(standardSeconds, exclusiveSeconds);
  if (!ledger) return current;
  const nextContract = {
    ...current.contract,
    totalEarned: ledger.totalEarned,
    cashRemainder: ledger.cashRemainder,
    lastCreditedTick: tick,
    creditedStandardSeconds: standardSeconds,
    creditedExclusiveSeconds: exclusiveSeconds,
  };
  const segmentBounds = retainerSegmentBounds(nextContract);
  if (
    !segmentBounds ||
    standardSeconds > segmentBounds.standardSeconds + RETAINER_LEDGER_EPSILON ||
    exclusiveSeconds > segmentBounds.exclusiveSeconds + RETAINER_LEDGER_EPSILON
  )
    return current;
  return {
    ...current,
    contract: nextContract,
  };
}
