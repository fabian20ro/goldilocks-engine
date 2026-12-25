import { describe, expect, it } from "vitest";
import { createInitialState } from "../simulation/engine";
import { OPENING_RUN_ELAPSED_SECONDS, selectOpeningRunCue } from "./openingRun";

function established(completedJobs = 1) {
  const state = createInitialState(22_201);
  return {
    ...state,
    firstSession: { ...state.firstSession, step: "complete" as const },
    jobs: { ...state.jobs, completed: completedJobs },
  };
}

describe("opening run cue", () => {
  it("keeps the first post-module rhythm focused on repeat deliveries", () => {
    const cue = selectOpeningRunCue(established(1));
    expect(cue).toMatchObject({
      phase: "repeat-deliveries",
      title: "Run 2 more deliveries",
      visibleLabel: "2 deliveries → Auto Jobs",
      requiredTab: "jobs",
      progressPercent: 33.33333333333333,
    });
    expect(cue?.body).toMatch(/Auto Jobs/);

    const alternate = selectOpeningRunCue({
      ...established(1),
      firstSession: {
        ...established(1).firstSession,
        purchasedModuleId: "resilient-delivery",
      },
    });
    expect(alternate?.body).toContain("Resilient Delivery is installed");

    const malformed = selectOpeningRunCue({
      ...established(1),
      firstSession: {
        ...established(1).firstSession,
        purchasedModuleId: "missing-module",
      },
    });
    expect(malformed?.body).toContain("Your new module is installed");
  });

  it("moves from the delivery gate to explicit automation without auto-enabling it", () => {
    const state = established(3);
    expect(selectOpeningRunCue(state)).toMatchObject({
      phase: "enable-automation",
      title: "Complete the Auto Jobs gate",
      visibleLabel: "Auto Jobs gate → Jobs",
    });

    const rawFlagOnly = {
      ...state,
      autoJobs: { ...state.autoJobs!, unlocked: true },
    };
    expect(selectOpeningRunCue(rawFlagOnly)).toMatchObject({
      phase: "enable-automation",
      requiredTab: "jobs",
    });

    const unlocked = {
      ...state,
      resources: { ...state.resources, reputation: 0.15 },
      autoJobs: {
        ...state.autoJobs!,
        unlocked: true,
        enabled: false,
        manualCompleted: 3,
        unlockEarnedAtManualCompleted: 3,
        lastStopReason: "disabled" as const,
      },
    };
    expect(selectOpeningRunCue(unlocked)).toMatchObject({
      phase: "choose-investment",
      title: "Choose your next investment",
      visibleLabel: "Expand or GPU",
      requiredTab: "upgrades",
    });
    expect(unlocked.autoJobs?.enabled).toBe(false);
  });

  it("offers a player-selected investment after automation is running", () => {
    const state = {
      ...established(3),
      resources: { ...established(3).resources, reputation: 0.15 },
      autoJobs: {
        ...established(3).autoJobs!,
        unlocked: true,
        enabled: true,
        manualCompleted: 3,
        unlockEarnedAtManualCompleted: 3,
        lastStopReason: "running" as const,
      },
    };
    expect(selectOpeningRunCue(state)).toMatchObject({
      phase: "choose-investment",
      visibleLabel: "Expand or GPU",
      requiredTab: "upgrades",
      targetName: "Expansion I or GPU",
    });

    const focused = selectOpeningRunCue(state, "raise-capacity");
    expect(focused).toMatchObject({
      phase: "fund-investment",
      visibleLabel: "$14.00 → GPU",
      requiredTab: "jobs",
      targetName: "Used 12 GB GPU",
    });
    expect(
      selectOpeningRunCue(
        {
          ...state,
          resources: { ...state.resources, money: 14 },
        },
        "raise-capacity",
      ),
    ).toMatchObject({
      phase: "fund-investment",
      visibleLabel: "GPU ready",
      requiredTab: "upgrades",
    });

    const bothInvestmentsActive = {
      ...state,
      ownedExpansionIds: ["workstation-expansion-i"],
      activeExpansionId: "workstation-expansion-i",
      ownedHardwareIds: ["bedroom-cpu", "used-gpu"],
      hardwareId: "used-gpu",
    };
    expect(selectOpeningRunCue(bothInvestmentsActive)).toBeNull();
  });

  it("has no cue while the finite first-session rail owns the next action", () => {
    const state = createInitialState(22_202);
    expect(selectOpeningRunCue(state)).toBeNull();
  });

  it("does not keep the opening cue alive in an advanced save", () => {
    const state = {
      ...established(3),
      tick: Math.ceil((30 * 3_600_000) / 70),
    };
    expect(selectOpeningRunCue(state)).toBeNull();

    const openingWindow = {
      ...established(3),
      tick: OPENING_RUN_ELAPSED_SECONDS * 1_000,
    };
    expect(selectOpeningRunCue(openingWindow)).not.toBeNull();
    expect(
      selectOpeningRunCue({
        ...openingWindow,
        tick: openingWindow.tick + 1,
      }),
    ).toBeNull();

    expect(
      selectOpeningRunCue({
        ...established(3),
        firstSession: {
          ...established(3).firstSession,
          purchasedModuleId: "legacy-session",
        },
      }),
    ).toBeNull();
  });
});
