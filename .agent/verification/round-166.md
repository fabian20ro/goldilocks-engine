# Verification Round 166 — explicit PWA update action

Candidate SHA: `9d4b654a12c5e95cb35627d31686e92853739563`

VERDICT: FAIL

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine`, branch `agent/implementation`.
- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`.
- Pinned Playwright `1.61.1` with browsers in `.cache/ms-playwright`.
- Captured `git rev-parse HEAD` before verifier changes. It matched the supplied
  candidate SHA exactly and the candidate worktree was clean at capture.
- `./scripts/agent-status --json` parsed successfully. The candidate descends
  from the accepted Round-155 verifier and contains unresolved PWA findings from
  the preceding rounds.
- The first focused browser launch was denied loopback listen permission by the
  sandbox. The same pinned command was rerun with approved loopback permission.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status --json` | PASS; exact SHA matched, status parsed, and the candidate tree was clean. |
| `E2E_PORT=5250 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/pwa-update.spec.ts tests/e2e/verifier-round-027.spec.ts tests/e2e/verifier-round-028.spec.ts tests/e2e/verifier-round-029.spec.ts tests/e2e/verifier-round-129-pwa-boundary.spec.ts --reporter=line` | PASS; 31/31. |
| Same PWA lifecycle command with `--repeat-each=10` on Round 028 and Round 029 | FAIL; 29/30. One Round-028 root A-to-B repetition reloaded the old build after the update click while retaining both caches. |
| `E2E_PORT=5252 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/pwa-update.spec.ts --repeat-each=5 --reporter=line` | FAIL; 96 passed, 1 failed, 23 not run because the serial suite stopped the remaining cases for the failed repeat. The first manual-update waiting assertion failed once. |
| `E2E_PORT=5254 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-141-adversarial.spec.ts -g 'shows the initial offline recap after its durable Worker publication' --repeat-each=5 --reporter=line` | PASS; 5/5 isolated repeats. |
| `npm run test:save-stability` | PASS; 2 files, 39 tests. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-166-final-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5253 ./scripts/verify --profile=development` | FAIL; catalog/setup/format/lint/typecheck, 488/488 unit, balances, build, and production audit passed. Root browser reached 433 passed and 1 failed. The failing retained Round-141 tutorial dismissal timed out. Pages/offline did not run after the root browser stop. |
| `npm run validate:verification-catalog` after report creation | PASS; catalog contains 166 immutable reports and findings. |

The canonical browser failure was isolated immediately afterward with the
Round-141 test repeated 5/5, which passed. It remains a non-green canonical
invocation and is recorded as an unverified intermittent regression boundary,
not as a separate implementation finding in this round.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| New shell remains waiting until the player chooses the update | Focused PWA suite 31/31. The happy-path test observed the compact notice and no reload marker before the click. | Pass in the exercised happy path. |
| Manual activation converges app, controller, active Worker, cache, and reload marker | Round-028 repeat 10 produced one old-build reload with both old and new caches. | Fail, V-166-001. |
| Failed manifest, stalled asset, malformed manifest, and late candidate cleanup preserve the old shell | The focused 31-test suite passed these scenarios. | Pass in focused evidence, subject to canonical browser interruption. |
| Root/Pages isolation through A-to-B-to-C and offline reload | Round-029 passed in the 10-run repeat, while the related Round-028 root transition failed once. | Incomplete for acceptance because the same lifecycle seam is nondeterministic. |
| Save stability and recovery | `npm run test:save-stability` passed 39/39. | Pass in unit/fixture evidence. |
| Portrait UI, navigation, accessibility, and existing gameplay | Canonical root browser passed 433 checks before its retained Round-141 timeout. | Incomplete because the canonical lane did not finish. |
| Parked M7B WebKit/native/performance evidence | D-044 | Explicitly unverified and parked. |

## Findings

### V-166-001 — manual update can reload the old build while retaining the candidate cache

- Severity: high; blocks acceptance.
- Related requirement: M7D-SAVE-002, D-099, D-100, and the PWA
  update/reload/offline contract in `plan.md` §§20, 23, and 27.
- Expected behavior: after the player clicks `Update`, the selected Worker
  activates, the document reloads under the selected shell, and app,
  controller, active Worker, cache, and explicit reload marker converge to one
  build. Deferring the notice must leave the current run intact.
- Actual behavior: one of ten independent Round-028 root A-to-B repetitions
  accepted the update click but settled back on build A. The expected build B
  was `22e733fb57d5da2e4a0b`. The observed state was app version,
  controller, and active Worker `3c0c62eeb11aac8f1f89` from A, both A and B
  caches, and no reload marker. The page therefore retained the old shell after
  the player explicitly requested the update.
- Reproduction:

  ```sh
  E2E_PORT=5251 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
    npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts \
    tests/e2e/verifier-round-029.spec.ts --repeat-each=10 --reporter=line
  ```

- Concrete evidence: the failing repetition timed out in
  `tests/e2e/verifier-round-028.spec.ts:315` while waiting for the expected B
  identity. Its received identity had `appVersion`, `controllerBuild`, and
  `workerBuild` equal to A, `cacheNames` containing both A and B, and
  `reloadMarker: null`.
- Blocking status: yes. This violates deterministic manual update, identity
  convergence, and the offline shell continuity contract.

## Unverified areas

- The canonical root browser lane stopped at 433 passed and one retained
  Round-141 tutorial-helper timeout, so the Pages/offline lane did not run in
  that invocation. Its isolated 5/5 repeat passed immediately afterward.
- M7B WebKit, native VoiceOver/TalkBack, physical mobile performance,
  battery/thermal, and hosted exact-SHA deployment remain parked or unavailable
  under D-044.
- The compact notice's 320/393 geometry is covered by the candidate's focused
  browser assertions and canonical portrait suite, but the canonical invocation
  did not complete every downstream check after the retained timeout.

## Residual risks

- The candidate simplifies the lifecycle substantially, but registration/update
  ordering can still cause the explicit click to reload an old controller after
  the new cache has been created. The next repair must preserve the player
  action, strict identity and cache checks, offline shell retention, and nested
  scope isolation.
- No publication or deployment was performed.
