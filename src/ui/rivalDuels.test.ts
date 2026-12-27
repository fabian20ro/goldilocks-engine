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

describe("rival duels", () => {
  it("uses a real owned build and never mutates simulation state", () => {
    const state = createInitialState(25201);
    const before = JSON.stringify(state);
    const memory = createInitialDuelMemory();
    const projection = duelBuildBenchmark(state, "oren", 1);
    expect(projection.eligible).toBe(true);
    const started = startDuel(state, memory, "oren", 1, 1000);
    expect(started.error).toBeNull();
    expect(started.memory.active?.build.hardwareId).toBe(state.hardwareId);
    expect(JSON.stringify(state)).toBe(before);
  });

  it("animates both lanes and records a deterministic win or loss once", () => {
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
    const progress = duelProgress(attempt, 8001);
    expect(progress.done).toBe(true);
    expect(progress.player).toBeGreaterThan(0);
    expect(progress.rival).toBeGreaterThan(0);
    const finished = finishDuel(started.memory, 8001);
    expect(finished.active?.outcome).toMatch(/won|lost|tied/);
    const again = finishDuel(finished, 9000);
    expect(again.wins).toEqual(finished.wins);
    expect(again.trophies).toEqual(finished.trophies);
    expect(again.rivalryPoints).toBe(finished.rivalryPoints);
    expect(again.results).toHaveLength(1);
  });

  it("keeps locked content and malformed memory fail-closed", () => {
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
      },
    };
    expect(() => finishDuel(malformed, 8000)).not.toThrow();
  });

  it("supports a rematch without carrying live resources or queue state", () => {
    const state = createInitialState(25204);
    const first = startDuel(state, createInitialDuelMemory(), "oren", 1, 1000);
    const finished = finishDuel(first.memory, 8000);
    const rematchMemory = { ...finished, active: null };
    const second = startDuel(state, rematchMemory, "oren", 1, 9000);
    expect(second.error).toBeNull();
    expect(second.memory.active?.startedAt).toBe(9000);
    expect(second.memory.results).toHaveLength(1);
  });

  it("keeps all ten levels attainable and rewards a better owned build after a loss", () => {
    const state = createEstablishedScenarioState(25205);
    const clearedMemory: DuelMemory = {
      ...createInitialDuelMemory(),
      wins: { oren: 5, sana: 5 },
      clearedLevels: {
        oren: [1, 2, 3, 4, 5],
        sana: [1, 2, 3, 4, 5],
      },
      rivalryPoints: 10,
    };

    for (const rival of ["oren", "sana"] as const) {
      for (const level of [1, 2, 3, 4, 5] as const) {
        const started = startDuel(state, clearedMemory, rival, level, 1000);
        expect(started.error).toBeNull();
        expect(finishDuel(started.memory, 8000).active?.outcome).toMatch(
          /won|lost|tied/,
        );
      }
    }

    const currentBuild = startDuel(
      state,
      { ...clearedMemory, rivalryPoints: 0 },
      "sana",
      4,
      1000,
    );
    expect(finishDuel(currentBuild.memory, 8000).active?.outcome).toBe("lost");

    const upgraded = {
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
    const improved = startDuel(upgraded, clearedMemory, "sana", 4, 1000);
    expect(improved.error).toBeNull();
    expect(finishDuel(improved.memory, 8000).active?.outcome).toBe("won");
  });
});
