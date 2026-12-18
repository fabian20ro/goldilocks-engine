import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  restoreSimulationState,
  sealSimulationState,
  serializeSimulationState,
} from "./engine";
import {
  createOpportunityOffer,
  opportunityProgressMarker,
} from "./opportunities";

describe("round 158 opportunity lifecycle boundaries", () => {
  it("retains a deferred offer through serialization and resolves it exactly once", () => {
    const initial = createEstablishedScenarioState(158_101);
    const offer = createOpportunityOffer(initial, "maintainer-request");
    const state = sealSimulationState({
      ...initial,
      jobs: { ...initial.jobs, completed: 2 },
      opportunities: {
        ...initial.opportunities,
        pending: offer,
        progressMarker: opportunityProgressMarker(initial),
      },
    });

    const deferred = applyCommand(state, {
      type: "RESOLVE_OPPORTUNITY",
      offerId: offer.id,
      choiceId: "defer",
    });
    const restored = restoreSimulationState(
      JSON.parse(serializeSimulationState(deferred)),
    );

    expect(restored.opportunities.pending?.id).toBe(offer.id);
    expect(restored.opportunities.pending?.deferredAtTick).toBe(deferred.tick);

    const resolved = applyCommand(restored, {
      type: "RESOLVE_OPPORTUNITY",
      offerId: offer.id,
      choiceId: "alternative",
    });
    expect(resolved.opportunities.pending).toBeNull();
    expect(resolved.opportunities.sequence).toBe(1);
    expect(resolved.ledger.length).toBe(restored.ledger.length + 1);

    const duplicate = applyCommand(resolved, {
      type: "RESOLVE_OPPORTUNITY",
      offerId: offer.id,
      choiceId: "alternative",
    });
    expect(duplicate.opportunities.sequence).toBe(1);
    expect(duplicate.resources.money).toBe(resolved.resources.money);
    expect(duplicate.ledger.length).toBe(resolved.ledger.length + 1);
    expect(duplicate.lastUpgradeNotice?.kind).toBe("warning");
  });
});
