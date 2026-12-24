import type { SimulationState } from "../simulation/types";
import {
  investmentFocusOptions,
  type InvestmentFocusId,
} from "./investmentFocus";
import { personalGoalOption, type PersonalGoalId } from "./personalGoals";

export type OpeningRunPhase =
  | "repeat-deliveries"
  | "enable-automation"
  | "choose-investment"
  | "fund-investment"
  | "watch-impact";

export interface OpeningRunCue {
  phase: OpeningRunPhase;
  title: string;
  body: string;
  requiredTab: "jobs" | "upgrades" | "build";
  progressPercent: number;
  completedJobs: number;
  targetJobs: number;
  targetName: string | null;
}

const OPENING_JOB_TARGET = 3;

/**
 * Presentation-only continuation after the finite first-session handoff.
 * It keeps the opening rhythm visible until the player reaches a durable
 * post-module choice. It never dispatches, persists, or changes the engine.
 */
export function selectOpeningRunCue(
  state: SimulationState,
  investmentFocus: InvestmentFocusId | null = null,
  personalGoal: PersonalGoalId | null = null,
): OpeningRunCue | null {
  if (state.firstSession.step !== "complete") return null;

  const completedJobs = state.jobs.completed;
  if (completedJobs < OPENING_JOB_TARGET) {
    const remaining = OPENING_JOB_TARGET - completedJobs;
    return {
      phase: "repeat-deliveries",
      title: `Run ${remaining} more ${remaining === 1 ? "delivery" : "deliveries"}`,
      body: "Precision Cleaner is installed. Three successful deliveries unlock Auto Jobs and keep the rig earning between decisions.",
      requiredTab: "jobs",
      progressPercent: Math.min(
        100,
        (completedJobs / OPENING_JOB_TARGET) * 100,
      ),
      completedJobs,
      targetJobs: OPENING_JOB_TARGET,
      targetName: "Auto Jobs",
    };
  }

  if (!state.autoJobs?.unlocked) {
    return {
      phase: "enable-automation",
      title: "Complete the Auto Jobs gate",
      body: "Three successful deliveries are complete. Keep the next viable route running until reputation opens Auto Jobs.",
      requiredTab: "jobs",
      progressPercent: 100,
      completedJobs,
      targetJobs: OPENING_JOB_TARGET,
      targetName: "Auto Jobs",
    };
  }

  if (!state.autoJobs.enabled) {
    return {
      phase: "enable-automation",
      title: "Turn on Auto Jobs",
      body: "Automation is unlocked. Enable it in Jobs when you are ready to leave the rig operating between visits.",
      requiredTab: "jobs",
      progressPercent: 100,
      completedJobs,
      targetJobs: OPENING_JOB_TARGET,
      targetName: "Auto Jobs",
    };
  }

  const personal = personalGoalOption(state, personalGoal, undefined, 1);
  const focus = investmentFocusOptions(state).find(
    (option) => option.id === investmentFocus,
  );
  const target = personal ?? focus;

  if (!target) {
    return {
      phase: "choose-investment",
      title: "Choose your next investment",
      body: "Pick Expansion I for more pipeline positions or the used GPU for more compute. Your choice sets the next opening objective.",
      requiredTab: "upgrades",
      progressPercent: 100,
      completedJobs,
      targetJobs: OPENING_JOB_TARGET,
      targetName: "Expansion I or Used GPU",
    };
  }

  const achieved = "achieved" in target ? target.achieved : target.active;
  if (!achieved) {
    const remaining =
      "remainingCost" in target ? target.remainingCost : target.remaining;
    const targetName = target.targetName;
    return {
      phase: "fund-investment",
      title: `Fund ${targetName}`,
      body: `${targetName} is the next opening goal. ${remaining > 0 ? `Earn ${remaining.toFixed(2)} more, then make the purchase explicitly.` : "It is ready for your explicit purchase or equip action."}`,
      requiredTab: "upgrades",
      progressPercent: Math.min(100, target.fundedPercent),
      completedJobs,
      targetJobs: OPENING_JOB_TARGET,
      targetName,
    };
  }

  return {
    phase: "watch-impact",
    title: "Watch the next bottleneck",
    body: `${target.targetName} is active. Run one more delivery, then compare the bottleneck it changed in Build.`,
    requiredTab: "build",
    progressPercent: 100,
    completedJobs,
    targetJobs: OPENING_JOB_TARGET,
    targetName: target.targetName,
  };
}
