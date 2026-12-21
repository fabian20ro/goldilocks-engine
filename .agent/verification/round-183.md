# Verification round 183 — Auto Upgrades

Candidate SHA: `1ef6a7798edce1dc16f788b51fac1c1614da8db3`
VERDICT: FAIL

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`
- Branch: `agent/implementation`
- Node: 26.8.0
- Playwright: repository-pinned `@playwright/test` 1.61.1
- Browser cache: `.cache/ms-playwright`
- Candidate SHA was captured before any verifier file changed and matched the
  supplied SHA exactly.
- `./scripts/agent-status` parsed successfully before verification.
- `npm ci` completed successfully.

## Commands executed

- `./node_modules/.bin/vitest run --coverage=false src/simulation/autoUpgrades.test.ts src/simulation/autoJobs.test.ts src/simulation/autoRouting.test.ts` — 35/35 passed.
- `./node_modules/.bin/vitest run --coverage=false src/simulation/verifierRound183AutoUpgrades.test.ts` — 0/2 passed. Both independent probes reproduce blocking defects below.
- `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./node_modules/.bin/playwright test tests/e2e/round-183-auto-upgrades.spec.ts --config=playwright.config.ts` — 3/3 passed after the initial sandbox loopback denial was rerun with host permission.
- `npm audit --omit=dev --audit-level=high --cache .cache/npm` — 0 production vulnerabilities.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-183-verifier-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415 ./scripts/verify --profile=development` — stopped at unit. Existing suite 604/604 passed, independent probes 0/2 passed. Later balance, build, production-audit, root browser, and Pages/offline lanes were not reached in this run.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-108 opt-in Auto Upgrades policy inside the existing Upgrades route | Focused unit suite 5/5 within the 35/35 automation run. Independent browser journey at 320px and 393px | Functional path passes, persistence boundary fails |
| Positive realized settlement profit feeds the configured pool once | Candidate Auto Upgrades tests and focused automation suite | No duplicate accrual observed in focused checks |
| Strategies rank eligible purchases with a visible forecast | Candidate unit test and browser preview at 320/393/large text | Pass in focused checks |
| Reserve protects cash and purchases leave equip/place/activate explicit | Candidate unit test and focused UI checks | Pass in focused checks |
| Malformed or contradictory persisted automation fails closed | Independent Round 183 probes | Fail, V-183-001 and V-183-002 |
| Compact Upgrades disclosure, 44px controls, portrait and large-text behavior | `round-183-auto-upgrades.spec.ts` | 3/3 pass |
| Existing Auto Jobs and Auto Routing regression boundaries | Focused suite | 35/35 pass |
| Canonical development verification | `./scripts/verify --profile=development` | Blocked by correctable candidate defects at unit stage |

## Findings

### V-183-001 — Auto Upgrades watermark bypasses the Auto Jobs prerequisite

- Severity: High
- Related requirement: D-108 ownership/unlock boundary and M7D-SAVE-002
- Expected behavior: Auto Upgrades remains locked and cannot be enabled unless
  the prerequisite Auto Jobs policy is unlocked.
- Actual behavior: A shape-valid state with `autoUpgrades.unlocked=true`,
  `unlockEarnedAtManualCompleted=6`, six manual completions, and an explicitly
  locked `autoJobs` rail returns `autoUpgradesUnlockProgress(...).unlocked ===
  true`. `SET_AUTO_UPGRADES { enabled: true }` then enables the policy.
- Reproduction: Run
  `./node_modules/.bin/vitest run --coverage=false src/simulation/verifierRound183AutoUpgrades.test.ts`.
  The first test constructs and seals the exact state in
  `src/simulation/verifierRound183AutoUpgrades.test.ts`.
- Evidence: The assertion expecting `false` receives `true` at line 37. The
  production function treats the Auto Upgrades watermark as sufficient and does
  not require `autoJobsUnlockProgress(state).unlocked` when the watermark is
  earned.
- Blocks PASS: Yes. This permits an automation policy outside its declared
  prerequisite and can lead to automated capital purchases from a forged or
  stale optional rail.

### V-183-002 — Persisted pool and spend totals are not jointly bounded

- Severity: High
- Related requirement: D-108 accounting boundary and M7D-SAVE-002
- Expected behavior: A restored Auto Upgrades rail rejects or resets when its
  reinvestment pool and historical automated spend together exceed realized
  profit available to the run.
- Actual behavior: A sealed state with `jobs.grossEarned=100`,
  `reinvestmentPool=100`, `spent=100`, and one recorded purchase is accepted by
  `restoreSimulationState`. Both fabricated values remain 100.
- Reproduction: Run
  `./node_modules/.bin/vitest run --coverage=false src/simulation/verifierRound183AutoUpgrades.test.ts`.
  The second test constructs the state, seals it, restores it, and asserts the
  expected fail-closed reset.
- Evidence: The assertion expecting a zeroed rail receives
  `reinvestmentPool=100` at line 70. `isAutoUpgradesStateConsistent` checks each
  value against `jobs.grossEarned` independently but never checks
  `spent + reinvestmentPool` or an equivalent realized-profit ledger bound.
- Blocks PASS: Yes. The persisted accounting rail can preserve more automated
  capital than the run ever realized.

## Unverified areas

- The canonical gate did not reach balance, build, production-audit, full root
  browser, or Pages/offline lanes after the independent unit failures. The
  candidate UI lane and focused automation tests passed separately.
- WebKit, native accessibility, and performance remain the parked M7B gate under
  D-044.

## Residual risks

- A clean full `npm audit` currently reports two high development advisories in
  `jsdom`/`parse5`, while `npm audit --omit=dev --audit-level=high` reports zero
  production vulnerabilities. This dynamic advisory result is separate from
  the two Auto Upgrades defects and was not used to determine the verdict.
- Initial local server and tsx IPC attempts were denied by the sandbox. The
  browser run and canonical command were rerun with host permission and the
  observed candidate defects remained reproducible.
