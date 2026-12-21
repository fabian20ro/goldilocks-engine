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

describe("round 175 Auto Jobs independent integrity", () => {
  it("does not trust an unlocked policy before the manual gate", () => {
    const base = createEstablishedScenarioState(175901);
    const forged = sealSimulationState({
      ...base,
      autoJobs: {
        ...createInitialAutoJobsState(),
        unlocked: true,
        enabled: true,
        minMarginPercent: 0,
        reserveCash: 0,
      },
    });
    const restored = restoreSimulationState(forged, forged.seed);
    expect(restored.autoJobs?.unlocked).toBe(false);
    expect(restored.autoJobs?.enabled).toBe(false);
    expect(autoJobsOfferPreview(restored).offer).toBeNull();
    expect(tick(restored, 1).autoJobs?.accepted).toBe(0);
  });

  it("keeps an earned unlock after reputation later falls", () => {
    const base = createEstablishedScenarioState(175902);
    const earned = sealSimulationState({
      ...base,
      jobs: { ...base.jobs, completed: 3 },
      resources: { ...base.resources, reputation: 0.2 },
      autoJobs: { ...createInitialAutoJobsState(), unlocked: true },
    });
    const armed = applyCommand(earned, {
      type: "SET_AUTO_JOBS",
      enabled: true,
      minMarginPercent: 0,
      reserveCash: 1,
    });
    const later = sealSimulationState({
      ...armed,
      resources: { ...armed.resources, reputation: 0 },
    });
    const restored = restoreSimulationState(later, later.seed);
    expect(restored.autoJobs?.unlocked).toBe(true);
    expect(
      applyCommand(restored, { type: "SET_AUTO_JOBS", enabled: false })
        .autoJobs,
    ).toMatchObject({ unlocked: true, enabled: false });
  });
});
