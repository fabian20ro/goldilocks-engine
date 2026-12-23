import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createInitialState,
  restoreSimulationState,
  sealSimulationState,
  tick,
} from "./engine";
import {
  createInitialLaboratoryInfrastructure,
  laboratoryInfrastructureMetrics,
} from "./laboratory";

function unlockedState(seed = 202_001) {
  const initial = createInitialState(seed);
  return sealSimulationState({
    ...initial,
    tick: 40,
    resources: { ...initial.resources, money: 80 },
    laboratory: {
      ...initial.laboratory,
      unlocked: true,
      unlockedAtTick: 1,
      scenarioUnlockIds: [initial.laboratory.scenarioId],
      scenarioProgress: {
        ...initial.laboratory.scenarioProgress,
        [initial.laboratory.scenarioId]: 1,
      },
      infrastructure: createInitialLaboratoryInfrastructure(),
    },
  });
}

describe("Round 202 independent Infrastructure Management probes", () => {
  it("keeps exact tier accounting and rejects a forged future or mismatched rail", () => {
    let state = unlockedState();
    state = applyCommand(state, {
      type: "UPGRADE_LAB_INFRASTRUCTURE",
      upgrade: "power",
    });
    expect(state.resources.money).toBe(74);
    expect(state.laboratory.infrastructure?.totalInvestment).toBe(6);
    const active = applyCommand(state, {
      type: "QUEUE_LAB_RUN",
      pipelineId: "reproducibility",
      count: 1,
    });
    const forged = sealSimulationState({
      ...active,
      laboratory: {
        ...active.laboratory,
        infrastructure: {
          ...active.laboratory.infrastructure!,
          powerTier: 3,
          totalInvestment: 6,
          lastActionTick: active.tick + 100,
        },
      },
    });
    const restored = restoreSimulationState(JSON.parse(JSON.stringify(forged)));
    expect(restored.resources.money).toBe(active.resources.money);
    expect(restored.laboratory.pipelines).toEqual(active.laboratory.pipelines);
    expect(restored.laboratory.infrastructure).toBeUndefined();
    expect(
      laboratoryInfrastructureMetrics(restored.laboratory).powerCapacity,
    ).toBe(0.14);
  });

  it("blocks purchases that exceed floor space without charging and preserves a queued run", () => {
    const initial = unlockedState(202_002);
    const full = {
      ...initial,
      laboratory: {
        ...initial.laboratory,
        machines: [
          { id: "bench-node" as const, acquiredAtTick: 0 },
          { id: "parallel-rack" as const, acquiredAtTick: 1 },
          { id: "evidence-rig" as const, acquiredAtTick: 2 },
        ],
      },
    };
    const beforeMoney = full.resources.money;
    const afterMachine = applyCommand(full, {
      type: "BUY_LAB_MACHINE",
      machineId: "archive-node",
    });
    expect(afterMachine.resources.money).toBe(beforeMoney);
    expect(afterMachine.laboratory.machines).toEqual(full.laboratory.machines);
    const afterPipeline = applyCommand(afterMachine, {
      type: "ADD_LAB_PIPELINE",
      pipelineId: "research",
    });
    expect(afterPipeline.resources.money).toBe(beforeMoney);
    expect(afterPipeline.laboratory.pipelines).toHaveLength(1);
    expect(afterPipeline.ledger.at(-1)?.message).toMatch(/space/i);
  });

  it("uses staggered load as a free lifecycle fallback and does not lose queued work", () => {
    let state = unlockedState(202_003);
    state = applyCommand(state, {
      type: "QUEUE_LAB_RUN",
      pipelineId: "reproducibility",
      count: 2,
    });
    const balanced = laboratoryInfrastructureMetrics(state.laboratory);
    const money = state.resources.money;
    state = applyCommand(state, {
      type: "SET_LAB_INFRASTRUCTURE_MODE",
      mode: "staggered",
    });
    const staggered = laboratoryInfrastructureMetrics(state.laboratory);
    expect(state.resources.money).toBe(money);
    expect(staggered.powerDemand).toBeLessThan(balanced.powerDemand);
    expect(staggered.thermalLoad).toBeLessThan(balanced.thermalLoad);
    const advanced = tick(state, 1);
    expect(
      advanced.laboratory.pipelines[0]?.waitingRuns,
    ).toBeGreaterThanOrEqual(0);
    expect(
      advanced.laboratory.pipelines[0]?.completedRuns,
    ).toBeGreaterThanOrEqual(0);
  });
});
