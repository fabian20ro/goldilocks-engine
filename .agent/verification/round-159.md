# Verification Round 159 — PWA identity repair

Candidate SHA: `6f878160f0ecb0e1d006e5a230646e0442c729f5`

VERDICT: FAIL

## Environment and setup

- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, repository-local npm
  and Playwright caches, pinned Playwright `1.61.1` and Chromium.
- Captured `git rev-parse HEAD` before any verifier artifact change. It matched
  the supplied candidate SHA exactly. The candidate tree was clean at capture.
- `./scripts/agent-status` parsed successfully. The candidate is a descendant
  of the Round-155 PASS and contains the Round-156–158 opportunity and PWA
  repair history.
- Verifier-owned changes are this immutable report and its catalog route. No
  production implementation was changed.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | PASS at capture; exact SHA matched and status parsed. |
| `npm run format:check`; `npm run lint -- --no-warn-ignored`; `npm run typecheck -- --pretty false` | PASS. |
| `npm run test:save-stability` | PASS; 2 files, 39 tests. |
| `npx vitest run --coverage=false src/simulation/opportunities.test.ts src/simulation/verifier-round-156-opportunities.test.ts` | PASS; 2 files, 32 tests. |
| `E2E_PORT=5031 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-029.spec.ts --repeat-each=5 --reporter=line` | PASS; 5/5. |
| `E2E_PORT=5032 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts --repeat-each=20 --reporter=line` | FAIL; 33/40 passed, 7 stale-worker transitions failed. |
| `E2E_PORT=5033 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/pwa-update.spec.ts --reporter=line` | FAIL; 10 passed, 1 failed, 12 did not run after the first failed serial test. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-159-final-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5034 ./scripts/verify --profile=development` | FAIL; catalog/setup/format/lint/typecheck/unit 487/487/balance/build/production-audit passed. Root browser/PWA reached 408 passed, 3 failed, 22 did not run. Evidence is in `.cache/verification/round-159-final-verifier/summary.txt` and `root-browser-pwa.log`. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| `M7A-ROUTING-001`, `M7A-NAV-001`, `M7A-NAV-002` retained routing and portrait navigation | Canonical root browser ran through 408 checks without a new navigation defect | Incomplete because the canonical lane stopped in PWA tests. |
| `M7B-WEBKIT-001`, `M7B-NATIVE-001`, `M7B-PERF-001`, `M7B-EVIDENCE-001` parked commercial gate | D-044 | Explicitly parked and unverified. |
| `M7C-PROFILES-001`, `M7C-EDITORIAL-001`, `M7C-DENSITY-001` retained presentation contract | Canonical root browser ran through 408 checks without a new M7C defect | Incomplete because the canonical lane stopped in PWA tests. |
| `M7D-SAVE-001` audited save support and fixture stability | Unit lane 487/487 and save-stability 39/39 | PASS for exercised local lanes. |
| `M7D-SAVE-002` sealed restore, recovery, reload/offline PWA lifecycle | Focused suites expose mixed A/B identity and the canonical lane fails three PWA cases | FAIL, `V-159-001`. |
| `M7D-OPPORTUNITIES-001` opportunity rail regression | Opportunity unit 32/32 and the two opportunity browser checks completed as canonical tests 432–433 | PASS for exercised opportunity behavior. |
| Development profile and release matrix | Canonical development profile completed non-browser lanes and records parked M7B | Development evidence only. No hosted deployment was performed. |

## Findings

### V-159-001 — PWA A-to-B repair still leaves mixed identity under load

- Severity: high; blocks PASS.
- Related requirement: `M7D-SAVE-002`, D-047, D-090, D-091, D-092, D-093, and
  the retained PWA update/reload contract.
- Expected behavior: after an A-to-B redeploy, the controlled page must finish
  with app version, controller URL/build, active Worker response, cache
  identity, complete shell, and one reload marker all on B. Root and nested
  Pages scopes must remain isolated and an offline reload must retain a valid
  shell.
- Actual behavior: repeated stale-worker transitions failed 7/40. The failed
  root case reached app/controller A with a B Worker response and B cache, with
  no reload marker. The failed Pages case reached app/controller A and
  controller A while the Worker response and cache were B, also with no reload
  marker. The canonical gate independently failed `pwa-update.spec.ts:609`
  because the expected B JavaScript asset was absent from the observed cache,
  `verifier-round-028.spec.ts:258` with the mixed Pages identity, and
  `verifier-round-029.spec.ts:274` with the mixed root identity and
  `offlineReady=false`.
- Reproduction: run
  `E2E_PORT=5032 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts --repeat-each=20 --reporter=line`.
  The run produced 33/40 passes and 7 failures. Then run the canonical command
  recorded above. The exact canonical failures are in
  `.cache/verification/round-159-final-verifier/root-browser-pwa.log` and the
  Playwright attachments under `test-results/`.
- Concrete evidence: the repeated failures show the old app/controller build,
  the new Worker/cache build, and `reloadMarker=null`. The canonical result is
  `408 passed, 3 failed, 22 did not run` out of 433 root browser checks.
- Blocking status: blocks PASS because the PWA lifecycle contract requires
  complete identity convergence and offline-safe shell continuity.

## Unverified areas

- The canonical root browser lane stopped after three PWA failures, leaving 22
  checks unrun in that invocation.
- M7B WebKit, native VoiceOver/TalkBack, physical mobile performance,
  battery/thermal, and hosted exact-SHA deployment remain explicitly parked or
  unverified under D-044.

## Residual risks

- The byte-distinct alias and event-driven activation barrier reduce the race
  but do not establish atomic app/controller/Worker/cache convergence. The
  next repair must preserve strict identity checks, nested Pages isolation,
  offline shell retention, and the A-to-B-to-C lifecycle without masking the
  defect through retries or weaker assertions.
