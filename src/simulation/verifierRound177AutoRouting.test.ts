import { describe, expect, it } from "vitest";
import {
  applyCommand,
  autoRoutingPreview,
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialAutoRoutingState,
  restoreSimulationState,
  sealSimulationState,
  tick,
  AUTO_ROUTING_SETUP_DELAY_SECONDS,
} from "./engine";
import type { AutoRoutingPreset, SimulationState } from "./types";

function readyState(seed = 177_701): SimulationState {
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

function armed(
  state: SimulationState,
  route: AutoRoutingPreset,
): SimulationState {
  const autoJobs = applyCommand(state, {
    type: "SET_AUTO_JOBS",
    enabled: true,
    minMarginPercent: 0,
    reserveCash: 1,
  });
  return applyCommand(autoJobs, {
    type: "SET_AUTO_ROUTING",
    enabled: true,
    strategy: "profit-per-hour",
    presets: [route],
  });
}

describe("Round 177 independent Auto Routing probes", () => {
  it("keeps paid setup as a processing barrier while routing is temporarily disabled", () => {
    const base = readyState();
    const unsafe = sealSimulationState({
      ...base,
      slots: base.slots.map((slot) =>
        slot.slotId === "runtime" ? { ...slot, moduleId: null } : slot,
      ),
    });
    const switching = tick(armed(unsafe, preset(base, "safe-route")), 0.5);
    expect(switching.autoRouting?.setupRemainingSeconds).toBe(
      AUTO_ROUTING_SETUP_DELAY_SECONDS,
    );

    const disabled = applyCommand(switching, {
      type: "SET_AUTO_ROUTING",
      enabled: false,
      strategy: "profit-per-hour",
      presets: switching.autoRouting?.presets,
    });
    const duringSetup = tick(disabled, 0.5);

    expect(disabled.autoRouting?.enabled).toBe(false);
    expect(disabled.autoRouting?.setupRemainingSeconds).toBe(
      AUTO_ROUTING_SETUP_DELAY_SECONDS,
    );
    expect(duringSetup.autoRouting?.setupRemainingSeconds).toBe(
      AUTO_ROUTING_SETUP_DELAY_SECONDS,
    );
    expect(duringSetup.autoJobs?.accepted).toBe(0);
    expect(duringSetup.jobs.activeTask).toBeNull();
    expect(duringSetup.jobs.waitingTasks).toHaveLength(0);
  });

  it("does not let the direct disable path bypass a remaining setup barrier", () => {
    const base = readyState(177_702);
    const unsafe = sealSimulationState({
      ...base,
      slots: base.slots.map((slot) =>
        slot.slotId === "runtime" ? { ...slot, moduleId: null } : slot,
      ),
    });
    const switching = tick(armed(unsafe, preset(base, "direct-disable")), 0.5);
    const disabled = applyCommand(switching, {
      type: "SET_AUTO_ROUTING",
      enabled: false,
      strategy: "profit-per-hour",
    });
    const duringSetup = tick(disabled, 0.5);

    expect(disabled.autoRouting?.enabled).toBe(false);
    expect(disabled.autoRouting?.setupRemainingSeconds).toBe(
      AUTO_ROUTING_SETUP_DELAY_SECONDS,
    );
    expect(duringSetup.autoRouting?.setupRemainingSeconds).toBe(
      AUTO_ROUTING_SETUP_DELAY_SECONDS,
    );
    expect(duringSetup.autoJobs?.accepted).toBe(0);
    expect(duringSetup.jobs.activeTask).toBeNull();

    const reEnabled = applyCommand(disabled, {
      type: "SET_AUTO_ROUTING",
      enabled: true,
      strategy: "profit-per-hour",
      presets: disabled.autoRouting?.presets,
    });
    expect(reEnabled.autoRouting?.enabled).toBe(true);
    expect(reEnabled.autoRouting?.switches).toBe(
      switching.autoRouting?.switches,
    );
    expect(reEnabled.autoRouting?.switchingCostsPaid).toBe(
      switching.autoRouting?.switchingCostsPaid,
    );
  });

  it("re-enables a paused route without a second fee or reset setup", () => {
    const base = readyState(177_705);
    const unsafe = sealSimulationState({
      ...base,
      slots: base.slots.map((slot) =>
        slot.slotId === "runtime" ? { ...slot, moduleId: null } : slot,
      ),
    });
    const switching = tick(armed(unsafe, preset(base, "re-enable")), 0.5);
    const disabled = applyCommand(switching, {
      type: "SET_AUTO_ROUTING",
      enabled: false,
      strategy: "profit-per-hour",
    });
    const reEnabled = applyCommand(disabled, {
      type: "SET_AUTO_ROUTING",
      enabled: true,
      strategy: "profit-per-hour",
      presets: disabled.autoRouting?.presets,
    });

    expect(disabled.autoRouting?.enabled).toBe(false);
    expect(reEnabled.autoRouting?.enabled).toBe(true);
    expect(reEnabled.autoRouting?.setupRemainingSeconds).toBe(
      AUTO_ROUTING_SETUP_DELAY_SECONDS,
    );
    expect(reEnabled.autoRouting?.switches).toBe(
      switching.autoRouting?.switches,
    );
    expect(reEnabled.autoRouting?.switchingCostsPaid).toBe(
      switching.autoRouting?.switchingCostsPaid,
    );
  });

  it("does not switch, charge, or start setup during bounded offline policy execution", () => {
    const base = readyState();
    const routed = armed(base, preset(base, "offline-route"));
    const before = {
      money: routed.resources.money,
      switches: routed.autoRouting?.switches,
      setup: routed.autoRouting?.setupRemainingSeconds,
      paid: routed.autoRouting?.switchingCostsPaid,
    };
    const offline = applyCommand(routed, {
      type: "APPLY_OFFLINE_POLICY",
      requestedHours: 2,
    });

    expect(offline.resources.money).toBeGreaterThanOrEqual(before.money);
    expect(offline.autoRouting?.switches).toBe(before.switches);
    expect(offline.autoRouting?.setupRemainingSeconds).toBe(before.setup);
    expect(offline.autoRouting?.switchingCostsPaid).toBe(before.paid);
    expect(offline.autoJobs?.accepted).toBe(0);
    expect(offline.jobs.activeTask).toBeNull();
  });

  it("fails closed for forged route commands and restored preset ownership", () => {
    const base = readyState(177_706);
    const armedJobs = applyCommand(base, {
      type: "SET_AUTO_JOBS",
      enabled: true,
      minMarginPercent: 0,
      reserveCash: 1,
    });
    const forged = preset(base, "forged");
    forged.hardwareId = "does-not-exist";
    const rejected = applyCommand(armedJobs, {
      type: "SET_AUTO_ROUTING",
      enabled: true,
      strategy: "reliability",
      presets: [forged],
    });
    expect(rejected.autoRouting?.enabled).toBe(false);
    expect(rejected.autoRouting?.presets).toHaveLength(0);
    expect(rejected.resources.money).toBe(armedJobs.resources.money);

    const route = preset(base, "owned-route");
    const validSave = sealSimulationState({
      ...armedJobs,
      autoRouting: {
        ...createInitialAutoRoutingState(),
        enabled: true,
        strategy: "reliability",
        presets: [route],
      },
    });
    const restored = restoreSimulationState(validSave, base.seed);
    expect(restored.autoRouting?.enabled).toBe(true);
    expect(restored.autoRouting?.presets.map((item) => item.id)).toEqual([
      "owned-route",
    ]);
    expect(autoRoutingPreview(restored).candidates).toHaveLength(1);

    const staleSave = sealSimulationState({
      ...armedJobs,
      autoRouting: {
        ...createInitialAutoRoutingState(),
        enabled: true,
        presets: [{ ...route, hardwareId: "does-not-exist" }],
      },
    });
    const stale = restoreSimulationState(staleSave, base.seed);
    expect(stale.autoRouting?.enabled).toBe(false);
    expect(stale.autoRouting?.presets).toHaveLength(0);
    expect(stale.autoRouting?.setupRemainingSeconds).toBe(0);
  });
});
