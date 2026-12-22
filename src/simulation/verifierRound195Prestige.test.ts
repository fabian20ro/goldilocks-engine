import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  restoreSimulationState,
  sealSimulationState,
} from "./engine";
import type { SimulationState } from "./types";

function readyWithOnlyEvidenceLesson(seed = 195_901): SimulationState {
  const base = createEstablishedScenarioState(seed);
  return sealSimulationState({
    ...base,
    jobs: { ...base.jobs, completed: 12, failed: 0 },
    career: {
      ...base.career,
      exitAchieved: true,
      savings: 24,
      competition: { ...base.career.competition, submissions: 1 },
      product: { ...base.career.product, released: true },
      unlockedModelTierIds: [...base.career.unlockedModelTierIds, "kiln-13b"],
      unpaidCosts: 0,
      costsPaid: 0,
      evaluation: {
        ...base.career.evaluation,
        coverage: 0.72,
        privateAssessment: "credible",
        privateEvaluations: 2,
        evaluationSpend: 1.5,
      },
    },
    meta: {
      ...base.meta,
      prestige: {
        count: 0,
        earnedLessonIds: ["evidence-notebook"],
        activeLessonId: null,
      },
    },
  });
}

describe("Round 195 independent Prestige probes", () => {
  it("rejects an unearned lesson while preserving a ready run", () => {
    const state = readyWithOnlyEvidenceLesson();
    const rejected = applyCommand(state, {
      type: "PRESTIGE_RESTART",
      lessonId: "cost-map",
      seed: 195_902,
    });
    expect(rejected.seed).toBe(state.seed);
    expect(rejected.jobs.completed).toBe(state.jobs.completed);
    expect(rejected.resources.money).toBe(state.resources.money);
    expect(rejected.meta.prestige).toEqual(state.meta.prestige);
    expect(
      rejected.ledger.some((event) => /rejected/i.test(event.message)),
    ).toBe(true);
  });

  it("resets only the run while preserving meta memory and the chosen lesson", () => {
    const state = sealSimulationState({
      ...readyWithOnlyEvidenceLesson(),
      meta: {
        ...readyWithOnlyEvidenceLesson().meta,
        unlockedDiagnosticIds: ["leakage-warning"],
        completedEndingIds: ["honest-independent-builder"],
        replayCount: 4,
      },
    });
    const restarted = applyCommand(state, {
      type: "PRESTIGE_RESTART",
      lessonId: "evidence-notebook",
      seed: 195_903,
      opportunityVariant: 195_904,
    });
    expect(restarted.seed).toBe(195_903);
    expect(restarted.resources.money).toBe(0);
    expect(restarted.jobs.completed).toBe(0);
    expect(restarted.jobs.activeTask).toBeNull();
    expect(restarted.jobs.waitingTasks).toEqual([]);
    expect(restarted.career.runEnding).toBeNull();
    expect(restarted.meta.unlockedDiagnosticIds).toEqual(["leakage-warning"]);
    expect(restarted.meta.completedEndingIds).toEqual([
      "honest-independent-builder",
    ]);
    expect(restarted.meta.replayCount).toBe(5);
    expect(restarted.meta.prestige).toMatchObject({
      count: 1,
      activeLessonId: "evidence-notebook",
      earnedLessonIds: ["evidence-notebook"],
    });
    expect(restarted.career.evaluation.privateAssessment).toBe("not-run");
    expect(restarted.career.offlineAutomation).toBeUndefined();
  });

  it("normalizes malformed optional Prestige memory without discarding core meta", () => {
    const state = readyWithOnlyEvidenceLesson(195_905);
    const malformed = sealSimulationState({
      ...state,
      meta: {
        ...state.meta,
        unlockedDiagnosticIds: ["leakage-warning"],
        completedEndingIds: ["honest-independent-builder"],
        replayCount: 7,
        prestige: {
          count: 1,
          earnedLessonIds: ["cost-map", "cost-map"],
          activeLessonId: "cost-map",
        },
      },
    });
    const restored = restoreSimulationState(
      JSON.parse(JSON.stringify(malformed)),
      state.seed,
    );
    expect(restored.jobs.completed).toBe(state.jobs.completed);
    expect(restored.meta.unlockedDiagnosticIds).toEqual(["leakage-warning"]);
    expect(restored.meta.completedEndingIds).toEqual([
      "honest-independent-builder",
    ]);
    expect(restored.meta.replayCount).toBe(7);
    expect(restored.meta.prestige).toEqual({
      count: 0,
      earnedLessonIds: [],
      activeLessonId: null,
    });
  });
});
