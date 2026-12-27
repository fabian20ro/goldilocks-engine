import { describe, expect, it } from "vitest";
import {
  createInitialOptimizationChallenges,
  isOptimizationChallengeStateValid,
} from "./optimizationChallenges";
import {
  createEstablishedScenarioState,
  restoreSimulationState,
  sealSaveRecord,
} from "./engine";

describe("round 245 optimization challenge save boundary", () => {
  it("rejects transient awards that do not match durable tier progress", () => {
    const initial = createInitialOptimizationChallenges();
    const forgedAward = {
      ...initial,
      lastAward: {
        challengeId: "green-computing" as const,
        tier: 3 as const,
        eventId: "forged-award",
        rewardPoints: 3,
      },
      recentAwards: [
        {
          challengeId: "green-computing" as const,
          tier: 3 as const,
          eventId: "forged-award",
          rewardPoints: 3,
        },
      ],
    };

    expect(isOptimizationChallengeStateValid(forgedAward)).toBe(false);
  });

  it("rejects current-run progress above its personal best", () => {
    const initial = createInitialOptimizationChallenges();
    const inconsistentProgress = {
      ...initial,
      progress: initial.progress.map((item, index) =>
        index === 0 ? { ...item, currentValue: 4 } : item,
      ),
    };

    expect(isOptimizationChallengeStateValid(inconsistentProgress)).toBe(false);
  });

  it("resets forged optional challenge memory at the save boundary", () => {
    const original = createEstablishedScenarioState(245_901);
    const initial = createInitialOptimizationChallenges();
    const forged = {
      ...initial,
      lastAward: {
        challengeId: "green-computing" as const,
        tier: 3 as const,
        eventId: "forged-award",
        rewardPoints: 3,
      },
      recentAwards: [
        {
          challengeId: "green-computing" as const,
          tier: 3 as const,
          eventId: "forged-award",
          rewardPoints: 3,
        },
      ],
    };
    const saved = sealSaveRecord({
      ...(original as unknown as Record<string, unknown>),
      meta: { ...original.meta, challenges: forged },
    });

    const restored = restoreSimulationState(saved, 245_902);
    expect(restored.meta.challenges?.rewardPoints).toBe(0);
    expect(restored.meta.challenges?.lastAward).toBeNull();
  });
});
