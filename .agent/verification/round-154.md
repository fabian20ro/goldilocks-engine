# Verification Round 154 — Career large-text gate repair

Candidate SHA: `d78db5d947fb2517e08e82057b7dec871d84cc7f`

VERDICT: FAIL

## Environment and setup

- Captured `git rev-parse HEAD` before any verifier artifact change; it matched
  the supplied candidate SHA exactly. The candidate worktree was clean.
- macOS workspace; Node `v26.8.1`; npm `11.19.0`; repository-local npm and
  pinned Playwright/browser caches; Chromium root and Pages lanes.
- `./scripts/agent-status --json` succeeded and reported the Round 153
  unresolved gate as expected; the candidate SHA remained frozen throughout
  verification.
- Read the full `plan.md`, relevant routing maps/catalog, D-082–D-087, and
  immutable Rounds 149–153. The candidate changes are CSS large-text layout,
  scoped computational test timeouts, and browser probes; no engine, Worker,
  save, clock, command, or progression implementation changed.
- The first browser launch was denied loopback binding by the sandbox. The same
  commands were rerun with the scoped loopback permission; those reruns are the
  recorded browser evidence.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status --json` | PASS; exact candidate matched, initial candidate worktree clean, live status parsed. |
| `npm run format:check && npm run lint && npm run typecheck && npm run validate:verification-catalog && git diff --check` | PASS. |
| `npx vitest run --coverage=false src/ui/dispatchPlans.test.ts src/simulation/progressionBalance.test.ts src/ui/careerStrategies.test.ts src/ui/careerView.test.tsx src/simulation/careerSpecializations.test.ts` | PASS; 5 files, 30 tests. |
| Pinned browser focused matrix: `round-149-career-strategies`, `verifier-round-149-adversarial`, `round-150-career-strategies`, `round-151-specialization`, `verifier-round-151-adversarial`, `round-152-specialization`, `verifier-round-152-lifecycle`, and `verifier-round-058` | PASS; 20/20, including the candidate's fallback-metric probes. No page or console errors observed. |
| Same focused matrix with `--grep-invert='fallback metric'` | PASS; 17/17 retained/default-font tests. The candidate's fallback-font additions did not replace or mask the prior default-font coverage. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-154-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4962 ./scripts/verify --profile=development` | FAIL at `root-browser-pwa`; catalog/setup/format/lint/typecheck/unit (88 files, 454 tests)/balance/build/production-audit passed. Root browser reached 426/427; `tests/e2e/verifier-round-030.spec.ts:182` failed waiting for `career.freelanceHours` to become `1` and observed `0`. Evidence: `.cache/verification/round-154-final/summary.txt` and `root-browser-pwa.log`. |
| `E2E_PORT=4963 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-030.spec.ts --grep "restored offline policy performs one bounded freelance-only recovery" --reporter=line` | PASS; exact failed test passed 1/1 in isolation. This classifies the failure as an aggregate cross-test timing/reliability seam, but does not erase the failed canonical aggregate. |
| `E2E_PORT=4964 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages -- --reporter=line` | PASS; Pages/offline lane 2/2. |

The final canonical gate was run once before this immutable report and its
catalog entry were added. No production or executable verifier behavior changed
after that gate; the canonical result remains recorded as failed rather than
being looped until green.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-082/D-083: three-night strategy remains a projection-only overlay; explicit Load tonight is the only draft handoff; sequential outcomes, support tradeoffs, personal-goal coverage, Info, 44px actions, and 320/393/200% fixed-deck behavior remain valid | Independent Round-149 adversarial tests; retained/default-font Round-150 tests; candidate fallback-font Round-150 test; focused 20/20 and default-font 17/17; root suite strategy tests passed | Met for the candidate seam. Preview selection did not mutate save or Worker state; explicit load/reload behavior and fixed overlay geometry passed. |
| D-084/D-085: specialization remains preview-only until a guarded eligible commit; quantitative tradeoffs, cancel/repeat/locked identity, Info, confirmation, reload, and no-inner-scroll behavior remain valid | Independent Round-151 adversarial and Round-152 lifecycle tests; retained/default-font and fallback-font Round-152 suites; focused 20/20 and default-font 17/17; root suite specialization tests passed | Met for the candidate seam. Normal, malformed/invalid, reduced-motion, 320px/393px, and 200% paths passed. |
| D-086/D-087: fallback-metric budget does not change passive play; ordered recap and preview isolation retain their assertions; scoped timeouts cover complete computational matrices | CSS inspection; focused Worker/recap tests; 30/30 targeted unit tests; 20/20 fallback-font browser tests; root unit 454/454 | Met for these seams. The candidate adds no engine/Worker clock or save behavior. |
| M7C density/fixed-deck regression: portrait-first 320/393 behavior, scalable text, 44px controls, no inner/page overflow, reduced motion, keyboard/touch, and lifecycle/save/offline boundaries | Full root browser lane passed 426 tests before the single V-154-001 failure; focused independent Career matrix passed 20/20; Pages lane passed 2/2 | Met for tested product behavior; canonical aggregate completion remains blocked by V-154-001. |
| Active M7D save stability: supported migration/recovery, malformed/tampered/unsealed reset, raw-backup/reload/offline behavior remain intact | Canonical unit 454/454; root save-stability tests passed before the stop; root PWA/offline cases through the failure point passed; no persistence production diff | Met for the candidate scope. |
| Development canonical gate must complete all locally testable lanes | Exact `./scripts/verify --profile=development` | Not met. V-154-001 blocks acceptance even though the exact failing test passes in isolation. |

## Findings

### V-154-001 — canonical root browser lane has an aggregate offline-recovery failure

- Severity: medium verification/gate reliability defect; blocks PASS.
- Related requirement: repository canonical verification contract; D-044
  development profile; retained offline/recovery lifecycle boundary.
- Expected behavior: the exact development gate completes its root browser/PWA
  lane and proceeds to Pages/offline after all applicable tests pass.
- Actual behavior: the exact frozen-candidate gate stopped at root browser after
  426/427 tests. `tests/e2e/verifier-round-030.spec.ts:182` timed out after
  5,000ms while waiting for `career.freelanceHours` to become `1`; the value
  remained `0`. The later Pages lane was therefore not reached by the canonical
  command.
- Exact reproduction:

  ```sh
  VERIFY_EVIDENCE_DIR=.cache/verification/round-154-final \
    npm_config_cache="$PWD/.cache/npm" \
    PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" \
    E2E_PORT=4962 ./scripts/verify --profile=development
  ```

- Concrete evidence: `.cache/verification/round-154-final/summary.txt` records
  `root-browser-pwa=failed (1)`; `root-browser-pwa.log` records 426 passes and
  the failed poll. A clean isolated pinned-browser run of the exact test passed
  1/1, so this is not a deterministic product failure and likely depends on
  cross-test Worker/PWA timing. The candidate does not change the offline
  engine seam, but the repository gate is still not reproducibly green.
- Resolution needed: make the offline recovery test/lifecycle seam robust under
  the full root suite without weakening its bounded recovery assertion, then
  obtain a fresh independent verifier run on the repaired exact candidate.

## Unverified areas

- The exact canonical command did not reach its own Pages step because of
  V-154-001; an independent Pages run passed 2/2.
- The parked M7B commercial gate remains outside the development profile:
  WebKit parity, native VoiceOver/TalkBack, physical mobile performance,
  memory, battery, and thermal evidence were not run.
- No hosted exact-SHA deployment/publication was performed by this role.

## Residual risks

- The root browser suite has a reproducible-in-aggregate, non-reproducible-in-
  isolation offline-policy timing failure. It must not be silently waived as a
  flaky pass criterion.
- Vite continues to emit its existing large-bundle advisory; production audit
  passed with zero shipped-dependency vulnerabilities.
