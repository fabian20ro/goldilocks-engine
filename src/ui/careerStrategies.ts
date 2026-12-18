import {
  projectCareerPlan,
  type CareerPlanProjection,
} from "../simulation/engine";
import type { CareerRoute, SimulationState } from "../simulation/types";

export const CAREER_STRATEGY_STORAGE_KEY = "goldilocks-career-strategy-v1";

export type CareerStrategyId = "cash" | "cup" | "product";

export interface CareerStrategyPreset {
  id: CareerStrategyId;
  label: string;
  title: string;
  summary: string;
  tradeoff: string;
  allocationLabel: string;
}

export const CAREER_STRATEGIES: readonly CareerStrategyPreset[] = [
  {
    id: "cash",
    label: "Cash",
    title: "Cash sprint",
    summary: "Freelance first; build liquid runway for the next purchase.",
    tradeoff: "No Cup progress or Deskflow build this arc.",
    allocationLabel: "4h freelance",
  },
  {
    id: "cup",
    label: "Cup",
    title: "Cup push",
    summary: "Keep 1h of cash flow while pushing the Bedroom Benchmark Cup.",
    tradeoff: "Less immediate cash; low private coverage raises overfit risk.",
    allocationLabel: "1h freelance · 3h Cup",
  },
  {
    id: "product",
    label: "Deskflow",
    title: "Deskflow build",
    summary:
      "Turn evenings into a local product, then support released service.",
    tradeoff: "Build time pays later; released work can add service debt.",
    allocationLabel: "1h freelance · 3h product",
  },
] as const;

const allocation = (
  freelance: number,
  competition: number,
  product: number,
  maintenance: number,
): Readonly<Record<CareerRoute, number>> => ({
  freelance,
  competition,
  product,
  maintenance,
});

export function isCareerStrategyId(value: unknown): value is CareerStrategyId {
  return (
    typeof value === "string" &&
    CAREER_STRATEGIES.some((strategy) => strategy.id === value)
  );
}

export function careerStrategyPreset(
  id: CareerStrategyId,
): CareerStrategyPreset {
  return CAREER_STRATEGIES.find((strategy) => strategy.id === id)!;
}

/** Three manual evenings; only the product route changes after release. */
export function careerStrategyEvenings(
  state: Pick<SimulationState, "career">,
  id: CareerStrategyId,
): readonly Readonly<Record<CareerRoute, number>>[] {
  switch (id) {
    case "cash":
      return Array.from({ length: 3 }, () => allocation(4, 0, 0, 0));
    case "cup":
      return Array.from({ length: 3 }, () => allocation(1, 3, 0, 0));
    case "product":
      return Array.from({ length: 3 }, () =>
        state.career.product.released
          ? allocation(1, 0, 2, 1)
          : allocation(1, 0, 3, 0),
      );
  }
}

export function projectCareerStrategy(
  state: SimulationState,
  id: CareerStrategyId,
): CareerPlanProjection {
  return projectCareerPlan(state, careerStrategyEvenings(state, id));
}

export function loadCareerStrategy(): CareerStrategyId {
  try {
    const stored = localStorage.getItem(CAREER_STRATEGY_STORAGE_KEY);
    return isCareerStrategyId(stored) ? stored : "cash";
  } catch {
    return "cash";
  }
}

export function persistCareerStrategy(id: CareerStrategyId): void {
  try {
    localStorage.setItem(CAREER_STRATEGY_STORAGE_KEY, id);
  } catch {
    // This preference is advisory UI state; it must never affect the save.
  }
}
