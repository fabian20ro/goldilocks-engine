# Verification round 187 — Auto Upgrades accounting provenance

Candidate SHA: `fea6eed697b3b5df1b103fc1da34bc6cc59b5680`
VERDICT: FAIL

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`
- Branch: `agent/implementation`
- Node: `26.8.0`
- Playwright: repository-pinned `@playwright/test` 1.61.1
- Browser cache: `.cache/ms-playwright`
- Candidate SHA matched the supplied SHA before verifier files changed.
- Worktree was clean at candidate capture.
- `./scripts/agent-status` parsed successfully.

## Scope and checklist

The independent checklist covered D-108's online opt-in policy, Auto Jobs
prerequisite, positive realized-profit pool accounting, reserve and purchase
boundaries, Worker-only ownership provenance, safe restore, and compact Upgrades
presentation. The M7D save boundary requires malformed or semantically
inconsistent optional automation state to fail closed without preserving
fabricated capital or attribution.

## Commands executed and results

- `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` — exact SHA
  matched and candidate was clean at capture.
- Focused existing automation suite with Auto Upgrades, Auto Jobs, Auto Routing,
  and rounds 183–186 — 50/50 passed.
- Independent probes
  `./node_modules/.bin/vitest run --coverage=false
  src/simulation/verifierRound187AutoUpgrades.test.ts` — 0/2 passed. Both
  blocking defects below reproduced.
- `./node_modules/.bin/prettier --check
  src/simulation/verifierRound187AutoUpgrades.test.ts` — passed after formatting.
- `npm run lint -- --no-warn-ignored` — passed.
- `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./node_modules/.bin/playwright
  test tests/e2e/round-183-auto-upgrades.spec.ts --config=playwright.config.ts`
  — first sandboxed loopback launch was denied with `EPERM`; the scoped
  host-authorized rerun passed 3/3 at 320px, 393px, and enlarged text.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-187-canonical
  npm_config_cache="$PWD/.cache/npm"
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415
  ./scripts/verify --profile=development` — catalog, setup, format, lint,
  typecheck, and 619 pre-existing unit tests passed. The unit lane stopped at
  the two independent failures, with 619/621 total tests passing. Balance,
  build, production audit, full root browser, and Pages/offline lanes were not
  reached in this run. Setup reported zero npm vulnerabilities.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-108 opt-in policy, unlock gate, strategies, preview, reserve, and explicit ownership handoff | Existing focused suite 50/50; independent portrait journey 3/3 | Pass in tested valid paths |
| Positive realized settlement net feeds the pool once | Existing Auto Upgrades tests | Pass in tested valid paths |
| Persisted pool and spend remain bounded by realized profit | Independent Round 187 probe | Fail, V-187-001 |
| Worker-only capital purchase provenance survives restore | Independent Round 187 probe and prior rounds | Fail, V-187-002 |
| Future/malformed/rollover automation records fail closed | Rounds 183–186 focused suites | Pass in tested paths |
| Compact Upgrades disclosure at 320px, 393px, and enlarged text | `round-183-auto-upgrades.spec.ts` | Pass, 3/3 |
| Canonical development verification | `./scripts/verify --profile=development` | Stops at correctable unit defects |

## Findings

### V-187-001 — Reinvestment pool is bounded by gross payout instead of realized net

- Severity: High
- Related requirement: D-108 accounting boundary and M7D-SAVE-002
- Expected behavior: A persisted reinvestment pool must be backed by positive
  realized settlement net. A run with `$100` cumulative gross payout and `$100`
  cumulative operating cost has zero realized net and cannot restore a `$50`
  Auto Upgrades pool.
- Actual behavior: Restore accepts the sealed state with
  `grossEarned=100`, `operatingCostsPaid=100`, `reinvestmentPool=50`,
  `spent=0`, and an enabled/unlocked Auto Upgrades policy.
- Exact reproduction: run
  `./node_modules/.bin/vitest run --coverage=false
  src/simulation/verifierRound187AutoUpgrades.test.ts` and inspect the first
  probe. It expects the disabled zeroed fallback and receives the enabled pool.
- Concrete evidence: The candidate consistency check bounds
  `spent + reinvestmentPool` against `state.jobs.grossEarned`, while the Worker
  accrues the pool from positive realized net. It does not subtract cumulative
  operating costs at restore.
- Blocks PASS: Yes. A save can preserve capital the Worker could never have
  accumulated.

### V-187-002 — Copied Worker markers can attribute manual spending

- Severity: High
- Related requirement: D-108 ownership/provenance boundary and M7D-SAVE-002
- Expected behavior: A manual `BUY_MODULE`, `BUY_HARDWARE`, or
  `BUY_EXPANSION` remains manual after save/restore. Copying an Auto Upgrades
  source marker and exact Worker notice must not turn it into automated history.
- Actual behavior: Restore accepts a manual `precision-cleaner` purchase after
  the test adds `capitalPurchaseSource="auto-upgrades"`, appends the exact Auto
  Upgrades info notice, and records the matching purchase history. The restored
  policy reports `purchased=1` and the purchase cost in `spent`.
- Exact reproduction: run
  `./node_modules/.bin/vitest run --coverage=false
  src/simulation/verifierRound187AutoUpgrades.test.ts` and inspect the second
  probe. It expects zero automated purchases and receives one.
- Concrete evidence: Restore validates the typed source marker, message, item,
  cost, adjacent notice, and ownership, but has no immutable relation proving
  that the capital event was emitted by the Worker path rather than a manual
  command with copied fields.
- Blocks PASS: Yes. The save boundary can misattribute player spending to the
  automated policy.

## Unverified areas

- The canonical development gate did not reach balance, build, production audit,
  full root browser, or Pages/offline after the independent unit failures.
- WebKit, native accessibility, and performance remain the parked M7B gate under
  D-044.

## Residual risks

- The valid Auto Upgrades path and portrait layout passed, but restore still
  accepts fabricated net accounting and copied provenance.
- A repair should derive or retain a durable positive-net accounting bound and
  establish provenance that a manual capital command cannot reproduce at restore.
- The npm audit database is time-sensitive even though this setup reported zero
  vulnerabilities.
