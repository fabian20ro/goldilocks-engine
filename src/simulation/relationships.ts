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
  if (contract.exclusive) {
    return (
      mara.stage === 4 &&
      mara.lastOpportunityId === "client-exclusive" &&
      mara.lastChoiceId === "primary"
    );
  }
  return (
    (mara.stage === 3 &&
      mara.lastOpportunityId === "client-retainer" &&
      mara.lastChoiceId === "primary") ||
    (mara.stage === 4 &&
      mara.lastOpportunityId === "client-exclusive" &&
      mara.lastChoiceId === "alternative")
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
      state.records.some((record) => record.id === id),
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
        Number.isSafeInteger(record.lastUpdatedTick) &&
        record.lastUpdatedTick >= 0 &&
        record.lastUpdatedTick <= tick,
    )
  )
    return false;
  const contract = state.contract;
  if (contract === null)
    return state.lastUpdate === null || validUpdate(state.lastUpdate, tick);
  return (
    contract.id === "mara-retainer" &&
    typeof contract.title === "string" &&
    contract.title.length > 0 &&
    Number.isFinite(contract.cashPerHour) &&
    contract.cashPerHour ===
      (contract.exclusive
        ? EXCLUSIVE_RETAINER_CASH_PER_HOUR
        : STANDARD_RETAINER_CASH_PER_HOUR) &&
    Number.isFinite(contract.totalEarned) &&
    contract.totalEarned >= 0 &&
    Number.isFinite(contract.cashRemainder) &&
    contract.cashRemainder >= 0 &&
    contract.cashRemainder < 0.001 &&
    Number.isSafeInteger(contract.startedAtTick) &&
    contract.startedAtTick >= 0 &&
    contract.startedAtTick <= tick &&
    typeof contract.exclusive === "boolean" &&
    contractLocksAreCanonical(contract) &&
    maraContractProgressIsCanonical(state.records, contract) &&
    (state.lastUpdate === null || validUpdate(state.lastUpdate, tick))
  );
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
  const record = relationshipRecord(safeState, id);
  switch (opportunityId) {
    case "urgent-client":
      // The first Mara brief is a one-shot introduction. Recent history is
      // intentionally insufficient because it is bounded and may evict IDs.
      return record.encounters === 0 && record.lastOpportunityId === null;
    case "client-contract":
      return (
        id === "mara-client" && record.affinity >= 10 && record.stage === 1
      );
    case "client-retainer":
      return (
        id === "mara-client" && record.affinity >= 24 && record.stage === 2
      );
    case "client-exclusive":
      return Boolean(
        safeState.contract &&
          safeState.contract.id === "mara-retainer" &&
          !safeState.contract.exclusive &&
          record.stage === 3,
      );
    case "rival-ally":
      return record.stage === 1;
    case "research-collab":
      return record.stage === 1;
    case "creator-studio":
      return record.stage === 1;
    case "maintainer-covenant":
      return record.stage === 1;
    default:
      return true;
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
  const current =
    state && isRelationshipStateShapeValid(state, tick)
      ? state
      : createInitialRelationshipState();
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
    lastUpdatedTick: tick,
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
          startedAtTick: tick,
          exclusive: false,
          lockedOpportunityIds: [],
        } satisfies RelationshipContract)
      : opportunityId === "client-exclusive" &&
          choiceId === "primary" &&
          current.contract
        ? {
            ...current.contract,
            cashPerHour: EXCLUSIVE_RETAINER_CASH_PER_HOUR,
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
    updatedAtTick: tick,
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
    state && isRelationshipStateShapeValid(state, tick)
      ? state
      : createInitialRelationshipState();
  if (
    !current.contract ||
    !maraContractProgressIsCanonical(current.records, current.contract) ||
    elapsedSeconds <= 0
  )
    return current.contract === null ? current : { ...current, contract: null };
  const raw =
    (current.contract.cashPerHour * (elapsedSeconds * 70)) / 3600 +
    current.contract.cashRemainder;
  const earned = Math.floor((raw + 1e-6) * 1000) / 1000;
  return {
    ...current,
    contract: {
      ...current.contract,
      totalEarned: Number((current.contract.totalEarned + earned).toFixed(3)),
      cashRemainder: Number(Math.max(0, raw - earned).toFixed(9)),
    },
  };
}
