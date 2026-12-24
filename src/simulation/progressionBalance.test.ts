import { describe, expect, it } from "vitest";
import { validateProgressionEconomy } from "./progressionBalance";

describe("Workstation Expansion I progression balance", () => {
  // Coverage instrumentation can exceed Vitest's default 5s for the two
  // negative-seed simulations; keep the complete seed matrix and assertions.
  it.each([1, 7, 41, 20260716, -10_000, 10_000])(
    "seed %s preserves pacing, market rotation, and catalogue bounds",
    (seed) => {
      const result = validateProgressionEconomy(seed);
      expect(result.firstModuleCost).toBe(4);
      expect(result.firstModuleSuccess).toBeLessThanOrEqual(5);
      expect(result.firstModuleHour).toBeGreaterThan(0);
      expect(result.firstRigSuccess).toBeLessThanOrEqual(15);
      expect(result.firstRigHour).toBeGreaterThan(result.firstModuleHour);
      expect(result.expansionHour).toBeGreaterThanOrEqual(8);
      expect(result.expansionHour).toBeLessThanOrEqual(16);
      expect(result.fullCatalogueHour).toBeGreaterThanOrEqual(24);
      expect(result.fullCatalogueHour).toBeLessThanOrEqual(72);
      expect(result.singleWorkloadEventuallyNonpositive).toBe(true);
      expect(result.rotationRestoresProfit).toBe(true);
      expect(result.dispatchRotationFaster).toBe(true);
      expect(result.dispatchRotationPreservesMarketValue).toBe(true);
      expect(result.starterRouteNet).toBeGreaterThan(0);
      expect(result.batchRouteNet).toBeGreaterThan(result.starterRouteNet);
      expect(result.longDocumentRouteNet).toBeLessThan(0);
      expect(result.batchQuoteAfterOneHourRecovery).toBeGreaterThan(
        result.batchQuoteAfterBurst,
      );
      expect(result.noIdleMoney).toBe(true);
      expect(result.valid).toBe(true);
    },
    20_000,
  );
});
