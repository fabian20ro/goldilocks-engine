import { describe, expect, it } from "vitest";
import { createInitialBreakthroughState } from "./breakthroughs";
import {
  challengeIsUnlocked,
  challengeDefinition,
  createInitialOptimizationChallenges,
  isOptimizationChallengeStateValid,
  optimizationRewardMultiplier,
  OPTIMIZATION_CHALLENGE_DEFINITIONS,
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
  createInitialAutoJobsState,
  createInitialAutoRoutingState,
  createInitialAutoUpgradesState,
  createInitialOfflineAutomation,
  restoreSimulationState,
  sealSaveRecord,
  sealSimulationState,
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

function challengesWithInsight(
  points: number,
): ReturnType<typeof createInitialOptimizationChallenges> {
  const state = createInitialOptimizationChallenges();
  const awardedIds = new Set(
    state.progress
      .filter((item) => item.id !== "perfectionist")
      .slice(0, points)
      .map((item) => item.id),
  );
  return {
    ...state,
    rewardPoints: points,
    progress: state.progress.map((item) => {
      if (!awardedIds.has(item.id)) return item;
      const definition = challengeDefinition(item.id);
      return {
        ...item,
        bestValue: definition.tiers[0],
        tier: 1 as const,
      };
    }),
  };
}

const STARTER_MODULES = [
  "request-buffer",
  "stream-intake",
  "basic-cleaner",
  "context-packer",
  "full-model",
  "quantized-model",
  "batch-runtime",
  "smoke-check",
  "robust-eval",
  "delivery-gate",
  "fast-export",
] as const;

function drainQueuedJobs(
  state: ReturnType<typeof createEstablishedScenarioState>,
): ReturnType<typeof createEstablishedScenarioState> {
  let next = state;
  for (let index = 0; index < 40; index += 1) {
    if (!next.jobs.activeTask && next.jobs.queued === 0) break;
    next = tick(next, 60);
  }
  return next;
}

function queueAndDrain(
  state: ReturnType<typeof createEstablishedScenarioState>,
  count: number,
): ReturnType<typeof createEstablishedScenarioState> {
  return drainQueuedJobs(applyCommand(state, { type: "QUEUE_JOBS", count }));
}

function engineProgressionBaseline(): ReturnType<
  typeof createEstablishedScenarioState
> {
  let state = createEstablishedScenarioState(1);
  state = sealSimulationState({
    ...state,
    computeAllocation: 25,
    resources: { ...state.resources, money: 100 },
  });
  const workloads = [
    "interactive-chat",
    "batch-classification",
    "competition-run",
  ] as const;
  for (let round = 0; round < 12; round += 1) {
    for (const workloadId of workloads) {
      state = applyCommand(state, { type: "SET_WORKLOAD", workloadId });
      state = queueAndDrain(state, 3);
    }
  }
  return state;
}

function configureFastEngineBuild(
  state: ReturnType<typeof createEstablishedScenarioState>,
): ReturnType<typeof createEstablishedScenarioState> {
  const baseline = state.breakthroughs?.evidenceBaseline;
  const workloadDemand = state.workloadDemand.map((item, index) =>
    index === 0
      ? {
          ...item,
          successfulCompletions: Math.max(
            item.successfulCompletions,
            (baseline?.workloadCompletions[item.workloadId] ?? 0) + 3,
          ),
        }
      : item,
  );
  const jobsCompleted = Math.max(
    state.jobs.completed,
    (baseline?.jobsCompleted ?? 0) + 12,
  );
  const electricityKwh = Math.max(
    state.resources.electricityKwh,
    (baseline?.electricityKwh ?? 0) + 0.05,
  );
  const reputation = Math.max(state.resources.reputation, 0.3);
  const proof = {
    jobsProgress: jobsCompleted - (baseline?.jobsCompleted ?? 0),
    heatExposure: electricityKwh - (baseline?.electricityKwh ?? 0),
    repeatedWorkload: Math.max(
      3,
      ...workloadDemand.map(
        (item) =>
          item.successfulCompletions -
          (baseline?.workloadCompletions[item.workloadId] ?? 0),
      ),
    ),
    autoJobsProgress: 0,
    reputation,
    hasExpansion: false,
    autoJobsUnlocked: false,
  };
  const breakthroughs = state.breakthroughs ?? createInitialBreakthroughState();
  return sealSimulationState({
    ...state,
    hardwareId: "workstation-gpu",
    ownedHardwareIds: ["bedroom-cpu", "used-gpu", "workstation-gpu"],
    computeAllocation: 25,
    jobs: { ...state.jobs, completed: jobsCompleted },
    resources: { ...state.resources, money: 100, electricityKwh, reputation },
    workloadDemand,
    slots: [
      { slotId: "source", moduleId: "stream-intake" },
      { slotId: "prepare", moduleId: "basic-cleaner" },
      { slotId: "runtime", moduleId: "batch-runtime" },
      { slotId: "verify", moduleId: "smoke-check" },
      { slotId: "sink", moduleId: "fast-export" },
    ],
    ownedModuleIds: STARTER_MODULES,
    breakthroughs: {
      ...breakthroughs,
      discoveredIds: ["adaptive-cooling", "experimental-overclocking"],
      activeIds: ["adaptive-cooling", "experimental-overclocking"],
      discoveryProof: {
        "adaptive-cooling": proof,
        "experimental-overclocking": proof,
      },
    },
  });
}

function configureLongDocumentBuild(
  state: ReturnType<typeof createEstablishedScenarioState>,
): ReturnType<typeof createEstablishedScenarioState> {
  return sealSimulationState({
    ...state,
    hardwareId: "workstation-gpu",
    ownedHardwareIds: ["bedroom-cpu", "used-gpu", "workstation-gpu"],
    resources: { ...state.resources, money: 100 },
    slots: [
      { slotId: "source", moduleId: "request-buffer" },
      { slotId: "prepare", moduleId: "basic-cleaner" },
      { slotId: "runtime", moduleId: "quantized-model" },
      { slotId: "verify", moduleId: "smoke-check" },
      { slotId: "sink", moduleId: "delivery-gate" },
    ],
    ownedModuleIds: STARTER_MODULES,
  });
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
    let challenges = challengesWithInsight(7);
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

  it("does not accumulate hidden progress while a challenge is locked", () => {
    const state = createInitialOptimizationChallenges();
    let performance = createInitialPerformanceHistory();
    const result = settle(state, performance, event("locked-job", 2_000));
    performance = result.performance;
    const budget = result.challenges.progress.find(
      (item) => item.id === "budget-genius",
    );
    expect(performance.totalSettlements).toBe(1);
    expect(budget).toMatchObject({
      bestValue: 0,
      currentValue: 0,
      tier: 0,
    });
    expect(result.challenges.rewardPoints).toBe(0);
  });

  it("measures speed from successful intervals without counting the anchor or failures", () => {
    let challenges = createInitialOptimizationChallenges();
    let performance = createInitialPerformanceHistory();
    for (const [index, success] of [true, false, true].entries()) {
      const result = settle(
        challenges,
        performance,
        event(`speed-failure-${index}`, index * 4_000, success),
      );
      challenges = result.challenges;
      performance = result.performance;
    }
    expect(
      challenges.progress.find((item) => item.id === "speed-demon")
        ?.currentValue,
    ).toBe(0);

    challenges = createInitialOptimizationChallenges();
    performance = createInitialPerformanceHistory();
    for (const [index, success] of [true, true, true].entries()) {
      const result = settle(
        challenges,
        performance,
        event(`speed-success-${index}`, [0, 4_000, 12_000][index]!, success),
      );
      challenges = result.challenges;
      performance = result.performance;
    }
    expect(
      challenges.progress.find((item) => item.id === "speed-demon")
        ?.currentValue,
    ).toBe(1);
  });

  it("retains every simultaneous medal and clears only transient feedback", () => {
    const initial = createInitialOptimizationChallenges();
    const prepared = {
      ...initial,
      rewardPoints: 2,
      progress: initial.progress.map((item) =>
        item.id === "green-computing" || item.id === "perfectionist"
          ? {
              ...item,
              bestValue: 9,
              currentValue: 9,
              currentStreak: item.id === "perfectionist" ? 9 : 0,
              tier: 1 as const,
            }
          : item,
      ),
    };
    const first = settle(
      prepared,
      createInitialPerformanceHistory(),
      event("simultaneous-award", 10_000),
    );
    expect(first.challenges.recentAwards).toHaveLength(2);
    expect(first.challenges.lastAward?.challengeId).toBe("perfectionist");
    expect(isOptimizationChallengeStateValid(first.challenges)).toBe(true);
    const cleared = settle(
      first.challenges,
      first.performance,
      event("feedback-cleared", 12_000, false),
    );
    expect(cleared.challenges.recentAwards).toEqual([]);
    expect(cleared.challenges.lastAward).toBeNull();
    expect(isOptimizationChallengeStateValid(cleared.challenges)).toBe(true);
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
      isOptimizationChallengeStateValid({
        ...state,
        progress: [null, ...state.progress.slice(1)],
      }),
    ).toBe(false);
    expect(
      isOptimizationChallengeStateValid({ ...state, rewardPoints: 1 }),
    ).toBe(false);
    expect(
      isOptimizationChallengeStateValid({
        ...state,
        progress: state.progress.map((item, index) =>
          index === 0 ? { ...item, tier: 1, bestValue: 0 } : item,
        ),
        rewardPoints: 1,
      }),
    ).toBe(false);
    expect(
      isOptimizationChallengeStateValid({ ...state, recentAwards: null }),
    ).toBe(false);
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

    const duplicateSlotBuild = {
      ...build,
      slots: build.slots.map((slot, index) =>
        index === 3 ? { ...slot, slotId: "runtime" } : slot,
      ),
    };
    expect(
      recordOptimizationChallenge(
        state,
        event("malformed-topology", 2_000),
        duplicateSlotBuild,
        createInitialPerformanceHistory(),
      ),
    ).toEqual(state);
    const missingBoundaryModule = {
      ...build,
      slots: build.slots.map((slot, index) =>
        index === 0 ? { ...slot, moduleId: null } : slot,
      ),
    };
    expect(
      recordOptimizationChallenge(
        state,
        event("malformed-boundary", 3_000),
        missingBoundaryModule,
        createInitialPerformanceHistory(),
      ),
    ).toEqual(state);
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
    expect(isOptimizationChallengeStateValid(state.meta.challenges)).toBe(true);
  });

  it("keeps award/progress consistency through reload, prestige, and automation", () => {
    let earned = createEstablishedScenarioState(245_906);
    earned = applyCommand(earned, { type: "QUEUE_JOBS", count: 5 });
    earned = tick(earned, 60);
    const earnedChallenges = earned.meta.challenges!;
    expect(isOptimizationChallengeStateValid(earnedChallenges)).toBe(true);

    const reloaded = restoreSimulationState(
      sealSimulationState(earned),
      earned.seed,
    );
    expect(isOptimizationChallengeStateValid(reloaded.meta.challenges)).toBe(
      true,
    );
    expect(reloaded.meta.challenges?.rewardPoints).toBe(
      earnedChallenges.rewardPoints,
    );

    const readyForPrestige = sealSimulationState({
      ...earned,
      jobs: { ...earned.jobs, completed: 12 },
      resources: { ...earned.resources, reputation: 0.8 },
      career: {
        ...earned.career,
        exitAchieved: true,
        savings: 24,
        unpaidCosts: 0,
        costsPaid: 4,
        competition: { ...earned.career.competition, submissions: 1 },
        product: { ...earned.career.product, released: true },
        unlockedModelTierIds: [
          ...new Set([...earned.career.unlockedModelTierIds, "kiln-13b"]),
        ],
        evaluation: {
          ...earned.career.evaluation,
          coverage: 0.72,
          privateAssessment: "credible",
          privateEvaluations: 2,
          evaluationSpend: 1.5,
        },
      },
      workloadDemand: earned.workloadDemand.map((item, index) => ({
        ...item,
        successfulCompletions: index < 3 ? 1 : 0,
      })),
      meta: {
        ...earned.meta,
        prestige: {
          count: 0,
          earnedLessonIds: [
            "evidence-notebook",
            "cost-map",
            "recovery-playbook",
            "demand-scout",
          ],
          activeLessonId: null,
        },
      },
    });
    const prestiged = applyCommand(readyForPrestige, {
      type: "PRESTIGE_RESTART",
      lessonId: "cost-map",
      seed: 245_907,
    });
    expect(isOptimizationChallengeStateValid(prestiged.meta.challenges)).toBe(
      true,
    );
    expect(prestiged.meta.challenges?.rewardPoints).toBe(
      earnedChallenges.rewardPoints,
    );

    const automationReady = sealSimulationState({
      ...earned,
      jobs: { ...earned.jobs, completed: 6 },
      resources: { ...earned.resources, money: 40, reputation: 0.5 },
      autoJobs: {
        ...createInitialAutoJobsState(),
        unlocked: true,
        enabled: true,
        manualCompleted: 6,
        unlockEarnedAtManualCompleted: 6,
        minMarginPercent: 0,
        reserveCash: 1,
      },
      autoRouting: createInitialAutoRoutingState(),
      autoUpgrades: createInitialAutoUpgradesState(),
      career: {
        ...earned.career,
        offlineAutomation: {
          ...createInitialOfflineAutomation(),
          enabled: true,
          maxHours: 1,
          spendingCap: 10,
          maxRetries: 1,
          maxRisk: 1,
          reserveCash: 1,
        },
      },
    });
    const automated = applyCommand(automationReady, {
      type: "APPLY_OFFLINE_AUTOMATION",
      requestedHours: 1,
    });
    expect(isOptimizationChallengeStateValid(automated.meta.challenges)).toBe(
      true,
    );
    expect(
      isOptimizationChallengeStateValid(
        restoreSimulationState(sealSimulationState(automated), automated.seed)
          .meta.challenges,
      ),
    ).toBe(true);
  });

  it("proves every Bronze/Silver/Gold target with real engine settlements", () => {
    let state = engineProgressionBaseline();
    expect(state.meta.challenges?.rewardPoints).toBeGreaterThanOrEqual(7);

    state = configureFastEngineBuild(state);
    state = applyCommand(state, {
      type: "SET_WORKLOAD",
      workloadId: "interactive-chat",
    });
    state = queueAndDrain(state, 50);
    const speed = state.meta.challenges?.progress.find(
      (item) => item.id === "speed-demon",
    );
    expect(speed?.bestValue).toBeGreaterThanOrEqual(
      challengeDefinition("speed-demon").tiers[2],
    );

    state = configureLongDocumentBuild(state);
    state = applyCommand(state, {
      type: "SET_WORKLOAD",
      workloadId: "long-document",
    });
    for (let index = 0; index < 15; index += 1) state = queueAndDrain(state, 1);

    state = sealSimulationState({
      ...state,
      unlockedWorkloadIds: [
        "interactive-chat",
        "batch-classification",
        "long-document",
        "competition-run",
        "code-generation",
        "evaluation-audit",
        "small-finetune",
        "tool-agent",
      ],
    });
    for (const workloadId of ["code-generation", "evaluation-audit"] as const) {
      state = applyCommand(state, { type: "SET_WORKLOAD", workloadId });
      state = queueAndDrain(state, 1);
    }

    const progress = new Map(
      state.meta.challenges?.progress.map((item) => [item.id, item]) ?? [],
    );
    for (const definition of OPTIMIZATION_CHALLENGE_DEFINITIONS) {
      expect(progress.get(definition.id)?.bestValue).toBeGreaterThanOrEqual(
        definition.tiers[2],
      );
    }
    expect(state.jobs.completed + state.jobs.failed).toBeGreaterThan(100);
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
