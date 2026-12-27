import { describe, expect, it } from "vitest";
import {
  createEstablishedScenarioState,
  createInitialState,
} from "../simulation/engine";
import {
  createInitialDuelMemory,
  duelBuildBenchmark,
  duelProgress,
  finishDuel,
  startDuel,
  type DuelMemory,
} from "./rivalDuels";

function clearedMemory(): DuelMemory {
  return {
    ...createInitialDuelMemory(),
    wins: { oren: 5, sana: 5 },
    clearedLevels: {
      oren: [1, 2, 3, 4, 5],
      sana: [1, 2, 3, 4, 5],
    },
  };
}

function poorSanaBuild(
  state: ReturnType<typeof createEstablishedScenarioState>,
) {
  return {
    ...state,
    hardwareId: "used-gpu",
    ownedHardwareIds: [...state.ownedHardwareIds, "used-gpu"],
    ownedModuleIds: [
      ...state.ownedModuleIds,
      "adaptive-context",
      "batch-runtime",
      "fast-export",
    ],
    slots: state.slots.map((slot) =>
      slot.slotId === "prepare"
        ? { ...slot, moduleId: "adaptive-context" }
        : slot.slotId === "runtime"
          ? { ...slot, moduleId: "batch-runtime" }
          : slot.slotId === "sink"
            ? { ...slot, moduleId: "fast-export" }
            : slot,
    ),
  };
}

describe("rival duels", () => {
  it("locks one quote and one shared twenty-job sequence without mutating live state", () => {
    const state = createInitialState(25201);
    const before = JSON.stringify(state);
    const memory = createInitialDuelMemory();
    const projection = duelBuildBenchmark(state, "oren", 1);
    expect(projection.eligible).toBe(true);
    const started = startDuel(state, memory, "oren", 1, 1000);
    expect(started.error).toBeNull();
    const attempt = started.memory.active!;
    expect(attempt.build.hardwareId).toBe(state.hardwareId);
    expect(attempt.conditions).toHaveLength(20);
    expect(attempt.playerTimeline.length).toBeGreaterThanOrEqual(20);
    expect(attempt.rivalTimeline.length).toBeGreaterThanOrEqual(20);
    expect(attempt.quote).toBeGreaterThan(0);
    expect(JSON.stringify(state)).toBe(before);
  });

  it("animates cumulative attempts, retries Oren failures, and records once", () => {
    const state = createInitialState(25202);
    const started = startDuel(
      state,
      createInitialDuelMemory(),
      "oren",
      1,
      1000,
    );
    expect(started.error).toBeNull();
    const attempt = started.memory.active!;
    expect(attempt.playerAttempts).toBeGreaterThanOrEqual(20);
    expect(attempt.rivalAttempts).toBeGreaterThanOrEqual(20);
    const early = duelProgress(attempt, 1500);
    expect(early.done).toBe(false);
    expect(early.playerAttempts + early.rivalAttempts).toBeGreaterThan(0);
    const progress = duelProgress(attempt, 8001);
    expect(progress.done).toBe(true);
    expect(progress.player).toBe(attempt.playerSuccesses);
    expect(progress.rival).toBe(attempt.rivalSuccesses);
    const finished = finishDuel(started.memory, 8001);
    expect(finished.active?.outcome).toMatch(/won|lost|tied/);
    const again = finishDuel(finished, 9000);
    expect(again.wins).toEqual(finished.wins);
    expect(again.trophies).toEqual(finished.trophies);
    expect(again.rivalryPoints).toBe(finished.rivalryPoints);
    expect(again.results).toHaveLength(1);
  });

  it("keeps locked content and malformed/legacy memory fail-closed", () => {
    const state = createInitialState(25203);
    const memory = createInitialDuelMemory();
    const sana = startDuel(state, memory, "sana", 2, 1000);
    expect(sana.memory).toEqual(memory);
    expect(sana.error).toMatch(/locked|unavailable|cannot|earlier/i);
    const malformed: DuelMemory = {
      ...memory,
      active: {
        rival: "oren",
        level: 1,
        build: { bad: true } as never,
        workloadId: "interactive-chat",
        playerMetric: 20,
        rivalMetric: 20,
        playerRate: 1,
        rivalRate: 1,
        bottleneck: "malformed",
        startedAt: 0,
        finishedAt: null,
        outcome: null,
      } as never,
    };
    expect(() => finishDuel(malformed, 8000)).not.toThrow();
  });

  it("supports a rematch without carrying live resources or queue state", () => {
    const state = createInitialState(25204);
    const first = startDuel(state, createInitialDuelMemory(), "oren", 1, 1000);
    const finished = finishDuel(first.memory, 8000);
    const rematchMemory = { ...finished, active: null };
    const second = startDuel(
      state,
      rematchMemory,
      "oren",
      1,
      9000,
      first.memory.active!.build,
      {
        quote: first.memory.active!.quote,
        conditions: first.memory.active!.conditions,
      },
    );
    expect(second.error).toBeNull();
    expect(second.memory.active?.startedAt).toBe(9000);
    expect(second.memory.results).toHaveLength(1);
    expect(second.memory.active?.quote).toBe(first.memory.active?.quote);
    expect(second.memory.active?.conditions).toEqual(
      first.memory.active?.conditions,
    );
  });

  it("makes all ten levels startable and demonstrates loss-to-win for both rivals", () => {
    const state = createEstablishedScenarioState(25205);
    const memory = clearedMemory();
    for (const rival of ["oren", "sana"] as const) {
      for (const level of [1, 2, 3, 4, 5] as const) {
        const started = startDuel(state, memory, rival, level, 1000);
        expect(started.error).toBeNull();
        expect(finishDuel(started.memory, 8000).active?.outcome).toMatch(
          /won|lost|tied/,
        );
      }
    }

    const poorOren = { ...state, computeAllocation: 25 };
    const orenLoss = startDuel(poorOren, clearedMemory(), "oren", 1, 1000);
    const orenWin = startDuel(
      state,
      createInitialDuelMemory(),
      "oren",
      1,
      1000,
    );
    expect(finishDuel(orenLoss.memory, 8000).active?.outcome).toBe("lost");
    expect(finishDuel(orenWin.memory, 8000).active?.outcome).toBe("won");
    expect(orenWin.memory.active?.rivalTimeline).toEqual(
      orenLoss.memory.active?.rivalTimeline,
    );
    expect(orenWin.memory.active?.conditions).toEqual(
      orenLoss.memory.active?.conditions,
    );
    expect(orenWin.memory.active?.playerTimeline).not.toEqual(
      orenLoss.memory.active?.playerTimeline,
    );

    const sanaLoss = startDuel(
      poorSanaBuild(state),
      createInitialDuelMemory(),
      "sana",
      1,
      1000,
    );
    const sanaWin = startDuel(
      state,
      createInitialDuelMemory(),
      "sana",
      1,
      1000,
    );
    expect(finishDuel(sanaLoss.memory, 8000).active?.outcome).toBe("lost");
    expect(finishDuel(sanaWin.memory, 8000).active?.outcome).toBe("won");
    expect(sanaWin.memory.active?.rivalTimeline).toEqual(
      sanaLoss.memory.active?.rivalTimeline,
    );
    expect(sanaWin.memory.active?.rivalMetric).toBe(
      sanaLoss.memory.active?.rivalMetric,
    );
    expect(sanaWin.memory.active?.playerMetric).not.toBe(
      sanaLoss.memory.active?.playerMetric,
    );
  });

  it("keeps the rival fixed while first-clear prep improves only the player lane", () => {
    const state = createEstablishedScenarioState(25206);
    const plain = startDuel(state, clearedMemory(), "oren", 5, 1000);
    const prepared = startDuel(
      state,
      { ...clearedMemory(), rivalryPoints: 5 },
      "oren",
      5,
      1000,
    );
    expect(prepared.memory.active?.playerPrepBonus).toBeGreaterThan(
      plain.memory.active?.playerPrepBonus ?? 0,
    );
    expect(prepared.memory.active?.rivalTimeline).toEqual(
      plain.memory.active?.rivalTimeline,
    );
    expect(prepared.memory.active?.rivalMetric).toBe(
      plain.memory.active?.rivalMetric,
    );
    expect(prepared.memory.active?.conditions).toEqual(
      plain.memory.active?.conditions,
    );
  });
});
