# Verification round 185 — Auto Upgrades provenance boundary

Candidate SHA: `44a2713aea989cdc2f82abab74cf1f5c8f8eec62`
VERDICT: FAIL

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`
- Branch: `agent/implementation`
- Node: 26.8.0
- Playwright: repository-pinned `@playwright/test` 1.61.1
- Browser cache: `.cache/ms-playwright`
- Candidate SHA was captured before verifier files changed and matched the
  supplied SHA exactly.
- `./scripts/agent-status --json` parsed successfully before verification.
- `npm ci --cache .cache/npm` completed successfully.

## Commands executed

- `./node_modules/.bin/vitest run --coverage=false src/simulation/autoUpgrades.test.ts src/simulation/verifierRound183AutoUpgrades.test.ts src/simulation/verifierRound184AutoUpgrades.test.ts src/simulation/autoJobs.test.ts src/simulation/autoRouting.test.ts` — 45/45 passed.
- `./node_modules/.bin/vitest run --coverage=false src/simulation/verifierRound185AutoUpgrades.test.ts` — 1/3 passed. Two independent malformed-provenance probes reproduce the blocking defects below.
- `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./node_modules/.bin/playwright test tests/e2e/round-183-auto-upgrades.spec.ts --config=playwright.config.ts` — first loopback launch was denied by the sandbox, then the same pinned command passed with host permission, 3/3 tests.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-185-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415 ./scripts/verify --profile=development` — catalog, setup, format, lint, and typecheck passed. Unit stopped at 615/617 tests because the two independent probes failed. Later balance, build, production audit, root browser, and Pages/offline lanes were not reached in this run.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-108 opt-in policy, unlock gate, strategies, preview, reserve, and explicit ownership handoff | Focused automation suite 45/45; independent portrait journey 3/3 | Pass in tested valid paths |
| Positive settlement feeds the pool once and failed settlement does not buy | Candidate and Round 184 lifecycle tests | Pass in tested paths |
| Durable purchase history survives valid save/restore and bounded ledger rollover | Candidate purchase-history tests; 45/45 focused suite | Pass in tested valid paths |
| Malformed or contradictory persisted automation fails closed | Independent Round 185 probes | Fail, V-185-001 and V-185-002 |
| Compact Upgrades disclosure at 320px, 393px, and enlarged text | `round-183-auto-upgrades.spec.ts` | Pass, 3/3 |
| Canonical development verification | `./scripts/verify --profile=development` | Stops on correctable candidate defects at unit stage |

## Findings

### V-185-001 — Future purchase ledger identity is accepted when absent

- Severity: High
- Related requirement: D-108 accounting/provenance boundary and M7D-SAVE-002
- Expected behavior: A persisted purchase record whose ledger identity is
  structurally valid but lies beyond the current event sequence must fail
  closed. A bounded ledger may omit an old event after rollover, but it cannot
  omit a future event.
- Actual behavior: A sealed state with a valid purchase record and
  `ledgerEventId=evt-<purchase-tick>-<eventSequence+100>` restores with the
  policy enabled, purchased count retained, and spend retained.
- Reproduction: Run
  `./node_modules/.bin/vitest run --coverage=false src/simulation/verifierRound185AutoUpgrades.test.ts`.
  The first test creates a real automated purchase, replaces only its ledger
  identity with a future-looking valid ID, reseals, and restores.
- Evidence: The assertion expecting the disabled zeroed fallback receives
  `enabled=true`, `unlocked=true`, `purchased=1`, `spent=4`, and the remaining
  pool. `autoUpgradePurchaseLedgerMatches` returns true whenever the referenced
  event is absent, without rejecting sequence values above `state.eventSequence`.
- Blocks PASS: Yes. This permits fabricated automated capital accounting in a
  sealed save while bypassing the bounded-ledger rollover distinction.

### V-185-002 — Manual capital purchase can be attributed to Auto Upgrades

- Severity: High
- Related requirement: D-108 accounting/ownership boundary
- Expected behavior: Auto Upgrades history must reference the engine-authored
  purchase plus the adjacent informational Auto Upgrades notice. A manual
  `BUY_MODULE`, `BUY_HARDWARE`, or `BUY_EXPANSION` event cannot become an
  automated purchase record during restore.
- Actual behavior: A sealed state with a real manual `BUY_MODULE` success event
  can copy that event's ID, item, kind, cost, and tick into
  `autoUpgrades.purchaseHistory`, set `purchased=1` and `spent=4`, and restore
  with those automated totals intact. The policy remains disabled, but its
  automated accounting falsely claims the manual capital deduction.
- Reproduction: Run
  `./node_modules/.bin/vitest run --coverage=false src/simulation/verifierRound185AutoUpgrades.test.ts`.
  The second test performs a manual precision-cleaner purchase, copies its
  capital event into Auto Upgrades history, reseals, and restores.
- Evidence: The assertion expecting zeroed automated purchase totals receives
  `purchased=1` and `spent=4`. `autoUpgradePurchaseLedgerMatches` validates only
  the capital event fields and does not require the exact adjacent
  `autoUpgradePurchaseNotice` emitted by the Worker purchase path.
- Blocks PASS: Yes. The persisted accounting rail no longer distinguishes
  automated reinvestment from a player-controlled purchase.

## Unverified areas

- The canonical gate did not reach balance, build, production audit, full root
  browser, or Pages/offline after the independent unit failures. Focused UI,
  build setup, and prior automation regression checks passed separately.
- WebKit, native accessibility, and performance remain the parked M7B gate under
  D-044.

## Residual risks

- The bounded-ledger absence exception should remain available for genuinely
  evicted historical events, while rejecting future identities and requiring
  the Worker notice for retained events.
- The candidate's independent tests do not establish complete Auto Upgrades
  accounting provenance until both findings are repaired and a fresh Verifier
  exercises the corrected candidate.
