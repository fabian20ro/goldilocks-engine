# Verification Round 208 — Research Teams pipeline provenance

Candidate SHA: `1b4120ea449921cb194eafb4352a8850e778f33d`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier edits; it matched the
  orchestrator-supplied candidate exactly. The initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status --json`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, the relevant plan/decision/archive route,
  D-040, and D-127–D-129.
- D-127 requires real successful or failed Laboratory pipeline runs as staged
  megaproject progress, persisted once-only run keys, and malformed optional
  rail recovery. D-129 requires each `pipeline:sequence` key to be replayable
  against the recorded stage history. D-128 requires fail-closed restore.
- Added only the verifier-owned probe
  `src/simulation/verifierRound208ResearchTeams.test.ts` and the corresponding
  immutable report/catalog entry. No production implementation was changed.

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`.
- Node `v26.8.1`; npm `11.19.0`; Vitest `4.1.12`; Playwright `1.61.1`.
- Pinned npm and Playwright caches were repository-local under `.cache/`.
- The first sandboxed loopback and tsx IPC launches returned `EPERM`; the same
  scoped commands completed with host permission. Temporary browser/server
  processes were cleaned up.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `./scripts/agent-status --json` | Candidate matched; status parsed cleanly; initial worktree clean. |
| `./node_modules/.bin/vitest run --coverage=false src/simulation/labMegaprojects.test.ts src/simulation/verifierRound207ResearchTeams.test.ts src/simulation/verifierRound208ResearchTeams.test.ts` | 3 files; 13 tests passed and 2 independent Round-208 provenance tests failed. Existing candidate and Round-207 regression tests passed. |
| `E2E_PORT=5481 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-208-research-teams.spec.ts --config=playwright.config.ts` | 4 pinned Chromium tests passed. Blocked, choice/pause/resume, completed reward/team fit, and Info geometry were exercised. |
| `E2E_PORT=5482 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-206-research-teams.spec.ts tests/e2e/round-207-research-teams.spec.ts --config=playwright.config.ts` | 6 pinned Chromium tests passed at 320px, 393px, and enlarged text; team, active, choice, Info, and no-clipping boundaries passed. |
| Temporary Vite server plus pinned Playwright page/console-error probe at 393px | Candidate loaded with title `The Goldilocks Engine`; no page errors or console errors. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-208-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5483 ./scripts/verify --profile=development` | Catalog/setup/format/lint/typecheck passed. Canonical unit lane stopped with 135 files, 736 passed and 2 failed of 738 tests; both failures are the independent Round-208 probes. The gate therefore did not reach balance/build/audit/root-browser/Pages lanes. |
| `npm run build` | Passed; existing Vite large-chunk advisory only. |
| `npm run balance:laboratory` | Passed: `24/24 valid, 24 completed, 24 endings, 17 passed experiments`. |
| `npm audit --omit=dev --audit-level=high` | Passed: 0 production vulnerabilities. |
| `node scripts/validate-verification-catalog.mjs` after adding this report/catalog row | Passed; catalog contains the new immutable finding route. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-127: three finite megaprojects use real staged Laboratory pipeline runs | Candidate Lab tests, Round-206/207 regression tests, focused Round-208 unit lane, Laboratory balance, and focused browser lanes | Met on exercised normal paths. |
| D-127: retained complementary lead/support team and visible fit | Focused candidate tests and Round-206/207/208 browser lanes | Met on exercised paths. |
| D-127: existing pipelines/machines/specializations/infrastructure remain prerequisites; projects do not create paid work | Candidate simulation tests, blocked-prerequisite browser case, and Laboratory balance | Met on exercised paths. |
| D-127/D-129: successful and failed stage history is persisted as real, replayable pipeline run keys | Independent ghost-success and ghost-failure probes fail; validator checks key syntax/stage order but does not compare sequences with real pipeline counters | Not met. |
| D-127/D-128: malformed optional rail resets only the megaproject rail | Existing malformed-rail probes pass, but ghost keys with valid shape survive sealed restore | Not met. |
| D-127/D-128: once-only run/choice/reward accounting and bounded lifecycle remain intact | Existing Round-207 probes pass; focused UI lifecycle and build/balance pass; new provenance boundary fails | Partially met. |
| D-128: Research Teams remains the last Lab SurfacePager page with compact 44px controls and no gameplay scroller | Round-206/207/208 pinned browser lanes pass at 320/393/enlarged text; independent console probe is clean | Met on exercised browser paths. |
| Existing Research/Career/endings/offline/Prestige/schema-7/PWA boundaries remain authoritative | Unit/static checks, focused browser lanes, build, balance, and audit pass; canonical gate stops at the independent unit defect | Partially evidenced. |
| Reproducible setup/startup/checking | Repository-local setup, pinned Playwright startup, focused E2E, canonical development command, and clean process teardown were exercised | Met for available local lanes; canonical profile is blocked by candidate defect. |

## Rule-of-Three evidence

1. **Normal** — Existing candidate tests and focused browser flows exercise team
   selection, stage choice, pause/resume, completion, final reward, and fit.
2. **Boundary** — Independent sealed-restore probes forge successful and failed
   `reproducibility:99` keys while the real pipeline has zero completed/failed
   runs; both records remain active instead of resetting the optional rail.
3. **Lifecycle** — Sealed restore, 320/393/enlarged-text browser interaction,
   build, balance, audit, and page/console-error startup checks were exercised.

## Findings

### V-208-001 — Ghost megaproject run keys are accepted without real pipeline provenance

- Severity: High; blocks PASS.
- Related requirements: D-127 real pipeline accounting and malformed-rail
  recovery; D-129 replayable `pipeline:sequence` history.
- Expected: each credited run key must correspond to an actual completed or
  failed run in the referenced Laboratory pipeline. If a sealed record carries
  a successful or failed key outside the pipeline's persisted counters, the
  optional megaproject rail must reset to the available board while preserving
  surrounding Laboratory state.
- Actual: restore accepts `reproducibility:99` when that pipeline has
  `completedRuns: 0`, `failedRuns: 0`, and `lastRunTick: null`. Both a
  `successfulRuns: 1` choice record and a `failedRuns: 1` active record retain
  `activeProjectId: "evidence-atlas"` after restore.
- Reproduction: run
  `./node_modules/.bin/vitest run --coverage=false src/simulation/verifierRound208ResearchTeams.test.ts`.
  The forged records are built in the first two tests of
  `src/simulation/verifierRound208ResearchTeams.test.ts`; each expected a null
  active project and received `"evidence-atlas"`.
- Concrete evidence: the focused probe reports 2 failed / 1 passed; the
  canonical development unit lane reports the same 2 failures. Source review
  shows `megaprojectRunHistoryIsCoherent` validates key syntax/order and stage
  replay but never reads `laboratory.pipelines` counters, despite that context
  being passed to `isLaboratoryMegaprojectStateShapeValid`.

## Unverified areas

- The canonical development command stopped at the unit lane because the
  correctable provenance defect fails. Its later balance/build/audit/root
  browser/Pages lanes were not reached in that invocation; build, focused
  Laboratory balance, and audit were run separately above.
- WebKit, native VoiceOver/TalkBack, physical-device performance, and the
  parked M7B commercial gate remain outside this development candidate under
  D-044.

## Residual risks

- A forged run sequence that names a valid stage lane but never occurred in the
  corresponding pipeline can still advance or preserve a project through
  sealed restore.
- The repair must retain the passing duplicate/order, wrong-lane, failed-trace,
  reward-provenance, timestamp, team-fit, and 320/393 portrait regressions
  while adding actual pipeline-counter provenance.
- Vite continues to emit its existing large-chunk advisory.
