import { describe, expect, it } from "vitest";
import {
  challengeIsUnlocked,
  challengeDefinition,
  createInitialOptimizationChallenges,
  isOptimizationChallengeStateValid,
  optimizationRewardMultiplier,
  recordOptimizationChallenge,
  resetOptimizationChallengesForRun,
} from "./optimizationChallenges";
import {
  createInitialPerformanceHistory,
  recordSettlementPerformance,
} from "./performanceHistory";
import {
  applyCommand,
  calculateMetrics,
  createEstablishedScenarioState,
  restoreSimulationState,
  sealSaveRecord,
  tick,
} from "./engine";
import type { BuildSnapshot, LedgerEvent } from "./types";

const build: BuildSnapshot = {
  hardwareId: "bedroom-cpu",
  workloadId: "interactive-chat",
  slots: [
    { slotId: "source", moduleId: "request-buffer" },
    { slotId: "prepare", moduleId: "basic-cleaner" },
    { slotId: "runtime", moduleId: "quantized-model" },
    { slotId: "verify", moduleId: "smoke-check" },
    { slotId: "sink", moduleId: "delivery-gate" },
  ],
  branchEnabled: false,
  computeAllocation: 80,
  memoryReserve: 10,
  activeExpansionId: null,
  modelTierId: "lantern-3b",
  quantization: "q4",
  careerSpecialization: null,
};

function event(id: string, tick: number, success = true): LedgerEvent {
  return {
    id,
    tick,
    kind: success ? "success" : "failure",
    message: id,
    settlementTaskId: `task-${id}`,
    settlementWorkloadId: build.workloadId,
    settlementGrossPayout: success ? 2 : 0,
    settlementOperatingCost: 0.5,
    settlementNetChange: success ? 1.5 : -0.5,
  };
}

function settle(
  challenges: ReturnType<typeof createInitialOptimizationChallenges>,
  performance: ReturnType<typeof createInitialPerformanceHistory>,
  nextEvent: LedgerEvent,
) {
  const updatedPerformance = recordSettlementPerformance(
    performance,
    nextEvent,
    build,
  );
  return {
    performance: updatedPerformance,
    challenges: recordOptimizationChallenge(
      challenges,
      nextEvent,
      build,
      updatedPerformance,
    ),
  };
}

describe("optimization challenges", () => {
  it("credits real settlements, medals, and the permanent insight bonus", () => {
    let challenges = createInitialOptimizationChallenges();
    let performance = createInitialPerformanceHistory();
    for (let index = 0; index < 3; index += 1) {
      const result = settle(
        challenges,
        performance,
        event(`green-${index}`, index * 2_000),
      );
      challenges = result.challenges;
      performance = result.performance;
    }
    const green = challenges.progress.find(
      (item) => item.id === "green-computing",
    );
    expect(green?.tier).toBe(1);
    expect(green?.currentValue).toBe(3);
    expect(challenges.rewardPoints).toBeGreaterThanOrEqual(1);
    expect(optimizationRewardMultiplier(challenges)).toBeCloseTo(1.001);
    expect(challenges.lastAward).not.toBeNull();
  });

  it("keeps streaks honest and credits recovery after a failure", () => {
    let challenges = createInitialOptimizationChallenges();
    let performance = createInitialPerformanceHistory();
    for (const [index, success] of [true, true, false, true].entries()) {
      const result = settle(
        challenges,
        performance,
        event(`streak-${index}`, index * 5_000, success),
      );
      challenges = result.challenges;
      performance = result.performance;
    }
    const perfectionist = challenges.progress.find(
      (item) => item.id === "perfectionist",
    );
    const recovery = challenges.progress.find(
      (item) => item.id === "recovery-artist",
    );
    expect(perfectionist?.currentStreak).toBe(1);
    expect(perfectionist?.bestValue).toBe(2);
    expect(recovery?.currentValue).toBe(1);
  });

  it("deduplicates replayed events and resets only run-local progress", () => {
    const state = createInitialOptimizationChallenges();
    const performance = createInitialPerformanceHistory();
    const first = settle(state, performance, event("duplicate", 2_000));
    const duplicate = recordOptimizationChallenge(
      first.challenges,
      event("duplicate", 2_000),
      build,
      first.performance,
    );
    expect(duplicate).toEqual(first.challenges);
    const reset = resetOptimizationChallengesForRun(first.challenges, 1);
    expect(reset.rewardPoints).toBe(first.challenges.rewardPoints);
    expect(reset.progress[0]?.bestValue).toBe(
      first.challenges.progress[0]?.bestValue,
    );
    expect(reset.progress[0]?.currentValue).toBe(0);
    expect(reset.progress[0]?.currentStreak).toBe(0);
  });

  it("does not carry a failed delivery into recovery progress after a reset", () => {
    let challenges = createInitialOptimizationChallenges();
    let performance = createInitialPerformanceHistory();
    let result = settle(
      challenges,
      performance,
      event("old-failure", 2_000, false),
    );
    challenges = resetOptimizationChallengesForRun(result.challenges, 1);
    performance = {
      ...result.performance,
      runId: 1,
      runSettlements: 0,
      runSuccesses: 0,
      lastSettlementEventId: null,
      lastSettlementTick: null,
    };
    result = settle(challenges, performance, event("new-success", 3_000));
    const recovery = result.challenges.progress.find(
      (item) => item.id === "recovery-artist",
    );
    expect(recovery?.currentValue).toBe(0);
  });

  it("rejects malformed optional memory and unlocks challenges progressively", () => {
    expect(isOptimizationChallengeStateValid({})).toBe(false);
    const state = createInitialOptimizationChallenges();
    expect(
      challengeIsUnlocked(challengeDefinition("green-computing"), state),
    ).toBe(true);
    expect(
      challengeIsUnlocked(challengeDefinition("budget-genius"), state),
    ).toBe(false);
    const malformedBuild = { ...build, hardwareId: "removed-hardware" };
    const updated = recordOptimizationChallenge(
      state,
      event("malformed", 1_000),
      malformedBuild,
      createInitialPerformanceHistory(),
    );
    expect(updated).toEqual(state);
  });

  it("updates from the real settlement boundary and retains rewards after a reset", () => {
    let state = createEstablishedScenarioState(245);
    state = applyCommand(state, { type: "QUEUE_JOBS", count: 5 });
    state = tick(state, 60);
    const earned = state.meta.challenges?.rewardPoints ?? 0;
    expect(state.jobs.completed + state.jobs.failed).toBeGreaterThan(0);
    expect(earned).toBeGreaterThan(0);
    state = applyCommand(state, { type: "RESET", seed: 246 });
    expect(state.meta.challenges?.rewardPoints).toBe(earned);
    expect(
      state.meta.challenges?.progress.every((item) => item.currentValue === 0),
    ).toBe(true);
  });

  it("recovers malformed optional challenge memory without discarding the run", () => {
    const original = createEstablishedScenarioState(247);
    const saved = sealSaveRecord({
      ...(original as unknown as Record<string, unknown>),
      meta: { ...original.meta, challenges: { bad: true } },
    });
    const restored = restoreSimulationState(saved, 999);
    expect(restored.seed).toBe(original.seed);
    expect(restored.meta.challenges?.rewardPoints).toBe(0);
    expect(restored.meta.challenges?.progress).toHaveLength(10);
  });

  it("applies only the bounded permanent insight effect to live metrics", () => {
    const state = createEstablishedScenarioState(248);
    const base = calculateMetrics(state);
    const boostedChallenges = {
      ...state.meta.challenges!,
      rewardPoints: 30,
    };
    const boosted = calculateMetrics({
      ...state,
      meta: {
        ...state.meta,
        challenges: boostedChallenges,
      },
    });
    expect(boosted.throughputPerMinute).toBeGreaterThanOrEqual(
      base.throughputPerMinute,
    );
    expect(optimizationRewardMultiplier(boostedChallenges)).toBeCloseTo(1.03);
  });
});
