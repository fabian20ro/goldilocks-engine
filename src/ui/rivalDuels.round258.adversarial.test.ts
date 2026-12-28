import { describe, expect, it, vi } from "vitest";
import { createInitialState } from "../simulation/engine";
import { currentBuildSnapshot } from "../simulation/buildComparison";
import {
  createInitialDuelMemory,
  duelAttemptFromResult,
  duelReplayPoint,
  finishDuel,
  loadDuelMemory,
  startDuel,
} from "./rivalDuels";

const STORAGE_KEY = "goldilocks-rival-duels-v1";

function withStorage(run: (storage: Map<string, string>) => void): void {
  const storage = new Map<string, string>();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
    },
  });
  try {
    run(storage);
  } finally {
    vi.unstubAllGlobals();
  }
}

describe("round 258 Ivo canonical contest boundaries", () => {
  it("keeps a valid settled save available to load and replay", () => {
    const state = createInitialState(258_901);
    const started = startDuel(
      state,
      createInitialDuelMemory(),
      "ivo",
      1,
      1_000,
      currentBuildSnapshot(state),
    );
    expect(started.error).toBeNull();
    const settled = finishDuel(started.memory, 8_001);
    expect(settled.active?.outcome).toBe("won");

    withStorage((storage) => {
      storage.set(STORAGE_KEY, JSON.stringify(settled));
      const loaded = loadDuelMemory();
      const result = loaded.results[0];
      const attempt = duelAttemptFromResult(result);
      expect(loaded.active?.outcome).toBe("won");
      expect(attempt).not.toBeNull();
      expect(duelReplayPoint(attempt!, 1).player).toBeCloseTo(
        attempt!.playerMetric,
        4,
      );
      attempt!.playerMetric += 1;
      expect(duelReplayPoint(attempt!, 1).player).toBe(0);
    });
  });

  it("rejects a persisted Ivo snapshot whose lane no longer matches the canonical simulation", () => {
    const state = createInitialState(258_902);
    const started = startDuel(
      state,
      createInitialDuelMemory(),
      "ivo",
      1,
      1_000,
    );
    expect(started.error).toBeNull();
    const settled = finishDuel(started.memory, 8_001);
    const tampered = structuredClone(settled);
    const active = tampered.active!;
    const forged = {
      ...active,
      playerTimeline: active.playerTimeline.map((point, index) =>
        index === 0
          ? { ...point, gross: point.gross + 1, net: point.net + 1 }
          : point,
      ),
    };
    expect(duelReplayPoint(forged, 1).player).toBe(0);
    tampered.active = forged;
    tampered.results[0]!.attempt = structuredClone(forged);

    withStorage((storage) => {
      storage.set(STORAGE_KEY, JSON.stringify(tampered));
      const loaded = loadDuelMemory();
      expect(loaded.active).toBeNull();
      expect(loaded.results).toHaveLength(0);
    });
  });

  it("rejects a rematch that tries to replace the fixed Ivo conditions or quotes", () => {
    const state = createInitialState(258_903);
    const source = startDuel(state, createInitialDuelMemory(), "ivo", 1, 1_000);
    expect(source.error).toBeNull();
    const attempt = source.memory.active!;
    const conditions = attempt.conditions.map((condition, index) =>
      index === 0
        ? { ...condition, difficulty: condition.difficulty + 0.01 }
        : condition,
    );
    const quotes = attempt.quotes!.map((quote, index) =>
      index === 7 ? quote + 50 : quote,
    );
    const rejected = startDuel(
      state,
      createInitialDuelMemory(),
      "ivo",
      1,
      1_000,
      attempt.build,
      {
        quote: attempt.quote,
        conditions,
        playerPrepBonus: 0,
        budget: attempt.budget,
        constraintKind: attempt.constraintKind,
        rivalBuild: attempt.rivalBuild,
        rivalSpend: attempt.rivalSpend,
        quotes,
      },
    );
    expect(rejected.error).not.toBeNull();
    expect(rejected.memory.active).toBeNull();
  });
});
