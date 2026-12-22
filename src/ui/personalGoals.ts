import {
  calculateMetrics,
  estimateWorkloadOffer,
  getWorkloadQuote,
  projectCareerRoute,
} from "../simulation/engine";
import {
  getWorkload,
  hardware,
  modules,
  pipelineExpansions,
} from "../simulation/catalog";
import { formatCompactCurrency } from "../simulation/currency";
import type { SimulationState } from "../simulation/types";

export const PERSONAL_GOAL_KEY = "goldilocks-personal-goal-v1";

export type PersonalGoalId =
  | `module:${string}`
  | `hardware:${string}`
  | `expansion:${string}`;

export type PersonalGoalKind = "module" | "hardware" | "expansion";

export interface PersonalGoalOption {
  id: PersonalGoalId;
  kind: PersonalGoalKind;
  targetId: string;
  targetName: string;
  cost: number;
  fundedPercent: number;
  remaining: number;
  ready: boolean;
  owned: boolean;
  active: boolean;
  status: string;
  benefit: string;
  tradeoff: string;
  benefitDetail: string;
  tradeoffDetail: string;
  /** Engine task time in minutes at the Worker’s 1× clock. */
  etaMinutes: number | null;
  /** Wall-clock minutes at the currently selected simulation speed. */
  etaWallMinutes: number | null;
  etaLabel: string;
  offlineLabel: string;
}

const DEFAULT_TIME_SPEED = 1;
const SUPPORTED_TIME_SPEEDS = [1, 4, 16, 64] as const;

function safeTimeSpeed(value: number | undefined): number {
  return SUPPORTED_TIME_SPEEDS.includes(
    value as (typeof SUPPORTED_TIME_SPEEDS)[number],
  )
    ? value!
    : DEFAULT_TIME_SPEED;
}

const idFor = (kind: PersonalGoalKind, targetId: string): PersonalGoalId =>
  `${kind}:${targetId}` as PersonalGoalId;

export function isPersonalGoalId(value: unknown): value is PersonalGoalId {
  if (typeof value !== "string") return false;
  const [kind, targetId] = value.split(":");
  if (!targetId) return false;
  if (kind === "module")
    return modules.some(
      (item) => item.id === targetId && item.purchaseCost > 0,
    );
  if (kind === "hardware")
    return hardware.some(
      (item) => item.id === targetId && item.purchaseCost > 0,
    );
  if (kind === "expansion")
    return pipelineExpansions.some((item) => item.id === targetId);
  return false;
}

export function loadPersonalGoal(): PersonalGoalId | null {
  try {
    const value = localStorage.getItem(PERSONAL_GOAL_KEY);
    return isPersonalGoalId(value) ? value : null;
  } catch {
    return null;
  }
}

export function persistPersonalGoal(goal: PersonalGoalId | null): void {
  try {
    if (goal === null) localStorage.removeItem(PERSONAL_GOAL_KEY);
    else localStorage.setItem(PERSONAL_GOAL_KEY, goal);
  } catch {
    // The goal is an advisory UI preference. Storage failure must not touch the save.
  }
}

function estimateEtaMinutes(
  state: SimulationState,
  remaining: number,
): number | null {
  if (remaining <= 0) return 0;
  if (state.jobs.paused) return null;
  const queuedTasks = [
    ...(state.jobs.activeTask ? [state.jobs.activeTask] : []),
    ...(state.jobs.parallelTask ? [state.jobs.parallelTask] : []),
    ...state.jobs.waitingTasks,
  ];
  let forecastState: SimulationState = {
    ...state,
    jobs: {
      ...state.jobs,
      activeTask: null,
      parallelTask: null,
      waitingTasks: [],
      queued: 0,
    },
  };
  let money = state.resources.money;
  let minutes = 0;

  const rememberForecastSettlement = (
    workloadId: string,
    grossQuote: number,
    successProbability: number,
  ) => {
    const workload = getWorkload(workloadId);
    const currentQuote = getWorkloadQuote(forecastState, workloadId).grossQuote;
    forecastState = {
      ...forecastState,
      workloadDemand: forecastState.workloadDemand.map((item) =>
        item.workloadId === workloadId
          ? {
              ...item,
              level: Math.max(
                0,
                item.level - workload.saturationPerSuccess * successProbability,
              ),
              previousQuote: grossQuote || currentQuote,
              successfulCompletions:
                item.successfulCompletions + successProbability,
            }
          : item,
      ),
    };
  };

  const forecastTask = (
    workloadId: string,
    grossQuote: number,
    progress = 0,
  ): number | null => {
    const metrics = calculateMetrics({ ...forecastState, workloadId });
    const offer = estimateWorkloadOffer(metrics, {
      workloadId,
      grossQuote,
      demandPercent: 0,
      trend: "steady",
      reason: "personal goal forecast",
    });
    const successProbability = offer.guaranteedFailure
      ? 0
      : metrics.reliability;
    const expectedNet = offer.expectedNet;
    if (expectedNet <= 0) return null;
    money += expectedNet;
    minutes +=
      Math.max(0, 1 - Math.min(1, Math.max(0, progress))) /
      Math.max(0.05, metrics.throughputPerMinute);
    rememberForecastSettlement(workloadId, grossQuote, successProbability);
    return expectedNet;
  };

  for (const [index, task] of queuedTasks.entries()) {
    if (money >= state.resources.money + remaining) break;
    if (
      forecastTask(
        task.workloadId,
        task.lockedGrossQuote,
        index === 0 ? task.progress : 0,
      ) === null
    )
      return null;
  }

  const workloadId = state.workloadId;
  for (
    let count = 0;
    count < 1000 && money < state.resources.money + remaining;
    count += 1
  ) {
    const quote = getWorkloadQuote(forecastState, workloadId);
    const metrics = calculateMetrics({ ...forecastState, workloadId });
    const offer = estimateWorkloadOffer(metrics, quote);
    if (offer.guaranteedFailure || offer.expectedNet <= 0) return null;
    forecastTask(workloadId, quote.grossQuote);
  }
  if (money < state.resources.money + remaining) return null;
  return Math.ceil(minutes * 10) / 10;
}

function etaLabel(
  state: SimulationState,
  remaining: number,
  etaMinutes: number | null,
  timeSpeed = DEFAULT_TIME_SPEED,
): string {
  if (remaining <= 0) return "READY NOW";
  if (state.jobs.paused) return "PAUSED · resume to fund";
  if (
    state.jobs.activeTask === null &&
    state.jobs.parallelTask == null &&
    state.jobs.waitingTasks.length === 0 &&
    state.jobs.queued === 0
  )
    return "IDLE · queue work to fund";
  if (etaMinutes === null) return "NO SAFE ROUTE NOW";
  const totalMinutes = Math.max(0.1, Math.round(etaMinutes * 10) / 10);
  const wallMinutes = Math.max(0.1, totalMinutes / safeTimeSpeed(timeSpeed));
  const formatDuration = (minutesValue: number) => {
    const hours = Math.floor(minutesValue / 60);
    const minutes = Math.round((minutesValue % 60) * 10) / 10;
    return hours
      ? `${hours}h ${minutes.toFixed(1)}m`
      : `${minutes.toFixed(1)}m`;
  };
  const duration = formatDuration(wallMinutes);
  if (safeTimeSpeed(timeSpeed) !== 1)
    return `≈ ${duration} @${safeTimeSpeed(timeSpeed)}× · ${formatDuration(totalMinutes)} sim expected`;
  return `≈ ${duration} expected · current work`;
}

function offlineLabel(
  state: SimulationState,
  remaining: number,
  availableWindowHours?: number,
): string {
  const policy = state.career.offlinePolicy;
  if (!policy.enabled) return "OFFLINE OFF";
  const windowHours = Math.max(0, availableWindowHours ?? 4);
  if (windowHours < 0.25)
    return `OFFLINE WINDOW · ${windowHours.toFixed(2)}h (insufficient for 0.25h work)`;
  const hours = Number(
    (
      Math.floor(Math.min(policy.maxHours, 4, windowHours) / 0.25) * 0.25
    ).toFixed(2),
  );
  if (hours <= 0) return "OFFLINE WINDOW · 0h";
  const schedulePending = Object.values(state.career.schedule.allocations).some(
    (value) => Number.isFinite(value) && value > 0,
  );
  if (schedulePending) return "OFFLINE DEFERRED · scheduled evening pending";
  const metrics = calculateMetrics({
    ...state,
    workloadId: "interactive-chat",
  });
  const blockReason = (projection: ReturnType<typeof projectCareerRoute>) => {
    if (
      metrics.memoryPressure > 1 ||
      metrics.orderWarnings.includes("no model stage")
    )
      return projection.constraint;
    if (metrics.reliability < policy.minReliability)
      return "reliability below player minimum";
    if (projection.electricityCost > policy.maxElectricityCost)
      return "electricity cap reached";
    if (projection.operatingCost > policy.maxOperatingCost)
      return "operating-cost cap reached";
    if (
      state.resources.money + projection.gross <
      state.career.unpaidCosts + projection.configuredCost
    )
      return "cash reserve would create unpaid cost";
    return null;
  };

  let firstSafe: ReturnType<typeof projectCareerRoute> | null = null;
  let lastSafe: ReturnType<typeof projectCareerRoute> | null = null;
  let required: ReturnType<typeof projectCareerRoute> | null = null;
  let firstBlocked: string | null = null;
  for (let quarter = 1; quarter <= Math.round(hours / 0.25); quarter += 1) {
    const projection = projectCareerRoute(
      state,
      "freelance",
      Number((quarter * 0.25).toFixed(2)),
    );
    const reason = blockReason(projection);
    if (reason) {
      firstBlocked ??= reason;
      continue;
    }
    firstSafe ??= projection;
    lastSafe = projection;
    if (remaining <= 0 || projection.cashChange >= remaining) {
      required = projection;
      break;
    }
  }
  if (!firstSafe)
    return `OFFLINE BLOCKED · ${firstBlocked ?? "no safe quarter-hour window"}`;
  const signedCashChange = (amount: number) =>
    amount >= 0
      ? `+${formatCompactCurrency(amount)}`
      : `−${formatCompactCurrency(Math.abs(amount))}`;
  if (remaining <= 0)
    return `OFFLINE · ${signedCashChange(firstSafe.cashChange)} cash / ${firstSafe.hours.toFixed(2)}h`;
  if (required)
    return `OFFLINE · needs ${required.hours.toFixed(2)}h · ${signedCashChange(required.cashChange)} cash expected`;
  return `OFFLINE · ${signedCashChange(lastSafe?.cashChange ?? 0)} cash expected / ${lastSafe?.hours.toFixed(2) ?? "0.00"}h · insufficient window`;
}

function funding(
  state: SimulationState,
  cost: number,
  owned: boolean,
): Pick<PersonalGoalOption, "fundedPercent" | "remaining" | "ready"> {
  return {
    fundedPercent: owned
      ? 100
      : Math.min(100, (state.resources.money / cost) * 100),
    remaining: owned ? 0 : Math.max(0, cost - state.resources.money),
    ready: owned || state.resources.money >= cost,
  };
}

export function personalGoalOptions(
  state: SimulationState,
  offlineWindowHours?: number,
  selectedGoalId?: PersonalGoalId | null,
  timeSpeed?: number,
): readonly PersonalGoalOption[] {
  const selectedTimeSpeed = safeTimeSpeed(timeSpeed);
  const moduleGoals = modules
    .filter((item) => item.purchaseCost > 0)
    .map((item) => {
      const id = idFor("module", item.id);
      const owned = state.ownedModuleIds.includes(item.id);
      const values = funding(state, item.purchaseCost, owned);
      const selected = selectedGoalId === id;
      const eta = selected ? estimateEtaMinutes(state, values.remaining) : null;
      return {
        id,
        kind: "module" as const,
        targetId: item.id,
        targetName: item.name,
        cost: item.purchaseCost,
        owned,
        active: state.slots.some((slot) => slot.moduleId === item.id),
        status: owned
          ? state.slots.some((slot) => slot.moduleId === item.id)
            ? "ACTIVE"
            : "OWNED · PLACE"
          : values.ready
            ? "READY TO BUY"
            : "SAVING",
        benefit: `${item.throughput}/m · ${Math.round(item.reliability * 100)}% reliable`,
        tradeoff: `${item.memory} GB · ${formatCompactCurrency(item.costPerJob)}/job`,
        benefitDetail: `${item.description} · ${item.throughput}/m · ${Math.round(item.reliability * 100)}% reliability`,
        tradeoffDetail: `${item.memory} GB memory · ${formatCompactCurrency(item.costPerJob)} per job`,
        etaMinutes: eta,
        etaWallMinutes:
          eta === null ? null : Math.ceil((eta / selectedTimeSpeed) * 10) / 10,
        etaLabel: selected
          ? etaLabel(state, values.remaining, eta, selectedTimeSpeed)
          : "SELECT TO PREVIEW ETA",
        offlineLabel: selected
          ? offlineLabel(state, values.remaining, offlineWindowHours)
          : "SELECT TO PREVIEW OFFLINE",
        ...values,
      };
    });
  const hardwareGoals = hardware
    .filter((item) => item.purchaseCost > 0)
    .map((item) => {
      const id = idFor("hardware", item.id);
      const owned = state.ownedHardwareIds.includes(item.id);
      const active = state.hardwareId === item.id;
      const values = funding(state, item.purchaseCost, owned);
      const locked =
        item.availableAfterHour !== undefined &&
        state.resources.timeHours < item.availableAfterHour;
      const selected = selectedGoalId === id;
      const eta =
        selected && !locked
          ? estimateEtaMinutes(state, values.remaining)
          : null;
      return {
        id,
        kind: "hardware" as const,
        targetId: item.id,
        targetName: item.name,
        cost: item.purchaseCost,
        owned,
        active,
        status: locked
          ? `LOCKED · ${item.availableAfterHour}h`
          : active
            ? "EQUIPPED"
            : owned
              ? "OWNED · EQUIP"
              : values.ready
                ? "READY TO BUY"
                : "SAVING",
        benefit: `${item.compute} CU · ${item.memory} GB`,
        tradeoff: `${item.watts} W · ${Math.round(item.reliability * 100)}% reliable`,
        benefitDetail: `${item.description} · ${item.compute} CU · ${item.memory} GB memory`,
        tradeoffDetail: `${item.watts} W · ${Math.round(item.reliability * 100)}% reliability · ${formatCompactCurrency(item.maintenance)} maintenance`,
        etaMinutes: eta,
        etaWallMinutes:
          eta === null ? null : Math.ceil((eta / selectedTimeSpeed) * 10) / 10,
        etaLabel: locked
          ? "LOCKED BY RUN AGE"
          : selected
            ? etaLabel(state, values.remaining, eta, selectedTimeSpeed)
            : "SELECT TO PREVIEW ETA",
        offlineLabel: selected
          ? offlineLabel(state, values.remaining, offlineWindowHours)
          : "SELECT TO PREVIEW OFFLINE",
        ...values,
      };
    });
  const expansion = pipelineExpansions[0]!;
  const expansionId = idFor("expansion", expansion.id);
  const expansionOwned = state.ownedExpansionIds.includes(expansion.id);
  const expansionActive = state.activeExpansionId === expansion.id;
  const expansionValues = funding(
    state,
    expansion.purchaseCost,
    expansionOwned,
  );
  const expansionSelected = selectedGoalId === expansionId;
  const expansionEta = expansionSelected
    ? estimateEtaMinutes(state, expansionValues.remaining)
    : null;
  const expansionGoal: PersonalGoalOption = {
    id: expansionId,
    kind: "expansion",
    targetId: expansion.id,
    targetName: expansion.name,
    cost: expansion.purchaseCost,
    owned: expansionOwned,
    active: expansionActive,
    status: expansionActive
      ? "ACTIVE · 6 POSITIONS"
      : expansionOwned
        ? "OWNED · ACTIVATE"
        : expansionValues.ready
          ? "READY TO BUY"
          : "SAVING",
    benefit: "+3 process positions",
    tradeoff: "memory · latency · reliability · operating cost",
    benefitDetail:
      "Adds three process positions for longer, more flexible pipelines.",
    tradeoffDetail: expansion.tradeoff,
    etaMinutes: expansionEta,
    etaWallMinutes:
      expansionEta === null
        ? null
        : Math.ceil((expansionEta / selectedTimeSpeed) * 10) / 10,
    etaLabel: expansionSelected
      ? etaLabel(
          state,
          expansionValues.remaining,
          expansionEta,
          selectedTimeSpeed,
        )
      : "SELECT TO PREVIEW ETA",
    offlineLabel: expansionSelected
      ? offlineLabel(state, expansionValues.remaining, offlineWindowHours)
      : "SELECT TO PREVIEW OFFLINE",
    ...expansionValues,
  };
  return [...moduleGoals, ...hardwareGoals, expansionGoal];
}

export function personalGoalOption(
  state: SimulationState,
  id: PersonalGoalId | null,
  offlineWindowHours?: number,
  timeSpeed?: number,
): PersonalGoalOption | null {
  return id
    ? (personalGoalOptions(state, offlineWindowHours, id, timeSpeed).find(
        (option) => option.id === id,
      ) ?? null)
    : null;
}
