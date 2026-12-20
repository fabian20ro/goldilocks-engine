import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createInitialState,
  createEstablishedScenarioState,
  restoreSimulationState,
  sealSaveRecord,
  sealSimulationState,
  tick,
} from "./engine";
import {
  OPPORTUNITY_IDS,
  createOpportunityOffer,
  getEligibleOpportunityIds,
  opportunityWeight,
  opportunityProgressMarker,
} from "./opportunities";
import { applyRelationshipChoice } from "./relationships";
import type { OpportunityOutcome, SimulationState } from "./types";

function progressState(seed: number, variant: number): SimulationState {
  const initial = createInitialState(seed, variant);
  return sealSimulationState({
    ...initial,
    jobs: { ...initial.jobs, completed: 2 },
    resources: { ...initial.resources, money: 20 },
  });
}

function usedGpuOfferState(money = 20): SimulationState {
  const initial = createEstablishedScenarioState(156_401);
  const offer = createOpportunityOffer(initial, "used-gpu-deal");
  return sealSimulationState({
    ...initial,
    resources: { ...initial.resources, money },
    jobs: { ...initial.jobs, completed: 2 },
    opportunities: {
      ...initial.opportunities,
      pending: offer,
      progressMarker: opportunityProgressMarker(initial),
    },
  });
}

function matrixState(opportunityId: (typeof OPPORTUNITY_IDS)[number]) {
  const initial = createEstablishedScenarioState(156_408);
  const offer = createOpportunityOffer(initial, opportunityId);
  let relationships = initial.relationships;
  if (opportunityId === "client-contract") {
    relationships = applyRelationshipChoice(
      relationships,
      "urgent-client",
      "primary",
      1,
    );
  } else if (opportunityId === "client-retainer") {
    relationships = applyRelationshipChoice(
      applyRelationshipChoice(relationships, "urgent-client", "primary", 1),
      "client-contract",
      "primary",
      2,
    );
  } else if (opportunityId === "client-exclusive") {
    relationships = applyRelationshipChoice(
      applyRelationshipChoice(
        applyRelationshipChoice(relationships, "urgent-client", "primary", 1),
        "client-contract",
        "primary",
        2,
      ),
      "client-retainer",
      "primary",
      3,
    );
  } else if (opportunityId === "rival-ally") {
    relationships = applyRelationshipChoice(
      relationships,
      "rival-cup",
      "primary",
      1,
    );
  } else if (opportunityId === "research-collab") {
    relationships = applyRelationshipChoice(
      relationships,
      "research-lead",
      "primary",
      1,
    );
  } else if (opportunityId === "creator-studio") {
    relationships = applyRelationshipChoice(
      relationships,
      "creator-review",
      "primary",
      1,
    );
  } else if (opportunityId === "maintainer-covenant") {
    relationships = applyRelationshipChoice(
      relationships,
      "maintainer-request",
      "primary",
      1,
    );
  }
  return {
    state: sealSimulationState({
      ...initial,
      tick: 3,
      resources: { ...initial.resources, money: 20, reputation: 0.5 },
      jobs: { ...initial.jobs, completed: 4 },
      career: {
        ...initial.career,
        freelanceHours: 1,
        schedule: { ...initial.career.schedule, completedEvenings: 3 },
        competition: {
          ...initial.career.competition,
          progress: 1,
          overfitRisk: 0.4,
        },
        product: {
          ...initial.career.product,
          released: true,
          buildProgress: 1,
          serviceDebt: 1,
          lifetimeRevenue: 1,
          maintenanceHours: 1,
        },
        evaluation: {
          ...initial.career.evaluation,
          warnings: { ...initial.career.evaluation.warnings, reliability: 2 },
        },
      },
      research: {
        ...initial.research,
        institutionalKnowledge: 0.1,
        retainedKnowledge: 0.1,
      },
      hypeFear: {
        ...initial.hypeFear,
        attention: 4,
        expectationDebt: 0.2,
      },
      relationships,
      opportunities: { ...initial.opportunities, pending: offer },
    }),
    offer,
  };
}

function outcomeChanged(
  before: SimulationState,
  after: SimulationState,
  outcome: OpportunityOutcome,
): boolean {
  const deltas = [
    [after.resources.money - before.resources.money, outcome.cashDelta],
    [
      after.resources.reputation - before.resources.reputation,
      outcome.reputationDelta,
    ],
    [
      after.resources.timeHours - before.resources.timeHours,
      outcome.timeHoursDelta,
    ],
    [
      after.career.freelanceHours - before.career.freelanceHours,
      outcome.freelanceHoursDelta,
    ],
    [
      after.career.product.maintenanceHours -
        before.career.product.maintenanceHours,
      outcome.maintenanceHoursDelta,
    ],
    [
      after.career.competition.progress - before.career.competition.progress,
      outcome.competitionProgressDelta,
    ],
    [
      after.career.competition.overfitRisk -
        before.career.competition.overfitRisk,
      outcome.competitionOverfitRiskDelta,
    ],
    [
      after.career.product.buildProgress - before.career.product.buildProgress,
      outcome.productBuildProgressDelta,
    ],
    [
      after.career.product.serviceDebt - before.career.product.serviceDebt,
      outcome.productServiceDebtDelta,
    ],
    [
      after.career.product.lifetimeRevenue -
        before.career.product.lifetimeRevenue,
      outcome.productRevenueDelta,
    ],
    [
      after.research.institutionalKnowledge -
        before.research.institutionalKnowledge,
      outcome.researchInstitutionalKnowledgeDelta,
    ],
    [
      after.research.retainedKnowledge - before.research.retainedKnowledge,
      outcome.researchRetainedKnowledgeDelta,
    ],
    [
      after.career.evaluation.coverage - before.career.evaluation.coverage,
      outcome.evaluationCoverageDelta,
    ],
    [
      after.career.evaluation.warnings.reliability -
        before.career.evaluation.warnings.reliability,
      outcome.evaluationWarningDelta,
    ],
    [
      after.hypeFear.attention - before.hypeFear.attention,
      outcome.attentionDelta,
    ],
    [
      after.hypeFear.expectationDebt - before.hypeFear.expectationDebt,
      outcome.expectationDebtDelta,
    ],
  ] as const;
  return (
    deltas.some(
      ([actual, expected]) =>
        expected !== undefined && Math.abs(actual - expected) < 0.001,
    ) ||
    (outcome.hardwarePurchaseId !== undefined &&
      after.ownedHardwareIds.includes(outcome.hardwarePurchaseId) &&
      !before.ownedHardwareIds.includes(outcome.hardwarePurchaseId))
  );
}

describe("dynamic opportunities", () => {
  it("spawns from actual play without consuming the simulation RNG rail", () => {
    const source = progressState(156_101, 2);
    const spawned = applyCommand(source, { type: "TOGGLE_PAUSE" });
    expect(spawned.opportunities.pending).not.toBeNull();
    expect(spawned.rngState).toBe(source.rngState);
    expect(spawned.opportunities.pending?.options).toHaveLength(2);

    const sameRun = applyCommand(progressState(156_101, 2), {
      type: "TOGGLE_PAUSE",
    });
    expect(sameRun.opportunities.pending).toEqual(
      spawned.opportunities.pending,
    );
    expect(sameRun.ledger).toEqual(spawned.ledger);
  });

  it("varies the first offer by content variant while preserving fixed-seed simulation state", () => {
    const first = applyCommand(progressState(156_102, 1), {
      type: "TOGGLE_PAUSE",
    });
    const second = applyCommand(progressState(156_102, 2), {
      type: "TOGGLE_PAUSE",
    });
    expect(first.opportunities.pending?.opportunityId).not.toBe(
      second.opportunities.pending?.opportunityId,
    );
    expect(first.rngState).toBe(second.rngState);
  });

  it("gates Deskflow support on a released product with real revenue and cash, while specialization changes weight", () => {
    const initial = createEstablishedScenarioState(156_106);
    const releasedWithoutRevenue = sealSimulationState({
      ...initial,
      resources: { ...initial.resources, money: 5 },
      career: {
        ...initial.career,
        product: { ...initial.career.product, released: true },
      },
    });
    expect(getEligibleOpportunityIds(releasedWithoutRevenue)).not.toContain(
      "deskflow-popularity",
    );
    const releasedWithRevenue = sealSimulationState({
      ...releasedWithoutRevenue,
      career: {
        ...releasedWithoutRevenue.career,
        product: {
          ...releasedWithoutRevenue.career.product,
          lifetimeRevenue: 1,
        },
      },
    });
    expect(getEligibleOpportunityIds(releasedWithRevenue)).toContain(
      "deskflow-popularity",
    );
    const cupSpecialist = sealSimulationState({
      ...releasedWithRevenue,
      career: {
        ...releasedWithRevenue.career,
        specialization: "competition-specialist",
      },
    });
    expect(opportunityWeight(cupSpecialist, "rival-cup")).toBeGreaterThan(
      opportunityWeight(releasedWithRevenue, "rival-cup"),
    );
  });

  it("keeps a deferred offer durable and does not farm it from idle ticks", () => {
    const spawned = applyCommand(progressState(156_103, 2), {
      type: "TOGGLE_PAUSE",
    });
    const offer = spawned.opportunities.pending!;
    const deferred = applyCommand(spawned, {
      type: "RESOLVE_OPPORTUNITY",
      offerId: offer.id,
      choiceId: "defer",
    });
    expect(deferred.opportunities.pending?.deferredAtTick).toBe(deferred.tick);

    const idle = tick(deferred, 60);
    expect(idle.opportunities.pending?.id).toBe(offer.id);
    const later = tick(tick(idle, 60), 60);
    expect(later.opportunities.pending?.id).toBe(offer.id);

    const resolved = applyCommand(deferred, {
      type: "RESOLVE_OPPORTUNITY",
      offerId: offer.id,
      choiceId: "alternative",
    });
    const idleAfterResolution = tick(tick(tick(resolved, 60), 60), 60);
    expect(idleAfterResolution.opportunities.pending).toBeNull();
    expect(idleAfterResolution.opportunities.sequence).toBe(1);
  });

  it("applies a discounted GPU once, keeps equip explicit, and rejects unaffordable resolution", () => {
    const source = usedGpuOfferState();
    const offer = source.opportunities.pending!;
    const resolved = applyCommand(source, {
      type: "RESOLVE_OPPORTUNITY",
      offerId: offer.id,
      choiceId: "primary",
    });
    expect(resolved.resources.money).toBe(10.2);
    expect(resolved.ownedHardwareIds).toContain("used-gpu");
    expect(resolved.hardwareId).toBe(source.hardwareId);
    expect(resolved.opportunities.pending).toBeNull();
    expect(resolved.ledger.at(-1)?.message).toContain("Used 12 GB GPU owned");

    const duplicate = applyCommand(resolved, {
      type: "RESOLVE_OPPORTUNITY",
      offerId: offer.id,
      choiceId: "primary",
    });
    expect(duplicate.resources.money).toBe(resolved.resources.money);
    expect(duplicate.ownedHardwareIds).toEqual(resolved.ownedHardwareIds);

    const poor = usedGpuOfferState(1);
    const rejected = applyCommand(poor, {
      type: "RESOLVE_OPPORTUNITY",
      offerId: poor.opportunities.pending!.id,
      choiceId: "primary",
    });
    expect(rejected.resources.money).toBe(1);
    expect(rejected.opportunities.pending).not.toBeNull();
    expect(rejected.lastUpgradeNotice?.kind).toBe("warning");
  });

  it("keeps Cup and Deskflow progress on their existing 8-point scale", () => {
    const initial = createEstablishedScenarioState(156_107);
    const cupOffer = createOpportunityOffer(initial, "rival-cup");
    const cupState = sealSimulationState({
      ...initial,
      career: {
        ...initial.career,
        competition: { ...initial.career.competition, progress: 7 },
      },
      opportunities: { ...initial.opportunities, pending: cupOffer },
    });
    const cupResolved = applyCommand(cupState, {
      type: "RESOLVE_OPPORTUNITY",
      offerId: cupOffer.id,
      choiceId: "primary",
    });
    expect(cupResolved.career.competition.progress).toBe(7.16);

    const productOffer = createOpportunityOffer(initial, "deskflow-popularity");
    const productState = sealSimulationState({
      ...initial,
      resources: { ...initial.resources, money: 4 },
      career: {
        ...initial.career,
        product: {
          ...initial.career.product,
          released: true,
          buildProgress: 7.5,
          lifetimeRevenue: 1,
        },
      },
      opportunities: { ...initial.opportunities, pending: productOffer },
    });
    const productResolved = applyCommand(productState, {
      type: "RESOLVE_OPPORTUNITY",
      offerId: productOffer.id,
      choiceId: "primary",
    });
    expect(productResolved.career.product.buildProgress).toBe(7.5);
    expect(productResolved.career.product.lifetimeRevenue).toBe(3.8);
  });

  it("does not trust forged stored outcome payloads", () => {
    const source = usedGpuOfferState();
    const offer = source.opportunities.pending!;
    const forged = sealSimulationState({
      ...source,
      opportunities: {
        ...source.opportunities,
        pending: {
          ...offer,
          options: offer.options.map((option) =>
            option.id === "primary"
              ? { ...option, outcome: { cashDelta: 100 } }
              : option,
          ) as unknown as typeof offer.options,
        },
      },
    });
    const rejected = applyCommand(forged, {
      type: "RESOLVE_OPPORTUNITY",
      offerId: offer.id,
      choiceId: "primary",
    });
    expect(rejected.resources.money).toBe(source.resources.money);
    expect(rejected.ownedHardwareIds).not.toContain("used-gpu");
    expect(rejected.opportunities.pending).not.toBeNull();
  });

  it("migrates schema-7 saves written before the nullable opportunity rail", () => {
    const source = createInitialState(156_104);
    const legacy = {
      ...source,
      jobs: { ...source.jobs, completed: 2 },
    } as Record<string, unknown>;
    delete legacy.opportunities;
    const restored = restoreSimulationState(sealSaveRecord(legacy));
    expect(restored.opportunities.pending).toBeNull();
    expect(restored.migration.steps).toContain(
      "schema-v7-dynamic-opportunities-added",
    );
    expect(tick(restored, 0.5).opportunities.pending).toBeNull();
  });

  it("baselines a malformed opportunity rail before the first passive quantum", () => {
    const source = createInitialState(156_109);
    const malformed = {
      ...source,
      jobs: { ...source.jobs, completed: 2 },
      opportunities: { pending: "not-an-offer" },
    } as unknown as Record<string, unknown>;
    const restored = restoreSimulationState(sealSaveRecord(malformed));
    expect(restored.opportunities.pending).toBeNull();
    expect(tick(restored, 0.5).opportunities.pending).toBeNull();
  });

  it("does not create an offer from offline automation alone", () => {
    const source = progressState(156_105, 2);
    const configured = applyCommand(source, {
      type: "SET_OFFLINE_POLICY",
      enabled: true,
      maxHours: 1,
      maxElectricityCost: 1,
      maxOperatingCost: 1,
      minReliability: 0.8,
    });
    const next = applyCommand(configured, {
      type: "APPLY_OFFLINE_POLICY",
      requestedHours: 1,
    });
    expect(next.opportunities.pending).toBeNull();
    expect(tick(next, 60).opportunities.pending).toBeNull();
  });

  it("keeps forged relationship paths and locked lanes fail-closed", () => {
    const initial = createEstablishedScenarioState(156_106);
    const ineligibleOffer = createOpportunityOffer(initial, "client-retainer");
    const forged = sealSimulationState({
      ...initial,
      opportunities: { ...initial.opportunities, pending: ineligibleOffer },
    });
    const ineligible = applyCommand(forged, {
      type: "RESOLVE_OPPORTUNITY",
      offerId: ineligibleOffer.id,
      choiceId: "primary",
    });
    expect(ineligible.opportunities.pending).not.toBeNull();
    expect(ineligible.resources.money).toBe(forged.resources.money);
    expect(ineligible.lastUpgradeNotice?.kind).toBe("warning");

    let exclusiveRelationships = initial.relationships;
    exclusiveRelationships = applyRelationshipChoice(
      exclusiveRelationships,
      "urgent-client",
      "primary",
      1,
    );
    exclusiveRelationships = applyRelationshipChoice(
      exclusiveRelationships,
      "client-contract",
      "primary",
      2,
    );
    exclusiveRelationships = applyRelationshipChoice(
      exclusiveRelationships,
      "client-retainer",
      "primary",
      3,
    );
    exclusiveRelationships = applyRelationshipChoice(
      exclusiveRelationships,
      "client-exclusive",
      "primary",
      4,
    );
    const lockedOffer = createOpportunityOffer(
      { ...initial, tick: 4, relationships: exclusiveRelationships },
      "deskflow-popularity",
    );
    const locked = sealSimulationState({
      ...initial,
      tick: 4,
      relationships: exclusiveRelationships,
      opportunities: { ...initial.opportunities, pending: lockedOffer },
    });
    const lockedResult = applyCommand(locked, {
      type: "RESOLVE_OPPORTUNITY",
      offerId: lockedOffer.id,
      choiceId: "primary",
    });
    expect(lockedResult.opportunities.pending).not.toBeNull();
    expect(lockedResult.resources.money).toBe(locked.resources.money);
    expect(lockedResult.lastUpgradeNotice?.kind).toBe("warning");
  });

  for (const opportunityId of OPPORTUNITY_IDS) {
    for (const choiceId of ["primary", "alternative"] as const) {
      it(`resolves ${opportunityId}/${choiceId} with a durable applied outcome`, () => {
        const { state, offer } = matrixState(opportunityId);
        const selected = offer.options.find(
          (option) => option.id === choiceId,
        )!;
        const resolved = applyCommand(state, {
          type: "RESOLVE_OPPORTUNITY",
          offerId: offer.id,
          choiceId,
        });

        expect(resolved.opportunities.pending).toBeNull();
        expect(resolved.opportunities.lastResolution?.choiceId).toBe(choiceId);
        expect(resolved.opportunities.lastResolution?.outcome).toEqual(
          selected.outcome,
        );
        expect(resolved.ledger.length).toBeGreaterThan(state.ledger.length);
        expect(
          resolved.ledger.some((event) => event.message.includes(offer.title)),
        ).toBe(true);
        if (Object.keys(selected.outcome).length > 0)
          expect(outcomeChanged(state, resolved, selected.outcome)).toBe(true);
      });
    }
  }
});
