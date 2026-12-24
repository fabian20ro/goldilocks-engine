import { describe, expect, it } from "vitest";
import { createInitialState } from "../simulation/engine";
import { selectOpeningRunCue } from "./openingRun";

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
      requiredTab: "jobs",
      progressPercent: 33.33333333333333,
    });
    expect(cue?.body).toMatch(/Auto Jobs/);
  });

  it("moves from the delivery gate to explicit automation without auto-enabling it", () => {
    const state = established(3);
    expect(selectOpeningRunCue(state)).toMatchObject({
      phase: "enable-automation",
      title: "Complete the Auto Jobs gate",
    });

    const unlocked = {
      ...state,
      autoJobs: { ...state.autoJobs!, unlocked: true, enabled: false },
    };
    expect(selectOpeningRunCue(unlocked)).toMatchObject({
      phase: "enable-automation",
      title: "Turn on Auto Jobs",
      requiredTab: "jobs",
    });
    expect(unlocked.autoJobs?.enabled).toBe(false);
  });

  it("offers a player-selected investment after automation is running", () => {
    const state = {
      ...established(3),
      autoJobs: { ...established(3).autoJobs!, unlocked: true, enabled: true },
    };
    expect(selectOpeningRunCue(state)).toMatchObject({
      phase: "choose-investment",
      requiredTab: "upgrades",
      targetName: "Expansion I or Used GPU",
    });

    const focused = selectOpeningRunCue(state, "raise-capacity");
    expect(focused).toMatchObject({
      phase: "fund-investment",
      requiredTab: "upgrades",
      targetName: "Used 12 GB GPU",
    });
  });

  it("has no cue while the finite first-session rail owns the next action", () => {
    const state = createInitialState(22_202);
    expect(selectOpeningRunCue(state)).toBeNull();
  });
});
