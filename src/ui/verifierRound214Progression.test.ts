import { describe, expect, it } from "vitest";
import { createInitialState } from "../simulation/engine";
import type { SimulationState } from "../simulation/types";
import { selectProgressionDisclosure } from "./progressionDisclosure";

function featureStatus(state: SimulationState, id: string) {
  return selectProgressionDisclosure(state).features.find(
    (feature) => feature.id === id,
  )?.status;
}

describe("round 214 progression gate parity", () => {
  it.each([
    {
      name: "competition submission",
      mutate: (state: SimulationState): SimulationState => ({
        ...state,
        career: {
          ...state.career,
          competition: { ...state.career.competition, submissions: 1 },
        },
      }),
      worldOpen: false,
    },
    {
      name: "product release",
      mutate: (state: SimulationState): SimulationState => ({
        ...state,
        career: {
          ...state.career,
          product: { ...state.career.product, released: true },
        },
      }),
      worldOpen: true,
    },
  ])(
    "mirrors the engine's alternate First Recognition gate for $name",
    ({ mutate, worldOpen }) => {
      const initial = createInitialState(214_901);
      const state = mutate(initial);
      const before = JSON.stringify(state);
      const researchStatus = featureStatus(state, "research");
      const worldStatus = featureStatus(state, "world");

      // researchRecognition accepts competition/product recognition even when
      // the first settlement and reputation are still zero. Hype/Fear has the
      // narrower product-or-job/reputation gate.
      expect(researchStatus).toBe("available");
      expect(worldStatus).toBe(worldOpen ? "available" : "locked");
      expect(JSON.stringify(state)).toBe(before);
    },
  );
});
