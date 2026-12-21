import { describe, expect, it } from "vitest";
import {
  applyCommand,
  autoJobsOfferPreview,
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  restoreSimulationState,
  sealSimulationState,
  tick,
} from "./engine";

describe("round 176 Auto Jobs independent integrity", () => {
  it("rejects an unlocked bit without manual provenance", () => {
    const base = createEstablishedScenarioState(176001);
    const forged = sealSimulationState({
      ...base,
      resources: { ...base.resources, money: 20, reputation: 0 },
      autoJobs: {
        ...createInitialAutoJobsState(),
        unlocked: true,
        enabled: true,
      },
    });
    const restored = restoreSimulationState(forged, forged.seed);
    expect(restored.autoJobs?.unlocked).toBe(false);
    expect(restored.autoJobs?.enabled).toBe(false);
    expect(autoJobsOfferPreview(restored).offer).toBeNull();
    expect(tick(restored, 1).autoJobs?.accepted).toBe(0);
  });
  it("rejects a watermark beyond corroborated manual progression", () => {
    const base = createEstablishedScenarioState(176002);
    const forged = sealSimulationState({
      ...base,
      jobs: { ...base.jobs, completed: 3 },
      resources: { ...base.resources, money: 20, reputation: 0 },
      autoJobs: {
        ...createInitialAutoJobsState(),
        manualCompleted: 3,
        unlocked: true,
        enabled: true,
        unlockEarnedAtManualCompleted: 4,
      },
    });
    const restored = restoreSimulationState(forged, forged.seed);
    expect(restored.autoJobs?.unlocked).toBe(false);
    expect(restored.autoJobs?.enabled).toBe(false);
    expect(autoJobsOfferPreview(restored).offer).toBeNull();
    expect(
      applyCommand(restored, { type: "SET_AUTO_JOBS", enabled: true }).autoJobs
        ?.enabled,
    ).toBe(false);
  });
});
