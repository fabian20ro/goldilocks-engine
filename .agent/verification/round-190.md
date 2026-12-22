# Verification round 190 — Breakthrough restore-boundary repairs

Candidate SHA: `2779f7c12762c5742d99f4204d795ce14475fc36`

VERDICT: FAIL

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine`, branch `agent/implementation`.
- Node `v26.8.1`, npm `11.19.0`, repository-pinned Vitest and Playwright
  `1.61.1`.
- `git rev-parse HEAD` matched the supplied candidate SHA before any verifier
  file changed. The candidate worktree was clean at capture.
- `./scripts/agent-status --json` parsed successfully.
- Repository-local npm and Playwright caches were used.

## Commands executed and results

| Command | Result |
| --- | --- |
| `./node_modules/.bin/vitest run --coverage=false src/simulation/breakthroughs.test.ts src/simulation/engine.test.ts src/simulation/verifierRound189Breakthroughs.test.ts src/simulation/autoJobs.test.ts src/simulation/autoRouting.test.ts src/simulation/saveRecovery.test.ts src/simulation/saveFixtures.test.ts` | 135 passed |
| `./node_modules/.bin/vitest run --coverage=false src/simulation/verifierRound190Breakthroughs.test.ts` | 2 passed, 1 failed. The independent malformed-lane probe reproduced V-190-001. |
| `./node_modules/.bin/vitest run --coverage=false` | 642 passed, 1 failed across 119 files. The only failure was V-190-001. |
| `npm run format:check` | Passed |
| `npm run lint` | Passed |
| `npm run typecheck` | Passed |
| `npm run build:pages` | Passed |
| `npm audit --omit=dev --audit-level=high` | Passed with 0 vulnerabilities |
| `E2E_PORT=5422 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e` | Initial sandbox launch received loopback `EPERM`; host-authorized rerun passed 455/455 |
| `E2E_PORT=5423 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages` | Passed 2/2 |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-190-final-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright E2E_PORT=5424 ./scripts/verify --profile=development` | Catalog, setup, format, lint, and typecheck passed. Unit lane stopped at 642 passed, 1 failed on V-190-001. |

The initial sandboxed npm audit could not reach the registry. The scoped
host-authorized rerun was used for the reported production audit result.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Five discoveries, distinct evidence gates, and at most three reversible active choices | Existing Breakthrough tests and Research browser flow | Pass |
| Parallel Processing uses a bounded second same-rig lane and preserves queue/accounting identity | Existing focused simulation suite and 455-test browser lane | Pass for valid state |
| Cooling, optimization, forecast, and overclocking affect live metrics or visible state | Existing focused simulation and Research/Jobs browser tests | Pass |
| Missing or malformed optional rail stays undiscovered/inactive and preserves the run | Round 189 regression suite and independent unknown-key/legacy probes | Pass for tested rail cases |
| A malformed secondary lane returns to the ordinary queue with identity and partial progress | Independent Round 190 malformed-task probe | Fail, V-190-001 |
| Portrait density, reduced motion, reload/offline, navigation, build, and Pages lanes | 455/455 root browser, 2/2 Pages/offline, build | Pass |
| Canonical development verification | Canonical lane stopped on the independent failure | Fail |
| M7B WebKit/native/physical/commercial evidence | D-044 | Explicitly parked |

## Findings

### V-190-001 — Malformed secondary lane resets the entire run

- Severity: High
- Related requirement: D-111 recovery boundary and M7D-SAVE-002.
- Expected behavior: A malformed `jobs.parallelTask` belonging to the
  Breakthroughs secondary lane is removed from the secondary slot and returned
  to `waitingTasks`, preserving the surrounding run, task identity, and partial
  progress. The optional Breakthroughs rail may be disabled or sanitized while
  the rest of the simulation remains usable.
- Actual behavior: A sealed state with active Parallel Processing and a
  secondary task whose progress is outside the task shape is rejected after
  normalization. `restoreSimulationState` returns a fresh initial run with
  `jobs.completed === 0`, losing the established run and the task.
- Reproduction: Run
  `./node_modules/.bin/vitest run --coverage=false
  src/simulation/verifierRound190Breakthroughs.test.ts`.
  The third test creates a valid two-lane run, changes only the secondary
  task's progress to `1.4`, reseals the record, and restores it.
- Concrete evidence: The test expects the established completion count and
  the task ID in `waitingTasks`, but receives a fresh run with zero completed
  jobs. The canonical unit lane reproduces the same single failure.
- Blocks PASS: Yes.

## Unverified areas

- The canonical development lane did not reach balance, full build/audit
  aggregation, or its own browser and Pages stages after the unit failure.
  Those lanes were run independently and passed as listed above.
- WebKit parity, native VoiceOver/TalkBack, physical performance,
  battery/thermal measurements, hosted exact-SHA publication, and commercial
  acceptance remain parked under D-044.

## Residual risks

- The valid Breakthrough rail, unknown-workload sanitization, legacy baseline,
  and normal parallel lifecycle passed. The malformed secondary task recovery
  path remains unsafe until it can preserve the run and queue identity.
- The approved offline threat boundary still permits a deliberate coherent
  rewrite of every saved field and its integrity seal.
