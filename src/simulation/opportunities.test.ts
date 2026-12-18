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
  createOpportunityOffer,
  getEligibleOpportunityIds,
  opportunityWeight,
  opportunityProgressMarker,
} from "./opportunities";
import type { SimulationState } from "./types";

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
    const legacy = { ...source } as Record<string, unknown>;
    delete legacy.opportunities;
    const restored = restoreSimulationState(sealSaveRecord(legacy));
    expect(restored.opportunities.pending).toBeNull();
    expect(restored.migration.steps).toContain(
      "schema-v7-dynamic-opportunities-added",
    );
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
});
