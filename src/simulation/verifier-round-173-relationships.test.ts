import { describe, expect, it } from "vitest";
import {
  applyRelationshipChoice,
  applyRetainerIncome,
  createInitialRelationshipState,
  isRelationshipStateShapeValid,
} from "./relationships";

function establishedStandardRetainer() {
  let state = createInitialRelationshipState();
  state = applyRelationshipChoice(state, "urgent-client", "primary", 10);
  state = applyRelationshipChoice(state, "client-contract", "primary", 20);
  return applyRelationshipChoice(state, "client-retainer", "primary", 30);
}

describe("round 173 independent relationship ledger probes", () => {
  it("rejects ledger seconds and matching money that exceed the engine clock", () => {
    const state = establishedStandardRetainer();
    const forged = {
      ...state,
      contract: {
        ...state.contract!,
        creditedStandardSeconds: 1_000,
        totalEarned: 17.5,
        cashRemainder: 0,
        lastCreditedTick: 30,
      },
    };
    expect(isRelationshipStateShapeValid(forged, 30)).toBe(false);
    expect(applyRetainerIncome(forged, 0, 30).contract).toBeNull();
  });

  it("rejects a valid formula with a forged credit cursor", () => {
    const state = establishedStandardRetainer();
    const forged = {
      ...state,
      contract: {
        ...state.contract!,
        creditedStandardSeconds: 1,
        totalEarned: 0.017,
        cashRemainder: 0.0005,
        lastCreditedTick: 30,
      },
    };
    expect(isRelationshipStateShapeValid(forged, 30)).toBe(false);
    expect(applyRetainerIncome(forged, 0, 30).contract).toBeNull();
  });

  it("accepts one canonical quantum and makes a duplicate tick idempotent", () => {
    const state = establishedStandardRetainer();
    const credited = applyRetainerIncome(state, 1, 1_030);
    expect(credited.contract?.creditedStandardSeconds).toBe(1);
    expect(credited.contract?.totalEarned).toBe(0.017);
    expect(isRelationshipStateShapeValid(credited, 1_030)).toBe(true);
    expect(applyRetainerIncome(credited, 50, 1_030)).toEqual(credited);
  });
});
