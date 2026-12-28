import { describe, expect, it, vi } from "vitest";
import {
  createEstablishedScenarioState,
  createInitialState,
} from "../simulation/engine";
import { currentBuildSnapshot } from "../simulation/buildComparison";
import {
  createInitialDuelMemory,
  duelBuildBenchmark,
  duelAnalysis,
  duelAttemptFromResult,
  duelBuildCandidates,
  ivoBudgetProjection,
  duelLeadChanges,
  duelProgress,
  duelReplayPoint,
  duelStats,
  duelWhatIf,
  finishDuel,
  loadDuelMemory,
  startDuel,
  type DuelMemory,
} from "./rivalDuels";

function clearedMemory(): DuelMemory {
  return {
    ...createInitialDuelMemory(),
    wins: { oren: 5, sana: 5, ivo: 0, mara: 0 },
    clearedLevels: {
      oren: [1, 2, 3, 4, 5],
      sana: [1, 2, 3, 4, 5],
      ivo: [],
      mara: [],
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

function sanaEfficiencyState(
  state: ReturnType<typeof createEstablishedScenarioState>,
) {
  return {
    ...state,
    workloadId: "batch-classification" as const,
    ownedModuleIds: [
      ...state.ownedModuleIds,
      "precision-cleaner",
      "cup-bracket-replay",
      "trace-eval",
    ],
    slots: state.slots.map((slot) =>
      slot.slotId === "runtime"
        ? { ...slot, moduleId: "cup-bracket-replay" }
        : slot.slotId === "verify"
          ? { ...slot, moduleId: "trace-eval" }
          : slot.slotId === "prepare"
            ? { ...slot, moduleId: "precision-cleaner" }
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
    const result = finished.results[0]!;
    expect(duelAttemptFromResult(result)?.playerTimeline).toEqual(
      finished.active?.playerTimeline,
    );
    expect(duelStats(finished, "oren")).toMatchObject({
      wins: 1,
      losses: 0,
      ties: 0,
    });
  });

  it("replays recorded lanes and keeps What If read-only on the same contest", () => {
    const state = createEstablishedScenarioState(25501);
    const started = startDuel(
      state,
      createInitialDuelMemory(),
      "oren",
      1,
      1000,
    );
    expect(started.error).toBeNull();
    const finished = finishDuel(started.memory, 8000);
    const attempt = finished.active!;
    const early = duelReplayPoint(attempt, 0.25);
    const late = duelReplayPoint(attempt, 1);
    expect(early.elapsedSeconds).toBeLessThan(late.elapsedSeconds);
    expect(duelLeadChanges(attempt)).toHaveLength(0);
    expect(duelAnalysis(attempt).decisiveLead).toBe("You reached 20 first");
    expect(duelAnalysis(attempt).decisiveAtSeconds).toBe(
      attempt.playerDuration,
    );
    const recordedFailureTime = attempt.playerTimeline.reduce(
      (total, point, index, timeline) =>
        total +
        (point.success
          ? 0
          : point.elapsedSeconds - (timeline[index - 1]?.elapsedSeconds ?? 0)),
      0,
    );
    expect(duelAnalysis(attempt).playerFailureTime).toBeCloseTo(
      recordedFailureTime,
      4,
    );
    const before = JSON.stringify(finished);
    const whatIf = duelWhatIf(
      state,
      { ...finished, active: null },
      attempt,
      attempt.build,
    );
    expect(whatIf.error).toBeNull();
    expect(whatIf.attempt?.conditions).toEqual(attempt.conditions);
    expect(whatIf.attempt?.rivalTimeline).toEqual(attempt.rivalTimeline);
    expect(JSON.stringify(finished)).toBe(before);
    const laterWhatIf = duelWhatIf(
      state,
      { ...finished, active: null, rivalryPoints: 10 },
      attempt,
      attempt.build,
    );
    expect(laterWhatIf.attempt?.playerPrepBonus).toBe(attempt.playerPrepBonus);
    expect(
      duelWhatIf(
        state,
        { ...finished, active: null },
        { ...attempt, finishedAt: null, outcome: null },
        attempt.build,
      ).attempt,
    ).toBeNull();
    expect(duelAnalysis(attempt).playerFailures).toBeGreaterThanOrEqual(0);
  });

  it("keeps Sana accounting honest and exposes a legal quick tune", () => {
    const state = sanaEfficiencyState(createEstablishedScenarioState(25502));
    const started = startDuel(
      state,
      createInitialDuelMemory(),
      "sana",
      1,
      1000,
    );
    expect(started.error).toBeNull();
    const finished = finishDuel(started.memory, 8000);
    const attempt = finished.active!;
    const analysis = duelAnalysis(attempt);
    expect(attempt.playerAttempts).toBe(20);
    expect(attempt.rivalAttempts).toBe(20);
    expect(analysis.playerNet).toBeCloseTo(
      attempt.playerGross - attempt.playerCost,
      4,
    );
    expect(analysis.rivalNet).toBeCloseTo(
      attempt.rivalGross - attempt.rivalCost,
      4,
    );

    const candidates = duelBuildCandidates(state);
    const quickTune = candidates.find(
      (candidate) => candidate.id === "quick-tune",
    );
    expect(quickTune?.source).toBe("tweak");
    expect(quickTune?.build.computeAllocation).not.toBe(
      candidates.find((candidate) => candidate.id === "current")?.build
        .computeAllocation,
    );
    const before = JSON.stringify(finished);
    const whatIf = duelWhatIf(
      state,
      { ...finished, active: null },
      attempt,
      quickTune!.build,
    );
    expect(whatIf.error).toBeNull();
    expect(whatIf.attempt?.rival).toBe("sana");
    expect(whatIf.attempt?.level).toBe(1);
    expect(whatIf.attempt?.quote).toBe(attempt.quote);
    expect(whatIf.attempt?.conditions).toEqual(attempt.conditions);
    expect(whatIf.attempt?.rivalTimeline).toEqual(attempt.rivalTimeline);
    expect(JSON.stringify(finished)).toBe(before);
  });

  it("keeps compact rivalry records beyond the rotating recent history", () => {
    const stored = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => stored.get(key) ?? null,
        setItem: (key: string, value: string) => stored.set(key, value),
      },
    });
    try {
      const memory = createInitialDuelMemory();
      memory.stats = {
        oren: {
          wins: 75,
          losses: 12,
          ties: 3,
          currentStreak: 4,
          bestWinMargin: 91.25,
        },
        sana: {
          wins: 8,
          losses: 6,
          ties: 2,
          currentStreak: 1,
          bestWinMargin: 4.5,
        },
        ivo: {
          wins: 0,
          losses: 0,
          ties: 0,
          currentStreak: 0,
          bestWinMargin: null,
        },
        mara: {
          wins: 0,
          losses: 0,
          ties: 0,
          currentStreak: 0,
          bestWinMargin: null,
        },
      };
      stored.set("goldilocks-rival-duels-v1", JSON.stringify(memory));
      const loaded = loadDuelMemory();
      expect(duelStats(loaded, "oren")).toMatchObject({
        wins: 75,
        losses: 12,
        ties: 3,
        currentStreak: 4,
        bestWinMargin: 91.25,
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("plays Ivo's five independent budget brackets with real unlocks and trophies", () => {
    const state = createInitialState(25707);
    const base = currentBuildSnapshot(state);
    const budgetBuild = (level: number) => ({
      ...base,
      hardwareId: level === 5 ? "workstation-gpu" : "bedroom-cpu",
      slots: base.slots.map((slot) =>
        slot.slotId === "prepare"
          ? {
              ...slot,
              moduleId:
                level === 5
                  ? "context-packer"
                  : level === 3
                    ? "cup-bracket-replay"
                    : "basic-cleaner",
            }
          : slot.slotId === "runtime"
            ? {
                ...slot,
                moduleId:
                  level === 3
                    ? "smoke-check"
                    : level === 2 || level === 4 || level === 5
                      ? "cup-bracket-replay"
                      : "quantized-model",
              }
            : slot.slotId === "verify"
              ? {
                  ...slot,
                  moduleId:
                    level === 3 || level === 5 ? "trace-eval" : "smoke-check",
                }
              : slot.slotId === "sink"
                ? {
                    ...slot,
                    moduleId:
                      level === 5 ? "resilient-delivery" : "delivery-gate",
                  }
                : slot,
      ),
    });
    const before = JSON.stringify(state);
    let memory = createInitialDuelMemory();
    for (let level = 1; level <= 5; level += 1) {
      const build = budgetBuild(level);
      expect(
        ivoBudgetProjection(state, level as 1 | 2 | 3 | 4 | 5, build).eligible,
      ).toBe(true);
      const started = startDuel(
        state,
        memory,
        "ivo",
        level as 1 | 2 | 3 | 4 | 5,
        1000,
        build,
      );
      expect(started.error).toBeNull();
      expect(started.memory.active?.rival).toBe("ivo");
      const finished = finishDuel(started.memory, 8001);
      expect(finished.active?.outcome).toBe("won");
      memory = { ...finished, active: null };
    }
    expect(memory.clearedLevels.ivo).toEqual([1, 2, 3, 4, 5]);
    expect(memory.trophies.ivo).toBe(5);
    expect(memory.rivalryPoints).toBe(0);
    expect(JSON.stringify(state)).toBe(before);
  });

  it("keeps the neutral starter as an introduction, not an automatic clear", () => {
    const state = createInitialState(25713);
    const starter = currentBuildSnapshot(state);
    const unlocked: DuelMemory = {
      ...createInitialDuelMemory(),
      wins: { oren: 0, sana: 0, ivo: 4, mara: 0 },
      clearedLevels: { oren: [], sana: [], ivo: [1, 2, 3, 4], mara: [] },
      trophies: { oren: 0, sana: 0, ivo: 4, mara: 0 },
    };
    const intro = startDuel(state, unlocked, "ivo", 1, 1000, starter);
    expect(intro.error).toBeNull();
    expect(finishDuel(intro.memory, 8001).active?.outcome).toBe("won");
    for (const level of [3, 4] as const) {
      const started = startDuel(state, unlocked, "ivo", level, 1000, starter);
      expect(started.error).toBeNull();
      expect(finishDuel(started.memory, 8001).active?.outcome).toBe("lost");
    }
  });

  it("locks mixed Ivo workloads for What If and rejects budget boundaries", () => {
    const state = createInitialState(25708);
    const base = currentBuildSnapshot(state);
    const mixedBuild = {
      ...base,
      hardwareId: "workstation-gpu",
      slots: base.slots.map((slot) =>
        slot.slotId === "prepare"
          ? { ...slot, moduleId: "context-packer" }
          : slot.slotId === "runtime"
            ? { ...slot, moduleId: "cup-bracket-replay" }
            : slot.slotId === "verify"
              ? { ...slot, moduleId: "trace-eval" }
              : slot.slotId === "sink"
                ? { ...slot, moduleId: "resilient-delivery" }
                : slot,
      ),
    };
    const started = startDuel(
      state,
      {
        ...createInitialDuelMemory(),
        wins: { oren: 0, sana: 0, ivo: 4, mara: 0 },
        clearedLevels: { oren: [], sana: [], ivo: [1, 2, 3, 4], mara: [] },
        trophies: { oren: 0, sana: 0, ivo: 4, mara: 0 },
      },
      "ivo",
      5,
      1000,
      mixedBuild,
    );
    expect(started.error).toBeNull();
    const attempt = started.memory.active!;
    expect(
      new Set(attempt.conditions.map((condition) => condition.workloadId)),
    ).toEqual(
      new Set(["interactive-chat", "batch-classification", "long-document"]),
    );
    expect(attempt.quotes).toHaveLength(20);
    const finished = finishDuel(started.memory, 8001);
    const whatIf = duelWhatIf(
      state,
      { ...finished, active: null },
      finished.active!,
      mixedBuild,
    );
    expect(whatIf.error).toBeNull();
    expect(whatIf.attempt?.conditions).toEqual(attempt.conditions);
    expect(whatIf.attempt?.quotes).toEqual(attempt.quotes);

    const overspend = {
      ...mixedBuild,
      hardwareId: "workstation-gpu",
      slots: mixedBuild.slots.map((slot) =>
        slot.slotId === "prepare"
          ? { ...slot, moduleId: "breakthrough-context-engine" }
          : slot.slotId === "runtime"
            ? { ...slot, moduleId: "cup-bracket-replay" }
            : slot.slotId === "verify"
              ? { ...slot, moduleId: "cup-trace-harness" }
              : slot,
      ),
    };
    expect(ivoBudgetProjection(state, 1, overspend).eligible).toBe(false);
    expect(
      ivoBudgetProjection(state, 3, { ...mixedBuild, hardwareId: "used-gpu" })
        .eligible,
    ).toBe(false);
  });

  it("keeps Ivo on a neutral campaign-independent bench and counts real process slots", () => {
    const state = createInitialState(25710);
    const campaignChanged = structuredClone(state);
    campaignChanged.rngState = 999_999;
    campaignChanged.career.activeModelTierId = "kiln-13b";
    campaignChanged.career.quantization = "q8";
    campaignChanged.career.specialization = "freelance-specialist";
    campaignChanged.breakthroughs!.activeIds = [
      "adaptive-cooling",
      "experimental-overclocking",
      "self-optimization",
    ];
    campaignChanged.meta.challenges!.rewardPoints = 30;
    const build = currentBuildSnapshot(state);
    const baseline = ivoBudgetProjection(state, 1, build);
    const changed = ivoBudgetProjection(campaignChanged, 1, build);
    expect(changed.benchmark.metrics).toEqual(baseline.benchmark.metrics);
    expect(changed.workloadEstimates).toEqual(baseline.workloadEstimates);
    expect(changed.estimatedNet).toBe(baseline.estimatedNet);

    const expanded = {
      ...build,
      activeExpansionId: "workstation-expansion-i",
      slots: [
        ...build.slots.slice(0, -1),
        { slotId: "process-4", moduleId: "context-packer" },
        { slotId: "process-5", moduleId: null },
        { slotId: "process-6", moduleId: null },
        build.slots.at(-1)!,
      ],
    };
    const capped = ivoBudgetProjection(state, 4, expanded);
    expect(capped.processingModules).toBe(4);
    expect(capped.eligible).toBe(false);
    expect(capped.reason).toContain("4 processing modules / 3 max");
  });

  it("blocks guaranteed-failure loaners before an OOM build can score", () => {
    const state = createInitialState(25711);
    const build = {
      ...currentBuildSnapshot(state),
      slots: currentBuildSnapshot(state).slots.map((slot) =>
        slot.slotId === "runtime" ? { ...slot, moduleId: "full-model" } : slot,
      ),
    };
    const projection = ivoBudgetProjection(state, 1, build);
    expect(projection.benchmark.guaranteedFailure).toBe(true);
    expect(projection.benchmark.capacityFailure).toBe(true);
    expect(projection.workloadEstimates[0]?.gross).toBe(0);
    expect(projection.reason).toMatch(/OOM|Memory/);
    const started = startDuel(
      state,
      createInitialDuelMemory(),
      "ivo",
      1,
      1000,
      build,
    );
    expect(started.error).toMatch(/OOM|Memory/);
    expect(started.memory.active).toBeNull();
  });

  it("keeps Ivo's opponent and player baseline stable when campaign state changes", () => {
    const state = createInitialState(25712);
    const campaignChanged = structuredClone(state);
    campaignChanged.rngState = 123;
    campaignChanged.career.activeModelTierId = "kiln-13b";
    campaignChanged.career.quantization = "q8";
    campaignChanged.career.specialization = "product-specialist";
    campaignChanged.breakthroughs!.activeIds = ["experimental-overclocking"];
    campaignChanged.meta.challenges!.rewardPoints = 99;
    const memoryWithOrenSanaPrep = {
      ...createInitialDuelMemory(),
      rivalryPoints: 10,
    };
    const first = startDuel(state, memoryWithOrenSanaPrep, "ivo", 1, 1000);
    const second = startDuel(
      campaignChanged,
      memoryWithOrenSanaPrep,
      "ivo",
      1,
      1000,
      first.memory.active!.build,
    );
    expect(first.error).toBeNull();
    expect(second.error).toBeNull();
    expect(second.memory.active?.playerPrepBonus).toBe(0);
    expect(second.memory.active?.rivalBuild).toEqual(
      first.memory.active?.rivalBuild,
    );
    expect(second.memory.active?.rivalTimeline).toEqual(
      first.memory.active?.rivalTimeline,
    );
    expect(second.memory.active?.playerTimeline).toEqual(
      first.memory.active?.playerTimeline,
    );
    expect(second.memory.active?.conditions).toEqual(
      first.memory.active?.conditions,
    );
    expect(second.memory.active?.quotes).toEqual(first.memory.active?.quotes);
  });

  it("supports loss then tune without leaking a loaner part into campaign state", () => {
    const state = createInitialState(25709);
    const base = currentBuildSnapshot(state);
    const poorBuild = {
      ...base,
      hardwareId: "used-gpu",
      slots: base.slots.map((slot) =>
        slot.slotId === "source"
          ? { ...slot, moduleId: "request-buffer" }
          : slot.slotId === "prepare"
            ? { ...slot, moduleId: "basic-cleaner" }
            : slot.slotId === "runtime"
              ? { ...slot, moduleId: "batch-runtime" }
              : slot.slotId === "verify"
                ? { ...slot, moduleId: "robust-eval" }
                : slot.slotId === "sink"
                  ? { ...slot, moduleId: "fast-export" }
                  : slot,
      ),
    };
    const poor = startDuel(
      state,
      createInitialDuelMemory(),
      "ivo",
      1,
      1000,
      poorBuild,
    );
    expect(poor.error).toBeNull();
    const lost = finishDuel(poor.memory, 8001);
    expect(lost.active?.outcome).toBe("lost");
    const tuned = startDuel(
      state,
      { ...lost, active: null },
      "ivo",
      1,
      9000,
      base,
    );
    expect(tuned.error).toBeNull();
    expect(finishDuel(tuned.memory, 16001).active?.outcome).toBe("won");
    expect(state.ownedHardwareIds).not.toContain("workstation-gpu");
    expect(state.ownedModuleIds).not.toContain("breakthrough-context-engine");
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

  it("wins all ten levels sequentially with real eligible builds", () => {
    const state = createEstablishedScenarioState(25205);
    for (const rival of ["oren", "sana"] as const) {
      let memory = createInitialDuelMemory();
      const margins: number[] = [];
      const builds = new Set<string>();
      for (const level of [1, 2, 3, 4, 5] as const) {
        // Sana's final two rounds deliberately require a leaner owned build;
        // Oren's starter rig remains competitive but with a narrowing margin.
        const duelState =
          rival === "sana" && level >= 4 ? sanaEfficiencyState(state) : state;
        const selectedBuild = currentBuildSnapshot(duelState);
        expect(
          duelBuildBenchmark(duelState, rival, level, selectedBuild).eligible,
        ).toBe(true);
        const started = startDuel(
          duelState,
          memory,
          rival,
          level,
          1000,
          selectedBuild,
        );
        expect(started.error).toBeNull();
        const finished = finishDuel(started.memory, 8000);
        expect(finished.active?.outcome).toBe("won");
        expect(finished.clearedLevels[rival]).toContain(level);
        margins.push(finished.results.at(-1)?.margin ?? 0);
        builds.add(JSON.stringify(selectedBuild));
        memory = { ...finished, active: null };
      }
      expect(new Set(margins).size).toBeGreaterThan(1);
      if (rival === "sana") expect(builds.size).toBeGreaterThan(1);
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
    expect(prepared.memory.active?.playerPrepBonus).toBe(0.025);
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

  it("rounds a rematch quote once and recovers duplicate or invalid trophies", () => {
    const state = createInitialState(25207);
    const first = startDuel(state, createInitialDuelMemory(), "oren", 1, 1000);
    expect(first.error).toBeNull();
    const original = first.memory.active!;
    const finished = finishDuel(first.memory, 8000);
    const rematch = startDuel(
      state,
      { ...finished, active: null },
      "oren",
      1,
      9000,
      original.build,
      {
        quote: original.quote + 0.00004,
        conditions: original.conditions,
      },
    );
    expect(rematch.error).toBeNull();
    expect(rematch.memory.active?.quote).toBe(original.quote);
    expect(rematch.memory.active?.conditions).toEqual(original.conditions);

    const stored = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => stored.get(key) ?? null,
        setItem: (key: string, value: string) => stored.set(key, value),
      },
    });
    const storage = window.localStorage;
    try {
      storage.setItem(
        "goldilocks-rival-duels-v1",
        JSON.stringify({
          version: 1,
          wins: { oren: 5, sana: 2 },
          clearedLevels: { oren: [1, 1, 2], sana: [1, 1] },
          trophies: { oren: 5, sana: 2 },
          rivalryPoints: 3,
          results: [],
          active: null,
        }),
      );
      const normalized = loadDuelMemory();
      expect(normalized.clearedLevels).toEqual({
        oren: [1, 2],
        sana: [1],
        ivo: [],
        mara: [],
      });
      expect(normalized.wins).toEqual({ oren: 2, sana: 1, ivo: 0, mara: 0 });
      expect(normalized.trophies).toEqual({
        oren: 2,
        sana: 1,
        ivo: 0,
        mara: 0,
      });
      expect(normalized.rivalryPoints).toBe(3);

      storage.setItem(
        "goldilocks-rival-duels-v1",
        JSON.stringify({
          version: 1,
          wins: { oren: 6, sana: 0 },
          clearedLevels: { oren: [1, 2, 3, 4, 5], sana: [] },
          trophies: { oren: 6, sana: 0 },
          rivalryPoints: 6,
          results: [],
          active: null,
        }),
      );
      expect(loadDuelMemory()).toEqual(createInitialDuelMemory());

      storage.setItem("goldilocks-rival-duels-v1", JSON.stringify(finished));
      expect(loadDuelMemory().active?.outcome).toBe("won");

      const tampered = {
        ...finished,
        results: finished.results.map((result) => ({
          ...result,
          playerMetric: result.playerMetric + 1,
        })),
      };
      storage.setItem("goldilocks-rival-duels-v1", JSON.stringify(tampered));
      expect(loadDuelMemory().results).toHaveLength(0);
      expect(loadDuelMemory().active).toBeNull();

      storage.setItem(
        "goldilocks-rival-duels-v1",
        JSON.stringify({
          version: 1,
          wins: { oren: 2, sana: 0 },
          clearedLevels: { oren: [1, 3], sana: [] },
          trophies: { oren: 2, sana: 0 },
          rivalryPoints: 2,
          results: [],
          active: null,
        }),
      );
      expect(loadDuelMemory()).toEqual(createInitialDuelMemory());

      storage.setItem(
        "goldilocks-rival-duels-v1",
        JSON.stringify({
          version: 1,
          wins: { oren: 1, sana: 0 },
          clearedLevels: { oren: [1], sana: [] },
          trophies: { oren: 1, sana: 0 },
          rivalryPoints: 1,
          results: [],
          active: {
            ...original,
            finishedAt: 8000,
            outcome: "won",
          },
        }),
      );
      expect(loadDuelMemory().active).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("rejects semantic lane corruption for both rivals when resuming", () => {
    const stored = new Map<string, string>();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => stored.get(key) ?? null,
        setItem: (key: string, value: string) => stored.set(key, value),
      },
    });
    const corrupt = (
      memory: DuelMemory,
      lane: "playerTimeline" | "rivalTimeline",
    ) => {
      const attempt = memory.active!;
      const timeline = attempt[lane].map((point, index, points) =>
        index > 0 && point.successes > points[index - 1]!.successes
          ? { ...point, success: false }
          : point,
      );
      return {
        ...memory,
        active: { ...attempt, [lane]: timeline },
      };
    };
    try {
      const oren = startDuel(
        createInitialState(25208),
        createInitialDuelMemory(),
        "oren",
        1,
        1000,
      );
      expect(oren.error).toBeNull();
      stored.set(
        "goldilocks-rival-duels-v1",
        JSON.stringify(corrupt(oren.memory, "playerTimeline")),
      );
      expect(loadDuelMemory().active).toBeNull();

      const sanaState = sanaEfficiencyState(
        createEstablishedScenarioState(25209),
      );
      const sana = startDuel(
        sanaState,
        createInitialDuelMemory(),
        "sana",
        1,
        1000,
      );
      expect(sana.error).toBeNull();
      stored.set(
        "goldilocks-rival-duels-v1",
        JSON.stringify(corrupt(sana.memory, "rivalTimeline")),
      );
      expect(loadDuelMemory().active).toBeNull();
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
