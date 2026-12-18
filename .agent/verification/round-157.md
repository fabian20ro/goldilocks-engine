# Verification Round 157 — dynamic opportunities repair

Candidate SHA: `b96936b6ffa4e883796d8876e6e4bd928d0de6ed`

VERDICT: FAIL

## Environment and setup

- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, repository-local npm
  and Playwright caches, pinned Playwright `1.61.1` and Chromium.
- Captured `git rev-parse HEAD` before any verifier artifact change. It matched
  the supplied candidate SHA exactly. The candidate tree was clean at capture.
- `./scripts/agent-status --json` parsed successfully. The candidate is a
  descendant of the Round-155 PASS and contains the Round-156 FAIL repair.
- Verifier-owned changes are this immutable report and the catalog route entry.
  No production implementation was changed.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status --json` | PASS at capture; exact SHA matched and status parsed. |
| `npm run format:check`; `npm run lint -- --no-warn-ignored`; `npm run typecheck -- --pretty false` | PASS. |
| `npx vitest run --coverage=false src/simulation/opportunities.test.ts src/simulation/verifier-round-156-opportunities.test.ts` | PASS; 2 files, 32 tests. |
| `E2E_PORT=4988 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-027.spec.ts tests/e2e/verifier-round-028.spec.ts tests/e2e/verifier-round-029.spec.ts --repeat-each=3 --reporter=line` | PASS; 18/18. |
| `E2E_PORT=4990 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-156-opportunities.spec.ts tests/e2e/verifier-round-156-opportunities-adversarial.spec.ts --reporter=line` | PASS; 5/5. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-157-final-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4986 ./scripts/verify --profile=development` | FAIL at root browser/PWA. Format, lint, typecheck, unit 486/486, balance, build, and production audit passed. Root browser reached 432/433, with one retained Pages stale-worker identity timeout. |
| `E2E_PORT=4991 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts --grep "already-open pages client" --repeat-each=5 --reporter=line` | PASS; 5/5 immediate isolated reruns. This is evidence of intermittent behavior, not a substitute for the failed aggregate gate. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-089 authored rail has ten distinct opportunities, two contrasting choices, optional hold, local illustrations, compact dock, and no new page/scroll surface | Candidate source inspection; focused opportunity browser 5/5 at 320/393 and adversarial large-text paths | Met. |
| D-089 eligibility and pacing require meaningful active progress and prevent idle farming | Opportunity unit suite and verifier migration regression 32/32, including schema-7 and malformed-rail first idle ticks | Met. |
| D-089 specialization/reputation weighting and fixed-seed RNG isolation | Candidate opportunity unit coverage and source inspection | Met for exercised paths. |
| D-089 authoritative resolution, stale/forged/unaffordable/double-choice safety, hardware ownership-only behavior, and durable receipt | Opportunity unit matrix plus forged-content and deferred-reload browser probes | Met for exercised paths. |
| D-089 every visible choice applies its truthful stakes and produces an immediate ledger/receipt | All ten opportunities and both choices pass the 20-case matrix in the 32-test unit lane; UI receipt path passes focused browser checks | Met. |
| D-089 persistence, reload/defer, migration, and offline exclusion | Unit migration/offline tests plus focused deferred-reload browser path | Met. |
| Portrait accessibility contract at 320/393, 44px actions, large text, reduced motion, and no horizontal overflow | Focused opportunity browser 5/5, including 320px and 32px-root-text adversarial path | Met for exercised opportunity surfaces. |
| Existing M7D save-stability and M7C/M7A regression boundaries | Canonical development gate unit/balance/build/audit lanes passed. Root browser/PWA stopped at 432/433 due V-157-001. | FAIL, because the canonical browser lane is incomplete. |
| PWA stale-worker identity and reload/offline lifecycle | Retained rounds 027–029 pass 18/18 focused and the isolated failing case passes 5/5, but the canonical aggregate has one Pages identity timeout | FAIL, V-157-001. |
| Parked M7B WebKit/native/performance evidence | D-044 | Explicitly unverified and parked. |

## Findings

### V-157-001 — canonical aggregate has an intermittent Pages stale-worker identity timeout

- Severity: medium; blocks PASS.
- Related plan requirement: M7D save/PWA lifecycle boundary, D-047, and the
  retained round-028 stale-worker identity contract.
- Expected behavior: the canonical development gate must complete all 433 root
  browser checks, including convergence of an already-open Pages client from
  deployment A to deployment B with matching app version, controller URL,
  worker build, cache identity, and one reload marker.
- Actual behavior: one aggregate run timed out at
  `tests/e2e/verifier-round-028.spec.ts:217:5` for the Pages client. The
  observed identity remained mixed, with app/controller build `1f4d6df9878b46a8e898`,
  worker/cache build `fa2f1f826d1d9ed10b8f`, and no reload marker, while the
  expected final identity was fully on the latter build with marker `1`.
- Reproduction: run the canonical command recorded above. The evidence is in
  `.cache/verification/round-157-final-verifier/root-browser-pwa.log` and the
  failure attachment under `test-results/`. An immediate isolated five-run
  rerun passed, demonstrating intermittency.
- Concrete evidence: canonical result `432 passed (8.6m)`, one failed Pages
  identity test, and the exact expected/received identity diff in the command
  output.
- Blocking status: blocks PASS because the canonical browser/PWA acceptance
  lane did not complete on the candidate. The focused rerun does not erase the
  aggregate failure.

## Unverified areas

- M7B WebKit, native VoiceOver/TalkBack, physical mobile performance, battery,
  and thermal evidence remain explicitly parked under D-044.
- No hosted exact-SHA publication or deployment was performed.

## Residual risks

- The PWA identity defect appears intermittent after the candidate's repair.
  The focused retained matrix passed 18/18 and the isolated failing test passed
  5/5 immediately after the aggregate failure, but the aggregate lane remains
  non-deterministic and requires a fresh candidate or a documented accepted
  flake policy before PASS.
