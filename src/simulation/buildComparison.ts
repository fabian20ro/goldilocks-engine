import {
  calculateMetrics,
  estimateWorkloadOffer,
  getWorkloadQuote,
} from "./engine";
import {
  findHardware,
  findLocalModelTier,
  findModule,
  findPipelineExpansion,
  findSlot,
  findWorkload,
  getHardware,
} from "./catalog";
import type { BuildSnapshot, PipelineMetrics, SimulationState } from "./types";
import {
  buildSnapshotFromState,
  isBuildSnapshotShapeValid,
} from "./performanceHistory";

export interface BuildEligibility {
  eligible: boolean;
  reason: string;
}

export interface BuildBenchmark {
  build: BuildSnapshot;
  workloadId: string;
  workloadName: string;
  quote: number;
  horizonMinutes: number;
  expectedJobs: number;
  expectedGross: number;
  expectedNet: number;
  expectedNetPerHour: number;
  jobsPerMinute: number;
  successRate: number;
  powerWatts: number;
  metrics: PipelineMetrics;
  guaranteedFailure: boolean;
  capacityFailure: boolean;
  eligibility: BuildEligibility;
}

export interface BuildComparison {
  left: BuildBenchmark;
  right: BuildBenchmark;
  workloadId: string;
  quote: number;
  horizonMinutes: number;
}

const clampHorizon = (value: number | undefined): number =>
  Math.min(60, Math.max(1, Number.isFinite(value) ? value! : 10));

function expectedJobsPerMinute(metrics: PipelineMetrics): number {
  return Math.max(0.05, metrics.throughputPerMinute);
}

function canProjectBuild(value: unknown): value is BuildSnapshot {
  if (!isBuildSnapshotShapeValid(value)) return false;
  const build = value;
  if (
    !findHardware(build.hardwareId) ||
    !findWorkload(build.workloadId) ||
    !findLocalModelTier(build.modelTierId) ||
    (build.activeExpansionId !== null &&
      !findPipelineExpansion(build.activeExpansionId))
  )
    return false;
  return build.slots.every((slotState) => {
    const slot = findSlot(slotState.slotId);
    const module = slotState.moduleId
      ? findModule(slotState.moduleId)
      : undefined;
    return Boolean(
      slot &&
        (!slotState.moduleId ||
          (module && module.slotTypes.includes(slot.type))),
    );
  });
}

/** Projects a build without mutating queues, money, RNG, demand, or records. */
export function projectBuildState(
  state: SimulationState,
  build: BuildSnapshot,
  workloadId = build.workloadId,
): SimulationState {
  return {
    ...state,
    hardwareId: build.hardwareId,
    workloadId,
    slots: build.slots.map((slot) => ({ ...slot })),
    branchEnabled: build.branchEnabled,
    computeAllocation: build.computeAllocation,
    memoryReserve: build.memoryReserve,
    activeExpansionId: build.activeExpansionId,
    career: {
      ...state.career,
      activeModelTierId: build.modelTierId,
      quantization: build.quantization,
      specialization: build.careerSpecialization,
    },
  };
}

export function buildEligibility(
  state: SimulationState,
  build: BuildSnapshot,
  options: { requireOwned?: boolean } = {},
): BuildEligibility {
  if (!isBuildSnapshotShapeValid(build))
    return { eligible: false, reason: "Malformed build snapshot." };
  const hardware = findHardware(build.hardwareId);
  const workload = findWorkload(build.workloadId);
  const tier = findLocalModelTier(build.modelTierId);
  if (!hardware || !workload || !tier)
    return { eligible: false, reason: "Build references unavailable content." };
  if (!state.unlockedWorkloadIds.includes(build.workloadId))
    return {
      eligible: false,
      reason: `${workload.name} is locked in this run.`,
    };
  if (!state.career.unlockedModelTierIds.includes(build.modelTierId))
    return {
      eligible: false,
      reason: `${tier.name} is not unlocked in this run.`,
    };
  if (
    build.careerSpecialization !== null &&
    state.career.specialization !== build.careerSpecialization
  )
    return {
      eligible: false,
      reason: "Career specialization does not match this run.",
    };
  if (options.requireOwned !== false) {
    if (!state.ownedHardwareIds.includes(build.hardwareId))
      return { eligible: false, reason: `${hardware.name} is not owned.` };
    if (
      build.activeExpansionId !== null &&
      !state.ownedExpansionIds.includes(build.activeExpansionId)
    )
      return { eligible: false, reason: "Required expansion is not owned." };
    const missingModule = build.slots.find(
      (slot) => slot.moduleId && !state.ownedModuleIds.includes(slot.moduleId),
    );
    if (missingModule?.moduleId) {
      const module = findModule(missingModule.moduleId);
      return {
        eligible: false,
        reason: `${module?.name ?? missingModule.moduleId} is not owned.`,
      };
    }
  }
  const expectedSlotIds = build.activeExpansionId
    ? [
        "source",
        "prepare",
        "runtime",
        "verify",
        "process-4",
        "process-5",
        "process-6",
        "sink",
      ]
    : ["source", "prepare", "runtime", "verify", "sink"];
  if (
    build.slots.length !== expectedSlotIds.length ||
    build.slots.some((slot, index) => slot.slotId !== expectedSlotIds[index])
  )
    return {
      eligible: false,
      reason: "Pipeline topology does not fit its expansion.",
    };
  const moduleIds: string[] = [];
  for (const slotState of build.slots) {
    const slot = findSlot(slotState.slotId);
    const module = slotState.moduleId ? findModule(slotState.moduleId) : null;
    if (!slot || (slotState.moduleId && !module))
      return {
        eligible: false,
        reason: "Build references an unknown slot or module.",
      };
    if (module && !module.slotTypes.includes(slot.type))
      return {
        eligible: false,
        reason: `${module.name} cannot occupy ${slot.name}.`,
      };
    if (module) moduleIds.push(module.id);
  }
  if (new Set(moduleIds).size !== moduleIds.length)
    return { eligible: false, reason: "Build installs a module twice." };
  return { eligible: true, reason: "Ready to compare." };
}

export function benchmarkBuild(
  state: SimulationState,
  build: BuildSnapshot,
  options: { workloadId?: string; horizonMinutes?: number } = {},
): BuildBenchmark {
  const eligibility = buildEligibility(state, build);
  const safeBuild = canProjectBuild(build)
    ? build
    : currentBuildSnapshot(state);
  const workloadId = options.workloadId ?? safeBuild.workloadId;
  const workload =
    findWorkload(workloadId) ?? findWorkload(safeBuild.workloadId)!;
  const projected = projectBuildState(state, safeBuild, workload.id);
  const metrics = calculateMetrics(projected);
  const quote = getWorkloadQuote(state, workload.id).grossQuote;
  const offer = estimateWorkloadOffer(metrics, {
    ...getWorkloadQuote(state, workload.id),
    workloadId: workload.id,
    grossQuote: quote,
  });
  const horizonMinutes = clampHorizon(options.horizonMinutes);
  const jobsPerMinute = expectedJobsPerMinute(metrics);
  const expectedJobs = jobsPerMinute * horizonMinutes;
  const expectedNet = offer.expectedNet * expectedJobs;
  return {
    build: safeBuild,
    workloadId: workload.id,
    workloadName: workload.name,
    quote,
    horizonMinutes,
    expectedJobs,
    expectedGross: offer.expectedGrossPayout * expectedJobs,
    expectedNet,
    expectedNetPerHour: (expectedNet / horizonMinutes) * 60,
    jobsPerMinute,
    successRate: offer.guaranteedFailure ? 0 : metrics.reliability * 100,
    powerWatts:
      getHardware(safeBuild.hardwareId).watts *
      (safeBuild.computeAllocation / 100),
    metrics,
    guaranteedFailure: offer.guaranteedFailure,
    capacityFailure: metrics.memoryPressure > 1,
    eligibility,
  };
}

export function compareBuilds(
  state: SimulationState,
  left: BuildSnapshot,
  right: BuildSnapshot,
  options: { workloadId?: string; horizonMinutes?: number } = {},
): BuildComparison {
  const workloadId = options.workloadId ?? state.workloadId;
  const horizonMinutes = clampHorizon(options.horizonMinutes);
  const leftResult = benchmarkBuild(state, left, {
    workloadId,
    horizonMinutes,
  });
  const rightResult = benchmarkBuild(state, right, {
    workloadId,
    horizonMinutes,
  });
  return {
    left: leftResult,
    right: rightResult,
    workloadId,
    quote: leftResult.quote,
    horizonMinutes,
  };
}

export function currentBuildSnapshot(state: SimulationState): BuildSnapshot {
  return buildSnapshotFromState(state);
}
