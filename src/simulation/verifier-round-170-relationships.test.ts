import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  restoreSimulationState,
  sealSimulationState,
} from "./engine";
import {
  createOpportunityOffer,
  getEligibleOpportunityIds,
} from "./opportunities";
import type { SimulationState } from "./types";
import {
  applyRelationshipChoice,
  applyRetainerIncome,
  createInitialRelationshipState,
  EXCLUSIVE_RETAINER_CASH_PER_HOUR,
  isRelationshipStateShapeValid,
  relationshipEligible,
} from "./relationships";

describe("round 170 independent relationship boundaries", () => {
  it("keeps the normal Mara path, rate fork, and income accounting coherent", () => {
    // Earlier rounds used abstract tick labels for income assertions. The
    // Worker clock is milliseconds, so preserve the assertions with legal
    // ticks derived from the canonical elapsed seconds.
    const oneSimulatedHourSeconds = 3600 / 70;
    const tickAfter = (start: number, elapsedSeconds: number) =>
      start + Math.round(elapsedSeconds * 1000);
    let relationships = createInitialRelationshipState();
    relationships = applyRelationshipChoice(
      relationships,
      "urgent-client",
      "primary",
      10,
    );
    relationships = applyRelationshipChoice(
      relationships,
      "client-contract",
      "primary",
      20,
    );
    relationships = applyRelationshipChoice(
      relationships,
      "client-retainer",
      "primary",
      30,
    );
    expect(relationships.contract?.cashPerHour).toBe(0.9);
    expect(isRelationshipStateShapeValid(relationships, 30)).toBe(true);
    const standard = applyRetainerIncome(
      relationships,
      oneSimulatedHourSeconds,
      tickAfter(30, oneSimulatedHourSeconds),
    );
    expect(standard.contract?.totalEarned).toBe(0.9);

    const exclusive = applyRelationshipChoice(
      relationships,
      "client-exclusive",
      "primary",
      40,
    );
    expect(exclusive.contract?.cashPerHour).toBe(
      EXCLUSIVE_RETAINER_CASH_PER_HOUR,
    );
    expect(exclusive.contract?.lockedOpportunityIds).toEqual([
      "deskflow-popularity",
      "creator-review",
    ]);
    const boosted = applyRetainerIncome(
      exclusive,
      oneSimulatedHourSeconds,
      tickAfter(40, oneSimulatedHourSeconds),
    );
    expect(boosted.contract?.totalEarned).toBe(1.5);
    expect(
      isRelationshipStateShapeValid(
        boosted,
        tickAfter(40, oneSimulatedHourSeconds),
      ),
    ).toBe(true);
  });

  it("fails closed for forged contract provenance and cannot mint income", () => {
    const clean = createInitialRelationshipState();
    const forged = {
      ...clean,
      records: clean.records.map((record) =>
        record.id === "mara-client"
          ? {
              ...record,
              stage: 3 as const,
              encounters: 1,
              lastOpportunityId: "client-retainer" as const,
              lastChoiceId: "primary" as const,
              lastUpdatedTick: 30,
            }
          : record,
      ),
      contract: {
        id: "mara-retainer" as const,
        title: "Mara · permanent retainer",
        cashPerHour: 0.9,
        totalEarned: 0,
        cashRemainder: 0,
        startedAtTick: 0,
        exclusive: false,
        lockedOpportunityIds: [],
      },
    };
    expect(isRelationshipStateShapeValid(forged, 30)).toBe(false);
    expect(applyRetainerIncome(forged, 3600 / 70, 100).contract).toBeNull();
  });

  it("keeps each base contact and follow-up one-shot after recent history is evicted", () => {
    let relationships = createInitialRelationshipState();
    const arcs = [
      ["rival-cup", "rival-ally"],
      ["research-lead", "research-collab"],
      ["creator-review", "creator-studio"],
      ["maintainer-request", "maintainer-covenant"],
    ] as const;
    for (const [base, followup] of arcs) {
      relationships = applyRelationshipChoice(
        relationships,
        base,
        "primary",
        1,
      );
      expect(relationshipEligible(relationships, base)).toBe(false);
      expect(relationshipEligible(relationships, followup)).toBe(true);
      relationships = applyRelationshipChoice(
        relationships,
        followup,
        "alternative",
        2,
      );
      expect(relationshipEligible(relationships, followup)).toBe(false);
    }
    const state = createEstablishedScenarioState(170_001);
    const evicted = {
      ...state,
      jobs: { ...state.jobs, completed: 10 },
      relationships,
      opportunities: {
        ...state.opportunities,
        recentOpportunityIds: ["used-gpu-deal" as const],
      },
    };
    expect(getEligibleOpportunityIds(evicted)).not.toContain("rival-cup");
    expect(getEligibleOpportunityIds(evicted)).not.toContain("research-lead");
    expect(getEligibleOpportunityIds(evicted)).not.toContain("creator-review");
    expect(getEligibleOpportunityIds(evicted)).not.toContain(
      "maintainer-request",
    );
  });

  it("preserves a legitimate relationship and contract through sealed restore", () => {
    const base = createEstablishedScenarioState(170_002);
    let relationships = createInitialRelationshipState();
    relationships = applyRelationshipChoice(
      relationships,
      "urgent-client",
      "primary",
      10,
    );
    relationships = applyRelationshipChoice(
      relationships,
      "client-contract",
      "primary",
      20,
    );
    relationships = applyRelationshipChoice(
      relationships,
      "client-retainer",
      "primary",
      30,
    );
    const saved: SimulationState = {
      ...base,
      tick: 30,
      relationships,
      opportunities: { ...base.opportunities, pending: null },
    };
    const restored = restoreSimulationState(sealSimulationState(saved));
    expect(restored.relationships).toEqual(saved.relationships);
    const offer = createOpportunityOffer(restored, "client-exclusive");
    const withOffer = sealSimulationState({
      ...restored,
      opportunities: { ...restored.opportunities, pending: offer },
    });
    const resolved = applyCommand(withOffer, {
      type: "RESOLVE_OPPORTUNITY",
      offerId: offer.id,
      choiceId: "alternative",
    });
    expect(resolved.relationships?.contract?.exclusive).toBe(false);
    expect(resolved.relationships?.contract?.cashPerHour).toBe(0.9);
  });
});
