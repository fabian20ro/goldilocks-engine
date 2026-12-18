# Verification Round 158 — dynamic opportunities and PWA lifecycle

Candidate SHA: `8df89ced556d548256ebde2dfa69e73c585f8fdd`

VERDICT: FAIL

## Environment and setup

- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, repository-local npm and
  Playwright caches, pinned Playwright `1.61.1` and Chromium.
- Captured `git rev-parse HEAD` before any verifier artifact change. It matched
  the supplied candidate SHA exactly. The candidate tree was clean at capture.
- `./scripts/agent-status` parsed successfully. The candidate is a descendant
  of the Round-155 PASS and contains the Round-156/157 repairs.
- Verifier-owned artifact is
  `src/simulation/verifier-round-158-opportunities.test.ts` plus this report
  and the catalog route entry. No production implementation was changed.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | PASS at capture; exact SHA matched and status parsed. |
| `npm run format:check`; `npm run lint -- --no-warn-ignored`; `npm run typecheck -- --pretty false` | PASS. |
| `npx vitest run --coverage=false src/simulation/opportunities.test.ts src/simulation/verifier-round-156-opportunities.test.ts` | PASS; 2 files, 32 tests. |
| `npx vitest run --coverage=false src/simulation/verifier-round-158-opportunities.test.ts` | PASS; 1 lifecycle test. It retained a deferred offer through serialization/restore, resolved once, and rejected a duplicate with a warning. |
| `npm run test:save-stability` | PASS; 2 files, 39 tests. |
| `npm run validate:verification-catalog` | PASS before the Round-158 report route was added. |
| `E2E_PORT=5011 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-156-opportunities.spec.ts tests/e2e/verifier-round-156-opportunities-adversarial.spec.ts --reporter=line` | PASS; 5/5 opportunity and adversarial browser tests. |
| `E2E_PORT=5014 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-027.spec.ts tests/e2e/verifier-round-028.spec.ts tests/e2e/verifier-round-029.spec.ts --repeat-each=3 --reporter=line` | PASS; 18/18 retained PWA lifecycle tests. |
| `E2E_PORT=5015 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts --grep "already-open pages client" --repeat-each=20 --reporter=line` | PASS; 20/20 Pages stale-worker stress tests. |
| `E2E_PORT=5017 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/pwa-update.spec.ts --grep "root B remains controllable when only a Pages A cache remains" --repeat-each=5 --reporter=line` | PASS; 5/5 isolated reruns. |
| `E2E_PORT=5018 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts --grep "already-open root client" --repeat-each=5 --reporter=line` | FAIL; 4/5, one root stale-worker convergence timeout. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-158-final-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5016 ./scripts/verify --profile=development` | FAIL at root browser/PWA after 431 passed and 2 failed. Catalog/setup/format/lint/typecheck passed, unit 487/487, all balance lanes, build, and production audit passed. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| `M7A-ROUTING-001` catalog and scope routing | Candidate status and canonical catalog lane | Partially exercised. The final gate stopped in root browser/PWA before the complete lane summary. |
| `M7A-NAV-001` stable eight-tab navigation and compact targets | 431 root browser checks passed before the canonical stop | No new defect observed, but full canonical acceptance was not reached. |
| `M7A-NAV-002` portrait, text-scale, keyboard/touch, resize, reload navigation | Root browser checks ran in the canonical lane and retained suites | No new defect observed, but full canonical acceptance was not reached. |
| `M7A-RELEASE-001` release matrix and exact-SHA evidence | Handoff and development profile | Development evidence only. No publication or deployment. |
| `M7B-WEBKIT-001`, `M7B-NATIVE-001`, `M7B-PERF-001`, `M7B-EVIDENCE-001` parked commercial gate | D-044 | Explicitly parked and unverified in this development round. |
| `M7C-PROFILES-001` development/full-release profile behavior | Canonical development profile entered and ran its local lanes | Development profile ran. Full release and parked M7B lanes were not run. |
| `M7C-EDITORIAL-001`, `M7C-DENSITY-001` retained presentation contract | 431 root browser checks passed before the canonical stop | No new defect observed, but full canonical acceptance was not reached. |
| `M7D-SAVE-001` audited save support and fixture stability | `npm run test:save-stability`; 39/39; canonical unit 487/487 | PASS for exercised local lanes. |
| `M7D-SAVE-002` sealed restore, recovery, reload/offline PWA lifecycle | Focused PWA matrix 18/18 and Pages stress 20/20 passed, but canonical aggregate failed V-158-001 | FAIL. |
| `M7D-OPPORTUNITIES-001` ten authored events, active-progress gating, authoritative outcomes, migration, no offline farming, and portrait rail | Opportunity unit 32/32, verifier lifecycle 1/1, opportunity browser 5/5, canonical root browser included both opportunity tests as checks 432–433 | PASS for the opportunity behavior exercised. |

## Findings

### V-158-001 — aggregate PWA identity repair still races under canonical load

- Severity: medium; blocks PASS.
- Related plan requirement: `M7D-SAVE-002`, D-047, D-090, D-091, and the
  retained PWA update/reload contract.
- Expected behavior: after an A-to-B redeploy, the controlled page must finish
  with app version, controller URL/build, active Worker response, cache
  identity, and reload marker all on B. A root client must also remain
  controllable when only the independent Pages A cache remains.
- Actual behavior: the canonical development gate timed out in two PWA cases.
  In `tests/e2e/pwa-update.spec.ts:905`, the page remained at
  `pwaStage=activating` with active controller/cache build
  `b98b4bb41b2c0e65a831` and a waiting B Worker
  `7f8340eb1b3de30529b7`, so the root B shell never became controllable. In
  `tests/e2e/verifier-round-028.spec.ts:258`, the expected B identity was
  replaced by app/controller A, Worker B, cache A, and no reload marker.
- Reproduction: run the canonical command above. The exact evidence is in
  `.cache/verification/round-158-final-verifier/root-browser-pwa.log` and the
  Playwright attachments under `test-results/`. An isolated root stale-worker
  rerun also failed once in five attempts, while the retained 18-test matrix
  and a 20-run Pages-only stress passed. The behavior is therefore
  intermittent, but it remains a real failure on the candidate and cannot be
  accepted as a green canonical lane.
- Concrete evidence: canonical result `431 passed, 2 failed`, with both
  failures waiting for identity convergence. Focused success does not erase
  the aggregate failure.
- Blocking status: blocks PASS because the PWA lifecycle contract requires
  complete identity convergence under the canonical browser lane.

## Unverified areas

- Full-release M7B WebKit, native VoiceOver/TalkBack, physical mobile
  performance, battery, and thermal evidence remain explicitly parked under
  D-044.
- The complete canonical root browser/PWA acceptance did not finish because of
  V-158-001.
- No hosted exact-SHA publication or deployment was performed.

## Residual risks

- The serialized PWA barrier removes the previous deterministic failure in the
  focused lifecycle matrix, but aggregate-load races remain possible in the
  root scope. Future repair work should preserve strict app/controller/Worker/
  cache identity checks and investigate why a matching waiting Worker can stay
  active without the required reload convergence.
