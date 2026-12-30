import { describe, expect, it } from "vitest";
import { createEstablishedScenarioState } from "../simulation/engine";
import { currentBuildSnapshot } from "../simulation/buildComparison";
import {
  beginChampionshipStage,
  championshipForecastPlan,
  championshipDebrief,
  championshipSeasonEffects,
  createInitialChampionshipMemory,
  championshipScoreForStage,
  recordChampionshipStage,
} from "./rivalChampionship";
import {
  createInitialDuelMemory,
  duelWhatIf,
  finishDuel,
  startDuel,
} from "./rivalDuels";

describe("round 266 Dynamic Seasons independent lane checks", () => {
  it("applies each named modifier to the real duel lane", () => {
    const state = createEstablishedScenarioState(26612);
    const build = currentBuildSnapshot(state);
    const base = startDuel(
      state,
      createInitialDuelMemory(),
      "oren",
      1,
      0,
      build,
      { championship: true },
    );
    const energy = startDuel(
      state,
      createInitialDuelMemory(),
      "oren",
      1,
      0,
      build,
      { championship: true, seasonEffects: championshipSeasonEffects(6) },
    );
    const overclock = startDuel(
      state,
      createInitialDuelMemory(),
      "oren",
      1,
      0,
      build,
      { championship: true, seasonEffects: championshipSeasonEffects(8) },
    );
    const network = startDuel(
      state,
      createInitialDuelMemory(),
      "sana",
      1,
      0,
      build,
      { championship: true, seasonEffects: championshipSeasonEffects(11) },
    );
    expect(base.error).toBeNull();
    expect(energy.error).toBeNull();
    expect(overclock.error).toBeNull();
    expect(network.error).toBeNull();
    expect(energy.memory.active!.playerCost).toBeGreaterThan(
      base.memory.active!.playerCost,
    );
    expect(overclock.memory.active!.playerRate).toBeGreaterThan(
      base.memory.active!.playerRate,
    );
    expect(overclock.memory.active!.playerReliability).toBeLessThan(
      base.memory.active!.playerReliability,
    );
    expect(network.memory.active!.playerDuration).toBeGreaterThan(
      base.memory.active!.playerDuration,
    );
    expect(energy.memory.active!.seasonEffects?.ids).toEqual(["energy-crisis"]);
    expect(network.memory.active!.seasonEffects?.ids).toEqual([
      "unstable-network",
    ]);
  });

  it("keeps hardware shortage, Ironman, High Stakes, and combinations exact", () => {
    const state = createEstablishedScenarioState(26613);
    const build = currentBuildSnapshot(state);
    const normal = startDuel(
      state,
      createInitialDuelMemory(),
      "ivo",
      1,
      0,
      build,
      { championship: true },
    );
    const shortage = startDuel(
      state,
      createInitialDuelMemory(),
      "ivo",
      1,
      0,
      build,
      { championship: true, seasonEffects: championshipSeasonEffects(7) },
    );
    expect(normal.error).toBeNull();
    expect(shortage.error).toBeNull();
    expect(shortage.memory.active!.budget).toBe(
      Number((normal.memory.active!.budget! * 0.7).toFixed(2)),
    );
    expect(championshipScoreForStage(10, 3, "won")).toBe(6);
    expect(championshipSeasonEffects(9)?.ids).toEqual(["ironman"]);
    expect(championshipSeasonEffects(12)?.ids).toEqual([
      "energy-crisis",
      "overclock-festival",
    ]);
  });

  it("keeps planner forecasts on the same dynamic attempt contract", () => {
    const state = createEstablishedScenarioState(26614);
    const build = currentBuildSnapshot(state);
    const memory = { ...createInitialChampionshipMemory(), season: 12 };
    const forecast = championshipForecastPlan(
      state,
      memory,
      ["current", "current", "current", "current"],
      [build, build, build, build],
    );
    expect(forecast.stages[0]?.attempt?.seasonEffects?.ids).toEqual([
      "energy-crisis",
      "overclock-festival",
    ]);
    expect(forecast.stages.every((stage) => stage.level === 5)).toBe(true);
  });

  it("allows What If to reuse a finished dynamic championship attempt", () => {
    const state = createEstablishedScenarioState(26615);
    const build = currentBuildSnapshot(state);
    const duelMemory = createInitialDuelMemory();
    const started = startDuel(state, duelMemory, "oren", 5, 0, build, {
      championship: true,
      seasonEffects: championshipSeasonEffects(6),
    });
    expect(started.error).toBeNull();
    const finished = finishDuel(started.memory, 7001);
    const attempt = finished.active!;
    expect(attempt.outcome).not.toBeNull();
    const whatIf = duelWhatIf(state, finished, attempt, build);
    expect(whatIf.error).toBeNull();
    expect(whatIf.attempt?.seasonEffects?.ids).toEqual(["energy-crisis"]);
  });

  it("counts all doubled High Stakes finale points in the debrief", () => {
    const state = createEstablishedScenarioState(26616);
    let memory = { ...createInitialChampionshipMemory(), season: 10 };
    for (const [stage, rival] of [
      [0, "oren"],
      [1, "sana"],
      [2, "ivo"],
      [3, "mara"],
    ] as const) {
      memory = beginChampionshipStage(memory, stage, "same", "same").memory;
      memory = recordChampionshipStage(memory, {
        stage,
        rival,
        level: 5,
        outcome: stage === 3 ? "lost" : "won",
        points: stage === 3 ? 0 : 3,
        margin: stage === 3 ? -1 : 1,
        buildId: "same",
        buildSignature: "same",
        changedBuild: false,
        finishedAt: stage + 1,
      });
    }
    const debrief = championshipDebrief(state, memory, []);
    expect(debrief.lostPoints).toBe(6);
  });
});
