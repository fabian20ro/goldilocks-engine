import { describe, expect, it } from "vitest";
import {
  applyCommand,
  autoJobsOfferPreview,
  calculateMetrics,
  createInitialState,
  getWorkloadQuote,
  isStateValid,
  restoreSimulationState,
  sealSimulationState,
  tick,
} from "./engine";
import {
  breakthroughProgress,
  createInitialBreakthroughState,
} from "./breakthroughs";
import type { SimulationState } from "./types";

function readyState(): SimulationState {
  let state = createInitialState(189_001);
  state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
  state = tick(state, 60);
  state = applyCommand(
    { ...state, resources: { ...state.resources, money: 4 } },
    { type: "BUY_MODULE", moduleId: "precision-cleaner" },
  );
  state = applyCommand(state, {
    type: "PLACE_MODULE",
    moduleId: "precision-cleaner",
    slotId: "prepare",
  });
  const initial = sealSimulationState({
    ...state,
    jobs: { ...state.jobs, completed: 14 },
    ownedExpansionIds: ["workstation-expansion-i"],
    resources: { ...state.resources, reputation: 0.6, electricityKwh: 0.2 },
    workloadDemand: state.workloadDemand.map((item, index) =>
      index === 0 ? { ...item, successfulCompletions: 3 } : item,
    ),
    autoJobs: {
      ...state.autoJobs!,
      unlocked: true,
      manualCompleted: 11,
      unlockEarnedAtManualCompleted: 3,
      accepted: 3,
      completed: 3,
      lastStopReason: "disabled",
    },
    breakthroughs: createInitialBreakthroughState(),
  });
  return applyCommand(initial, {
    type: "SET_BREAKTHROUGH",
    id: "parallel-processing",
    active: true,
  });
}

describe("Breakthroughs", () => {
  it("reveals discoveries from gameplay conditions and persists the active choice", () => {
    const state = readyState();
    const progress = breakthroughProgress(state);
    expect(progress.filter((item) => item.discovered)).toHaveLength(5);
    expect(state.breakthroughs?.activeIds).toContain("parallel-processing");
    expect(isStateValid(state)).toBe(true);
    expect(restoreSimulationState(JSON.parse(JSON.stringify(state)))).toEqual(
      state,
    );
  });

  it("runs two queued jobs on two lanes when Parallel Processing is active", () => {
    let state = readyState();
    state = applyCommand(state, { type: "QUEUE_JOBS", count: 2 });
    expect(state.jobs.waitingTasks).toHaveLength(2);
    const running = tick(state, 0.5);
    expect(running.jobs.activeTask).not.toBeNull();
    expect(running.jobs.parallelTask).not.toBeNull();
    expect(running.jobs.queued).toBe(2);
    expect(running.jobs.parallelTask?.progress).toBeGreaterThan(0);
  });

  it("keeps the secondary lane durable, gives manual work priority, and settles both jobs", () => {
    const queued = applyCommand(readyState(), { type: "QUEUE_JOBS", count: 2 });
    const running = tick(queued, 0.5);
    const resumed = restoreSimulationState(JSON.parse(JSON.stringify(running)));
    expect(resumed.jobs.parallelTask?.progress).toBe(
      running.jobs.parallelTask?.progress,
    );

    const armed = sealSimulationState({
      ...resumed,
      autoJobs: { ...resumed.autoJobs!, enabled: true },
    });
    expect(autoJobsOfferPreview(armed)).toMatchObject({
      offer: null,
      reason: "Manual task has priority.",
    });

    let settled = resumed;
    for (let index = 0; index < 60 && settled.jobs.queued > 0; index += 1)
      settled = tick(settled, 60);
    expect(settled.jobs.queued).toBe(0);
    expect(settled.jobs.completed + settled.jobs.failed).toBe(
      queued.jobs.completed + queued.jobs.failed + 2,
    );
  });

  it("makes cooling, optimization, forecast, and overclock choices visible in metrics", () => {
    const base = readyState();
    const cooling = applyCommand(base, {
      type: "SET_BREAKTHROUGH",
      id: "adaptive-cooling",
      active: true,
    });
    const overclock = applyCommand(cooling, {
      type: "SET_BREAKTHROUGH",
      id: "experimental-overclocking",
      active: true,
    });
    expect(calculateMetrics(cooling).thermalLoad).toBeLessThan(
      calculateMetrics(base).thermalLoad,
    );
    expect(calculateMetrics(cooling).throughputPerMinute).toBeGreaterThan(
      calculateMetrics(base).throughputPerMinute,
    );
    expect(calculateMetrics(overclock).throughputPerMinute).toBeGreaterThan(
      calculateMetrics(cooling).throughputPerMinute,
    );
    const optimized = applyCommand(overclock, {
      type: "SET_BREAKTHROUGH",
      id: "self-optimization",
      active: true,
    });
    const seededOptimization = {
      ...optimized,
      breakthroughs: {
        ...optimized.breakthroughs!,
        optimizationByWorkload: { [optimized.workloadId]: 5 },
      },
    };
    expect(calculateMetrics(seededOptimization).operatingCost).toBeLessThan(
      calculateMetrics(optimized).operatingCost,
    );
    const forecast = applyCommand(seededOptimization, {
      type: "SET_BREAKTHROUGH",
      id: "predictive-routing",
      active: true,
    });
    expect(forecast.breakthroughs?.activeIds).toContain("predictive-routing");
    expect(
      getWorkloadQuote(forecast, forecast.workloadId).forecastGrossQuote,
    ).toBeDefined();
  });

  it("keeps distinct discovery gates visible until their evidence exists", () => {
    const state = createInitialState(189_002);
    const partial = sealSimulationState({
      ...state,
      jobs: { ...state.jobs, completed: 10 },
      resources: { ...state.resources, electricityKwh: 0.01 },
    });
    const progress = breakthroughProgress(partial);
    expect(
      progress.find((item) => item.id === "adaptive-cooling")?.unlocked,
    ).toBe(false);
    expect(
      progress.find((item) => item.id === "self-optimization")?.unlocked,
    ).toBe(false);
    expect(
      progress.find((item) => item.id === "self-optimization")?.requirement,
    ).toContain("repeat one workload");
  });

  it("fails closed for malformed breakthrough rails without resetting the run", () => {
    const state = readyState();
    const malformed = sealSimulationState({
      ...state,
      breakthroughs: {
        ...state.breakthroughs!,
        activeIds: ["parallel-processing", "parallel-processing"],
      },
    });
    const restored = restoreSimulationState(malformed);
    expect(restored.jobs.completed).toBe(state.jobs.completed);
    expect(restored.breakthroughs?.activeIds).toEqual([]);
    expect(restored.breakthroughs?.discoveredIds).toContain(
      "parallel-processing",
    );
    expect(isStateValid(restored)).toBe(true);
  });

  it("keeps an old save undiscovered until new evidence is earned", () => {
    const established = createInitialState(189_004);
    const oldSave = sealSimulationState({
      ...established,
      jobs: { ...established.jobs, completed: 14 },
      ownedExpansionIds: ["workstation-expansion-i"],
      resources: {
        ...established.resources,
        electricityKwh: 0.2,
        reputation: 0.6,
      },
      autoJobs: {
        ...established.autoJobs!,
        unlocked: true,
        manualCompleted: 14,
        unlockEarnedAtManualCompleted: 3,
      },
      breakthroughs: undefined,
    });
    const restored = restoreSimulationState(oldSave);
    expect(restored.breakthroughs?.discoveredIds).toEqual([]);
    expect(tick(restored, 0.5).breakthroughs?.discoveredIds).toEqual([]);
  });

  it("retains an earned reputation-gated discovery after reputation dips", () => {
    const earned = applyCommand(readyState(), {
      type: "SET_BREAKTHROUGH",
      id: "experimental-overclocking",
      active: true,
    });
    const dipped = restoreSimulationState(
      sealSimulationState({
        ...earned,
        resources: { ...earned.resources, reputation: 0.1 },
      }),
    );
    expect(dipped.breakthroughs?.discoveredIds).toContain(
      "experimental-overclocking",
    );
    const shelved = applyCommand(dipped, {
      type: "SET_BREAKTHROUGH",
      id: "experimental-overclocking",
      active: false,
    });
    const reengaged = applyCommand(shelved, {
      type: "SET_BREAKTHROUGH",
      id: "experimental-overclocking",
      active: true,
    });
    expect(reengaged.breakthroughs?.activeIds).toContain(
      "experimental-overclocking",
    );
  });

  it("bounds progress and returns a malformed second lane to the queue", () => {
    const huge = sealSimulationState({
      ...createInitialState(189_005),
      jobs: {
        ...createInitialState(189_006).jobs,
        completed: Number.MAX_SAFE_INTEGER,
      },
      resources: {
        ...createInitialState(189_007).resources,
        electricityKwh: Number.MAX_SAFE_INTEGER,
        reputation: Number.MAX_SAFE_INTEGER,
      },
      workloadDemand: createInitialState(189_008).workloadDemand.map(
        (item) => ({ ...item, successfulCompletions: Number.MAX_SAFE_INTEGER }),
      ),
      autoJobs: {
        ...createInitialState(189_009).autoJobs!,
        completed: Number.MAX_SAFE_INTEGER,
        unlocked: true,
      },
    });
    expect(
      breakthroughProgress(huge).every(
        (item) => item.progress >= 0 && item.progress <= item.target,
      ),
    ).toBe(true);

    const running = tick(
      applyCommand(readyState(), { type: "QUEUE_JOBS", count: 2 }),
      0.5,
    );
    const malformed = sealSimulationState({
      ...running,
      breakthroughs: {
        ...running.breakthroughs!,
        activeIds: ["parallel-processing", "parallel-processing"],
      },
    });
    const restored = restoreSimulationState(malformed);
    expect(restored.breakthroughs?.activeIds).toEqual([]);
    expect(restored.jobs.parallelTask).toBeNull();
    expect(restored.jobs.waitingTasks[0]?.id).toBe(
      running.jobs.parallelTask?.id,
    );
    expect(restored.jobs.queued).toBe(2);
  });
});
