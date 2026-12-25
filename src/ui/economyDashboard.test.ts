import { describe, expect, it } from "vitest";
import {
  createInitialState,
  createEstablishedScenarioState,
} from "../simulation/engine";
import type { LedgerEvent, PipelineMetrics } from "../simulation/types";
import {
  projectUpgradeRoi,
  selectSettlementSamples,
  summarizeEconomy,
} from "./economyDashboard";
import type { PipelineImpactProjection } from "./pipelineExperience";

function settlement(
  id: string,
  tick: number,
  kind: "success" | "failure",
  values: {
    gross: number;
    configuredCost: number;
    paidCost: number;
    cashNet: number;
  },
): LedgerEvent {
  return {
    id,
    tick,
    kind,
    message: "structured settlement fixture",
    settlementTaskId: `task-${id}`,
    settlementWorkloadId: "interactive-chat",
    settlementGrossPayout: values.gross,
    settlementOperatingCost: values.configuredCost,
    settlementOperatingCostPaid: values.paidCost,
    settlementNetChange: values.cashNet,
  };
}

function projection(
  state: ReturnType<typeof createInitialState>,
  baseline: Partial<PipelineMetrics>,
  projected: Partial<PipelineMetrics>,
): PipelineImpactProjection {
  return {
    baseline: { ...state.metrics, ...baseline },
    projected: { ...state.metrics, ...projected },
    targetSlotId: "prepare",
    targetSlotName: "Prepare",
    replacedModuleId: null,
    placement: "replace",
  };
}

describe("live economy dashboard", () => {
  it("uses only structured settlements and keeps full cost separate from paid cash cost", () => {
    const source = createInitialState(23101);
    const state = {
      ...source,
      ledger: [
        source.ledger[0]!,
        {
          id: "purchase",
          tick: 4,
          kind: "success" as const,
          message: "bought a module",
          settlementTaskId: "not-a-settlement",
          settlementWorkloadId: "interactive-chat",
          settlementGrossPayout: 99,
          settlementOperatingCost: 0,
          settlementOperatingCostPaid: 0,
          settlementNetChange: 99,
          capitalPurchaseId: "precision-cleaner",
          capitalPurchaseType: "module" as const,
          capitalPurchaseCost: 2,
        },
        settlement("a", 100, "success", {
          gross: 1.4,
          configuredCost: 0.2,
          paidCost: 0.2,
          cashNet: 1.2,
        }),
        settlement("b", 200, "failure", {
          gross: 0,
          configuredCost: 0.4,
          paidCost: 0.1,
          cashNet: -0.1,
        }),
      ],
    };

    const summary = summarizeEconomy(state);
    expect(selectSettlementSamples(state)).toHaveLength(2);
    expect(summary.gross).toBeCloseTo(1.4);
    expect(summary.configuredCost).toBeCloseTo(0.6);
    expect(summary.paidCost).toBeCloseTo(0.3);
    expect(summary.economicNet).toBeCloseTo(0.8);
    expect(summary.cashNet).toBeCloseTo(1.1);
    expect(summary.successes).toBe(1);
    expect(summary.failures).toBe(1);
    expect(summary.hasRateWindow).toBe(true);
    expect(summary.successRate).toBe(50);
    expect(summary.sourceLabel).toContain("elapsed time");
  });

  it("keeps adversarial settlement payloads out of the observed rate", () => {
    const source = createInitialState(23106);
    const malformed = (overrides: Record<string, unknown>): LedgerEvent =>
      ({
        ...settlement("malformed", 50, "success", {
          gross: 2,
          configuredCost: 0.4,
          paidCost: 0.4,
          cashNet: 1.6,
        }),
        ...overrides,
      }) as LedgerEvent;
    const state = {
      ...source,
      ledger: [
        settlement("baseline", 100, "success", {
          gross: 1,
          configuredCost: 0.1,
          paidCost: 0.1,
          cashNet: 0.9,
        }),
        malformed({
          id: "purchase",
          tick: 200,
          capitalPurchaseId: "precision-cleaner",
        }),
        malformed({
          id: "routing",
          tick: 300,
          routingAction: "switch",
          routingSwitchCost: 0.25,
        }),
        malformed({ id: "nan", tick: Number.NaN }),
        malformed({ id: "negative", tick: 400, settlementOperatingCost: -1 }),
        settlement("interval", 1_000, "failure", {
          gross: 0,
          configuredCost: 0.2,
          paidCost: 0.05,
          cashNet: -0.05,
        }),
      ],
    };

    const summary = summarizeEconomy(state);
    expect(selectSettlementSamples(state)).toHaveLength(2);
    expect(summary.samples.map((sample) => sample.tick)).toEqual([100, 1_000]);
    expect(summary.economicNet).toBeCloseTo(0.7);
    expect(summary.paidCost).toBeCloseTo(0.15);
    expect(summary.successRate).toBe(50);
    expect(summary.economicNetPerHour).toBeCloseTo(-0.2 / (900 / 3_600_000));
  });

  it("does not turn a single or same-tick settlement into a misleading rate", () => {
    const source = createInitialState(23102);
    const one = {
      ...source,
      ledger: [
        settlement("one", 10, "success", {
          gross: 1,
          configuredCost: 0.1,
          paidCost: 0.1,
          cashNet: 0.9,
        }),
      ],
    };
    expect(summarizeEconomy(one)).toMatchObject({
      hasRateWindow: false,
      economicNetPerHour: null,
      deliveriesPerMinute: null,
      successRate: 100,
    });

    const sameTick = {
      ...source,
      ledger: [
        settlement("one", 10, "success", {
          gross: 1,
          configuredCost: 0.1,
          paidCost: 0.1,
          cashNet: 0.9,
        }),
        settlement("two", 10, "success", {
          gross: 1,
          configuredCost: 0.1,
          paidCost: 0.1,
          cashNet: 0.9,
        }),
      ],
    };
    expect(summarizeEconomy(sameTick).sourceLabel).toContain(
      "distinct elapsed time",
    );
    expect(summarizeEconomy(sameTick).successRate).toBe(100);
  });

  it("uses the same 1× elapsed-hour unit as ROI and excludes the baseline tick from rates", () => {
    const source = createInitialState(23105);
    const impact = projection(
      source,
      { throughputPerMinute: 1, reliability: 1, operatingCost: 0 },
      { throughputPerMinute: 1, reliability: 1, operatingCost: 0 },
    );
    const roi = projectUpgradeRoi(source, impact, 1);
    const perJob = roi.baselineExpectedNetPerJob;
    const state = {
      ...source,
      ledger: [
        settlement("baseline", 0, "success", {
          gross: perJob,
          configuredCost: 0,
          paidCost: 0,
          cashNet: perJob,
        }),
        settlement("interval", 60_000, "success", {
          gross: perJob,
          configuredCost: 0,
          paidCost: 0,
          cashNet: perJob,
        }),
      ],
    };

    const summary = summarizeEconomy(state);
    expect(summary.gross).toBeCloseTo(perJob * 2);
    expect(summary.observationHours).toBeCloseTo(1 / 60);
    expect(summary.economicNetPerHour).toBeCloseTo(roi.baselineNetPerHour);
    expect(summary.cashNetPerHour).toBeCloseTo(roi.baselineNetPerHour);
    expect(summary.successRate).toBe(100);
  });

  it("calculates ROI from the same quote and refuses a payback on a loss-making projection", () => {
    const state = createInitialState(23103);
    const profitable = projectUpgradeRoi(
      state,
      projection(
        state,
        { throughputPerMinute: 1, reliability: 0.8, operatingCost: 0.1 },
        { throughputPerMinute: 2, reliability: 0.95, operatingCost: 0.1 },
      ),
      1,
    );
    expect(profitable.quoteSource).toBe("current queue quote");
    expect(profitable.projectedNetPerHour).toBeGreaterThan(
      profitable.baselineNetPerHour,
    );
    expect(profitable.status).toBe("payback");
    expect(profitable.paybackHours).toBeGreaterThan(0);

    const loss = projectUpgradeRoi(
      state,
      projection(
        state,
        { throughputPerMinute: 1, reliability: 0.8, operatingCost: 0.1 },
        { throughputPerMinute: 2, reliability: 0.95, operatingCost: 99 },
      ),
      1,
    );
    expect(loss.status).toBe("loss-making");
    expect(loss.paybackHours).toBeNull();

    const invalid = projectUpgradeRoi(
      state,
      projection(
        state,
        { throughputPerMinute: 1, reliability: 0.8, operatingCost: 0.1 },
        { throughputPerMinute: 2, reliability: 0.95, operatingCost: 0.1 },
      ),
      0,
    );
    expect(invalid.status).toBe("invalid");
    expect(invalid.paybackHours).toBeNull();

    const guaranteedFailure = projectUpgradeRoi(
      state,
      projection(
        state,
        { throughputPerMinute: 1, reliability: 0.8, operatingCost: 0.1 },
        {
          throughputPerMinute: 2,
          reliability: 0.95,
          operatingCost: 0.1,
          memoryPressure: 2,
        },
      ),
      1,
    );
    expect(guaranteedFailure.status).toBe("loss-making");
    expect(guaranteedFailure.reason).toContain("guaranteed to fail");
  });

  it("uses a locked active-task quote instead of silently switching workload price", () => {
    const source = createEstablishedScenarioState(23104);
    const queued = source.jobs.waitingTasks[0] ?? {
      id: "locked",
      workloadId: source.workloadId,
      lockedGrossQuote: 0.77,
      acceptedAtTick: source.tick,
      progress: 0.1,
    };
    const state = {
      ...source,
      jobs: {
        ...source.jobs,
        activeTask: queued,
        waitingTasks: [],
      },
    };
    const result = projectUpgradeRoi(
      state,
      projection(
        state,
        { throughputPerMinute: 1, reliability: 0.8, operatingCost: 0.1 },
        { throughputPerMinute: 2, reliability: 0.95, operatingCost: 0.1 },
      ),
      1,
    );
    expect(result.quoteSource).toBe("locked task quote");
    expect(result.quoteGross).toBe(queued.lockedGrossQuote);

    const waitingState = {
      ...source,
      jobs: {
        ...source.jobs,
        activeTask: null,
        waitingTasks: [queued],
      },
    };
    const waitingResult = projectUpgradeRoi(
      waitingState,
      projection(
        waitingState,
        { throughputPerMinute: 1, reliability: 0.8, operatingCost: 0.1 },
        { throughputPerMinute: 2, reliability: 0.95, operatingCost: 0.1 },
      ),
      1,
    );
    expect(waitingResult.quoteSource).toBe("locked task quote");
    expect(waitingResult.quoteGross).toBe(queued.lockedGrossQuote);
  });
});
