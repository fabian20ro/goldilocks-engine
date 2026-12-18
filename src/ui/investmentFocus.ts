import { getHardware, getPipelineExpansion } from "../simulation/catalog";
import { formatCompactCurrency } from "../simulation/currency";
import type { SimulationState } from "../simulation/types";

export const INVESTMENT_FOCUS_KEY = "goldilocks-investment-focus-v1";

export type InvestmentFocusId = "expand-pipeline" | "raise-capacity";

export interface InvestmentFocusOption {
  id: InvestmentFocusId;
  targetId: string;
  targetName: string;
  title: string;
  summary: string;
  consequence: string;
  nextAction: string;
  targetCost: number;
  fundedPercent: number;
  remainingCost: number;
  status: string;
  compactStatus: string;
  metric: string;
  compactConsequence: string;
  compactNextAction: string;
  ready: boolean;
  achieved: boolean;
}

const validFocusIds: readonly InvestmentFocusId[] = [
  "expand-pipeline",
  "raise-capacity",
];

export function isInvestmentFocusId(
  value: unknown,
): value is InvestmentFocusId {
  return (
    typeof value === "string" &&
    validFocusIds.includes(value as InvestmentFocusId)
  );
}

export function loadInvestmentFocus(): InvestmentFocusId | null {
  try {
    const value = localStorage.getItem(INVESTMENT_FOCUS_KEY);
    return isInvestmentFocusId(value) ? value : null;
  } catch {
    return null;
  }
}

export function persistInvestmentFocus(focus: InvestmentFocusId | null): void {
  try {
    if (focus === null) localStorage.removeItem(INVESTMENT_FOCUS_KEY);
    else localStorage.setItem(INVESTMENT_FOCUS_KEY, focus);
  } catch {
    // The focus is an advisory UI preference. Storage failure must not affect
    // the simulation save or any command.
  }
}

function funding(
  state: SimulationState,
  cost: number,
  achieved: boolean,
): Pick<
  InvestmentFocusOption,
  "fundedPercent" | "remainingCost" | "ready" | "achieved"
> {
  return {
    fundedPercent: achieved
      ? 100
      : Math.min(100, (state.resources.money / cost) * 100),
    remainingCost: achieved ? 0 : Math.max(0, cost - state.resources.money),
    ready: achieved || state.resources.money >= cost,
    achieved,
  };
}

export function investmentFocusOptions(
  state: SimulationState,
): readonly InvestmentFocusOption[] {
  const expansion = getPipelineExpansion("workstation-expansion-i");
  const gpu = getHardware("used-gpu");
  const expansionAchieved = state.activeExpansionId === expansion.id;
  const expansionOwned = state.ownedExpansionIds.includes(expansion.id);
  const gpuAchieved = state.hardwareId === gpu.id;
  const gpuOwned = state.ownedHardwareIds.includes(gpu.id);

  const expansionFunding = funding(
    state,
    expansion.purchaseCost,
    expansionAchieved,
  );
  const gpuFunding = funding(state, gpu.purchaseCost, gpuAchieved);

  return [
    {
      id: "expand-pipeline",
      targetId: expansion.id,
      targetName: expansion.name,
      title: "Open the next lane",
      summary:
        "Buy Workstation Expansion I and turn one three-stage rail into six usable positions.",
      consequence:
        "More positions unlock longer workloads and configuration flexibility, while each added module increases memory, latency, and operating exposure.",
      nextAction: expansionAchieved
        ? "Fill or bypass Process 4–6, then compare the new topology in Build."
        : expansionOwned
          ? "Activate the owned expansion in Upgrades."
          : `Fund ${formatCompactCurrency(expansionFunding.remainingCost)} more, then buy and activate it in Upgrades.`,
      targetCost: expansion.purchaseCost,
      status: expansionAchieved
        ? "GOAL REACHED · 6 POSITIONS ACTIVE"
        : expansionOwned
          ? "OWNED · READY TO ACTIVATE"
          : expansionFunding.ready
            ? "READY TO BUY"
            : `FUNDING · ${formatCompactCurrency(expansionFunding.remainingCost)} TO GO`,
      compactStatus: expansionAchieved
        ? "ACTIVE"
        : expansionOwned
          ? "OWNED"
          : expansionFunding.ready
            ? "READY"
            : "SAVING",
      metric: "3 → 6 positions",
      compactConsequence:
        "+3 positions · more memory, latency, and failure exposure",
      compactNextAction: expansionAchieved
        ? "Build: fill or bypass Process 4–6"
        : expansionOwned
          ? "Upgrades: activate expansion"
          : expansionFunding.ready
            ? "Buy + activate in Upgrades"
            : `Save ${formatCompactCurrency(expansionFunding.remainingCost)} → buy + activate`,
      ...expansionFunding,
    },
    {
      id: "raise-capacity",
      targetId: gpu.id,
      targetName: gpu.name,
      title: "Raise the compute ceiling",
      summary:
        "Buy the used 12 GB GPU for more compute and memory before taking on heavier work.",
      consequence:
        "The GPU makes compute-heavy workloads and later catalogue unlocks reachable, but adds 170 W, tighter thermal margins, and lower base reliability.",
      nextAction: gpuAchieved
        ? "Keep the GPU equipped while checking heat and reliability in Inspect."
        : gpuOwned
          ? "Equip the owned GPU in Upgrades when the current bottleneck justifies its power cost."
          : gpuFunding.ready
            ? "Buy the GPU in Upgrades, then equip it explicitly."
            : `Fund ${formatCompactCurrency(gpuFunding.remainingCost)} more, then buy and equip it in Upgrades.`,
      targetCost: gpu.purchaseCost,
      status: gpuAchieved
        ? "GOAL REACHED · EQUIPPED"
        : gpuOwned
          ? "OWNED · EQUIP WHEN READY"
          : gpuFunding.ready
            ? "READY TO BUY"
            : `FUNDING · ${formatCompactCurrency(gpuFunding.remainingCost)} TO GO`,
      compactStatus: gpuAchieved
        ? "EQUIPPED"
        : gpuOwned
          ? "OWNED"
          : gpuFunding.ready
            ? "READY"
            : "SAVING",
      metric: `${gpu.compute} CU · ${gpu.memory} GB`,
      compactConsequence: `+compute/memory · ${gpu.watts} W · ${Math.round(gpu.reliability * 100)}% reliability`,
      compactNextAction: gpuAchieved
        ? "Inspect: compare heat + reliability"
        : gpuOwned
          ? "Upgrades: equip GPU"
          : gpuFunding.ready
            ? "Buy + equip in Upgrades"
            : `Save ${formatCompactCurrency(gpuFunding.remainingCost)} → buy + equip`,
      ...gpuFunding,
    },
  ];
}
