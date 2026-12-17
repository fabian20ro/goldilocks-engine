import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  tick,
} from "../simulation/engine";
import { selectMarketChoices } from "./marketChoices";

describe("early market choice presenter", () => {
  it("normal: exposes two live, distinct routes and a real upgrade forecast", () => {
    const state = createEstablishedScenarioState(14401);
    const before = structuredClone(state);
    const choices = selectMarketChoices(state, "precision-cleaner");

    expect(choices.map((choice) => choice.workload.id)).toEqual([
      "interactive-chat",
      "batch-classification",
    ]);
    expect(choices.every((choice) => choice.quote.grossQuote > 0)).toBe(true);
    expect(choices.every((choice) => choice.metrics.reliability > 0)).toBe(
      true,
    );
    expect(
      choices.every(
        (choice) => choice.fundingTarget?.id === "precision-cleaner",
      ),
    ).toBe(true);
    expect(state).toEqual(before);
  });

  it("boundary: keeps an unsafe route explicit and never invents deliveries", () => {
    let state = createEstablishedScenarioState(14402);
    for (const slotId of ["prepare", "runtime", "verify"])
      state = applyCommand(state, { type: "REMOVE_MODULE", slotId });
    const choices = selectMarketChoices(state);

    expect(choices).toHaveLength(2);
    expect(choices.some((choice) => choice.guaranteedFailure)).toBe(true);
    expect(
      choices
        .filter((choice) => choice.guaranteedFailure)
        .every((choice) => choice.estimatedDeliveries === null),
    ).toBe(true);
  });

  it("lifecycle: demand changes after a settled task while the target remains durable", () => {
    const initial = createEstablishedScenarioState(14403);
    const before = selectMarketChoices(initial);
    let settled = applyCommand(initial, {
      type: "SET_WORKLOAD",
      workloadId: "interactive-chat",
    });
    settled = applyCommand(settled, { type: "QUEUE_JOBS", count: 1 });
    for (let i = 0; i < 300 && settled.jobs.queued > 0; i += 1)
      settled = tick(settled, 0.5);
    const after = selectMarketChoices(settled);
    expect(after[0]?.fundingTarget?.id).toBe(before[0]?.fundingTarget?.id);
    expect(after[0]?.quote.workloadId).toBe("interactive-chat");
    expect(after[1]?.quote.workloadId).toBe("batch-classification");
    expect(after[0]?.quote.demandPercent).toBeLessThanOrEqual(
      before[0]?.quote.demandPercent ?? 100,
    );
  });

  it("forecast: projects falling sequential quotes instead of dividing by spot net", () => {
    const state = createEstablishedScenarioState(14404);
    const batch = selectMarketChoices(state, "adaptive-context").find(
      (choice) => choice.workload.id === "batch-classification",
    );

    expect(batch?.estimatedDeliveries).toBeGreaterThan(
      Math.ceil((batch?.fundingRemaining ?? 0) / (batch?.expectedNet ?? 1)),
    );
  });
});
