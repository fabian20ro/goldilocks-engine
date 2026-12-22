import type { SimulationState } from "./types";

export const BREAKTHROUGH_IDS = [
  "parallel-processing",
  "adaptive-cooling",
  "self-optimization",
  "predictive-routing",
  "experimental-overclocking",
] as const;

export type BreakthroughId = (typeof BREAKTHROUGH_IDS)[number];

export interface BreakthroughState {
  discoveredIds: readonly BreakthroughId[];
  activeIds: readonly BreakthroughId[];
  optimizationByWorkload: Readonly<Record<string, number>>;
  overclockStress: number;
  lastEvent: string;
  lastEventTick: number | null;
}

export interface BreakthroughProgress {
  id: BreakthroughId;
  name: string;
  shortName: string;
  summary: string;
  effect: string;
  unlocked: boolean;
  discovered: boolean;
  active: boolean;
  progress: number;
  target: number;
  requirement: string;
}

export const BREAKTHROUGH_META: Readonly<
  Record<
    BreakthroughId,
    Omit<
      BreakthroughProgress,
      | "id"
      | "unlocked"
      | "discovered"
      | "active"
      | "progress"
      | "target"
      | "requirement"
    >
  >
> = {
  "parallel-processing": {
    name: "Parallel Processing",
    shortName: "Parallel",
    summary: "Run two accepted jobs through the same rig at once.",
    effect:
      "Both lanes remain inside the same rig boundary; each lane runs at 78% speed, increasing total throughput without creating a second rig.",
  },
  "adaptive-cooling": {
    name: "Adaptive Cooling",
    shortName: "Cooling",
    summary: "Trade a small hardware draw for steadier thermal headroom.",
    effect:
      "Thermal load −12%, throughput +3%, thermal throttling is less severe, operating cost −4%.",
  },
  "self-optimization": {
    name: "Self-Optimization",
    shortName: "Optimize",
    summary: "Repeated work on one workload teaches the pipeline its shape.",
    effect:
      "Every successful repeat adds a bounded throughput bonus and lowers cost for that workload.",
  },
  "predictive-routing": {
    name: "Predictive Routing",
    shortName: "Forecast",
    summary: "Use demand trend to price the next accepted workload earlier.",
    effect:
      "Quote forecasts carry 35% of the current demand trend into the next offer.",
  },
  "experimental-overclocking": {
    name: "Experimental Overclocking",
    shortName: "Overclock",
    summary: "Push the rig harder when speed matters more than calm operation.",
    effect:
      "Throughput +18%, thermal load +22%, operating cost +12%, reliability −6 percentage points.",
  },
};

export function createInitialBreakthroughState(): BreakthroughState {
  return {
    discoveredIds: [],
    activeIds: [],
    optimizationByWorkload: {},
    overclockStress: 0,
    lastEvent: "Complete jobs to reveal the first breakthrough.",
    lastEventTick: null,
  };
}

function progressFor(
  state: SimulationState,
  id: BreakthroughId,
): { progress: number; target: number; requirement: string } {
  const completed = state.jobs.completed;
  switch (id) {
    case "parallel-processing": {
      const target = 8;
      const progress = Math.min(target, completed);
      return {
        progress,
        target,
        requirement:
          state.ownedExpansionIds.length > 0
            ? `${progress}/${target} successful jobs`
            : `${progress}/${target} successful jobs · own a workstation expansion`,
      };
    }
    case "adaptive-cooling": {
      const target = 5;
      const progress = Math.min(target, completed);
      const heatExposure = Math.min(0.05, state.resources.electricityKwh);
      return {
        progress,
        target,
        requirement: `${progress}/${target} successful jobs · ${heatExposure.toFixed(2)}/0.05 kWh heat exposure`,
      };
    }
    case "self-optimization": {
      const target = 10;
      const progress = Math.min(target, completed);
      const repeatedWorkload = Math.max(
        0,
        ...state.workloadDemand.map((item) => item.successfulCompletions),
      );
      return {
        progress,
        target,
        requirement: `${progress}/${target} successful jobs · repeat one workload ${Math.min(3, repeatedWorkload)}/3×`,
      };
    }
    case "predictive-routing": {
      const target = 3;
      const progress = Math.min(target, state.autoJobs?.completed ?? 0);
      return {
        progress,
        target,
        requirement: `${progress}/${target} automatic jobs completed`,
      };
    }
    case "experimental-overclocking": {
      const target = 12;
      const progress = Math.min(target, completed);
      return {
        progress,
        target,
        requirement: `${progress}/${target} successful jobs · ${Math.min(0.3, state.resources.reputation).toFixed(2)}/0.30 reputation`,
      };
    }
  }
}

export function breakthroughIsUnlocked(
  state: SimulationState,
  id: BreakthroughId,
): boolean {
  const { progress, target } = progressFor(state, id);
  if (id === "parallel-processing")
    return progress >= target && state.ownedExpansionIds.length > 0;
  if (id === "adaptive-cooling")
    return progress >= target && state.resources.electricityKwh >= 0.05;
  if (id === "self-optimization")
    return (
      progress >= target &&
      Math.max(
        0,
        ...state.workloadDemand.map((item) => item.successfulCompletions),
      ) >= 3
    );
  if (id === "predictive-routing")
    return progress >= target && Boolean(state.autoJobs?.unlocked);
  if (id === "experimental-overclocking")
    return progress >= target && state.resources.reputation >= 0.3;
  return progress >= target;
}

export function breakthroughProgress(
  state: SimulationState,
): readonly BreakthroughProgress[] {
  const breakthroughs = state.breakthroughs ?? createInitialBreakthroughState();
  return BREAKTHROUGH_IDS.map((id) => {
    const meta = BREAKTHROUGH_META[id];
    const { progress, target, requirement } = progressFor(state, id);
    const discovered = breakthroughs.discoveredIds.includes(id);
    return {
      id,
      ...meta,
      unlocked: breakthroughIsUnlocked(state, id),
      discovered,
      active: breakthroughs.activeIds.includes(id),
      progress,
      target,
      requirement,
    };
  });
}

export function breakthroughActive(
  state: Partial<Pick<SimulationState, "breakthroughs">>,
  id: BreakthroughId,
): boolean {
  return state.breakthroughs?.activeIds.includes(id) ?? false;
}

export function breakthroughOptimizationLevel(
  state: Partial<Pick<SimulationState, "breakthroughs">>,
  workloadId: string,
): number {
  if (!breakthroughActive(state, "self-optimization")) return 0;
  return Math.min(
    5,
    Math.max(0, state.breakthroughs?.optimizationByWorkload[workloadId] ?? 0),
  );
}

export function isBreakthroughStateValid(
  value: unknown,
): value is BreakthroughState {
  if (typeof value !== "object" || value === null) return false;
  const state = value as BreakthroughState;
  return (
    Array.isArray(state.discoveredIds) &&
    state.discoveredIds.length <= BREAKTHROUGH_IDS.length &&
    state.discoveredIds.every((id) => BREAKTHROUGH_IDS.includes(id)) &&
    new Set(state.discoveredIds).size === state.discoveredIds.length &&
    Array.isArray(state.activeIds) &&
    state.activeIds.length <= 3 &&
    state.activeIds.every(
      (id) => BREAKTHROUGH_IDS.includes(id) && state.discoveredIds.includes(id),
    ) &&
    new Set(state.activeIds).size === state.activeIds.length &&
    typeof state.optimizationByWorkload === "object" &&
    state.optimizationByWorkload !== null &&
    Object.values(state.optimizationByWorkload).every(
      (level) => Number.isSafeInteger(level) && level >= 0 && level <= 5,
    ) &&
    Number.isFinite(state.overclockStress) &&
    state.overclockStress >= 0 &&
    state.overclockStress <= 100 &&
    typeof state.lastEvent === "string" &&
    state.lastEvent.length <= 400 &&
    (state.lastEventTick === null ||
      (Number.isSafeInteger(state.lastEventTick) && state.lastEventTick >= 0))
  );
}
