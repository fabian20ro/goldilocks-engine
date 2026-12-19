# Verification Round 165 — explicit PWA update action

Candidate SHA: `f453607fa8d9597e88b1756a5504ce114d368d09`

VERDICT: FAIL

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine`, branch `agent/implementation`.
- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`.
- Pinned Playwright `1.61.1` with browsers in `.cache/ms-playwright`.
- Captured `git rev-parse HEAD` before verifier changes. It matched the supplied
  candidate SHA exactly. The candidate worktree was clean at capture.
- `./scripts/agent-status` parsed successfully. The candidate is descended from
  the last accepted Round-155 verifier and contains the unresolved PWA lifecycle
  finding from Round 164.
- The first focused browser launch was denied loopback listen permission by the
  sandbox. The same pinned command was rerun with the repository's approved
  loopback permission and completed. No production implementation files were
  changed by this verifier.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | PASS; exact SHA matched, status parsed, and the candidate tree was clean. |
| `npm run format:check`; `npm run typecheck`; `npm run lint` | PASS. |
| `npx vitest run --coverage=false src/simulation/opportunities.test.ts` | PASS; 1 file, 30 tests. |
| `E2E_PORT=5235 npm run test:e2e -- tests/e2e/pwa-update.spec.ts tests/e2e/verifier-round-027.spec.ts tests/e2e/verifier-round-028.spec.ts tests/e2e/verifier-round-029.spec.ts tests/e2e/verifier-round-129-pwa-boundary.spec.ts --reporter=line` | FAIL at the stale root URL case; 8 passed, 2 failed, 21 did not run. The same run also failed the nested root/Pages identity case. |
| `E2E_PORT=5236 npm run test:e2e -- tests/e2e/pwa-update.spec.ts -g 'repairs a stale root worker URL identity' --repeat-each=5 --reporter=line` | FAIL; 5/5 repetitions failed after the explicit update click. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-165-verifier E2E_PORT=5237 ./scripts/verify --profile=development` | FAIL at root browser/PWA; catalog/setup/format/lint/typecheck, unit 487/487, balances, build, and production audit passed. Root browser reached 411 passed, 2 failed, and 21 did not run. Pages/offline did not run after the root browser stop. |

The focused and canonical browser commands used the repository-pinned Playwright
and repository-local browser cache. Preview servers and browser processes exited
with each command.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Explicit update notice remains waiting until player choice | The focused PWA suite's first manual-update test passed and verified no reload marker before the click. | Pass in the exercised happy path. |
| Explicit activation and strict app/controller/Worker/cache identity | Focused stale-root test failed 5/5; canonical root browser failed the same case. | Fail, V-165-001. |
| Failed-manifest and stalled-asset recovery | The focused run reached the failure tests before the stale-root stop; canonical did not complete the full browser lane. | Incomplete for acceptance. |
| Root/Pages scope isolation through A→B→C and offline | Focused nested case failed with mixed root identity; canonical stopped before Pages/offline. | Fail, V-165-001. |
| Save stability and opportunity regression boundaries | Canonical unit suite 487/487 and opportunity unit suite 30/30 passed. | Pass in exercised non-browser lanes. |
| Portrait, navigation, accessibility, and existing gameplay boundaries | Canonical root browser passed the first 411 checks before the PWA stop. | Incomplete because the canonical lane did not finish. |
| Parked M7B WebKit/native/performance evidence | D-044 | Explicitly unverified and parked. |

## Findings

### V-165-001 — explicit manual-update click leaves a mixed identity in stale-worker repair

- Severity: high; blocks acceptance.
- Related requirement: M7D-SAVE-002, D-099, and the PWA
  update/reload/offline contract in `plan.md` §§20, 23, and 27.
- Expected behavior: update discovery may leave the current run untouched, but
  after the player clicks the update action, the selected Worker must activate,
  the document must reload under the new shell, and app, controller, active
  Worker, cache, and reload marker must converge to one build. Root activation
  must preserve a more-specific Pages client.
- Actual behavior: in the stale root URL scenario, the button is visible and the
  click is accepted, but the page reports the new app build while the old
  controller remains active and the new Worker remains waiting. The final state
  was `appVersion=41c75a9d049912ad8fcd`, `controllerBuild=cf11d3a238ec8f4de9d7`,
  caches for both builds, `pwaStage=update-available`, active
  `sw.js?build=cf11d3a238ec8f4de9d7`, and waiting
  `sw.js?build=41c75a9d049912ad8fcd`. The same lifecycle leaves the root
  document/controller on the older build while the active Worker/cache report
  the newer build in the nested root/Pages probe.
- Reproduction:

  ```sh
  E2E_PORT=5236 npm run test:e2e -- \
    tests/e2e/pwa-update.spec.ts \
    -g 'repairs a stale root worker URL identity' \
    --repeat-each=5 --reporter=line
  ```

- Concrete evidence: all five repetitions failed at
  `tests/e2e/pwa-update.spec.ts:762` after `applyManualUpdate(page)`, with the
  registration still showing the old active Worker and new waiting Worker. The
  combined focused run also failed `tests/e2e/verifier-round-029.spec.ts:369`
  with app/controller and Worker/cache on different builds. The canonical gate
  recorded `411 passed, 2 failed, 21 did not run`, with the same stale-root case
  at `pwa-update.spec.ts:739` and the Round-028 root A-to-B case at line 315.
- Blocking status: yes. The explicit update contract requires deterministic
  identity convergence and offline-safe shell continuity. The happy-path notice
  test and successful non-stale transitions do not erase this deterministic
  stale-worker failure.

## Unverified areas

- The canonical root browser lane stopped at the two PWA identity failures, so
  21 browser checks and the Pages/offline lane did not run in that invocation.
- M7B WebKit, native VoiceOver/TalkBack, physical mobile performance,
  battery/thermal, and hosted exact-SHA deployment remain parked or unavailable
  under D-044.

## Residual risks

- The explicit notice prevents background navigation in the normal update path,
  but the stale URL repair still has competing activation/reload ordering. A
  follow-up must retain the player-controlled update action, strict identity and
  cache checks, offline shell retention, and nested scope isolation.
- No publication or deployment was performed.
