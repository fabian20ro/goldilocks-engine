import { describe, expect, it } from "vitest";
import {
  applyRetainerIncome,
  createInitialRelationshipState,
  isRelationshipStateShapeValid,
} from "./relationships";
import { createEstablishedScenarioState } from "./engine";
import { getEligibleOpportunityIds } from "./opportunities";

describe("round 169 independent relationship boundaries", () => {
  it("rejects a retainer that has no Mara progression behind it", () => {
    const state = createInitialRelationshipState();
    const forged = {
      ...state,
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

    expect(isRelationshipStateShapeValid(forged, 0)).toBe(false);
    expect(applyRetainerIncome(forged, 3600 / 70, 70).contract).toBeNull();
  });

  it("does not reopen the first client brief as an affinity farm", () => {
    const initial = createEstablishedScenarioState(169_001);
    const state = {
      ...initial,
      jobs: { ...initial.jobs, completed: 1 },
      relationships: {
        ...createInitialRelationshipState(),
        records: createInitialRelationshipState().records.map((record) =>
          record.id === "mara-client"
            ? {
                ...record,
                affinity: 16,
                encounters: 1,
                stage: 1 as const,
                lastOpportunityId: "urgent-client" as const,
                lastChoiceId: "primary" as const,
                lastUpdatedTick: 1,
                relationshipBranch: "primary" as const,
              }
            : record,
        ),
      },
      opportunities: {
        ...initial.opportunities,
        pending: null,
        nextEligibleTick: 0,
        progressMarker: 0,
        recentOpportunityIds: [
          "client-contract",
          "rival-cup",
          "used-gpu-deal",
          "research-lead",
          "reliability-audit",
          "power-window",
        ] as const,
      },
    };

    expect(getEligibleOpportunityIds(state)).not.toContain("urgent-client");
  });
});
