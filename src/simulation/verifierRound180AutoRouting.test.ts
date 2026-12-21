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
  AUTO_ROUTING_SWITCH_COST,
} from "./engine";
import type { AutoRoutingPreset, SimulationState } from "./types";

function readyState(seed: number): SimulationState {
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

function paidRouting(seed: number): {
  state: SimulationState;
  route: AutoRoutingPreset;
} {
  const base = readyState(seed);
  const unsafeRig = sealSimulationState({
    ...base,
    slots: base.slots.map((slot) =>
      slot.slotId === "runtime" ? { ...slot, moduleId: null } : slot,
    ),
  });
  const route = routeFor(base);
  const jobs = applyCommand(unsafeRig, {
    type: "SET_AUTO_JOBS",
    enabled: true,
    minMarginPercent: 0,
    reserveCash: 1,
  });
  const routed = applyCommand(jobs, {
    type: "SET_AUTO_ROUTING",
    enabled: true,
    strategy: "profit-per-hour",
    presets: [route],
  });
  return { state: tick(routed, 0.5), route };
}

function acceptedAutomaticTask(seed: number): {
  state: SimulationState;
  route: AutoRoutingPreset;
} {
  const paid = paidRouting(seed);
  let state = paid.state;
  for (let index = 0; index < 8; index += 1) {
    if (state.jobs.activeTask?.source === "auto") break;
    state = tick(state, 0.5);
  }
  return { state, route: paid.route };
}

describe("Round 180 independent Auto Routing recovery", () => {
  it("preserves an accepted automatic task and paid ledger across stale-route recovery", () => {
    const { state, route } = acceptedAutomaticTask(180_801);
    expect(state.jobs.activeTask?.source).toBe("auto");
    const beforeTask = state.jobs.activeTask;
    const stale = sealSimulationState({
      ...state,
      autoRouting: {
        ...state.autoRouting!,
        activePresetId: "deleted-after-accept",
      },
    });
    expect(hasValidSaveRecordIntegrity(stale)).toBe(true);

    const restored = restoreSimulationState(stale, stale.seed);
    expect(restored.resources.money).toBe(state.resources.money);
    expect(restored.jobs.completed).toBe(state.jobs.completed);
    expect(restored.jobs.activeTask).toEqual(beforeTask);
    expect(restored.jobs.waitingTasks).toEqual(state.jobs.waitingTasks);
    expect(restored.ledger).toEqual(state.ledger);
    expect(restored.autoJobs?.accepted).toBe(state.autoJobs?.accepted);
    expect(restored.autoJobs?.switchingCostsPaid).toBe(
      AUTO_ROUTING_SWITCH_COST,
    );
    expect(restored.autoRouting).toMatchObject({
      enabled: false,
      presets: [],
      activePresetId: null,
      setupRemainingSeconds: 0,
      switches: 1,
      switchingCostsPaid: AUTO_ROUTING_SWITCH_COST,
    });

    const reapproved = applyCommand(restored, {
      type: "SET_AUTO_ROUTING",
      enabled: true,
      strategy: "profit-per-hour",
      presets: [route],
    });
    expect(reapproved.resources.money).toBe(restored.resources.money);
    expect(reapproved.autoRouting?.switches).toBe(1);
    expect(reapproved.autoRouting?.switchingCostsPaid).toBe(
      AUTO_ROUTING_SWITCH_COST,
    );
    const progressed = tick(reapproved, 0.5);
    expect(progressed.jobs.activeTask?.progress ?? 0).toBeGreaterThan(
      beforeTask?.progress ?? 0,
    );
    expect(progressed.autoJobs?.switchingCostsPaid).toBe(
      AUTO_ROUTING_SWITCH_COST,
    );
  });

  it("keeps simulation progress while dropping malformed paid accounting and automatic provenance", () => {
    const { state } = acceptedAutomaticTask(180_802);
    expect(state.jobs.activeTask?.source).toBe("auto");
    const policy = state.autoJobs!;
    const malformed = sealSimulationState({
      ...state,
      autoJobs: {
        ...policy,
        switchingCostsPaid: 0.1,
        netChange: Number(
          (policy.grossEarned - policy.operatingCostsPaid - 0.1).toFixed(3),
        ),
      },
      autoRouting: {
        ...state.autoRouting!,
        activePresetId: "deleted-after-accounting-tamper",
      },
    });
    expect(hasValidSaveRecordIntegrity(malformed)).toBe(true);

    const restored = restoreSimulationState(malformed, malformed.seed);
    expect(restored.resources.money).toBe(state.resources.money);
    expect(restored.jobs.completed).toBe(state.jobs.completed);
    expect(restored.jobs.activeTask).toBeNull();
    expect(
      restored.jobs.waitingTasks.some((task) => task.source === "auto"),
    ).toBe(false);
    expect(restored.autoJobs).toMatchObject({
      unlocked: false,
      enabled: false,
      switchingCostsPaid: 0,
      netChange: 0,
    });
    expect(restored.autoRouting).toMatchObject({
      enabled: false,
      activePresetId: null,
      setupRemainingSeconds: 0,
      switches: 0,
      switchingCostsPaid: 0,
    });
  });
});
