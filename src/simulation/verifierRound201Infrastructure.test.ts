import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createInitialState,
  isStateValid,
  restoreSimulationState,
  sealSimulationState,
  tick,
} from "./engine";
import {
  createInitialLaboratoryInfrastructure,
  laboratoryInfrastructureMetrics,
} from "./laboratory";
import type { LaboratoryState, SimulationState } from "./types";

function unlockedLab(seed = 201_901): SimulationState {
  const initial = createInitialState(seed);
  const lab: LaboratoryState = {
    ...initial.laboratory,
    unlocked: true,
    unlockedAtTick: 0,
    scenarioUnlockIds: [initial.laboratory.scenarioId],
    infrastructure: createInitialLaboratoryInfrastructure(),
  };
  return sealSimulationState({
    ...initial,
    laboratory: lab,
    resources: { ...initial.resources, money: 50 },
  });
}

describe("Round 201 independent Infrastructure Management probes", () => {
  it("charges each tier once and survives reload without free capacity", () => {
    const before = unlockedLab();
    const first = applyCommand(before, {
      type: "UPGRADE_LAB_INFRASTRUCTURE",
      upgrade: "power",
    });
    const second = applyCommand(first, {
      type: "UPGRADE_LAB_INFRASTRUCTURE",
      upgrade: "power",
    });
    expect(second.resources.money).toBe(32);
    expect(second.laboratory.infrastructure).toMatchObject({
      powerTier: 2,
      totalInvestment: 18,
    });
    const restored = restoreSimulationState(JSON.parse(JSON.stringify(second)));
    expect(restored.resources.money).toBe(32);
    expect(restored.laboratory.infrastructure).toEqual(
      second.laboratory.infrastructure,
    );
    expect(isStateValid(restored)).toBe(true);
  });

  it("drops forged infrastructure while preserving active laboratory work", () => {
    let running = unlockedLab(201_902);
    running = applyCommand(running, {
      type: "QUEUE_LAB_RUN",
      pipelineId: "reproducibility",
    });
    running = tick(running, 1);
    const malformed = sealSimulationState({
      ...running,
      laboratory: {
        ...running.laboratory,
        infrastructure: {
          ...createInitialLaboratoryInfrastructure(),
          powerTier: 3,
          totalInvestment: 0,
          lastActionTick: running.tick + 1,
        },
      },
    });
    const restored = restoreSimulationState(
      JSON.parse(JSON.stringify(malformed)),
    );
    expect(restored.resources.money).toBe(running.resources.money);
    expect(restored.laboratory.pipelines).toEqual(running.laboratory.pipelines);
    expect(restored.laboratory.infrastructure).toBeUndefined();
    expect(
      laboratoryInfrastructureMetrics(restored.laboratory).powerCapacity,
    ).toBe(0.14);
    expect(isStateValid(restored)).toBe(true);
  });

  it("keeps staggered mode free, reduces load, and preserves queued work", () => {
    let state = unlockedLab(201_903);
    state = applyCommand(state, {
      type: "QUEUE_LAB_RUN",
      pipelineId: "reproducibility",
      count: 2,
    });
    const money = state.resources.money;
    const balanced = laboratoryInfrastructureMetrics(state.laboratory);
    state = applyCommand(state, {
      type: "SET_LAB_INFRASTRUCTURE_MODE",
      mode: "staggered",
    });
    const staggered = laboratoryInfrastructureMetrics(state.laboratory);
    expect(state.resources.money).toBe(money);
    expect(staggered.powerDemand).toBeLessThan(balanced.powerDemand);
    expect(staggered.thermalLoad).toBeLessThan(balanced.thermalLoad);
    expect(state.laboratory.pipelines[0]?.waitingRuns).toBeGreaterThan(0);
    const advanced = tick(state, 1);
    expect(
      advanced.laboratory.pipelines[0]?.waitingRuns,
    ).toBeGreaterThanOrEqual(0);
    expect(isStateValid(advanced)).toBe(true);
  });
});
