import { describe, expect, it } from "vitest";

import {
  applyCommand,
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  createInitialAutoRoutingState,
  hasValidSaveRecordIntegrity,
  isStateValid,
  restoreSimulationState,
  sealSimulationState,
  tick,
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
  id = "round-181-route",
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

function automaticTaskState(seed: number): SimulationState {
  const base = readyState(seed);
  const unsafe = sealSimulationState({
    ...base,
    slots: base.slots.map((slot) =>
      slot.slotId === "runtime" ? { ...slot, moduleId: null } : slot,
    ),
  });
  const jobs = applyCommand(unsafe, {
    type: "SET_AUTO_JOBS",
    enabled: true,
    minMarginPercent: 0,
    reserveCash: 1,
  });
  const armed = applyCommand(jobs, {
    type: "SET_AUTO_ROUTING",
    enabled: true,
    strategy: "profit-per-hour",
    presets: [routeFor(base)],
  });
  let state = tick(armed, 0.5);
  for (let index = 0; index < 8; index += 1) {
    if (state.jobs.activeTask?.source === "auto") return state;
    state = tick(state, 0.5);
  }
  return state;
}

describe("Round 181 independent Auto Routing recovery", () => {
  it("keeps the sealed run intact across malformed Auto Jobs variants", () => {
    const source = automaticTaskState(181_001);
    expect(source.jobs.activeTask?.source).toBe("auto");
    const withManualWaiting = applyCommand(source, {
      type: "QUEUE_JOBS",
      count: 2,
    });
    const policy = withManualWaiting.autoJobs!;
    const variants: readonly [string, SimulationState][] = [
      [
        "null rail",
        { ...withManualWaiting, autoJobs: null as unknown as never },
      ],
      [
        "invalid counter",
        {
          ...withManualWaiting,
          autoJobs: { ...policy, accepted: -1 },
        },
      ],
      [
        "invalid realized net",
        {
          ...withManualWaiting,
          autoJobs: { ...policy, netChange: policy.netChange + 1 },
        },
      ],
      [
        "invalid paid increment",
        {
          ...withManualWaiting,
          autoJobs: {
            ...policy,
            switchingCostsPaid: 0.1,
            netChange: Number(
              (policy.grossEarned - policy.operatingCostsPaid - 0.1).toFixed(3),
            ),
          },
        },
      ],
    ];

    for (const [label, value] of variants) {
      const signed = sealSimulationState(value);
      expect(hasValidSaveRecordIntegrity(signed), label).toBe(true);
      const restored = restoreSimulationState(signed, signed.seed);

      expect(isStateValid(restored), label).toBe(true);
      expect(restored.resources.money, label).toBe(
        withManualWaiting.resources.money,
      );
      expect(restored.jobs.completed, label).toBe(
        withManualWaiting.jobs.completed,
      );
      expect(restored.ledger, label).toEqual(withManualWaiting.ledger);
      expect(restored.jobs.activeTask, label).toBeNull();
      expect(restored.jobs.waitingTasks, label).toHaveLength(2);
      expect(
        restored.jobs.waitingTasks.every((task) => task.source !== "auto"),
        label,
      ).toBe(true);
      expect(restored.jobs.queued, label).toBe(2);
      expect(restored.autoJobs?.enabled, label).toBe(false);
      expect(restored.autoJobs?.switchingCostsPaid, label).toBe(0);
      expect(restored.autoRouting?.enabled, label).toBe(false);
      expect(restored.autoRouting?.setupRemainingSeconds, label).toBe(0);
    }
  });

  it("drops malformed routing only and preserves corroborated Auto Jobs work", () => {
    const source = automaticTaskState(181_002);
    const route = source.autoRouting!.presets[0]!;
    const variants: readonly [string, SimulationState][] = [
      [
        "duplicate preset IDs",
        {
          ...source,
          autoRouting: {
            ...source.autoRouting!,
            presets: [route, { ...route }],
          },
        },
      ],
      [
        "setup without active preset",
        {
          ...source,
          autoRouting: {
            ...source.autoRouting!,
            activePresetId: null,
            setupRemainingSeconds: 2,
          },
        },
      ],
      [
        "wrong switch accounting",
        {
          ...source,
          autoRouting: {
            ...source.autoRouting!,
            switchingCostsPaid: 0,
          },
        },
      ],
    ];

    for (const [label, value] of variants) {
      const signed = sealSimulationState(value);
      expect(hasValidSaveRecordIntegrity(signed), label).toBe(true);
      const restored = restoreSimulationState(signed, signed.seed);

      expect(isStateValid(restored), label).toBe(true);
      expect(restored.resources.money, label).toBe(source.resources.money);
      expect(restored.jobs.completed, label).toBe(source.jobs.completed);
      expect(restored.jobs.activeTask?.source, label).toBe("auto");
      expect(restored.autoJobs?.accepted, label).toBe(
        source.autoJobs?.accepted,
      );
      expect(restored.autoJobs?.switchingCostsPaid, label).toBe(
        source.autoJobs?.switchingCostsPaid,
      );
      expect(restored.autoRouting, label).toMatchObject({
        enabled: false,
        presets: [],
        activePresetId: null,
        setupRemainingSeconds: 0,
        switchingCostsPaid: source.autoJobs?.switchingCostsPaid,
      });
    }
  });

  it("keeps manual work ahead of an untrusted automatic queue after reload", () => {
    const source = automaticTaskState(181_003);
    const manual = applyCommand(source, {
      type: "QUEUE_JOBS",
      count: 1,
    }).jobs.waitingTasks[0]!;
    const automatic = source.jobs.activeTask!;
    const mixed = sealSimulationState({
      ...source,
      jobs: {
        ...source.jobs,
        activeTask: manual,
        waitingTasks: [{ ...automatic, progress: 0 }],
        queued: 2,
        processingCarry: manual.progress,
      },
      autoJobs: { ...source.autoJobs!, accepted: 0 },
    });
    const restored = restoreSimulationState(mixed, mixed.seed);

    expect(isStateValid(restored)).toBe(true);
    expect(restored.jobs.activeTask?.source).toBe("manual");
    expect(restored.jobs.waitingTasks).toHaveLength(0);
    expect(restored.jobs.queued).toBe(1);
    const progress = restored.jobs.activeTask?.progress ?? 0;
    const resumed = tick(restored, 0.5);
    expect(resumed.jobs.activeTask?.source).toBe("manual");
    expect(resumed.jobs.activeTask?.progress ?? 0).toBeGreaterThan(progress);
    expect(resumed.resources.money).toBe(restored.resources.money);
  });
});
