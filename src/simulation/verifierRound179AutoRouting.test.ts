import { describe, expect, it } from "vitest";

import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialAutoRoutingState,
  hasValidSaveRecordIntegrity,
  restoreSimulationState,
  sealSimulationState,
  tick,
  AUTO_ROUTING_SETUP_DELAY_SECONDS,
  AUTO_ROUTING_SWITCH_COST,
} from "./engine";
import type { AutoRoutingPreset, SimulationState } from "./types";

function readyState(seed = 179_001): SimulationState {
  const base = createEstablishedScenarioState(seed);
  return sealSimulationState({
    ...base,
    jobs: { ...base.jobs, completed: 3 },
    resources: { ...base.resources, money: 20, reputation: 0.2 },
    autoJobs: {
      ...createInitialAutoJobsState(),
      minMarginPercent: 0,
      reserveCash: 1,
    },
    autoRouting: createInitialAutoRoutingState(),
  });
}

function routeFor(
  state: SimulationState,
  id = "verifier-route",
): AutoRoutingPreset {
  return {
    id,
    name: id,
    slots: state.slots.map((slot) => ({ ...slot })),
    hardwareId: state.hardwareId,
    workloadId: "batch-classification",
    branchEnabled: state.branchEnabled,
    computeAllocation: state.computeAllocation,
    memoryReserve: state.memoryReserve,
    activeExpansionId: state.activeExpansionId,
  };
}

function paidSetup(seed = 179_002): SimulationState {
  const base = readyState(seed);
  const unsafe = sealSimulationState({
    ...base,
    slots: base.slots.map((slot) =>
      slot.slotId === "runtime" ? { ...slot, moduleId: null } : slot,
    ),
  });
  const autoJobs = applyCommand(unsafe, {
    type: "SET_AUTO_JOBS",
    enabled: true,
    minMarginPercent: 0,
    reserveCash: 1,
  });
  const armed = applyCommand(autoJobs, {
    type: "SET_AUTO_ROUTING",
    enabled: true,
    strategy: "profit-per-hour",
    presets: [routeFor(base)],
  });
  return tick(armed, 0.5);
}

describe("Round 179 independent Auto Routing boundaries", () => {
  it("keeps manual active and waiting work ahead of setup in both policy states", () => {
    for (const autoJobsEnabled of [true, false]) {
      const setup = paidSetup(179_010 + Number(autoJobsEnabled));
      const queued = applyCommand(setup, { type: "QUEUE_JOBS", count: 2 });
      const active = tick(queued, 0.5);
      const progress = active.jobs.activeTask?.progress ?? 0;

      expect(active.jobs.activeTask?.source).toBe("manual");
      expect(active.jobs.waitingTasks).toHaveLength(1);
      expect(progress).toBeGreaterThan(0);
      expect(active.autoRouting?.setupRemainingSeconds).toBe(
        AUTO_ROUTING_SETUP_DELAY_SECONDS,
      );

      const policy = autoJobsEnabled
        ? active
        : applyCommand(active, {
            type: "SET_AUTO_JOBS",
            enabled: false,
            minMarginPercent: 0,
            reserveCash: 1,
          });
      const next = tick(policy, 0.5);

      expect(next.jobs.activeTask?.source).toBe("manual");
      expect(next.jobs.waitingTasks).toHaveLength(1);
      expect(next.jobs.activeTask?.progress ?? 0).toBeGreaterThan(progress);
      expect(next.autoJobs?.accepted).toBe(0);
      expect(next.autoRouting?.setupRemainingSeconds).toBe(
        AUTO_ROUTING_SETUP_DELAY_SECONDS,
      );
      expect(next.autoRouting?.switchingCostsPaid).toBe(
        AUTO_ROUTING_SWITCH_COST,
      );
    }
  });

  it("freezes setup and manual work while paused, then resumes after restore", () => {
    const setup = paidSetup(179_020);
    const active = tick(
      applyCommand(setup, { type: "QUEUE_JOBS", count: 2 }),
      0.5,
    );
    const progress = active.jobs.activeTask?.progress ?? 0;
    const paused = tick(applyCommand(active, { type: "TOGGLE_PAUSE" }), 1);

    expect(paused.jobs.activeTask?.progress).toBe(progress);
    expect(paused.jobs.waitingTasks).toHaveLength(1);
    expect(paused.autoRouting?.setupRemainingSeconds).toBe(
      AUTO_ROUTING_SETUP_DELAY_SECONDS,
    );
    expect(paused.autoRouting?.switchingCostsPaid).toBe(
      AUTO_ROUTING_SWITCH_COST,
    );

    const restored = restoreSimulationState(
      sealSimulationState(paused),
      paused.seed,
    );
    const resumed = tick(applyCommand(restored, { type: "TOGGLE_PAUSE" }), 0.5);

    expect(resumed.jobs.activeTask?.source).toBe("manual");
    expect(resumed.jobs.activeTask?.progress ?? 0).toBeGreaterThan(progress);
    expect(resumed.jobs.waitingTasks).toHaveLength(1);
    expect(resumed.autoRouting?.setupRemainingSeconds).toBe(
      AUTO_ROUTING_SETUP_DELAY_SECONDS,
    );
    expect(resumed.autoRouting?.switchingCostsPaid).toBe(
      AUTO_ROUTING_SWITCH_COST,
    );
  });

  it("fails closed for a stale active preset and does not salvage setup", () => {
    const setup = paidSetup(179_030);
    const forged = sealSimulationState({
      ...setup,
      autoRouting: {
        ...setup.autoRouting!,
        activePresetId: "deleted-route",
      },
    });
    expect(hasValidSaveRecordIntegrity(forged)).toBe(true);
    const restored = restoreSimulationState(forged, setup.seed);

    expect(restored.autoRouting?.enabled).toBe(false);
    expect(restored.autoRouting?.presets).toHaveLength(0);
    expect(restored.autoRouting?.activePresetId).toBeNull();
    expect(restored.autoRouting?.setupRemainingSeconds).toBe(0);
    expect({
      money: restored.resources.money,
      completed: restored.jobs.completed,
      autoJobsSwitchingCostsPaid: restored.autoJobs?.switchingCostsPaid,
      autoJobsNetChange: restored.autoJobs?.netChange,
    }).toEqual({
      money: setup.resources.money,
      completed: setup.jobs.completed,
      autoJobsSwitchingCostsPaid: AUTO_ROUTING_SWITCH_COST,
      autoJobsNetChange: -AUTO_ROUTING_SWITCH_COST,
    });
  });
});
