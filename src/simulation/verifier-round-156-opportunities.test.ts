import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialState,
  restoreSimulationState,
  sealSaveRecord,
  sealSimulationState,
  tick,
} from "./engine";
import { createOpportunityOffer } from "./opportunities";

describe("round 156 opportunity migration boundary", () => {
  it("does not create an offer from an idle tick after adding the nullable rail to a progressed save", () => {
    const source = createInitialState(156_901);
    const legacy = {
      ...source,
      jobs: { ...source.jobs, completed: 2 },
    } as Record<string, unknown>;
    delete legacy.opportunities;

    const restored = restoreSimulationState(sealSaveRecord(legacy));
    const afterIdleTick = tick(restored, 0.5);

    expect(afterIdleTick.opportunities.pending).toBeNull();
  });

  it("resolves evidence-changing opportunities on a normal run", () => {
    const initial = createEstablishedScenarioState(156_902);
    const offer = createOpportunityOffer(initial, "research-lead");
    const state = sealSimulationState({
      ...initial,
      opportunities: { ...initial.opportunities, pending: offer },
    });

    const resolved = applyCommand(state, {
      type: "RESOLVE_OPPORTUNITY",
      offerId: offer.id,
      choiceId: "primary",
    });

    expect(resolved.opportunities.pending).toBeNull();
    expect(resolved.research.institutionalKnowledge).toBe(0.25);
  });
});
