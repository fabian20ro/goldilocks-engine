import { describe, expect, it } from "vitest";
import { createEstablishedScenarioState } from "../simulation/engine";
import { currentBuildSnapshot } from "../simulation/buildComparison";
import {
  CHAMPIONSHIP_ORDER,
  championshipDebrief,
  championshipForecastPlan,
  createInitialChampionshipMemory,
} from "./rivalChampionship";
import {
  DUEL_RACE_SECONDS,
  createInitialDuelMemory,
  duelBuildCandidates,
  finishDuel,
  startDuel,
} from "./rivalDuels";

describe("round 263 championship planner independent checks", () => {
  it("matches each forecast to the real start and finish lane", () => {
    const state = createEstablishedScenarioState(26321);
    const build = currentBuildSnapshot(state);
    const duelMemory = createInitialDuelMemory();
    const beforeState = JSON.stringify(state);
    const beforeDuels = JSON.stringify(duelMemory);
    const forecast = championshipForecastPlan(
      state,
      createInitialChampionshipMemory(),
      CHAMPIONSHIP_ORDER.map(() => "current"),
      CHAMPIONSHIP_ORDER.map(() => build),
      duelMemory,
    );

    expect(forecast.feasible).toBe(true);
    for (const [stage, rival] of CHAMPIONSHIP_ORDER.entries()) {
      const started = startDuel(
        state,
        { ...duelMemory, active: null },
        rival,
        1,
        0,
        build,
        { championship: true },
      );
      expect(started.error).toBeNull();
      const finished = finishDuel(started.memory, DUEL_RACE_SECONDS * 1000 + 1);
      const attempt = finished.active;
      const projected = forecast.stages[stage]!;
      expect(attempt?.outcome).toBe(projected.outcome);
      expect(attempt?.playerMetric).toBe(projected.playerMetric);
      expect(attempt?.rivalMetric).toBe(projected.rivalMetric);
      expect(attempt?.quote).toBe((projected.attempt as typeof attempt)?.quote);
    }
    expect(JSON.stringify(state)).toBe(beforeState);
    expect(JSON.stringify(duelMemory)).toBe(beforeDuels);
  });

  it("rejects a plan that spends a third rig change", () => {
    const state = createEstablishedScenarioState(26322);
    const candidates = duelBuildCandidates(state);
    const current = candidates.find((candidate) => candidate.id === "current")!;
    const quickTune = candidates.find(
      (candidate) => candidate.id === "quick-tune",
    )!;
    const memory = createInitialChampionshipMemory();
    const plan = ["current", "quick-tune", "current", "quick-tune"];
    const forecast = championshipForecastPlan(state, memory, plan, [
      current.build,
      quickTune.build,
      current.build,
      quickTune.build,
    ]);
    expect(forecast.feasible).toBe(false);
    expect(forecast.changesUsed).toBe(2);
    expect(forecast.error).toContain("more than two");
    expect(forecast.stages[3]?.eligible).toBe(false);
  });

  it("keeps debrief alternatives on the recorded contest lane", () => {
    const state = createEstablishedScenarioState(26323);
    const candidates = duelBuildCandidates(state);
    let memory = createInitialChampionshipMemory();
    for (const [stage, rival] of CHAMPIONSHIP_ORDER.entries()) {
      memory = {
        ...memory,
        status: stage === CHAMPIONSHIP_ORDER.length - 1 ? "complete" : "ready",
        stageResults: [
          ...memory.stageResults,
          {
            season: 1,
            stage,
            rival,
            level: 1,
            outcome: "lost",
            points: 0,
            margin: -1,
            buildId: "current",
            buildSignature: JSON.stringify(candidates[0]!.build),
            changedBuild: false,
            finishedAt: stage + 1,
          },
        ],
      };
    }
    const original = championshipDebrief(
      state,
      memory,
      candidates,
      createInitialDuelMemory(),
    );
    const changedState = {
      ...state,
      workloadDemand: state.workloadDemand.map((demand) =>
        demand.workloadId === "batch-classification"
          ? { ...demand, level: 0, previousQuote: 0 }
          : demand,
      ),
    };
    const recomputed = championshipDebrief(
      changedState,
      memory,
      candidates,
      createInitialDuelMemory(),
    );
    expect(recomputed).toEqual(original);
  });
});
