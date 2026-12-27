// @vitest-environment jsdom

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createInitialState } from "../simulation/engine";
import {
  createInitialOptimizationChallenges,
  challengeDefinition,
  OPTIMIZATION_CHALLENGE_DEFINITIONS,
} from "../simulation/optimizationChallenges";
import {
  challengeProgressView,
  challengeUpgradeImpact,
  candidateBuildForUpgrade,
  challengeUpgradeAvailability,
  loadChallengeTracking,
  recommendNextChallenge,
  recommendChallenge,
  speedObservation,
} from "./challengeTracking";

beforeEach(() => {
  const values = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, String(value)),
    removeItem: (key: string) => values.delete(key),
    clear: () => values.clear(),
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("challenge tracking", () => {
  it("keeps pinned progress honest and recommends a concrete next action", () => {
    const state = createInitialState(248);
    const challenges = createInitialOptimizationChallenges();
    const recommendation = recommendChallenge(
      state,
      challenges,
      "green-computing",
    );
    expect(recommendation?.challenge.id).toBe("green-computing");
    expect(recommendation?.challenge.remaining).toBe(3);
    expect(recommendation?.detail).toContain("profitable");
  });

  it("moves to the next unlocked unfinished challenge after a medal", () => {
    const definition = challengeDefinition("green-computing");
    const state = createInitialState(248);
    const challenges = createInitialOptimizationChallenges();
    const advanced = {
      ...challenges,
      rewardPoints: 1,
      progress: challenges.progress.map((item) =>
        item.id === definition.id
          ? {
              ...item,
              bestValue: definition.tiers[2],
              currentValue: definition.tiers[2],
              tier: 3 as const,
            }
          : item,
      ),
    };
    const view = challengeProgressView("green-computing", advanced);
    expect(view.complete).toBe(true);
    expect(
      recommendChallenge(state, advanced, "green-computing")?.challenge.id,
    ).toBe("speed-demon");
  });

  it("projects upgrade impact without mutating state or observed progress", () => {
    const state = createInitialState(248);
    const before = JSON.stringify(state);
    const candidate = candidateBuildForUpgrade(state, "hardware", "used-gpu");
    const impact = challengeUpgradeImpact(
      state,
      "green-computing",
      "hardware",
      "used-gpu",
    );
    expect(candidate.hardwareId).toBe("used-gpu");
    expect(impact?.before).toContain("W");
    expect(impact?.after).toContain("W");
    expect(JSON.stringify(state)).toBe(before);
  });

  it.each([
    "green-computing",
    "speed-demon",
    "perfectionist",
    "budget-genius",
    "minimalist",
    "heavy-lifter",
    "reliability-first",
    "workload-tour",
    "low-waste",
    "recovery-artist",
  ] as const)("keeps %s projection and medal evidence separate", (id) => {
    const state = createInitialState(248);
    const impact = challengeUpgradeImpact(
      state,
      id,
      "module",
      "precision-cleaner",
    );
    expect(impact).not.toBeNull();
    expect(impact?.metricLabel.length).toBeGreaterThan(3);
    expect(impact?.metricBefore.length).toBeGreaterThan(0);
    expect(impact?.metricAfter.length).toBeGreaterThan(0);
    expect(impact?.compactBefore.length).toBeGreaterThan(0);
    expect(impact?.compactAfter.length).toBeGreaterThan(0);
    expect(impact?.compactThreshold.length).toBeGreaterThan(0);
    expect(impact?.threshold.length).toBeGreaterThan(10);
    if (id === "perfectionist" || id === "reliability-first") {
      expect(impact?.status).toBe("unknown");
    }
  });

  it.each([
    "green-computing",
    "speed-demon",
    "perfectionist",
    "budget-genius",
    "minimalist",
    "heavy-lifter",
    "reliability-first",
    "workload-tour",
    "low-waste",
    "recovery-artist",
  ] as const)("returns a useful recommendation for %s", (id) => {
    const state = createInitialState(249);
    const challenges = {
      ...createInitialOptimizationChallenges(),
      rewardPoints: 7,
    };
    const recommendation = recommendChallenge(state, challenges, id);
    expect(recommendation?.challenge.id).toBe(id);
    expect(recommendation?.actionTab).toMatch(/build|jobs|upgrades|inspect/);
    expect(recommendation?.detail.length).toBeGreaterThan(10);
  });

  it("chooses a fitting next goal without changing the current pin", () => {
    const state = createInitialState(250);
    const challenges = {
      ...createInitialOptimizationChallenges(),
      rewardPoints: 2,
    };
    const next = recommendNextChallenge(state, challenges, ["green-computing"]);
    expect(next).not.toBeNull();
    expect(next?.challenge.id).not.toBe("green-computing");
  });

  it("stops suggesting when every challenge is Gold", () => {
    const state = createInitialState(250);
    const base = createInitialOptimizationChallenges();
    const complete = {
      ...base,
      rewardPoints: OPTIMIZATION_CHALLENGE_DEFINITIONS.length * 3,
      progress: base.progress.map((item) => {
        const definition = challengeDefinition(item.id);
        return {
          ...item,
          bestValue: definition.tiers[2],
          currentValue: definition.tiers[2],
          tier: 3 as const,
        };
      }),
    };
    expect(recommendNextChallenge(state, complete)).toBeNull();
  });

  it("fails safe for malformed tracking preference and distinguishes activation states", () => {
    localStorage.setItem(
      "goldilocks-challenge-tracking-v1",
      JSON.stringify({
        trackedChallengeId: "forged",
        recommendationsEnabled: "yes",
      }),
    );
    expect(loadChallengeTracking()).toEqual({
      trackedChallengeId: null,
      recommendationsEnabled: true,
    });

    const state = createInitialState(251);
    expect(challengeUpgradeAvailability(state, "hardware", "used-gpu")).toBe(
      "unaffordable",
    );
    expect(
      challengeUpgradeAvailability(state, "hardware", "workstation-gpu"),
    ).toBe("locked");
    const owned = {
      ...state,
      ownedHardwareIds: ["bedroom-cpu", "used-gpu"],
      ownedModuleIds: [...state.ownedModuleIds, "precision-cleaner"],
    };
    expect(challengeUpgradeAvailability(owned, "hardware", "used-gpu")).toBe(
      "activation",
    );
    expect(
      challengeUpgradeAvailability(
        { ...owned, hardwareId: "used-gpu" },
        "hardware",
        "used-gpu",
      ),
    ).toBe("installed");
    expect(
      challengeUpgradeAvailability(owned, "module", "precision-cleaner"),
    ).toBe("activation");
    expect(
      challengeUpgradeAvailability(
        {
          ...owned,
          slots: owned.slots.map((slot) =>
            slot.slotId === "prepare"
              ? { ...slot, moduleId: "precision-cleaner" }
              : slot,
          ),
        },
        "module",
        "precision-cleaner",
      ),
    ).toBe("installed");
  });

  it("keeps streak progress live and labels observed-only challenges honestly", () => {
    const state = createInitialState(252);
    const challenges = createInitialOptimizationChallenges();
    const streak = {
      ...challenges,
      progress: challenges.progress.map((item) =>
        item.id === "perfectionist" ? { ...item, currentStreak: 4 } : item,
      ),
    };
    expect(challengeProgressView("perfectionist", streak)).toMatchObject({
      current: 4,
      remaining: 1,
    });
    expect(
      challengeUpgradeImpact(state, "recovery-artist", "hardware", "used-gpu"),
    ).toMatchObject({ status: "unknown" });
  });

  it("reports Speed Demon evidence as successful rate, attempts, and forecast", () => {
    const state = createInitialState(253);
    const withHistory = {
      ...state,
      meta: {
        ...state.meta,
        performance: {
          ...state.meta.performance!,
          recent: [
            {
              settlementEventId: "speed-1",
              tick: 0,
              workloadId: state.workloadId,
              economicNet: 1,
              success: true,
              runId: state.meta.performance!.runId,
            },
            {
              settlementEventId: "speed-2",
              tick: 2_000,
              workloadId: state.workloadId,
              economicNet: 1,
              success: true,
              runId: state.meta.performance!.runId,
            },
            {
              settlementEventId: "speed-3",
              tick: 4_000,
              workloadId: state.workloadId,
              economicNet: 1,
              success: false,
              runId: state.meta.performance!.runId,
            },
          ],
        },
      },
    };
    const observation = speedObservation(withHistory);
    expect(observation.observedSuccessfulRate).toBe(15);
    expect(observation.attemptRate).toBe(45);
    expect(observation.expectedSuccessfulRate).toBeGreaterThanOrEqual(0);
    const recommendation = recommendChallenge(
      withHistory,
      createInitialOptimizationChallenges(),
      "speed-demon",
    );
    expect(recommendation?.headline).toBe("Keep the measured pace");
    expect(recommendation?.detail).toContain("Attempt rate");
    expect(recommendation?.detail).toContain("Observed successful rate");
    expect(recommendation?.actionTab).toBe("jobs");
  });

  it("rejects rounded-zero Speed Demon purchases and prefers a material free tune", () => {
    const base = createInitialState(255);
    const state = {
      ...base,
      resources: { ...base.resources, money: 20 },
    };
    const recommendation = recommendChallenge(
      state,
      createInitialOptimizationChallenges(),
      "speed-demon",
    );
    expect(recommendation?.headline).toBe("Tune compute budget to 85%");
    expect(recommendation?.detail).toContain("+0.3/m");
    expect(recommendation?.detail).toContain("no purchase");
    expect(recommendation?.detail).not.toContain("Precision Cleaner");
    expect(recommendation?.detail).not.toContain("+0.0/m");

    const tuned = { ...state, computeAllocation: 85 };
    const tunedRecommendation = recommendChallenge(
      tuned,
      createInitialOptimizationChallenges(),
      "speed-demon",
    );
    expect(tunedRecommendation?.detail).not.toContain("+0.0/m");
    expect(tunedRecommendation?.detail).not.toContain("Precision Cleaner");
  });

  it("uses catalog process slot types for Minimalist and keeps reliability observational", () => {
    const state = {
      ...createInitialState(254),
      workloadId: "long-document",
    };
    const challenges = {
      ...createInitialOptimizationChallenges(),
      rewardPoints: 2,
    };
    const minimalist = recommendChallenge(state, challenges, "minimalist");
    expect(minimalist?.detail).toContain("3 process modules");
    const reliability = recommendChallenge(
      state,
      challenges,
      "reliability-first",
    );
    expect(reliability?.detail).not.toContain("99.9% prerequisite");
    expect(
      challengeUpgradeImpact(
        state,
        "reliability-first",
        "hardware",
        "used-gpu",
      ),
    ).toMatchObject({
      status: "unknown",
      threshold: expect.stringContaining("settled"),
    });
  });
});
