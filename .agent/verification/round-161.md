# Verification Round 161 — PWA lifecycle repair

Candidate SHA: `d08681a2d50253c04d8a9adb980de1961fcb4c6a`

VERDICT: FAIL

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine`, branch `agent/implementation`.
- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, pinned Playwright
  `1.61.1`, Chromium, repository-local npm and Playwright caches.
- Captured `git rev-parse HEAD` before verifier changes. It matched the
  supplied candidate SHA exactly. The worktree was clean at capture.
- `./scripts/agent-status` parsed successfully. The candidate descends from
  the last accepted Round-155 verifier and contains unresolved PWA findings
  from Rounds 157–160.
- Initial browser launches were blocked by the sandbox with
  `listen EPERM 127.0.0.1`. The same pinned commands were rerun with the
  required loopback permission. No browser check was silently skipped.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | PASS, exact SHA matched and status parsed. |
| `npm run format:check` | PASS. |
| `npm run lint -- --no-warn-ignored` | PASS. |
| `npm run typecheck -- --pretty false` | PASS. |
| `npm run validate:verification-catalog` | PASS before adding this report. |
| `npm run test:save-stability` | PASS, 39/39. |
| `npx vitest run --coverage=false src/simulation/opportunities.test.ts src/simulation/verifier-round-156-opportunities.test.ts` | PASS, 32/32. |
| `E2E_PORT=5211 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts --grep "already-open (root\|pages) client" --repeat-each=10 --reporter=line` | PASS, 20/20 stale-worker root/Pages transitions. |
| `E2E_PORT=5212 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-029.spec.ts --repeat-each=10 --reporter=line` | FAIL, 9/10. One nested-scope isolation transition failed. |
| `E2E_PORT=5213 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/pwa-update.spec.ts --grep "installs and atomically\|repairs a stale\|root B activation\|activates a verified waiting\|cannot complete its cache" --repeat-each=3 --reporter=line` | PASS, 24/24. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-161-final-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5217 ./scripts/verify --profile=development` | PASS, unit 487/487, root browser 433/433, Pages/offline 2/2, balances/build/audit passed. M7B remains parked under D-044. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| `M7A-ROUTING-001` catalog and scope routing | Status, catalog validator, and canonical development gate | PASS. |
| `M7A-NAV-001` stable eight-tab navigation and compact targets | Canonical root browser 433/433 | PASS in this candidate gate. |
| `M7A-NAV-002` portrait, text-scale, keyboard/touch, resize, reload navigation | Canonical root browser 433/433 and retained navigation suites | PASS in exercised lanes. |
| `M7B-WEBKIT-001`, `M7B-NATIVE-001`, `M7B-PERF-001`, `M7B-EVIDENCE-001` | D-044 parked commercial gate | Explicitly unverified and parked. |
| `M7C-PROFILES-001`, `M7C-EDITORIAL-001`, `M7C-DENSITY-001` | Canonical development profile, root browser 433/433, Pages/offline 2/2 | PASS in the development lanes. |
| `M7D-SAVE-001` audited save support and fixture stability | Unit 487/487 and save-stability 39/39 | PASS. |
| `M7D-SAVE-002` sealed restore, recovery, reload/offline PWA lifecycle | Full isolated PWA subset 24/24, retained stale-worker 20/20, canonical root/PWA 433/433 and Pages/offline 2/2, but nested-scope stress 9/10 | FAIL, V-161-001. |
| `M7D-OPPORTUNITIES-001` dynamic opportunity rail regression | Opportunity unit 32/32, focused opportunity browser checks in canonical root lane | PASS for exercised opportunity behavior. |

## Findings

### V-161-001 — nested Pages scope can be claimed by the root repair worker

- Severity: high; blocks PASS.
- Related requirement: `M7D-SAVE-002`, D-047, D-090–D-094, and the retained
  PWA update/reload scope-isolation contract.
- Expected behavior: while a Pages A client remains open, a root A-to-B repair
  must update only the root registration. The nested Pages client must remain
  controlled by its Pages A Worker, retain only the Pages A cache, and remain
  usable offline through later root A-to-B-to-C transitions.
- Actual behavior: one of ten independent Round-029 repetitions timed out
  waiting for the Pages client to return to its Pages A identity. The observed
  Pages client reported the root B application/controller/Worker identity,
  retained both root B and root A cache names, and had reload marker `1`.
  This means the root repair crossed the more-specific Pages scope boundary.
- Reproduction: run the Round-029 command above with the repository-local
  Playwright cache. In the failing repetition, the assertion at
  `tests/e2e/verifier-round-029.spec.ts:339` receives root B identity for the
  Pages client while expecting Pages A. The failure artifact is under
  `test-results/verifier-round-029-verifie-c873d-es-A-shell-remains-isolated-repeat3/`.
- Concrete evidence: 9/10 repeated nested-scope transitions passed and one
  failed. The canonical development gate passed its single 433-test run, but
  the independent repeated lifecycle probe demonstrates that scope isolation
  remains nondeterministic.
- Blocking status: blocks PASS because the PWA contract requires deterministic
  root/Pages isolation across an open-client update and offline lifecycle.

## Unverified areas

- M7B WebKit, native VoiceOver/TalkBack, physical mobile performance,
  battery/thermal, and hosted exact-SHA deployment remain parked or unavailable
  under D-044.
- The isolated 10-run nested-scope probe exposed one intermittent failure even
  though the canonical aggregate passed once. No release or publication was
  performed.

## Residual risks

- The candidate's app-owned repair serialization does not fully prevent a
  root Worker from claiming a nested Pages client under repeated A-to-B
  transitions. Any follow-up must retain strict identity checks, independent
  nested scope registration, offline shell retention, and the A-to-B-to-C
  lifecycle.
