import { afterEach, describe, expect, it, vi } from "vitest";
import {
  applyCommand,
  createEstablishedScenarioState,
  researchProgressHoursForElapsedSeconds,
  sealSimulationState,
  sealSaveRecord,
} from "../simulation/engine";
import {
  AUTOMATION_PROFILES,
  automationProfileCommands,
  automationProfileMatchesState,
  automationProfilePlan,
  forecastOfflineStrategy,
  forecastOfflineStrategies,
  loadAutomationProfile,
  type AutomationProfileSelection,
} from "./automationProfiles";

function established() {
  const state = createEstablishedScenarioState(268_001);
  return sealSimulationState({
    ...state,
    jobs: { ...state.jobs, completed: 8 },
    resources: { ...state.resources, money: 80, reputation: 0.6 },
    autoJobs: {
      ...state.autoJobs!,
      unlocked: true,
      manualCompleted: 8,
      unlockEarnedAtManualCompleted: 8,
    },
    autoUpgrades: {
      ...state.autoUpgrades!,
      unlocked: true,
      manualCompleted: 8,
      unlockEarnedAtManualCompleted: 8,
    },
  });
}

function selection(
  id: AutomationProfileSelection["id"],
): AutomationProfileSelection {
  return {
    id,
    custom: {
      minMarginPercent: 20,
      reserveCash: 3,
      investmentPercent: 35,
      spendingCap: 10,
      maxRisk: 0.18,
    },
  };
}

describe("Automation Profiles and Offline Strategy Forecast", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });
  it("defines all four named policies plus a configurable custom policy", () => {
    expect(AUTOMATION_PROFILES.map((profile) => profile.id)).toEqual([
      "cash-flow",
      "growth",
      "reputation",
      "research",
      "custom",
    ]);
    const state = established();
    expect(automationProfilePlan(state, selection("growth"))).toMatchObject({
      autoUpgradesEnabled: true,
      investmentPercent: 80,
      spendingCap: 30,
    });
    expect(automationProfilePlan(state, selection("research"))).toMatchObject({
      autoUpgradesEnabled: false,
      priorityMetric: "Active project progress / manual start",
      researchComputeAllocation: 100,
    });
    expect(automationProfilePlan(state, selection("reputation"))).toMatchObject(
      {
        routingStrategy: "reliability",
        priorityMetric: "Reputation / completed contract",
      },
    );
  });

  it("uses the real offline command path while leaving the source snapshot untouched", () => {
    const state = established();
    const before = JSON.stringify(state);
    const forecasts = forecastOfflineStrategies(state, selection("cash-flow"));
    expect(forecasts).toHaveLength(3);
    expect(forecasts.map((item) => item.hours)).toEqual([1, 4, 8]);
    expect(JSON.stringify(state)).toBe(before);
    expect(forecasts.every((item) => item.appliedHours <= item.hours)).toBe(
      true,
    );
    const comparison = AUTOMATION_PROFILES.map((profile) =>
      forecastOfflineStrategy(
        state,
        { id: profile.id, custom: selection("custom").custom },
        4,
      ),
    );
    expect(comparison).toHaveLength(5);
    expect(comparison.every((item) => item.hours === 4)).toBe(true);
    expect(
      new Set(
        comparison.map((item) => String(item.net) + "|" + item.stoppedReason),
      ).size,
    ).toBeGreaterThan(1);
    expect(JSON.stringify(state)).toBe(before);
  });

  it("does not reuse a stale offline report in a preview", () => {
    const armed = applyCommand(established(), {
      type: "SET_OFFLINE_AUTOMATION",
      enabled: true,
      maxHours: 8,
      spendingCap: 10,
      maxRetries: 1,
      maxRisk: 0.2,
      minEvaluationCoverage: 0,
      reserveCash: 2,
    });
    const returned = applyCommand(armed, {
      type: "APPLY_OFFLINE_AUTOMATION",
      requestedHours: 1,
    });
    const staleReport = returned.career.offlineAutomation?.lastReport;
    expect(staleReport).not.toBeNull();
    if (!staleReport) return;
    const stale = {
      ...returned,
      career: {
        ...returned.career,
        offlineAutomation: {
          ...returned.career.offlineAutomation!,
          lastReport: { ...staleReport, stoppedReason: "STALE REPORT" },
        },
      },
    };
    const forecast = forecastOfflineStrategy(stale, selection("cash-flow"), 1);
    expect(forecast.stoppedReason).not.toBe("STALE REPORT");
  });

  it("reports real active research progress while keeping project decisions manual", () => {
    let researchScenario = established();
    for (const command of [
      { type: "SET_RESEARCH_GOAL", text: "Test context" } as const,
      {
        type: "INSPECT_RESEARCH_PROJECT",
        projectId: "context-reconstruction",
      } as const,
      { type: "RECRUIT_RESEARCHER", researcherId: "mira-voss" } as const,
      { type: "SET_RESEARCH_TEAM", researcherIds: ["mira-voss"] } as const,
      { type: "START_RESEARCH", projectId: "context-reconstruction" } as const,
      { type: "RUN_PRIVATE_EVALUATION" } as const,
      { type: "RUN_PRIVATE_EVALUATION" } as const,
    ])
      researchScenario = applyCommand(researchScenario, command);
    const forecast = forecastOfflineStrategy(
      researchScenario,
      selection("research"),
      1,
    );
    expect(forecast.researchProjectId).toBe("context-reconstruction");
    expect(forecast.researchProgressHours).toBeGreaterThan(0);
    expect(forecast.researchProgress).toContain("manual");
    const researchApplied = automationProfileCommands(
      researchScenario,
      selection("research"),
    ).reduce(applyCommand, researchScenario);
    expect(researchApplied.research.computeAllocation).toBe(100);
    expect(
      researchProgressHoursForElapsedSeconds(
        { research: researchApplied.research },
        3600,
      ),
    ).toBeGreaterThan(
      researchProgressHoursForElapsedSeconds(
        { research: researchScenario.research },
        3600,
      ),
    );
  });

  it("profiles generate only existing explicit rail commands", () => {
    const commands = automationProfileCommands(
      established(),
      selection("growth"),
    );
    expect(commands.map((command) => command.type)).toEqual([
      "SET_AUTO_JOBS",
      "SET_AUTO_ROUTING",
      "SET_AUTO_UPGRADES",
      "SET_OFFLINE_AUTOMATION",
    ]);
    expect(
      automationProfileCommands(established(), selection("research")).at(-1),
    ).toEqual({ type: "SET_RESEARCH_COMPUTE_ALLOCATION", percent: 100 });
    expect(
      commands.some((command) => command.type === "APPLY_OFFLINE_AUTOMATION"),
    ).toBe(false);
    const applied = commands.reduce(applyCommand, established());
    expect(applied.resources.money).toBe(80);
    expect(applied.tick).toBe(established().tick);
    expect(automationProfileMatchesState(applied, selection("growth"))).toBe(
      true,
    );
    const researchApplied = automationProfileCommands(
      established(),
      selection("research"),
    ).reduce(applyCommand, established());
    expect(researchApplied.research.computeAllocation).toBe(100);
    expect(
      automationProfileMatchesState(researchApplied, selection("research")),
    ).toBe(true);
  });

  it("fails closed when the advisory preference is malformed", () => {
    const storage = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (key: string) => storage.get(key) ?? null,
      setItem: (key: string, value: string) => storage.set(key, value),
      removeItem: (key: string) => storage.delete(key),
    });
    localStorage.setItem("goldilocks-automation-profile-v1", "{broken");
    expect(loadAutomationProfile()).toMatchObject({ id: "cash-flow" });
    localStorage.setItem(
      "goldilocks-automation-profile-v1",
      JSON.stringify({ id: "unknown", custom: { maxRisk: Number.NaN } }),
    );
    expect(loadAutomationProfile()).toMatchObject({ id: "cash-flow" });
    localStorage.removeItem("goldilocks-automation-profile-v1");
  });

  it("serializes established saves without touching the simulation save contract", () => {
    const state = established();
    const sealed = sealSaveRecord(state as unknown as Record<string, unknown>);
    expect(sealed).toHaveProperty("schemaVersion");
    expect(sealed).not.toHaveProperty("automationProfile");
  });
});
