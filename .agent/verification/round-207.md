# Verification Round 207 — Research Teams restore and compact deck repair

Candidate SHA: `1c8729c4c7aa1b029111a08dff28678f9d2d95b5`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier edits; it matched the supplied
  candidate exactly. The initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status --json`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, the full relevant plan/decision/archive
  route, D-040, D-127, and D-128.
- D-127 requires three finite projects, real successful/failed Lab pipeline
  progress, retained lead/support fit, existing Lab prerequisites, once-only
  run/choice/reward accounting, malformed optional-rail reset, and compact
  SurfacePager presentation. D-128 adds fail-closed available/unfinished
  restore invariants, bounded start ticks, stable Lab labels, and 44px compact
  controls.
- Added only the verifier-owned probe
  `src/simulation/verifierRound207ResearchTeams.test.ts`.

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`.
- Node `v26.8.1`; npm `11.19.0`; Playwright `1.61.1`.
- Pinned npm and Playwright caches were repository-local under `.cache/`.
- The first sandboxed loopback/tsx launches returned `EPERM`; the same
  reproducible commands completed with scoped host permission. Browser and
  balance processes cleaned up.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `./scripts/agent-status --json` | Candidate matched; status parsed cleanly; initial worktree clean. |
| `npm exec vitest run --coverage=false src/simulation/verifierRound206ResearchTeams.test.ts src/simulation/verifierRound207ResearchTeams.test.ts src/simulation/labMegaprojects.test.ts src/simulation/laboratory.test.ts src/simulation/saveFixtures.test.ts src/simulation/longProjects.test.ts` | 6 files; 78 tests passed and the 3 independent Round-207 probes failed, reproducing V-207-001/002/003. Existing Round-206 probes all passed. |
| `npm exec prettier -- --check src/simulation/labMegaprojects.ts src/ui/LaboratoryView.tsx src/ui/styles.css tests/e2e/round-206-research-teams.spec.ts tests/e2e/round-207-research-teams.spec.ts src/simulation/verifierRound206ResearchTeams.test.ts src/simulation/verifierRound207ResearchTeams.test.ts` | Passed. |
| `npm exec eslint -- src/simulation/labMegaprojects.ts src/ui/LaboratoryView.tsx tests/e2e/round-206-research-teams.spec.ts tests/e2e/round-207-research-teams.spec.ts src/simulation/verifierRound206ResearchTeams.test.ts src/simulation/verifierRound207ResearchTeams.test.ts --max-warnings=0`; `npm run typecheck -- --pretty false` | Passed. |
| `E2E_PORT=5601 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/laboratory.spec.ts tests/e2e/round-201-infrastructure.spec.ts tests/e2e/round-206-research-teams.spec.ts tests/e2e/round-207-research-teams.spec.ts --config=playwright.config.ts` | 9 tests passed at 393px, 320px, and enlarged text; Lab route regression and Research Teams deck checks passed. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-207-final-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5602 ./scripts/verify --profile=development` | Catalog/setup/format/lint/typecheck passed; unit stopped the canonical gate at 134 files, 730 passed / 3 failed of 733 tests. The three failures are the independent Round-207 probes. |
| `npm run build` | Passed; existing Vite large-chunk advisory only. |
| `npm run balance:laboratory` | Passed: `24/24 valid, 24 completed, 24 endings, 17 passed experiments`. |
| `npm audit --omit=dev --audit-level=high` | Passed: 0 production vulnerabilities. |
| `E2E_PORT=5603 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e` | 495 pinned Chromium tests passed, including all retained Lab, Research Teams, navigation, persistence, offline, and PWA browser boundaries. |
| `E2E_PORT=5604 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages` | 2 Pages/offline tests passed. |
| `node scripts/validate-verification-catalog.mjs` after adding this report and its catalog rows | Passed: 207 immutable reports, 212 findings, 14 active requirements. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-127: three original finite projects use real staged Lab pipeline runs | `labMegaprojects.test.ts`, Round-206 verifier suite, Laboratory balance, full root browser lane | Met on exercised normal paths. |
| D-127: retained complementary lead/support selection and visible fit | Focused simulation suite and Round-206/Round-207 browser lanes | Met. |
| D-127: existing machines, specializations, pipelines, infrastructure, and overload recovery remain prerequisites; projects do not create paid work | Focused readiness/lifecycle tests, balance, full root browser lane | Met on exercised paths. |
| D-127: failed traces, once-only run keys, one-shot choices, and final rewards cannot duplicate | Existing focused probes pass, but malformed active accounting and completed reward provenance fail V-207-001/002 | Not met. |
| D-127/D-128: malformed optional rail resets only the megaproject rail | Gross malformed and Round-206 malformed probes pass; three valid-shaped cross-field malformed records survive restore | Not met. |
| D-128: started/paused/completed timestamps are bounded and lifecycle-consistent | Bounded-tick checks pass; completion-before-start survives restore as V-207-003 | Not met. |
| D-128: Research Teams is last, explicitly labeled, and existing Lab routes remain reachable | Focused 9-test Lab/Research Teams lane and full 495-test root lane | Met. |
| D-127/D-128: compact dark-blue/cyan/amber deck, Info disclosure, 44px controls, no gameplay scroller at 320/393/enlarged text | Round-206/Round-207 E2E, retained fixed-deck probes, full root lane | Met on exercised browser paths. |
| Existing Research/Career/endings/offline/Prestige/schema-7/PWA boundaries remain authoritative | 81-test focused simulation lane (78 pass + 3 new failures), 495 root Chromium tests, 2 Pages tests, build, balance, audit | Met for exercised non-failing boundaries; canonical gate remains stopped by the new unit failures. |
| Reproducible setup/startup/build and production audit | Canonical setup/static checks, build, audit, pinned browser startup, and Pages lane | Met for locally available lanes. |

## Rule-of-Three evidence

1. **Normal** — Existing project completion tests exercise all three projects
   through real queue/tick pipeline runs, choices, rewards, and restore replay;
   the full browser lane confirms the compact Lab routes.
2. **Boundary** — Wrong-lane, failed-run, duplicate-run, duplicate-choice, and
   Round-206 malformed-rail probes pass; the new active ghost-counter,
   wrong-final-reward, and timestamp-order probes fail against this candidate.
3. **Lifecycle** — Sealed restore/reload, portrait large-text UI, root PWA,
   offline Pages, balance, and production build checks were exercised. The
   malformed cross-field records remain accepted after restore.

## Findings

### V-207-001 — Active project accepts ghost run counters without persisted keys

- Severity: High; blocks PASS.
- Related requirement: D-127 once-only run-key accounting and D-128 optional
  rail recovery.
- Expected: a nonzero `successfulRuns`/`failedRuns` count must have coherent
  persisted run-key provenance; an active record with counters but no keys is
  malformed and restore must reset only the optional megaproject rail.
- Actual: restore retains `activeProjectId: "evidence-atlas"`, status `active`,
  and `successfulRuns: 1` while `creditedRunKeys` is empty.
- Reproduction: run the focused Vitest command above; the forged record is at
  lines 93–114 of
  `src/simulation/verifierRound207ResearchTeams.test.ts`; line 115 expects a
  null active project and receives `"evidence-atlas"`.
- Concrete evidence: the independent probe and canonical unit lane both fail
  with that value.

### V-207-002 — Completed reward is not tied to the selected final choice

- Severity: High; blocks PASS.
- Related requirement: D-127 one-shot/final-reward provenance and malformed
  optional-rail recovery.
- Expected: a completed record's reward must equal the reward attached to its
  selected final-stage choice; a mismatch is malformed and must reset the
  optional rail without exposing the forged reward.
- Actual: restore accepts a completed Evidence Atlas record whose final choice
  is `atlas-private-validation` but whose reward is `atlas-open-protocol`,
  because validation checks only whether the reward exists somewhere in the
  project.
- Reproduction: run the focused Vitest command above; the forged record is at
  lines 123–154 of
  `src/simulation/verifierRound207ResearchTeams.test.ts`; line 155 expects a
  null `lastProjectId` and receives `"evidence-atlas"`.
- Concrete evidence: the independent probe and canonical unit lane both fail
  with the malformed project retained.

### V-207-003 — Completed project can finish before its start tick

- Severity: High; blocks PASS.
- Related requirement: D-128 bounded started/paused/completed lifecycle and
  sealed restore consistency.
- Expected: when both timestamps exist, `completedAtTick` must be at or after
  `startedAtTick`; a completion at tick 20 after a start at tick 30 is
  malformed and must reset only the optional rail.
- Actual: restore accepts the completed record with `startedAtTick: 30` and
  `completedAtTick: 20` when both values are finite and bounded by simulation
  tick 100.
- Reproduction: run the focused Vitest command above; the forged record is at
  lines 163–194 of
  `src/simulation/verifierRound207ResearchTeams.test.ts`; line 195 expects a
  null `lastProjectId` and receives `"evidence-atlas"`.
- Concrete evidence: the independent probe and canonical unit lane both fail
  with the malformed project retained.

## Unverified areas

- The canonical development profile stops at the unit lane because the three
  correctable candidate defects fail. Build, audit, balance, full Chromium,
  and Pages lanes were run separately and are recorded above.
- WebKit, native VoiceOver/TalkBack, physical-device performance, and the
  parked M7B commercial gate remain outside this development candidate under
  D-044.

## Residual risks

- The megaproject validator remains weaker than the analogous long-project
  validator on cross-field reward provenance and timestamp ordering.
- A future repair must preserve the already-passing available-rail,
  unfinished-reward, route-label, queue/tick, failed-trace, and portrait
  regression boundaries while failing closed on these three cases.
- Vite continues to emit its existing large-chunk advisory.
