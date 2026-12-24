import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  sealSimulationState,
} from "../simulation/engine";
import {
  projectHardwareImpact,
  projectModuleImpact,
} from "./pipelineExperience";

describe("pipeline impact projections", () => {
  it("projects a module replacement against the current workload without mutating state", () => {
    const state = createEstablishedScenarioState(21701);
    const beforeSlots = state.slots;
    const impact = projectModuleImpact(state, "precision-cleaner");

    expect(impact).not.toBeNull();
    expect(impact?.targetSlotName).toBe("Prepare");
    expect(impact?.placement).toBe("replace");
    expect(impact?.baseline.throughputPerMinute).toBeDefined();
    expect(impact?.projected.throughputPerMinute).toBeDefined();
    expect(state.slots).toEqual(beforeSlots);
  });

  it("projects an owned rig equip and keeps purchase separate from impact", () => {
    const source = createEstablishedScenarioState(21702);
    const state = sealSimulationState({
      ...source,
      resources: { ...source.resources, money: 20 },
      ownedHardwareIds: [...source.ownedHardwareIds, "used-gpu"],
    });
    const purchased = applyCommand(state, {
      type: "BUY_HARDWARE",
      hardwareId: "used-gpu",
    });
    expect(purchased.hardwareId).toBe(state.hardwareId);
    const impact = projectHardwareImpact(purchased, "used-gpu");
    expect(impact?.targetSlotName).toBe("whole rig");
    expect(impact?.baseline.memoryAvailable).not.toBe(
      impact?.projected.memoryAvailable,
    );
  });

  it("returns no projection for an unknown catalogue item", () => {
    const state = createEstablishedScenarioState(21703);
    expect(projectModuleImpact(state, "missing-module")).toBeNull();
    expect(projectHardwareImpact(state, state.hardwareId)).toBeNull();
  });
});
