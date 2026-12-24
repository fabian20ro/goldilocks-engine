# Verification Round 211 — serialized canonical unit lane

Candidate SHA: `1b608a2d99e66d2a45bced547e660ce6e12ef35d`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier edits. It matched the supplied
  candidate exactly; the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status --json`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, the catalog, and the full applicable
  plan/decision/archive route.
- Candidate changes are limited to the canonical unit command, its workflow
  assertions, and the handoff. No production gameplay code changed.
- The independent checklist covers the deterministic verification-tooling
  contract, the retained M7D save/recovery boundary, the Research Teams/Lab
  regression boundary, setup/startup, and the locally testable development
  lanes.

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`.
- Node `v26.8.1`; npm `11.19.0`; Playwright `1.61.1`.
- Playwright and npm use repository-local `.cache` paths. The first loopback
  launch was sandbox-denied with `EPERM`; the same pinned browser command was
  rerun with scoped host permission and cleaned up its server process.
- `./scripts/agent-status --json` parsed successfully and confirmed the live
  candidate SHA.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short`; `./scripts/agent-status --json` | Candidate matched; initial and final pre-report worktree were clean; status parsed cleanly. |
| `npm exec vitest run --coverage=false src/test/agentWorkflowRouting.test.ts src/test/verifierRound083Workflow.test.ts src/test/verifyWorkflow.test.ts` | 3 files; 16 tests passed. |
| `npm run validate:verification-catalog`; `sh -n scripts/verify`; `git diff --check` | Passed. |
| `npm run test:canonical-unit` | One focused run passed: 138 files, 747 tests, coverage thresholds passed. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-211-independent npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright E2E_PORT=5521 ./scripts/verify --profile=development` | Catalog, setup, format, lint, and typecheck passed. The canonical unit lane stopped at 137/138 files: 746/747 tests passed; `src/simulation/careerBalance.test.ts` exceeded its existing 5-second timeout at 6033ms. Balance, audit, root browser, PWA, and Pages lanes were not reached. |
| `./node_modules/.bin/vitest run --coverage=false --maxWorkers=1 src/simulation/careerBalance.test.ts` | Passed in isolation in 3.42s; this demonstrates timing sensitivity, not a reliable full-gate repair. |
| `npm run test:canonical-unit` (repeat after the failed gate) | Passed again: 138 files, 747 tests, coverage thresholds passed. The canonical command nevertheless has a reproducible failure occurrence under the same candidate and is not stable evidence. |
| `npm run balance` (scoped host permission) | Numeric prototype and first-session lanes passed; the 20,001-seed upgrade lane was still CPU-bound after 12 minutes and was interrupted to avoid leaving a process running. |
| `npm run balance:progression && npm run balance:career && npm run balance:evaluation && npm run balance:research && npm run balance:hype-fear && npm run balance:laboratory` (scoped host permission) | All remaining balance lanes passed: 41 progression, 101 career, 121 evaluation, 121 research, 121 hype/fear, and 24/24 Laboratory scenarios. |
| `npm run build` | Passed; Vite emitted only the existing large-chunk advisory. |
| `npm audit --omit=dev --audit-level=high` | Could not query `registry.npmjs.org` (`ENOTFOUND`); no audit result was available. |
| Focused Lab/Research Teams Vitest suite (`labMegaprojects`, rounds 209–210, `laboratory`) | 4 files; 41 tests passed. |
| Pinned Chromium focused E2E at 320px/393px and enlarged text (`laboratory.spec.ts`, rounds 206–208) | 10/11 passed. One existing test failed before its pause assertion because a non-exact locator matched three legitimate “Map the unknowns” elements; no production assertion or browser-process leak was observed. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Canonical unit lane is repository-local, serialized, and asserted by workflow tests | `package.json`, `scripts/verify`, 3 focused workflow files, 16 passing tests | Implemented, but insufficient to make the full canonical lane reliable. |
| Canonical development profile reaches every locally testable lane and exits cleanly | One exact final `./scripts/verify --profile=development` invocation stopped in unit at 746/747 | Not met. |
| M7D save/recovery and retained Research Teams/Lab behavior remain intact | 747-test focused rerun, 41 focused simulation tests, and 10 passing targeted Chromium flows | Met on exercised paths; broad canonical coverage stopped before later lanes. |
| Balance and production build remain runnable | Non-upgrade balance lanes passed; build passed; upgrade lane did not finish within 12 minutes | Partially evidenced; the complete balance lane remains unverified. |
| Reproducible browser setup/startup and portrait UI behavior | Scoped pinned Chromium run exercised 320px, 393px, enlarged text, persistence, teams, blockers, choice, pause/resume, completion, and Info; 10/11 passed | Setup met; one existing test-harness selector failure remains. |
| Production dependency audit | Network request to npm registry failed with `ENOTFOUND` | Unverified due unavailable external registry. |

## Rule-of-Three evidence

1. **Normal** — Workflow routing, serialized unit execution, focused Lab
   settlement tests, balance lanes, build, and the normal Research Teams
   browser flows passed.
2. **Boundary** — The canonical serialized unit lane crossed its existing
   5-second `careerBalance` timeout and stopped the development profile; the
   targeted browser boundary also exposed a strict locator ambiguity rather
   than silently passing an assertion.
3. **Lifecycle** — Focused browser persistence/reload and pause/resume paths,
   Lab restore tests, and a second full serialized unit run passed, but the
   one failed canonical run prevents claiming a deterministic release gate.

## Findings

### V-211-001 — Major — canonical serialized lane remains timing-sensitive

- Related requirement: repository-independent canonical development
  verification; the `scripts/verify` unit lane must complete with existing
  test budgets.
- Expected: the candidate's new `test:canonical-unit` lane reliably completes
  all 747 tests and allows `./scripts/verify --profile=development` to reach
  every local lane.
- Actual: the exact final canonical command exited in the unit step with
  `careerBalance.test.ts` at 6033ms against its existing 5000ms timeout,
  leaving 746/747 tests passed and all later canonical lanes unrun. The same
  command passed in an earlier focused run and in a later repeat, proving
  timing variance but not a deterministic repair.
- Reproduction: run
  `VERIFY_EVIDENCE_DIR=.cache/verification/round-211-independent npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright E2E_PORT=5521 ./scripts/verify --profile=development`.
  The captured failure is in
  `.cache/verification/round-211-independent/unit.log`.
- Concrete evidence: the candidate selects `vitest run --coverage
  --maxWorkers=1`; the failed lane reports `Test Files 1 failed | 137 passed`
  and `Tests 1 failed | 746 passed (747)` while the isolated and repeat runs
  pass. A worker-count change alone does not make the canonical gate stable on
  this host.
- Blocks PASS: yes. This is a correctable repository-tooling defect, not a
  missing credential or unavailable required service; no production repair was
  made by the Verifier.

## Unverified areas

- The canonical profile did not reach its own balance, production audit, root
  browser/PWA, or Pages/offline lanes after the unit timeout.
- The full 20,001-seed upgrade balance lane was interrupted after 12 minutes;
  no pass/fail result was claimed.
- The npm audit service was unavailable from this environment.
- WebKit, native VoiceOver/TalkBack, physical-device performance, and the
  parked M7B commercial gate remain outside this development candidate under
  D-044.

## Residual risks

- A fresh candidate must make the canonical unit lane deterministic without
  weakening tests, increasing test budgets, or skipping later lanes.
- The existing targeted browser selector should be made exact in a future
  verifier-owned test maintenance change; its current failure is a harness
  ambiguity, not evidence of a gameplay regression.
- Vite's large-chunk advisory and the D-109 offline single-player boundary
  remain unchanged.
