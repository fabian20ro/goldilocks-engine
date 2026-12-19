# Round 163 independent verification

Candidate SHA: `3bc4efd8baf51eb68f20068c7bc68f0b65af6849`

VERDICT: FAIL

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`
- Branch: `agent/implementation`
- Node/npm project setup from `./scripts/setup`
- Pinned Playwright browsers from `.cache/ms-playwright`
- Candidate was captured before any verifier file changes and matched the
  supplied SHA exactly.
- The first unprivileged browser launch was blocked by loopback `EPERM` before
  tests started. The same pinned command was rerun with the required local
  server permission and completed.

## Commands executed

- `./scripts/agent-status` — passed
- `npm run format:check` — passed
- `npm run lint -- --no-warn-ignored` — passed
- `npm run typecheck -- --pretty false` — passed
- `npm run validate:verification-catalog` — passed before this report
- `E2E_PORT=5320 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts --repeat-each=20 --reporter=line` — 40/40 passed
- `E2E_PORT=5321 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-029.spec.ts --repeat-each=20 --reporter=line` — 20/20 passed
- `E2E_PORT=5322 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/pwa-update.spec.ts --reporter=line` — 23/23 passed
- `E2E_PORT=5323 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts --repeat-each=50 --reporter=line` — 99/100 passed
- `npm run test:save-stability` — 39/39 passed
- `E2E_PORT=5324 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-141-adversarial.spec.ts --repeat-each=5 --reporter=line` — 9/10 passed. One tutorial-dismiss timeout occurred in the unrelated readiness fixture.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-163-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5325 ./scripts/verify --profile=development` — exited 0. Catalog, setup, format, lint, typecheck, unit 487/487, balances, build, production audit, root browser/PWA 433/433, and Pages/offline 2/2 passed. M7B remained blocked under D-044.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| M7D-SAVE-002 normal PWA A→B update and reload | Full PWA contract 23/23; canonical root browser 433/433 | Pass in these runs |
| M7D-SAVE-002 failed-manifest and stalled-asset recovery | Full PWA contract 23/23 | Pass in this run |
| M7D-SAVE-002 root/Pages scope isolation and A→B→C offline lifecycle | Round-029 20/20; canonical Pages/offline 2/2 | Pass in these runs |
| M7D-SAVE-002 repeated controller/document identity convergence | Round-028 stress 99/100 | **Fail** |
| M7D save stability and persistence boundary | Save stability 39/39; canonical unit 487/487 | Pass |
| Existing portrait, reload/offline, and navigation regressions | Canonical root browser 433/433 | Pass in the canonical run |

## Findings

### V-163-001 — Pages A→B repair still has an intermittent lost reload wakeup

- Severity: blocking
- Related requirement: M7D-SAVE-002, D-097, and the PWA update/reload/offline
  contract in `plan.md` §§20, 23, and 27
- Expected behavior: after a Pages A→B update, the document must converge as
  one identity. Its app content, active controller, Worker build, cache, and
  reload marker must all identify B before the update is considered settled.
- Actual behavior: one run in a 100-case independent stress left the Pages
  document on app A while its controller, Worker, and cache were B. The reload
  marker was absent. The document/controller mismatch remained for the full
  20-second assertion window.
- Reproduction: from a clean checkout of candidate
  `3bc4efd8baf51eb68f20068c7bc68f0b65af6849`, run
  `E2E_PORT=5323 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts --repeat-each=50 --reporter=line`
  with the pinned setup. The failing case was repeat 47, Pages client after
  A→B. The assertion expected app/controller/Worker B and reload marker `1`,
  but received app A, controller/Worker B, B cache, and marker `null`.
- Evidence: command result `99 passed, 1 failed (5.5m)`. The failure was at
  `tests/e2e/verifier-round-028.spec.ts:194` while waiting for the identity
  predicate. The same candidate passed the isolated full PWA suite and the
  single canonical 433-case browser lane, so the defect is intermittent under
  repeated lifecycle load rather than absent.
- Blocking: yes. A mixed document/controller identity violates the strict PWA
  identity contract and can expose stale app state against a new Worker/cache.

## Unverified areas

- M7B WebKit, native VoiceOver/TalkBack, physical mobile performance,
  battery/thermal, and hosted exact-SHA deployment remain parked or unavailable
  under D-044.
- The readiness probe had one unrelated tutorial-dismiss timeout in 10 repeats.
  Its other 9 cases passed, and the canonical lane's corresponding cases passed.
- The high-repeat failure does not provide a browser-visible screenshot because
  the assertion captured the mismatch through the identity probe. Its Playwright
  trace and error context are retained under the test-results directory from
  the run.

## Residual risks

- The controllerchange replay repair reduces the race but does not make the
  Pages document/controller handoff deterministic. A subsequent repair must
  preserve strict identity checks, nested scope ownership, offline shell
  retention, and native external-update behavior.
- The canonical gate is green for this candidate, but it is insufficient to
  override the independent repeated-stress failure.
