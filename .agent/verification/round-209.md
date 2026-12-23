# Verification Round 209 — Research Teams per-pipeline outcome provenance

Candidate SHA: `58a0343289420c8b1338d7fd37c89bac622c8ca3`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier edits. It matched the supplied
  candidate exactly. The initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status --json`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, `plan.md` §7.4 and Milestone 6, D-040,
  D-127–D-130, and immutable rounds 206–208.
- D-127 requires successful and failed megaproject progress to come from real
  Laboratory pipeline runs. D-129 requires replayable run-key history. D-130
  binds each key to the real pipeline counters and requires aggregate bounds.
- Added only the verifier-owned adversarial test
  `src/simulation/verifierRound209ResearchTeams.test.ts`. No production code was
  changed.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine`.
- Node `v26.8.1`, npm `11.19.0`, Vitest `4.1.12`, Playwright `1.61.1`.
- Repository-local npm and Playwright caches under `.cache/`.
- The first sandboxed Playwright launch was denied at the loopback boundary
  with `EPERM`. The same pinned browser command passed after scoped host
  permission. The browser process exited cleanly.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `./scripts/agent-status --json` | Candidate matched; status parsed cleanly; initial worktree clean. |
| `npm exec vitest run --coverage=false src/simulation/labMegaprojects.test.ts src/simulation/verifierRound208ResearchTeams.test.ts src/simulation/verifierRound209ResearchTeams.test.ts` | Existing Lab and Round-208 suites passed, 13 tests. Independent Round-209 probe failed, 1 test. |
| `E2E_PORT=5491 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/laboratory.spec.ts tests/e2e/round-206-research-teams.spec.ts tests/e2e/round-207-research-teams.spec.ts tests/e2e/round-208-research-teams.spec.ts --config=playwright.config.ts` | First launch blocked by sandbox `EPERM` before the server started. |
| Same pinned Playwright command with scoped host permission | 11/11 browser tests passed. Lab persistence, team selection, active/choice/resume, completion reward, Info, 320px, 393px, and enlarged text passed. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-209-final-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5492 ./scripts/verify --profile=development` | Catalog, setup, format, lint, and typecheck passed. Unit lane stopped at 136 files, 739 passed and 1 failed of 740 tests. Later canonical lanes were not reached. Evidence is under `.cache/verification/round-209-final-verifier/`. |
| `git diff --check` | Passed. |
| `node scripts/validate-verification-catalog.mjs` | Passed: 209 immutable reports, 214 findings, 14 active requirements. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-127: three finite megaprojects use real Lab pipeline runs | Candidate unit suite, Round-206–208 regressions, and 11 browser tests | Normal paths pass. |
| D-127: complementary teams, differentiated choices, and distinct rewards | Focused and browser suites | Normal paths pass. |
| D-127/D-129: successful and failed stage history is tied to actual pipeline outcome | Independent Round-209 restore probe | Not met. A successful project counter can use a sequence whose referenced pipeline run is failed. |
| D-128/D-130: malformed optional rail resets safely and per-pipeline provenance is enforced | Rounds 206–208 probes plus Round-209 probe | Not met. Aggregate bounds across unrelated pipelines allow the forged record. |
| D-129: duplicate/order/timestamp/reward lifecycle guards | Round-207/208 probes and focused browser paths | Passed on exercised paths. |
| Research Teams portrait UI and lifecycle | 11/11 pinned Playwright tests at 320/393 and enlarged text | Passed on exercised paths. |
| Reproducible setup and canonical checking | Repository-local setup, pinned browser command, development profile | Setup and early canonical lanes passed. Canonical run stopped at the correctable unit defect. |

## Rule-of-Three evidence

1. **Normal** — Existing Lab and Research Teams unit/browser suites pass team
   selection, stage progress, choices, pause/resume, completion, final reward,
   and Info behavior.
2. **Boundary** — The independent probe seals a record with a successful
   `reproducibility:1` key while the reproducibility pipeline reports one failed
   run and no successful runs. Another pipeline reports one successful run so
   the candidate's cross-pipeline aggregate check is satisfied. Restore keeps
   the active project instead of resetting the optional rail.
3. **Lifecycle** — Sealed restore, focused Lab browser journeys, enlarged text,
   startup retry, and the canonical unit lane were exercised.

## Findings

### V-209-001 — Successful megaproject credit can use a failed pipeline sequence

- Severity: High. Blocks PASS.
- Related requirements: D-127 real successful/failed pipeline progress,
  D-129 replayable run history, D-130 per-pipeline provenance and malformed
  optional-rail recovery.
- Expected behavior: A `successfulRuns` megaproject record whose credited key is
  `reproducibility:1` must be rejected when the referenced reproducibility
  pipeline has `completedRuns=0` and `failedRuns=1`, even when another unrelated
  pipeline has a successful run. Restore should reset only the optional
  megaproject rail to the available board.
- Actual behavior: Restore accepts the record and keeps
  `activeProjectId="evidence-atlas"` with `successfulRuns=1`.
- Reproduction: Run
  `npm exec vitest run --coverage=false src/simulation/verifierRound209ResearchTeams.test.ts`.
  The probe starts a valid Evidence Atlas team, sets the referenced
  reproducibility lane to one failure, sets an unrelated research lane to one
  success, and restores a record crediting `reproducibility:1` as successful.
- Concrete evidence: The assertion expecting a null active project receives
  `"evidence-atlas"`. `isLaboratoryMegaprojectStateShapeValid` checks the
  referenced lane's total sequence bound but compares `aggregateSuccessfulRuns`
  to total completed runs across all Lab pipelines. It does not ensure the
  referenced sequence belongs to the pipeline's completed outcome budget.
- Blocks PASS: Yes. A malformed sealed record can advance a project using a
  failed experiment while preserving the surrounding run.

## Unverified areas

- The canonical development command stopped at the unit lane after the
  independent failure. Balance, build, production audit, full root browser, and
  Pages/offline lanes were not reached in that invocation. Focused browser and
  existing Lab suites passed separately.
- WebKit, native VoiceOver/TalkBack, physical-device performance, and the
  parked M7B commercial gate remain outside this development candidate under
  D-044.

## Residual risks

- The candidate accepts a per-pipeline sequence bound and aggregate outcome
  bounds, but those checks are insufficient to prove that a credited success
  came from a successful run on the same referenced pipeline.
- Vite continues to emit its existing large-chunk advisory.
- The offline single-player threat boundary recorded by D-109 remains in force.
