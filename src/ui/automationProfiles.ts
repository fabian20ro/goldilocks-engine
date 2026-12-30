import {
  applyCommand,
  createInitialAutoJobsState,
  createInitialAutoRoutingState,
} from "../simulation/engine";
import { findWorkload } from "../simulation/catalog";
import { findResearchProject } from "../simulation/researchCatalog";
import type { SimulationCommand, SimulationState } from "../simulation/types";

export const AUTOMATION_PROFILE_STORAGE_KEY =
  "goldilocks-automation-profile-v1";

export type AutomationProfileId =
  | "cash-flow"
  | "growth"
  | "reputation"
  | "research"
  | "custom";

export interface AutomationProfileSelection {
  id: AutomationProfileId;
  custom: AutomationProfileOverrides;
}

export interface AutomationProfileOverrides {
  minMarginPercent: number;
  reserveCash: number;
  investmentPercent: number;
  spendingCap: number;
  maxRisk: number;
}

export interface AutomationProfilePreset {
  id: AutomationProfileId;
  label: string;
  title: string;
  summary: string;
  tradeoff: string;
  researchProgress: string;
}

export interface AutomationProfilePlan {
  id: AutomationProfileId;
  minMarginPercent: number;
  autoJobsEnabled: boolean;
  routingEnabled: boolean;
  routingStrategy: "profit-per-hour" | "reliability" | "resource-use";
  autoUpgradesEnabled: boolean;
  investmentPercent: number;
  upgradeStrategy: "performance" | "efficiency" | "return-on-investment";
  spendingCap: number;
  reserveCash: number;
  maxRetries: number;
  maxRisk: number;
  minEvaluationCoverage: number;
  preferredWorkloadId: string | null;
  priorityMetric: string;
  researchProgress: string;
  researchComputeAllocation: number | null;
}

export interface OfflineStrategyForecast {
  hours: number;
  appliedHours: number;
  completedJobs: number;
  failedJobs: number;
  gross: number;
  totalSpend: number;
  operatingCost: number;
  switchingCost: number;
  upgradeSpend: number;
  net: number;
  cashChange: number;
  reputationChange: number;
  reputationPerJob: number;
  jobsDelta: number;
  researchProjectId: string | null;
  researchProgressHours: number;
  researchTargetHours: number | null;
  researchCompletedProjects: number;
  researchProgress: string;
  stoppedReason: string;
  deferredDecisions: readonly string[];
  error?: string;
}

export const AUTOMATION_PROFILES: readonly AutomationProfilePreset[] = [
  {
    id: "cash-flow",
    label: "Cash Flow",
    title: "Cash Flow",
    summary: "Accept safe profitable work and protect liquid runway.",
    tradeoff: "No automatic reinvestment. Growth waits for your review.",
    researchProgress: "Research stays manual",
  },
  {
    id: "growth",
    label: "Growth",
    title: "Growth",
    summary: "Feed profitable work into Auto Upgrades for faster scaling.",
    tradeoff: "More cash is tied up in ownership and less stays liquid.",
    researchProgress: "Research stays manual",
  },
  {
    id: "reputation",
    label: "Reputation",
    title: "Reputation",
    summary: "Choose safer work and keep a larger reserve for reliability.",
    tradeoff: "Safer contracts usually produce less short-term net cash.",
    researchProgress: "Research stays manual",
  },
  {
    id: "research",
    label: "Research",
    title: "Research funding",
    summary:
      "Protect a research budget; an already active team can make real progress.",
    tradeoff:
      "Active projects get full research compute; starting, funding, and interpreting stay manual.",
    researchProgress:
      "Active project progress uses 100% research compute; project decisions stay manual",
  },
  {
    id: "custom",
    label: "Custom",
    title: "Custom policy",
    summary: "Tune margin, reserve, reinvestment, spend, and risk yourself.",
    tradeoff: "You own the outcome and every safety tradeoff.",
    researchProgress: "Research stays manual",
  },
] as const;

export const DEFAULT_AUTOMATION_PROFILE_OVERRIDES: AutomationProfileOverrides =
  {
    minMarginPercent: 20,
    reserveCash: 3,
    investmentPercent: 35,
    spendingCap: 10,
    maxRisk: 0.18,
  };

const PROFILE_IDS = new Set<AutomationProfileId>(
  AUTOMATION_PROFILES.map((profile) => profile.id),
);

function finiteNumber(value: unknown, fallback: number): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function normalizeOverrides(
  value: Partial<AutomationProfileOverrides> | null | undefined,
): AutomationProfileOverrides {
  return {
    minMarginPercent: Math.round(
      clamp(
        finiteNumber(
          value?.minMarginPercent,
          DEFAULT_AUTOMATION_PROFILE_OVERRIDES.minMarginPercent,
        ),
        0,
        100,
      ),
    ),
    reserveCash: Number(
      clamp(
        finiteNumber(
          value?.reserveCash,
          DEFAULT_AUTOMATION_PROFILE_OVERRIDES.reserveCash,
        ),
        0,
        1000,
      ).toFixed(2),
    ),
    investmentPercent: Math.round(
      clamp(
        finiteNumber(
          value?.investmentPercent,
          DEFAULT_AUTOMATION_PROFILE_OVERRIDES.investmentPercent,
        ),
        0,
        100,
      ),
    ),
    spendingCap: Number(
      clamp(
        finiteNumber(
          value?.spendingCap,
          DEFAULT_AUTOMATION_PROFILE_OVERRIDES.spendingCap,
        ),
        0,
        100,
      ).toFixed(2),
    ),
    maxRisk: Number(
      clamp(
        finiteNumber(
          value?.maxRisk,
          DEFAULT_AUTOMATION_PROFILE_OVERRIDES.maxRisk,
        ),
        0,
        1,
      ).toFixed(3),
    ),
  };
}

function currentPreferredWorkloadId(state: SimulationState): string | null {
  return state.autoJobs?.preferredWorkloadId ?? null;
}

function reputationPriorityWorkloadId(state: SimulationState): string | null {
  const candidates = state.unlockedWorkloadIds
    .map((id) => findWorkload(id))
    .filter((workload): workload is NonNullable<typeof workload> =>
      Boolean(workload),
    );
  candidates.sort(
    (left, right) =>
      right.rewardReputation - left.rewardReputation ||
      right.rewardMoney - left.rewardMoney ||
      left.id.localeCompare(right.id),
  );
  return candidates[0]?.id ?? state.workloadId ?? null;
}

function researchProgressLabel(
  before: SimulationState,
  after: SimulationState,
): {
  projectId: string | null;
  progressHours: number;
  targetHours: number | null;
  completedProjects: number;
  text: string;
} {
  const active = before.research.activeProject;
  if (!active)
    return {
      projectId: null,
      progressHours: 0,
      targetHours: null,
      completedProjects: 0,
      text: "No active project · start and staff Research manually",
    };
  const project = findResearchProject(active.projectId);
  const name = project?.name ?? active.projectId;
  const afterActive = after.research.activeProject;
  const completed = after.research.frontier.completedProjectIds.includes(
    active.projectId,
  );
  if (!afterActive || afterActive.projectId !== active.projectId || completed) {
    return {
      projectId: active.projectId,
      progressHours: Math.max(
        0,
        active.expectedDurationHours - active.elapsedHours,
      ),
      targetHours: active.expectedDurationHours,
      completedProjects: completed ? 1 : 0,
      text: `${name}: complete · interpret the outcome manually`,
    };
  }
  const progressHours = Math.max(
    0,
    afterActive.elapsedHours - active.elapsedHours,
  );
  const teamLabel = before.research.teamMemberIds.length
    ? `${afterActive.elapsedHours.toFixed(2)}/${afterActive.expectedDurationHours.toFixed(2)}h`
    : "team inactive";
  return {
    projectId: active.projectId,
    progressHours,
    targetHours: active.expectedDurationHours,
    completedProjects: 0,
    text: `${name}: ${teamLabel} (+${progressHours.toFixed(2)}h) · start/interpret manually`,
  };
}

export function isAutomationProfileId(
  value: unknown,
): value is AutomationProfileId {
  return (
    typeof value === "string" && PROFILE_IDS.has(value as AutomationProfileId)
  );
}

export function profilePreset(
  id: AutomationProfileId,
): AutomationProfilePreset {
  return AUTOMATION_PROFILES.find((profile) => profile.id === id)!;
}

export function loadAutomationProfile(): AutomationProfileSelection {
  try {
    const raw = localStorage.getItem(AUTOMATION_PROFILE_STORAGE_KEY);
    if (!raw)
      return { id: "cash-flow", custom: DEFAULT_AUTOMATION_PROFILE_OVERRIDES };
    const value = JSON.parse(raw) as {
      id?: unknown;
      custom?: Partial<AutomationProfileOverrides>;
    };
    return {
      id: isAutomationProfileId(value.id) ? value.id : "cash-flow",
      custom: normalizeOverrides(value.custom),
    };
  } catch {
    return { id: "cash-flow", custom: DEFAULT_AUTOMATION_PROFILE_OVERRIDES };
  }
}

export function persistAutomationProfile(
  selection: AutomationProfileSelection,
): void {
  try {
    localStorage.setItem(
      AUTOMATION_PROFILE_STORAGE_KEY,
      JSON.stringify({
        id: selection.id,
        custom: normalizeOverrides(selection.custom),
      }),
    );
  } catch {
    // The preference is advisory UI state. A storage failure never changes the run.
  }
}

export function automationProfilePlan(
  state: SimulationState,
  selection: AutomationProfileSelection,
): AutomationProfilePlan {
  const custom = normalizeOverrides(selection.custom);
  const unlocked = Boolean(state.autoJobs?.unlocked);
  const upgradesUnlocked = Boolean(state.autoUpgrades?.unlocked);
  const presets = state.autoRouting?.presets ?? [];
  const preferredWorkloadId =
    selection.id === "reputation"
      ? reputationPriorityWorkloadId(state)
      : currentPreferredWorkloadId(state);
  const priorityMetric =
    selection.id === "cash-flow"
      ? "Net cash / hour"
      : selection.id === "growth"
        ? "Throughput gain / spend"
        : selection.id === "reputation"
          ? "Reputation / completed contract"
          : selection.id === "research"
            ? "Active project progress / manual start"
            : "Your configured margin / reserve";
  switch (selection.id) {
    case "cash-flow":
      return {
        id: selection.id,
        minMarginPercent: 10,
        autoJobsEnabled: unlocked,
        routingEnabled: unlocked && presets.length > 0,
        routingStrategy: "profit-per-hour",
        autoUpgradesEnabled: false,
        investmentPercent: 0,
        upgradeStrategy: "return-on-investment",
        spendingCap: 8,
        reserveCash: 2,
        maxRetries: 1,
        maxRisk: 0.2,
        minEvaluationCoverage: 0,
        preferredWorkloadId,
        priorityMetric,
        researchProgress: profilePreset(selection.id).researchProgress,
        researchComputeAllocation: null,
      };
    case "growth":
      return {
        id: selection.id,
        minMarginPercent: 0,
        autoJobsEnabled: unlocked,
        routingEnabled: unlocked && presets.length > 0,
        routingStrategy: "resource-use",
        autoUpgradesEnabled: upgradesUnlocked,
        investmentPercent: 80,
        upgradeStrategy: "performance",
        spendingCap: 30,
        reserveCash: 3,
        maxRetries: 1,
        maxRisk: 0.24,
        minEvaluationCoverage: 0,
        preferredWorkloadId,
        priorityMetric,
        researchProgress: profilePreset(selection.id).researchProgress,
        researchComputeAllocation: null,
      };
    case "reputation":
      return {
        id: selection.id,
        minMarginPercent: 30,
        autoJobsEnabled: unlocked,
        routingEnabled: unlocked && presets.length > 0,
        routingStrategy: "reliability",
        autoUpgradesEnabled: upgradesUnlocked,
        investmentPercent: 20,
        upgradeStrategy: "efficiency",
        spendingCap: 15,
        reserveCash: 5,
        maxRetries: 0,
        maxRisk: 0.08,
        minEvaluationCoverage: 0.25,
        preferredWorkloadId,
        priorityMetric,
        researchProgress: profilePreset(selection.id).researchProgress,
        researchComputeAllocation: null,
      };
    case "research":
      return {
        id: selection.id,
        minMarginPercent: 35,
        autoJobsEnabled: unlocked,
        routingEnabled: false,
        routingStrategy: "reliability",
        autoUpgradesEnabled: false,
        investmentPercent: 0,
        upgradeStrategy: "efficiency",
        spendingCap: 6,
        reserveCash: 6,
        maxRetries: 0,
        maxRisk: 0.1,
        minEvaluationCoverage: 0.5,
        preferredWorkloadId,
        priorityMetric,
        researchProgress: profilePreset(selection.id).researchProgress,
        researchComputeAllocation: 100,
      };
    case "custom":
      return {
        id: selection.id,
        minMarginPercent: custom.minMarginPercent,
        autoJobsEnabled: unlocked,
        routingEnabled: unlocked && presets.length > 0,
        routingStrategy: "profit-per-hour",
        autoUpgradesEnabled: upgradesUnlocked,
        investmentPercent: custom.investmentPercent,
        upgradeStrategy: "return-on-investment",
        spendingCap: custom.spendingCap,
        reserveCash: custom.reserveCash,
        maxRetries: 1,
        maxRisk: custom.maxRisk,
        minEvaluationCoverage: 0,
        preferredWorkloadId,
        priorityMetric,
        researchProgress: profilePreset(selection.id).researchProgress,
        researchComputeAllocation: null,
      };
  }
}

export function automationProfileCommands(
  state: SimulationState,
  selection: AutomationProfileSelection,
): readonly SimulationCommand[] {
  const plan = automationProfilePlan(state, selection);
  const jobs = state.autoJobs ?? createInitialAutoJobsState();
  const routing = state.autoRouting ?? createInitialAutoRoutingState();
  const commands: SimulationCommand[] = [
    {
      type: "SET_AUTO_JOBS",
      enabled: plan.autoJobsEnabled,
      minMarginPercent: plan.minMarginPercent,
      reserveCash: plan.reserveCash,
      preferredWorkloadId: plan.preferredWorkloadId ?? jobs.preferredWorkloadId,
    },
    {
      type: "SET_AUTO_ROUTING",
      enabled: plan.routingEnabled,
      strategy: plan.routingStrategy,
      presets: routing.presets,
    },
    {
      type: "SET_AUTO_UPGRADES",
      enabled: plan.autoUpgradesEnabled,
      investmentPercent: plan.investmentPercent,
      reserveCash: plan.reserveCash,
      strategy: plan.upgradeStrategy,
    },
    {
      type: "SET_OFFLINE_AUTOMATION",
      enabled: true,
      maxHours: 8,
      spendingCap: plan.spendingCap,
      maxRetries: plan.maxRetries,
      maxRisk: plan.maxRisk,
      minEvaluationCoverage: plan.minEvaluationCoverage,
      reserveCash: plan.reserveCash,
    },
  ];
  if (plan.researchComputeAllocation !== null)
    commands.push({
      type: "SET_RESEARCH_COMPUTE_ALLOCATION",
      percent: plan.researchComputeAllocation,
    });
  return commands;
}

function cloneState(state: SimulationState): SimulationState {
  return JSON.parse(JSON.stringify(state)) as SimulationState;
}

export function forecastOfflineStrategy(
  state: SimulationState,
  selection: AutomationProfileSelection,
  hours: number,
): OfflineStrategyForecast {
  const boundedHours = Math.min(8, Math.max(1, hours));
  const beforeMoney = state.resources.money;
  const beforeReputation = state.resources.reputation;
  const beforeJobs = state.jobs.completed;
  try {
    let projected = cloneState(state);
    // APPLY_OFFLINE_AUTOMATION must produce a fresh report. Clearing an older
    // report on the isolated preview prevents a malformed/failed command from
    // being presented as a new forecast.
    if (projected.career.offlineAutomation)
      projected = {
        ...projected,
        career: {
          ...projected.career,
          offlineAutomation: {
            ...projected.career.offlineAutomation,
            lastReport: null,
          },
        },
      };
    for (const command of automationProfileCommands(projected, selection)) {
      projected = applyCommand(projected, command);
    }
    projected = applyCommand(projected, {
      type: "APPLY_OFFLINE_AUTOMATION",
      requestedHours: boundedHours,
    });
    const report = projected.career.offlineAutomation?.lastReport;
    if (!report) {
      return emptyForecast(boundedHours, "No offline report was produced.");
    }
    const net = report.gross - report.totalSpend;
    const research = researchProgressLabel(state, projected);
    const completedJobs = Math.max(0, report.completedJobs);
    const reputationChange = projected.resources.reputation - beforeReputation;
    return {
      hours: boundedHours,
      appliedHours: report.appliedHours,
      completedJobs: report.completedJobs,
      failedJobs: report.failedJobs,
      gross: report.gross,
      totalSpend: report.totalSpend,
      operatingCost: report.operatingCost,
      switchingCost: report.switchingCost,
      upgradeSpend: report.upgradeSpend,
      net,
      cashChange: projected.resources.money - beforeMoney,
      reputationChange,
      reputationPerJob:
        completedJobs > 0 ? reputationChange / completedJobs : 0,
      jobsDelta: projected.jobs.completed - beforeJobs,
      researchProjectId: research.projectId,
      researchProgressHours: research.progressHours,
      researchTargetHours: research.targetHours,
      researchCompletedProjects: research.completedProjects,
      researchProgress:
        selection.id === "research"
          ? research.text
          : automationProfilePlan(state, selection).researchProgress,
      stoppedReason: report.stoppedReason,
      deferredDecisions: report.deferredDecisions,
    };
  } catch (error) {
    return emptyForecast(
      boundedHours,
      error instanceof Error ? error.message : "Forecast unavailable.",
    );
  }
}

function emptyForecast(hours: number, error: string): OfflineStrategyForecast {
  return {
    hours,
    appliedHours: 0,
    completedJobs: 0,
    failedJobs: 0,
    gross: 0,
    totalSpend: 0,
    operatingCost: 0,
    switchingCost: 0,
    upgradeSpend: 0,
    net: 0,
    cashChange: 0,
    reputationChange: 0,
    reputationPerJob: 0,
    jobsDelta: 0,
    researchProjectId: null,
    researchProgressHours: 0,
    researchTargetHours: null,
    researchCompletedProjects: 0,
    researchProgress: "Forecast unavailable",
    stoppedReason: "forecast unavailable",
    deferredDecisions: [],
    error,
  };
}

export function forecastOfflineStrategies(
  state: SimulationState,
  selection: AutomationProfileSelection,
): readonly OfflineStrategyForecast[] {
  return [1, 4, 8].map((hours) =>
    forecastOfflineStrategy(state, selection, hours),
  );
}

export function automationProfileMatchesState(
  state: SimulationState,
  selection: AutomationProfileSelection,
): boolean {
  const plan = automationProfilePlan(state, selection);
  const jobs = state.autoJobs;
  const routing = state.autoRouting;
  const upgrades = state.autoUpgrades;
  const offline = state.career.offlineAutomation;
  const same = (left: number | undefined, right: number) =>
    left !== undefined && Math.abs(left - right) <= 0.000_001;
  return Boolean(
    jobs &&
      jobs.enabled === plan.autoJobsEnabled &&
      same(jobs.minMarginPercent, plan.minMarginPercent) &&
      same(jobs.reserveCash, plan.reserveCash) &&
      jobs.preferredWorkloadId === plan.preferredWorkloadId &&
      routing &&
      routing.enabled === plan.routingEnabled &&
      routing.strategy === plan.routingStrategy &&
      upgrades &&
      upgrades.enabled === plan.autoUpgradesEnabled &&
      same(upgrades.investmentPercent, plan.investmentPercent) &&
      same(upgrades.reserveCash, plan.reserveCash) &&
      upgrades.strategy === plan.upgradeStrategy &&
      offline &&
      offline.enabled &&
      same(offline.maxHours, 8) &&
      same(offline.spendingCap, plan.spendingCap) &&
      same(offline.maxRetries, plan.maxRetries) &&
      same(offline.maxRisk, plan.maxRisk) &&
      same(offline.minEvaluationCoverage, plan.minEvaluationCoverage) &&
      same(offline.reserveCash, plan.reserveCash) &&
      (plan.researchComputeAllocation === null ||
        same(state.research.computeAllocation, plan.researchComputeAllocation)),
  );
}
