import type {
  MetaProgression,
  PrestigeLessonId,
  PrestigeProgress,
  PrivateAssessment,
  SimulationState,
} from "./types";
import { formatCompactCurrency } from "./currency";

export const PRESTIGE_LESSON_IDS: readonly PrestigeLessonId[] = [
  "evidence-notebook",
  "cost-map",
  "recovery-playbook",
  "demand-scout",
];

export interface PrestigeLessonSpec {
  id: PrestigeLessonId;
  name: string;
  shortName: string;
  summary: string;
  effect: string;
  requirement: string;
}

export const PRESTIGE_LESSONS: Readonly<
  Record<PrestigeLessonId, PrestigeLessonSpec>
> = {
  "evidence-notebook": {
    id: "evidence-notebook",
    name: "Evidence Notebook",
    shortName: "Evidence",
    summary: "Keep the next proof requirement visible before you commit.",
    effect:
      "Career keeps coverage and private assessment together before the next commitment.",
    requirement: "Credible private evaluation at 72% coverage",
  },
  "cost-map": {
    id: "cost-map",
    name: "Cost Map",
    shortName: "Costs",
    summary: "Separate gross income from the cost of making it.",
    effect:
      "Career shows exact paid and unpaid costs before you schedule time.",
    requirement: "Pay $3.00 in Career costs with no unpaid balance",
  },
  "recovery-playbook": {
    id: "recovery-playbook",
    name: "Recovery Playbook",
    shortName: "Recovery",
    summary: "Turn one failure into a bounded recovery decision.",
    effect:
      "Career keeps the first bounded failure and recovery context visible before retrying.",
    requirement:
      "One failed job or reliability incident; no unpaid balance, at most one incident",
  },
  "demand-scout": {
    id: "demand-scout",
    name: "Demand Scout",
    shortName: "Forecast",
    summary: "Read three workload shifts before choosing what to queue.",
    effect:
      "Workload cards expose a forward quote forecast even before Predictive Routing is discovered.",
    requirement: "Complete 3 distinct workloads and 8 jobs",
  },
};

const PRESTIGE_MIN_JOBS = 12;
const PRESTIGE_MIN_COVERAGE = 0.72;

export interface PrestigeLessonProgress {
  spec: PrestigeLessonSpec;
  earned: boolean;
  progress: number;
  target: number;
}

export interface PrestigeReadiness {
  ready: boolean;
  reasons: readonly string[];
  lessons: readonly PrestigeLessonProgress[];
  activeLessonId: PrestigeLessonId | null;
  count: number;
  nextTarget: string;
}

export function createInitialPrestigeProgress(): PrestigeProgress {
  return {
    count: 0,
    earnedLessonIds: [],
    activeLessonId: null,
  };
}

export function isPrestigeLessonId(value: unknown): value is PrestigeLessonId {
  return (
    typeof value === "string" &&
    (PRESTIGE_LESSON_IDS as readonly string[]).includes(value)
  );
}

export function isPrestigeProgressValid(
  value: unknown,
): value is PrestigeProgress {
  if (typeof value !== "object" || value === null) return false;
  const progress = value as PrestigeProgress;
  return (
    Number.isSafeInteger(progress.count) &&
    progress.count >= 0 &&
    progress.count <= 1_000_000 &&
    Array.isArray(progress.earnedLessonIds) &&
    progress.earnedLessonIds.length <= PRESTIGE_LESSON_IDS.length &&
    progress.earnedLessonIds.every(isPrestigeLessonId) &&
    new Set(progress.earnedLessonIds).size ===
      progress.earnedLessonIds.length &&
    (progress.activeLessonId === null ||
      (isPrestigeLessonId(progress.activeLessonId) &&
        progress.earnedLessonIds.includes(progress.activeLessonId)))
  );
}

export function prestigeProgressFor(meta: MetaProgression): PrestigeProgress {
  return isPrestigeProgressValid(meta.prestige)
    ? meta.prestige
    : createInitialPrestigeProgress();
}

function completedWorkloadKinds(state: SimulationState): number {
  return state.workloadDemand.filter((item) => item.successfulCompletions > 0)
    .length;
}

function privateEvidenceReady(state: SimulationState): boolean {
  return (
    state.career.evaluation.coverage >= PRESTIGE_MIN_COVERAGE &&
    state.career.evaluation.privateAssessment ===
      ("credible" satisfies PrivateAssessment)
  );
}

function lessonProgress(
  state: SimulationState,
  id: PrestigeLessonId,
): { progress: number; target: number; earned: boolean } {
  switch (id) {
    case "evidence-notebook":
      return {
        progress: Math.min(
          1,
          state.career.evaluation.coverage / PRESTIGE_MIN_COVERAGE,
        ),
        target: 1,
        earned: privateEvidenceReady(state),
      };
    case "cost-map":
      return {
        progress: Math.min(3, Math.max(0, state.career.costsPaid)),
        target: 3,
        earned: state.career.costsPaid >= 3 && state.career.unpaidCosts <= 0,
      };
    case "recovery-playbook": {
      const failures =
        state.jobs.failed + state.career.evaluation.reliabilityIncidents;
      return {
        progress: Math.min(1, failures),
        target: 1,
        earned:
          failures >= 1 &&
          state.career.unpaidCosts <= 0 &&
          state.career.evaluation.reliabilityIncidents <= 1,
      };
    }
    case "demand-scout":
      return {
        progress: Math.min(3, completedWorkloadKinds(state)),
        target: 3,
        earned: completedWorkloadKinds(state) >= 3 && state.jobs.completed >= 8,
      };
  }
}

export function refreshPrestigeProgress(
  state: SimulationState,
): SimulationState {
  const current = prestigeProgressFor(state.meta);
  const earnedLessonIds = [...current.earnedLessonIds];
  for (const id of PRESTIGE_LESSON_IDS) {
    if (!earnedLessonIds.includes(id) && lessonProgress(state, id).earned)
      earnedLessonIds.push(id);
  }
  if (
    earnedLessonIds.length === current.earnedLessonIds.length &&
    earnedLessonIds.every(
      (id, index) => id === current.earnedLessonIds[index],
    ) &&
    (isPrestigeProgressValid(state.meta.prestige) ||
      (state.meta.prestige === undefined && earnedLessonIds.length === 0))
  )
    return state;
  return {
    ...state,
    meta: {
      ...state.meta,
      prestige: { ...current, earnedLessonIds },
    },
  };
}

export function prestigeReadiness(state: SimulationState): PrestigeReadiness {
  const progress = prestigeProgressFor(state.meta);
  const reasons: string[] = [];
  if (!state.career.exitAchieved)
    reasons.push("Reach the Bedroom Developer exit milestones.");
  if (state.jobs.completed < PRESTIGE_MIN_JOBS)
    reasons.push(`Complete ${PRESTIGE_MIN_JOBS} successful Jobs.`);
  if (!privateEvidenceReady(state))
    reasons.push("Reach a credible private evaluation at 72% coverage.");
  if (state.career.unpaidCosts > 0)
    reasons.push("Pay all recorded Career costs before restarting.");
  const lessons = PRESTIGE_LESSON_IDS.map((id) => {
    const spec = PRESTIGE_LESSONS[id];
    const result = lessonProgress(state, id);
    return {
      spec,
      ...result,
      earned: progress.earnedLessonIds.includes(id) || result.earned,
    };
  });
  const next = lessons.find((lesson) => !lesson.earned);
  return {
    ready: reasons.length === 0 && progress.earnedLessonIds.length > 0,
    reasons:
      progress.earnedLessonIds.length === 0
        ? [...reasons, "Earn one bounded lesson to carry into the next run."]
        : reasons,
    lessons,
    activeLessonId: progress.activeLessonId,
    count: progress.count,
    nextTarget: next?.spec.requirement ?? "All available lessons earned",
  };
}

export function prestigeLessonSignal(state: SimulationState): string | null {
  const id = prestigeProgressFor(state.meta).activeLessonId;
  if (!id) return null;
  switch (id) {
    case "evidence-notebook": {
      const coveragePercent = Math.max(
        0,
        Math.floor(state.career.evaluation.coverage * 1000) / 10,
      );
      const coverageText = `${coveragePercent.toFixed(1)}%`;
      return privateEvidenceReady(state)
        ? `Evidence Notebook: private evidence is credible at ${coverageText}; compare the evidence band before committing the next evening.`
        : `Evidence Notebook: ${coverageText} covered, assessment ${state.career.evaluation.privateAssessment}; reach 72% with a credible assessment before committing.`;
    }
    case "cost-map": {
      const paid = formatCompactCurrency(state.career.costsPaid, [
        state.career.unpaidCosts,
      ]);
      const unpaid = formatCompactCurrency(state.career.unpaidCosts, [
        state.career.costsPaid,
      ]);
      return `Cost Map: ${paid} paid / ${unpaid} unpaid; inspect route costs before allocating tonight.`;
    }
    case "recovery-playbook": {
      const incidents =
        state.jobs.failed + state.career.evaluation.reliabilityIncidents;
      return incidents > 0
        ? `Recovery Playbook: ${incidents} failure signal${incidents === 1 ? "" : "s"}; review the cause and clear any unpaid costs before retrying.`
        : "Recovery Playbook: keep the current work visible and prefer a bounded, observable retry when a failure appears.";
    }
    case "demand-scout":
      return "Demand Scout: compare each Jobs forecast with its demand trend before Queue 1; the forecast is decision context, not a payout bonus.";
  }
}

export function prestigeHasLesson(
  state: Pick<SimulationState, "meta">,
  id: PrestigeLessonId,
): boolean {
  return prestigeProgressFor(state.meta).earnedLessonIds.includes(id);
}
