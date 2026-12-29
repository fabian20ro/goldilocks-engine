import { validateUpgradeEconomy } from "./upgradeBalance";

let failures = 0;
let worstModule = 0;
let worstRig = 0;
let maxAttempts = 0;
const firstSeed = -10_000;
const lastSeed = 10_000;
const totalSeeds = lastSeed - firstSeed + 1;
for (let seed = -10_000; seed <= 10_000; seed += 1) {
  const result = validateUpgradeEconomy(seed);
  worstModule = Math.max(worstModule, result.moduleAffordableAtSuccess);
  worstRig = Math.max(worstRig, result.rigAffordableAtSuccess);
  maxAttempts = Math.max(maxAttempts, result.attempts);
  if (
    !result.valid ||
    !result.purchaseDeductedOnce ||
    result.moduleAffordableAtSuccess > 5 ||
    result.rigAffordableAtSuccess > 15
  )
    failures += 1;
  const completed = seed - firstSeed + 1;
  if (completed % 1_000 === 0 || completed === totalSeeds)
    process.stderr.write(
      `[balance:upgrades] ${completed}/${totalSeeds} seeds checked\n`,
    );
}

console.log(
  JSON.stringify(
    {
      seeds: 20_001,
      failures,
      worstModuleAffordableAtSuccessfulJob: worstModule,
      worstRigAffordableAtSuccessfulJob: worstRig,
      maximumAttemptsToFifteenSuccesses: maxAttempts,
    },
    null,
    2,
  ),
);

if (failures > 0) process.exitCode = 1;
