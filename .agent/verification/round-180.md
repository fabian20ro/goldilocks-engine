# Verification Round 180 — Auto Routing malformed-accounting recovery

Candidate SHA: `47cb9aa351207be73d1d5a0fb44863623395a7f1`

VERDICT: FAIL

## Scope and authority

- Evaluated exactly candidate `47cb9aa351207be73d1d5a0fb44863623395a7f1`;
  `git rev-parse HEAD` matched before verifier artifacts were created and the
  candidate worktree was clean at capture.
- The stable scope/index route names M7D save stability while this candidate
  continues the D-107 Auto Routing slice. The full-read escalation was taken.
  Authorities read: `plan.md`, complete `.agent/DECISIONS.md`, D-105–D-107,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the catalog, and
  immutable rounds 175–179.
- Independent D-107 checklist: opt-in saved-preset routing; three strategies
  and six-item bound; owned/topology/safety/reserve/margin/quote validation;
  deterministic ranking/fallback/incumbent rules; one paid switch and fixed
  setup delay; pause/disable/re-enable; manual and Worker authority; offline
  isolation; optional persistence and fail-closed restore; deletion;
  accounting/provenance; compact 320/393/large-text presentation.
- Verifier changes are limited to the independent simulation probe, catalog
  route, and this immutable report. No production implementation was changed.

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`; macOS arm64.
- Node `v26.8.1`; npm `11.19.0`; Vitest `4.1.10`; Playwright `1.61.1`.
- Pinned browser cache: `.cache/ms-playwright`; npm cache: `.cache/npm`.
- Loopback browser execution required scoped host authority after the sandbox
  rejected local binding with `EPERM`; all browser servers/workers exited
  cleanly.
- The canonical setup installed dependencies into the repository-local cache;
  its npm audit reported the repository's existing dependency vulnerabilities.

## Commands executed and results

- `git rev-parse HEAD`; `git status --short --branch`;
  `./scripts/agent-status --json` — exact candidate matched; clean at capture;
  status parsed successfully.
- `npm_config_cache="$PWD/.cache/npm" npx vitest run --coverage=false
  src/simulation/autoRouting.test.ts
  src/simulation/verifierRound177AutoRouting.test.ts
  src/simulation/verifierRound178AutoRouting.test.ts
  src/simulation/verifierRound179AutoRouting.test.ts --reporter=verbose` —
  passed, 4 files / 27 tests.
- `E2E_PORT=5410 PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" npm run
  test:e2e -- tests/e2e/round-177-auto-routing.spec.ts
  tests/e2e/verifier-round-177-auto-routing-boundaries.spec.ts
  tests/e2e/verifier-round-177-auto-routing-lifecycle.spec.ts
  tests/e2e/verifier-round-178-auto-routing.spec.ts --reporter=line` — passed
  7/7 focused Chromium journeys at 320px, 393px, and large text.
- `npm run format:check`; `npm run lint`; `npm run typecheck` — passed.
- `npm_config_cache="$PWD/.cache/npm" npx vitest run --coverage=false
  --exclude src/simulation/verifierRound180AutoRouting.test.ts --reporter=dot`
  — passed, 107 files / 592 tests.
- `E2E_PORT=5411 PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" npm run
  test:e2e -- --reporter=line` — passed, 451/451 root Chromium/PWA tests,
  including Auto Jobs, Auto Routing, reload/offline, 320px, 393px, and large
  text paths.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-180-final
  npm_config_cache="$PWD/.cache/npm"
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5412
  ./scripts/verify --profile=development` — catalog, setup, format, lint, and
  typecheck passed; unit stopped with 107 files, 593/594 tests passed because
  the independent malformed-accounting probe below reproduced the candidate
  defect. Evidence: `.cache/verification/round-180-final`.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Opt-in/off default; saved preset approval; three strategies; max six | Existing Auto Routing unit matrix, retained Round 177 journey, six-preset geometry probe | Pass in exercised paths |
| Owned hardware, modules, topology, workload/expansion unlock, safety, reserve, margin, demand, and quote validation | Existing strategy matrix plus retained malformed/forged command and restore probes | Pass in exercised paths |
| Net/hour, reliability, least operating cost, preferred workload, fallback, and deterministic ties | Candidate and retained independent strategy/preference tests | Pass in exercised paths |
| One paid switch, exact fee, setup delay, no processing during setup, ledger/accounting attribution | Focused unit suite, Round 178 settlement probe, and focused browser journey | Pass in exercised paths |
| Worker-only route changes; manual priority; offline isolation | Rounds 177–179 independent unit probes and full 451-test browser lane | Pass in exercised paths |
| Pause, disable, and re-enable preserve paid setup without a second fee | Round 177 lifecycle probes and focused browser journey | Pass in exercised paths |
| Optional schema-7 routing persistence and stale/removed/malformed route recovery preserve the sealed run | Independent stale-route probe passes with active automatic work and reapproval; malformed paid-accounting neighbor fails V-180-001 | **Fail: V-180-001** |
| Compact nested editor; six presets; 44px targets; no fixed-rail overlap at 320/393/large text | Round 177 boundary/large-text probes and full 451/451 browser lane | Pass |
| Existing Worker, save/reload/offline, PWA, navigation, and startup boundaries | Full independent 451/451 Chromium/PWA lane; canonical setup/startup reached unit stop | Pass in independent browser evidence; canonical aggregate incomplete |
| Parked M7B WebKit/native/performance/commercial evidence | D-044 | Explicitly parked; outside development verification |

## Findings

### V-180-001 — Validly sealed malformed Auto Jobs accounting resets the whole run

- Severity: high; blocks acceptance.
- Related requirements: D-105 accounting/save boundary; D-106 fail-closed
  optional policy boundary; D-107 persistence boundary.
- Expected: A validly integrity-sealed save with malformed optional Auto Jobs
  accounting must disable/drop the corrupted automation rails and any
  uncorroborated automatic task, while preserving unrelated simulation
  progress, money, completed work, and the valid save's other durable history.
  D-105 says malformed policy state defaults to disabled; D-106 says invalid
  accounting resets the optional policy safely. A stale Auto Routing pointer
  must not turn this into a full-run reset.
- Actual: A state created through real `SET_AUTO_JOBS`, `SET_AUTO_ROUTING`, and
  Worker ticks has money `19.75`, `jobs.completed=3`, and an accepted active
  automatic task. Changing only `autoJobs.switchingCostsPaid` from `0.25` to
  invalid `0.1`, making `netChange` coherent with that malformed amount, and
  changing the route active ID to a deleted preset yields a valid original
  integrity seal. `restoreSimulationState` returns the fresh fallback instead:
  money `0`, completed jobs `0`, empty task history, and zeroed optional rails.
- Exact reproduction: `npm_config_cache="$PWD/.cache/npm" npx vitest run
  --coverage=false src/simulation/verifierRound180AutoRouting.test.ts
  --reporter=verbose`. The failing assertion is at
  `src/simulation/verifierRound180AutoRouting.test.ts:162`; the probe first
  asserts `hasValidSaveRecordIntegrity(malformed) === true` at line 159.
- Independent normal/lifecycle neighbor: the first test in the same file
  proves a stale active preset with a valid Auto Jobs rail preserves an active
  automatic task, ledger, money, paid switch, and progress, and reapproval does
  not charge again. Thus the failure is isolated to the malformed accounting
  recovery boundary, not a bad test fixture or ordinary stale-route path.
- Concrete source path: `normalizeAutoJobsState` produces the disabled policy
  for the malformed paid total; the remaining automatic task then violates
  `isAutoJobsStateConsistent` in `isStateStructurallyValid`, so
  `restoreSimulationState` returns its fresh fallback rather than a bounded
  optional-rail recovery.
- This finding blocks PASS.

## Unverified areas

- The canonical development command stopped at the failing unit lane, so its
  balance, build, production audit, browser, and Pages steps were not reached
  in that invocation. Independent full root Chromium/PWA evidence passed
  451/451; the focused and full browser suites reported no page/console errors.
- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted publication, and exact-SHA deployment
  remain parked under D-044 and were not needed to establish this correctable
  local recovery defect.

## Residual risks

- A valid sealed save can still lose the entire run when an optional Auto Jobs
  paid-switch total is malformed while an automatic task is in flight. This is
  materially broader than the intended policy-only reset and can discard money,
  completed work, active task provenance, and ledger history.
- Valid stale-route recovery, manual priority, paid setup lifecycle, and the
  compact Auto Routing presentation are covered and pass; the unresolved risk
  is the malformed cross-rail persistence boundary.
