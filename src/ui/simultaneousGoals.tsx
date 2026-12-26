/* eslint-disable react-refresh/only-export-components -- stable presenter selectors intentionally share the goal renderer. */
import { useEffect, useRef, useState } from "react";
import { calculateMetrics, getWorkloadQuote } from "../simulation/engine";
import { getWorkload } from "../simulation/catalog";
import { prestigeReadiness } from "../simulation/prestige";
import { findLongProject, longProjectRecord } from "../simulation/longProjects";
import { researchProjects } from "../simulation/researchCatalog";
import type { SimulationState } from "../simulation/types";
import {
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
  | "prestige";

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

function safePersonalEta(option: PersonalGoalOption): number | null {
  if (/^(?:IDLE|PAUSED|NO SAFE ROUTE)/u.test(option.etaLabel)) return null;
  return option.etaWallMinutes;
}

function formatDuration(minutes: number): string {
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const remainder = Math.round((minutes % 60) * 10) / 10;
    return `${hours}h ${remainder.toFixed(1)}m`;
  }
  return `${Math.max(0.1, Math.round(minutes * 10) / 10).toFixed(1)}m`;
}

function etaLabel(
  minutes: number | null,
  speed: number,
  paused: boolean,
  idleLabel: string,
): string {
  if (paused) return "PAUSED · resume to advance";
  if (minutes === null) return idleLabel;
  const sim = Math.max(0.1, Math.round(minutes * 10) / 10);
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
    label: pinned ? "PINNED TARGET" : "PERSONAL GOAL",
    title: compactGoalTitle(option.targetName),
    progress: clamp(option.fundedPercent / 100),
    progressLabel: `${Math.round(option.fundedPercent)}% funded · ${option.remaining.toFixed(2)} left`,
    etaLabel: option.etaLabel,
    etaMinutes: safePersonalEta(option),
    detail: `${option.targetName}. ${option.benefitDetail}. Tradeoff: ${option.tradeoffDetail}.`,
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
  };
}

function jobCard(
  state: SimulationState,
  speed: number,
  pinned: boolean,
): SimultaneousGoal | null {
  const task = state.jobs.activeTask;
  const queued =
    (task ? 1 : 0) +
    (state.jobs.parallelTask ? 1 : 0) +
    state.jobs.waitingTasks.length;
  if (!task && queued === 0 && state.jobs.queued === 0) return null;
  if (!task) {
    return {
      id: "job",
      label: "WORK QUEUE",
      title: `${state.jobs.queued || queued} job${(state.jobs.queued || queued) === 1 ? "" : "s"} queued`,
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
    };
  }
  const workload = getWorkload(task.workloadId);
  const metrics = calculateMetrics({ ...state, workloadId: task.workloadId });
  const progress = clamp(task.progress);
  const remainingMinutes =
    metrics.throughputPerMinute > 0
      ? ((1 - progress) / metrics.throughputPerMinute) * 1
      : null;
  const quote = getWorkloadQuote(state, task.workloadId);
  return {
    id: "job",
    label: "ACTIVE JOB",
    title: compactGoalTitle(workload.name),
    progress,
    progressLabel: `${Math.round(progress * 100)}% through delivery`,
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
    detail: `${workload.name}. ${quote.grossQuote.toFixed(2)} gross is locked for this task. ${metrics.dominantBottleneck} is the current pipeline bottleneck.`,
    bottleneck: metrics.dominantBottleneck,
    actionLabel: state.jobs.paused
      ? "Open Jobs and resume"
      : "Open Jobs to inspect delivery",
    complete: progress >= 1,
    pinned,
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
  const remainingMinutes =
    Math.max(0, active.expectedDurationHours - active.elapsedHours) * 60;
  return {
    id: "research",
    label: "RESEARCH RUN",
    title: compactGoalTitle(project.name),
    progress,
    progressLabel: `${Math.round(progress * 100)}% · ${active.elapsedHours.toFixed(1)} / ${active.expectedDurationHours.toFixed(1)}h`,
    etaLabel:
      progress >= 1
        ? "READY · resolve result"
        : etaLabel(
            remainingMinutes,
            speed,
            state.jobs.paused,
            "NO SAFE ROUTE NOW",
          ),
    etaMinutes:
      progress >= 1 || state.jobs.paused
        ? progress >= 1
          ? 0
          : null
        : remainingMinutes / safeSpeed(speed),
    detail: `${project.name}. ${project.question}`,
    bottleneck: `Committed cost ${active.committedCost.toFixed(2)} · evidence is still uncertain.`,
    actionLabel: "Open Research to inspect the run",
    complete: progress >= 1,
    pinned,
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
  };
}

export function isSimultaneousGoalId(
  value: unknown,
): value is SimultaneousGoalId {
  return ["personal", "job", "research", "project", "prestige"].includes(
    value as string,
  );
}

export function loadSimultaneousGoalPin(): SimultaneousGoalId | null {
  try {
    const value = localStorage.getItem(SIMULTANEOUS_GOAL_PIN_KEY);
    return isSimultaneousGoalId(value) ? value : null;
  } catch {
    return null;
  }
}

export function persistSimultaneousGoalPin(
  goal: SimultaneousGoalId | null,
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
  pinnedGoalId: SimultaneousGoalId | null = null,
  onboardingActive = false,
): readonly SimultaneousGoal[] {
  if (onboardingActive) return [];
  const personal = personalGoalId
    ? personalGoalOption(state, personalGoalId, undefined, timeSpeed)
    : null;
  const candidates = [
    personal ? personalGoalCard(personal, pinnedGoalId === "personal") : null,
    jobCard(state, timeSpeed, pinnedGoalId === "job"),
    researchCard(state, timeSpeed, pinnedGoalId === "research"),
    projectCard(state, pinnedGoalId === "project"),
    prestigeCard(state, pinnedGoalId === "prestige"),
  ].filter((goal): goal is SimultaneousGoal => goal !== null);
  const pinned = candidates.find((goal) => goal.pinned);
  const ordered = pinned
    ? [pinned, ...candidates.filter((goal) => goal.id !== pinned.id)]
    : candidates;
  return ordered.slice(0, 3);
}

export function SimultaneousGoalsStrip({
  goals,
  pinnedGoalId,
  onPinChange,
}: {
  goals: readonly SimultaneousGoal[];
  pinnedGoalId: SimultaneousGoalId | null;
  onPinChange: (goal: SimultaneousGoalId | null) => void;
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
        <small>{goals.length}/3 live</small>
      </div>
      <div className="simultaneous-goals-grid">
        {goals.map((goal) => (
          <button
            key={goal.id}
            type="button"
            className={`simultaneous-goal ${goal.pinned ? "is-pinned" : ""}`}
            data-testid={`simultaneous-goal-${goal.id}`}
            aria-label={`Info for ${goal.title}`}
            onClick={(event) => {
              detailOrigin.current = event.currentTarget;
              setDetailId(goal.id);
            }}
          >
            <span className="simultaneous-goal-label">{goal.label}</span>
            <strong>{goal.title}</strong>
            <span className="simultaneous-goal-progress" aria-hidden="true">
              <i style={{ width: `${goal.progress * 100}%` }} />
            </span>
            <small>{goal.progressLabel}</small>
            <em>{goal.etaLabel}</em>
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
              onClick={() =>
                onPinChange(pinnedGoalId === detail.id ? null : detail.id)
              }
            >
              {pinnedGoalId === detail.id ? "Unpin goal" : "Pin goal"}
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
