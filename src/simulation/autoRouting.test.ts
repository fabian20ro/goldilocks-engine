import { describe, expect, it } from "vitest";
import {
  applyCommand,
  autoRoutingPreview,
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
import type {
  AutoRoutingPreset,
  AutoRoutingStrategy,
  SimulationState,
} from "./types";

function readyState(seed = 177_001): SimulationState {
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

function preset(
  state: SimulationState,
  id: string,
  changes: Partial<AutoRoutingPreset> = {},
): AutoRoutingPreset {
  return {
    id,
    name: id,
    slots: state.slots.map((slot) => ({ ...slot })),
    hardwareId: state.hardwareId,
    workloadId: state.workloadId,
    branchEnabled: state.branchEnabled,
    computeAllocation: state.computeAllocation,
    memoryReserve: state.memoryReserve,
    activeExpansionId: state.activeExpansionId,
    ...changes,
  };
}

function armedWithPresets(
  state: SimulationState,
  presets: readonly AutoRoutingPreset[],
  strategy: AutoRoutingStrategy = "profit-per-hour",
): SimulationState {
  const armed = applyCommand(state, {
    type: "SET_AUTO_JOBS",
    enabled: true,
    minMarginPercent: 0,
    reserveCash: 1,
  });
  return applyCommand(armed, {
    type: "SET_AUTO_ROUTING",
    enabled: true,
    strategy,
    presets,
  });
}

function paidRoutingState(seed = 180_001): {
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
  const route = preset(base, "paid-route");
  return { state: tick(armedWithPresets(unsafe, [route]), 0.5), route };
}

describe("Auto Routing", () => {
  it("ranks every selectable strategy and keeps the chosen route explainable", () => {
    const state = readyState();
    const presets = [
      preset(state, "steady", { computeAllocation: 80 }),
      preset(state, "fast", { computeAllocation: 100 }),
      preset(state, "cool", { computeAllocation: 60, memoryReserve: 30 }),
    ];
    for (const strategy of [
      "profit-per-hour",
      "reliability",
      "resource-use",
    ] as const) {
      const routed = armedWithPresets(state, presets, strategy);
      const preview = autoRoutingPreview(routed);
      expect(preview.candidates).toHaveLength(3);
      expect(preview.selected?.presetId).toBeTruthy();
      expect(preview.reason).toMatch(/stay|Switch|wins|leads/i);
      expect(preview.selected?.switchCost).toBeGreaterThanOrEqual(0);
    }
  });

  it("ranks two eligible candidates by each strategy and respects preference", () => {
    const state = readyState(177_021);
    const reliabilityState = sealSimulationState({
      ...state,
      slots: state.slots.map((slot) =>
        slot.slotId === "sink" ? { ...slot, moduleId: "fast-export" } : slot,
      ),
    });
    const cases: readonly {
      state: SimulationState;
      strategy: AutoRoutingStrategy;
      preferredWorkloadId: string;
      winner: AutoRoutingPreset;
      other: AutoRoutingPreset;
    }[] = [
      {
        state,
        strategy: "profit-per-hour",
        preferredWorkloadId: "batch-classification",
        winner: preset(state, "profit-winner", {
          workloadId: "batch-classification",
          computeAllocation: 80,
        }),
        other: preset(state, "profit-other", {
          workloadId: "batch-classification",
          computeAllocation: 100,
        }),
      },
      {
        state: reliabilityState,
        strategy: "reliability",
        preferredWorkloadId: "interactive-chat",
        winner: preset(reliabilityState, "reliability-winner", {
          slots: reliabilityState.slots.map((slot) =>
            slot.slotId === "sink"
              ? { ...slot, moduleId: "delivery-gate" }
              : slot,
          ),
        }),
        other: preset(reliabilityState, "reliability-other"),
      },
      {
        state,
        strategy: "resource-use",
        preferredWorkloadId: "interactive-chat",
        winner: preset(state, "economy-winner", {
          slots: state.slots.map((slot) =>
            slot.slotId === "sink"
              ? { ...slot, moduleId: "fast-export" }
              : slot,
          ),
        }),
        other: preset(state, "economy-other"),
      },
    ];
    for (const testCase of cases) {
      let routed = armedWithPresets(
        testCase.state,
        [testCase.other, testCase.winner],
        testCase.strategy,
      );
      routed = applyCommand(routed, {
        type: "SET_AUTO_JOBS",
        enabled: true,
        minMarginPercent: 0,
        reserveCash: 1,
        preferredWorkloadId: testCase.preferredWorkloadId,
      });
      const preview = autoRoutingPreview(routed);
      expect(preview.action, testCase.strategy).toBe("switch");
      expect(
        preview.candidates.filter((candidate) => candidate.eligible),
      ).toHaveLength(2);
      expect(preview.selected?.presetId).toBe(testCase.winner.id);
    }
  });

  it("switches to the ranked workload and accepts that exact workload", () => {
    const state = readyState(177_031);
    const winner = preset(state, "batch-winner", {
      workloadId: "batch-classification",
      computeAllocation: 80,
    });
    const other = preset(state, "batch-other", {
      workloadId: "batch-classification",
      computeAllocation: 100,
    });
    let routed = armedWithPresets(state, [other, winner], "profit-per-hour");
    routed = applyCommand(routed, {
      type: "SET_AUTO_JOBS",
      enabled: true,
      minMarginPercent: 0,
      reserveCash: 1,
      preferredWorkloadId: "batch-classification",
    });
    const switched = tick(routed, 0.5);
    expect(switched.autoRouting?.activePresetId).toBe(winner.id);
    let settled = switched;
    for (let index = 0; index < 4; index += 1) settled = tick(settled, 0.5);
    const accepted = tick(settled, 0.5);
    expect(accepted.jobs.activeTask?.source).toBe("auto");
    expect(accepted.jobs.activeTask?.workloadId).toBe("batch-classification");
  });

  it("keeps an unsaved incumbent when it already serves the preferred workload", () => {
    const state = readyState(177_041);
    const lowerPreset = preset(state, "lower", {
      workloadId: "interactive-chat",
      computeAllocation: 60,
    });
    let routed = armedWithPresets(state, [lowerPreset], "profit-per-hour");
    routed = applyCommand(routed, {
      type: "SET_AUTO_JOBS",
      enabled: true,
      minMarginPercent: 0,
      reserveCash: 1,
      preferredWorkloadId: "interactive-chat",
    });
    const preview = autoRoutingPreview(routed);
    expect(preview.action).toBe("stay");
    expect(preview.reason).toMatch(/leads the profit-per-hour ranking/i);
    expect(preview.currentPresetId).toBeNull();
    expect(preview.selected?.presetId).toBe("__current__");
    const stayed = tick(routed, 0.5);
    expect(stayed.autoRouting?.switches).toBe(0);
    expect(stayed.autoRouting?.activePresetId).toBeNull();
    expect(stayed.jobs.activeTask?.workloadId).toBe("interactive-chat");
  });

  it("charges one switch, holds processing through setup, then lets Auto Jobs accept", () => {
    const state = readyState();
    const unsafe = sealSimulationState({
      ...state,
      slots: state.slots.map((slot) =>
        slot.slotId === "runtime" ? { ...slot, moduleId: null } : slot,
      ),
    });
    const safePreset = preset(state, "safe-route", {
      workloadId: "batch-classification",
    });
    const routed = armedWithPresets(unsafe, [safePreset]);
    const before = routed.resources.money;
    const switched = tick(routed, 0.5);
    expect(switched.autoRouting?.activePresetId).toBe("safe-route");
    expect(switched.autoRouting?.switches).toBe(1);
    expect(switched.autoRouting?.switchingCostsPaid).toBe(
      AUTO_ROUTING_SWITCH_COST,
    );
    expect(switched.autoJobs?.switchingCostsPaid).toBe(
      AUTO_ROUTING_SWITCH_COST,
    );
    expect(switched.autoJobs?.netChange).toBe(-AUTO_ROUTING_SWITCH_COST);
    expect(switched.resources.money).toBe(before - AUTO_ROUTING_SWITCH_COST);
    expect(switched.jobs.activeTask).toBeNull();
    expect(switched.autoRouting?.setupRemainingSeconds).toBe(
      AUTO_ROUTING_SETUP_DELAY_SECONDS,
    );
    expect(
      switched.ledger.some(
        (event) =>
          event.routingPresetId === "safe-route" &&
          event.routingSwitchCost === AUTO_ROUTING_SWITCH_COST,
      ),
    ).toBe(true);

    let afterSetup = switched;
    for (let index = 0; index < 4; index += 1)
      afterSetup = tick(afterSetup, 0.5);
    expect(afterSetup.autoRouting?.setupRemainingSeconds).toBe(0);
    expect(afterSetup.autoJobs?.accepted).toBe(0);
    const accepted = tick(afterSetup, 0.5);
    expect(accepted.autoJobs?.accepted).toBe(1);
    expect(accepted.jobs.activeTask?.source).toBe("auto");
    expect(accepted.jobs.activeTask?.workloadId).toBe("batch-classification");
  });

  it("freezes paid setup while paused or disabled and resumes the same setup", () => {
    const state = readyState();
    const unsafe = sealSimulationState({
      ...state,
      slots: state.slots.map((slot) =>
        slot.slotId === "runtime" ? { ...slot, moduleId: null } : slot,
      ),
    });
    const routed = armedWithPresets(unsafe, [preset(state, "paused-route")]);
    let switching = tick(routed, 0.5);
    expect(switching.autoRouting?.setupRemainingSeconds).toBe(2);
    switching = applyCommand(switching, { type: "TOGGLE_PAUSE" });
    const paused = tick(switching, 1);
    expect(paused.autoRouting?.setupRemainingSeconds).toBe(2);
    const disabled = applyCommand(paused, {
      type: "SET_AUTO_ROUTING",
      enabled: false,
      strategy: "profit-per-hour",
      presets: paused.autoRouting?.presets,
    });
    expect(disabled.autoRouting?.setupRemainingSeconds).toBe(2);
    const enabled = applyCommand(disabled, {
      type: "SET_AUTO_ROUTING",
      enabled: true,
      strategy: "profit-per-hour",
      presets: disabled.autoRouting?.presets,
    });
    expect(enabled.autoRouting?.setupRemainingSeconds).toBe(2);
    const resumed = applyCommand(enabled, { type: "TOGGLE_PAUSE" });
    expect(tick(resumed, 0.5).autoRouting?.setupRemainingSeconds).toBe(1.5);
  });

  it("keeps both disable command shapes safe and preserves manual priority", () => {
    const state = readyState(177_052);
    const unsafe = sealSimulationState({
      ...state,
      slots: state.slots.map((slot) =>
        slot.slotId === "runtime" ? { ...slot, moduleId: null } : slot,
      ),
    });
    const route = preset(state, "command-shape-route");
    const switching = tick(armedWithPresets(unsafe, [route]), 0.5);
    expect(switching.autoRouting?.setupRemainingSeconds).toBe(
      AUTO_ROUTING_SETUP_DELAY_SECONDS,
    );

    const directDisable = applyCommand(switching, {
      type: "SET_AUTO_ROUTING",
      enabled: false,
      strategy: "profit-per-hour",
    });
    expect(directDisable.autoRouting?.activePresetId).toBe(route.id);
    expect(directDisable.autoRouting?.setupRemainingSeconds).toBe(
      AUTO_ROUTING_SETUP_DELAY_SECONDS,
    );
    expect(directDisable.autoRouting?.switchingCostsPaid).toBe(
      AUTO_ROUTING_SWITCH_COST,
    );

    const held = tick(directDisable, 0.5);
    expect(held.autoRouting?.setupRemainingSeconds).toBe(
      AUTO_ROUTING_SETUP_DELAY_SECONDS,
    );
    expect(held.autoJobs?.accepted).toBe(0);
    expect(held.jobs.activeTask).toBeNull();

    const manual = tick(
      applyCommand(directDisable, { type: "QUEUE_JOBS", count: 1 }),
      0.5,
    );
    expect(manual.jobs.activeTask?.source).toBe("manual");
    expect(manual.autoRouting?.setupRemainingSeconds).toBe(
      AUTO_ROUTING_SETUP_DELAY_SECONDS,
    );
    expect(manual.autoJobs?.accepted).toBe(0);

    const restored = restoreSimulationState(directDisable, directDisable.seed);
    expect(restored.autoRouting?.enabled).toBe(false);
    expect(restored.autoRouting?.activePresetId).toBe(route.id);
    expect(restored.autoRouting?.setupRemainingSeconds).toBe(
      AUTO_ROUTING_SETUP_DELAY_SECONDS,
    );

    const reEnabled = applyCommand(directDisable, {
      type: "SET_AUTO_ROUTING",
      enabled: true,
      strategy: "profit-per-hour",
      presets: directDisable.autoRouting?.presets,
    });
    expect(reEnabled.autoRouting?.setupRemainingSeconds).toBe(
      AUTO_ROUTING_SETUP_DELAY_SECONDS,
    );
    expect(reEnabled.autoRouting?.switches).toBe(
      switching.autoRouting?.switches,
    );
    expect(reEnabled.autoRouting?.switchingCostsPaid).toBe(
      switching.autoRouting?.switchingCostsPaid,
    );

    const deleted = applyCommand(directDisable, {
      type: "SET_AUTO_ROUTING",
      enabled: false,
      strategy: "profit-per-hour",
      presets: [],
    });
    expect(deleted.autoRouting?.activePresetId).toBeNull();
    expect(deleted.autoRouting?.setupRemainingSeconds).toBe(0);
    expect(deleted.autoRouting?.switchingCostsPaid).toBe(
      switching.autoRouting?.switchingCostsPaid,
    );
    const afterDeletion = tick(deleted, 0.5);
    expect(afterDeletion.autoRouting?.activePresetId).toBeNull();
    expect(afterDeletion.autoRouting?.switches).toBe(
      switching.autoRouting?.switches,
    );
    expect(afterDeletion.autoRouting?.switchingCostsPaid).toBe(
      switching.autoRouting?.switchingCostsPaid,
    );
  });

  it("keeps active and waiting manual work moving across setup toggle states", () => {
    const modes = [
      { routingEnabled: true, autoJobsEnabled: true },
      { routingEnabled: true, autoJobsEnabled: false },
      { routingEnabled: false, autoJobsEnabled: true },
      { routingEnabled: false, autoJobsEnabled: false },
    ] as const;

    for (const [index, mode] of modes.entries()) {
      const state = readyState(177_060 + index);
      const unsafe = sealSimulationState({
        ...state,
        slots: state.slots.map((slot) =>
          slot.slotId === "runtime" ? { ...slot, moduleId: null } : slot,
        ),
      });
      const route = preset(state, `priority-route-${index}`);
      let switching = tick(armedWithPresets(unsafe, [route]), 0.5);
      if (!mode.routingEnabled)
        switching = applyCommand(switching, {
          type: "SET_AUTO_ROUTING",
          enabled: false,
          strategy: "profit-per-hour",
          presets: switching.autoRouting?.presets,
        });
      if (!mode.autoJobsEnabled)
        switching = applyCommand(switching, {
          type: "SET_AUTO_JOBS",
          enabled: false,
          minMarginPercent: 0,
          reserveCash: 1,
        });

      const paid = switching.autoRouting?.switchingCostsPaid;
      const queued = applyCommand(switching, {
        type: "QUEUE_JOBS",
        count: 2,
      });
      const active = tick(queued, 0.5);
      expect(active.jobs.activeTask?.source, JSON.stringify(mode)).toBe(
        "manual",
      );
      expect(active.jobs.waitingTasks, JSON.stringify(mode)).toHaveLength(1);
      const progressBeforePause = active.jobs.activeTask?.progress ?? 0;
      expect(progressBeforePause, JSON.stringify(mode)).toBeGreaterThan(0);
      expect(active.autoJobs?.accepted, JSON.stringify(mode)).toBe(0);
      expect(active.autoRouting?.setupRemainingSeconds).toBe(
        AUTO_ROUTING_SETUP_DELAY_SECONDS,
      );
      expect(active.autoRouting?.switchingCostsPaid).toBe(paid);

      const paused = tick(applyCommand(active, { type: "TOGGLE_PAUSE" }), 0.5);
      expect(paused.jobs.activeTask?.progress).toBe(progressBeforePause);
      expect(paused.jobs.waitingTasks).toHaveLength(1);
      expect(paused.autoRouting?.setupRemainingSeconds).toBe(
        AUTO_ROUTING_SETUP_DELAY_SECONDS,
      );
      expect(paused.autoRouting?.switchingCostsPaid).toBe(paid);

      const restored = restoreSimulationState(
        sealSimulationState(paused),
        paused.seed,
      );
      expect(restored.jobs.activeTask?.source).toBe("manual");
      expect(restored.jobs.waitingTasks).toHaveLength(1);
      expect(restored.autoRouting?.setupRemainingSeconds).toBe(
        AUTO_ROUTING_SETUP_DELAY_SECONDS,
      );
      expect(restored.autoRouting?.switchingCostsPaid).toBe(paid);

      const resumed = tick(
        applyCommand(restored, { type: "TOGGLE_PAUSE" }),
        0.5,
      );
      expect(resumed.jobs.activeTask?.source).toBe("manual");
      expect(resumed.jobs.waitingTasks).toHaveLength(1);
      expect(resumed.jobs.activeTask?.progress ?? 0).toBeGreaterThan(
        progressBeforePause,
      );
      expect(resumed.autoRouting?.setupRemainingSeconds).toBe(
        AUTO_ROUTING_SETUP_DELAY_SECONDS,
      );
      expect(resumed.autoRouting?.switchingCostsPaid).toBe(paid);
    }
  });

  it("does not route through manual priority and does not repeat a paid switch", () => {
    const state = readyState();
    const presets = [
      preset(state, "route-a", {
        computeAllocation: 100,
        workloadId: "batch-classification",
      }),
    ];
    let routed = armedWithPresets(state, presets);
    routed = applyCommand(routed, {
      type: "SET_AUTO_JOBS",
      enabled: true,
      minMarginPercent: 0,
      reserveCash: 1,
      preferredWorkloadId: "batch-classification",
    });
    routed = applyCommand(routed, { type: "QUEUE_JOBS", count: 1 });
    const waiting = tick(routed, 0.5);
    expect(waiting.autoRouting?.switches).toBe(0);
    expect(autoRoutingPreview(waiting).reason).toMatch(
      /Manual task has priority/i,
    );

    const noManual = sealSimulationState({
      ...waiting,
      jobs: {
        ...waiting.jobs,
        activeTask: null,
        waitingTasks: [],
        queued: 0,
        processingCarry: 0,
      },
    });
    const switched = tick(noManual, 0.5);
    const repeated = tick(switched, 0.5);
    expect(switched.autoRouting?.switches).toBe(1);
    expect(repeated.autoRouting?.switches).toBe(1);
    expect(repeated.autoRouting?.switchingCostsPaid).toBe(
      AUTO_ROUTING_SWITCH_COST,
    );
  });

  it("does not fall through to an unrelated contract when every approved route is blocked", () => {
    const state = readyState();
    const unsafe = sealSimulationState({
      ...state,
      slots: state.slots.map((slot) =>
        slot.slotId === "runtime" ? { ...slot, moduleId: null } : slot,
      ),
    });
    const route = preset(unsafe, "unsafe-route");
    const routed = armedWithPresets(unsafe, [route]);
    const next = tick(routed, 0.5);
    expect(next.autoJobs?.accepted).toBe(0);
    expect(next.jobs.activeTask).toBeNull();
    expect(next.autoRouting?.lastDecision).toBe("blocked");
  });

  it("fails closed for stale, duplicate, or unowned presets across restore", () => {
    const state = readyState();
    const stale = preset(state, "stale", {
      hardwareId: "workstation-gpu",
    });
    const sealed = sealSimulationState({
      ...state,
      autoRouting: {
        ...createInitialAutoRoutingState(),
        enabled: true,
        presets: [stale, stale],
      },
    });
    const restored = restoreSimulationState(sealed, state.seed);
    expect(restored.autoRouting?.enabled).toBe(false);
    expect(restored.autoRouting?.presets).toHaveLength(0);
    expect(restored.resources.money).toBe(state.resources.money);

    const forgedActive = sealSimulationState({
      ...state,
      autoRouting: {
        ...createInitialAutoRoutingState(),
        presets: [preset(state, "valid")],
        activePresetId: "missing",
      },
    });
    const forgedRestore = restoreSimulationState(forgedActive, state.seed);
    expect(forgedRestore.autoRouting?.activePresetId).toBeNull();
    expect(forgedRestore.autoRouting?.presets).toHaveLength(0);
  });

  it("preserves the run and paid accounting across stale routing variants", () => {
    const variants: readonly {
      label: string;
      mutate: (
        state: SimulationState,
        route: AutoRoutingPreset,
      ) => SimulationState;
    }[] = [
      {
        label: "stale active id",
        mutate: (state) => ({
          ...state,
          autoRouting: {
            ...state.autoRouting!,
            activePresetId: "deleted-route",
          },
        }),
      },
      {
        label: "deleted preset",
        mutate: (state) => ({
          ...state,
          autoRouting: {
            ...state.autoRouting!,
            presets: [],
            activePresetId: null,
          },
        }),
      },
      {
        label: "malformed strategy",
        mutate: (state) => ({
          ...state,
          autoRouting: {
            ...state.autoRouting!,
            strategy: "forged-strategy" as AutoRoutingStrategy,
          },
        }),
      },
      {
        label: "malformed preset collection",
        mutate: (state) => ({
          ...state,
          autoRouting: {
            ...state.autoRouting!,
            presets: null as never,
          },
        }),
      },
      {
        label: "forged route totals",
        mutate: (state) => ({
          ...state,
          autoRouting: {
            ...state.autoRouting!,
            switches: 99,
            switchingCostsPaid: 99 * AUTO_ROUTING_SWITCH_COST,
          },
        }),
      },
      {
        label: "missing routing rail",
        mutate: (state) => ({ ...state, autoRouting: undefined }),
      },
    ];

    for (const [index, variant] of variants.entries()) {
      const { state, route } = paidRoutingState(180_010 + index);
      const withManual = tick(
        applyCommand(state, { type: "QUEUE_JOBS", count: 2 }),
        0.5,
      );
      const signed = sealSimulationState(variant.mutate(withManual, route));
      expect(hasValidSaveRecordIntegrity(signed), variant.label).toBe(true);
      const restored = restoreSimulationState(signed, signed.seed);

      expect(restored.resources.money, variant.label).toBe(
        withManual.resources.money,
      );
      expect(restored.jobs.completed, variant.label).toBe(
        withManual.jobs.completed,
      );
      expect(restored.jobs.activeTask, variant.label).toEqual(
        withManual.jobs.activeTask,
      );
      expect(restored.jobs.waitingTasks, variant.label).toEqual(
        withManual.jobs.waitingTasks,
      );
      expect(restored.autoRouting?.enabled, variant.label).toBe(false);
      expect(restored.autoRouting?.presets, variant.label).toHaveLength(0);
      expect(restored.autoRouting?.activePresetId, variant.label).toBeNull();
      expect(restored.autoRouting?.setupRemainingSeconds, variant.label).toBe(
        0,
      );
      expect(restored.autoRouting?.switches, variant.label).toBe(1);
      expect(restored.autoRouting?.switchingCostsPaid, variant.label).toBe(
        AUTO_ROUTING_SWITCH_COST,
      );
      expect(restored.autoJobs?.switchingCostsPaid, variant.label).toBe(
        AUTO_ROUTING_SWITCH_COST,
      );
      expect(restored.autoJobs?.netChange, variant.label).toBe(-0.25);

      const idempotent = restoreSimulationState(
        sealSimulationState(restored),
        restored.seed,
      );
      expect(idempotent).toEqual(restored);

      const reapproved = applyCommand(restored, {
        type: "SET_AUTO_ROUTING",
        enabled: true,
        strategy: "profit-per-hour",
        presets: [route],
      });
      const afterReapproval = tick(reapproved, 0.5);
      expect(afterReapproval.autoRouting?.switches, variant.label).toBe(1);
      expect(
        afterReapproval.autoRouting?.switchingCostsPaid,
        variant.label,
      ).toBe(AUTO_ROUTING_SWITCH_COST);
      expect(afterReapproval.resources.money, variant.label).toBe(
        restored.resources.money,
      );
    }
  });

  it("keeps the legacy D-106 enabled policy while routing is missing", () => {
    const { state } = paidRoutingState(180_020);
    const legacyPolicy = {
      ...state.autoJobs!,
      enabled: true,
      unlocked: true,
    } as Record<string, unknown>;
    delete legacyPolicy.manualCompleted;
    delete legacyPolicy.unlockEarnedAtManualCompleted;
    const legacy = sealSimulationState({
      ...state,
      resources: { ...state.resources, reputation: 0 },
      autoJobs: legacyPolicy,
      autoRouting: undefined,
    } as unknown as SimulationState);

    const restored = restoreSimulationState(legacy, legacy.seed);
    expect(restored.resources.money).toBe(state.resources.money);
    expect(restored.autoJobs).toMatchObject({
      enabled: true,
      unlocked: true,
      manualCompleted: 3,
      unlockEarnedAtManualCompleted: 3,
      switchingCostsPaid: AUTO_ROUTING_SWITCH_COST,
      netChange: -0.25,
    });
    expect(restored.autoRouting).toMatchObject({
      enabled: false,
      activePresetId: null,
      setupRemainingSeconds: 0,
      switches: 1,
      switchingCostsPaid: AUTO_ROUTING_SWITCH_COST,
    });
  });

  it("preserves a valid automatic task when stale routing is disabled", () => {
    const { state } = paidRoutingState(180_025);
    let afterSetup = state;
    for (let index = 0; index < 4; index += 1)
      afterSetup = tick(afterSetup, 0.5);
    const active = tick(afterSetup, 0.5);
    expect(active.jobs.activeTask?.source).toBe("auto");
    const progress = active.jobs.activeTask?.progress ?? 0;
    const stale = sealSimulationState({
      ...active,
      autoRouting: {
        ...active.autoRouting!,
        activePresetId: "removed-after-accept",
      },
    });

    const restored = restoreSimulationState(stale, stale.seed);
    expect(restored.jobs.activeTask?.source).toBe("auto");
    expect(restored.jobs.activeTask?.progress).toBe(progress);
    expect(restored.autoRouting?.enabled).toBe(false);
    expect(restored.autoRouting?.switches).toBe(1);
    expect(restored.autoRouting?.switchingCostsPaid).toBe(
      AUTO_ROUTING_SWITCH_COST,
    );
    const progressed = tick(restored, 0.5);
    expect(progressed.jobs.activeTask?.progress ?? 0).toBeGreaterThan(progress);
    expect(progressed.autoRouting?.switchingCostsPaid).toBe(
      AUTO_ROUTING_SWITCH_COST,
    );
  });

  it("does not trust a forged switching total or charge after recovery", () => {
    const { state } = paidRoutingState(180_030);
    const forged = sealSimulationState({
      ...state,
      autoJobs: {
        ...state.autoJobs!,
        switchingCostsPaid: 0.1,
        netChange: -0.1,
      },
      autoRouting: {
        ...state.autoRouting!,
        activePresetId: "missing-route",
        switches: 99,
        switchingCostsPaid: 99 * AUTO_ROUTING_SWITCH_COST,
      },
    });
    const restored = restoreSimulationState(forged, state.seed);

    expect(restored.resources.money).toBe(state.resources.money);
    expect(restored.jobs.completed).toBe(state.jobs.completed);
    expect(restored.autoJobs).toMatchObject({
      enabled: false,
      unlocked: false,
      switchingCostsPaid: 0,
      netChange: 0,
    });
    expect(restored.autoRouting).toMatchObject({
      enabled: false,
      switches: 0,
      switchingCostsPaid: 0,
      setupRemainingSeconds: 0,
      activePresetId: null,
    });
    const next = tick(restored, 0.5);
    expect(next.resources.money).toBe(restored.resources.money);
    expect(next.autoRouting?.switchingCostsPaid).toBe(0);
  });

  it("drops only uncorroborated automatic work while retaining manual queue state", () => {
    const { state } = paidRoutingState(180_040);
    let afterSetup = state;
    for (let index = 0; index < 4; index += 1)
      afterSetup = tick(afterSetup, 0.5);
    const active = tick(afterSetup, 0.5);
    expect(active.jobs.activeTask?.source).toBe("auto");
    const withManualWaiting = applyCommand(active, {
      type: "QUEUE_JOBS",
      count: 2,
    });
    const variants: readonly {
      label: string;
      mutate: (value: SimulationState) => SimulationState;
    }[] = [
      {
        label: "invalid switching accounting",
        mutate: (value) => ({
          ...value,
          autoJobs: {
            ...value.autoJobs!,
            switchingCostsPaid: 0.1,
            netChange: Number(
              (
                value.autoJobs!.grossEarned -
                value.autoJobs!.operatingCostsPaid -
                0.1
              ).toFixed(3),
            ),
          },
          autoRouting: {
            ...value.autoRouting!,
            activePresetId: "removed-after-accounting-tamper",
          },
        }),
      },
      {
        label: "uncorroborated acceptance stats",
        mutate: (value) => ({
          ...value,
          autoJobs: { ...value.autoJobs!, accepted: 0 },
        }),
      },
      {
        label: "absent jobs rail",
        mutate: (value) => ({ ...value, autoJobs: undefined }),
      },
    ];

    for (const variant of variants) {
      const signed = sealSimulationState(variant.mutate(withManualWaiting));
      expect(hasValidSaveRecordIntegrity(signed), variant.label).toBe(true);
      const restored = restoreSimulationState(signed, signed.seed);

      expect(restored.resources.money, variant.label).toBe(
        withManualWaiting.resources.money,
      );
      expect(restored.jobs.completed, variant.label).toBe(
        withManualWaiting.jobs.completed,
      );
      expect(restored.ledger, variant.label).toEqual(withManualWaiting.ledger);
      expect(restored.jobs.activeTask, variant.label).toBeNull();
      expect(restored.jobs.waitingTasks, variant.label).toHaveLength(2);
      expect(
        restored.jobs.waitingTasks.every((task) => task.source !== "auto"),
        variant.label,
      ).toBe(true);
      expect(restored.jobs.queued, variant.label).toBe(2);
      expect(restored.autoJobs?.enabled, variant.label).toBe(false);
      expect(restored.autoRouting?.enabled, variant.label).toBe(false);

      const resumed = tick(restored, 0.5);
      expect(resumed.jobs.activeTask?.source, variant.label).toBe("manual");
      expect(resumed.resources.money, variant.label).toBe(
        restored.resources.money,
      );
      const idempotent = restoreSimulationState(
        sealSimulationState(restored),
        restored.seed,
      );
      expect(idempotent, variant.label).toEqual(restored);
    }
  });

  it("keeps a manual active task when an automatic waiting task loses provenance", () => {
    const { state } = paidRoutingState(180_041);
    let afterSetup = state;
    for (let index = 0; index < 4; index += 1)
      afterSetup = tick(afterSetup, 0.5);
    const activeAuto = tick(afterSetup, 0.5);
    const manual = applyCommand(activeAuto, {
      type: "QUEUE_JOBS",
      count: 1,
    }).jobs.waitingTasks[0];
    const automatic = activeAuto.jobs.activeTask;
    expect(manual?.source).not.toBe("auto");
    expect(automatic?.source).toBe("auto");
    const mixed = sealSimulationState({
      ...activeAuto,
      jobs: {
        ...activeAuto.jobs,
        activeTask: manual ?? null,
        waitingTasks: [{ ...automatic!, progress: 0 }],
        queued: 2,
        processingCarry: manual?.progress ?? 0,
      },
      autoJobs: { ...activeAuto.autoJobs!, accepted: 0 },
    });

    const restored = restoreSimulationState(mixed, mixed.seed);
    expect(restored.jobs.activeTask?.source).toBe("manual");
    expect(restored.jobs.waitingTasks).toHaveLength(0);
    expect(restored.jobs.queued).toBe(1);
    expect(restored.resources.money).toBe(activeAuto.resources.money);
    expect(restored.ledger).toEqual(activeAuto.ledger);
    expect(tick(restored, 0.5).jobs.activeTask?.source).toBe("manual");
  });

  it("clears the active route when a player manually changes the rig", () => {
    const state = readyState();
    const route = preset(state, "manual-boundary");
    const routed = armedWithPresets(state, [route]);
    const selected = sealSimulationState({
      ...routed,
      autoRouting: { ...routed.autoRouting!, activePresetId: route.id },
    });
    const manual = applyCommand(selected, {
      type: "SET_COMPUTE_ALLOCATION",
      percent: 90,
    });
    expect(manual.autoRouting?.activePresetId).toBeNull();
    expect(manual.autoRouting?.switches).toBe(0);
  });
});
