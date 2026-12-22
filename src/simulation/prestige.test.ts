import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  getWorkloadQuote,
  restoreSimulationState,
  sealSimulationState,
  tick,
} from "./engine";
import {
  PRESTIGE_LESSONS,
  prestigeLessonSignal,
  prestigeReadiness,
} from "./prestige";
import { createOpportunityOffer } from "./opportunities";
import type { SimulationState } from "./types";

function readyState(seed = 195_001): SimulationState {
  const base = createEstablishedScenarioState(seed);
  return sealSimulationState({
    ...base,
    jobs: { ...base.jobs, completed: 12 },
    resources: { ...base.resources, reputation: 0.8 },
    career: {
      ...base.career,
      exitAchieved: true,
      savings: 24,
      competition: { ...base.career.competition, submissions: 1 },
      product: { ...base.career.product, released: true },
      unlockedModelTierIds: [...base.career.unlockedModelTierIds, "kiln-13b"],
      evaluation: {
        ...base.career.evaluation,
        coverage: 0.72,
        privateAssessment: "credible",
        privateEvaluations: 2,
        evaluationSpend: 1.5,
      },
      unpaidCosts: 0,
      costsPaid: 4,
    },
    workloadDemand: base.workloadDemand.map((item, index) => ({
      ...item,
      successfulCompletions: index < 3 ? 1 : 0,
    })),
    meta: {
      ...base.meta,
      prestige: {
        count: 0,
        earnedLessonIds: [
          "evidence-notebook",
          "cost-map",
          "recovery-playbook",
          "demand-scout",
        ],
        activeLessonId: null,
      },
    },
  });
}

function withActiveLesson(
  state: SimulationState,
  activeLessonId: NonNullable<
    SimulationState["meta"]["prestige"]
  >["activeLessonId"],
): SimulationState {
  return {
    ...state,
    meta: {
      ...state.meta,
      prestige: {
        ...(state.meta.prestige ?? {
          count: 0,
          earnedLessonIds: [],
          activeLessonId: null,
        }),
        activeLessonId,
      },
    },
  };
}

describe("Prestige", () => {
  it("earns distinct lessons and exposes a gated restart preview", () => {
    const state = readyState();
    const preview = prestigeReadiness(state);
    expect(preview.ready).toBe(true);
    expect(preview.lessons.filter((lesson) => lesson.earned)).toHaveLength(4);
    expect(preview.nextTarget).toMatch(/All available/);
  });

  it("records a newly completed lesson on the Worker tick boundary", () => {
    const state = readyState(195_005);
    const legacyShape = sealSimulationState({
      ...state,
      meta: { ...state.meta, prestige: undefined },
    });
    const advanced = tick(legacyShape, 0.5);
    expect(advanced.meta.prestige?.earnedLessonIds).toEqual(
      expect.arrayContaining(["evidence-notebook", "cost-map", "demand-scout"]),
    );
  });

  it("rejects an early restart without mutating the current run", () => {
    const state = createEstablishedScenarioState(195_002);
    const rejected = applyCommand(state, {
      type: "PRESTIGE_RESTART",
      lessonId: "cost-map",
    });
    expect(rejected.seed).toBe(state.seed);
    expect(rejected.jobs.completed).toBe(state.jobs.completed);
    expect(rejected.meta.prestige?.count ?? 0).toBe(0);
    expect(rejected.ledger.at(-1)?.message).toMatch(/rejected/i);
  });

  it("resets the economy and run rails while retaining one chosen lesson", () => {
    const state = readyState();
    const restarted = applyCommand(state, {
      type: "PRESTIGE_RESTART",
      lessonId: "cost-map",
      seed: 195_099,
      opportunityVariant: 4,
    });
    expect(restarted.seed).toBe(195_099);
    expect(restarted.resources.money).toBe(0);
    expect(restarted.jobs.completed).toBe(0);
    expect(restarted.career.runEnding).toBeNull();
    expect(restarted.autoJobs?.enabled).toBe(false);
    expect(restarted.autoUpgrades?.enabled).toBe(false);
    expect(restarted.meta.prestige).toMatchObject({
      count: 1,
      activeLessonId: "cost-map",
    });
    expect(restarted.meta.prestige?.earnedLessonIds).toEqual(
      expect.arrayContaining(["cost-map"]),
    );
    expect(restarted.ledger.at(-1)?.message).toMatch(/Prestige restart/);
  });

  it("does not carry pending work or away automation into the fresh run", () => {
    const state = readyState(195_004);
    const pendingTask = {
      id: "prestige-pending-task",
      workloadId: "interactive-chat",
      lockedGrossQuote: 1.4,
      acceptedAtTick: state.tick,
      progress: 0.4,
      source: "manual" as const,
    };
    const withCurrentRails = sealSimulationState({
      ...state,
      jobs: {
        ...state.jobs,
        activeTask: pendingTask,
        waitingTasks: [pendingTask],
      },
      autoJobs: { ...state.autoJobs!, enabled: true, accepted: 2 },
      autoRouting: { ...state.autoRouting!, enabled: true, switches: 1 },
      autoUpgrades: { ...state.autoUpgrades!, enabled: true, purchased: 1 },
      career: {
        ...state.career,
        offlineAutomation: {
          ...state.career.offlineAutomation!,
          enabled: true,
          totalAppliedHours: 2,
        },
      },
      opportunities: {
        ...state.opportunities,
        pending: createOpportunityOffer(state, "used-gpu-deal"),
      },
    });
    const restarted = applyCommand(withCurrentRails, {
      type: "PRESTIGE_RESTART",
      lessonId: "recovery-playbook",
      seed: 195_104,
    });
    expect(restarted.jobs.activeTask).toBeNull();
    expect(restarted.jobs.waitingTasks).toEqual([]);
    expect(restarted.autoJobs?.enabled).toBe(false);
    expect(restarted.autoRouting?.enabled).toBe(false);
    expect(restarted.autoUpgrades?.enabled).toBe(false);
    expect(restarted.career.offlineAutomation?.enabled ?? false).toBe(false);
    expect(restarted.career.offlineAutomation?.totalAppliedHours ?? 0).toBe(0);
    expect(restarted.opportunities.pending).toBeNull();

    const restored = restoreSimulationState(
      sealSimulationState(restarted),
      restarted.seed,
    );
    expect(restored.meta.prestige).toMatchObject({
      count: 1,
      activeLessonId: "recovery-playbook",
    });
    expect(restored.jobs.activeTask).toBeNull();
  });

  it("makes the retained Demand Scout lesson affect a future decision surface", () => {
    const state = applyCommand(readyState(), {
      type: "PRESTIGE_RESTART",
      lessonId: "demand-scout",
      seed: 195_100,
    });
    const quote = getWorkloadQuote(state, "interactive-chat");
    const withoutLesson = getWorkloadQuote(
      {
        ...state,
        meta: {
          ...state.meta,
          prestige: {
            ...state.meta.prestige!,
            activeLessonId: null,
          },
        },
      },
      "interactive-chat",
    );
    expect(quote.grossQuote).toBe(withoutLesson.grossQuote);
    expect(quote.forecastGrossQuote).toBeDefined();
    expect(quote.forecastDelta).toBeDefined();
    expect(quote.forecastGrossQuote).not.toBe(withoutLesson.forecastGrossQuote);
  });

  it("keeps Evidence Notebook truthful at the coverage and assessment boundaries", () => {
    const state = readyState();
    const thresholdSignal = prestigeLessonSignal(
      withActiveLesson(state, "evidence-notebook"),
    );
    expect(thresholdSignal).toContain("private evidence is credible at 72.0%");

    const justBelowThreshold = withActiveLesson(
      {
        ...state,
        career: {
          ...state.career,
          evaluation: { ...state.career.evaluation, coverage: 0.7199 },
        },
      },
      "evidence-notebook",
    );
    const roundedUpSignal = prestigeLessonSignal(justBelowThreshold);
    expect(roundedUpSignal).toContain("71.9% covered");
    expect(roundedUpSignal).not.toContain("private evidence is credible");

    for (const privateAssessment of [
      "failed",
      "at-risk",
      "inconclusive",
    ] as const) {
      const nonCredibleSignal = prestigeLessonSignal(
        withActiveLesson(
          {
            ...state,
            career: {
              ...state.career,
              evaluation: { ...state.career.evaluation, privateAssessment },
            },
          },
          "evidence-notebook",
        ),
      );
      expect(nonCredibleSignal).toContain(`assessment ${privateAssessment}`);
      expect(nonCredibleSignal).not.toContain("private evidence is credible");
    }
  });

  it("uses exact cost context and names both bounded Recovery signals", () => {
    expect(PRESTIGE_LESSONS["cost-map"].requirement).toBe(
      "Pay $3.00 in Career costs with no unpaid balance",
    );
    expect(PRESTIGE_LESSONS["recovery-playbook"].requirement).toContain(
      "failed job or reliability incident",
    );

    const costSignal = prestigeLessonSignal(
      withActiveLesson(
        {
          ...readyState(),
          career: {
            ...readyState().career,
            costsPaid: 4.005,
            unpaidCosts: 0.005,
          },
        },
        "cost-map",
      ),
    );
    expect(costSignal).toContain("$4.005 paid / $0.005 unpaid");

    const failedJobSignal = prestigeLessonSignal(
      withActiveLesson(
        { ...readyState(), jobs: { ...readyState().jobs, failed: 1 } },
        "recovery-playbook",
      ),
    );
    const reliabilitySignal = prestigeLessonSignal(
      withActiveLesson(
        {
          ...readyState(),
          career: {
            ...readyState().career,
            evaluation: {
              ...readyState().career.evaluation,
              reliabilityIncidents: 1,
            },
          },
        },
        "recovery-playbook",
      ),
    );
    expect(failedJobSignal).toContain("1 failure signal");
    expect(reliabilitySignal).toContain("1 failure signal");
  });

  it("keeps the selected lesson signal after a fresh Prestige run", () => {
    const restarted = applyCommand(readyState(), {
      type: "PRESTIGE_RESTART",
      lessonId: "cost-map",
      seed: 195_102,
    });
    expect(prestigeLessonSignal(restarted)).toContain(
      "$0.00 paid / $0.00 unpaid",
    );
  });

  it("normalizes a malformed optional prestige rail without resetting the run", () => {
    const state = createEstablishedScenarioState(195_003);
    const malformed = sealSimulationState({
      ...state,
      meta: {
        ...state.meta,
        prestige: {
          count: -1,
          earnedLessonIds: ["cost-map"],
          activeLessonId: "demand-scout",
        },
      },
    });
    const restored = restoreSimulationState(malformed, malformed.seed);
    expect(restored.jobs.completed).toBe(state.jobs.completed);
    expect(restored.meta.prestige).toEqual({
      count: 0,
      earnedLessonIds: [],
      activeLessonId: null,
    });
  });

  it("keeps a second prestige command from granting a fresh run or lesson", () => {
    const first = applyCommand(readyState(), {
      type: "PRESTIGE_RESTART",
      lessonId: "evidence-notebook",
      seed: 195_101,
    });
    const second = applyCommand(first, {
      type: "PRESTIGE_RESTART",
      lessonId: "cost-map",
      seed: 195_102,
    });
    expect(second.seed).toBe(first.seed);
    expect(second.meta.prestige?.count).toBe(1);
    expect(second.ledger.at(-1)?.message).toMatch(/rejected/i);
  });
});
