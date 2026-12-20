import { describe, expect, it } from "vitest";
import {
  applyRelationshipChoice,
  applyRetainerIncome,
  createInitialRelationshipState,
  isRelationshipStateShapeValid,
  relationshipEligible,
} from "./relationships";

function standardRetainer() {
  let state = createInitialRelationshipState();
  state = applyRelationshipChoice(state, "urgent-client", "primary", 10);
  state = applyRelationshipChoice(state, "client-contract", "primary", 20);
  return applyRelationshipChoice(state, "client-retainer", "primary", 30);
}

describe("round 171 independent relationship integrity", () => {
  it("rejects a retainer whose start tick differs from Mara's acceptance tick", () => {
    const state = standardRetainer();
    const forged = {
      ...state,
      contract: { ...state.contract!, startedAtTick: 10 },
    };
    expect(isRelationshipStateShapeValid(forged, 30)).toBe(false);
    const after = applyRetainerIncome(forged, 3600 / 70, 40);
    expect(after.contract?.totalEarned ?? 0).toBe(0);
  });

  it("rejects forged earned income that cannot follow the simulated timeline", () => {
    const state = standardRetainer();
    const forged = {
      ...state,
      contract: { ...state.contract!, totalEarned: 999 },
    };
    expect(isRelationshipStateShapeValid(forged, 30)).toBe(false);
    const after = applyRetainerIncome(forged, 0, 30);
    expect(after.contract?.totalEarned ?? 0).toBe(0);
  });

  it("keeps every base contact one-shot after its first choice", () => {
    const arcs = [
      ["rival-cup", "primary"],
      ["research-lead", "alternative"],
      ["creator-review", "primary"],
      ["maintainer-request", "alternative"],
    ] as const;
    for (const [opportunityId, choiceId] of arcs) {
      const state = applyRelationshipChoice(
        createInitialRelationshipState(),
        opportunityId,
        choiceId,
        10,
      );
      expect(relationshipEligible(state, opportunityId)).toBe(false);
    }
  });
});
