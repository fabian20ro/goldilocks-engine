import { describe, expect, it } from "vitest";
import { createEstablishedScenarioState } from "../../src/simulation/engine";
import {
  reconcileSimultaneousGoalPin,
  selectSimultaneousGoals,
} from "../../src/ui/simultaneousGoals";

describe("Round 234 independent simultaneous-goal checks", () => {
  it("reconciles a personal pin when the target reaches READY NOW", () => {
    const base = createEstablishedScenarioState(234_901);
    const state = {
      ...base,
      resources: { ...base.resources, money: 8 },
    };
    const pin = "personal:module:adaptive-context" as const;
    const goals = selectSimultaneousGoals(
      state,
      "module:adaptive-context",
      1,
      pin,
    );

    expect(goals[0]?.id).toBe("personal");
    expect(goals[0]?.complete).toBe(true);
    expect(goals[0]?.etaLabel).toBe("READY NOW");
    expect(
      reconcileSimultaneousGoalPin(state, "module:adaptive-context", 1, pin),
    ).toBe(null);
  });
});
