/* eslint-disable react-refresh/only-export-components -- stable presenter selectors intentionally share the goal renderer. */
import { useEffect, useRef, useState } from "react";
import {
  calculateMetrics,
  researchProgressHoursForElapsedSeconds,
} from "../simulation/engine";
import { getWorkload } from "../simulation/catalog";
import { prestigeReadiness } from "../simulation/prestige";
import { findLongProject, longProjectRecord } from "../simulation/longProjects";
import { researchProjects } from "../simulation/researchCatalog";
import type { SimulationState } from "../simulation/types";
import {
  investmentFocusOptions,
  type InvestmentFocusId,
} from "./investmentFocus";
import {
  isPersonalGoalId,
  personalGoalOption,
  type PersonalGoalId,
  type PersonalGoalOption,
} from "./personalGoals";

export const SIMULTANEOUS_GOAL_PIN_KEY = "goldilocks-simultaneous-goal-pin-v1";

export type SimultaneousGoalId =
  | "personal"
  | "job"
  | "research"
  | "project"
  | "prestige"
  | "investment";

export type SimultaneousGoalPin =
  | Exclude<SimultaneousGoalId, "personal">
  | `personal:${PersonalGoalId}`;

export interface SimultaneousGoal {
  id: SimultaneousGoalId;
  label: string;
  title: string;
  progress: number;
  progressLabel: string;
  etaLabel: string;
  etaMinutes: number | null;
  detail: string;
  bottleneck: string;
  actionLabel: string;
  complete: boolean;
  pinned: boolean;
  pinId: SimultaneousGoalPin;
}

const SUPPORTED_SPEEDS = [1, 4, 16, 64] as const;

function safeSpeed(value: number): number {
  return SUPPORTED_SPEEDS.includes(value as (typeof SUPPORTED_SPEEDS)[number])
    ? value
    : 1;
}

function clamp(value: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
}

function compactGoalTitle(value: string): string {
  if (value === "Interactive Chat") return "Chat";
  if (value === "Context Reconstruction") return "Context";
  if (value.length <= 14) return value;
  return value.split(/\s+/u)[0] ?? value.slice(0, 14);
}

function compactGoalLabel(value: string): string {
  switch (value) {
    case "WORK QUEUE":
      return "QUEUE";
    case "ACTIVE JOB":
      return "JOB";
    case "RESEARCH RUN":
      return "RESEARCH";
    case "LONG PROJECT":
      return "PROJECT";
    case "PRESTIGE LESSON":
      return "PRESTIGE";
    case "INVESTMENT FOCUS":
      return "INVEST";
    case "NEXT RUN":
      return "NEXT";
    default:
      return value;
  }
}

function pinForGoal(
  goalId: SimultaneousGoalId,
  personalGoalId?: PersonalGoalId,
): SimultaneousGoalPin | null {
  if (goalId === "personal")
    return personalGoalId ? `personal:${personalGoalId}` : null;
  return goalId;
}

function pinMatches(
  pin: SimultaneousGoalPin | null,
  goalId: SimultaneousGoalId,
  personalGoalId?: PersonalGoalId,
): boolean {
  return pin !== null && pin === pinForGoal(goalId, personalGoalId);
}

function safePersonalEta(option: PersonalGoalOption): number | null {
  if (/^(?:IDLE|PAUSED|NO SAFE ROUTE)/u.test(option.etaLabel)) return null;
  return option.etaWallMinutes;
}

function formatDuration(minutes: number): string {
  const seconds = Math.max(0, minutes * 60);
  if (seconds < 1) return "<1s";
  if (seconds < 60) return `${Math.max(1, Math.round(seconds))}s`;
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const remainder = Math.round((minutes % 60) * 10) / 10;
    return `${hours}h ${remainder.toFixed(1)}m`;
  }
  return `${Math.max(0.1, Math.round(minutes * 10) / 10).toFixed(1)}m`;
}

function compactGoalEta(goal: SimultaneousGoal): string {
  if (goal.complete) return "READY";
  if (goal.etaMinutes !== null) {
    // Funding forecasts are conditional on the current queue. The asterisk
    // keeps that caveat visible without repeating the full sentence in every
    // card; Info and the accessible summary retain the exact assumption.
    const conditional = goal.id === "personal" || goal.id === "investment";
    return `~${formatDuration(goal.etaMinutes)}${conditional ? "*" : ""}`;
  }
  if (goal.etaLabel.startsWith("PAUSED")) return "PAUSED";
  if (goal.etaLabel.startsWith("ROUTE SETUP")) return "SETUP";
  if (goal.etaLabel.startsWith("QUEUED")) return "QUEUED";
  if (goal.etaLabel.startsWith("IDLE")) return "IDLE";
  if (goal.etaLabel.startsWith("NO ETA")) return "NO ETA";
  if (goal.etaLabel.startsWith("NO SAFE")) return "BLOCKED";
  return "—";
}

function compactGoalProgress(goal: SimultaneousGoal): string {
  return `${Math.round(goal.progress * 100)}%`;
}

function etaLabel(
  minutes: number | null,
  speed: number,
  paused: boolean,
  idleLabel: string,
): string {
  if (paused) return "PAUSED · resume to advance";
  if (minutes === null) return idleLabel;
  if (minutes <= 0) return "READY NOW";
  const sim = minutes;
  const wall = sim / safeSpeed(speed);
  return safeSpeed(speed) === 1
    ? `≈ ${formatDuration(wall)} expected`
    : `≈ ${formatDuration(wall)} @${safeSpeed(speed)}× · ${formatDuration(sim)} sim`;
}

function personalGoalCard(
  option: PersonalGoalOption,
  pinned: boolean,
): SimultaneousGoal | null {
  if (option.owned) return null;
  return {
    id: "personal",
    label: pinned ? "PINNED" : "PERSONAL",
    title: compactGoalTitle(option.targetName),
    progress: clamp(option.fundedPercent / 100),
    progressLabel: `${Math.round(option.fundedPercent)}% · ${option.remaining.toFixed(2)} left`,
    etaLabel: option.etaLabel.replace("current work", "continued queue"),
    etaMinutes: safePersonalEta(option),
    detail: `${option.targetName}. ${option.benefitDetail}. Tradeoff: ${option.tradeoffDetail}. If an ETA is shown, it assumes the current queue continues; future work is not reserved.`,
    bottleneck: option.ready
      ? "Ready to buy or place."
      : option.etaLabel.startsWith("IDLE")
        ? "No work is queued to fund this target."
        : option.etaLabel.startsWith("PAUSED")
          ? "Processing is paused."
          : `Need ${option.remaining.toFixed(2)} more cash.`,
    actionLabel: option.ready ? "Buy or place it" : "Queue profitable work",
    complete: option.ready,
    pinned,
    pinId: pinForGoal("personal", option.id)!,
  };
}

function jobCard(
  state: SimulationState,
  speed: number,
  pinned: boolean,
): SimultaneousGoal | null {
  const task = state.jobs.activeTask ?? state.jobs.parallelTask ?? null;
  const parallelOnly = state.jobs.activeTask === null && task !== null;
  const setup = state.autoRouting?.setupRemainingSeconds ?? 0;
  const queued =
    (task ? 1 : 0) +
    (state.jobs.parallelTask && state.jobs.activeTask ? 1 : 0) +
    state.jobs.waitingTasks.length;
  if (!task && queued === 0 && state.jobs.queued === 0) return null;
  if (setup > 0) {
    const workload = task ? getWorkload(task.workloadId) : null;
    const progress = task ? clamp(task.progress) : 0;
    return {
      id: "job",
      label: "WORK QUEUE",
      title: workload
        ? `${compactGoalTitle(workload.name)} · setup`
        : `${state.jobs.queued || queued} queued`,
      progress,
      progressLabel: task
        ? `${Math.round(progress * 100)}% · setup blocks delivery`
        : "waiting for route setup",
      etaLabel: `ROUTE SETUP · ${setup.toFixed(1)}s`,
      etaMinutes: null,
      detail:
        "Auto Routing is still setting up; the queue is blocked and no running ETA is honest until setup completes.",
      bottleneck: "Auto Routing setup",
      actionLabel: "Open Jobs to inspect the route",
      complete: false,
      pinned,
      pinId: "job",
    };
  }
  if (!task) {
    return {
      id: "job",
      label: "WORK QUEUE",
      title: `${state.jobs.queued || queued} queued`,
      progress: 0,
      progressLabel: "waiting for a worker",
      etaLabel: state.jobs.paused
        ? "PAUSED · resume to run"
        : "QUEUED · active work will set ETA",
      etaMinutes: null,
      detail:
        "Work is queued but no task is active yet. The queue becomes measurable when the worker starts a task.",
      bottleneck: state.metrics.dominantBottleneck,
      actionLabel: "Open Jobs and resume or inspect the queue",
      complete: false,
      pinned,
      pinId: "job",
    };
  }
  const workload = getWorkload(task.workloadId);
  const metrics = calculateMetrics({ ...state, workloadId: task.workloadId });
  const progress = clamp(task.progress);
  const parallelSpeedFactor = state.jobs.parallelTask ? 0.78 : 1;
  const remainingMinutes =
    metrics.throughputPerMinute > 0
      ? (1 - progress) / (metrics.throughputPerMinute * parallelSpeedFactor)
      : null;
  return {
    id: "job",
    label: "ACTIVE JOB",
    title: parallelOnly
      ? `${compactGoalTitle(workload.name)} · lane 2`
      : compactGoalTitle(workload.name),
    progress,
    progressLabel: `${Math.round(progress * 100)}% done`,
    etaLabel: etaLabel(
      remainingMinutes,
      speed,
      state.jobs.paused,
      "NO SAFE ROUTE NOW",
    ),
    etaMinutes:
      remainingMinutes === null || state.jobs.paused
        ? null
        : remainingMinutes / safeSpeed(speed),
    detail: `${workload.name}. ${task.lockedGrossQuote.toFixed(2)} gross is locked for this task. ${metrics.dominantBottleneck} is the current pipeline bottleneck.${parallelSpeedFactor < 1 ? " Parallel processing applies a 0.78× lane factor." : ""}`,
    bottleneck: metrics.dominantBottleneck,
    actionLabel: state.jobs.paused
      ? "Open Jobs and resume"
      : "Open Jobs to inspect delivery",
    complete: progress >= 1,
    pinned,
    pinId: "job",
  };
}

function researchCard(
  state: SimulationState,
  speed: number,
  pinned: boolean,
): SimultaneousGoal | null {
  const active = state.research.activeProject;
  if (!active) return null;
  const project = researchProjects.find((item) => item.id === active.projectId);
  if (!project) return null;
  const progress = clamp(
    active.elapsedHours / Math.max(0.01, active.expectedDurationHours),
  );
  const progressHoursPerSecond = researchProgressHoursForElapsedSeconds(
    state,
    1,
  );
  const remainingMinutes =
    progressHoursPerSecond > 0
      ? Math.max(0, active.expectedDurationHours - active.elapsedHours) /
        progressHoursPerSecond /
        60
      : null;
  return {
    id: "research",
    label: "RESEARCH RUN",
    title: compactGoalTitle(project.name),
    progress,
    progressLabel: `${Math.round(progress * 100)}% · ${active.elapsedHours.toFixed(1)} / ${active.expectedDurationHours.toFixed(1)}h`,
    etaLabel:
      progress >= 1
        ? "READY · resolve result"
        : etaLabel(remainingMinutes, speed, false, "NO SAFE ROUTE NOW"),
    etaMinutes:
      progress >= 1 || remainingMinutes === null
        ? progress >= 1
          ? 0
          : null
        : remainingMinutes / safeSpeed(speed),
    detail: `${project.name}. ${project.question}`,
    bottleneck: `Committed cost ${active.committedCost.toFixed(2)} · evidence is still uncertain.`,
    actionLabel: "Open Research to inspect the run",
    complete: progress >= 1,
    pinned,
    pinId: "research",
  };
}

function projectCard(
  state: SimulationState,
  pinned: boolean,
): SimultaneousGoal | null {
  const activeId = state.longProjects?.activeProjectId;
  if (!activeId) return null;
  const project = findLongProject(activeId);
  if (!project) return null;
  const record = longProjectRecord(state, activeId);
  const progress = clamp(
    record.nightsCompleted / Math.max(1, record.totalNights),
  );
  return {
    id: "project",
    label: "LONG PROJECT",
    title: project.shortTitle,
    progress,
    progressLabel: `${record.nightsCompleted}/${record.totalNights} evenings`,
    etaLabel:
      record.status === "ready"
        ? "READY · choose outcome"
        : `${record.totalNights - record.nightsCompleted} evening${record.totalNights - record.nightsCompleted === 1 ? "" : "s"} remaining`,
    etaMinutes: null,
    detail: project.summary,
    bottleneck: project.planHint,
    actionLabel: "Open Career to plan the next evening",
    complete: record.status === "ready" || record.status === "completed",
    pinned,
    pinId: "project",
  };
}

function investmentCard(
  state: SimulationState,
  focusId: InvestmentFocusId,
  speed: number,
  pinned: boolean,
): SimultaneousGoal | null {
  const option = investmentFocusOptions(state).find(
    (item) => item.id === focusId,
  );
  if (!option || option.achieved) return null;
  const targetId =
    option.id === "expand-pipeline"
      ? ("expansion:workstation-expansion-i" as PersonalGoalId)
      : ("hardware:used-gpu" as PersonalGoalId);
  const forecast = personalGoalOption(state, targetId, undefined, speed);
  return {
    id: "investment",
    label: "INVESTMENT FOCUS",
    title: compactGoalTitle(option.targetName),
    progress: clamp(option.fundedPercent / 100),
    progressLabel: `${Math.round(option.fundedPercent)}% · ${option.remainingCost.toFixed(2)} left`,
    etaLabel: forecast
      ? forecast.etaLabel.replace("current work", "continued queue")
      : "IDLE · queue work to fund",
    etaMinutes: forecast ? safePersonalEta(forecast) : null,
    detail: `${option.targetName}. ${option.summary} ${option.consequence} If an ETA is shown, it assumes the current queue continues; future work is not reserved.`,
    bottleneck: option.ready
      ? "Ready for the explicit Upgrades action."
      : option.nextAction,
    actionLabel: option.nextAction,
    complete: option.ready,
    pinned,
    pinId: "investment",
  };
}

function prestigeCard(
  state: SimulationState,
  pinned: boolean,
): SimultaneousGoal | null {
  const readiness = prestigeReadiness(state);
  const hasVisibleSignal =
    readiness.count > 0 ||
    state.career.exitAchieved ||
    state.jobs.completed >= 8 ||
    state.career.evaluation.coverage > 0 ||
    state.career.evaluation.reliabilityIncidents > 0;
  // Prestige remains a future layer until the run has produced evidence for
  // it. This keeps first-session and early-run cards free of locked spoilers.
  if (!hasVisibleSignal) return null;
  if (readiness.ready) return null;
  const next = readiness.lessons.find((lesson) => !lesson.earned);
  if (next) {
    return {
      id: "prestige",
      label: "PRESTIGE LESSON",
      title: next.spec.shortName,
      progress: clamp(next.progress / Math.max(0.01, next.target)),
      progressLabel: `${Math.min(next.target, next.progress).toFixed(next.target < 1 ? 2 : 0)} / ${next.target.toFixed(next.target < 1 ? 2 : 0)}`,
      etaLabel: "NO ETA · evidence goal",
      etaMinutes: null,
      detail: next.spec.summary,
      bottleneck: next.spec.requirement,
      actionLabel: "Open Career to build the lesson",
      complete: false,
      pinned,
      pinId: "prestige",
    };
  }
  const checks = [
    state.career.exitAchieved,
    state.jobs.completed >= 12,
    state.career.evaluation.coverage >= 0.72 &&
      state.career.evaluation.privateAssessment === "credible",
    state.career.unpaidCosts <= 0,
    readiness.count > 0,
  ];
  const met = checks.filter(Boolean).length;
  return {
    id: "prestige",
    label: "NEXT RUN",
    title: "Prestige readiness",
    progress: met / checks.length,
    progressLabel: `${met}/${checks.length} gates`,
    etaLabel: "NO ETA · gated by evidence",
    etaMinutes: null,
    detail: readiness.reasons.join(" "),
    bottleneck: readiness.reasons[0] ?? "Complete the remaining gates.",
    actionLabel: "Open Career to inspect the gates",
    complete: false,
    pinned,
    pinId: "prestige",
  };
}

export function isSimultaneousGoalId(
  value: unknown,
): value is SimultaneousGoalId {
  return ["job", "research", "project", "prestige", "investment"].includes(
    value as string,
  );
}

export function isSimultaneousGoalPin(
  value: unknown,
): value is SimultaneousGoalPin {
  if (isSimultaneousGoalId(value)) return true;
  return (
    typeof value === "string" &&
    value.startsWith("personal:") &&
    isPersonalGoalId(value.slice("personal:".length))
  );
}

export function loadSimultaneousGoalPin(): SimultaneousGoalPin | null {
  try {
    const value = localStorage.getItem(SIMULTANEOUS_GOAL_PIN_KEY);
    return isSimultaneousGoalPin(value) ? value : null;
  } catch {
    return null;
  }
}

export function persistSimultaneousGoalPin(
  goal: SimultaneousGoalPin | null,
): void {
  try {
    if (goal === null) localStorage.removeItem(SIMULTANEOUS_GOAL_PIN_KEY);
    else localStorage.setItem(SIMULTANEOUS_GOAL_PIN_KEY, goal);
  } catch {
    // UI preference only; never let storage failure touch the simulation save.
  }
}

export function selectSimultaneousGoals(
  state: SimulationState,
  personalGoalId: PersonalGoalId | null,
  timeSpeed: number,
  pinnedGoalId: SimultaneousGoalPin | null = null,
  onboardingActive = false,
  investmentFocusId: InvestmentFocusId | null = null,
): readonly SimultaneousGoal[] {
  if (onboardingActive) return [];
  const personal = personalGoalId
    ? personalGoalOption(state, personalGoalId, undefined, timeSpeed)
    : null;
  const personalCard = personal
    ? personalGoalCard(
        personal,
        pinMatches(pinnedGoalId, "personal", personalGoalId ?? undefined),
      )
    : null;
  const candidates = [
    personalCard,
    !personalCard && investmentFocusId
      ? investmentCard(
          state,
          investmentFocusId,
          timeSpeed,
          pinMatches(pinnedGoalId, "investment"),
        )
      : null,
    jobCard(state, timeSpeed, pinMatches(pinnedGoalId, "job")),
    researchCard(state, timeSpeed, pinMatches(pinnedGoalId, "research")),
    projectCard(state, pinMatches(pinnedGoalId, "project")),
    prestigeCard(state, pinMatches(pinnedGoalId, "prestige")),
  ].filter((goal): goal is SimultaneousGoal => goal !== null);
  // A ready action remains discoverable, but a completed target is no longer a
  // valid stored preference. This applies equally to manual and dynamic pins.
  const liveCandidates = candidates.map((goal) =>
    goal.complete ? { ...goal, pinned: false } : goal,
  );
  // READY actions stay in the compact rail even after their manual pin is
  // reconciled away. They are actionable now, so they outrank a passive
  // forecast while an explicit live pin still keeps its first position.
  const ready = liveCandidates.filter((goal) => goal.complete);
  const pending = liveCandidates.filter((goal) => !goal.complete);
  const pinned = pending.find((goal) => goal.pinned);
  const ordered = pinned
    ? [pinned, ...ready, ...pending.filter((goal) => goal.id !== pinned.id)]
    : [...ready, ...pending];
  return ordered.slice(0, 3);
}

export function reconcileSimultaneousGoalPin(
  state: SimulationState,
  personalGoalId: PersonalGoalId | null,
  timeSpeed: number,
  pinnedGoalId: SimultaneousGoalPin | null,
  onboardingActive = false,
  investmentFocusId: InvestmentFocusId | null = null,
): SimultaneousGoalPin | null {
  if (!pinnedGoalId) return null;
  const live = selectSimultaneousGoals(
    state,
    personalGoalId,
    timeSpeed,
    pinnedGoalId,
    onboardingActive,
    investmentFocusId,
  );
  return live.some((goal) => goal.pinned && !goal.complete)
    ? pinnedGoalId
    : null;
}

export function SimultaneousGoalsStrip({
  goals,
  onPinChange,
}: {
  goals: readonly SimultaneousGoal[];
  onPinChange: (goal: SimultaneousGoalPin | null) => void;
}) {
  const [detailId, setDetailId] = useState<SimultaneousGoalId | null>(null);
  const detailOrigin = useRef<HTMLButtonElement | null>(null);
  const detail = goals.find((goal) => goal.id === detailId) ?? null;

  useEffect(() => {
    if (!detail) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setDetailId(null);
      requestAnimationFrame(() => detailOrigin.current?.focus());
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [detail]);

  if (goals.length === 0) return null;
  return (
    <section
      className="simultaneous-goals"
      aria-label="Near-term goals"
      data-testid="simultaneous-goals"
    >
      <div className="simultaneous-goals-heading">
        <span className="eyebrow">Near-term goals</span>
      </div>
      <div
        className="simultaneous-goals-grid"
        style={{
          gridTemplateColumns: `repeat(${Math.min(3, goals.length)}, minmax(0, 1fr))`,
        }}
      >
        {goals.map((goal) => (
          <button
            key={goal.id}
            type="button"
            className={`simultaneous-goal ${goal.pinned ? "is-pinned" : ""}`}
            data-testid={`simultaneous-goal-${goal.id}`}
            aria-label={`Info for ${goal.title}`}
            aria-describedby={`simultaneous-goal-summary-${goal.id}`}
            onClick={(event) => {
              detailOrigin.current = event.currentTarget;
              setDetailId(goal.id);
            }}
          >
            <span className="simultaneous-goal-label" aria-hidden="true">
              {compactGoalLabel(goal.label)}
            </span>
            <span className="visually-hidden">{goal.label}</span>
            {goal.pinned ? (
              <span className="simultaneous-goal-pin-mark" aria-hidden="true">
                PIN
              </span>
            ) : null}
            <strong>{goal.title}</strong>
            <span className="simultaneous-goal-progress" aria-hidden="true">
              <i style={{ width: `${goal.progress * 100}%` }} />
            </span>
            <span className="simultaneous-goal-compact-row" aria-hidden="true">
              <span>{compactGoalProgress(goal)}</span>
              <span>{compactGoalEta(goal)}</span>
            </span>
            <span
              id={`simultaneous-goal-summary-${goal.id}`}
              className="visually-hidden"
            >
              {goal.pinned ? "Pinned manually. " : ""}
              {goal.progressLabel}. {goal.etaLabel}. {goal.detail}
            </span>
          </button>
        ))}
      </div>
      {detail ? (
        <div
          className="simultaneous-goal-detail"
          role="dialog"
          aria-label={`${detail.title} goal info`}
        >
          <div>
            <span className="eyebrow">{detail.label}</span>
            <strong>{detail.title}</strong>
          </div>
          <p>{detail.detail}</p>
          <small>
            Bottleneck · {detail.bottleneck}. Action · {detail.actionLabel}. ETA
            · {detail.etaLabel}.
          </small>
          <div className="simultaneous-goal-detail-actions">
            <button
              type="button"
              className="secondary-action"
              data-testid="simultaneous-goal-pin"
              onClick={() => onPinChange(detail.pinned ? null : detail.pinId)}
            >
              {detail.pinned ? "Unpin goal" : "Pin goal"}
            </button>
            <button
              type="button"
              className="secondary-action"
              onClick={() => {
                setDetailId(null);
                requestAnimationFrame(() => detailOrigin.current?.focus());
              }}
            >
              Close info
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
