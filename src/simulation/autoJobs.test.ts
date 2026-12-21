import { describe, expect, it } from "vitest";
import {
  applyCommand,
  autoJobsOfferPreview,
  createEstablishedScenarioState,
  createInitialAutoJobsState,
  restoreSimulationState,
  restoreSimulationStateWithReport,
  sealSimulationState,
  tick,
} from "./engine";
import type { SimulationState } from "./types";

function unlockedState(seed = 175_001): SimulationState {
  const state = createEstablishedScenarioState(seed);
  return sealSimulationState({
    ...state,
    jobs: { ...state.jobs, completed: 3 },
    resources: { ...state.resources, money: 20, reputation: 0.2 },
    autoJobs: {
      ...createInitialAutoJobsState(),
      minMarginPercent: 0,
      reserveCash: 1,
    },
  });
}

function arm(state: SimulationState, overrides: Record<string, unknown> = {}) {
  return applyCommand(state, {
    type: "SET_AUTO_JOBS",
    enabled: true,
    minMarginPercent: 0,
    reserveCash: 1,
    ...overrides,
  } as never);
}

describe("Auto Jobs", () => {
  it("stays locked until meaningful manual progression and previews before opt-in", () => {
    const locked = createEstablishedScenarioState(175_002);
    expect(autoJobsOfferPreview(locked).offer).toBeNull();
    const rejected = applyCommand(locked, {
      type: "SET_AUTO_JOBS",
      enabled: true,
    });
    expect(rejected.autoJobs?.enabled).toBe(false);
    expect(rejected.autoJobs?.lastStopReason).toBe("locked");

    const ready = unlockedState();
    expect(ready.autoJobs?.enabled).toBe(false);
    expect(autoJobsOfferPreview(ready).offer).not.toBeNull();
  });

  it("accepts one deterministic safe offer online with a locked quote", () => {
    const armed = arm(unlockedState());
    const preview = autoJobsOfferPreview(armed);
    expect(preview.offer).not.toBeNull();
    const running = tick(armed, 0.5);
    expect(running.autoJobs?.accepted).toBe(1);
    expect(running.jobs.activeTask?.source).toBe("auto");
    expect(running.jobs.activeTask?.lockedGrossQuote).toBe(
      preview.offer?.quote.grossQuote,
    );
    expect(running.ledger.at(-1)?.message).toMatch(/Auto Jobs accepted/i);
  });

  it("keeps manual active work ahead of automatic acceptance", () => {
    let state = unlockedState(175_003);
    state = applyCommand(state, { type: "QUEUE_JOBS", count: 1 });
    state = arm(state);
    const next = tick(state, 0.5);
    expect(next.autoJobs?.accepted).toBe(0);
    expect(next.jobs.activeTask?.source ?? "manual").toBe("manual");
    expect(autoJobsOfferPreview(next).reason).toMatch(
      /Manual task has priority/i,
    );
  });

  it("honours margin and reserve boundaries, then recovers when the rule is lowered", () => {
    let state = arm(unlockedState(175_004), {
      minMarginPercent: 100,
      reserveCash: 1,
    });
    expect(autoJobsOfferPreview(state).offer).toBeNull();
    state = tick(state, 0.5);
    expect(state.autoJobs?.accepted).toBe(0);
    state = arm(state, { minMarginPercent: 0, reserveCash: 1000 });
    expect(autoJobsOfferPreview(state).offer).toBeNull();
    state = arm(state, { reserveCash: 1 });
    state = tick(state, 0.5);
    expect(state.autoJobs?.accepted).toBe(1);
  });

  it("does not accept while paused or after disabling, and clearing auto work stops restart", () => {
    let state = arm(unlockedState(175_005));
    state = applyCommand(state, { type: "TOGGLE_PAUSE" });
    state = tick(state, 0.5);
    expect(state.autoJobs?.accepted).toBe(0);
    state = applyCommand(state, { type: "TOGGLE_PAUSE" });
    state = tick(state, 0.5);
    expect(state.autoJobs?.accepted).toBe(1);
    state = applyCommand(state, { type: "SET_AUTO_JOBS", enabled: false });
    const acceptedBefore = state.autoJobs?.accepted;
    state = tick(state, 0.5);
    expect(state.autoJobs?.accepted).toBe(acceptedBefore);

    const waiting = sealSimulationState({
      ...unlockedState(175_006),
      autoJobs: { ...createInitialAutoJobsState(), enabled: true },
      jobs: {
        ...unlockedState(175_006).jobs,
        queued: 1,
        waitingTasks: [
          {
            id: "auto-waiting",
            workloadId: "interactive-chat",
            lockedGrossQuote: 1,
            acceptedAtTick: 0,
            progress: 0,
            source: "auto",
          },
        ],
        nextTaskSequence: 2,
      },
    });
    const cleared = applyCommand(waiting, { type: "CLEAR_WAITING_TASKS" });
    expect(cleared.jobs.queued).toBe(0);
    expect(cleared.autoJobs?.enabled).toBe(false);
  });

  it("keeps the stop control unlocked after the reputation gate has been earned", () => {
    let state = arm(unlockedState(175_010));
    expect(state.autoJobs?.unlocked).toBe(true);
    state = sealSimulationState({
      ...state,
      resources: { ...state.resources, reputation: 0 },
    });
    expect(
      applyCommand(state, { type: "SET_AUTO_JOBS", enabled: false }).autoJobs,
    ).toMatchObject({
      unlocked: true,
      enabled: false,
    });
  });

  it("stops safely after an automatic failure and attributes realized accounting", () => {
    let state = arm(unlockedState(175_007));
    state = tick(state, 0.5);
    expect(state.jobs.activeTask?.source).toBe("auto");
    state = sealSimulationState({
      ...state,
      slots: state.slots.map((slot) =>
        slot.slotId === "runtime" ? { ...slot, moduleId: null } : slot,
      ),
    });
    const failed = tick(state, 60);
    expect(failed.autoJobs?.failed).toBe(1);
    expect(failed.autoJobs?.enabled).toBe(false);
    expect(failed.autoJobs?.lastStopReason).toBe("failed-task");
    const afterFailureTick = tick(failed, 1);
    expect(afterFailureTick.autoJobs?.failed).toBe(1);
    expect(afterFailureTick.autoJobs?.lastStopReason).toBe("failed-task");
    expect(afterFailureTick.autoJobs?.enabled).toBe(false);
    expect(
      failed.ledger.some((event) => event.automationSource === "auto-jobs"),
    ).toBe(true);
    expect(failed.autoJobs?.netChange).toBeLessThanOrEqual(0);
  });

  it("persists policy and recovers a malformed policy without trusting it", () => {
    const armed = arm(unlockedState(175_008), {
      minMarginPercent: 35,
      reserveCash: 2.5,
      preferredWorkloadId: "interactive-chat",
    });
    const restored = restoreSimulationState(
      JSON.parse(JSON.stringify(armed)),
      armed.seed,
    );
    expect(restored.autoJobs).toMatchObject({
      enabled: true,
      minMarginPercent: 35,
      reserveCash: 2.5,
      preferredWorkloadId: "interactive-chat",
    });
    const malformed = sealSimulationState({
      ...armed,
      autoJobs: {
        ...armed.autoJobs!,
        minMarginPercent: Number.NaN,
      },
    });
    const recovered = restoreSimulationState(malformed, armed.seed);
    expect(recovered.autoJobs?.enabled).toBe(false);
    expect(recovered.autoJobs?.lastStopReason).toBe("locked");
    expect(recovered.migration.steps).toContain("schema-v7-auto-jobs-added");

    const impossibleEnabledPolicy = sealSimulationState({
      ...createEstablishedScenarioState(175_011),
      autoJobs: {
        ...createInitialAutoJobsState(),
        enabled: true,
      },
    });
    const safelyDisabled = restoreSimulationState(
      impossibleEnabledPolicy,
      armed.seed,
    );
    expect(safelyDisabled.autoJobs?.enabled).toBe(false);
    expect(safelyDisabled.autoJobs?.unlocked).toBe(false);
  });

  it("rejects forged accounting even when the totals would otherwise unlock", () => {
    const base = createEstablishedScenarioState(175_012);
    const forged = sealSimulationState({
      ...base,
      jobs: { ...base.jobs, completed: 3 },
      resources: { ...base.resources, money: 20, reputation: 0 },
      autoJobs: {
        ...createInitialAutoJobsState(),
        manualCompleted: 3,
        completed: 1,
        unlocked: true,
        enabled: true,
        unlockEarnedAtManualCompleted: 3,
        minMarginPercent: 0,
      },
    });
    const restored = restoreSimulationState(forged, forged.seed);
    expect(restored.autoJobs).toMatchObject({
      unlocked: false,
      enabled: false,
      lastStopReason: "locked",
    });
    expect(autoJobsOfferPreview(restored).offer).toBeNull();
    expect(tick(restored, 1).autoJobs?.accepted).toBe(0);
    expect(
      applyCommand(restored, {
        type: "SET_AUTO_JOBS",
        enabled: true,
      }).autoJobs?.enabled,
    ).toBe(false);
  });

  it("normalizes the legacy rail without a recovery reset", () => {
    const base = createEstablishedScenarioState(175_013);
    const legacyPolicy = { ...createInitialAutoJobsState(), unlocked: true };
    delete (legacyPolicy as Partial<typeof legacyPolicy>).manualCompleted;
    delete (legacyPolicy as Partial<typeof legacyPolicy>)
      .unlockEarnedAtManualCompleted;
    const legacy = sealSimulationState({
      ...base,
      jobs: { ...base.jobs, completed: 3 },
      resources: { ...base.resources, money: 20, reputation: 0 },
      autoJobs: legacyPolicy,
    } as never);
    const restored = restoreSimulationStateWithReport(legacy, legacy.seed);
    expect(restored.state.autoJobs).toMatchObject({
      unlocked: true,
      enabled: false,
      manualCompleted: 3,
      unlockEarnedAtManualCompleted: 3,
    });
    expect(restored.recovery.disposition).toBe("none");
  });

  it("keeps manual settlements out of automatic counters and rejects stale auto provenance", () => {
    let manual = applyCommand(unlockedState(175_014), {
      type: "SET_AUTO_JOBS",
      enabled: false,
      minMarginPercent: 0,
      reserveCash: 1,
    });
    manual = applyCommand(manual, { type: "QUEUE_JOBS", count: 1 });
    manual = sealSimulationState({ ...manual, rngState: 1 });
    let completed = manual;
    for (let index = 0; index < 5; index += 1) completed = tick(completed, 60);
    expect(completed.jobs.completed).toBe(manual.jobs.completed + 1);
    expect(completed.autoJobs?.manualCompleted).toBe(
      manual.autoJobs!.manualCompleted + 1,
    );
    expect(completed.autoJobs?.completed).toBe(manual.autoJobs?.completed);
    expect(completed.autoJobs?.failed).toBe(manual.autoJobs?.failed);
    expect(completed.autoJobs?.grossEarned).toBe(manual.autoJobs?.grossEarned);
    expect(completed.autoJobs?.operatingCostsPaid).toBe(
      manual.autoJobs?.operatingCostsPaid,
    );

    let automatic = arm(unlockedState(175_015));
    automatic = tick(automatic, 0.5);
    expect(automatic.jobs.activeTask?.source).toBe("auto");
    const stale = sealSimulationState({
      ...automatic,
      autoJobs: { ...automatic.autoJobs!, accepted: 0 },
    });
    const restored = restoreSimulationState(stale, stale.seed);
    expect(restored.jobs.activeTask).toBeNull();
    expect(restored.autoJobs?.accepted).toBe(0);
    expect(restored.autoJobs?.enabled).toBe(false);
  });

  it("never turns the offline policy into automatic freelance tasks", () => {
    let state = arm(unlockedState(175_009));
    state = applyCommand(state, {
      type: "SET_OFFLINE_POLICY",
      enabled: true,
      maxHours: 0.25,
      maxElectricityCost: 1,
      maxOperatingCost: 1,
      minReliability: 0.7,
    });
    const acceptedBefore = state.autoJobs?.accepted;
    const offline = applyCommand(state, {
      type: "APPLY_OFFLINE_POLICY",
      requestedHours: 0.25,
    });
    expect(offline.autoJobs?.accepted).toBe(acceptedBefore);
    expect(
      offline.ledger.some((event) => event.automationSource === "auto-jobs"),
    ).toBe(false);
  });
});
