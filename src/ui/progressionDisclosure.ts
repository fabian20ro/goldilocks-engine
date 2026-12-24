import {
  getModule,
  pipelineExpansions,
  starterModuleIds,
} from "../simulation/catalog";
import {
  autoJobsUnlockProgress,
  autoUpgradesUnlockProgress,
} from "../simulation/engine";
import { prestigeReadiness } from "../simulation/prestige";
import type { SimulationState } from "../simulation/types";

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

function recognised(state: SimulationState): boolean {
  return state.jobs.completed >= 1 || state.resources.reputation >= 0.15;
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
  const expansionOwned = state.ownedExpansionIds.includes(expansion.id);
  const researchReady = recognised(state);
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
        : meaningfulModuleOwned && starterDone
          ? "current"
          : starterDone
            ? "current"
            : "locked",
      progress: meaningfulModuleInstalled
        ? 1
        : meaningfulModuleOwned
          ? 0.85
          : boundedProgress(state.resources.money / module.purchaseCost),
      progressLabel: meaningfulModuleInstalled
        ? "installed"
        : meaningfulModuleOwned
          ? "owned · place in Build"
          : `${Math.min(state.resources.money, module.purchaseCost).toFixed(2)}/${module.purchaseCost.toFixed(2)} cash`,
      requirement: meaningfulModuleOwned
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
      requirement:
        "First Recognition · one accepted delivery or 0.15 reputation",
      hint: "Inspect one question before spending an experiment.",
    }),
    feature("world", {
      label: "Hype & Fear",
      shortLabel: "World",
      status: worldComplete
        ? "complete"
        : researchReady
          ? "available"
          : "locked",
      progress: worldComplete ? 1 : researchReady ? 0.5 : 0,
      progressLabel: worldComplete
        ? "deadline resolved"
        : researchReady
          ? "recognition earned"
          : "waiting for recognition",
      requirement:
        "First Recognition · one accepted delivery or 0.15 reputation",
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
      label: "Automation rails",
      shortLabel: "Automate",
      status: automationReady
        ? "complete"
        : autoJobs.unlocked || state.jobs.completed >= 3
          ? "current"
          : "locked",
      progress: automationReady
        ? 1
        : Math.min(
            0.99,
            (Math.min(1, state.jobs.completed / 3) +
              Math.min(1, state.resources.reputation / 0.1) +
              (autoJobs.unlocked ? 1 : 0)) /
              3,
          ),
      progressLabel: automationReady
        ? "Auto Jobs + Auto Upgrades"
        : `${autoJobs.requirements[0]} · ${autoJobs.requirements[1]}`,
      requirement:
        "Auto Jobs: 3 manual jobs + 0.10 rep; Auto Upgrades adds 6 jobs + 0.25 rep",
      hint: "Automation is earned after manual competence; it never bypasses accounting or risk.",
    }),
    feature("prestige", {
      label: "Prestige lessons",
      shortLabel: "Prestige",
      status: prestige.ready
        ? "complete"
        : state.jobs.completed >= 8
          ? "current"
          : "locked",
      progress: prestige.ready
        ? 1
        : Math.min(
            0.99,
            (Math.min(1, state.jobs.completed / 12) +
              Math.min(1, state.career.evaluation.coverage / 0.72) +
              Math.min(1, prestige.count / 1)) /
              3,
          ),
      progressLabel: prestige.ready
        ? `${prestige.count} lesson${prestige.count === 1 ? "" : "s"} carried`
        : `${Math.min(12, state.jobs.completed)}/12 jobs · ${Math.round(state.career.evaluation.coverage * 100)}%/72% coverage`,
      requirement:
        "Exit milestones + 12 Jobs + credible private evidence at 72% coverage",
      hint: "Carry one bounded lesson into the next run; prestige never erases a save silently.",
    }),
  ];

  const current = currentFeature(features);
  const next =
    features.find(
      (item) => item.id !== current.id && item.status !== "complete",
    ) ?? null;

  const physicalRank = state.laboratory.unlocked
    ? 3
    : state.research.activeProject !== null ||
        state.research.frontier.completedProjectIds.length > 0 ||
        state.research.recruitedResearcherIds.length > 0
      ? 2
      : state.activeExpansionId !== null ||
          expansionOwned ||
          state.hardwareId !== "bedroom-cpu"
        ? 1
        : 0;
  const physicalLabel = [
    "Bedroom rig",
    "GPU bench",
    "Research studio",
    "Local lab",
  ][physicalRank]!;

  return {
    current,
    next,
    features,
    physicalRank,
    physicalLabel,
    meaningfulModuleInstalled,
  };
}
