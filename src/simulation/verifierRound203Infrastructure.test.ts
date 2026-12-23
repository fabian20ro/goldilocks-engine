import { describe, expect, it } from "vitest";
import {
  applyCommand,
  isStateValid,
  restoreSimulationState,
  sealSimulationState,
  tick,
} from "./engine";
import { createLaboratoryBalanceState } from "./laboratoryBalance";
import {
  laboratoryInfrastructureCapacityPreview,
  laboratoryInfrastructureMetrics,
  isLaboratoryStateShapeValid,
} from "./laboratory";

describe("Round 203 independent infrastructure probes", () => {
  it("keeps upgrade cost, before/after capacity, and reload accounting exact", () => {
    let state = createLaboratoryBalanceState(203_101);
    const before = laboratoryInfrastructureMetrics(state.laboratory);
    const preview = laboratoryInfrastructureCapacityPreview(
      state.laboratory,
      "power",
    );
    expect(preview).toEqual({ current: 0.14, next: 0.22, unit: "kW" });
    const moneyBefore = state.resources.money;
    state = applyCommand(state, {
      type: "UPGRADE_LAB_INFRASTRUCTURE",
      upgrade: "power",
    });
    expect(state.resources.money).toBe(moneyBefore - 6);
    expect(state.laboratory.infrastructure?.powerTier).toBe(1);
    expect(state.laboratory.infrastructure?.totalInvestment).toBe(6);
    expect(
      laboratoryInfrastructureMetrics(state.laboratory).powerCapacity,
    ).toBeGreaterThan(before.powerCapacity);
    const restored = restoreSimulationState(
      JSON.parse(JSON.stringify(sealSimulationState(state))),
    );
    expect(restored.laboratory.infrastructure).toEqual(
      state.laboratory.infrastructure,
    );
    expect(restored.resources.money).toBe(state.resources.money);
    expect(isStateValid(restored)).toBe(true);
  });

  it("removes forged optional infrastructure while preserving the lab run", () => {
    let state = createLaboratoryBalanceState(203_102);
    state = applyCommand(state, {
      type: "BUY_LAB_MACHINE",
      machineId: "parallel-rack",
    });
    state = applyCommand(state, {
      type: "ADD_LAB_PIPELINE",
      pipelineId: "research",
    });
    state = applyCommand(state, {
      type: "ASSIGN_LAB_MACHINE",
      pipelineId: "research",
      machineId: "parallel-rack",
    });
    expect(isStateValid(state)).toBe(true);
    const forged = sealSimulationState({
      ...state,
      laboratory: {
        ...state.laboratory,
        infrastructure: {
          ...state.laboratory.infrastructure!,
          powerTier: 3,
          coolingTier: 3,
          spaceTier: 3,
          totalInvestment: 0,
          lastActionTick: state.tick + 1,
        },
      },
    });
    const withoutInfrastructure = { ...forged.laboratory };
    delete (withoutInfrastructure as { infrastructure?: unknown })
      .infrastructure;
    expect(
      isLaboratoryStateShapeValid(withoutInfrastructure, forged.tick),
    ).toBe(true);
    const restored = restoreSimulationState(JSON.parse(JSON.stringify(forged)));
    expect(restored.laboratory.infrastructure).toBeUndefined();
    expect(restored.laboratory.unlocked).toBe(state.laboratory.unlocked);
    expect(restored.laboratory.scenarioId).toBe(state.laboratory.scenarioId);
    expect(restored.laboratory.machines).toEqual(state.laboratory.machines);
    expect(restored.laboratory.pipelines).toEqual(state.laboratory.pipelines);
    expect(restored.resources.money).toBe(state.resources.money);
    expect(isStateValid(restored)).toBe(true);
  });

  it("keeps staggered scheduling deterministic and deduplicates a space warning", () => {
    let state = createLaboratoryBalanceState(203_103);
    state = sealSimulationState({
      ...state,
      laboratory: {
        ...state.laboratory,
        machines: [
          { id: "bench-node", acquiredAtTick: 0 },
          { id: "parallel-rack", acquiredAtTick: 1 },
          { id: "evidence-rig", acquiredAtTick: 2 },
        ],
        pipelines: [
          {
            ...state.laboratory.pipelines[0]!,
            machineIds: ["bench-node"],
            waitingRuns: 1,
          },
        ],
      },
    });
    const first = tick(state, 1);
    const warning = first.ledger.at(-1)?.message ?? "";
    expect(warning).toContain("overloaded on space");
    expect(warning).not.toContain("staggered");
    const repeated = tick(first, 1);
    expect(
      repeated.ledger.filter((event) => event.message === warning),
    ).toHaveLength(1);
    expect(repeated.laboratory.pipelines[0]?.waitingRuns).toBe(1);

    const staggered = applyCommand(first, {
      type: "SET_LAB_INFRASTRUCTURE_MODE",
      mode: "staggered",
    });
    const again = tick(staggered, 1);
    expect(again.laboratory.infrastructure?.mode).toBe("staggered");
    expect(again.resources.money).toBe(first.resources.money);
    expect(isStateValid(again)).toBe(true);
  });
});
