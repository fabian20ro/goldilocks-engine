# Verification round 184 — Auto Upgrades accounting recovery

Candidate SHA: `5034396685e9fc99dec9ebe8e77d2621613bad7c`
VERDICT: FAIL

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`
- Branch: `agent/implementation`
- Node: 26.8.0
- Playwright: repository-pinned `@playwright/test` 1.61.1
- Browser cache: `.cache/ms-playwright`
- Candidate SHA was captured before verifier files changed and matched the
  supplied SHA exactly.
- `./scripts/agent-status` parsed successfully before verification.
- `npm ci` completed successfully during the canonical setup lane.

## Commands executed

- `./node_modules/.bin/vitest run --coverage=false src/simulation/autoUpgrades.test.ts src/simulation/autoJobs.test.ts src/simulation/autoRouting.test.ts src/simulation/verifierRound183AutoUpgrades.test.ts` — 39/39 passed.
- `./node_modules/.bin/vitest run --coverage=false src/simulation/verifierRound184AutoUpgrades.test.ts` — 2/4 passed. Two independent malformed-accounting probes reproduce the blocking defects below. The failed-settlement and valid save/restore lifecycle probes passed.
- `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./node_modules/.bin/playwright test tests/e2e/round-183-auto-upgrades.spec.ts --config=playwright.config.ts` — 3/3 passed at 320px, 393px, and enlarged text.
- `npm audit --cache .cache/npm --audit-level=high` — 0 vulnerabilities.
- `npm audit --omit=dev --cache .cache/npm --audit-level=high` — 0 vulnerabilities.
- `npm run build:pages` — passed.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-184-verifier-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415 ./scripts/verify --profile=development` — reached unit, with 609/611 tests passing, then stopped on the two independent failures. Balance, build, production-audit, root browser, and Pages/offline lanes were not reached in this run. The later focused build, audit, and browser commands above passed.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-108 opt-in policy and Auto Jobs prerequisite | Focused automation suite 39/39, Round 183 prerequisite probes pass | Pass for tested unlock path |
| Positive settlement pool accounting and failed-settlement behavior | Independent failed-settlement probe passes; candidate settlement tests pass | Pass for tested lifecycle |
| Strategies, preview, reserve, and explicit ownership handoff | Candidate automation tests and independent portrait journey | Pass in focused checks |
| Malformed or contradictory persisted automation fails closed | Independent Round 184 accounting probes | Fail, V-184-001 and V-184-002 |
| Valid purchase persistence through reload/restore | Independent valid purchase restore probe | Pass |
| Compact Upgrades disclosure, 44px controls, portrait and large-text behavior | Round 183 Playwright journey | Pass, 3/3 |
| Dependency installation and production packaging | `npm ci`, both audits, `npm run build:pages` | Pass |
| Canonical development verification | `./scripts/verify --profile=development` | Blocked by correctable candidate defects at unit stage |

## Findings

### V-184-001 — Persisted spend without a purchase record is accepted

- Severity: High
- Related requirement: D-108 accounting boundary and M7D-SAVE-002
- Expected behavior: A malformed Auto Upgrades rail with nonzero automated
  spend but no recorded purchase must fail closed to the disabled default.
- Actual behavior: A sealed state with `spent=10`, `purchased=0`,
  `lastPurchaseId=null`, and `lastPurchaseKind=null` restores with the spend
  retained and the policy unlocked.
- Reproduction: Run
  `./node_modules/.bin/vitest run --coverage=false src/simulation/verifierRound184AutoUpgrades.test.ts`.
  The first test constructs and seals the state at
  `src/simulation/verifierRound184AutoUpgrades.test.ts`.
- Evidence: The assertion expecting zeroed accounting receives
  `spent=10`, `purchased=0`, `reinvestmentPool=0`, and `unlocked=true`.
- Blocks PASS: Yes. The persisted rail retains an automated capital deduction
  without the exact purchase record required by D-108.

### V-184-002 — Persisted purchase without matching spend is accepted

- Severity: High
- Related requirement: D-108 accounting boundary and M7D-SAVE-002
- Expected behavior: A malformed Auto Upgrades rail with a purchase count and
  purchase identity but zero spend must fail closed to the disabled default.
- Actual behavior: A sealed state with `purchased=1`, `spent=0`,
  `lastPurchaseId="used-gpu"`, and `lastPurchaseKind="hardware"` restores
  with the fabricated purchase count and the policy unlocked.
- Reproduction: Run
  `./node_modules/.bin/vitest run --coverage=false src/simulation/verifierRound184AutoUpgrades.test.ts`.
  The second test constructs and seals the state at
  `src/simulation/verifierRound184AutoUpgrades.test.ts`.
- Evidence: The assertion expecting zeroed accounting receives
  `spent=0`, `purchased=1`, `reinvestmentPool=0`, and `unlocked=true`.
- Blocks PASS: Yes. The persisted rail claims an automated purchase without
  recording its capital cost, breaking the exact purchase/accounting contract.

## Unverified areas

- The canonical development gate did not reach balance, full root browser, or
  Pages/offline after the independent unit failures. Focused build, audit, and
  Auto Upgrades browser checks passed separately.
- WebKit, native accessibility, and performance remain the parked M7B gate
  under D-044.

## Residual risks

- The candidate's spend and purchase fields have no invariant tying zero/nonzero
  values together, so other semantically inconsistent combinations may also
  restore. The two concrete combinations above are sufficient to block PASS.
- The candidate has zero current npm audit findings. The audit database is
  time-sensitive and should be rerun after future dependency changes.
