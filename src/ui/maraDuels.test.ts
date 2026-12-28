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
import { maraConditions, maraRule } from "./maraDuels";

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
    for (const level of [1, 2, 3, 4] as const) {
      const started = startDuel(
        state,
        memory,
        "mara",
        level,
        1000,
        undefined,
        maraContest(level, {
          retries: 1,
          verification: "standard",
        }),
      );
      expect(started.error).toBeNull();
      expect(started.memory.active?.maraRuleId).toBe(maraRule(level).id);
      memory = { ...finishDuel(started.memory, 8001), active: null };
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
    expect(projected.attempt?.maraPlayerFailures).toHaveLength(0);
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
});
