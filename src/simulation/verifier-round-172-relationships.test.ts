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

describe("round 172 independent retainer ledger boundaries", () => {
  it("rejects ledger seconds that exceed the canonical elapsed window", () => {
    const state = establishedStandardRetainer();
    const forged = {
      ...state,
      contract: {
        ...state.contract!,
        // The retainer was accepted at tick 30 and has never been credited.
        // A forged ledger cannot claim 1,000 seconds at that same tick.
        creditedStandardSeconds: 1_000,
        totalEarned: 17.5,
        cashRemainder: 0,
        lastCreditedTick: 30,
      },
    };

    expect(isRelationshipStateShapeValid(forged, 30)).toBe(false);
    expect(applyRetainerIncome(forged, 0, 30).contract).toBeNull();
  });

  it("keeps a normal one-quantum credit valid and idempotent", () => {
    const state = establishedStandardRetainer();
    // Tick values are milliseconds in the Worker; derive the fixture tick
    // from the one-second elapsed quantum instead of using an abstract label.
    const credited = applyRetainerIncome(state, 1, 1_030);
    expect(credited.contract?.totalEarned).toBe(0.017);
    expect(isRelationshipStateShapeValid(credited, 1_030)).toBe(true);
    expect(applyRetainerIncome(credited, 1, 1_030)).toEqual(credited);
  });
});
