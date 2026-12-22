# Verification round 186 — Auto Upgrades ledger provenance

Candidate SHA: `92e111896f852095a210a509681a75541005843b`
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

- `./node_modules/.bin/vitest run --coverage=false src/simulation/autoUpgrades.test.ts src/simulation/verifierRound183AutoUpgrades.test.ts src/simulation/verifierRound184AutoUpgrades.test.ts src/simulation/verifierRound185AutoUpgrades.test.ts src/simulation/autoJobs.test.ts src/simulation/autoRouting.test.ts` — 48/48 passed.
- `./node_modules/.bin/vitest run --coverage=false src/simulation/verifierRound186AutoUpgrades.test.ts` — 0/2 passed. Both independent probes reproduce the blocking defects below.
- `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./node_modules/.bin/playwright test tests/e2e/round-183-auto-upgrades.spec.ts --config=playwright.config.ts` — 3/3 passed at 320px, 393px, and enlarged text after the initial sandbox loopback denial was rerun with host permission.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-186-canonical npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415 ./scripts/verify --profile=development` — catalog, setup, format, lint, and typecheck passed. Unit stopped at 617/619 tests because the two independent probes failed. Balance, build, production audit, full root browser, and Pages/offline lanes were not reached in this run.
- `npm audit --omit=dev --audit-level=high --cache .cache/npm` — 0 production vulnerabilities during focused setup.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-108 opt-in policy, unlock gate, strategies, preview, reserve, and explicit ownership handoff | Focused automation suite 48/48; independent portrait journey 3/3 | Pass in tested valid paths |
| Positive settlement feeds the pool once and failed settlement does not buy | Candidate and Round 184 lifecycle tests | Pass in tested paths |
| Durable purchase history survives valid save/restore and bounded ledger rollover | Candidate purchase-history tests; Round 185 valid-history probe | Pass in tested valid paths |
| Future, malformed, and cross-feature persisted automation fails closed | Independent Round 186 probes | Fail, V-186-001 and V-186-002 |
| Compact Upgrades disclosure at 320px, 393px, and enlarged text | `round-183-auto-upgrades.spec.ts` | Pass, 3/3 |
| Canonical development verification | `./scripts/verify --profile=development` | Stops on correctable candidate defects at unit stage |

## Findings

### V-186-001 — Retained future ledger IDs are accepted

- Severity: High
- Related requirement: D-108 accounting/provenance boundary and M7D-SAVE-002
- Expected behavior: A retained purchase record and its paired notice whose
  ledger identities are structurally valid but greater than the state's
  `eventSequence` must fail closed. Bounded-ledger rollover may omit old events,
  but it cannot accept future events that were never emitted.
- Actual behavior: A real automated purchase and notice were given IDs at
  `eventSequence + 100` and `eventSequence + 101` while remaining in the
  retained ledger. Restore accepted the policy with `enabled=true`,
  `purchased=1`, `spent=4`, and the remaining reinvestment pool.
- Reproduction: Run
  `./node_modules/.bin/vitest run --coverage=false src/simulation/verifierRound186AutoUpgrades.test.ts`.
  The first test replaces both retained IDs and reseals the otherwise valid
  state.
- Evidence: The assertion expecting the disabled zeroed fallback receives
  `enabled=true`, `unlocked=true`, `purchased=1`, `spent=4`, and
  `reinvestmentPool=46.467`. The purchase-matching path validates the retained
  event fields and adjacent notice but does not bound parsed retained IDs by
  `state.eventSequence`.
- Blocks PASS: Yes. This preserves automated capital provenance from a future
  event sequence.

### V-186-002 — A copied Worker notice can attribute manual spending

- Severity: High
- Related requirement: D-108 accounting/ownership boundary and M7D-SAVE-002
- Expected behavior: A `BUY_MODULE`, `BUY_HARDWARE`, or `BUY_EXPANSION` issued by
  the player cannot become Auto Upgrades history during restore. The automated
  record must have unambiguous Worker-owned provenance.
- Actual behavior: A real manual `BUY_MODULE precision-cleaner` success event
  was followed by an inserted exact Auto Upgrades notice. The event ID, item,
  type, cost, tick, and notice ID were copied into `purchaseHistory`; restore
  accepted `purchased=1` and `spent=4` instead of clearing the automated rail.
- Reproduction: Run
  `./node_modules/.bin/vitest run --coverage=false src/simulation/verifierRound186AutoUpgrades.test.ts`.
  The second test performs the manual purchase, inserts the exact notice beside
  it, reseals, and restores.
- Evidence: The assertion expecting zeroed automated accounting receives
  `purchased=1` and `spent=4`. The current validator checks the capital event
  fields and exact adjacent notice text, but the manual and Worker purchase
  events have no distinct provenance marker.
- Blocks PASS: Yes. The persisted accounting rail can misattribute player
  spending to the automated reinvestment policy.

## Unverified areas

- The canonical gate did not reach balance, build, full production audit, full
  root browser, or Pages/offline after the independent unit failures.
- WebKit, native accessibility, and performance remain the parked M7B gate under
  D-044.

## Residual risks

- A future repair should add an explicit Worker-owned purchase provenance field
  or an equivalent immutable pairing that manual purchase commands cannot emit,
  while retaining the valid bounded-ledger rollover case.
- The candidate's focused and browser-valid paths pass, but the save boundary
  remains unsafe until both findings are repaired and independently verified.
