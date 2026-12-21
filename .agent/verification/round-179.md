# Verification Round 179 — Auto Routing stale-preset recovery

Candidate SHA: `e7179e5b6a67dab497d4e94719d82e10ae75c032`

VERDICT: FAIL

## Scope and authority

- Evaluated exactly candidate `e7179e5b6a67dab497d4e94719d82e10ae75c032`;
  `git rev-parse HEAD` matched before verifier artifacts were created, and the
  candidate worktree was clean at capture.
- The routing map names M7D save stability while this candidate continues the
  D-107 Auto Routing slice, so the full-read escalation was taken for the
  applicable plan/decision/archive route. Authorities used: `plan.md` §§2.4,
  17, 24.6, 27, and 34; D-105–D-107; `.agent/CURRENT_SCOPE.md`;
  `.agent/verification/INDEX.md`; the catalog; and immutable rounds 176–178.
- D-107 checklist: opt-in saved-preset routing; three strategies and six-item
  bound; owned/topology/safety/reserve/margin/quote validation; deterministic
  ranking/fallback/incumbent rules; one paid switch and fixed setup delay;
  pause/disable/re-enable; manual and Worker authority; offline isolation;
  optional persistence and fail-closed restore; deletion; compact 320/393/
  large-text presentation; and accounting/provenance.
- Verifier changes are limited to the independent test, verification catalog
  route, and this immutable report. No production implementation was changed.

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`; macOS arm64.
- Node `v26.8.1`; npm `11.19.0`; Vitest `4.1.10`; Playwright `1.61.1`.
- Pinned browser cache: `.cache/ms-playwright`; npm cache: `.cache/npm`.
- The sandbox rejected loopback binding with `EPERM`; the focused and full
  Playwright lanes were rerun with scoped host authority. Their web servers and
  browser workers exited cleanly.
- Candidate SHA and clean status were captured before verifier edits.

## Commands executed and results

- `git rev-parse HEAD`; `git status --short --branch`;
  `./scripts/agent-status --json` — candidate SHA matched; clean at capture;
  status parsed successfully. Live status identified round 178 as the prior
  FAIL and e7179e5 as the fresh candidate.
- `npm run format:check`; `npm run lint`; `npm run typecheck` — passed.
- `npm_config_cache="$PWD/.cache/npm" npx vitest run --coverage=false
  src/simulation/autoRouting.test.ts
  src/simulation/verifierRound177AutoRouting.test.ts
  src/simulation/verifierRound178AutoRouting.test.ts --reporter=dot` —
  passed, 3 files / 20 tests.
- `npm_config_cache="$PWD/.cache/npm" npx vitest run --coverage=false
  --exclude src/simulation/verifierRound177AutoRouting.test.ts
  --exclude src/simulation/verifierRound178AutoRouting.test.ts
  --reporter=dot` — passed, 104 files / 577 tests.
- `E2E_PORT=5400 PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright"
  npm run test:e2e -- tests/e2e/verifier-round-178-auto-routing.spec.ts
  tests/e2e/round-177-auto-routing.spec.ts
  tests/e2e/verifier-round-177-auto-routing-boundaries.spec.ts
  tests/e2e/verifier-round-177-auto-routing-lifecycle.spec.ts --reporter=line`
  — passed, 7/7 focused Chromium journeys at 320px, 393px, and large text.
- `E2E_PORT=5401 PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright"
  npm run test:e2e -- --reporter=line` — passed, 451/451 root Chromium/PWA
  tests, including the retained Auto Jobs and Auto Routing journeys. Scoped
  browser launch used host authority after the sandbox `EPERM`.
- `npm run validate:verification-catalog` — passed before the new report;
  178 immutable reports and 178 findings were valid at that point.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-179-final
  npm_config_cache="$PWD/.cache/npm"
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5402
  ./scripts/verify --profile=development` — catalog, setup, format, lint, and
  typecheck passed; canonical unit lane stopped with 106 files, 587/588 tests
  passed because the independent stale-preset probe below reproduced the
  candidate defect. Evidence: `.cache/verification/round-179-final`.
- `npm run validate:verification-catalog` after adding this report and its
  catalog route — passed, 179 immutable reports and 179 findings.

## Requirement matrix

| D-107 requirement | Evidence | Result |
| --- | --- | --- |
| Opt-in/off default; saved preset approval; three strategies; max six | Existing Auto Routing unit matrix; retained 7/7 focused browser journey; six-preset 320/393 geometry probe | Pass in exercised paths |
| Owned hardware, modules, topology, workload/expansion unlock, safety, reserve, margin, demand, and quote validation | Candidate Auto Routing matrix plus retained independent malformed/forged command and restore probes | Pass in exercised paths |
| Net/hour, reliability, least operating cost, preferred workload, fallback, and deterministic ties | Candidate strategy/preference matrix and focused UI strategy controls | Pass in exercised paths |
| One paid switch, exact fee, setup delay, no processing during setup, ledger/accounting attribution | Candidate normal switch tests; retained settlement/restore probe; focused browser journey | Normal path passes; stale paid-state restore fails V-179-001 |
| Worker-only route changes; manual priority; offline isolation | Independent Round 178 manual-priority probe; new 179 normal and paused lifecycle probes; full root browser lane | Pass in exercised paths |
| Pause, disable, and re-enable preserve paid setup without a second fee | Retained Round 177 lifecycle browser/unit probes and new paused restore probe | Pass in exercised paths |
| Optional schema-7 persistence and fail-closed malformed/stale/removed preset restore | New independently signed stale-active-preset probe with preserved paid accounting expectation | **Fail: V-179-001** |
| Compact nested editor; six presets; 44px targets; no fixed-rail overlap at 320/393/large text | Retained six-preset geometry, 7/7 focused journeys, and 451/451 root browser lane | Pass |
| Existing Worker, save/reload/offline, PWA, navigation, and startup boundaries | 451/451 root Chromium/PWA lane plus canonical setup/startup; canonical downstream lanes were not reached after unit failure | Pass in independent browser evidence |
| Parked M7B WebKit/native/performance/commercial evidence | D-044 | Explicitly parked; outside development verification profile |

## Findings

### V-179-001 — Paid stale-route restore discards the whole run

- Severity: high; blocks PASS.
- Related requirements: D-107 persistence boundary and retained Auto Jobs
  accounting; D-047 sealed restore boundary.
- Expected: A validly integrity-sealed save whose active Auto Routing preset is
  stale/deleted must fail closed for the routing rail only: disabled routing,
  no active preset, zero remaining setup, and no new charge, while preserving
  unrelated simulation progress and the already-retained
  `autoJobs.switchingCostsPaid`/`netChange` accounting.
- Actual: With a paid setup (`switchingCostsPaid = 0.25`,
  `autoJobs.netChange = -0.25`), changing only `activePresetId` to a deleted ID
  and resealing produces a valid integrity seal. `restoreSimulationState`
  returns a fresh run: money `0` instead of `19.75`, completed jobs `0`
  instead of `3`, Auto Jobs switching costs `0` instead of `0.25`, and net
  change `0` instead of `-0.25`. The route fields are reset, but the complete
  run is lost.
- Exact reproduction: run
  `npm_config_cache="$PWD/.cache/npm" npx vitest run --coverage=false
  src/simulation/verifierRound179AutoRouting.test.ts --reporter=verbose`.
  The first two independent lifecycle tests pass; the stale-active-preset test
  fails at `src/simulation/verifierRound179AutoRouting.test.ts:166`.
- The probe first asserts `hasValidSaveRecordIntegrity(forged) === true`, so
  this is not an ordinary tampered/missing-seal reset. The setup is created by
  real `SET_AUTO_JOBS`, `SET_AUTO_ROUTING`, and Worker `tick` commands.
- Source cause: `normalizeAutoRoutingState` replaces any inconsistent route
  with `disabledAutoRoutingFallback`, which zeroes route switching costs, while
  `isAutoRoutingStateConsistent` requires route and Auto Jobs switching totals
  to match (`src/simulation/engine.ts:3599-3632`). The restored candidate then
  fails the structural validation at `src/simulation/engine.ts:9474-9478` and
  returns the fresh fallback instead of preserving the valid save.
- This finding blocks PASS.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted publication, and exact-SHA deployment
  remain parked under D-044 and were not needed to establish this correctable
  local persistence defect.
- The canonical development command stopped at the unit lane, so its balance,
  build, audit, root-browser, and Pages steps were not reached in that one
  run. The same candidate's independent full root browser lane passed 451/451;
  no production files changed after that lane.

## Residual risks

- A player with a previously paid route can lose the entire run on reload if a
  stale active preset reaches the restore boundary. The failure is especially
  damaging because it discards both progress and the accounting record of the
  already-paid switch.
- The normal route lifecycle and the Auto Jobs-off manual-priority repair are
  covered and pass; the unresolved risk is the cross-rail stale/malformed
  persistence boundary after a paid switch.
