import { describe, expect, it } from "vitest";
import {
  CHAMPIONSHIP_ORDER,
  beginChampionshipStage,
  championshipCanChangeBuild,
  championshipCurrentStage,
  championshipMedalForScore,
  championshipRivalStagePoints,
  championshipScoreForOutcome,
  championshipStandings,
  championshipStageLevel,
  createInitialChampionshipMemory,
  recordChampionshipStage,
  startNextChampionshipSeason,
} from "./rivalChampionship";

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
});
