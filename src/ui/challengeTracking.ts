import {
  calculateMetrics,
  estimateWorkloadOffer,
  getSimulationAgeHours,
  getWorkloadQuote,
} from "../simulation/engine";
import {
  findHardware,
  findModule,
  getHardware,
  getWorkload,
} from "../simulation/catalog";
import { currentBuildSnapshot } from "../simulation/buildComparison";
import type {
  BuildSnapshot,
  OptimizationChallengeId,
  OptimizationChallengeState,
  SimulationState,
} from "../simulation/types";
import {
  challengeDefinition,
  challengeIsUnlocked,
  OPTIMIZATION_CHALLENGE_DEFINITIONS,
} from "../simulation/optimizationChallenges";
import { projectModuleImpactForWorkload } from "./pipelineExperience";

export const CHALLENGE_TRACKING_KEY = "goldilocks-challenge-tracking-v1";

export interface ChallengeTrackingPreference {
  trackedChallengeId: OptimizationChallengeId | null;
  recommendationsEnabled: boolean;
}

const emptyPreference = (): ChallengeTrackingPreference => ({
  trackedChallengeId: null,
  recommendationsEnabled: true,
});

export function isOptimizationChallengeId(
  value: unknown,
): value is OptimizationChallengeId {
  return (
    typeof value === "string" &&
    OPTIMIZATION_CHALLENGE_DEFINITIONS.some((item) => item.id === value)
  );
}

export function loadChallengeTracking(): ChallengeTrackingPreference {
  try {
    const raw = localStorage.getItem(CHALLENGE_TRACKING_KEY);
    if (!raw) return emptyPreference();
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return emptyPreference();
    const value = parsed as Record<string, unknown>;
    return {
      trackedChallengeId: isOptimizationChallengeId(value.trackedChallengeId)
        ? value.trackedChallengeId
        : null,
      recommendationsEnabled:
        typeof value.recommendationsEnabled === "boolean"
          ? value.recommendationsEnabled
          : true,
    };
  } catch {
    return emptyPreference();
  }
}

export function persistChallengeTracking(
  preference: ChallengeTrackingPreference,
): void {
  try {
    localStorage.setItem(CHALLENGE_TRACKING_KEY, JSON.stringify(preference));
  } catch {
    // Tracking is an advisory preference. Storage failure must not affect a run.
  }
}

export interface ChallengeProgressView {
  id: OptimizationChallengeId;
  title: string;
  current: number;
  target: number;
  best: number;
  tier: 0 | 1 | 2 | 3;
  unlocked: boolean;
  complete: boolean;
  remaining: number;
  progressPercent: number;
  targetLabel: string;
}

export function challengeProgressView(
  id: OptimizationChallengeId,
  challengeState: OptimizationChallengeState,
): ChallengeProgressView {
  const definition = challengeDefinition(id);
  const progress = challengeState.progress.find((item) => item.id === id);
  const unlocked = challengeIsUnlocked(definition, challengeState);
  const tier = progress?.tier ?? 0;
  // Perfectionist has a separate live streak counter. Reading that field here
  // keeps the compact tracker honest between settlements and after a failure.
  const current =
    id === "perfectionist"
      ? (progress?.currentStreak ?? 0)
      : (progress?.currentValue ?? 0);
  const best = progress?.bestValue ?? 0;
  const complete = tier >= 3;
  const target = complete
    ? definition.tiers[2]
    : definition.tiers[Math.min(2, tier) as 0 | 1 | 2];
  return {
    id,
    title: definition.title,
    current,
    target,
    best,
    tier,
    unlocked,
    complete,
    remaining: Math.max(0, target - current),
    progressPercent: target > 0 ? Math.min(100, (current / target) * 100) : 0,
    targetLabel: definition.targetLabel,
  };
}

function unfinished(
  definitionId: OptimizationChallengeId,
  challenges: OptimizationChallengeState,
): boolean {
  return challengeProgressView(definitionId, challenges).tier < 3;
}

export interface ChallengeRecommendation {
  challenge: ChallengeProgressView;
  headline: string;
  detail: string;
  actionLabel: string;
  actionTab: "build" | "jobs" | "upgrades" | "inspect";
  confidence: "observed" | "configuration";
}

function challengeFitScore(
  id: OptimizationChallengeId,
  state: SimulationState,
): number {
  const metrics = calculateMetrics(state);
  const hardware = findHardware(state.hardwareId);
  const offer = estimateWorkloadOffer(
    metrics,
    getWorkloadQuote(state, state.workloadId),
  );
  const lowPower =
    hardware !== undefined &&
    hardware.watts * (state.computeAllocation / 100) <= 60;
  const efficient =
    offer.expectedGrossPayout > 0 &&
    1 - offer.expectedNet / offer.expectedGrossPayout <= 0.35;
  switch (id) {
    case "green-computing":
      return lowPower && offer.expectedNet > 0 ? 8 : lowPower ? 5 : 2;
    case "speed-demon":
      return metrics.throughputPerMinute >= 15 ? 7 : 3;
    case "perfectionist":
      return metrics.reliability >= 0.999 ? 7 : 4;
    case "budget-genius":
      return hardware && hardware.purchaseCost <= 50 && offer.expectedNet > 0
        ? 6
        : 2;
    case "minimalist":
      return state.workloadId === "long-document" &&
        state.slots.filter(
          (slot) => slot.slotId.startsWith("process-") && slot.moduleId,
        ).length <= 3
        ? 7
        : 1;
    case "heavy-lifter":
      return state.workloadId === "long-document" && offer.expectedNet > 0
        ? 6
        : 1;
    case "reliability-first":
      return metrics.reliability >= 0.999 ? 7 : 4;
    case "workload-tour":
      return 5;
    case "low-waste":
      return efficient && offer.expectedNet > 0 ? 7 : 3;
    case "recovery-artist":
      return state.meta.performance?.recent.at(-1)?.success === false ? 9 : 1;
  }
}

function recommendationFor(
  id: OptimizationChallengeId,
  state: SimulationState,
  challenges: OptimizationChallengeState,
): ChallengeRecommendation {
  const challenge = challengeProgressView(id, challenges);
  const definition = challengeDefinition(id);
  const metrics = calculateMetrics(state);
  const hardware = findHardware(state.hardwareId);
  const offer = estimateWorkloadOffer(
    metrics,
    getWorkloadQuote(state, state.workloadId),
  );
  let headline = `Keep ${definition.title} in view`;
  let detail = `${challenge.remaining} ${definition.targetLabel} to ${challenge.tier >= 3 ? "finish" : "reach the next medal"}.`;
  let actionLabel = "Queue a measured job";
  let actionTab: ChallengeRecommendation["actionTab"] = "jobs";
  let confidence: ChallengeRecommendation["confidence"] = "observed";

  switch (id) {
    case "green-computing":
      if (hardware && hardware.watts * (state.computeAllocation / 100) > 60) {
        headline = "Lower the live power draw";
        detail = `Current draw is ${Math.round(hardware.watts * (state.computeAllocation / 100))} W. Reduce allocation or equip a lower-power rig before settling profitable work.`;
        actionLabel = "Open Build";
        actionTab = "build";
        confidence = "configuration";
      } else {
        headline = "Settle profitable work under 60 W";
        detail = `${challenge.remaining} profitable low-power job${challenge.remaining === 1 ? "" : "s"} remain. The live offer is ${offer.guaranteedFailure ? "not safe yet" : "ready to observe"}.`;
      }
      break;
    case "speed-demon":
      headline = "Shorten the delivery window";
      detail = `${challenge.remaining} measured fast window${challenge.remaining === 1 ? "" : "s"} remain. Raise throughput with a compatible module or faster rig, then settle enough jobs to observe it.`;
      actionLabel = "Compare upgrades";
      actionTab = "upgrades";
      confidence = "configuration";
      break;
    case "perfectionist":
    case "reliability-first":
      if (metrics.reliability < 0.999) {
        headline = "Remove the reliability bottleneck";
        detail = `Modeled reliability is ${Math.round(metrics.reliability * 100)}%. Reduce overclock or use a more reliable module before starting the streak.`;
        actionLabel = "Open Build";
        actionTab = "build";
        confidence = "configuration";
      } else {
        headline = "Start a clean measured streak";
        detail = `${challenge.remaining} successful settlement${challenge.remaining === 1 ? "" : "s"} remain. A failure resets the current streak.`;
      }
      break;
    case "budget-genius":
      if (hardware && hardware.purchaseCost > 50) {
        headline = "Switch to a budget rig";
        detail = `${hardware.name} costs ${hardware.purchaseCost} at purchase. Equip an owned rig at $50 or less to qualify new profitable jobs.`;
        actionLabel = "Open Upgrades";
        actionTab = "upgrades";
        confidence = "configuration";
      } else {
        headline = "Keep profitable work on the budget rig";
        detail = `${challenge.remaining} profitable budget job${challenge.remaining === 1 ? "" : "s"} remain.`;
      }
      break;
    case "minimalist":
      if (state.workloadId !== "long-document") {
        headline = "Select Long Document";
        detail =
          "Minimalist only advances on profitable Long Document settlements with three or fewer process modules.";
        actionLabel = "Open Jobs";
        actionTab = "jobs";
      } else {
        const processModules = state.slots.filter(
          (slot) => slot.slotId.startsWith("process-") && slot.moduleId,
        ).length;
        headline =
          processModules <= 3
            ? "Settle a lean Long Document"
            : "Remove a process module";
        detail = `${processModules} process modules are installed. The challenge allows at most 3.`;
        actionLabel =
          processModules <= 3 ? "Queue Long Document" : "Open Build";
        actionTab = processModules <= 3 ? "jobs" : "build";
        confidence = "configuration";
      }
      break;
    case "heavy-lifter":
      headline =
        state.workloadId === "long-document"
          ? "Repeat the profitable heavy workload"
          : "Switch to Long Document";
      detail =
        state.workloadId === "long-document"
          ? `${challenge.remaining} profitable Long Document job${challenge.remaining === 1 ? "" : "s"} remain.`
          : "Heavy Lifter only advances on profitable Long Document settlements.";
      actionLabel =
        state.workloadId === "long-document"
          ? "Queue Long Document"
          : "Open Jobs";
      actionTab = "jobs";
      break;
    case "workload-tour": {
      const unlocked = state.unlockedWorkloadIds.filter(
        (workloadId) =>
          !challenges.progress
            .find((item) => item.id === "workload-tour")
            ?.distinctWorkloadIds.includes(workloadId),
      );
      headline = "Visit a different workload";
      detail = `${challenge.remaining} distinct workload${challenge.remaining === 1 ? "" : "s"} remain in this run.${unlocked[0] ? ` Try ${getWorkload(unlocked[0]).name}.` : ""}`;
      actionLabel = "Open Jobs";
      actionTab = "jobs";
      break;
    }
    case "low-waste":
      if (offer.expectedGrossPayout > 0) {
        const waste = 1 - offer.expectedNet / offer.expectedGrossPayout;
        headline =
          waste <= 0.35
            ? "Settle another efficient job"
            : "Lower operating waste";
        detail = `Projected waste is ${Math.round(waste * 100)}%. The challenge needs 35% or less on profitable jobs.`;
        actionLabel = waste <= 0.35 ? "Queue a job" : "Compare modules";
        actionTab = waste <= 0.35 ? "jobs" : "upgrades";
        confidence = "configuration";
      }
      break;
    case "recovery-artist":
      headline = "Recover deliberately after a failure";
      detail =
        "This challenge is observed-only. After a failed settlement, complete one successful job to record the recovery.";
      actionLabel = "Open Jobs";
      actionTab = "jobs";
      break;
  }
  return { challenge, headline, detail, actionLabel, actionTab, confidence };
}

export function recommendChallenge(
  state: SimulationState,
  challenges: OptimizationChallengeState,
  trackedChallengeId: OptimizationChallengeId | null,
): ChallengeRecommendation | null {
  const candidate =
    trackedChallengeId &&
    challengeIsUnlocked(challengeDefinition(trackedChallengeId), challenges) &&
    unfinished(trackedChallengeId, challenges)
      ? trackedChallengeId
      : OPTIMIZATION_CHALLENGE_DEFINITIONS.find(
          (definition) =>
            challengeIsUnlocked(definition, challenges) &&
            unfinished(definition.id, challenges),
        )?.id;
  return candidate ? recommendationFor(candidate, state, challenges) : null;
}

/**
 * Read-only next-goal guidance. It never changes the pinned goal; the UI must
 * ask for an explicit Track action before changing the preference.
 */
export function recommendNextChallenge(
  state: SimulationState,
  challenges: OptimizationChallengeState,
  excludeIds: readonly OptimizationChallengeId[] = [],
): ChallengeRecommendation | null {
  const excluded = new Set(excludeIds);
  const candidate = OPTIMIZATION_CHALLENGE_DEFINITIONS.filter(
    (definition) =>
      !excluded.has(definition.id) &&
      challengeIsUnlocked(definition, challenges) &&
      unfinished(definition.id, challenges),
  ).sort((left, right) => {
    const score =
      challengeFitScore(right.id, state) - challengeFitScore(left.id, state);
    return (
      score ||
      OPTIMIZATION_CHALLENGE_DEFINITIONS.indexOf(left) -
        OPTIMIZATION_CHALLENGE_DEFINITIONS.indexOf(right)
    );
  })[0];
  return candidate ? recommendationFor(candidate.id, state, challenges) : null;
}

export function candidateBuildForUpgrade(
  state: SimulationState,
  kind: "hardware" | "module",
  itemId: string,
): BuildSnapshot {
  const build = currentBuildSnapshot(state);
  if (kind === "hardware") return { ...build, hardwareId: itemId };
  // Reuse the pipeline projection's target-slot resolver. This keeps shopping
  // previews aligned with the actual installation path when slot roles or
  // catalogue compatibility rules change.
  const projection = projectModuleImpactForWorkload(
    state,
    itemId,
    state.workloadId,
  );
  if (!projection) return build;
  return {
    ...build,
    slots: build.slots.map((slot) =>
      slot.slotId === projection.targetSlotId
        ? { ...slot, moduleId: itemId }
        : slot,
    ),
  };
}

export interface ChallengeUpgradeImpact {
  before: string;
  after: string;
  status: "ready" | "miss" | "unknown";
  availability:
    | "installed"
    | "available"
    | "activation"
    | "unaffordable"
    | "locked"
    | "unavailable";
}

export function challengeUpgradeAvailability(
  state: SimulationState,
  kind: "hardware" | "module",
  itemId: string,
): ChallengeUpgradeImpact["availability"] {
  if (kind === "hardware") {
    const item = findHardware(itemId);
    if (!item) return "unavailable";
    if (state.hardwareId === item.id) return "installed";
    if (state.ownedHardwareIds.includes(item.id)) return "activation";
    if (getSimulationAgeHours(state) < (item.availableAfterHour ?? 0))
      return "locked";
    return state.resources.money >= item.purchaseCost
      ? "available"
      : "unaffordable";
  }

  const item = findModule(itemId);
  if (!item) return "unavailable";
  if (state.slots.some((slot) => slot.moduleId === item.id)) return "installed";
  if (state.ownedModuleIds.includes(item.id)) return "activation";
  if (item.projectRewardOnly) return "unavailable";
  if (
    !state.slots.some((slot) => {
      const slotType =
        slot.slotId === "source"
          ? "source"
          : slot.slotId === "sink"
            ? "sink"
            : "process";
      return item.slotTypes.includes(slotType);
    })
  )
    return "unavailable";
  return state.resources.money >= item.purchaseCost
    ? "available"
    : "unaffordable";
}

export function challengeUpgradeImpact(
  state: SimulationState,
  challengeId: OptimizationChallengeId | null,
  kind: "hardware" | "module",
  itemId: string,
): ChallengeUpgradeImpact | null {
  if (!challengeId) return null;
  const target =
    kind === "hardware" ? findHardware(itemId) : findModule(itemId);
  if (!target) return null;
  const beforeMetrics = calculateMetrics(state);
  const candidate = candidateBuildForUpgrade(state, kind, itemId);
  const candidateChanged =
    candidate.hardwareId !== state.hardwareId ||
    candidate.slots.some(
      (slot, index) => slot.moduleId !== state.slots[index]?.moduleId,
    );
  const candidateState: SimulationState = {
    ...state,
    hardwareId: candidate.hardwareId,
    slots: candidate.slots,
  };
  const afterMetrics = candidateChanged
    ? calculateMetrics(candidateState)
    : beforeMetrics;
  const quote = getWorkloadQuote(state, state.workloadId);
  const beforeOffer = estimateWorkloadOffer(beforeMetrics, quote);
  const afterOffer = estimateWorkloadOffer(afterMetrics, quote);
  const beforePower =
    getHardware(state.hardwareId).watts * (state.computeAllocation / 100);
  const afterHardware = getHardware(candidate.hardwareId);
  const afterPower = afterHardware.watts * (state.computeAllocation / 100);
  const before = `${Math.round(beforeMetrics.throughputPerMinute * 10) / 10}/m · ${Math.round(beforePower)}W · ${beforeOffer.expectedNet >= 0 ? "+" : "−"}$${Math.abs(beforeOffer.expectedNet).toFixed(2)}`;
  const after = `${Math.round(afterMetrics.throughputPerMinute * 10) / 10}/m · ${Math.round(afterPower)}W · ${afterOffer.expectedNet >= 0 ? "+" : "−"}$${Math.abs(afterOffer.expectedNet).toFixed(2)}`;
  const ready = (() => {
    switch (challengeId) {
      case "green-computing":
        return afterPower <= 60 && afterOffer.expectedNet > 0;
      case "speed-demon":
        return afterMetrics.throughputPerMinute >= 15;
      case "perfectionist":
      case "reliability-first":
        return afterMetrics.reliability >= 0.999;
      case "budget-genius":
        return (
          (findHardware(candidate.hardwareId)?.purchaseCost ?? Infinity) <=
            50 && afterOffer.expectedNet > 0
        );
      case "minimalist":
        return (
          candidate.workloadId === "long-document" &&
          candidate.slots.filter(
            (slot) => slot.slotId.startsWith("process-") && slot.moduleId,
          ).length <= 3 &&
          afterOffer.expectedNet > 0
        );
      case "heavy-lifter":
        return (
          candidate.workloadId === "long-document" && afterOffer.expectedNet > 0
        );
      case "low-waste":
        return (
          afterOffer.expectedGrossPayout > 0 &&
          afterOffer.expectedNet > 0 &&
          1 - afterOffer.expectedNet / afterOffer.expectedGrossPayout <= 0.35
        );
      default:
        return false;
    }
  })();
  const observedOnly =
    challengeId === "workload-tour" || challengeId === "recovery-artist";
  return {
    before,
    after,
    status:
      !candidateChanged || observedOnly ? "unknown" : ready ? "ready" : "miss",
    availability: challengeUpgradeAvailability(state, kind, itemId),
  };
}
