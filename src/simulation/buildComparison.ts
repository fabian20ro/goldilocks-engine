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
import { isCareerSpecializationId } from "./careerSpecializations";

export interface BuildEligibility {
  eligible: boolean;
  reason: string;
}

export interface BuildBenchmark {
  build: BuildSnapshot | null;
  workloadId: string;
  workloadName: string;
  quote: number | null;
  horizonMinutes: number;
  expectedJobs: number | null;
  expectedGross: number | null;
  expectedNet: number | null;
  expectedNetPerHour: number | null;
  jobsPerMinute: number | null;
  successRate: number | null;
  powerWatts: number | null;
  metrics: PipelineMetrics | null;
  guaranteedFailure: boolean;
  capacityFailure: boolean;
  projectionAvailable: boolean;
  eligibility: BuildEligibility;
}

export interface BuildComparison {
  left: BuildBenchmark;
  right: BuildBenchmark;
  workloadId: string;
  quote: number | null;
  horizonMinutes: number;
}

export interface BuildDifference {
  label: string;
  left: string;
  right: string;
}

const clampHorizon = (value: number | undefined): number =>
  Math.min(60, Math.max(1, Number.isFinite(value) ? value! : 10));

function catalogName(
  value: string | null,
  lookup: (id: string) => { name: string } | undefined,
): string {
  if (value === null) return "None";
  return lookup(value)?.name ?? value;
}

function moduleNames(build: BuildSnapshot): Map<string, string> {
  return new Map(
    build.slots.map((slot) => [
      slot.slotId,
      slot.moduleId ? catalogName(slot.moduleId, findModule) : "Empty",
    ]),
  );
}

export function buildDifferences(
  left: BuildSnapshot,
  right: BuildSnapshot,
): readonly BuildDifference[] {
  const differences: BuildDifference[] = [];
  const leftHardware = catalogName(left.hardwareId, findHardware);
  const rightHardware = catalogName(right.hardwareId, findHardware);
  if (left.hardwareId !== right.hardwareId)
    differences.push({
      label: "Rig",
      left: leftHardware,
      right: rightHardware,
    });

  const leftModules = moduleNames(left);
  const rightModules = moduleNames(right);
  const slotIds = new Set([...leftModules.keys(), ...rightModules.keys()]);
  const pipelineChanges = [...slotIds].filter(
    (slotId) => leftModules.get(slotId) !== rightModules.get(slotId),
  );
  if (pipelineChanges.length)
    differences.push({
      label: "Pipeline",
      left: pipelineChanges
        .map((slotId) => `${slotId}: ${leftModules.get(slotId) ?? "Missing"}`)
        .join(" · "),
      right: pipelineChanges
        .map((slotId) => `${slotId}: ${rightModules.get(slotId) ?? "Missing"}`)
        .join(" · "),
    });

  if (left.workloadId !== right.workloadId)
    differences.push({
      label: "Workload",
      left: catalogName(left.workloadId, findWorkload),
      right: catalogName(right.workloadId, findWorkload),
    });
  if (
    left.modelTierId !== right.modelTierId ||
    left.quantization !== right.quantization ||
    left.careerSpecialization !== right.careerSpecialization
  )
    differences.push({
      label: "Model",
      left: `${catalogName(left.modelTierId, findLocalModelTier)} · ${left.quantization} · ${left.careerSpecialization ?? "No specialization"}`,
      right: `${catalogName(right.modelTierId, findLocalModelTier)} · ${right.quantization} · ${right.careerSpecialization ?? "No specialization"}`,
    });

  if (
    left.branchEnabled !== right.branchEnabled ||
    left.computeAllocation !== right.computeAllocation ||
    left.memoryReserve !== right.memoryReserve
  )
    differences.push({
      label: "Settings",
      left: `Branch ${left.branchEnabled ? "on" : "off"} · CU ${left.computeAllocation}% · reserve ${left.memoryReserve}%`,
      right: `Branch ${right.branchEnabled ? "on" : "off"} · CU ${right.computeAllocation}% · reserve ${right.memoryReserve}%`,
    });

  if (left.activeExpansionId !== right.activeExpansionId)
    differences.push({
      label: "Expansion",
      left: catalogName(left.activeExpansionId, findPipelineExpansion),
      right: catalogName(right.activeExpansionId, findPipelineExpansion),
    });
  return differences;
}

function expectedJobsPerMinute(metrics: PipelineMetrics): number {
  return Math.max(0.05, metrics.throughputPerMinute);
}

function canProjectBuild(
  value: unknown,
  workloadId?: string,
): value is BuildSnapshot {
  if (!isBuildSnapshotShapeValid(value)) return false;
  const build = value;
  const buildWorkload = findWorkload(build.workloadId);
  const selectedWorkload = findWorkload(workloadId ?? build.workloadId);
  if (
    !findHardware(build.hardwareId) ||
    !buildWorkload ||
    !selectedWorkload ||
    !findLocalModelTier(build.modelTierId) ||
    (build.activeExpansionId !== null &&
      !findPipelineExpansion(build.activeExpansionId))
  )
    return false;
  if (
    build.careerSpecialization !== null &&
    !isCareerSpecializationId(build.careerSpecialization)
  )
    return false;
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
    return false;
  const moduleIds = new Set<string>();
  return build.slots.every((slotState) => {
    const slot = findSlot(slotState.slotId);
    if (!slot) return false;
    if (!slotState.moduleId) return true;
    const module = findModule(slotState.moduleId);
    if (!module || !module.slotTypes.includes(slot.type)) return false;
    if (moduleIds.has(module.id)) return false;
    moduleIds.add(module.id);
    return true;
  });
}

function unavailableBenchmark(
  state: SimulationState,
  build: BuildSnapshot | null,
  workloadId: string,
  horizonMinutes: number,
  eligibility: BuildEligibility,
): BuildBenchmark {
  const workload = findWorkload(workloadId);
  return {
    build,
    workloadId,
    workloadName: workload?.name ?? "Unavailable workload",
    quote: workload ? getWorkloadQuote(state, workload.id).grossQuote : null,
    horizonMinutes,
    expectedJobs: null,
    expectedGross: null,
    expectedNet: null,
    expectedNetPerHour: null,
    jobsPerMinute: null,
    successRate: null,
    powerWatts: null,
    metrics: null,
    guaranteedFailure: false,
    capacityFailure: false,
    projectionAvailable: false,
    eligibility,
  };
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
  if (
    build.careerSpecialization !== null &&
    !isCareerSpecializationId(build.careerSpecialization)
  )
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
  if (state.career.specialization !== build.careerSpecialization)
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

export function restoreBuildEligibility(
  state: SimulationState,
  build: BuildSnapshot,
): BuildEligibility {
  const eligibility = buildEligibility(state, build);
  if (!eligibility.eligible) return eligibility;
  if (
    state.jobs.activeTask ||
    state.jobs.parallelTask ||
    state.jobs.waitingTasks.length > 0
  )
    return {
      eligible: false,
      reason: "Finish or clear queued work before restoring this build.",
    };
  return eligibility;
}

export function benchmarkBuild(
  state: SimulationState,
  build: BuildSnapshot,
  options: { workloadId?: string; horizonMinutes?: number } = {},
): BuildBenchmark {
  const eligibility = buildEligibility(state, build);
  const horizonMinutes = clampHorizon(options.horizonMinutes);
  const workloadId = options.workloadId ?? build.workloadId;
  const workload = findWorkload(workloadId);
  const safeBuild = canProjectBuild(build, workload?.id) ? build : null;
  if (!safeBuild || !workload)
    return unavailableBenchmark(
      state,
      isBuildSnapshotShapeValid(build) ? build : null,
      workloadId,
      horizonMinutes,
      eligibility,
    );
  const projected = projectBuildState(state, safeBuild, workload.id);
  const metrics = calculateMetrics(projected);
  const quote = getWorkloadQuote(state, workload.id).grossQuote;
  const offer = estimateWorkloadOffer(metrics, {
    ...getWorkloadQuote(state, workload.id),
    workloadId: workload.id,
    grossQuote: quote,
  });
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
    projectionAvailable: true,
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
