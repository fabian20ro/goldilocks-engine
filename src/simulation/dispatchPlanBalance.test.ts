import { describe, expect, it } from "vitest";
import { validateDispatchPlanEconomy } from "./dispatchPlanBalance";

describe("early dispatch-plan balance", () => {
  it.each([1, 7, 41, 20260716, -17, -10_000, 10_000])(
    "seed %s keeps cash sprint and market rotation viable",
    (seed) => {
      const result = validateDispatchPlanEconomy(seed);

      expect(result.repeat.money).toBeGreaterThan(0);
      expect(result.rotation.money).toBeGreaterThan(0);
      expect(result.rotationFinishesFaster).toBe(true);
      expect(result.rotationPreservesMarketValue).toBe(true);
      expect(result.bothRoutesPositive).toBe(true);
      expect(result.valid).toBe(true);
    },
  );
});
