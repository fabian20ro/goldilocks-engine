import {
  calculateMetrics,
  estimateWorkloadOffer,
  getSimulationAgeHours,
  getWorkloadQuote,
} from "../simulation/engine";
import {
  hardware,
  findHardware,
  findModule,
  findSlot,
  getHardware,
  getWorkload,
  modules,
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

export interface SpeedObservation {
  attempts: number;
  successes: number;
  elapsedMinutes: number | null;
  observedSuccessfulRate: number | null;
  attemptRate: number | null;
  expectedSuccessfulRate: number;
  gapToThreshold: number | null;
}

const SPEED_THRESHOLD = 15;
const SPEED_MATERIAL_GAIN = 0.1;

/**
 * Uses the same three-entry evidence window as the settlement scorer. The
 * first successful delivery anchors elapsed time; it is not counted as a
 * completed interval. A one-entry window is intentionally unmeasured.
 */
export function speedObservation(state: SimulationState): SpeedObservation {
  const metrics = calculateMetrics(state);
  const expectedSuccessfulRate =
    metrics.throughputPerMinute * metrics.reliability;
  const performance = state.meta.performance;
  const entries = performance
    ? performance.recent
        .filter((entry) => entry.runId === performance.runId)
        .slice(-3)
    : [];
  const successes = entries.filter((entry) => entry.success).length;
  const first = entries.find((entry) => entry.success);
  const last = entries.at(-1);
  if (!first || !last || entries.length < 2 || last.tick <= first.tick) {
    return {
      attempts: entries.length,
      successes,
      elapsedMinutes: null,
      observedSuccessfulRate: null,
      attemptRate: null,
      expectedSuccessfulRate,
      gapToThreshold: null,
    };
  }
  const elapsedMinutes = (last.tick - first.tick) / 60_000;
  const observedSuccessfulRate = Math.max(0, successes - 1) / elapsedMinutes;
  const attemptRate = entries.length / elapsedMinutes;
  return {
    attempts: entries.length,
    successes,
    elapsedMinutes,
    observedSuccessfulRate,
    attemptRate,
    expectedSuccessfulRate,
    gapToThreshold: Math.max(0, SPEED_THRESHOLD - observedSuccessfulRate),
  };
}

interface UpgradeHint {
  kind: "hardware" | "module";
  id: string;
  name: string;
  price: number;
  availability: ChallengeUpgradeImpact["availability"];
  gain: number;
  projectedRate: number;
  crossesTarget: boolean;
}

interface SpeedAllocationHint {
  percent: number;
  gain: number;
  projectedRate: number;
  crossesTarget: boolean;
}

function bestSpeedAllocationHint(
  state: SimulationState,
): SpeedAllocationHint | null {
  const before = calculateMetrics(state);
  const beforeRate = before.throughputPerMinute * before.reliability;
  const quote = getWorkloadQuote(state, state.workloadId);
  const candidates: SpeedAllocationHint[] = [];
  for (let percent = 25; percent <= 100; percent += 5) {
    if (percent === state.computeAllocation) continue;
    const projected = calculateMetrics({
      ...state,
      computeAllocation: percent,
    });
    const projectedOffer = estimateWorkloadOffer(projected, quote);
    if (projectedOffer.guaranteedFailure) continue;
    const projectedRate = projected.throughputPerMinute * projected.reliability;
    const gain = projectedRate - beforeRate;
    if (gain < SPEED_MATERIAL_GAIN) continue;
    candidates.push({
      percent,
      gain,
      projectedRate,
      crossesTarget:
        beforeRate < SPEED_THRESHOLD && projectedRate >= SPEED_THRESHOLD,
    });
  }
  candidates.sort(
    (left, right) =>
      Number(right.crossesTarget) - Number(left.crossesTarget) ||
      right.gain - left.gain,
  );
  return candidates[0] ?? null;
}

function bestSpeedUpgradeHint(
  state: SimulationState,
  includeUnavailable = false,
): UpgradeHint | null {
  const before = calculateMetrics(state);
  const beforeRate = before.throughputPerMinute * before.reliability;
  const candidates = [
    ...hardware.map((item) => ({ kind: "hardware" as const, item })),
    ...modules.map((item) => ({ kind: "module" as const, item })),
  ]
    .map(({ kind, item }): UpgradeHint | null => {
      if (
        (kind === "hardware" && item.id === state.hardwareId) ||
        (kind === "module" &&
          state.slots.some((slot) => slot.moduleId === item.id))
      )
        return null;
      const availability = challengeUpgradeAvailability(state, kind, item.id);
      if (availability === "installed" || availability === "unavailable")
        return null;
      if (
        !includeUnavailable &&
        availability !== "available" &&
        availability !== "activation"
      )
        return null;
      const candidate = candidateBuildForUpgrade(state, kind, item.id);
      const changed =
        candidate.hardwareId !== state.hardwareId ||
        candidate.slots.some(
          (slot, index) => slot.moduleId !== state.slots[index]?.moduleId,
        );
      if (!changed) return null;
      const projected = calculateMetrics({
        ...state,
        hardwareId: candidate.hardwareId,
        slots: candidate.slots,
      });
      const projectedOffer = estimateWorkloadOffer(
        projected,
        getWorkloadQuote(state, state.workloadId),
      );
      if (projectedOffer.guaranteedFailure) return null;
      const gain =
        projected.throughputPerMinute * projected.reliability - beforeRate;
      if (gain < SPEED_MATERIAL_GAIN) return null;
      const projectedRate =
        projected.throughputPerMinute * projected.reliability;
      return {
        kind,
        id: item.id,
        name: item.name,
        price: item.purchaseCost,
        availability,
        gain,
        projectedRate,
        crossesTarget:
          beforeRate < SPEED_THRESHOLD && projectedRate >= SPEED_THRESHOLD,
      };
    })
    .filter((item): item is UpgradeHint => item !== null)
    .sort(
      (left, right) =>
        Number(right.crossesTarget) - Number(left.crossesTarget) ||
        right.gain - left.gain,
    );
  return candidates[0] ?? null;
}

function processModuleCount(build: BuildSnapshot): number {
  return build.slots.filter(
    (slot) =>
      slot.moduleId !== null && findSlot(slot.slotId)?.type === "process",
  ).length;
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
      return metrics.reliability >= 0.95 ? 7 : 4;
    case "budget-genius":
      return hardware && hardware.purchaseCost <= 50 && offer.expectedNet > 0
        ? 6
        : 2;
    case "minimalist":
      return state.workloadId === "long-document" &&
        processModuleCount(currentBuildSnapshot(state)) <= 3
        ? 7
        : 1;
    case "heavy-lifter":
      return state.workloadId === "long-document" && offer.expectedNet > 0
        ? 6
        : 1;
    case "reliability-first":
      return metrics.reliability >= 0.95 ? 7 : 4;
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
  const markCapacityBlocked = () => {
    headline = "Clear the capacity blocker";
    detail =
      "This build cannot settle the selected workload safely yet. Reduce memory pressure or add the missing model stage in Build before counting progress.";
    actionLabel = "Open Build";
    actionTab = "build";
    confidence = "configuration";
  };

  switch (id) {
    case "green-computing":
      if (hardware && hardware.watts * (state.computeAllocation / 100) > 60) {
        headline = "Lower the live power draw";
        detail = `Current draw is ${Math.round(hardware.watts * (state.computeAllocation / 100))} W. Reduce allocation or equip a lower-power rig before settling profitable work.`;
        actionLabel = "Open Build";
        actionTab = "build";
        confidence = "configuration";
      } else if (offer.guaranteedFailure) {
        markCapacityBlocked();
      } else {
        headline = "Settle profitable work under 60 W";
        detail = `${challenge.remaining} profitable low-power job${challenge.remaining === 1 ? "" : "s"} remain. The live offer is ready to observe.`;
      }
      break;
    case "speed-demon": {
      const speed = speedObservation(state);
      const observed =
        speed.observedSuccessfulRate === null
          ? "not measured yet"
          : `${speed.observedSuccessfulRate.toFixed(1)}/m`;
      const attempts =
        speed.attemptRate === null
          ? "not measured yet"
          : `${speed.attemptRate.toFixed(1)}/m`;
      const expected = `${speed.expectedSuccessfulRate.toFixed(1)}/m`;
      if (
        speed.observedSuccessfulRate !== null &&
        speed.observedSuccessfulRate >= SPEED_THRESHOLD
      ) {
        headline = "Keep the measured pace";
        detail = `Observed successful rate ${observed} meets ${SPEED_THRESHOLD}/m. Attempt rate ${attempts}; modeled expected successful rate ${expected}. Settle another measured window to extend the medal.`;
        actionLabel = "Queue measured job";
        actionTab = "jobs";
        confidence = "observed";
      } else if (speed.expectedSuccessfulRate >= SPEED_THRESHOLD) {
        headline = "Settle to confirm the pace";
        detail = `Modeled expected successful rate ${expected} reaches ${SPEED_THRESHOLD}/m, but observed successful rate is ${observed}. Attempt rate ${attempts}; settle a real window before calling it a medal.`;
        actionLabel = "Queue measured job";
        actionTab = "jobs";
        confidence = "observed";
      } else {
        const allocationHint = bestSpeedAllocationHint(state);
        const affordableHint = allocationHint
          ? null
          : bestSpeedUpgradeHint(state);
        const hint =
          allocationHint || affordableHint
            ? null
            : bestSpeedUpgradeHint(state, true);
        const gap = Math.max(
          0,
          SPEED_THRESHOLD - speed.expectedSuccessfulRate,
        ).toFixed(1);
        if (allocationHint) {
          headline = `Tune compute budget to ${allocationHint.percent}%`;
          detail = `Observed successful rate ${observed}; attempt rate ${attempts}; modeled expected successful rate ${expected}, ${gap}/m below target. ${allocationHint.percent}% projects ${allocationHint.projectedRate.toFixed(1)}/m (+${allocationHint.gain.toFixed(1)}/m) with no purchase. Set the slider in Jobs, then settle a real window.`;
          actionLabel = "Open Jobs";
          actionTab = "jobs";
        } else if (affordableHint || hint) {
          const upgrade = affordableHint ?? hint!;
          const future =
            upgrade.availability !== "available" &&
            upgrade.availability !== "activation";
          headline = future
            ? `Save for ${upgrade.name}`
            : `Try ${upgrade.name}`;
          detail = `Observed successful rate ${observed}; attempt rate ${attempts}; modeled expected successful rate ${expected}, ${gap}/m below target. ${upgrade.name} projects ${upgrade.projectedRate.toFixed(1)}/m (+${upgrade.gain.toFixed(1)}/m) for ${upgrade.price === 0 ? "no purchase cost" : `$${upgrade.price}`} (${upgrade.availability}); buy/equip remains explicit.`;
          actionLabel = "Compare upgrades";
          actionTab = "upgrades";
        } else {
          headline = "Keep the current build";
          detail = `Observed successful rate ${observed}; attempt rate ${attempts}; modeled expected successful rate ${expected}, ${gap}/m below target. No current allocation or rig/module change gives a material rate gain; settle a real window and keep purchases explicit.`;
          actionLabel = "Queue measured job";
          actionTab = "jobs";
        }
        confidence = "configuration";
      }
      break;
    }
    case "perfectionist":
    case "reliability-first":
      if (metrics.reliability < 0.8) {
        headline = "Reduce the failure risk";
        detail = `Modeled reliability is ${Math.round(metrics.reliability * 100)}%. Lower allocation or remove a fragile module before starting; the goal is awarded only from settled successes.`;
        actionLabel = "Open Build";
        actionTab = "build";
        confidence = "configuration";
      } else {
        headline = "Start a clean measured streak";
        detail = `${challenge.remaining} successful settlement${challenge.remaining === 1 ? "" : "s"} remain. A failure resets the current streak; modeled reliability is context, not a guarantee.`;
      }
      break;
    case "budget-genius":
      if (offer.guaranteedFailure) {
        markCapacityBlocked();
      } else if (hardware && hardware.purchaseCost > 50) {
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
      } else if (offer.guaranteedFailure) {
        const processModules = processModuleCount(currentBuildSnapshot(state));
        markCapacityBlocked();
        detail = `${processModules} process modules are installed. This Long Document cannot settle safely yet; reduce memory pressure or add the missing model stage in Build before counting progress.`;
      } else {
        const processModules = processModuleCount(currentBuildSnapshot(state));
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
      if (state.workloadId === "long-document" && offer.guaranteedFailure) {
        markCapacityBlocked();
      } else {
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
      }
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
      if (offer.guaranteedFailure) {
        markCapacityBlocked();
      } else if (offer.expectedGrossPayout > 0) {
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
  metricLabel: string;
  metricBefore: string;
  metricAfter: string;
  /**
   * Fixed-width, metric-first values for the shopping-card glance. Keep the
   * full strings above for Compare; these values must fit the 320px deck.
   */
  compactBefore: string;
  compactAfter: string;
  compactThreshold: string;
  threshold: string;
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
  const beforeExpectedSuccessfulRate =
    beforeMetrics.throughputPerMinute * beforeMetrics.reliability;
  const afterExpectedSuccessfulRate =
    afterMetrics.throughputPerMinute * afterMetrics.reliability;
  const beforeProcessModules = processModuleCount(currentBuildSnapshot(state));
  const afterProcessModules = processModuleCount(candidate);
  let metricLabel = "Projected throughput";
  let metricBefore = `${beforeMetrics.throughputPerMinute.toFixed(1)}/m`;
  let metricAfter = `${afterMetrics.throughputPerMinute.toFixed(1)}/m`;
  let compactBefore = metricBefore;
  let compactAfter = metricAfter;
  let compactThreshold = "threshold";
  let threshold = "Compare the projected threshold, then settle to observe it";
  switch (challengeId) {
    case "green-computing":
      metricLabel = "Power · net";
      metricBefore = `${Math.round(beforePower)} W · ${beforeOffer.expectedNet >= 0 ? "+" : "−"}$${Math.abs(beforeOffer.expectedNet).toFixed(2)}`;
      metricAfter = `${Math.round(afterPower)} W · ${afterOffer.expectedNet >= 0 ? "+" : "−"}$${Math.abs(afterOffer.expectedNet).toFixed(2)}`;
      compactBefore = `${Math.round(beforePower)} W`;
      compactAfter = `${Math.round(afterPower)} W`;
      compactThreshold = afterPower <= 60 ? "≤60 W" : ">60 W";
      threshold = "≤60 W and positive settled net";
      break;
    case "speed-demon":
      metricLabel = "Expected successful rate";
      metricBefore = `${beforeExpectedSuccessfulRate.toFixed(1)}/m`;
      metricAfter = `${afterExpectedSuccessfulRate.toFixed(1)}/m`;
      compactBefore = `${beforeExpectedSuccessfulRate.toFixed(1)}/m`;
      compactAfter = `${afterExpectedSuccessfulRate.toFixed(1)}/m`;
      compactThreshold =
        afterExpectedSuccessfulRate >= SPEED_THRESHOLD ? "≥15/m" : "<15/m";
      threshold = "15 successful deliveries/min observed in a settled window";
      break;
    case "perfectionist":
      metricLabel = "Reliability context";
      metricBefore = `${(beforeMetrics.reliability * 100).toFixed(1)}%`;
      metricAfter = `${(afterMetrics.reliability * 100).toFixed(1)}%`;
      compactBefore = `${(beforeMetrics.reliability * 100).toFixed(0)}%`;
      compactAfter = `${(afterMetrics.reliability * 100).toFixed(0)}%`;
      compactThreshold = "5 wins";
      threshold = "Five settled successes; forecast does not award the streak";
      break;
    case "reliability-first":
      metricLabel = "Reliability context";
      metricBefore = `${(beforeMetrics.reliability * 100).toFixed(1)}%`;
      metricAfter = `${(afterMetrics.reliability * 100).toFixed(1)}%`;
      compactBefore = `${(beforeMetrics.reliability * 100).toFixed(0)}%`;
      compactAfter = `${(afterMetrics.reliability * 100).toFixed(0)}%`;
      compactThreshold = "5 wins";
      threshold = "Five settled successes; forecast does not award the window";
      break;
    case "budget-genius":
      metricLabel = "Hardware cost · net";
      metricBefore = `$${getHardware(state.hardwareId).purchaseCost} · ${beforeOffer.expectedNet >= 0 ? "+" : "−"}$${Math.abs(beforeOffer.expectedNet).toFixed(2)}`;
      metricAfter = `$${getHardware(candidate.hardwareId).purchaseCost} · ${afterOffer.expectedNet >= 0 ? "+" : "−"}$${Math.abs(afterOffer.expectedNet).toFixed(2)}`;
      compactBefore = `$${getHardware(state.hardwareId).purchaseCost}`;
      compactAfter = `$${getHardware(candidate.hardwareId).purchaseCost}`;
      compactThreshold =
        (findHardware(candidate.hardwareId)?.purchaseCost ?? Infinity) <= 50
          ? "≤$50"
          : ">$50";
      threshold = "Hardware purchase cost ≤$50 and positive settled net";
      break;
    case "minimalist":
      metricLabel = "Process modules · net";
      metricBefore = `${beforeProcessModules} · ${beforeOffer.expectedNet >= 0 ? "+" : "−"}$${Math.abs(beforeOffer.expectedNet).toFixed(2)}`;
      metricAfter = `${afterProcessModules} · ${afterOffer.expectedNet >= 0 ? "+" : "−"}$${Math.abs(afterOffer.expectedNet).toFixed(2)}`;
      compactBefore = `${beforeProcessModules} modules`;
      compactAfter = `${afterProcessModules} modules`;
      compactThreshold = afterProcessModules <= 3 ? "≤3" : ">3";
      threshold = "Long Document, ≤3 process modules, positive settled net";
      break;
    case "heavy-lifter":
      metricLabel = "Long Document net";
      metricBefore = `${state.workloadId === "long-document" ? "selected" : "not selected"} · ${beforeOffer.expectedNet >= 0 ? "+" : "−"}$${Math.abs(beforeOffer.expectedNet).toFixed(2)}`;
      metricAfter = `${candidate.workloadId === "long-document" ? "selected" : "not selected"} · ${afterOffer.expectedNet >= 0 ? "+" : "−"}$${Math.abs(afterOffer.expectedNet).toFixed(2)}`;
      compactBefore =
        state.workloadId === "long-document" ? "Long Doc" : "other";
      compactAfter =
        candidate.workloadId === "long-document" ? "Long Doc" : "other";
      compactThreshold =
        candidate.workloadId === "long-document" ? "+net" : "select";
      threshold = "Long Document and positive settled net";
      break;
    case "low-waste": {
      const beforeWaste =
        beforeOffer.expectedGrossPayout > 0
          ? (1 - beforeOffer.expectedNet / beforeOffer.expectedGrossPayout) *
            100
          : null;
      const afterWaste =
        afterOffer.expectedGrossPayout > 0
          ? (1 - afterOffer.expectedNet / afterOffer.expectedGrossPayout) * 100
          : null;
      metricLabel = "Projected waste";
      metricBefore = beforeWaste === null ? "—" : `${beforeWaste.toFixed(1)}%`;
      metricAfter = afterWaste === null ? "—" : `${afterWaste.toFixed(1)}%`;
      compactBefore = beforeWaste === null ? "—" : `${beforeWaste.toFixed(0)}%`;
      compactAfter = afterWaste === null ? "—" : `${afterWaste.toFixed(0)}%`;
      compactThreshold =
        afterWaste !== null && afterWaste <= 35 ? "≤35%" : ">35%";
      threshold = "≤35% operating waste on positive settled net";
      break;
    }
    case "workload-tour":
      metricLabel = "Observed workloads";
      metricBefore = "Observed only";
      metricAfter = "Observed only";
      compactBefore = "observed";
      compactAfter = "observed";
      compactThreshold = "2 workloads";
      threshold = "Two distinct settled workloads";
      break;
    case "recovery-artist":
      metricLabel = "Recovery evidence";
      metricBefore = "Observed only";
      metricAfter = "Observed only";
      compactBefore = "fail";
      compactAfter = "success";
      compactThreshold = "fail → win";
      threshold = "Failed settlement followed by successful settlement";
      break;
  }
  const ready = (() => {
    switch (challengeId) {
      case "green-computing":
        return afterPower <= 60 && afterOffer.expectedNet > 0;
      case "speed-demon":
        return (
          !afterOffer.guaranteedFailure &&
          afterExpectedSuccessfulRate >= SPEED_THRESHOLD
        );
      case "perfectionist":
      case "reliability-first":
        return false;
      case "budget-genius":
        return (
          (findHardware(candidate.hardwareId)?.purchaseCost ?? Infinity) <=
            50 && afterOffer.expectedNet > 0
        );
      case "minimalist":
        return (
          candidate.workloadId === "long-document" &&
          afterProcessModules <= 3 &&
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
    metricLabel,
    metricBefore,
    metricAfter,
    compactBefore,
    compactAfter,
    compactThreshold,
    threshold,
    status:
      !candidateChanged ||
      observedOnly ||
      challengeId === "perfectionist" ||
      challengeId === "reliability-first"
        ? "unknown"
        : ready
          ? "ready"
          : "miss",
    availability: challengeUpgradeAvailability(state, kind, itemId),
  };
}
