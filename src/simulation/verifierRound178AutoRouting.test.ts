import { describe, expect, it } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialAutoRoutingState,
  isAutoRoutingStateValid,
  restoreSimulationState,
  sealSimulationState,
  tick,
  AUTO_ROUTING_SETUP_DELAY_SECONDS,
} from "./engine";
import type { AutoRoutingPreset, SimulationState } from "./types";

function readyState(seed = 178_001): SimulationState {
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

function preset(state: SimulationState, id: string): AutoRoutingPreset {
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

function routed(
  state: SimulationState,
  route: AutoRoutingPreset,
): SimulationState {
  const jobs = applyCommand(state, {
    type: "SET_AUTO_JOBS",
    enabled: true,
    minMarginPercent: 0,
    reserveCash: 1,
  });
  return applyCommand(jobs, {
    type: "SET_AUTO_ROUTING",
    enabled: true,
    strategy: "profit-per-hour",
    presets: [route],
  });
}

function paidSetup(seed = 178_002): {
  state: SimulationState;
  route: AutoRoutingPreset;
} {
  const base = readyState(seed);
  const unsafe = sealSimulationState({
    ...base,
    slots: base.slots.map((slot) =>
      slot.slotId === "runtime" ? { ...slot, moduleId: null } : slot,
    ),
  });
  const route = preset(base, "route");
  return { state: tick(routed(unsafe, route), 0.5), route };
}

describe("Round 178 independent Auto Routing probes", () => {
  it("keeps manual priority when Auto Jobs is turned off during paid setup", () => {
    const { state } = paidSetup();
    expect(state.autoRouting?.setupRemainingSeconds).toBe(
      AUTO_ROUTING_SETUP_DELAY_SECONDS,
    );

    const activeManual = tick(
      applyCommand(state, { type: "QUEUE_JOBS", count: 1 }),
      0.5,
    );
    expect(activeManual.jobs.activeTask?.source).toBe("manual");
    const progressBeforeDisable = activeManual.jobs.activeTask?.progress ?? 0;
    expect(progressBeforeDisable).toBeGreaterThan(0);

    const autoJobsOff = applyCommand(activeManual, {
      type: "SET_AUTO_JOBS",
      enabled: false,
      minMarginPercent: 0,
      reserveCash: 1,
    });
    const next = tick(autoJobsOff, 0.5);

    expect(next.autoRouting?.setupRemainingSeconds).toBe(
      AUTO_ROUTING_SETUP_DELAY_SECONDS,
    );
    expect(next.jobs.activeTask?.source).toBe("manual");
    expect(next.jobs.activeTask?.progress ?? 0).toBeGreaterThan(
      progressBeforeDisable,
    );
    expect(next.autoJobs?.accepted).toBe(0);
  });

  it("does not resurrect a removed active route through restore or the next tick", () => {
    const { state, route } = paidSetup(178_003);
    const disabledWithoutRoute = applyCommand(state, {
      type: "SET_AUTO_ROUTING",
      enabled: false,
      strategy: "profit-per-hour",
      presets: [],
    });
    expect(disabledWithoutRoute.autoRouting?.activePresetId).toBeNull();
    expect(disabledWithoutRoute.autoRouting?.setupRemainingSeconds).toBe(0);

    const restored = restoreSimulationState(
      sealSimulationState(disabledWithoutRoute),
      disabledWithoutRoute.seed,
    );
    expect(restored.autoRouting?.activePresetId).toBeNull();
    expect(restored.autoRouting?.setupRemainingSeconds).toBe(0);
    expect(isAutoRoutingStateValid(restored.autoRouting)).toBe(true);
    expect(tick(restored, 0.5).autoRouting?.activePresetId).toBeNull();
    expect(route.id).toBe("route");
  });

  it("keeps the paid switch in realized Auto Jobs accounting across settlement and restore", () => {
    const { state } = paidSetup(178_005);
    let settled = state;
    for (
      let index = 0;
      index < 40 && (settled.autoJobs?.completed ?? 0) < 1;
      index += 1
    )
      settled = tick(settled, 0.5);

    expect(settled.autoJobs?.completed).toBeGreaterThanOrEqual(1);
    expect(settled.autoRouting?.switchingCostsPaid).toBe(0.25);
    expect(settled.autoJobs?.switchingCostsPaid).toBe(0.25);
    expect(settled.autoJobs?.netChange).toBe(
      (settled.autoJobs?.grossEarned ?? 0) -
        (settled.autoJobs?.operatingCostsPaid ?? 0) -
        0.25,
    );
    expect(
      settled.ledger.some(
        (event) =>
          event.automationSource === "auto-jobs" &&
          event.settlementTaskId === settled.autoJobs?.lastTaskId,
      ),
    ).toBe(true);

    const restored = restoreSimulationState(
      sealSimulationState(settled),
      settled.seed,
    );
    expect(restored.autoJobs?.switchingCostsPaid).toBe(0.25);
    expect(restored.autoRouting?.switchingCostsPaid).toBe(0.25);
    expect(restored.autoJobs?.netChange).toBe(settled.autoJobs?.netChange);
  });
});
