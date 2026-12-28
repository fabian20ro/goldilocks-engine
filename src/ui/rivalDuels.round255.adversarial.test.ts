import { describe, expect, it, vi } from "vitest";
import {
  createEstablishedScenarioState,
  createInitialState,
} from "../simulation/engine";
import { currentBuildSnapshot } from "../simulation/buildComparison";
import {
  createInitialDuelMemory,
  duelBuildBenchmark,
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

describe("round 255 duel adversarial boundaries", () => {
  it("rejects a finished active snapshot whose build no longer matches its result", () => {
    const started = startDuel(
      createInitialState(255_901),
      createInitialDuelMemory(),
      "oren",
      1,
      1_000,
    );
    expect(started.error).toBeNull();
    const finished = finishDuel(started.memory, 8_000);
    expect(finished.active?.outcome).toMatch(/won|lost|tied/);
    const active = finished.active!;
    const tampered = {
      ...finished,
      active: {
        ...active,
        build: {
          ...active.build,
          computeAllocation:
            active.build.computeAllocation === 100
              ? 99
              : active.build.computeAllocation + 1,
        },
      },
    };

    withStorage((storage) => {
      storage.set(STORAGE_KEY, JSON.stringify(tampered));
      expect(loadDuelMemory().active).toBeNull();
    });
  });

  it("does not start an Oren race that cannot reach twenty successes within the bounded simulation", () => {
    const base = createEstablishedScenarioState(255_902);
    const state = {
      ...base,
      hardwareId: "workstation-gpu",
      ownedHardwareIds: [...base.ownedHardwareIds, "workstation-gpu"],
      ownedExpansionIds: ["workstation-expansion-i"],
      memoryReserve: 0,
    };
    const selectedBuild = {
      ...currentBuildSnapshot(state),
      hardwareId: "workstation-gpu",
      activeExpansionId: "workstation-expansion-i",
      slots: [
        { slotId: "source", moduleId: "stream-intake" },
        { slotId: "prepare", moduleId: "context-packer" },
        { slotId: "runtime", moduleId: "batch-runtime" },
        { slotId: "verify", moduleId: "robust-eval" },
        { slotId: "process-4", moduleId: "full-model" },
        { slotId: "process-5", moduleId: "quantized-model" },
        { slotId: "process-6", moduleId: "smoke-check" },
        { slotId: "sink", moduleId: "fast-export" },
      ],
    };
    const projection = duelBuildBenchmark(state, "oren", 1, selectedBuild);
    expect(projection.eligible).toBe(true);
    expect(projection.benchmark.metrics?.reliability ?? 1).toBeLessThan(0.71);

    const started = startDuel(
      state,
      createInitialDuelMemory(),
      "oren",
      1,
      1_000,
      selectedBuild,
    );
    expect(started.error).not.toBeNull();
    expect(started.memory.active).toBeNull();
  });
});
