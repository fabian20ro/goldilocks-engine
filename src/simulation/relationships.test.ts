import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialState,
  restoreSimulationState,
  sealSimulationState,
  tick,
} from "./engine";
import { createOpportunityOffer } from "./opportunities";
import type { SimulationState } from "./types";
import {
  applyRelationshipChoice,
  applyRetainerIncome,
  createInitialRelationshipState,
  EXCLUSIVE_RETAINER_CASH_PER_HOUR,
  isRelationshipStateShapeValid,
  relationshipEligible,
  relationshipLockedOpportunityIds,
  relationshipSpec,
  relationshipWeight,
} from "./relationships";

describe("relationship arcs", () => {
  it("starts with five distinct durable contacts", () => {
    const state = createInitialRelationshipState();
    expect(state.records).toHaveLength(5);
    expect(new Set(state.records.map((record) => record.id)).size).toBe(5);
    expect(state.records.every((record) => record.affinity === 0)).toBe(true);
    expect(
      new Set(state.records.map((record) => relationshipSpec(record.id).name))
        .size,
    ).toBe(5);
    expect(isRelationshipStateShapeValid(state, 0)).toBe(true);
  });

  it("remembers Mara's choices and unlocks the retainer path", () => {
    let state = createInitialRelationshipState();
    state = applyRelationshipChoice(state, "urgent-client", "primary", 10);
    expect(
      state.records.find((record) => record.id === "mara-client"),
    ).toMatchObject({ affinity: 16, stage: 1, encounters: 1 });
    expect(relationshipEligible(state, "client-contract")).toBe(true);

    state = applyRelationshipChoice(state, "client-contract", "primary", 20);
    state = applyRelationshipChoice(state, "client-retainer", "primary", 30);
    expect(state.contract).toMatchObject({
      id: "mara-retainer",
      cashPerHour: 0.9,
      totalEarned: 0,
      cashRemainder: 0,
      exclusive: false,
    });
    expect(relationshipEligible(state, "client-exclusive")).toBe(true);

    state = applyRelationshipChoice(state, "client-exclusive", "primary", 40);
    expect(state.contract?.exclusive).toBe(true);
    expect(state.contract?.cashPerHour).toBe(EXCLUSIVE_RETAINER_CASH_PER_HOUR);
    expect(state.contract?.lockedOpportunityIds).toEqual([
      "deskflow-popularity",
      "creator-review",
    ]);
    expect(
      state.records.find((record) => record.id === "mara-client")?.stage,
    ).toBe(4);
  });

  it("keeps the independent branch at the standard rate after the fork", () => {
    let state = createInitialRelationshipState();
    state = applyRelationshipChoice(state, "urgent-client", "primary", 0);
    state = applyRelationshipChoice(state, "client-contract", "primary", 1);
    state = applyRelationshipChoice(state, "client-retainer", "primary", 2);
    state = applyRelationshipChoice(
      state,
      "client-exclusive",
      "alternative",
      3,
    );
    expect(state.contract).toMatchObject({
      cashPerHour: 0.9,
      exclusive: false,
    });
    expect(isRelationshipStateShapeValid(state, 3)).toBe(true);
    expect(relationshipEligible(state, "client-exclusive")).toBe(false);
  });

  it("pays retainer income at simulated-hour rate without sub-tick overpayment", () => {
    let state = createInitialRelationshipState();
    state = applyRelationshipChoice(state, "urgent-client", "primary", 0);
    state = applyRelationshipChoice(state, "client-contract", "primary", 0);
    state = applyRelationshipChoice(state, "client-retainer", "primary", 0);
    const oneHour = applyRetainerIncome(state, 3600 / 70, 252_000);
    expect(oneHour.contract?.totalEarned).toBe(0.9);
    expect(oneHour.contract?.cashRemainder).toBe(0);

    let subTick = state;
    for (let index = 0; index < 70; index += 1)
      subTick = applyRetainerIncome(subTick, 3600 / (70 * 70), index + 1);
    expect(subTick.contract?.totalEarned).toBe(0.9);
    expect(subTick.contract?.cashRemainder).toBeCloseTo(0, 6);
  });

  it("keeps independent arcs distinct and branchable", () => {
    let state = createInitialRelationshipState();
    state = applyRelationshipChoice(state, "rival-cup", "primary", 1);
    state = applyRelationshipChoice(state, "rival-ally", "primary", 2);
    state = applyRelationshipChoice(state, "research-lead", "primary", 4);
    state = applyRelationshipChoice(state, "research-collab", "alternative", 5);
    state = applyRelationshipChoice(state, "creator-review", "alternative", 6);
    state = applyRelationshipChoice(state, "creator-studio", "primary", 7);
    state = applyRelationshipChoice(state, "maintainer-request", "primary", 8);
    state = applyRelationshipChoice(
      state,
      "maintainer-covenant",
      "alternative",
      9,
    );
    expect(state.records.map((record) => record.encounters)).toEqual([
      0, 2, 2, 2, 2,
    ]);
    expect(state.records.filter((record) => record.stage > 0)).toHaveLength(4);
    expect(relationshipEligible(state, "rival-ally")).toBe(false);
    expect(relationshipEligible(state, "research-collab")).toBe(false);
    expect(relationshipEligible(state, "creator-studio")).toBe(false);
    expect(relationshipEligible(state, "maintainer-covenant")).toBe(false);
  });

  it("migrates a sealed pre-relationship save without touching its run", () => {
    const current = createInitialState(168_168);
    const legacy: SimulationState = { ...current };
    delete legacy.relationships;

    const restored = restoreSimulationState(sealSimulationState(legacy));

    expect(restored.tick).toBe(current.tick);
    expect(restored.resources).toEqual(current.resources);
    expect(restored.relationships?.records).toHaveLength(5);
    expect(restored.migration.steps).toContain(
      "schema-v7-relationship-rail-added",
    );
  });

  it("rejects a stale opportunity replay without resetting retainer earnings", () => {
    const initial = createEstablishedScenarioState(168_169);
    const relationships = applyRelationshipChoice(
      applyRelationshipChoice(
        initial.relationships,
        "urgent-client",
        "primary",
        10,
      ),
      "client-contract",
      "primary",
      20,
    );
    const prepared = sealSimulationState({
      ...initial,
      tick: 20,
      relationships,
      opportunities: {
        ...initial.opportunities,
        pending: createOpportunityOffer(
          { ...initial, tick: 20, relationships },
          "client-retainer",
        ),
      },
    });
    const command = {
      type: "RESOLVE_OPPORTUNITY" as const,
      offerId: prepared.opportunities.pending!.id,
      choiceId: "primary" as const,
    };

    const accepted = applyCommand(prepared, command);
    const replayed = applyCommand(accepted, command);

    expect(accepted.relationships?.contract?.totalEarned).toBe(0);
    expect(replayed.relationships?.contract?.totalEarned).toBe(0);
    expect(replayed.relationships?.contract?.startedAtTick).toBe(20);
    expect(replayed.lastUpgradeNotice?.kind).toBe("warning");
  });

  it("does not double-pay passive income across a save reload", () => {
    let state = createInitialRelationshipState();
    state = applyRelationshipChoice(state, "urgent-client", "primary", 0);
    state = applyRelationshipChoice(state, "client-contract", "primary", 1);
    state = applyRelationshipChoice(state, "client-retainer", "primary", 2);
    const paid = applyRetainerIncome(state, 30, 2_100);
    const restored = restoreSimulationState(
      sealSimulationState({
        ...createEstablishedScenarioState(168_170),
        relationships: paid,
        tick: 2_100,
      }),
    );

    expect(restored.relationships?.contract?.totalEarned).toBe(
      paid.contract?.totalEarned,
    );
    const continued = tick(restored, 30);
    expect(continued.relationships?.contract?.totalEarned).toBeGreaterThan(
      restored.relationships?.contract?.totalEarned ?? 0,
    );
  });

  it("fails closed when an exclusive contract loses its lane locks", () => {
    const state = createInitialRelationshipState();
    const malformed = {
      ...state,
      contract: {
        id: "mara-retainer" as const,
        title: "Mara · permanent retainer",
        cashPerHour: 0.9,
        totalEarned: 0,
        cashRemainder: 0,
        startedAtTick: 0,
        exclusive: true,
        lockedOpportunityIds: [],
      },
    };
    expect(isRelationshipStateShapeValid(malformed, 0)).toBe(false);
    expect(relationshipLockedOpportunityIds(malformed)).toEqual([
      "deskflow-popularity",
      "creator-review",
    ]);
  });

  it("keeps the first contact choice as a durable follow-up bias", () => {
    const primary = applyRelationshipChoice(
      createInitialRelationshipState(),
      "rival-cup",
      "primary",
      1,
    );
    const alternative = applyRelationshipChoice(
      createInitialRelationshipState(),
      "rival-cup",
      "alternative",
      1,
    );
    expect(primary.records[1]?.relationshipBranch).toBe("primary");
    expect(alternative.records[1]?.relationshipBranch).toBe("alternative");
    expect(relationshipWeight(primary, "rival-ally")).toBeGreaterThan(
      relationshipWeight(alternative, "rival-ally"),
    );
  });
});
