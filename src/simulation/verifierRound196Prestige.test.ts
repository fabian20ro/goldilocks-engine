import { describe, expect, it } from "vitest";
import { createEstablishedScenarioState } from "./engine";
import { prestigeLessonSignal } from "./prestige";
import type { PrestigeLessonId, SimulationState } from "./types";

function stateWithLesson(
  lessonId: PrestigeLessonId,
  overrides: Partial<SimulationState> = {},
) {
  const state = createEstablishedScenarioState(196_001);
  return {
    ...state,
    ...overrides,
    meta: {
      ...state.meta,
      prestige: {
        count: 1,
        earnedLessonIds: [lessonId],
        activeLessonId: lessonId,
      },
    },
  };
}

describe("Round 196 independent Prestige signal probes", () => {
  it("keeps Evidence Notebook truth-bound at both threshold edges", () => {
    const base = createEstablishedScenarioState(196_002);
    const atThreshold = stateWithLesson("evidence-notebook", {
      career: {
        ...base.career,
        evaluation: {
          ...base.career.evaluation,
          coverage: 0.72,
          privateAssessment: "credible",
        },
      },
    });
    expect(prestigeLessonSignal(atThreshold)).toContain(
      "private evidence is credible at 72.0%",
    );

    const barelyBelow = stateWithLesson("evidence-notebook", {
      career: {
        ...base.career,
        evaluation: {
          ...base.career.evaluation,
          coverage: 0.719999,
          privateAssessment: "credible",
        },
      },
    });
    const belowSignal = prestigeLessonSignal(barelyBelow) ?? "";
    expect(belowSignal).toContain("71.9% covered");
    expect(belowSignal).not.toContain("private evidence is credible");
  });

  it("never calls non-credible assessment credible at full coverage", () => {
    const base = createEstablishedScenarioState(196_003);
    for (const privateAssessment of [
      "inconclusive",
      "at-risk",
      "failed",
    ] as const) {
      const state = stateWithLesson("evidence-notebook", {
        career: {
          ...base.career,
          evaluation: {
            ...base.career.evaluation,
            coverage: 1,
            privateAssessment,
          },
        },
      });
      const signal = prestigeLessonSignal(state) ?? "";
      expect(signal).toContain(`assessment ${privateAssessment}`);
      expect(signal).not.toContain("private evidence is credible");
    }
  });

  it("shows mill precision only when related cost accounting needs it", () => {
    const base = createEstablishedScenarioState(196_004);
    const exact = stateWithLesson("cost-map", {
      career: { ...base.career, costsPaid: 4.005, unpaidCosts: 0.005 },
    });
    expect(prestigeLessonSignal(exact)).toContain(
      "Cost Map: $4.005 paid / $0.005 unpaid",
    );

    const cents = stateWithLesson("cost-map", {
      career: { ...base.career, costsPaid: 4, unpaidCosts: 0 },
    });
    expect(prestigeLessonSignal(cents)).toContain(
      "Cost Map: $4.00 paid / $0.00 unpaid",
    );
  });

  it("keeps both recovery signal sources visible without changing state", () => {
    const base = createEstablishedScenarioState(196_005);
    const failedJob = stateWithLesson("recovery-playbook", {
      jobs: { ...base.jobs, failed: 1 },
    });
    expect(prestigeLessonSignal(failedJob)).toContain("1 failure signal");

    const incident = stateWithLesson("recovery-playbook", {
      career: {
        ...base.career,
        evaluation: { ...base.career.evaluation, reliabilityIncidents: 1 },
      },
    });
    expect(prestigeLessonSignal(incident)).toContain("1 failure signal");

    const untouched = JSON.stringify(base);
    prestigeLessonSignal(failedJob);
    prestigeLessonSignal(incident);
    expect(JSON.stringify(base)).toBe(untouched);
  });
});
