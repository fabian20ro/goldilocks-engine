import type { SimulationState } from "../simulation/types";
import { STARTER_HARDWARE_ID } from "../simulation/catalog";

/**
 * Earned visual milestones for the single workstation.  These are derived
 * only from durable simulation state, so the room never implies progress that
 * a save has not earned.
 */
export type WorkshopStageId =
  | "bedroom"
  | "expansion"
  | "research"
  | "laboratory";

export interface WorkshopStage {
  id: WorkshopStageId;
  label: string;
  rank: number;
}

export const workshopStages: Readonly<Record<WorkshopStageId, WorkshopStage>> =
  {
    bedroom: { id: "bedroom", label: "Bedroom rig", rank: 0 },
    expansion: { id: "expansion", label: "GPU bench", rank: 1 },
    research: { id: "research", label: "Research studio", rank: 2 },
    laboratory: { id: "laboratory", label: "Local lab", rank: 3 },
  };

/** Selects the highest durable room milestone currently earned by the player. */
export function selectWorkshopStage(state: SimulationState): WorkshopStage {
  if (state.laboratory.unlocked) return workshopStages.laboratory;

  if (
    state.research.frontier.completedProjectIds.length > 0 ||
    state.research.activeProject !== null ||
    state.research.recruitedResearcherIds.length > 0
  ) {
    return workshopStages.research;
  }

  if (
    state.activeExpansionId !== null ||
    state.ownedExpansionIds.length > 0 ||
    state.hardwareId !== STARTER_HARDWARE_ID ||
    state.ownedHardwareIds.some((id) => id !== STARTER_HARDWARE_ID)
  ) {
    return workshopStages.expansion;
  }

  return workshopStages.bedroom;
}
