# Round 175 independent verification

Candidate SHA: `fc341f2ec41271774cde35c1696eef56dc29f89e`

VERDICT: FAIL

## Environment and setup

- macOS ARM64 workspace; Node `v26.8.1`, npm `11.19.0`, repository-pinned
  Playwright `1.61.1` and Vitest `4.1.10`.
- `git rev-parse HEAD` was captured before verifier changes and matched the
  Orchestrator-supplied candidate SHA exactly.
- The candidate worktree was clean at capture. The verifier added only
  `src/simulation/verifier-round-175-auto-jobs.test.ts` and this report.
- `./scripts/agent-status --json` parsed successfully; the catalog was valid
  before this report's new finding was added.
- Browser/npm caches remained in ignored repository-local `.cache` paths.

## Commands executed and results

- `git rev-parse HEAD`; `git status --short`; `./scripts/agent-status --json` —
  exact SHA matched, status parsed, and the candidate was clean before
  verifier artifacts.
- `npm run format:check`; `npm run lint`; `npm run typecheck` — passed.
- `npx vitest run --coverage=false src/simulation/autoJobs.test.ts
  src/simulation/verifier-round-175-auto-jobs.test.ts` — 10/11 passed; the
  independent malformed-unlock test failed as expected for the candidate.
- `npx vitest run --coverage=false
  src/simulation/verifier-round-175-auto-jobs.test.ts --reporter=verbose` —
  1/2 independent tests passed; the first failed at line 26 because restored
  `autoJobs.unlocked` was `true`, not the required `false`.
- `E2E_PORT=5335 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run
  test:e2e -- tests/e2e/round-175-auto-jobs.spec.ts --reporter=line` — 3/3
  passed at 320×693, 393×742, and enlarged text.
- Full independent browser lane:
  `E2E_PORT=5337 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run
  test:e2e -- --reporter=line` — 444/444 passed, including existing save,
  Worker/offline/PWA, navigation, and Auto Jobs regressions. The run completed
  in 8.9 minutes.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-175-final-verifier
  npm_config_cache="$PWD/.cache/npm"
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5336
  ./scripts/verify --profile=development` — catalog/setup/format/lint/typecheck
  passed; the canonical lane stopped at unit tests with 559/560 passed and did
  not run later balance/build/browser/Pages lanes because the independent unit
  failure is a candidate defect.
- Read-only TypeScript probe with repository-pinned `tsx` (host permission was
  required after the sandbox denied its IPC socket): a sealed save with
  `jobs.completed=0`, `resources.reputation=0`, `money=20`, but forged
  `autoJobs={unlocked:true,enabled:true,minMarginPercent:0,reserveCash:0}`
  restored as `unlocked:true`, previewed Interactive Chat with expected net
  `1.239`, and accepted one task with `source:"auto"` on the next tick.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Auto Jobs unlocks only after three successful manual Jobs and 0.10 reputation; unlock remains permanent once earned | Candidate `autoJobs.test.ts` covers the normal gate and earned-unlock persistence; independent test covers earned unlock after reputation falls, but the forged durable unlock bypass fails | Fail |
| Explicit opt-in policy with off switch, reserve cash, minimum estimated margin, preferred workload, preview, and safe fallback | Candidate unit suite plus Round 175 Playwright flow; 3/3 focused browser tests pass at both portraits and enlarged text | Pass |
| Online Worker tick only; manual active/waiting work has priority; quote locked; unsafe, unavailable, unaffordable, break-even, negative, and below-rule work rejected | Candidate Auto Jobs unit cases and 444/444 full browser tests cover normal acceptance, manual priority, margin/reserve boundaries, paused/disabled state, and quote locking | Pass |
| Automatic failures stop policy, record actual cost, and require explicit re-enable; no upgrade/offline duplication | Candidate unit cases cover failure accounting, stop state, clear/restart, and offline-policy separation; focused suite passed these cases | Pass |
| Optional schema-7 `autoJobs` rail validates malformed state and persists counters, net, task, and stop reason | Candidate persistence/malformed tests cover shape-valid persistence and malformed reset, but the independent forged-unlock boundary fails because shape validation accepts an impossible progression | Fail |
| Automatic settlement attribution and existing Jobs pager presentation | Candidate unit ledger assertion, focused Playwright flow, 444/444 full browser lane, and 320/393/enlarged geometry checks | Pass |
| Existing Worker, save/offline, PWA, navigation, and fixed portrait interaction boundaries | Full independent browser lane 444/444; canonical lane reached these only before the unit-stop boundary in prior accepted coverage | Pass for independent browser evidence; canonical aggregate incomplete |
| Parked M7B WebKit/native/performance/commercial evidence | D-044 | Explicitly parked; outside this development verification |

## Findings

### V-175-001 — high — forged durable unlock bypasses the manual progression gate

- Related plan requirement: D-105 Auto Jobs unlock and accounting/save boundary;
  plan idle/automation trust boundary.
- Expected behavior: restore must derive or corroborate the permanent unlock
  from the required three successful manual Jobs and 0.10 reputation. A
  shape-valid save cannot manufacture `unlocked:true`; malformed or
  uncorroborated policy state must restore disabled/locked without automatic
  work.
- Actual behavior: `restoreSimulationState` accepts any shape-valid
  `autoJobs` rail. `isAutoJobsStateValid` checks only field shape and the
  `enabled => unlocked` relation, while `autoJobsUnlockProgress` treats the
  persisted `unlocked` bit as sufficient. A sealed save with zero completed
  jobs and zero reputation therefore restores unlocked and enabled, previews a
  profitable offer when cash is present, and accepts an automatic task.
- Exact reproduction: run
  `npx vitest run --coverage=false
  src/simulation/verifier-round-175-auto-jobs.test.ts --reporter=verbose`.
  The first test constructs `createEstablishedScenarioState(175901)` with
  `jobs.completed=0` and `resources.reputation=0`, seals a policy with
  `unlocked:true, enabled:true`, restores it, and fails at
  `src/simulation/verifier-round-175-auto-jobs.test.ts:26` because the result
  is `true`. The read-only probe with `money=20` additionally observed
  `accepted:1` and `source:"auto"` after one tick.
- Concrete source evidence: `src/simulation/engine.ts:3047-3060` trusts the
  durable bit; `:3063-3105` validates no progression provenance;
  `:8102-8105` restores shape-valid state unchanged.
- Blocking: yes. This violates the explicit unlock gate and allows unearned
  automated progression/resources from a persisted player-authored record.

## Unverified areas

- The canonical development command did not continue past its unit stop, so its
  later deterministic balance, build, production-audit, and Pages/offline
  outputs were not produced for this candidate. The independent root browser
  lane did complete 444/444.
- WebKit parity, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, and hosted deployment remain the explicitly
  parked M7B commercial gate under D-044.

## Residual risks

- Until unlock provenance is cross-validated at restore and command/tick
  boundaries, any shape-valid persisted `autoJobs.unlocked` bit can grant the
  new automation capability without the intended gameplay progression.
- Existing save/PWA lifecycle evidence is strong in the independent Chromium
  lane, but the exact candidate does not have a completed canonical aggregate
  gate because of V-175-001.
