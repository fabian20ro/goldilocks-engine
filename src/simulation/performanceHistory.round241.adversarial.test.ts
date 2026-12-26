import { describe, expect, it } from "vitest";
import {
  createInitialPerformanceHistory,
  recordSettlementPerformance,
} from "./performanceHistory";
import type { LedgerEvent } from "./types";

function settlement(id: string, tick: number, net = 1): LedgerEvent {
  return {
    id,
    tick,
    kind: "success",
    message: id,
    settlementTaskId: `task-${id}`,
    settlementWorkloadId: "interactive-chat",
    settlementGrossPayout: net + 0.25,
    settlementOperatingCost: 0.25,
    settlementOperatingCostPaid: 0.25,
    settlementNetChange: net,
  };
}

describe("round 241 performance-history adversarial checks", () => {
  it("does not append an older settlement event a second time", () => {
    let history = createInitialPerformanceHistory();
    const first = settlement("evt-first", 1_000, 1);
    const second = settlement("evt-second", 2_000, 2);
    history = recordSettlementPerformance(history, first);
    history = recordSettlementPerformance(history, second);

    expect(recordSettlementPerformance(history, first)).toEqual(history);
  });

  it("keeps duplicate guards scoped to retained event identities", () => {
    let history = createInitialPerformanceHistory();
    history = recordSettlementPerformance(
      history,
      settlement("evt-one", 1_000),
    );
    history = recordSettlementPerformance(
      history,
      settlement("evt-two", 2_000),
    );

    const before = history;
    expect(
      recordSettlementPerformance(history, settlement("evt-one", 1_000)),
    ).toBe(before);
    expect(
      recordSettlementPerformance(history, settlement("evt-two", 2_000)),
    ).toBe(before);
  });
});
