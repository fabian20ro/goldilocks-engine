import { describe, expect, it } from "vitest";
import { createEstablishedScenarioState } from "../simulation/engine";
import { currentBuildSnapshot } from "../simulation/buildComparison";
import {
  CHAMPIONSHIP_ORDER,
  beginChampionshipStage,
  championshipCanChangeBuild,
  championshipCurrentStage,
  championshipConfigChangeLimit,
  championshipModifierIds,
  championshipSeasonCalendar,
  championshipSeasonEffects,
  championshipScoreForStage,
  championshipMedalForScore,
  championshipDebrief,
  championshipForecastPlan,
  championshipOdds,
  championshipRivalStagePoints,
  championshipScoreForOutcome,
  championshipStandings,
  championshipStageLevel,
  createInitialChampionshipMemory,
  recordChampionshipStage,
  startNextChampionshipSeason,
} from "./rivalChampionship";
import {
  createInitialDuelMemory,
  duelBuildCandidates,
  finishDuel,
  startDuel,
} from "./rivalDuels";

describe("rival championship", () => {
  it("keeps four stages in order and spends only two build changes", () => {
    let memory = createInitialChampionshipMemory();
    expect(championshipCurrentStage(memory)).toBe(0);
    expect(championshipCanChangeBuild(memory, "build-a").allowed).toBe(true);
    memory = beginChampionshipStage(memory, 0, "build-a", "a").memory;
    memory = recordChampionshipStage(memory, {
      stage: 0,
      rival: "oren",
      level: 1,
      outcome: "won",
      points: 3,
      margin: 0.4,
      buildId: "build-a",
      buildSignature: "a",
      changedBuild: false,
      finishedAt: 10,
    });
    memory = beginChampionshipStage(memory, 1, "build-b", "b").memory;
    expect(memory.configChangesUsed).toBe(1);
    memory = recordChampionshipStage(memory, {
      stage: 1,
      rival: "sana",
      level: 1,
      outcome: "lost",
      points: 0,
      margin: -1,
      buildId: "build-b",
      buildSignature: "b",
      changedBuild: true,
      finishedAt: 20,
    });
    memory = beginChampionshipStage(memory, 2, "build-c", "c").memory;
    expect(memory.configChangesUsed).toBe(2);
    memory = recordChampionshipStage(memory, {
      stage: 2,
      rival: "ivo",
      level: 1,
      outcome: "won",
      points: 3,
      margin: 0.8,
      buildId: "build-c",
      buildSignature: "c",
      changedBuild: true,
      finishedAt: 30,
    });
    expect(beginChampionshipStage(memory, 3, "build-d", "d").error).toContain(
      "No configuration changes",
    );
  });

  it("awards persistent medals and permits a harder next season", () => {
    let memory = createInitialChampionshipMemory();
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
        level: 1,
        outcome: "won",
        points: championshipScoreForOutcome("won"),
        margin: 1,
        buildId: "same",
        buildSignature: "same",
        changedBuild: false,
        finishedAt: stage + 1,
      });
    }
    expect(memory.status).toBe("complete");
    expect(memory.seasons[0]?.medal).toBe("platinum");
    expect(memory.bestScore).toBe(12);
    memory = startNextChampionshipSeason(memory);
    expect(memory.season).toBe(2);
    expect(memory.stageResults).toEqual([]);
    expect(championshipStageLevel(memory.season)).toBe(2);
  });

  it("keeps standings honest when one stage is sacrificed", () => {
    let memory = createInitialChampionshipMemory();
    memory = beginChampionshipStage(memory, 0, "same", "same").memory;
    memory = recordChampionshipStage(memory, {
      stage: 0,
      rival: "oren",
      level: 1,
      outcome: "lost",
      points: 0,
      margin: -1,
      buildId: "same",
      buildSignature: "same",
      changedBuild: false,
      finishedAt: 1,
    });
    const standings = championshipStandings(memory);
    expect(standings[0]).toMatchObject({ id: "oren", points: 3, rank: 1 });
    expect(standings.find((item) => item.id === "player")).toMatchObject({
      points: 0,
      rank: 5,
    });
    expect(championshipMedalForScore(3)).toBe("bronze");
    expect(championshipMedalForScore(6)).toBe("silver");
    expect(championshipMedalForScore(9)).toBe("gold");
    expect(championshipMedalForScore(12)).toBe("platinum");
  });

  it("does not grant a medal below the bronze threshold", () => {
    let memory = createInitialChampionshipMemory();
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
        level: 1,
        outcome: "lost",
        points: 0,
        margin: -1,
        buildId: "same",
        buildSignature: "same",
        changedBuild: false,
        finishedAt: stage + 1,
      });
    }
    expect(memory.seasons[0]?.medal).toBeNull();
    expect(memory.seasons[0]?.reward).toContain("No medal");
  });

  it("keeps parallel standings competitive and resolves ties honestly", () => {
    let memory = createInitialChampionshipMemory();
    const outcomes = ["won", "lost", "tied", "lost"] as const;
    for (const [stage, rival] of [
      [0, "oren"],
      [1, "sana"],
      [2, "ivo"],
      [3, "mara"],
    ] as const) {
      memory = beginChampionshipStage(memory, stage, "same", "same").memory;
      const outcome = outcomes[stage]!;
      memory = recordChampionshipStage(memory, {
        stage,
        rival,
        level: 1,
        outcome,
        points: championshipScoreForOutcome(outcome),
        margin: outcome === "lost" ? -1 : 0,
        buildId: "same",
        buildSignature: "same",
        changedBuild: false,
        finishedAt: stage + 1,
      });
    }
    const standings = championshipStandings(memory);
    expect(standings.find((item) => item.id === "player")).toMatchObject({
      points: 4,
    });
    expect(
      standings.find((item) => item.id === "player")!.rank,
    ).toBeGreaterThan(1);
    expect(
      championshipStandings(createInitialChampionshipMemory()).every(
        (item) => item.rank === 1,
      ),
    ).toBe(true);
    for (const rival of ["oren", "sana", "ivo", "mara"] as const) {
      expect(
        Math.max(
          ...[0, 1, 2, 3].map((stage) =>
            championshipRivalStagePoints(1, stage, rival),
          ),
        ),
      ).toBe(3);
      const perfectSeason = CHAMPIONSHIP_ORDER.indexOf(rival) + 1;
      expect(
        [0, 1, 2, 3].every(
          (stage) =>
            championshipRivalStagePoints(perfectSeason, stage, rival) === 3,
        ),
      ).toBe(true);
      expect(
        [0, 1, 2, 3].reduce(
          (total, stage) =>
            total + championshipRivalStagePoints(perfectSeason, stage, rival),
          0,
        ),
      ).toBe(12);
    }
  });

  it("keeps earned crests after season rollover", () => {
    let memory = createInitialChampionshipMemory();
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
        level: 1,
        outcome: "won",
        points: 3,
        margin: 1,
        buildId: "same",
        buildSignature: "same",
        changedBuild: false,
        finishedAt: stage + 1,
      });
    }
    expect(memory.collectedCrests).toEqual(["platinum"]);
    expect(startNextChampionshipSeason(memory).collectedCrests).toEqual([
      "platinum",
    ]);
  });

  it("forecasts through the same four duel lanes without changing campaign state", () => {
    const state = createEstablishedScenarioState(26301);
    const build = currentBuildSnapshot(state);
    const memory = createInitialChampionshipMemory();
    const forecast = championshipForecastPlan(
      state,
      memory,
      ["current", "current", "current", "current"],
      [build, build, build, build],
    );
    expect(forecast.stages).toHaveLength(4);
    expect(forecast.stages.every((stage) => stage.attempt !== null)).toBe(true);
    expect(forecast.stages.every((stage) => stage.outcome !== null)).toBe(true);
    expect(forecast.changesUsed).toBe(0);
    expect(forecast.feasible).toBe(true);
    expect(state.resources.money).toBe(
      createEstablishedScenarioState(26301).resources.money,
    );
    const seasonedDuels = createInitialDuelMemory();
    seasonedDuels.rivalryPoints = 10;
    const seasonedForecast = championshipForecastPlan(
      state,
      memory,
      ["current", "current", "current", "current"],
      [build, build, build, build],
      seasonedDuels,
    );
    expect(seasonedForecast.stages[0]?.attempt?.playerPrepBonus).toBe(0.05);
  });

  it("exposes deterministic first-place paths without probability claims", () => {
    const memory = createInitialChampionshipMemory();
    const odds = championshipOdds(memory);
    expect(odds.remaining).toBe(4);
    expect(odds.sharedFirst).not.toBeNull();
    expect(odds.outrightFirst).not.toBeNull();
    expect(odds.sharedFirst).toHaveLength(4);
    expect(odds.outrightFirst).toHaveLength(4);
  });

  it("finds a feasible debrief alternative or reports an honest fallback", () => {
    const state = createEstablishedScenarioState(26302);
    let memory = createInitialChampionshipMemory();
    for (const [stage, rival] of CHAMPIONSHIP_ORDER.entries()) {
      memory = beginChampionshipStage(memory, stage, "current", "same").memory;
      memory = recordChampionshipStage(memory, {
        stage,
        rival,
        level: 1,
        outcome: "lost",
        points: 0,
        margin: -1,
        buildId: "current",
        buildSignature: "same",
        changedBuild: false,
        finishedAt: stage + 1,
      });
    }
    const debrief = championshipDebrief(
      state,
      memory,
      duelBuildCandidates(state),
    );
    expect(debrief.lostPoints).toBe(12);
    expect(debrief.missedStages).toBe(4);
    expect(debrief.alternative !== null || debrief.fallback !== null).toBe(
      true,
    );
  });

  it("rotates dynamic seasons after the five readable intro seasons", () => {
    expect(championshipModifierIds(5)).toEqual([]);
    expect(championshipModifierIds(6)).toEqual(["energy-crisis"]);
    expect(championshipModifierIds(7)).toEqual(["hardware-shortage"]);
    expect(championshipModifierIds(8)).toEqual(["overclock-festival"]);
    expect(championshipModifierIds(9)).toEqual(["ironman"]);
    expect(championshipModifierIds(10)).toEqual(["high-stakes"]);
    expect(championshipModifierIds(11)).toEqual(["unstable-network"]);
    expect(championshipModifierIds(12)).toHaveLength(2);
    expect(championshipConfigChangeLimit(9)).toBe(1);
    expect(championshipConfigChangeLimit(10)).toBe(2);
    const calendar = championshipSeasonCalendar(5);
    expect(calendar.map((entry) => entry.season)).toEqual([5, 6, 7, 8]);
    expect(calendar[1]?.modifiers[0]?.name).toBe("Energy Crisis");
  });

  it("applies energy and overclock effects to the real duel lane", () => {
    const state = createEstablishedScenarioState(26303);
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
    expect(base.error).toBeNull();
    expect(energy.error).toBeNull();
    expect(overclock.error).toBeNull();
    expect(energy.memory.active!.playerCost).toBeGreaterThan(
      base.memory.active!.playerCost,
    );
    expect(overclock.memory.active!.playerRate).toBeGreaterThan(
      base.memory.active!.playerRate,
    );
    expect(overclock.memory.active!.seasonEffects?.ids).toEqual([
      "overclock-festival",
    ]);
    expect(finishDuel(energy.memory, 7001).active?.outcome).not.toBeNull();
  });

  it("keeps high stakes scoring and dynamic mastery permanent", () => {
    expect(championshipScoreForStage(10, 3, "won")).toBe(6);
    expect(championshipScoreForStage(10, 2, "won")).toBe(3);
    let memory = { ...createInitialChampionshipMemory(), season: 10 };
    for (const [stage, rival] of CHAMPIONSHIP_ORDER.entries()) {
      memory = beginChampionshipStage(memory, stage, "same", "same").memory;
      memory = recordChampionshipStage(memory, {
        stage,
        rival,
        level: 5,
        outcome: "won",
        points: 3,
        margin: 1,
        buildId: "same",
        buildSignature: "same",
        changedBuild: false,
        finishedAt: stage + 1,
      });
    }
    expect(memory.status).toBe("complete");
    expect(memory.seasons.at(-1)?.score).toBe(15);
    expect(memory.seasons.at(-1)?.modifierIds).toEqual(["high-stakes"]);
    expect(memory.mastery?.[0]).toMatchObject({
      id: "high-stakes",
      clears: 1,
      lastSeason: 10,
    });
    expect(memory.mastery?.[0]?.reward).toContain("permanent mastery");
  });

  it("keeps legacy high-stakes standings and debrief on the classic score table", () => {
    const state = createEstablishedScenarioState(26711);
    const outcomes = ["won", "won", "won", "lost"] as const;
    const stages = outcomes.map((outcome, stage) => ({
      season: 10,
      stage,
      rival: CHAMPIONSHIP_ORDER[stage]!,
      level: 5 as const,
      outcome,
      points: championshipScoreForOutcome(outcome),
      margin: outcome === "lost" ? -1 : 1,
      buildId: "legacy",
      buildSignature: "legacy",
      changedBuild: false,
      finishedAt: stage + 1,
    }));
    const memory = {
      ...createInitialChampionshipMemory(),
      season: 10,
      status: "complete" as const,
      stageResults: stages,
      seasons: [
        {
          season: 10,
          score: 9,
          medal: "gold" as const,
          reward: "Gold crest · champion archive",
          completedAt: 4,
          stages,
        },
      ],
      bestScore: 9,
    };

    expect(
      championshipStandings(memory).find((standing) => standing.id === "player")
        ?.points,
    ).toBe(9);
    expect(
      championshipDebrief(state, memory, [], createInitialDuelMemory()),
    ).toMatchObject({ lostPoints: 3, missedStages: 1 });

    let seasonal = {
      ...createInitialChampionshipMemory(),
      season: 10,
    };
    for (const [stage, rival] of CHAMPIONSHIP_ORDER.entries()) {
      seasonal = beginChampionshipStage(
        seasonal,
        stage,
        "current",
        "current",
      ).memory;
      seasonal = recordChampionshipStage(seasonal, {
        stage,
        rival,
        level: 5,
        outcome: outcomes[stage]!,
        points: championshipScoreForOutcome(outcomes[stage]!),
        margin: outcomes[stage] === "lost" ? -1 : 1,
        buildId: "current",
        buildSignature: "current",
        changedBuild: false,
        finishedAt: stage + 10,
      });
    }
    expect(seasonal.stageResults.at(-1)?.modifierIds).toEqual(["high-stakes"]);
    expect(
      championshipDebrief(state, seasonal, [], createInitialDuelMemory()),
    ).toMatchObject({ lostPoints: 6, missedStages: 1 });

    const interrupted = {
      ...createInitialChampionshipMemory(),
      season: 10,
      stageResults: [stages[3]!],
    };
    expect(
      championshipStandings(interrupted).find(
        (standing) => standing.id === "mara",
      )?.points,
    ).toBe(6);
  });

  it("keeps every planner projection on the active season-effects contract", () => {
    const state = createEstablishedScenarioState(26712);
    const build = currentBuildSnapshot(state);
    const memory = { ...createInitialChampionshipMemory(), season: 6 };
    const forecast = championshipForecastPlan(
      state,
      memory,
      ["current", "current", "current", "current"],
      [build, build, build, build],
    );
    expect(
      forecast.stages
        .filter((stage) => stage.attempt !== null)
        .map((stage) => stage.attempt?.seasonEffects?.ids),
    ).toEqual([["energy-crisis"], ["energy-crisis"]]);
    expect(
      championshipOdds({ ...memory, season: 10, stageResults: [] }),
    ).toMatchObject({
      sharedPoints: 12,
      outrightPoints: 13,
    });
  });

  it("keeps planner forecasts on the same season effect contract", () => {
    const state = createEstablishedScenarioState(26304);
    const build = currentBuildSnapshot(state);
    const memory = { ...createInitialChampionshipMemory(), season: 6 };
    const forecast = championshipForecastPlan(
      state,
      memory,
      ["current", "current", "current", "current"],
      [build, build, build, build],
    );
    expect(forecast.stages[0]?.attempt?.seasonEffects?.ids).toEqual([
      "energy-crisis",
    ]);
    expect(forecast.stages.every((stage) => stage.level === 5)).toBe(true);
  });
});
