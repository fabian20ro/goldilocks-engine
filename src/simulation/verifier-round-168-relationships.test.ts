import { describe, expect, it } from "vitest";
import { createEstablishedScenarioState } from "./engine";
import { getEligibleOpportunityIds } from "./opportunities";
import {
  createInitialRelationshipState,
  isRelationshipStateShapeValid,
} from "./relationships";

describe("round 168 relationship integrity boundaries", () => {
  it("rejects an exclusive retainer without its required lane locks", () => {
    const initial = createInitialRelationshipState();
    const malformed = {
      ...initial,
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
  });

  it("does not reopen public lanes from a malformed exclusive contract", () => {
    const initial = createEstablishedScenarioState(168_901);
    const state = {
      ...initial,
      resources: { ...initial.resources, money: 10 },
      career: {
        ...initial.career,
        product: {
          ...initial.career.product,
          released: true,
          lifetimeRevenue: 1,
        },
      },
      hypeFear: { ...initial.hypeFear, unlocked: true, attention: 0 },
      relationships: {
        ...createInitialRelationshipState(),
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
      },
    };

    const eligible = getEligibleOpportunityIds(state);
    expect(eligible).not.toContain("deskflow-popularity");
    expect(eligible).not.toContain("creator-review");
  });
});
