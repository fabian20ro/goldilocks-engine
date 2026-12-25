import { describe, expect, it } from "vitest";
import {
  OPENING_RUN_ELAPSED_SECONDS,
  OPENING_RUN_SEED,
  runOpeningRunBalance,
} from "./openingRunBalance";

describe("opening run 1x balance route", () => {
  it(
    "measures the fresh manual and opt-in automation paths through 900 seconds",
    { timeout: 15_000 },
    () => {
      const { manual, optimized, auto } = runOpeningRunBalance();

      expect(manual.seed).toBe(OPENING_RUN_SEED);
      expect(manual.elapsedSeconds).toBe(OPENING_RUN_ELAPSED_SECONDS);
      expect(auto.elapsedSeconds).toBe(OPENING_RUN_ELAPSED_SECONDS);
      expect(optimized.elapsedSeconds).toBe(OPENING_RUN_ELAPSED_SECONDS);
      expect(manual.simulationAgeHours).toBeCloseTo(17.5, 6);
      expect(auto.simulationAgeHours).toBeCloseTo(17.5, 6);

      expect(manual.firstPayoutAtSeconds).toBe(9);
      expect(manual.firstModulePurchaseAtSeconds).toBe(36);
      expect(manual.firstModulePlacementAtSeconds).toBe(36);
      expect(manual.completedJobsAtFirstPlacement).toBe(4);
      expect(optimized.firstModulePlacementAtSeconds).toBe(36);
      expect(optimized.fundingShortcutCount).toBe(3);
      expect(optimized.fundingShortcutQuoteFirst).toBeGreaterThan(
        optimized.fundingShortcutQuoteLast ?? 0,
      );
      expect(optimized.explicitQueueCommandsBeforePlacement).toBe(2);
      expect(manual.explicitQueueCommandsBeforePlacement).toBe(4);
      expect(manual.openingCueAfterModule).toMatchObject({
        phase: "choose-investment",
        visibleLabel: "Expand or GPU",
        requiredTab: "upgrades",
      });
      expect(manual.investmentChoiceAtUnlock).toMatchObject({
        phase: "choose-investment",
        visibleLabel: "Expand or GPU",
        requiredTab: "upgrades",
      });

      expect(auto.autoJobsUnlockedAtSeconds).toBe(36);
      expect(auto.autoJobsEnabledAtSeconds).toBe(36);
      expect(auto.autoCompleted).toBeGreaterThan(0);
      expect(manual.completedJobs).toBeGreaterThan(auto.completedJobs);
      expect(manual.explicitQueueCommandsAfterPlacement).toBeGreaterThan(
        auto.explicitQueueCommandsAfterPlacement,
      );
      expect(optimized.explicitQueueCommandsAfterPlacement).toBe(
        manual.explicitQueueCommandsAfterPlacement,
      );
      expect(manual.commandsToFirstPlacement).toBe(
        auto.commandsToFirstPlacement,
      );
    },
  );
});
