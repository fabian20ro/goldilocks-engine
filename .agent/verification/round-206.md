# Verification Round 206 — Research Teams and Megaprojects

Candidate SHA: `db2bd399893388586bc5d3f0e43b3217d217b052`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier edits; it matched the supplied
  candidate exactly. The initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live `./scripts/agent-status
  --json`, `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the
  complete relevant `plan.md`/decision/archive route, D-040, and D-127.
- D-127 requires three finite Lab megaprojects, real successful/failed pipeline
  progress, explicit retained lead/support fit, existing Lab prerequisites and
  recovery, once-only run/choice/reward accounting, malformed optional-rail
  reset, and a compact SurfacePager page at 320px, 393px, and enlarged text.
- Added only the verifier-owned unit probe
  `src/simulation/verifierRound206ResearchTeams.test.ts`; no production file was
  changed.

## Environment and setup

- Node `v26.8.0`, npm `11.6.2`, Vitest `4.1.12`, Playwright `1.61.1`.
- Repository-local `.cache/npm` and `.cache/ms-playwright` used for verification.
- Loopback/browser and tsx IPC launches required scoped host permission because
  the sandbox returned `EPERM`; reruns completed and left no server running.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `./scripts/agent-status --json` | Candidate matched; status parsed successfully; clean initial state. |
| `npm exec vitest run --coverage=false src/simulation/verifierRound206ResearchTeams.test.ts` | 7 tests: 5 passed, 2 failed; both failures are candidate defects V-206-001 and V-206-002. |
| `npm exec vitest run --coverage=false src/simulation/labMegaprojects.test.ts src/simulation/laboratory.test.ts src/simulation/saveFixtures.test.ts src/simulation/verifierRound206ResearchTeams.test.ts` | 4 files / 72 tests: 70 passed, 2 failed in the independent verifier file. |
| `E2E_PORT=4174 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-206-research-teams.spec.ts` | 2 passed: 393px team start/no nested vertical scroller and 320px enlarged-text Info/hit-target geometry. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-206-final-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4175 ./scripts/verify --profile=development` | Catalog/setup/format/lint/typecheck passed; unit stopped the canonical gate at 728/730 tests passed, 2 failed. Later canonical lanes were not reached. |
| `npm run balance:laboratory` | Passed: `24/24 valid, 24 completed, 24 endings, 17 passed experiments`. |
| `npm run build` | Passed; existing Vite large-chunk advisory only. |
| `npm audit --omit=dev --audit-level=high` | Passed: 0 production vulnerabilities (after scoped network permission). |
| `E2E_PORT=4176 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e` | 491 tests: 488 passed, 3 failed. The two new Round-206 tests passed; retained Lab/infrastructure regressions are V-206-003. |
| `E2E_PORT=4177 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages` | 2 passed; Pages/offline shell remained operable. |

The aggregate `npm run balance` was also started independently after the
canonical unit stop. Its first-session lane passed, but the 20,001-seed
upgrade lane was manually stopped after more than seven minutes without a
result; the focused Laboratory balance above is the recorded balance evidence.

## Requirement matrix

| D-127 requirement | Evidence | Result |
| --- | --- | --- |
| Three original finite projects with real staged Lab pipeline progress | Candidate source inspection; `labMegaprojects.test.ts`; independent start/queue/tick probe; Round-206 E2E starts Evidence Atlas | Met on exercised normal paths |
| Retained complementary lead/support selection and visible team fit | Independent prerequisite/readiness probe; Round-206 E2E selects Mira Voss + Eli Sato and starts the project | Met |
| Existing machines, specializations, pipelines, infrastructure, and overload recovery remain the prerequisites; projects do not create paid work | Focused Lab/megaproject tests, Laboratory balance, source inspection, and new E2E | Met on exercised paths |
| Failed traces, once-only run keys, one-shot choices, and no duplicate rewards | Queue/tick/restore replay probe and wrong-stage choice probe pass; malformed reward recovery fails (V-206-002) | Not met |
| Malformed optional megaproject rail resets only to the available board | Gross malformed rail recovery passes, but semantically inconsistent counter and unfinished-reward rails survive restore (V-206-001, V-206-002) | Not met |
| Existing Lab SurfacePager remains usable while the new page is compact and non-scrolling | New 320/393/enlarged-text E2E passes; 3 retained Lab/infrastructure E2E failures after page insertion (V-206-003) | Not met |
| Existing Research/Career/endings/offline/Prestige/schema-7 behavior remains authoritative | 70 focused simulation tests, 488 root browser tests, build, Laboratory balance, and Pages/offline lane pass; full canonical gate is blocked by unit failures | Partially evidenced |
| Reproducible setup/startup/build and production audit | Setup, typecheck, build, audit, new/root browser, and Pages lanes pass; canonical gate stops at unit | Partially evidenced |

## Rule-of-Three evidence

1. **Normal** — A valid retained team starts Evidence Atlas; real queued Lab
   work advances the active stage and remains idempotent through sealed restore.
2. **Boundary** — Wrong-stage choices and incompatible role/infrastructure
   prerequisites are rejected, but semantically malformed rails preserve ghost
   credits and an unfinished final reward.
3. **Lifecycle** — Queue/tick/reload/replay and 320/393/enlarged-text browser
   flows were exercised; the inserted SurfacePager page breaks three retained
   Lab/infrastructure browser routes.

## Findings

### V-206-001 — Semantically malformed optional rail preserves ghost credits

- Severity: High; blocks PASS.
- Related requirement: D-127 accounting/lifecycle and malformed-rail recovery.
- Expected: a sealed restore with an `available` project carrying
  `creditedRunKeys`, `successfulRuns`, and nonzero `teamScore` but no coherent
  stage/run provenance resets the megaproject rail to the available board while
  preserving the surrounding Lab state.
- Actual: restore accepts the field-shaped record and retains
  `creditedRunKeys: ["ghost-run"]`, `successfulRuns: 1`, and `teamScore: 0.9`.
- Reproduction: run the verifier test
  `resets semantically inconsistent optional-rail counters instead of
  preserving ghost credits` in
  `src/simulation/verifierRound206ResearchTeams.test.ts`; the forged valid
  Lab save is built at lines 220–243 and the observed failure is at lines
  248–250.
- Evidence: focused and canonical unit lanes both reproduce the failure.

### V-206-002 — Unfinished project retains a final reward through restore

- Severity: High; blocks PASS.
- Related requirement: D-127 one-shot/final-reward and malformed-rail recovery.
- Expected: `rewardId` is present only on a completed project. An active,
  unfinished record containing a final reward is malformed and the optional
  rail must reset without exposing that reward.
- Actual: restore retains `status: "active"`, `activeProjectId:
  "evidence-atlas"`, and `rewardId: "atlas-open-protocol"`.
- Reproduction: run the verifier test `does not retain a final reward on an
  unfinished project rail`; the forged active record is built at lines 262–287
  and the observed failure is at lines 292–294.
- Evidence: focused and canonical unit lanes both reproduce the failure.

### V-206-003 — New SurfacePager page shifts retained Lab route labels

- Severity: Medium; blocks PASS.
- Related requirement: D-127 SurfacePager integration and existing Lab
  lifecycle/presentation regression boundary.
- Expected: adding Research teams as a Lab page must retain reachable existing
  Machines, Pipelines, Infrastructure, and founding surfaces under the
  repository's established Lab navigation contract.
- Actual: Research teams is inserted at SurfacePager index 2, shifting all later
  fallback `Laboratory section N` labels. The retained `laboratory.spec.ts`
  cannot reach Machines at section 4, and both
  `round-201-infrastructure.spec.ts` cases cannot find section 3.
- Reproduction: run `E2E_PORT=4176 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright
  npm run test:e2e`; failures are:
  `tests/e2e/laboratory.spec.ts:61:1`,
  `tests/e2e/round-201-infrastructure.spec.ts:56:1`, and
  `tests/e2e/round-201-infrastructure.spec.ts:148:1`.
- Evidence: full pinned Chromium lane reports 488 passed and exactly these 3
  failures; the new Round-206 browser tests pass.

## Unverified areas

- The canonical development command did not reach its balance/build/audit/root
  browser/Pages stages because unit failures stop the script. Those later
  stages were run separately where practical and are recorded above.
- Full aggregate balance was not completed after the long upgrade lane was
  stopped; focused Laboratory balance passed.
- WebKit, native VoiceOver/TalkBack, physical-device performance, and the
  parked M7B commercial gate remain outside the development lane under D-044.

## Residual risks

- The current state validator checks rail field shapes but not the cross-field
  invariants needed to fail closed on ghost run credits or pre-completion
  rewards.
- SurfacePager fallback section numbering is not stable when a page is inserted;
  future Lab pages can repeat this regression unless the route labels/order are
  made explicit.
- Vite continues to emit its existing large-chunk advisory.
