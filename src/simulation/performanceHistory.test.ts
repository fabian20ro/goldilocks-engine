import { describe, expect, it } from "vitest";
import {
  currentPerformanceWindow,
  createInitialPerformanceHistory,
  buildSnapshotFromState,
  isPerformanceHistoryValid,
  recordSettlementPerformance,
  resetPerformanceHistoryForRun,
} from "./performanceHistory";
import {
  applyCommand,
  createInitialState,
  restoreSimulationState,
  sealSaveRecord,
  tick,
} from "./engine";
import type { BuildSnapshot, LedgerEvent } from "./types";

function settlement(
  id: string,
  tick: number,
  success = true,
  net = 1,
  workloadId = "interactive-chat",
): LedgerEvent {
  return {
    id,
    tick,
    kind: success ? "success" : "failure",
    message: id,
    settlementTaskId: `task-${id}`,
    settlementWorkloadId: workloadId,
    settlementGrossPayout: success ? net + 0.25 : 0,
    settlementOperatingCost: success ? 0.25 : 1,
    settlementOperatingCostPaid: success ? 0.25 : 1,
    settlementNetChange: success ? net : -1,
  };
}

describe("performance history", () => {
  function build(
    state: ReturnType<typeof createInitialState>,
    computeAllocation = state.computeAllocation,
    workloadId = state.workloadId,
  ): BuildSnapshot {
    return buildSnapshotFromState({ ...state, computeAllocation, workloadId });
  }

  it("records real settlements, rates, recent outcomes, and a new record", () => {
    let history = createInitialPerformanceHistory();
    history = recordSettlementPerformance(history, settlement("evt-1", 1_000));
    expect(history.best.net?.value).toBe(1);
    expect(history.best.netPerHour).toBeNull();
    expect(history.recent).toHaveLength(1);
    expect(history.lastRecord?.metric).toBe("net");

    history = recordSettlementPerformance(
      history,
      settlement("evt-2", 3_601_000, true, 2),
    );
    expect(history.best.net?.value).toBe(2);
    expect(history.best.netPerHour).toBeNull();
    expect(history.best.deliveriesPerMinute).toBeNull();

    history = recordSettlementPerformance(
      history,
      settlement("evt-3", 7_201_000, false, 0),
    );
    expect(history.runSettlements).toBe(3);
    expect(history.runSuccesses).toBe(2);
    expect(history.best.netPerHour?.value).toBe(1);
    expect(history.best.deliveriesPerMinute?.value).toBeCloseTo(0.017, 3);
    expect(history.best.successRate?.value).toBeCloseTo(66.667, 3);
    expect(currentPerformanceWindow(history)).toMatchObject({
      net: -1,
      netPerHour: 1,
      deliveriesPerMinute: expect.closeTo(0.017, 3),
      successRate: expect.closeTo(66.667, 3),
      sampleSize: 3,
    });
    expect(history.recent.map((entry) => entry.success)).toEqual([
      true,
      true,
      false,
    ]);
    expect(isPerformanceHistoryValid(history)).toBe(true);
  });

  it("is idempotent by settlement event and bounds history", () => {
    let history = createInitialPerformanceHistory();
    for (let index = 0; index < 20; index += 1)
      history = recordSettlementPerformance(
        history,
        settlement(`evt-${index}`, (index + 1) * 1_000, true, index + 1),
      );
    const duplicate = recordSettlementPerformance(
      history,
      settlement("evt-19", 20_000, true, 20),
    );
    expect(duplicate).toEqual(history);
    expect(history.recent).toHaveLength(12);
    expect(history.totalSettlements).toBe(20);
  });

  it("attributes rolling records only to uniform current builds and workloads", () => {
    const state = createInitialState(241_204);
    const firstBuild = build(state);
    const changedBuild = build(state, 55);

    let mixed = createInitialPerformanceHistory();
    mixed = recordSettlementPerformance(
      mixed,
      settlement("mixed-1", 1_000, true, 1),
      firstBuild,
    );
    mixed = recordSettlementPerformance(
      mixed,
      settlement("mixed-2", 3_601_000, true, 1),
      firstBuild,
    );
    mixed = recordSettlementPerformance(
      mixed,
      settlement("mixed-3", 7_201_000, true, 1),
      changedBuild,
    );
    expect(mixed.best.netPerHour?.build).toBeUndefined();
    expect(mixed.best.deliveriesPerMinute?.build).toBeUndefined();
    expect(mixed.best.successRate?.build).toBeUndefined();

    let uniform = createInitialPerformanceHistory();
    for (const [id, tick] of [
      ["uniform-1", 1_000],
      ["uniform-2", 3_601_000],
      ["uniform-3", 7_201_000],
    ] as const)
      uniform = recordSettlementPerformance(
        uniform,
        settlement(id, tick, true, 1),
        firstBuild,
      );
    expect(uniform.best.netPerHour?.build).toMatchObject(firstBuild);
    expect(uniform.best.successRate?.build).toMatchObject(firstBuild);

    let legacy = createInitialPerformanceHistory();
    legacy = recordSettlementPerformance(legacy, settlement("legacy-1", 1_000));
    legacy = recordSettlementPerformance(
      legacy,
      settlement("legacy-2", 3_601_000),
    );
    legacy = recordSettlementPerformance(
      legacy,
      settlement("legacy-3", 7_201_000),
      firstBuild,
    );
    expect(legacy.best.netPerHour?.build).toBeUndefined();

    const wrongWorkload = recordSettlementPerformance(
      createInitialPerformanceHistory(),
      settlement("wrong-workload", 1_000, true, 1, "batch-classification"),
      firstBuild,
    );
    expect(wrongWorkload.best.net?.build).toBeUndefined();
    expect(wrongWorkload.recent[0]?.build).toBeUndefined();
    expect(
      isPerformanceHistoryValid({
        ...uniform,
        recent: [
          {
            ...uniform.recent[0]!,
            build: { ...firstBuild, workloadId: "batch-classification" },
          },
        ],
      }),
    ).toBe(false);
  });

  it("clears only run-local anchors while carrying records across a new run", () => {
    const history = recordSettlementPerformance(
      createInitialPerformanceHistory(),
      settlement("evt-1", 1_000, true, 4),
    );
    const next = resetPerformanceHistoryForRun(history, 1);
    expect(next.runId).toBe(1);
    expect(next.runSettlements).toBe(0);
    expect(next.lastSettlementEventId).toBeNull();
    expect(next.best.net?.value).toBe(4);
    expect(next.recent).toHaveLength(1);

    let currentRun = next;
    currentRun = recordSettlementPerformance(
      currentRun,
      settlement("evt-2", 2_000, false, 0),
    );
    currentRun = recordSettlementPerformance(
      currentRun,
      settlement("evt-3", 3_601_000, true, 1),
    );
    currentRun = recordSettlementPerformance(
      currentRun,
      settlement("evt-4", 7_201_000, true, 1),
    );
    expect(currentPerformanceWindow(currentRun)).toMatchObject({
      net: 1,
      sampleSize: 3,
      successRate: expect.closeTo(66.667, 3),
    });
    expect(currentRun.recent.map((entry) => entry.runId)).toEqual([0, 1, 1, 1]);
    expect(next.totalSettlements).toBe(1);
  });

  it("ignores malformed settlement records without mutating history", () => {
    const history = createInitialPerformanceHistory();
    const malformed = {
      ...settlement("evt-bad", 1_000),
      settlementWorkloadId: undefined,
    };
    expect(recordSettlementPerformance(history, malformed)).toBe(history);
  });

  it("is written by the real settlement boundary and survives restore", () => {
    let state = createInitialState(241_201);
    state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
    state = tick(state, 60);
    expect(state.meta.performance?.totalSettlements).toBe(1);
    expect(state.meta.performance?.lastSettlementEventId).toBe(
      state.lastSettlement?.ledgerEventId,
    );
    expect(state.meta.performance?.best.net?.build).toMatchObject({
      hardwareId: state.hardwareId,
      workloadId: state.workloadId,
      modelTierId: state.career.activeModelTierId,
      quantization: state.career.quantization,
    });

    const restored = restoreSimulationState(
      sealSaveRecord(state as unknown as Record<string, unknown>),
      state.seed,
    );
    expect(restored.meta.performance).toEqual(state.meta.performance);
    expect(restored.resources.money).toBe(state.resources.money);
  });

  it("drops malformed optional history without dropping the valid saved run", () => {
    const state = createInitialState(241_202);
    const malformedSave = sealSaveRecord({
      ...state,
      resources: { ...state.resources, money: 42 },
      meta: {
        ...state.meta,
        performance: {
          ...state.meta.performance!,
          recent: [{ settlementEventId: "not-a-valid-entry" }],
        },
      },
    } as unknown as Record<string, unknown>);

    const restored = restoreSimulationState(malformedSave, state.seed);

    expect(restored.resources.money).toBe(42);
    expect(restored.meta.performance).toMatchObject({
      totalSettlements: 0,
      runSettlements: 0,
      recent: [],
    });
    expect(isPerformanceHistoryValid(restored.meta.performance)).toBe(true);
  });

  it("preserves records but starts a clean local sample after reset", () => {
    let state = createInitialState(241_203);
    state = {
      ...state,
      meta: {
        ...state.meta,
        performance: recordSettlementPerformance(
          state.meta.performance!,
          settlement("evt-reset", 1_000, true, 3),
        ),
      },
    };

    const fresh = applyCommand(state, { type: "RESET", seed: 241_204 });

    expect(fresh.resources.money).toBe(
      createInitialState(241_204).resources.money,
    );
    expect(fresh.meta.performance?.runSettlements).toBe(0);
    expect(fresh.meta.performance?.recent).toHaveLength(1);
    expect(fresh.meta.performance?.best.net?.value).toBe(3);
    expect(fresh.meta.performance?.runId).toBe(1);
  });
});
