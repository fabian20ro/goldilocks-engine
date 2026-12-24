import { describe, expect, it } from "vitest";
import { validateCareerEconomy } from "./careerBalance";

describe("Bedroom Developer balance sweep", () => {
  it.each(Array.from({ length: 101 }, (_, index) => index - 50))(
    "keeps all three funding routes viable for seed %i",
    (seed) => {
      const result = validateCareerEconomy(seed);
      expect(result.valid).toBe(true);
      expect(result.noWaitOnlyExploit).toBe(true);
      expect(result.noDominantRoute).toBe(true);
      expect(result.opportunityCostBounded).toBe(true);
      expect(result.routes).toHaveLength(3);
      for (const route of result.routes) {
        expect(route.exitAchieved).toBe(true);
        expect(route.honestCosts).toBe(true);
        expect(route.savings).toBeGreaterThanOrEqual(24);
      }
    },
  );
});
