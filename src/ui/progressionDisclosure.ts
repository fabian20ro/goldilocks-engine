import {
  getModule,
  pipelineExpansions,
  starterModuleIds,
} from "../simulation/catalog";
import {
  autoJobsUnlockProgress,
  autoUpgradesUnlockProgress,
} from "../simulation/engine";
import { hypeFearRecognition } from "../simulation/hypeFear";
import { prestigeReadiness } from "../simulation/prestige";
import { researchRecognition } from "../simulation/research";
import type { SimulationState } from "../simulation/types";
import { selectWorkshopStage } from "./workshopStage";

export type ProgressionFeatureId =
  | "starter-work"
  | "meaningful-module"
  | "workstation-expansion"
  | "research"
  | "world"
  | "laboratory"
  | "automation"
  | "prestige";

export type ProgressionFeatureStatus =
  | "current"
  | "available"
  | "complete"
  | "locked";

export interface ProgressionFeature {
  id: ProgressionFeatureId;
  label: string;
  shortLabel: string;
  status: ProgressionFeatureStatus;
  progress: number;
  progressLabel: string;
  requirement: string;
  hint: string;
}

export interface ProgressionDisclosure {
  current: ProgressionFeature;
  next: ProgressionFeature | null;
  features: readonly ProgressionFeature[];
  physicalRank: number;
  physicalLabel: string;
  meaningfulModuleInstalled: boolean;
}

const expansion = pipelineExpansions[0]!;
const module = getModule("precision-cleaner");

function feature(
  id: ProgressionFeatureId,
  values: Omit<ProgressionFeature, "id">,
): ProgressionFeature {
  return { id, ...values };
}

function boundedProgress(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function researchContext(state: SimulationState) {
  return {
    seed: state.seed,
    jobsCompleted: state.jobs.completed,
    reputation: state.resources.reputation,
    privateCoverage: state.career.evaluation.coverage,
    competitionSubmissions: state.career.competition.submissions,
    productReleased: state.career.product.released,
  };
}

function researchRecognitionRequirement(state: SimulationState): string {
  const earned = [
    state.jobs.completed >= 1 ? "delivery" : null,
    state.resources.reputation >= 0.15 ? "rep" : null,
    state.career.competition.submissions >= 1 ? "Cup" : null,
    state.career.product.released ? "product" : null,
  ].filter((value): value is string => value !== null);
  return earned.length > 0
    ? `First Recognition · ${earned.join(" + ")} gate open`
    : "First Recognition · 1 delivery, 0.15 rep, Cup entry, or product release";
}

function worldRecognitionRequirement(state: SimulationState): string {
  return state.career.product.released
    ? "First Recognition · product release opens the world"
    : "First Recognition · 1 delivery, 0.15 rep, or product release";
}

function moduleInstalled(state: SimulationState): boolean {
  return state.slots.some(
    (slot) =>
      slot.moduleId !== null && !starterModuleIds.includes(slot.moduleId),
  );
}

function moduleOwned(state: SimulationState): boolean {
  return state.ownedModuleIds.some((id) => !starterModuleIds.includes(id));
}

function currentFeature(
  features: readonly ProgressionFeature[],
): ProgressionFeature {
  return (
    features.find((item) => item.status === "current") ??
    features.find((item) => item.status === "available") ??
    features.at(-1)!
  );
}

/**
 * Compact, state-derived map of the player-facing progression gates.
 *
 * The map is deliberately presentation-only: it does not add commands or
 * mutate a save. Every threshold here mirrors an existing engine gate so a
 * lock preview cannot promise a route that the simulation does not accept.
 */
export function selectProgressionDisclosure(
  state: SimulationState,
): ProgressionDisclosure {
  const starterDone = state.jobs.completed > 0;
  const meaningfulModuleOwned = moduleOwned(state);
  const meaningfulModuleInstalled = moduleInstalled(state);
  const meaningfulModuleCompleted =
    meaningfulModuleInstalled || state.firstSession.step === "complete";
  const expansionOwned = state.ownedExpansionIds.includes(expansion.id);
  const context = researchContext(state);
  const researchReady = researchRecognition(context);
  const worldReady = hypeFearRecognition({
    jobsCompleted: state.jobs.completed,
    reputation: state.resources.reputation,
    productReleased: state.career.product.released,
  });
  const researchComplete =
    state.research.frontier.completedProjectIds.length > 0;
  const worldComplete = state.hypeFear.lastResponse !== null;
  const autoJobs = autoJobsUnlockProgress(state);
  const autoUpgrades = autoUpgradesUnlockProgress(state);
  const automationReady = autoJobs.unlocked && autoUpgrades.unlocked;
  const prestige = prestigeReadiness(state);
  const labRequirements = [
    state.career.exitAchieved,
    state.research.frontier.completedProjectIds.length > 0,
    state.hypeFear.unlocked,
    state.hypeFear.lastResponse !== null,
  ];
  const labProgress = labRequirements.filter(Boolean).length;
  const laboratoryReady = state.laboratory.unlocked;

  const features: ProgressionFeature[] = [
    feature("starter-work", {
      label: "First settlement",
      shortLabel: "Earn",
      status: starterDone ? "complete" : "current",
      progress: starterDone ? 1 : 0,
      progressLabel: `${Math.min(1, state.jobs.completed)}/1 settlement`,
      requirement: "Settle one safe starter job",
      hint: "A completed job reveals the real cash loop and the next route.",
    }),
    feature("meaningful-module", {
      label: "Meaningful module",
      shortLabel: "Improve",
      status: meaningfulModuleInstalled
        ? "complete"
        : meaningfulModuleCompleted
          ? "complete"
          : meaningfulModuleOwned && starterDone
            ? "current"
            : starterDone
              ? "current"
              : "locked",
      progress: meaningfulModuleInstalled
        ? 1
        : meaningfulModuleCompleted
          ? 1
          : meaningfulModuleOwned
            ? 0.85
            : boundedProgress(state.resources.money / module.purchaseCost),
      progressLabel: meaningfulModuleInstalled
        ? "installed"
        : meaningfulModuleCompleted
          ? "completed earlier"
          : meaningfulModuleOwned
            ? "owned · place in Build"
            : `${Math.min(state.resources.money, module.purchaseCost).toFixed(2)}/${module.purchaseCost.toFixed(2)} cash`,
      requirement: meaningfulModuleCompleted
        ? "Meaningful module already completed"
        : meaningfulModuleOwned
          ? `Place owned ${module.name} in Build`
          : `Buy and place ${module.name} · ${module.purchaseCost.toFixed(2)} cash`,
      hint: "The first paid module changes the rail, not just the inventory.",
    }),
    feature("workstation-expansion", {
      label: "Workstation Expansion I",
      shortLabel: "Expand",
      status: expansionOwned
        ? "complete"
        : meaningfulModuleInstalled
          ? "current"
          : "locked",
      progress: boundedProgress(state.resources.money / expansion.purchaseCost),
      progressLabel: expansionOwned
        ? "owned"
        : `${Math.min(state.resources.money, expansion.purchaseCost).toFixed(2)}/${expansion.purchaseCost.toFixed(2)} cash`,
      requirement: `Buy ${expansion.name} · ${expansion.purchaseCost.toFixed(2)} cash`,
      hint: "Adds three empty process positions; it never auto-fills them.",
    }),
    feature("research", {
      label: "Research console",
      shortLabel: "Research",
      status: researchComplete
        ? "complete"
        : researchReady
          ? "available"
          : "locked",
      progress: boundedProgress(
        Math.max(state.jobs.completed, state.resources.reputation / 0.15),
      ),
      progressLabel: researchComplete
        ? "first result recorded"
        : researchReady
          ? "recognition earned"
          : `${Math.min(1, state.jobs.completed)}/1 job · ${Math.min(0.15, state.resources.reputation).toFixed(2)}/0.15 rep`,
      requirement: researchRecognitionRequirement(state),
      hint: "Inspect one question before spending an experiment.",
    }),
    feature("world", {
      label: "Hype & Fear",
      shortLabel: "World",
      status: worldComplete ? "complete" : worldReady ? "available" : "locked",
      progress: worldComplete ? 1 : worldReady ? 0.5 : 0,
      progressLabel: worldComplete
        ? "deadline resolved"
        : worldReady
          ? "recognition earned · response next"
          : "waiting for recognition",
      requirement: worldRecognitionRequirement(state),
      hint: "Public pressure appears only after capability has evidence.",
    }),
    feature("laboratory", {
      label: "Local Laboratory",
      shortLabel: "Lab",
      status: laboratoryReady
        ? "complete"
        : labProgress > 0
          ? "current"
          : "locked",
      progress: laboratoryReady ? 1 : labProgress / labRequirements.length,
      progressLabel: laboratoryReady
        ? "unlocked"
        : `${labProgress}/${labRequirements.length} gates`,
      requirement:
        "Exit + one research result + recognition + one resolved deadline",
      hint: "Capacity, collaborators, and megaprojects appear together at the lab gate.",
    }),
    feature("automation", {
      label: autoJobs.unlocked ? "Auto Upgrades" : "Auto Jobs",
      status: automationReady
        ? "complete"
        : autoJobs.unlocked || state.jobs.completed >= 3
          ? "current"
          : "locked",
      progress: automationReady
        ? 1
        : autoJobs.unlocked
          ? Math.min(
              0.99,
              (Math.min(
                1,
                (state.autoJobs?.manualCompleted ?? state.jobs.completed) / 6,
              ) +
                Math.min(1, state.resources.reputation / 0.25) +
                (autoJobs.unlocked ? 1 : 0)) /
                3,
            )
          : Math.min(
              0.99,
              (Math.min(1, state.jobs.completed / 3) +
                Math.min(1, state.resources.reputation / 0.1) +
                (autoJobs.unlocked ? 1 : 0)) /
                3,
            ),
      progressLabel: automationReady
        ? "Auto Jobs + Auto Upgrades"
        : autoJobs.unlocked
          ? `Auto Upgrades · ${autoUpgrades.requirements[0]} · ${autoUpgrades.requirements[1]}`
          : `Auto Jobs · ${autoJobs.requirements[0]} · ${autoJobs.requirements[1]}`,
      shortLabel: autoJobs.unlocked ? "Upgrades" : "Auto",
      requirement: autoJobs.unlocked
        ? "Auto Upgrades · 6 manual jobs + 0.25 rep + Auto Jobs"
        : "Auto Jobs · 3 manual jobs + 0.10 rep",
      hint: "Automation is earned after manual competence; it never bypasses accounting or risk.",
    }),
    feature("prestige", {
      label: "Prestige lessons",
      shortLabel: "Prestige",
      status: prestige.ready
        ? "complete"
        : state.jobs.completed >= 8 ||
            state.career.exitAchieved ||
            state.career.evaluation.coverage > 0 ||
            prestige.lessons.some((lesson) => lesson.earned)
          ? "current"
          : "locked",
      progress: prestige.ready
        ? 1
        : Math.min(
            0.99,
            (Math.min(1, state.jobs.completed / 12) +
              Math.min(1, state.career.evaluation.coverage / 0.72) +
              Math.min(
                1,
                prestige.lessons.filter((lesson) => lesson.earned).length,
              )) /
              3,
          ),
      progressLabel: prestige.ready
        ? `${prestige.lessons.filter((lesson) => lesson.earned).length}/${prestige.lessons.length} lessons earned`
        : `${Math.min(12, state.jobs.completed)}/12 jobs · ${Math.round(state.career.evaluation.coverage * 100)}%/72% coverage · ${prestige.lessons.filter((lesson) => lesson.earned).length}/${prestige.lessons.length} lessons`,
      requirement:
        "Exit milestones + 12 Jobs + credible private evidence at 72% coverage",
      hint: "Carry one bounded lesson into the next run; prestige never erases a save silently.",
    }),
  ];

  const current = currentFeature(features);
  const next =
    features.find(
      (item) => item.id !== current.id && item.status !== "complete",
    ) ?? (current.status === "complete" ? null : current);
  const workshopStage = selectWorkshopStage(state);

  return {
    current,
    next,
    features,
    physicalRank: workshopStage.rank,
    physicalLabel: workshopStage.label,
    meaningfulModuleInstalled,
  };
}
