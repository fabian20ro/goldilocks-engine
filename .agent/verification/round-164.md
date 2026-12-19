# Verification Round 164 — PWA native handoff lifecycle

Candidate SHA: `ac3adc72e72b75dfdb494d487104f7a1a7235eca`

VERDICT: FAIL

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine`, branch `agent/implementation`.
- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`.
- Pinned Playwright `1.61.1` with browsers in `.cache/ms-playwright`.
- Captured `git rev-parse HEAD` before verifier changes. It matched the supplied
  candidate SHA exactly. The candidate worktree was clean at capture.
- `./scripts/agent-status` parsed successfully. The candidate descends from the
  last accepted Round-155 verifier and contains unresolved PWA findings from
  Rounds 157–163.
- No production implementation files were changed by this verifier. Changes are
  limited to this immutable report and its catalog route entry.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | PASS; exact SHA matched and status parsed. |
| `npm run format:check`; `npm run lint -- --no-warn-ignored`; `npm run typecheck -- --pretty false` | PASS. |
| `npm run test:save-stability` | PASS; 2 files, 39 tests. |
| `npx vitest run --coverage=false src/simulation/opportunities.test.ts` | PASS; 1 file, 30 tests. |
| `E2E_PORT=5411 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/pwa-update.spec.ts --reporter=line` | PASS; 23/23. |
| `E2E_PORT=5412 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts --repeat-each=100 --reporter=line` | FAIL; 198/200. Two root A-to-B cases failed during the required offline reload with `page.reload: net::ERR_FAILED`. The trace shows the same-build worker install failing after offline mode was enabled while the page was still registering. |
| `E2E_PORT=5413 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-029.spec.ts --repeat-each=20 --reporter=line` | FAIL; 19/20. One A-to-B-to-C root transition left app/controller on B while Worker/cache were C. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-164-final-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5414 ./scripts/verify --profile=development` | FAIL at root browser/PWA; catalog/setup/format/lint/typecheck, unit 487/487, balances, build, and production audit passed. Root browser reached 432/433, then `tests/e2e/pwa-update.spec.ts:915` failed because the page execution context was destroyed by navigation in the root-B/Pages-A-cache lifecycle. Pages/offline did not run after the root browser stop. |
| `npm run validate:verification-catalog` | PASS before adding this Round-164 route, and the route was added for this report. |

The first browser launches required the same scoped loopback permission used by
the retained verifier rounds. The pinned server and browser processes exited
with each command.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| M7D-SAVE-002 normal PWA A→B update and strict app/controller/Worker/cache identity | Full `pwa-update.spec.ts` 23/23; canonical browser reached 432/433 | Pass in the isolated suite, but the canonical lane remains incomplete. |
| M7D-SAVE-002 failed-manifest and stalled-asset recovery | Full `pwa-update.spec.ts` 23/23 | Pass in the exercised failure paths. |
| M7D-SAVE-002 root/Pages scope isolation through A→B→C, save, and offline reload | Round-029 19/20 | Fail, V-164-001. |
| M7D-SAVE-002 repeated controller/document identity convergence | Round-028 198/200; canonical root browser 432/433 | Fail, V-164-001. |
| M7D save stability and persistence boundary | Save stability 39/39; canonical unit 487/487 | Pass in exercised lanes. |
| Existing portrait, navigation, accessibility, and opportunity regression boundaries | Canonical root browser through 432 tests; opportunity unit 30/30 | The completed checks pass, but canonical acceptance stopped before its final browser case. |
| Parked M7B WebKit/native/performance evidence | D-044 | Explicitly unverified and parked. |

## Findings

### V-164-001 — PWA repair still has an intermittent document/controller lifecycle race

- Severity: high; blocks acceptance.
- Related requirement: M7D-SAVE-002, D-097–D-098, and the PWA
  update/reload/offline contract in `plan.md` §§20, 23, and 27.
- Expected behavior: after every verified deployment transition, the document,
  active controller, Worker, cache, and reload marker must converge to one build.
  A cached shell must remain reloadable offline, and a root repair must leave a
  more-specific Pages client isolated through A→B→C.
- Actual behavior has three independent reproductions on this candidate.
  First, two of 200 root/Pages A→B repetitions failed at the offline reload
  with `net::ERR_FAILED`. The trace records app/controller/Worker B before
  offline mode, then a same-build worker install rejection from the offline
  network, followed by the failed document navigation. Second, one of 20
  nested A→B→C repetitions left the root document and controller on B while
  the Worker and root cache were C. Third, the canonical 433-case browser lane
  stopped at 432 passed in the root-B/Pages-A-cache test because the page
  execution context was destroyed by a concurrent navigation while the test
  was reading package identity.
- Reproduction commands:

  ```sh
  E2E_PORT=5412 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
    npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts \
    --repeat-each=100 --reporter=line

  E2E_PORT=5413 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
    npm run test:e2e -- tests/e2e/verifier-round-029.spec.ts \
    --repeat-each=20 --reporter=line
  ```

- Concrete evidence: Round-028 completed `198 passed, 2 failed`, with both
  failures at `tests/e2e/verifier-round-028.spec.ts:292` during offline
  `page.reload`. Round-029 completed `19 passed, 1 failed`, with the mismatch
  at `tests/e2e/verifier-round-029.spec.ts:339` showing B app/controller and C
  Worker/cache. The canonical evidence is
  `.cache/verification/round-164-final-verifier/root-browser-pwa.log`, where
  `pwa-update.spec.ts:915` stopped the lane at `432 passed`.
- Blocking status: yes. The PWA contract requires deterministic identity,
  offline shell continuity, and nested scope isolation. Focused 23/23 success
  does not erase the repeated lifecycle failures.

## Unverified areas

- Pages/offline did not run in the final canonical invocation because the root
  browser lane stopped at V-164-001.
- M7B WebKit, native VoiceOver/TalkBack, physical mobile performance,
  battery/thermal, and hosted exact-SHA deployment remain parked or unavailable
  under D-044.

## Residual risks

- The repair handoff has accumulated several event-ordering fixes, but a page
  can still navigate while its identity probe or offline reload is in flight.
  Future repair must preserve strict identity checks, nested scope ownership,
  offline shell retention, and native external-update behavior.
- The canonical development profile is not green for this candidate. No
  publication or deployment was performed.
