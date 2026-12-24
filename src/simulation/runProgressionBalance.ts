import { validateProgressionEconomy } from "./progressionBalance";

let failures = 0;
let earliestExpansion = Number.POSITIVE_INFINITY;
let latestExpansion = 0;
let earliestFullCatalogue = Number.POSITIVE_INFINITY;
let latestFullCatalogue = 0;
let earliestModuleSuccess = Number.POSITIVE_INFINITY;
let latestModuleSuccess = 0;
let earliestModuleHour = Number.POSITIVE_INFINITY;
let latestModuleHour = 0;
let earliestRigSuccess = Number.POSITIVE_INFINITY;
let latestRigSuccess = 0;
let earliestRigHour = Number.POSITIVE_INFINITY;
let latestRigHour = 0;
let lowestStarterRouteNet = Number.POSITIVE_INFINITY;
let highestBatchRouteNet = Number.NEGATIVE_INFINITY;
let highestLongDocumentRouteNet = Number.NEGATIVE_INFINITY;
let firstModuleCost = 0;
let lowestBatchQuoteAfterBurst = Number.POSITIVE_INFINITY;
let highestBatchQuoteAfterBurst = Number.NEGATIVE_INFINITY;
let lowestBatchQuoteAfterRecovery = Number.POSITIVE_INFINITY;
let highestBatchQuoteAfterRecovery = Number.NEGATIVE_INFINITY;
const failedSeeds: Array<{ seed: number; reasons: string[] }> = [];
const FIRST_SEED = -20;
const LAST_SEED = 20;

for (let seed = FIRST_SEED; seed <= LAST_SEED; seed += 1) {
  const result = validateProgressionEconomy(seed);
  firstModuleCost = result.firstModuleCost;
  earliestExpansion = Math.min(earliestExpansion, result.expansionHour);
  latestExpansion = Math.max(latestExpansion, result.expansionHour);
  earliestFullCatalogue = Math.min(
    earliestFullCatalogue,
    result.fullCatalogueHour,
  );
  latestFullCatalogue = Math.max(latestFullCatalogue, result.fullCatalogueHour);
  earliestModuleSuccess = Math.min(
    earliestModuleSuccess,
    result.firstModuleSuccess,
  );
  latestModuleSuccess = Math.max(
    latestModuleSuccess,
    result.firstModuleSuccess,
  );
  earliestModuleHour = Math.min(earliestModuleHour, result.firstModuleHour);
  latestModuleHour = Math.max(latestModuleHour, result.firstModuleHour);
  earliestRigSuccess = Math.min(earliestRigSuccess, result.firstRigSuccess);
  latestRigSuccess = Math.max(latestRigSuccess, result.firstRigSuccess);
  earliestRigHour = Math.min(earliestRigHour, result.firstRigHour);
  latestRigHour = Math.max(latestRigHour, result.firstRigHour);
  lowestStarterRouteNet = Math.min(
    lowestStarterRouteNet,
    result.starterRouteNet,
  );
  highestBatchRouteNet = Math.max(highestBatchRouteNet, result.batchRouteNet);
  highestLongDocumentRouteNet = Math.max(
    highestLongDocumentRouteNet,
    result.longDocumentRouteNet,
  );
  lowestBatchQuoteAfterBurst = Math.min(
    lowestBatchQuoteAfterBurst,
    result.batchQuoteAfterBurst,
  );
  highestBatchQuoteAfterBurst = Math.max(
    highestBatchQuoteAfterBurst,
    result.batchQuoteAfterBurst,
  );
  lowestBatchQuoteAfterRecovery = Math.min(
    lowestBatchQuoteAfterRecovery,
    result.batchQuoteAfterOneHourRecovery,
  );
  highestBatchQuoteAfterRecovery = Math.max(
    highestBatchQuoteAfterRecovery,
    result.batchQuoteAfterOneHourRecovery,
  );
  const reasons = [
    !result.valid && "invalid-state",
    !result.noIdleMoney && "idle-money",
    !result.singleWorkloadEventuallyNonpositive && "single-workload-farming",
    !result.rotationRestoresProfit && "rotation-unprofitable",
    !result.dispatchRotationFaster && "dispatch-rotation-not-faster",
    !result.dispatchRotationPreservesMarketValue &&
      "dispatch-rotation-loses-market-value",
    result.firstModuleSuccess > 5 && "module-after-five-successes",
    result.firstRigSuccess > 15 && "rig-after-fifteen-successes",
    (result.expansionHour < 8 || result.expansionHour > 16) &&
      `expansion-at-${result.expansionHour.toFixed(2)}h`,
    (result.fullCatalogueHour < 24 || result.fullCatalogueHour > 72) &&
      `catalogue-at-${result.fullCatalogueHour.toFixed(2)}h`,
  ].filter((reason): reason is string => typeof reason === "string");
  if (reasons.length > 0) {
    failures += 1;
    failedSeeds.push({ seed, reasons });
  }
}

console.log(
  JSON.stringify(
    {
      seeds: LAST_SEED - FIRST_SEED + 1,
      failures,
      expansionHours: { earliest: earliestExpansion, latest: latestExpansion },
      fullCatalogueHours: {
        earliest: earliestFullCatalogue,
        latest: latestFullCatalogue,
      },
      firstMeaningfulModule: {
        cost: firstModuleCost,
        successfulJobs: {
          earliest: earliestModuleSuccess,
          latest: latestModuleSuccess,
        },
        hours: { earliest: earliestModuleHour, latest: latestModuleHour },
      },
      firstHardware: {
        successfulJobs: {
          earliest: earliestRigSuccess,
          latest: latestRigSuccess,
        },
        hours: { earliest: earliestRigHour, latest: latestRigHour },
      },
      strategyNetAtFreshDemand: {
        starterInteractiveChatFloor: lowestStarterRouteNet,
        batchClassificationPeak: highestBatchRouteNet,
        longDocumentPeak: highestLongDocumentRouteNet,
      },
      batchRotationRecovery: {
        afterBurst: {
          earliest: lowestBatchQuoteAfterBurst,
          latest: highestBatchQuoteAfterBurst,
        },
        afterOneHour: {
          earliest: lowestBatchQuoteAfterRecovery,
          latest: highestBatchQuoteAfterRecovery,
        },
      },
      failedSeeds,
    },
    null,
    2,
  ),
);

if (failures > 0) process.exitCode = 1;
