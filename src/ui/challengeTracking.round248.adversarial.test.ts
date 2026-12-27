import { describe, expect, it } from "vitest";
import { createInitialState } from "../simulation/engine";
import { speedObservation } from "./challengeTracking";

describe("round 248 challenge tracking adversarial boundaries", () => {
  it("anchors the observed successful rate at the first successful delivery", () => {
    const state = createInitialState(248_901);
    const runId = state.meta.performance!.runId;
    const observed = speedObservation({
      ...state,
      meta: {
        ...state.meta,
        performance: {
          ...state.meta.performance!,
          recent: [
            {
              settlementEventId: "failure-before-anchor",
              tick: 0,
              workloadId: state.workloadId,
              economicNet: -1,
              success: false,
              runId,
            },
            {
              settlementEventId: "success-anchor",
              tick: 60_000,
              workloadId: state.workloadId,
              economicNet: 1,
              success: true,
              runId,
            },
            {
              settlementEventId: "success-after-anchor",
              tick: 64_000,
              workloadId: state.workloadId,
              economicNet: 1,
              success: true,
              runId,
            },
          ],
        },
      },
    });

    expect(observed.attempts).toBe(3);
    expect(observed.successes).toBe(2);
    expect(observed.elapsedMinutes).toBeCloseTo(4 / 60);
    expect(observed.observedSuccessfulRate).toBeCloseTo(15);
  });

  it("does not call an impossible budget workload profitable", async () => {
    const { createInitialOptimizationChallenges } = await import(
      "../simulation/optimizationChallenges"
    );
    const { recommendChallenge } = await import("./challengeTracking");
    const base = createInitialState(248_902);
    const state = { ...base, workloadId: "long-document" as const };
    const challenges = {
      ...createInitialOptimizationChallenges(),
      rewardPoints: 7,
    };
    const recommendation = recommendChallenge(
      state,
      challenges,
      "budget-genius",
    );

    expect(recommendation?.detail).not.toContain("Keep profitable work");
    expect(recommendation?.actionTab).toBe("build");
  });

  it("routes every profitable Long Document challenge through the capacity blocker", async () => {
    const { createInitialOptimizationChallenges } = await import(
      "../simulation/optimizationChallenges"
    );
    const { calculateMetrics, estimateWorkloadOffer, getWorkloadQuote } =
      await import("../simulation/engine");
    const { recommendChallenge } = await import("./challengeTracking");
    const state = {
      ...createInitialState(248_903),
      workloadId: "long-document" as const,
    };
    const challenges = {
      ...createInitialOptimizationChallenges(),
      rewardPoints: 7,
    };
    expect(
      estimateWorkloadOffer(
        calculateMetrics(state),
        getWorkloadQuote(state, state.workloadId),
      ).guaranteedFailure,
    ).toBe(true);

    for (const id of ["budget-genius", "minimalist", "heavy-lifter"] as const) {
      const recommendation = recommendChallenge(state, challenges, id);
      expect(recommendation?.actionTab, id).not.toBe("jobs");
      expect(recommendation?.detail, id).not.toContain("profitable");
    }
  });
});
