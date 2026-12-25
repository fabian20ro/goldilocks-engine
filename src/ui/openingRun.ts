import { findModule } from "../simulation/catalog";
import { formatCompactCurrency } from "../simulation/currency";
import {
  autoJobsUnlockProgress,
  getSimulationAgeHours,
} from "../simulation/engine";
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
  | "fund-investment";

export interface OpeningRunCue {
  phase: OpeningRunPhase;
  title: string;
  /** Short, always-visible action label; detail remains in the accessible name. */
  visibleLabel: string;
  body: string;
  requiredTab: "jobs" | "upgrades" | "build";
  progressPercent: number;
  completedJobs: number;
  targetJobs: number;
  targetName: string | null;
}

const OPENING_JOB_TARGET = 3;
// The engine advances about 17.5 simulated hours during a 15-minute real-time check
// (70 ms simulation quanta). Keep the cue through that opening window, while
// still removing it from genuinely advanced saves.
const OPENING_WINDOW_HOURS = 18;

function compactInvestmentName(targetName: string): string {
  if (targetName.includes("Expansion")) return "Expansion I";
  if (targetName.includes("GPU")) return "GPU";
  return targetName;
}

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
  if (state.firstSession.purchasedModuleId === "legacy-session") return null;
  if (getSimulationAgeHours(state) > OPENING_WINDOW_HOURS) return null;

  const completedJobs = state.jobs.completed;
  const installedModuleName = state.firstSession.purchasedModuleId
    ? findModule(state.firstSession.purchasedModuleId)?.name
    : undefined;
  if (completedJobs < OPENING_JOB_TARGET) {
    const remaining = OPENING_JOB_TARGET - completedJobs;
    return {
      phase: "repeat-deliveries",
      title: `Run ${remaining} more ${remaining === 1 ? "delivery" : "deliveries"}`,
      visibleLabel: `${remaining} ${remaining === 1 ? "delivery" : "deliveries"} → Auto Jobs`,
      body: `${installedModuleName ?? "Your new module"} is installed. Three successful deliveries unlock Auto Jobs and keep the rig earning between decisions.`,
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

  const autoJobsUnlocked = autoJobsUnlockProgress(state).unlocked;
  if (!autoJobsUnlocked) {
    return {
      phase: "enable-automation",
      title: "Complete the Auto Jobs gate",
      visibleLabel: "Auto Jobs gate → Jobs",
      body: "Three successful deliveries are complete. Keep the next viable route running until reputation opens Auto Jobs.",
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
      visibleLabel: "Expand or GPU",
      body: "Pick Expansion I for more pipeline positions or the used GPU for more compute. Auto Jobs is optional and stays off until you enable it.",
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
      visibleLabel:
        remaining > 0
          ? `${formatCompactCurrency(remaining)} → ${compactInvestmentName(targetName)}`
          : `${compactInvestmentName(targetName)} ready`,
      body: `${targetName} is the next opening goal. ${remaining > 0 ? `Earn ${remaining.toFixed(2)} more, then make the purchase explicitly.` : "It is ready for your explicit purchase or equip action."}`,
      requiredTab: "upgrades",
      progressPercent: Math.min(100, target.fundedPercent),
      completedJobs,
      targetJobs: OPENING_JOB_TARGET,
      targetName,
    };
  }

  return null;
}
