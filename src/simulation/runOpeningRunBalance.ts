import {
  OPENING_RUN_ELAPSED_SECONDS,
  OPENING_RUN_SEED,
  runOpeningRunBalance,
} from "./openingRunBalance";

const result = runOpeningRunBalance();
const output = {
  clock: {
    elapsedSeconds: OPENING_RUN_ELAPSED_SECONDS,
    seed: OPENING_RUN_SEED,
    note: "tick(state, 1) is one elapsed second at 1×; simulated age is reported separately.",
  },
  measured: {
    firstPayoutSeconds: result.manual.firstPayoutAtSeconds,
    firstPlacementSeconds: result.manual.firstModulePlacementAtSeconds,
    completedJobsAtFirstPlacement: result.manual.completedJobsAtFirstPlacement,
    investmentChoiceSeconds: result.manual.autoJobsUnlockedAtSeconds,
    manualExplicitQueueCommandsAfterPlacement:
      result.manual.explicitQueueCommandsAfterPlacement,
    manualFundingQueueCommands:
      result.manual.explicitQueueCommandsBeforePlacement,
    optimizedFundingQueueCommands:
      result.optimized.explicitQueueCommandsBeforePlacement,
    fundingQueueCommandReduction:
      result.manual.explicitQueueCommandsBeforePlacement -
      result.optimized.explicitQueueCommandsBeforePlacement,
    optimizedLockedQuoteRange: [
      result.optimized.fundingShortcutQuoteFirst,
      result.optimized.fundingShortcutQuoteLast,
    ],
    autoExplicitQueueCommandsAfterPlacement:
      result.auto.explicitQueueCommandsAfterPlacement,
    explicitQueueCommandReduction:
      result.manual.explicitQueueCommandsAfterPlacement -
      result.auto.explicitQueueCommandsAfterPlacement,
  },
  manual: result.manual,
  optimized: result.optimized,
  auto: result.auto,
};

console.log(JSON.stringify(output, null, 2));

const checks = [
  result.manual.elapsedSeconds === OPENING_RUN_ELAPSED_SECONDS,
  result.auto.elapsedSeconds === OPENING_RUN_ELAPSED_SECONDS,
  result.manual.firstPayoutAtSeconds !== null,
  result.auto.firstPayoutAtSeconds !== null,
  result.manual.firstModulePlacementAtSeconds !== null,
  result.optimized.firstModulePlacementAtSeconds !== null,
  result.optimized.fundingShortcutCount !== null,
  result.optimized.explicitQueueCommandsBeforePlacement <
    result.manual.explicitQueueCommandsBeforePlacement,
  result.auto.firstModulePlacementAtSeconds !== null,
  result.manual.investmentChoiceAtUnlock?.phase === "choose-investment",
  result.auto.investmentChoiceAtUnlock?.phase === "choose-investment",
  result.auto.autoJobsEnabledAtSeconds !== null,
  result.auto.autoCompleted > 0,
];

if (checks.some((check) => !check)) process.exitCode = 1;
