import { describe, expect, it, vi } from "vitest";
import { createInitialState } from "../simulation/engine";
import { currentBuildSnapshot } from "../simulation/buildComparison";
import {
  createInitialDuelMemory,
  duelWhatIf,
  finishDuel,
  loadDuelMemory,
  startDuel,
  type DuelMemory,
} from "./rivalDuels";
import { MARA_POLICIES, maraConditions, maraRule } from "./maraDuels";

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

function clearedMaraMemory(): DuelMemory {
  return {
    ...createInitialDuelMemory(),
    wins: { oren: 0, sana: 0, ivo: 0, mara: 4 },
    clearedLevels: { oren: [], sana: [], ivo: [], mara: [1, 2, 3, 4] },
    trophies: { oren: 0, sana: 0, ivo: 0, mara: 4 },
  } as DuelMemory;
}

function settledMara() {
  const state = createInitialState(259_901);
  state.ownedHardwareIds = [...state.ownedHardwareIds, "workstation-gpu"];
  state.ownedModuleIds = [
    ...state.ownedModuleIds,
    "precision-cleaner",
    "efficient-runtime",
  ];
  state.unlockedWorkloadIds = [
    ...new Set([
      ...state.unlockedWorkloadIds,
      "batch-classification",
      "long-document",
    ]),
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
  const memory = clearedMaraMemory();
  const started = startDuel(state, memory, "mara", 5, 1_000, build, {
    quote: maraRule(5).quote,
    conditions: maraConditions(5),
    maraPolicy: MARA_POLICIES[0],
    maraRuleId: maraRule(5).id,
  });
  expect(started.error).toBeNull();
  const settled = finishDuel(started.memory, 8_001);
  expect(settled.active?.outcome).toMatch(/won|lost|tied/);
  return { state, settled };
}

describe("round 259 verifier probes for Mara reliability duels", () => {
  it("keeps What If and Revenge projections read-only and contest-locked", () => {
    const { state, settled } = settledMara();
    const attempt = settled.active!;
    const beforeState = JSON.stringify(state);
    const beforeMemory = JSON.stringify(settled);
    const projected = duelWhatIf(
      state,
      { ...settled, active: null },
      attempt,
      attempt.build,
      { retries: 2, verification: "strict" },
    );
    expect(projected.error).toBeNull();
    expect(projected.attempt?.conditions).toEqual(attempt.conditions);
    expect(projected.attempt?.quote).toBe(attempt.quote);
    expect(projected.attempt?.rivalTimeline).toEqual(attempt.rivalTimeline);
    expect(JSON.stringify(state)).toBe(beforeState);
    expect(JSON.stringify(settled)).toBe(beforeMemory);
  });

  it("rejects shape-valid Mara records that drift from canonical conditions or policy", () => {
    const { settled } = settledMara();
    const tampered = structuredClone(settled);
    const active = tampered.active!;
    active.conditions = active.conditions.map((condition, index) =>
      index === 3
        ? { ...condition, difficulty: condition.difficulty + 0.001 }
        : condition,
    );
    active.maraPolicy = { retries: 2, verification: "strict" };
    tampered.results[0]!.conditions = active.conditions;
    tampered.results[0]!.quote = active.quote;
    tampered.results[0]!.attempt = structuredClone(active);

    withStorage((storage) => {
      storage.set(STORAGE_KEY, JSON.stringify(tampered));
      const loaded = loadDuelMemory();
      expect(loaded.active).toBeNull();
      expect(loaded.results).toHaveLength(0);
    });
  });

  it("rejects forged failure evidence even when the result pair is copied together", () => {
    const { settled } = settledMara();
    const tampered = structuredClone(settled);
    const active = tampered.active!;
    const first = active.maraPlayerFailures?.[0];
    expect(first).toBeDefined();
    first!.elapsedSeconds += 0.5;
    tampered.results[0]!.attempt = structuredClone(active);

    withStorage((storage) => {
      storage.set(STORAGE_KEY, JSON.stringify(tampered));
      const loaded = loadDuelMemory();
      expect(loaded.active).toBeNull();
      expect(loaded.results).toHaveLength(0);
    });
  });
});
