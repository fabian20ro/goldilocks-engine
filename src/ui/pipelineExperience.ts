import { calculateMetrics } from "../simulation/engine";
import {
  findHardware,
  getModule,
  getSlot,
  modules,
} from "../simulation/catalog";
import type {
  ModuleSpec,
  PipelineMetrics,
  SimulationState,
} from "../simulation/types";

export interface PipelineImpactProjection {
  baseline: PipelineMetrics;
  projected: PipelineMetrics;
  targetSlotId: string;
  targetSlotName: string;
  replacedModuleId: string | null;
  placement: "add" | "replace";
}

function activeWorkloadId(state: SimulationState): string {
  return (
    state.jobs.activeTask?.workloadId ??
    state.jobs.parallelTask?.workloadId ??
    state.workloadId
  );
}

function metricsFor(
  state: SimulationState,
  slots: SimulationState["slots"],
  hardwareId = state.hardwareId,
  workloadId = activeWorkloadId(state),
): PipelineMetrics {
  return calculateMetrics({
    ...state,
    slots,
    hardwareId,
    workloadId,
  });
}

function moduleTarget(
  state: SimulationState,
  item: ModuleSpec,
): { slotIndex: number; replacedModuleId: string | null } | null {
  const sameRoleIndex = state.slots.findIndex((slot) => {
    if (!slot.moduleId) return false;
    const installed = getModule(slot.moduleId);
    return (
      installed.role === item.role &&
      item.slotTypes.includes(getSlot(slot.slotId).type)
    );
  });
  if (sameRoleIndex >= 0) {
    return {
      slotIndex: sameRoleIndex,
      replacedModuleId: state.slots[sameRoleIndex]?.moduleId ?? null,
    };
  }

  const emptyIndex = state.slots.findIndex(
    (slot) =>
      slot.moduleId === null &&
      item.slotTypes.includes(getSlot(slot.slotId).type),
  );
  return emptyIndex >= 0
    ? { slotIndex: emptyIndex, replacedModuleId: null }
    : null;
}

/**
 * Projects the live pipeline onto the first valid slot for a module. This is
 * presentation-only and never dispatches a simulation command. The baseline
 * and projection use the same active workload so the comparison stays honest
 * while a task is processing.
 */
export function projectModuleImpact(
  state: SimulationState,
  moduleId: string,
): PipelineImpactProjection | null {
  return projectModuleImpactForWorkload(
    state,
    moduleId,
    activeWorkloadId(state),
  );
}

/**
 * Projects a module against a named workload, even when another task is
 * currently active. Breakpoint previews use this to inspect a future workload
 * without changing the selected workload or queue state.
 */
export function projectModuleImpactForWorkload(
  state: SimulationState,
  moduleId: string,
  workloadId: string,
): PipelineImpactProjection | null {
  const item = modules.find((candidate) => candidate.id === moduleId);
  if (!item) return null;
  const target = moduleTarget(state, item);
  if (!target) return null;
  const slots = state.slots.map((slot, index) =>
    index === target.slotIndex ? { ...slot, moduleId: item.id } : slot,
  );
  return {
    baseline: metricsFor(state, state.slots, state.hardwareId, workloadId),
    projected: metricsFor(state, slots, state.hardwareId, workloadId),
    targetSlotId: state.slots[target.slotIndex]!.slotId,
    targetSlotName: getSlot(state.slots[target.slotIndex]!.slotId).name,
    replacedModuleId: target.replacedModuleId,
    placement: target.replacedModuleId ? "replace" : "add",
  };
}

/**
 * Projects a rig equip against the same workload and current pipeline. Buying
 * ownership remains a separate engine action, so this helper is only used for
 * the equip comparison shown in Upgrades.
 */
export function projectHardwareImpact(
  state: SimulationState,
  hardwareId: string,
): PipelineImpactProjection | null {
  return projectHardwareImpactForWorkload(
    state,
    hardwareId,
    activeWorkloadId(state),
  );
}

/** See projectModuleImpactForWorkload for the future-workload use case. */
export function projectHardwareImpactForWorkload(
  state: SimulationState,
  hardwareId: string,
  workloadId: string,
): PipelineImpactProjection | null {
  if (
    !hardwareId ||
    hardwareId === state.hardwareId ||
    !findHardware(hardwareId)
  )
    return null;
  return {
    baseline: metricsFor(state, state.slots, state.hardwareId, workloadId),
    projected: metricsFor(state, state.slots, hardwareId, workloadId),
    targetSlotId: "hardware",
    targetSlotName: "whole rig",
    replacedModuleId: null,
    placement: "replace",
  };
}
