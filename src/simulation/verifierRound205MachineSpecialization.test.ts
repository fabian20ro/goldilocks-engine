import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createInitialState,
  isStateValid,
  restoreSimulationState,
  serializeSimulationState,
  tick,
} from "./engine";
import {
  LAB_MACHINE_SPECIALIZATIONS,
  laboratoryInfrastructureMetrics,
  laboratoryPipelineSpecializationFactors,
  laboratoryRunDuration,
} from "./laboratory";
import type { LaboratoryMachineSpecialization, SimulationState } from "./types";

function unlockedLab(seed = 205_205): SimulationState {
  const initial = createInitialState(seed);
  return {
    ...initial,
    laboratory: {
      ...initial.laboratory,
      unlocked: true,
      unlockedAtTick: 0,
      scenarioUnlockIds: ["limited-hardware"],
      scenarioProgress: {
        ...initial.laboratory.scenarioProgress,
        "limited-hardware": 1,
      },
    },
    resources: { ...initial.resources, money: 100 },
  };
}

describe("Round 205 independent Machine Specialization lifecycle probes", () => {
  it("keeps every role purpose-bound while retaining its infrastructure load", () => {
    const state = unlockedLab();
    const baseline = laboratoryPipelineSpecializationFactors(
      state.laboratory,
      "reproducibility",
    );
    const baselineMetrics = laboratoryInfrastructureMetrics(state.laboratory);
    const roles: LaboratoryMachineSpecialization[] = [
      "generalist",
      "reproducibility",
      "research",
      "delivery",
      "continuity",
    ];

    for (const role of roles) {
      const changed = applyCommand(state, {
        type: "SET_LAB_MACHINE_SPECIALIZATION",
        machineId: "bench-node",
        specialization: role,
      });
      const factors = laboratoryPipelineSpecializationFactors(
        changed.laboratory,
        "reproducibility",
      );
      const spec = LAB_MACHINE_SPECIALIZATIONS[role];

      expect(changed.resources.money).toBe(state.resources.money);
      expect(
        changed.laboratory.machines.find(
          (machine) => machine.id === "bench-node",
        )?.specialization,
      ).toBe(role);
      if (spec.preferredPipeline === "reproducibility") {
        expect(factors.durationMultiplier).toBe(spec.durationMultiplier);
        expect(factors.costMultiplier).toBe(spec.costMultiplier);
        expect(factors.reliabilityDelta).toBe(spec.reliabilityDelta);
      } else {
        expect(factors).toEqual(baseline);
      }
      if (role === "generalist") {
        expect(laboratoryInfrastructureMetrics(changed.laboratory)).toEqual(
          baselineMetrics,
        );
      } else {
        const metrics = laboratoryInfrastructureMetrics(changed.laboratory);
        expect(
          metrics.powerDemand !== baselineMetrics.powerDemand ||
            metrics.thermalLoad !== baselineMetrics.thermalLoad,
        ).toBe(true);
      }
    }
  });

  it("keeps a paid reservation stable through assignment, reload, and start", () => {
    let state = unlockedLab(205_206);
    state = applyCommand(state, {
      type: "SET_LAB_MACHINE_SPECIALIZATION",
      machineId: "bench-node",
      specialization: "reproducibility",
    });
    const paidDuration = laboratoryRunDuration(
      state.laboratory,
      "reproducibility",
    );
    state = applyCommand(state, {
      type: "QUEUE_LAB_RUN",
      pipelineId: "reproducibility",
    });
    const queued = state.laboratory.pipelines[0];
    const reservation = queued?.waitingRunReservations?.[0];
    expect(reservation).toEqual(
      expect.objectContaining({
        expectedDurationHours: paidDuration.hours,
        committedCost: paidDuration.cost,
        machineSnapshots: [
          { id: "bench-node", specialization: "reproducibility" },
        ],
      }),
    );

    state = applyCommand(state, {
      type: "BUY_LAB_MACHINE",
      machineId: "parallel-rack",
    });
    state = applyCommand(state, {
      type: "SET_LAB_MACHINE_SPECIALIZATION",
      machineId: "parallel-rack",
      specialization: "research",
    });
    state = applyCommand(state, {
      type: "ASSIGN_LAB_MACHINE",
      pipelineId: "reproducibility",
      machineId: "parallel-rack",
    });

    const assigned = state.laboratory.pipelines[0];
    expect(assigned?.waitingRunReservations?.[0]).toEqual(reservation);
    const reloaded = restoreSimulationState(
      JSON.parse(serializeSimulationState(state)),
    );
    expect(
      reloaded.laboratory.pipelines[0]?.waitingRunReservations?.[0],
    ).toEqual(reservation);

    const started = tick(reloaded, 1);
    const active = started.laboratory.pipelines[0]?.activeRun;
    expect(active).toEqual(
      expect.objectContaining({
        expectedDurationHours: paidDuration.hours,
        committedCost: paidDuration.cost,
        outcome: expect.any(Object),
      }),
    );
    expect(isStateValid(started)).toBe(true);
  });

  it("blocks reconfiguration while paid work exists without changing the role or reserve", () => {
    let state = unlockedLab(205_207);
    state = applyCommand(state, {
      type: "SET_LAB_MACHINE_SPECIALIZATION",
      machineId: "bench-node",
      specialization: "reproducibility",
    });
    state = applyCommand(state, {
      type: "QUEUE_LAB_RUN",
      pipelineId: "reproducibility",
    });
    const money = state.resources.money;
    const queue = state.laboratory.pipelines[0]?.waitingRunReservations;
    const blocked = applyCommand(state, {
      type: "SET_LAB_MACHINE_SPECIALIZATION",
      machineId: "bench-node",
      specialization: "generalist",
    });

    expect(blocked.resources.money).toBe(money);
    expect(
      blocked.laboratory.machines.find((machine) => machine.id === "bench-node")
        ?.specialization,
    ).toBe("reproducibility");
    expect(blocked.laboratory.pipelines[0]?.waitingRunReservations).toEqual(
      queue,
    );
    expect(blocked.ledger.at(-1)?.message).toContain("locked");
  });
});
