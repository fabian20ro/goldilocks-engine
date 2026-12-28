import { describe, expect, it, vi } from "vitest";
import { createInitialState } from "../simulation/engine";
import { currentBuildSnapshot } from "../simulation/buildComparison";
import {
  createInitialDuelMemory,
  finishDuel,
  ivoBudgetProjection,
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

describe("round 257 Ivo adversarial boundaries", () => {
  it("rejects an Ivo result whose active and result snapshots forge the quote sequence", () => {
    const state = createInitialState(257_701);
    const started = startDuel(
      state,
      createInitialDuelMemory(),
      "ivo",
      1,
      1_000,
    );
    expect(started.error).toBeNull();
    const settled = finishDuel(started.memory, 8_001);
    expect(settled.active?.outcome).toBe("won");

    const tampered = structuredClone(settled);
    const forgedQuotes = [...tampered.active!.quotes!];
    forgedQuotes[7] = (forgedQuotes[7] ?? 0) + 50;
    tampered.active!.quotes = forgedQuotes;
    tampered.results[0]!.attempt = structuredClone(tampered.active!);

    withStorage((storage) => {
      storage.set(STORAGE_KEY, JSON.stringify(tampered));
      const loaded = loadDuelMemory();
      expect(loaded.active).toBeNull();
      expect(loaded.results).toHaveLength(0);
    });
  });

  it("rejects a persisted Ivo result whose build is guaranteed OOM", () => {
    const state = createInitialState(257_702);
    const safeBuild = currentBuildSnapshot(state);
    const oomBuild = {
      ...safeBuild,
      slots: safeBuild.slots.map((slot) =>
        slot.slotId === "runtime" ? { ...slot, moduleId: "full-model" } : slot,
      ),
    };
    expect(ivoBudgetProjection(state, 1, oomBuild).eligible).toBe(false);

    const started = startDuel(
      state,
      createInitialDuelMemory(),
      "ivo",
      1,
      1_000,
      safeBuild,
    );
    expect(started.error).toBeNull();
    const settled = finishDuel(started.memory, 8_001);
    expect(settled.active?.outcome).toBe("won");

    const tampered = structuredClone(settled);
    tampered.active!.build = oomBuild;
    tampered.results[0]!.build = oomBuild;
    tampered.results[0]!.attempt = structuredClone(tampered.active!);

    withStorage((storage) => {
      storage.set(STORAGE_KEY, JSON.stringify(tampered));
      const loaded = loadDuelMemory();
      expect(loaded.active).toBeNull();
      expect(loaded.results).toHaveLength(0);
    });
  });

  it("keeps the fixed Ivo contest stable when campaign demand and queue state change", () => {
    const state = createInitialState(257_703);
    const campaignChanged = {
      ...state,
      workloadDemand: state.workloadDemand.map((demand) =>
        demand.workloadId === "interactive-chat"
          ? { ...demand, level: 0.1, previousQuote: 0.2 }
          : demand,
      ),
      jobs: {
        ...state.jobs,
        activeTask: {
          id: "campaign-job",
          workloadId: "interactive-chat",
          lockedGrossQuote: 0.2,
          acceptedAtTick: 17,
          progress: 0.4,
        },
      },
    };
    const first = startDuel(state, createInitialDuelMemory(), "ivo", 1, 1_000);
    const second = startDuel(
      campaignChanged,
      createInitialDuelMemory(),
      "ivo",
      1,
      1_000,
      first.memory.active!.build,
    );
    expect(first.error).toBeNull();
    expect(second.error).toBeNull();
    expect(second.memory.active?.conditions).toEqual(
      first.memory.active?.conditions,
    );
    expect(second.memory.active?.quotes).toEqual(first.memory.active?.quotes);
    expect(second.memory.active?.playerTimeline).toEqual(
      first.memory.active?.playerTimeline,
    );
    expect(second.memory.active?.rivalTimeline).toEqual(
      first.memory.active?.rivalTimeline,
    );
  });

  it("counts the three starter process slots at the level-four expansion boundary", () => {
    const state = createInitialState(257_704);
    const starter = currentBuildSnapshot(state);
    const expanded = {
      ...starter,
      activeExpansionId: "workstation-expansion-i",
      slots: [
        ...starter.slots.slice(0, -1),
        { slotId: "process-4", moduleId: "context-packer" },
        { slotId: "process-5", moduleId: null },
        { slotId: "process-6", moduleId: null },
        starter.slots.at(-1)!,
      ],
    };
    const projection = ivoBudgetProjection(state, 4, expanded);
    expect(projection.processingModules).toBe(4);
    expect(projection.eligible).toBe(false);
    expect(projection.reason).toContain("4 processing modules / 3 max");
  });
});
