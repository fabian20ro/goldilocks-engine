import {
  findPipelineExpansion,
  getWorkload,
  workloads,
} from "../simulation/catalog";
import {
  estimateWorkloadOffer,
  getWorkloadQuote,
  workloadUnlockProgress,
} from "../simulation/engine";
import type { SimulationState } from "../simulation/types";
import {
  projectHardwareImpactForWorkload,
  projectModuleImpactForWorkload,
  type PipelineImpactProjection,
} from "./pipelineExperience";

export type BreakpointCandidateKind = "hardware" | "module" | "expansion";
export type BreakpointStatus = "crosses" | "near";

export interface BreakpointPreview {
  id: string;
  status: BreakpointStatus;
  kind: "memory-fit" | "workload-unlock";
  title: string;
  workloadId: string;
  workloadName: string;
  /** Current and projected memory pressure data for a compact before → after. */
  currentUsed?: number;
  currentAvailable?: number;
  projectedUsed?: number;
  projectedAvailable?: number;
  /** Positive means the current or projected configuration is over the gate. */
  currentGap?: number;
  projectedGap?: number;
  /** Existing ownership/progress requirements, kept separate from the copy. */
  requirements: readonly string[];
  benefit: "technical-fit" | "workload-access";
  ownershipOnly?: boolean;
  activationLabel?: "equip" | "install";
}

const MEMORY_BREAKPOINT_WORKLOAD = "long-document";

function projectionFor(
  state: SimulationState,
  kind: BreakpointCandidateKind,
  itemId: string,
  workloadId: string,
): PipelineImpactProjection | null {
  if (kind === "hardware") {
    return projectHardwareImpactForWorkload(state, itemId, workloadId);
  }
  if (kind === "module") {
    return projectModuleImpactForWorkload(state, itemId, workloadId);
  }
  return null;
}

function capabilityProjection(
  state: SimulationState,
  kind: BreakpointCandidateKind,
  itemId: string,
): SimulationState | null {
  if (kind === "hardware") {
    if (state.ownedHardwareIds.includes(itemId)) return null;
    return {
      ...state,
      ownedHardwareIds: [...state.ownedHardwareIds, itemId],
    };
  }
  if (kind === "expansion") {
    const expansion = findPipelineExpansion(itemId);
    if (!expansion || state.ownedExpansionIds.includes(expansion.id))
      return null;
    return {
      ...state,
      ownedExpansionIds: [...state.ownedExpansionIds, expansion.id],
    };
  }
  return null;
}

function memoryBreakpoint(
  state: SimulationState,
  kind: BreakpointCandidateKind,
  itemId: string,
): BreakpointPreview | null {
  const projection = projectionFor(
    state,
    kind,
    itemId,
    MEMORY_BREAKPOINT_WORKLOAD,
  );
  if (!projection) return null;
  const quote = getWorkloadQuote(state, MEMORY_BREAKPOINT_WORKLOAD);
  const projectedOffer = estimateWorkloadOffer(projection.projected, quote);
  // Keep the memory card from mislabeling a missing model stage as a RAM
  // breakpoint. The queue gate has two independent hard failures.
  const currentMissingModel =
    projection.baseline.orderWarnings.includes("no model stage");
  const currentMemoryFailure = projection.baseline.memoryPressure > 1;
  const projectedMemoryFailure = projection.projected.memoryPressure > 1;
  const currentGap =
    projection.baseline.memoryUsed - projection.baseline.memoryAvailable;
  const projectedGap =
    projection.projected.memoryUsed - projection.projected.memoryAvailable;
  const improves = projectedGap < currentGap - 0.001;
  const crosses =
    currentMemoryFailure &&
    !projectedMemoryFailure &&
    !projection.projected.orderWarnings.includes("no model stage");
  if (currentMissingModel || !currentMemoryFailure || (!crosses && !improves))
    return null;
  return {
    id: `memory-fit:${itemId}`,
    status: crosses ? "crosses" : "near",
    kind: "memory-fit",
    title: "Long Document memory gate",
    workloadId: MEMORY_BREAKPOINT_WORKLOAD,
    workloadName: getWorkload(MEMORY_BREAKPOINT_WORKLOAD).name,
    currentUsed: projection.baseline.memoryUsed,
    currentAvailable: projection.baseline.memoryAvailable,
    projectedUsed: projection.projected.memoryUsed,
    projectedAvailable: projection.projected.memoryAvailable,
    currentGap,
    projectedGap,
    requirements: [
      crosses
        ? "Guaranteed failure → queueable"
        : "Guaranteed failure remains until headroom is reached",
      projectedOffer.guaranteedFailure
        ? "Projected setup still needs more memory"
        : `Expected net ${projectedOffer.expectedNet >= 0 ? "positive" : "negative"} at the current quote`,
    ],
    benefit: "technical-fit",
    activationLabel: kind === "hardware" ? "equip" : "install",
  };
}

function unlockBreakpoints(
  state: SimulationState,
  kind: BreakpointCandidateKind,
  itemId: string,
): BreakpointPreview[] {
  const projected = capabilityProjection(state, kind, itemId);
  if (!projected) return [];
  return workloads
    .filter((workload) => {
      const capabilityMatches =
        kind === "hardware"
          ? workload.unlock.hardwareId === itemId
          : workload.unlock.expansionId === itemId;
      return capabilityMatches;
    })
    .flatMap((workload) => {
      const current = workloadUnlockProgress(state, workload.id);
      if (current.unlocked) return [];
      const after = workloadUnlockProgress(projected, workload.id);
      const actualRequirements = current.requirements.length
        ? [...current.requirements]
        : [...after.requirements];
      return [
        {
          id: `workload-unlock:${itemId}:${workload.id}`,
          status: after.unlocked ? "crosses" : "near",
          kind: "workload-unlock" as const,
          title: `${workload.name} unlock preview`,
          workloadId: workload.id,
          workloadName: workload.name,
          requirements: after.unlocked
            ? [
                ...actualRequirements,
                "Capability gate crossed",
                "Ownership is enough · activation stays separate",
              ]
            : actualRequirements,
          benefit: "workload-access" as const,
          ownershipOnly: true,
        },
      ];
    });
}

/**
 * Returns only real engine thresholds that this candidate can improve. The
 * result is presentation-only. Buying, equipping, or activating remains a
 * separate explicit command.
 */
export function selectBreakpointPreviews(
  state: SimulationState,
  kind: BreakpointCandidateKind,
  itemId: string,
): readonly BreakpointPreview[] {
  const previews: BreakpointPreview[] = [];
  const memory = memoryBreakpoint(state, kind, itemId);
  // Memory is the immediate technical gate and already carries a before →
  // after comparison. Keep one card glance-sized. Capability unlocks take the
  // slot when no nearer technical threshold exists, while the full workload
  // requirement remains available on the Jobs lock card.
  if (memory) return [memory];
  previews.push(...unlockBreakpoints(state, kind, itemId));
  return previews.slice(0, 1);
}
