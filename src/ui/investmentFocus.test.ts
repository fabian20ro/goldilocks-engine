import { describe, expect, it } from "vitest";
import { createInitialState } from "../simulation/engine";
import { investmentFocusOptions, isInvestmentFocusId } from "./investmentFocus";

describe("player-directed investment focus", () => {
  it("normal: exposes two existing, forecastable post-module goals", () => {
    const state = createInitialState(11_901);
    const options = investmentFocusOptions({
      ...state,
      firstSession: { ...state.firstSession, step: "complete" },
      resources: { ...state.resources, money: 10 },
    });

    expect(options.map((option) => option.id)).toEqual([
      "expand-pipeline",
      "raise-capacity",
    ]);
    expect(options[0]).toMatchObject({
      targetName: "Workstation Expansion I",
      targetCost: 45,
      fundedPercent: expect.closeTo(22.22, 1),
      ready: false,
      achieved: false,
    });
    expect(options[1]).toMatchObject({
      targetName: "Used 12 GB GPU",
      targetCost: 14,
      fundedPercent: expect.closeTo(71.42, 1),
      ready: false,
      achieved: false,
    });
    expect(options[0]?.consequence).toContain("memory");
    expect(options[1]?.consequence).toContain("170 W");
  });

  it("boundary: distinguishes an owned goal from an active goal and keeps both paths reachable", () => {
    const state = createInitialState(11_902);
    const ownedExpansion = {
      ...state,
      ownedExpansionIds: ["workstation-expansion-i"],
      resources: { ...state.resources, money: 0 },
    };
    const options = investmentFocusOptions(ownedExpansion);
    expect(options[0]).toMatchObject({
      status: "OWNED · READY TO ACTIVATE",
      ready: false,
      achieved: false,
      remainingCost: 45,
    });
    expect(options[1]).toMatchObject({
      status: "FUNDING · $14.00 TO GO",
      ready: false,
    });

    const activeExpansion = investmentFocusOptions({
      ...ownedExpansion,
      activeExpansionId: "workstation-expansion-i",
      slots: ownedExpansion.slots.concat([
        { slotId: "process-4", moduleId: null },
        { slotId: "process-5", moduleId: null },
        { slotId: "process-6", moduleId: null },
      ]),
    });
    expect(activeExpansion[0]).toMatchObject({
      status: "GOAL REACHED · 6 POSITIONS ACTIVE",
      achieved: true,
      fundedPercent: 100,
      remainingCost: 0,
    });
  });

  it("lifecycle: a valid focus id remains a UI preference and invalid values are rejected", () => {
    const state = createInitialState(11_903);
    const before = structuredClone(state);
    const options = investmentFocusOptions(state);

    expect(isInvestmentFocusId("expand-pipeline")).toBe(true);
    expect(isInvestmentFocusId("raise-capacity")).toBe(true);
    expect(isInvestmentFocusId("buy-everything")).toBe(false);
    expect(isInvestmentFocusId(null)).toBe(false);
    expect(options).toHaveLength(2);
    expect(state).toEqual(before);
  });
});
