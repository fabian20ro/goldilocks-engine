import {
  applyCommand,
  autoJobsUnlockProgress,
  createInitialState,
  getSimulationAgeHours,
  tick,
} from "./engine";
import { getModule } from "./catalog";
import type { SimulationCommand, SimulationState } from "./types";
import {
  OPENING_RUN_ELAPSED_SECONDS,
  selectOpeningRunCue,
} from "../ui/openingRun";
import {
  selectOpeningQueuePlan,
  type OpeningQueuePlan,
} from "../ui/openingQueuePlan";

export { OPENING_RUN_ELAPSED_SECONDS } from "../ui/openingRun";
export const OPENING_RUN_SEED = 4;

export type OpeningRunMode = "manual" | "manual-shortcut" | "auto";

export interface OpeningRunJourney {
  seed: number;
  mode: OpeningRunMode;
  elapsedSeconds: number;
  simulationAgeHours: number;
  engineTick: number;
  commandCount: number;
  commandsToFirstPlacement: number;
  explicitQueueCommandsBeforePlacement: number;
  explicitQueueCommandsAfterPlacement: number;
  fundingShortcutCount: number | null;
  fundingShortcutQuoteFirst: number | null;
  fundingShortcutQuoteLast: number | null;
  firstPayoutAtSeconds: number | null;
  firstModulePurchaseAtSeconds: number | null;
  firstModulePlacementAtSeconds: number | null;
  completedJobsAtFirstPlacement: number;
  autoJobsUnlockedAtSeconds: number | null;
  autoJobsEnabledAtSeconds: number | null;
  openingCueAfterModule: {
    phase: string;
    visibleLabel: string;
    requiredTab: string;
  } | null;
  investmentChoiceAtUnlock: {
    phase: string;
    visibleLabel: string;
    requiredTab: string;
  } | null;
  completedJobs: number;
  failedJobs: number;
  autoAccepted: number;
  autoCompleted: number;
  money: number;
  reputation: number;
}

function idle(state: SimulationState): boolean {
  return (
    state.jobs.activeTask === null &&
    state.jobs.parallelTask === null &&
    state.jobs.waitingTasks.length === 0
  );
}

function cueSummary(
  state: SimulationState,
): OpeningRunJourney["openingCueAfterModule"] {
  const cue = selectOpeningRunCue(state);
  return cue
    ? {
        phase: cue.phase,
        visibleLabel: cue.visibleLabel,
        requiredTab: cue.requiredTab,
      }
    : null;
}

/**
 * Reproducible first-15-minute route. `tick(state, 1)` is one elapsed second
 * at the normal 1× clock; the engine's accelerated simulation age is reported
 * separately so pacing evidence never conflates the two timelines.
 */
export function simulateOpeningRun(
  mode: OpeningRunMode,
  seed = OPENING_RUN_SEED,
): OpeningRunJourney {
  const cleaner = getModule("precision-cleaner");
  if (!cleaner) throw new Error("precision-cleaner catalog item is required");

  let state = createInitialState(seed);
  let elapsedSeconds = 0;
  let commandCount = 0;
  let explicitQueueCommandsAfterPlacement = 0;
  let explicitQueueCommandsBeforePlacement = 0;
  let fundingShortcutCount: number | null = null;
  let fundingShortcutQuoteFirst: number | null = null;
  let fundingShortcutQuoteLast: number | null = null;
  let firstPayoutAtSeconds: number | null = null;
  let firstModulePurchaseAtSeconds: number | null = null;
  let firstModulePlacementAtSeconds: number | null = null;
  let autoJobsUnlockedAtSeconds: number | null = null;
  let autoJobsEnabledAtSeconds: number | null = null;
  let commandsToFirstPlacement = 0;
  let completedJobsAtFirstPlacement = 0;
  let openingCueAfterModule: OpeningRunJourney["openingCueAfterModule"] = null;
  let investmentChoiceAtUnlock: OpeningRunJourney["investmentChoiceAtUnlock"] =
    null;

  const issue = (command: SimulationCommand) => {
    state = applyCommand(state, command);
    commandCount += 1;
    if (command.type === "QUEUE_JOBS") {
      if (firstModulePlacementAtSeconds !== null)
        explicitQueueCommandsAfterPlacement += 1;
      else explicitQueueCommandsBeforePlacement += 1;
    }
  };

  const advanceOneSecond = () => {
    state = tick(state, 1);
    elapsedSeconds += 1;
  };

  const settleCurrentTask = () => {
    const settledBefore = state.jobs.completed + state.jobs.failed;
    while (
      state.jobs.completed + state.jobs.failed === settledBefore &&
      elapsedSeconds < OPENING_RUN_ELAPSED_SECONDS
    )
      advanceOneSecond();
    if (firstPayoutAtSeconds === null && state.jobs.completed > 0)
      firstPayoutAtSeconds = elapsedSeconds;
  };

  issue({ type: "QUEUE_JOBS", count: 1 });
  settleCurrentTask();

  while (
    state.resources.money < cleaner.purchaseCost &&
    elapsedSeconds < OPENING_RUN_ELAPSED_SECONDS
  ) {
    if (idle(state)) {
      const fundingPlan: OpeningQueuePlan | null =
        mode === "manual-shortcut" && fundingShortcutCount === null
          ? selectOpeningQueuePlan(state, {
              id: cleaner.id,
              name: cleaner.name,
              kind: "module",
              cost: cleaner.purchaseCost,
            })
          : null;
      if (fundingPlan) {
        fundingShortcutCount = fundingPlan.count;
        fundingShortcutQuoteFirst = fundingPlan.quoteFirst;
        fundingShortcutQuoteLast = fundingPlan.quoteLast;
        issue({ type: "QUEUE_JOBS", count: fundingPlan.count });
      } else issue({ type: "QUEUE_JOBS", count: 1 });
    }
    settleCurrentTask();
  }

  if (state.resources.money < cleaner.purchaseCost)
    throw new Error("Opening route did not fund the first module");

  issue({ type: "BUY_MODULE", moduleId: cleaner.id });
  firstModulePurchaseAtSeconds = elapsedSeconds;
  issue({ type: "PLACE_MODULE", moduleId: cleaner.id, slotId: "prepare" });
  firstModulePlacementAtSeconds = elapsedSeconds;
  commandsToFirstPlacement = commandCount;
  completedJobsAtFirstPlacement = state.jobs.completed;
  openingCueAfterModule = cueSummary(state);

  while (
    state.jobs.completed < 3 &&
    elapsedSeconds < OPENING_RUN_ELAPSED_SECONDS
  ) {
    if (idle(state)) issue({ type: "QUEUE_JOBS", count: 1 });
    settleCurrentTask();
  }

  if (autoJobsUnlockProgress(state).unlocked) {
    autoJobsUnlockedAtSeconds = elapsedSeconds;
    investmentChoiceAtUnlock = cueSummary(state);
  }

  if (mode === "auto") {
    if (autoJobsUnlockedAtSeconds === null)
      throw new Error("Auto route reached the clock without its unlock gate");
    issue({
      type: "SET_AUTO_JOBS",
      enabled: true,
      minMarginPercent: 0,
      reserveCash: 0,
    });
    if (state.autoJobs?.enabled) autoJobsEnabledAtSeconds = elapsedSeconds;
  }

  while (elapsedSeconds < OPENING_RUN_ELAPSED_SECONDS) {
    if (mode !== "auto" && idle(state)) issue({ type: "QUEUE_JOBS", count: 1 });
    advanceOneSecond();
  }

  return {
    seed,
    mode,
    elapsedSeconds,
    simulationAgeHours: getSimulationAgeHours(state),
    engineTick: state.tick,
    commandCount,
    commandsToFirstPlacement,
    explicitQueueCommandsBeforePlacement,
    explicitQueueCommandsAfterPlacement,
    fundingShortcutCount,
    fundingShortcutQuoteFirst,
    fundingShortcutQuoteLast,
    firstPayoutAtSeconds,
    firstModulePurchaseAtSeconds,
    firstModulePlacementAtSeconds,
    completedJobsAtFirstPlacement,
    autoJobsUnlockedAtSeconds,
    autoJobsEnabledAtSeconds,
    openingCueAfterModule,
    investmentChoiceAtUnlock,
    completedJobs: state.jobs.completed,
    failedJobs: state.jobs.failed,
    autoAccepted: state.autoJobs?.accepted ?? 0,
    autoCompleted: state.autoJobs?.completed ?? 0,
    money: state.resources.money,
    reputation: state.resources.reputation,
  };
}

export function runOpeningRunBalance(): {
  manual: OpeningRunJourney;
  optimized: OpeningRunJourney;
  auto: OpeningRunJourney;
} {
  return {
    manual: simulateOpeningRun("manual"),
    optimized: simulateOpeningRun("manual-shortcut"),
    auto: simulateOpeningRun("auto"),
  };
}
