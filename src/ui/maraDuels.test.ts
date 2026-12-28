import { describe, expect, it } from "vitest";
import { createInitialState } from "../simulation/engine";
import { currentBuildSnapshot } from "../simulation/buildComparison";
import {
  createInitialDuelMemory,
  duelAnalysis,
  duelProgress,
  duelReplayPoint,
  duelWhatIf,
  finishDuel,
  startDuel,
  type DuelMemory,
} from "./rivalDuels";
import {
  maraConditions,
  maraDecisiveFailureIndex,
  maraFailureCost,
  maraOutcome,
  maraRule,
  simulateMaraLane,
} from "./maraDuels";

function maraMemory(): DuelMemory {
  return createInitialDuelMemory();
}

function missionStateAndBuild() {
  const state = createInitialState(25901);
  state.ownedHardwareIds = [...state.ownedHardwareIds, "workstation-gpu"];
  state.ownedModuleIds = [
    ...state.ownedModuleIds,
    "precision-cleaner",
    "efficient-runtime",
  ];
  const base = currentBuildSnapshot(state);
  const build = {
    ...base,
    hardwareId: "workstation-gpu",
    slots: base.slots.map((slot) =>
      slot.slotId === "prepare"
        ? { ...slot, moduleId: "precision-cleaner" }
        : slot.slotId === "runtime"
          ? { ...slot, moduleId: "efficient-runtime" }
          : slot,
    ),
  };
  return { state, build };
}

function maraContest(
  level: 1 | 2 | 3 | 4 | 5,
  policy: { retries: 0 | 1 | 2; verification: "off" | "standard" | "strict" },
) {
  const rule = maraRule(level);
  return {
    quote: rule.quote,
    conditions: maraConditions(level),
    maraPolicy: policy,
    maraRuleId: rule.id,
  };
}

describe("Mara reliability duels", () => {
  it("plays all five progressively unlocked trials to real wins", () => {
    const state = createInitialState(25902);
    let memory = maraMemory();
    const policies = {
      1: { retries: 2 as const, verification: "strict" as const },
      2: { retries: 1 as const, verification: "standard" as const },
      3: { retries: 1 as const, verification: "standard" as const },
      4: { retries: 1 as const, verification: "standard" as const },
    };
    for (const level of [1, 2, 3, 4] as const) {
      const started = startDuel(
        state,
        memory,
        "mara",
        level,
        1000,
        undefined,
        maraContest(level, policies[level]),
      );
      expect(started.error).toBeNull();
      expect(started.memory.active?.maraRuleId).toBe(maraRule(level).id);
      expect(started.memory.active?.playerSuccesses).toBe(maraRule(level).jobs);
      const finished = finishDuel(started.memory, 8001);
      expect(finished.active?.outcome).toBe("won");
      memory = { ...finished, active: null };
    }
    expect(memory.wins.mara).toBe(4);
    expect(memory.clearedLevels.mara).toEqual([1, 2, 3, 4]);

    const { state: missionState, build } = missionStateAndBuild();
    const started = startDuel(
      missionState,
      memory,
      "mara",
      5,
      1000,
      build,
      maraContest(5, { retries: 2, verification: "strict" }),
    );
    expect(started.error).toBeNull();
    expect(started.memory.active?.maraPlayerCompleted).toBe(true);
    const finished = finishDuel(started.memory, 8001);
    expect(finished.active?.outcome).toBe("won");
    expect(finished.wins.mara).toBe(5);
    expect(finished.trophies.mara).toBe(5);
    expect(finished.rivalryPoints).toBe(0);
  });

  it("records exact failure causes, then projects and wins a policy revenge", () => {
    const { state, build } = missionStateAndBuild();
    const memory: DuelMemory = {
      ...maraMemory(),
      wins: { oren: 0, sana: 0, ivo: 0, mara: 4 },
      clearedLevels: { oren: [], sana: [], ivo: [], mara: [1, 2, 3, 4] },
      trophies: { oren: 0, sana: 0, ivo: 0, mara: 4 },
    };
    const failed = startDuel(
      state,
      memory,
      "mara",
      5,
      1000,
      build,
      maraContest(5, { retries: 0, verification: "off" }),
    );
    expect(failed.error).toBeNull();
    const settled = finishDuel(failed.memory, 8001);
    const attempt = settled.active!;
    expect(attempt.outcome).toBe("lost");
    expect(attempt.maraPlayerFailures?.[0]).toMatchObject({
      jobIndex: 1,
      workloadId: "batch-classification",
      cause: "quality",
      retries: 0,
      verificationSeconds: 0,
    });
    expect(duelAnalysis(attempt).playerFailures).toBe(2);

    const projected = duelWhatIf(
      state,
      { ...settled, active: null },
      attempt,
      build,
      { retries: 2, verification: "strict" },
    );
    expect(projected.error).toBeNull();
    expect(projected.attempt?.playerSuccesses).toBe(20);
    expect(
      projected.attempt?.maraPlayerFailures?.filter(
        (failure) => !failure.recovered,
      ),
    ).toHaveLength(0);
    expect(projected.attempt?.maraPlayerRecoveredFailures).toBeGreaterThan(0);
    expect(projected.attempt?.playerMetric).toBeGreaterThan(
      projected.attempt?.rivalMetric ?? 0,
    );

    const revenge = startDuel(
      state,
      { ...settled, active: null },
      "mara",
      5,
      10_000,
      build,
      maraContest(5, { retries: 2, verification: "strict" }),
    );
    expect(revenge.error).toBeNull();
    expect(finishDuel(revenge.memory, 17_001).active?.outcome).toBe("won");
  });

  it("keeps the replay deterministic and rejects malformed policy input", () => {
    const { state, build } = missionStateAndBuild();
    const memory: DuelMemory = {
      ...maraMemory(),
      wins: { oren: 0, sana: 0, ivo: 0, mara: 4 },
      clearedLevels: { oren: [], sana: [], ivo: [], mara: [1, 2, 3, 4] },
      trophies: { oren: 0, sana: 0, ivo: 0, mara: 4 },
    };
    const started = startDuel(
      state,
      memory,
      "mara",
      5,
      1000,
      build,
      maraContest(5, { retries: 2, verification: "strict" }),
    );
    expect(started.error).toBeNull();
    const attempt = started.memory.active!;
    expect(duelProgress(attempt, 7999).done).toBe(false);
    expect(duelProgress(attempt, 8000).done).toBe(true);
    expect(duelReplayPoint(attempt, -1).elapsedSeconds).toBe(0);
    expect(duelReplayPoint(attempt, 2).elapsedSeconds).toBe(
      Math.max(attempt.playerDuration, attempt.rivalDuration),
    );

    const malformed = startDuel(state, memory, "mara", 5, 1000, build, {
      ...maraContest(5, { retries: 2, verification: "strict" }),
      maraPolicy: { retries: 9, verification: "strict" } as never,
    });
    expect(malformed.error).toBe("The rematch conditions are unavailable.");
  });

  it("spends only the retries needed and distinguishes streak rules", () => {
    const metric = {
      workloadId: "interactive-chat",
      rate: 7,
      reliability: 0.9,
      cost: 0.1,
    };
    const pressureConditions = maraConditions(2).map((condition) =>
      condition.index === 19 ? { ...condition, difficulty: 0.98 } : condition,
    );
    const rescued = simulateMaraLane({
      rule: maraRule(2),
      conditions: pressureConditions,
      metrics: [metric],
      policy: { retries: 2, verification: "standard" },
    });
    const recovery = rescued.failures.at(-1);
    expect(recovery).toMatchObject({
      jobIndex: 19,
      retries: 1,
      attempts: 2,
      recovered: true,
    });
    expect(rescued.completed).toBe(true);
    expect(rescued.recoveredFailures).toBe(1);
    expect(recovery?.retryDelaySeconds).toBeGreaterThan(0);

    const streakConditions = maraConditions(1).map((condition) =>
      condition.index === 0 ? { ...condition, difficulty: 0.99 } : condition,
    );
    const clean = simulateMaraLane({
      rule: maraRule(1),
      conditions: streakConditions,
      metrics: [metric],
      policy: { retries: 2, verification: "strict" },
    });
    const zero = simulateMaraLane({
      rule: maraRule(3),
      conditions: streakConditions,
      metrics: [metric],
      policy: { retries: 2, verification: "strict" },
    });
    expect(clean.disqualified).toBe(true);
    expect(zero.disqualified).toBe(true);
    expect(clean.failures[0]).toMatchObject({ retries: 0, recovered: false });
    expect(zero.failures[0]).toMatchObject({ retries: 0, recovered: false });
  });

  it("keeps quality causes separate from system penalties and never calls a failed goal low risk", () => {
    const conditions = maraConditions(4).map((condition) =>
      condition.index === 4 ? { ...condition, difficulty: 0.98 } : condition,
    );
    const lane = simulateMaraLane({
      rule: maraRule(4),
      conditions,
      metrics: [
        {
          workloadId: "interactive-chat",
          rate: 7,
          reliability: 0.9,
          cost: 0.1,
        },
      ],
      policy: { retries: 0, verification: "off" },
    });
    expect(lane.failures[0]).toMatchObject({
      jobIndex: 4,
      cause: "quality",
      recovered: false,
    });
    expect(lane.goalMet).toBe(false);
    expect(lane.risk).toBeGreaterThanOrEqual(0.72);
    expect(lane.riskReason).not.toBe("clear runway");
  });

  it("selects a decisive unrecovered deadline and exposes retry cost", () => {
    const failures = [
      {
        jobIndex: 1,
        workloadId: "interactive-chat",
        cause: "quality" as const,
        retries: 1,
        attempts: 2,
        retryDelaySeconds: 2,
        verificationSeconds: 1,
        elapsedSeconds: 20,
        deadlineSeconds: 100,
        recovered: true,
      },
      {
        jobIndex: 4,
        workloadId: "interactive-chat",
        cause: "quality" as const,
        retries: 0,
        attempts: 1,
        retryDelaySeconds: 0,
        verificationSeconds: 0,
        elapsedSeconds: 50,
        deadlineSeconds: 100,
        recovered: false,
      },
      {
        jobIndex: 6,
        workloadId: "interactive-chat",
        cause: "deadline" as const,
        retries: 0,
        attempts: 1,
        retryDelaySeconds: 0,
        verificationSeconds: 0,
        elapsedSeconds: 101,
        deadlineSeconds: 100,
        recovered: false,
      },
    ];
    expect(maraDecisiveFailureIndex(failures)).toBe(2);
    expect(
      maraFailureCost(
        [
          {
            workloadId: "interactive-chat",
            rate: 5,
            reliability: 0.9,
            cost: 0.2,
          },
        ],
        failures[0]!,
      ),
    ).toBe(0.23);
  });

  it("treats an exact deadline as legal and a late delivery as a failed objective", () => {
    const metrics = [
      { workloadId: "interactive-chat", rate: 6, reliability: 0.99, cost: 0 },
    ];
    const conditions = maraConditions(1).map((condition, index) =>
      index === 0 ? { ...condition, difficulty: 0.1 } : condition,
    );
    const exact = simulateMaraLane({
      rule: { ...maraRule(1), jobs: 1, deadlineSeconds: 10.1 },
      conditions,
      metrics,
      policy: { retries: 0, verification: "off" },
    });
    const late = simulateMaraLane({
      rule: { ...maraRule(1), jobs: 1, deadlineSeconds: 10.099 },
      conditions,
      metrics,
      policy: { retries: 0, verification: "off" },
    });
    expect(exact.duration).toBe(10.1);
    expect(exact.completed).toBe(true);
    expect(exact.deadlineMissed).toBe(false);
    expect(late.completed).toBe(false);
    expect(late.deadlineMissed).toBe(true);
    expect(late.failures[0]?.cause).toBe("deadline");
  });

  it("makes objective validity primary for losses and ties", () => {
    expect(
      maraOutcome(
        { completed: false, disqualified: true, score: 999 },
        { completed: true, disqualified: false, score: 1 },
      ),
    ).toBe("lost");
    expect(
      maraOutcome(
        { completed: false, disqualified: true, score: 999 },
        { completed: false, disqualified: true, score: 1 },
      ),
    ).toBe("tied");
    expect(
      maraOutcome(
        { completed: true, disqualified: false, score: 100 },
        { completed: true, disqualified: false, score: 100 },
      ),
    ).toBe("tied");
  });

  it("lets the all-safety build lose the unstable deadline", () => {
    const state = createInitialState(25903);
    const memory: DuelMemory = {
      ...maraMemory(),
      wins: { oren: 0, sana: 0, ivo: 0, mara: 3 },
      clearedLevels: { oren: [], sana: [], ivo: [], mara: [1, 2, 3] },
      trophies: { oren: 0, sana: 0, ivo: 0, mara: 3 },
    };
    const started = startDuel(
      state,
      memory,
      "mara",
      4,
      1000,
      undefined,
      maraContest(4, { retries: 2, verification: "strict" }),
    );
    expect(started.error).toBeNull();
    expect(started.memory.active?.maraPlayerDisqualified).toBe(true);
    expect(started.memory.active?.maraPlayerDeadlineMissed).toBe(true);
    expect(finishDuel(started.memory, 8001).active?.outcome).toBe("lost");
  });
});
