import { describe, expect, it } from "vitest";
import {
  applyCommand,
  isRuntimeSimulationCommand,
  isStateValid,
  restoreSimulationState,
  sealSaveRecord,
  tick,
} from "./engine";
import {
  laboratoryInfrastructureMetrics,
  laboratoryRunDuration,
} from "./laboratory";
import { createLaboratoryBalanceState } from "./laboratoryBalance";
import type { SimulationCommand, SimulationState } from "./types";

function idleLab(seed = 204_902): SimulationState {
  return createLaboratoryBalanceState(seed);
}

describe("Round 204 independent Machine Specialization probes", () => {
  it("keeps a valid role reversible and applies its preferred-pipeline tradeoff", () => {
    const state = idleLab();
    const baseline = laboratoryRunDuration(state.laboratory, "reproducibility");
    const specialized = applyCommand(state, {
      type: "SET_LAB_MACHINE_SPECIALIZATION",
      machineId: "bench-node",
      specialization: "reproducibility",
    });
    const tuned = laboratoryRunDuration(
      specialized.laboratory,
      "reproducibility",
    );

    expect(
      specialized.laboratory.machines.find(
        (machine) => machine.id === "bench-node",
      )?.specialization,
    ).toBe("reproducibility");
    expect(tuned.hours).toBeLessThan(baseline.hours);
    expect(tuned.cost).toBeGreaterThan(baseline.cost);

    const mismatched = applyCommand(state, {
      type: "SET_LAB_MACHINE_SPECIALIZATION",
      machineId: "bench-node",
      specialization: "research",
    });
    expect(
      laboratoryRunDuration(mismatched.laboratory, "reproducibility"),
    ).toEqual(baseline);
    expect(
      laboratoryInfrastructureMetrics(mismatched.laboratory).powerDemand,
    ).toBeGreaterThan(
      laboratoryInfrastructureMetrics(state.laboratory).powerDemand,
    );

    const reverted = applyCommand(specialized, {
      type: "SET_LAB_MACHINE_SPECIALIZATION",
      machineId: "bench-node",
      specialization: "generalist",
    });
    expect(
      reverted.laboratory.machines.find(
        (machine) => machine.id === "bench-node",
      )?.specialization,
    ).toBe("generalist");
    expect(isStateValid(reverted)).toBe(true);
  });

  it("normalizes a forged legacy role without discarding the surrounding Lab", () => {
    const state = idleLab(204_903);
    const forged = sealSaveRecord({
      ...state,
      laboratory: {
        ...state.laboratory,
        machines: state.laboratory.machines.map((machine, index) =>
          index === 0 ? { ...machine, specialization: "forged-role" } : machine,
        ),
      },
    } as unknown as Record<string, unknown>);
    const restored = restoreSimulationState(JSON.parse(JSON.stringify(forged)));

    expect(restored.laboratory.machines[0]?.specialization).toBe("generalist");
    expect(restored.laboratory.machines).toHaveLength(
      state.laboratory.machines.length,
    );
    expect(restored.laboratory.pipelines).toEqual(state.laboratory.pipelines);
    expect(isStateValid(restored)).toBe(true);
  });

  it("retains a paid queue snapshot when capacity is assigned later", () => {
    let state = idleLab(204_904);
    state = applyCommand(state, {
      type: "BUY_LAB_MACHINE",
      machineId: "parallel-rack",
    });
    state = applyCommand(state, {
      type: "SET_LAB_MACHINE_SPECIALIZATION",
      machineId: "parallel-rack",
      specialization: "research",
    });
    const paidDuration = laboratoryRunDuration(
      state.laboratory,
      "reproducibility",
    );
    state = applyCommand(state, {
      type: "QUEUE_LAB_RUN",
      pipelineId: "reproducibility",
    });
    const queued = state.laboratory.pipelines.find(
      (pipeline) => pipeline.id === "reproducibility",
    );
    expect(queued?.waitingRunReservations?.[0]).toEqual(
      expect.objectContaining({
        expectedDurationHours: paidDuration.hours,
        committedCost: paidDuration.cost,
      }),
    );

    state = applyCommand(state, {
      type: "ASSIGN_LAB_MACHINE",
      pipelineId: "reproducibility",
      machineId: "parallel-rack",
    });
    state = tick(state, 1);
    const active = state.laboratory.pipelines.find(
      (pipeline) => pipeline.id === "reproducibility",
    )?.activeRun;
    expect(active?.expectedDurationHours).toBe(paidDuration.hours);
    expect(active?.committedCost).toBe(paidDuration.cost);
    expect(active?.outcome).toBeDefined();
    expect(isStateValid(state)).toBe(true);
  });

  it("rejects an invalid role command before it reaches the Lab reducer", () => {
    const state = idleLab(204_905);
    const malformed = {
      type: "SET_LAB_MACHINE_SPECIALIZATION",
      machineId: "bench-node",
      specialization: "forged-role",
    } as unknown as SimulationCommand;

    expect(isRuntimeSimulationCommand(malformed)).toBe(false);
    expect(applyCommand(state, malformed)).toBe(state);
  });
});
