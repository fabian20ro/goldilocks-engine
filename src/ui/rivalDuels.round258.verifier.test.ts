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

function settledIvo() {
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
  return settled;
}

describe("round 258 verifier probes for Ivo persistence", () => {
  it("keeps a valid settled result when only the active pointer is cleared", () => {
    const persisted = { ...settledIvo(), active: null };

    withStorage((storage) => {
      storage.set(STORAGE_KEY, JSON.stringify(persisted));
      const loaded = loadDuelMemory();
      const attempt = duelAttemptFromResult(loaded.results[0]);
      expect(loaded.active).toBeNull();
      expect(attempt).not.toBeNull();
      expect(duelReplayPoint(attempt!, 1).player).toBeCloseTo(
        attempt!.playerMetric,
        4,
      );
    });
  });

  it("rejects a forged Ivo result snapshot even when no active pointer remains", () => {
    const persisted = { ...settledIvo(), active: null };
    const forged = structuredClone(persisted.results[0]!);
    forged.attempt!.playerSpend = (forged.attempt!.playerSpend ?? 0) + 1;
    persisted.results = [forged];

    withStorage((storage) => {
      storage.set(STORAGE_KEY, JSON.stringify(persisted));
      const loaded = loadDuelMemory();
      expect(loaded.results).toHaveLength(0);
      expect(loaded.active).toBeNull();
    });
  });

  it("rejects a persisted Ivo outcome inconsistent with the canonical lanes", () => {
    const persisted = structuredClone(settledIvo());
    const result = persisted.results[0]!;
    result.outcome = "lost";
    result.attempt!.outcome = "lost";
    persisted.active!.outcome = "lost";

    withStorage((storage) => {
      storage.set(STORAGE_KEY, JSON.stringify(persisted));
      const loaded = loadDuelMemory();
      expect(loaded.results).toHaveLength(0);
      expect(loaded.active).toBeNull();
    });
  });

  it("revalidates after a nested mutation instead of trusting an old cache entry", () => {
    const attempt = settledIvo().active!;
    expect(duelReplayPoint(attempt, 1).player).toBeCloseTo(
      attempt.playerMetric,
      4,
    );
    attempt.conditions[0]!.difficulty += 0.01;
    expect(duelReplayPoint(attempt, 1).player).toBe(0);
  });
});
