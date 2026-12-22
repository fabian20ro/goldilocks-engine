# Verification round 189 — Breakthrough specializations

Candidate SHA: `c81eb7d6beac26383038e54ea9eda20cc08ffee7`

VERDICT: FAIL

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`
- Branch: `agent/implementation`
- Node `v26.8.1`, npm `11.19.0`, Playwright `1.61.1`
- Candidate SHA matched the SHA supplied by the Orchestrator before any file
  change.
- Repository-local npm and Playwright caches were used.
- Worktree was clean before verifier artifacts were added.

## Commands executed

| Command | Result |
| --- | --- |
| `./scripts/agent-status --json` | Passed. Candidate and routing state parsed. |
| `./node_modules/.bin/vitest run --coverage=false src/simulation/breakthroughs.test.ts src/simulation/autoJobs.test.ts src/simulation/autoRouting.test.ts src/simulation/saveRecovery.test.ts src/simulation/saveFixtures.test.ts` | 75 passed. |
| `./node_modules/.bin/vitest run --coverage=false src/simulation/verifierRound189Breakthroughs.test.ts` | 3 failed. All three independent malformed-state probes reproduced defects. |
| `./node_modules/.bin/vitest run --coverage=false` | 634 passed, 3 failed. The 3 failures are the verifier probes. |
| `E2E_PORT=5416 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./node_modules/.bin/playwright test tests/e2e/research.spec.ts --config=playwright.config.ts` | 3 passed. |
| `E2E_PORT=5418 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e` | 455 passed. |
| `E2E_PORT=5419 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages` | 2 passed. |
| `npm run build:pages` | Passed. |
| `npm run lint` | Passed after the verifier test was formatted. |
| `npm run typecheck` | Passed. |
| `npm audit --omit=dev --audit-level=high` | 0 production vulnerabilities. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-189-final-verifier ... ./scripts/verify --profile=development` | Catalog and setup passed. Canonical lane stopped at format because `.agent/HANDOFF.md` is not Prettier-formatted. |

An exploratory `npm test -- --coverage=false` invocation was invalid because
the package script already supplies `--coverage`; the direct Vitest invocation
above is the reproducible full-unit command.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Five discoveries exist on the Research surface with distinct evidence gates | Focused Breakthrough tests and Research E2E passed. | Pass |
| At most three discoveries are active and choices are reversible | Focused simulation and browser tests passed. | Pass |
| Parallel Processing uses a bounded second same-rig lane, preserves queue identity, and settles both jobs | Focused Breakthrough tests passed, including reload and manual-priority cases. | Pass |
| Adaptive Cooling, Self-Optimization, Predictive Routing, and Overclocking change live metrics or visible forecast/stress | Focused simulation and Research/Jobs browser tests passed. | Pass |
| Breakthroughs remain compact at 320px, 393px, enlarged text, reduced motion, reload, and offline | 3 Research E2E tests and full 455-test browser lane passed. | Pass |
| Missing or malformed optional rail defaults undiscovered and inactive while preserving the run | Independent probes fail. See V-189-001 and V-189-002. | Fail |
| Optional rail accepts only catalog-backed, evidence-earned progress | Independent probe fails for an unknown workload key. See V-189-003. | Fail |
| Canonical repository verification remains reproducible | Canonical development gate stops at formatting. See V-189-004. | Fail |
| M7B WebKit, native, physical performance, and commercial evidence | Parked under D-044 by the existing release contract. | Unverified and explicitly parked |

## Findings

### V-189-001 — Sealed save can activate an evidence-locked breakthrough

- Severity: High
- Related requirement: D-110 unlock and persistence boundaries, M7D save
  stability
- Expected behavior: A sealed save that claims `parallel-processing` is
  discovered and active without the eight successful jobs and owned workstation
  expansion evidence must fail closed for the Breakthroughs rail.
- Actual behavior: `restoreSimulationState` accepts the sealed state and keeps
  `parallel-processing` in both `discoveredIds` and `activeIds`. The current
  structural validator checks IDs and cardinality but does not corroborate
  discovery against the live evidence gate.
- Reproduction: Run
  `./node_modules/.bin/vitest run --coverage=false
  src/simulation/verifierRound189Breakthroughs.test.ts` and inspect the first
  test. It expects empty active and discovered arrays and receives
  `['parallel-processing']` for both.
- Concrete evidence: The probe first confirms `isStateValid(forged) === true`
  after resealing the forged rail, then restores it and observes the active
  locked breakthrough.
- Blocks PASS: Yes.

### V-189-002 — A legacy save without the optional rail reveals discoveries automatically

- Severity: High
- Related requirement: D-110 persistence boundary and backward compatibility
- Expected behavior: A valid schema-7 save created before the optional
  Breakthroughs rail exists must restore with the new rail undiscovered and
  inactive. The player should earn each discovery in the current run.
- Actual behavior: When `record.breakthroughs` is absent, restore creates the
  initial rail and immediately calls `normalizeBreakthroughState`. Any currently
  eligible gates are discovered during restore. The probe restores a legacy
  save and receives `parallel-processing`, `adaptive-cooling`, and
  `experimental-overclocking` in `discoveredIds`.
- Reproduction: Run the same verifier test file and inspect the second test.
  It builds an otherwise valid established save with no Breakthroughs field.
- Concrete evidence: The restored rail is not empty even though no
  Breakthroughs evidence was recorded in the source save.
- Blocks PASS: Yes.

### V-189-003 — Unknown workload keys are accepted in optimization progress

- Severity: Medium
- Related requirement: D-110 malformed optional rail recovery
- Expected behavior: `optimizationByWorkload` must contain only workload IDs in
  the current catalog. An unknown key is malformed optional state and should
  reset the Breakthroughs rail while preserving the surrounding run.
- Actual behavior: `isBreakthroughStateValid` checks value ranges but does not
  check keys. Restore keeps `{ "deleted-workload": 5 }` in the rail.
- Reproduction: Run the same verifier test file and inspect the third test.
- Concrete evidence: The restored map still contains the unknown workload key.
- Blocks PASS: Yes. This leaves an unbounded semantic state accepted at the
  persistence boundary.

### V-189-004 — Canonical development verification fails formatting

- Severity: Medium
- Related requirement: Repository testability and canonical verification
- Expected behavior: The accepted candidate must pass the canonical
  `./scripts/verify --profile=development` lane.
- Actual behavior: The canonical lane stops at `format` with
  `[warn] .agent/HANDOFF.md` and `Code style issues found in the above file`.
  A diff against Prettier output shows the corrected Round 189 handoff is
  missing the blank line required before its heading.
- Reproduction: Run
  `VERIFY_EVIDENCE_DIR=.cache/verification/round-189-final-verifier
  npm_config_cache="$PWD/.cache/npm"
  PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright E2E_PORT=5417
  ./scripts/verify --profile=development`.
- Concrete evidence: `.cache/verification/round-189-final-verifier/summary.txt`
  records `verification-catalog=passed`, `setup=passed`, and
  `format=failed (1)`.
- Blocks PASS: Yes. The canonical gate is not green.

## Unverified areas

- The canonical development lane did not reach its unit, balance, build, audit,
  or Pages stages because formatting stopped the lane. Those areas were run
  separately where listed above. The full browser and Pages/offline lanes passed
  independently.
- WebKit parity, native accessibility, physical performance, and commercial
  release evidence remain the explicitly parked D-044 gate.

## Residual risks

- Discovery eligibility is recomputed during normal runtime, but the restore
  boundary currently trusts semantically forged or absent Breakthroughs rails
  after a valid local integrity seal.
- The accepted local threat model permits a deliberate coherent rewrite of all
  offline fields and the integrity seal. The findings here concern malformed or
  legacy optional state that the engine itself should still normalize safely.
