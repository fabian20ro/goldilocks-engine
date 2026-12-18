// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createEstablishedScenarioState } from "../simulation/engine";
import {
  CAREER_STRATEGY_STORAGE_KEY,
  careerStrategyEvenings,
  loadCareerStrategy,
  persistCareerStrategy,
  projectCareerStrategy,
} from "./careerStrategies";

const storage = new Map<string, string>();
const localStorageStub = {
  getItem: (key: string) => storage.get(key) ?? null,
  setItem: (key: string, value: string) => storage.set(key, value),
  removeItem: (key: string) => storage.delete(key),
  clear: () => storage.clear(),
};

beforeEach(() => {
  storage.clear();
  vi.stubGlobal("localStorage", localStorageStub);
});

afterEach(() => vi.unstubAllGlobals());

describe("three-night Career strategies", () => {
  it("projects three sequential evenings without changing the source state", () => {
    const state = createEstablishedScenarioState(149_001);
    const beforeMoney = state.resources.money;
    const beforeLedgerLength = state.ledger.length;
    const beforeEvenings = state.career.schedule.completedEvenings;

    const cash = projectCareerStrategy(state, "cash");
    const cup = projectCareerStrategy(state, "cup");
    const product = projectCareerStrategy(state, "product");

    expect(cash.evenings).toHaveLength(3);
    expect(cash.totalHours).toBe(12);
    expect(cash.competitionProgress).toBe(0);
    expect(cup.competitionProgress).toBeGreaterThan(0);
    expect(product.productBuildProgress).toBeGreaterThan(0);
    expect(cash.cashChange).not.toBe(cup.cashChange);
    expect(state.resources.money).toBe(beforeMoney);
    expect(state.ledger).toHaveLength(beforeLedgerLength);
    expect(state.career.schedule.completedEvenings).toBe(beforeEvenings);
  });

  it("switches Deskflow from build time to revenue plus maintenance after release", () => {
    const state = createEstablishedScenarioState(149_002);
    const released = {
      ...state,
      career: {
        ...state.career,
        product: {
          ...state.career.product,
          buildProgress: 8,
          released: true,
          serviceDebt: 2,
        },
      },
    };

    const evenings = careerStrategyEvenings(released, "product");
    const plan = projectCareerStrategy(released, "product");

    expect(evenings[0]).toEqual({
      freelance: 1,
      competition: 0,
      product: 2,
      maintenance: 1,
    });
    expect(plan.productRevenue).toBeGreaterThan(0);
    expect(plan.maintenanceDebtReduction).toBeGreaterThan(0);
    expect(plan.productBuildProgress).toBe(0);
  });

  it("keeps the strategy preference local and rejects unknown values", () => {
    expect(loadCareerStrategy()).toBe("cash");
    persistCareerStrategy("product");
    expect(localStorageStub.getItem(CAREER_STRATEGY_STORAGE_KEY)).toBe(
      "product",
    );
    expect(loadCareerStrategy()).toBe("product");
    localStorageStub.setItem(CAREER_STRATEGY_STORAGE_KEY, "release-now");
    expect(loadCareerStrategy()).toBe("cash");
  });
});
