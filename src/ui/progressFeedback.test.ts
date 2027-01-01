import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialState,
  sealSimulationState,
  tick,
} from "../simulation/engine";
import {
  newlyEarnedMilestones,
  nextRewardChain,
  selectProgressTransitions,
  selectSettlementTransition,
  selectUpgradeTransition,
} from "./progressFeedback";

describe("progress feedback boundaries", () => {
  it("increments the visual delivery chain only for successful settlements", () => {
    const transition = {
      kind: "settlement" as const,
      key: "settlement:chain-success",
      settlement: null as never,
      settlementCount: 2,
      completedCount: 2,
      failedCount: 0,
      netChange: 1,
      grossPayout: 1,
      operatingCost: 0,
      operatingCostPaid: 0,
      completedJobsAfter: 2,
      milestones: [],
      unlockedFeatures: [],
    };
    expect(nextRewardChain(0, transition)).toBe(2);
    expect(nextRewardChain(2, transition)).toBe(4);
    expect(nextRewardChain(4, { ...transition, failedCount: 1 })).toBe(0);
    expect(nextRewardChain(4, null)).toBe(4);
  });

  it("recognizes the three presentation-only delivery milestones", () => {
    expect(newlyEarnedMilestones(0, 1)).toEqual(["First delivery"]);
    expect(newlyEarnedMilestones(4, 5)).toEqual(["Five deliveries"]);
    expect(newlyEarnedMilestones(11, 12)).toEqual(["Twelve deliveries"]);
    expect(newlyEarnedMilestones(12, 14)).toEqual([]);
  });

  it("recognizes a newly settled delivery once and ignores the restored record", () => {
    let before = createInitialState(13901);
    before = applyCommand(before, { type: "QUEUE_JOBS", count: 1 });
    const after = tick(before, 60);

    const transition = selectSettlementTransition(before, after);
    expect(transition).toMatchObject({
      kind: "settlement",
      settlementCount: 1,
      completedCount: 1,
      failedCount: 0,
      completedJobsAfter: 1,
      milestones: ["First delivery"],
    });
    expect(transition?.unlockedFeatures).toEqual([
      "Research console",
      "Hype & Fear",
    ]);
    expect(selectSettlementTransition(after, after)).toBeNull();
  });

  it("keeps a failed settlement visible as a real loss with no payout", () => {
    let before = createInitialState(13902);
    before = applyCommand(before, {
      type: "REMOVE_MODULE",
      slotId: "runtime",
    });
    before = applyCommand(before, { type: "QUEUE_JOBS", count: 1 });
    const after = tick(before, 60);
    const transition = selectSettlementTransition(before, after);

    expect(transition).toMatchObject({
      failedCount: 1,
      completedCount: 0,
      grossPayout: 0,
    });
    expect(transition?.netChange).toBeLessThanOrEqual(0);
  });

  it("uses paid operating cost for a partial loss and aggregates batch ledger values", () => {
    let partialBefore = createInitialState(13905);
    partialBefore = applyCommand(partialBefore, {
      type: "REMOVE_MODULE",
      slotId: "runtime",
    });
    partialBefore = sealSimulationState({
      ...partialBefore,
      resources: { ...partialBefore.resources, money: 0.01 },
    });
    partialBefore = applyCommand(partialBefore, {
      type: "QUEUE_JOBS",
      count: 1,
    });
    const partialAfter = tick(partialBefore, 60);
    const partialEvent = partialAfter.ledger.at(-1);
    const partial = selectSettlementTransition(partialBefore, partialAfter);

    expect(partialEvent?.settlementOperatingCostPaid).toBeDefined();
    expect(partialEvent?.settlementOperatingCostPaid).toBeLessThan(
      partialEvent?.settlementOperatingCost ?? 0,
    );
    expect(partial?.operatingCostPaid).toBe(
      partialEvent?.settlementOperatingCostPaid,
    );

    let batchBefore = createEstablishedScenarioState(13906);
    batchBefore = applyCommand(batchBefore, {
      type: "QUEUE_JOBS",
      count: 2,
    });
    let batchAfter = batchBefore;
    for (
      let index = 0;
      index < 8 && batchAfter.jobs.completed + batchAfter.jobs.failed < 2;
      index += 1
    )
      batchAfter = tick(batchAfter, 60);
    const batchEvents = batchAfter.ledger.filter(
      (event) => event.settlementTaskId !== undefined,
    );
    const batch = selectSettlementTransition(batchBefore, batchAfter);

    expect(batchEvents.length).toBe(2);
    expect(batch?.settlementCount).toBe(2);
    expect(batch?.grossPayout).toBeCloseTo(
      batchEvents.reduce(
        (total, event) => total + (event.settlementGrossPayout ?? 0),
        0,
      ),
    );
    expect(batch?.operatingCostPaid).toBeCloseTo(
      batchEvents.reduce(
        (total, event) => total + (event.settlementOperatingCostPaid ?? 0),
        0,
      ),
    );
  });

  it("separates ownership purchase from the later live pipeline change", () => {
    const source = createEstablishedScenarioState(13903);
    const funded = sealSimulationState({
      ...source,
      resources: { ...source.resources, money: 4.5 },
    });
    const purchased = applyCommand(funded, {
      type: "BUY_MODULE",
      moduleId: "precision-cleaner",
    });

    const purchase = selectUpgradeTransition(funded, purchased);
    expect(purchase).toMatchObject({
      kind: "upgrade",
      phase: "purchase",
      itemId: "precision-cleaner",
    });
    expect(purchase?.metrics.throughputPerMinute).toBe(0);

    const placed = applyCommand(purchased, {
      type: "PLACE_MODULE",
      moduleId: "precision-cleaner",
      slotId: "prepare",
    });
    const placement = selectUpgradeTransition(purchased, placed);
    expect(placement).toMatchObject({
      kind: "upgrade",
      phase: "placement",
      itemId: "precision-cleaner",
    });
    expect(placement?.notice).toContain("equipped");
    expect(
      Object.values(placement?.metrics ?? {}).some(
        (value) => Math.abs(value) > 0.0001,
      ),
    ).toBe(true);

    const queuedAfterPurchase = applyCommand(purchased, {
      type: "QUEUE_JOBS",
      count: 1,
    });
    const settledAfterPurchase = tick(queuedAfterPurchase, 60);
    expect(selectUpgradeTransition(purchased, settledAfterPurchase)).toBeNull();
  });

  it("returns both independent transitions when one boundary settles and activates a milestone", () => {
    let before = createEstablishedScenarioState(13904);
    before = applyCommand(before, { type: "QUEUE_JOBS", count: 2 });
    let settled = before;
    for (let index = 0; index < 8 && settled.jobs.completed < 2; index += 1)
      settled = tick(settled, 60);
    expect(settled.jobs.completed + settled.jobs.failed).toBe(2);
    const after = applyCommand(
      sealSimulationState({
        ...settled,
        resources: { ...settled.resources, money: 20 },
        ownedExpansionIds: ["workstation-expansion-i"],
      }),
      { type: "SET_EXPANSION_ACTIVE", active: true },
    );
    const transitions = selectProgressTransitions(before, after);
    const settlement = transitions.find((entry) => entry.kind === "settlement");
    expect(settlement).toMatchObject({
      settlementCount: 2,
      completedCount: 1,
      failedCount: 1,
    });
    expect(transitions.some((entry) => entry.kind === "upgrade")).toBe(true);
    expect(transitions.every((entry) => entry.key.length > 0)).toBe(true);
  });
});
