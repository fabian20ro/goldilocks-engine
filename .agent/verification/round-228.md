# Verification Round 228 — cast, active rivals, and Career layout

Candidate SHA: `305de6232aa2dc34cc4d8f4eb97e7d73ef126502`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly, and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the verification
  catalog, the applicable `plan.md` sections 20, 22, 27, 29, and 34, the
  complete decisions route including D-143–D-149, the accepted Round 225
  report, and the unresolved Round 227 report.
- The checklist covers five remembered cast members, local portrait variants,
  active Oren and Sana rounds, branch-aware reactions, true collaborator
  presence, locked/zero-score/reload/offline/reduced-motion boundaries, stable
  Career paging, and all retained fixed-deck contracts.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Playwright `1.61.1`.
- Playwright used the repository-local `.cache/ms-playwright` browsers and
  deterministic loopback ports. Local-process permission was required for
  browser servers. Focused servers exited cleanly after each lane.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | Candidate matched exactly, status parsed successfully, and initial worktree was clean. |
| `npx vitest run src/ui/careerView.test.tsx --reporter=verbose --maxWorkers=1` | Passed 9/9. Retained Career page indices and detail actions are restored by this candidate. |
| `npx vitest run --coverage src/simulation/openingRunBalance.test.ts --reporter=verbose --maxWorkers=1` | The test assertion passed in 4.527s. The single-file command exits nonzero only because the repository global coverage thresholds are not met when the rest of the suite is omitted. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-228-final ./scripts/verify --profile=development` | Static, lint, typecheck, canonical unit, balance, build, and audit stages passed. Unit stage recorded 1,019 tests and global coverage above thresholds. Root browser/PWA stage ran 555 tests with 519 passed and 35 failed. |
| `E2E_PORT=4401 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/career.spec.ts tests/e2e/career-hierarchy.spec.ts tests/e2e/round-168-relationships.spec.ts tests/e2e/round-226-cast-rivals.spec.ts --config=playwright.config.ts --reporter=line` | Passed 24/24. Retained Career, relationship, cast, and rival suites pass in isolation. |
| `E2E_PORT=4402 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-226-adversarial.spec.ts tests/e2e/round-226-cast-rivals.spec.ts --config=playwright.config.ts --reporter=line` | Passed 5/5. Locked lanes, legitimate zero-score, changed-seed stability, reload, touch, reduced motion, bundled assets, and 320/393 geometry pass. |
| `E2E_PORT=4403 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/compact-surfaces.spec.ts tests/e2e/first-session.spec.ts tests/e2e/round-168-relationships.spec.ts --config=playwright.config.ts --grep 'all destinations|first-session handoff|remembers a client decision|shows the exclusive fork|keeps context info' --reporter=line` | The two fixed-deck probes and first-session Career handoff fail with the same Career overflow. The three relationship tests pass. |
| `E2E_PORT=4404 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-200-laboratory-hub.spec.ts --config=playwright.config.ts --reporter=line` | Passed 2/2 in isolation. |
| `E2E_PORT=4405 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/pwa-update.spec.ts --config=playwright.config.ts --grep 'activates a verified waiting candidate after install completion' --reporter=line` | Passed 1/1 in isolation. |
| `E2E_PORT=4406 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-206-research-teams.spec.ts --config=playwright.config.ts --reporter=line` | Passed 2/2 in isolation. |
| `E2E_PORT=4407 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-035.spec.ts --config=playwright.config.ts --reporter=line` | Passed 2/2 in isolation. |
| `E2E_PORT=4408 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-050.spec.ts --config=playwright.config.ts --reporter=line` | Passed 4/4 in isolation. |
| `git diff --check`; final worktree inspection | No candidate production edits were made by the verifier. Report and catalog are the only verifier-owned changes. |

The six non-Career failures in the mixed root lane (PWA update, relationship
retainer, research teams, verifier rounds 035 and 050, and Laboratory acquire)
all pass in isolated fresh-port reruns above. They are lifecycle/test-order
noise and do not explain this candidate's blocking defect. The 29 Career
fixed-deck failures reproduce deterministically in the canonical lane and in an
isolated fresh-port probe.

## Requirement matrix

| Applicable requirement | Evidence | Result |
| --- | --- | --- |
| Five relationship records, local portraits, remembered reactions, selectable cast, active Oren/Sana comparison | Cast/rival focused and adversarial lanes, 5/5 | Met in focused evidence. |
| Locked, awaiting, legitimate zero-score, changed-seed, reload, offline asset, touch, reduced motion, and 320/393 geometry boundaries | `verifier-round-226-adversarial.spec.ts`, 3/3 plus retained cast lane | Met. |
| Career section indices, retained Career actions, and relationship navigation | `careerView.test.tsx`, Career/relationship isolated lane, 24/24 | Met in isolation. |
| Fixed-deck no-scroll and 44px action reachability at 320/393 and enlarged text | Canonical root lane plus independent fixed-deck probes | **Not met. V-228-001 blocks PASS.** |
| Canonical development profile passes all locally testable checks | Static/unit/balance/build/audit pass, root browser 519/555 | **Not met. V-228-001 blocks PASS.** |

## Rule-of-Three evidence

1. **Normal:** Cast/rival focused tests show five portrait tabs, one selected
   person, one selected comparison lane, readable scores, and the live bracket
   cue at 393px.
2. **Boundary:** Independent tests show locked lanes, a real submitted Cup
   score of `0`, changed-seed stability, touch, reduced motion, 320px/200%
   text, and bundled portrait assets.
3. **Lifecycle/cross-feature:** Reload and offline asset checks pass, while
   the Career fixed-deck lifecycle exposes persistent overflow from the new
   disclosure before the retained pager.

## Findings

### V-228-001 — Major — cast disclosure breaks the retained Career fixed deck

- **Related plan requirement:** plan §20 portrait fixed-deck/no-scroll
  contract, §22 visual presentation, §27 retained browser evidence, D-045,
  and M7C-DENSITY-001.
- **Expected behavior:** Adding cast and rival presentation keeps all existing
  Career actions within the fixed command-deck region above bottom navigation
  at 320/393px, normal/200% text, and the first-session/reload lifecycle.
- **Actual behavior:** `CareerView` renders `People & active rivals` above the
  retained `SurfacePager` on every Career state. The disclosure adds 42px of
  region overflow at 320px and 38px at 393px in the retained probes. The
  screenshot shows `Run scheduled evening` and `Apply safe offline policy now`
  below or covered by the fixed bottom navigation. The same overflow appears
  in normal and 200% text modes.
- **Reproduction:** From the candidate checkout run
  `E2E_PORT=4403 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright
  test tests/e2e/compact-surfaces.spec.ts tests/e2e/first-session.spec.ts
  --config=playwright.config.ts --grep 'all destinations|first-session handoff'
  --reporter=line`. The isolated run reports region overflow `42` at 320px,
  `38` at 393px, and a Career handoff scroll position of `38` instead of `0`.
  The canonical root lane reproduces the same seam across the Round 121–133
  fixed-deck probes.
- **Concrete evidence:**
  `test-results/compact-surfaces-all-desti-fc7f7-f-the-command-deck-at-320px/
  test-failed-1.png` shows the cast disclosure consuming the reserved deck
  height while Career controls are clipped. The canonical report contains 29
  fixed-deck failures with the same measured overflow, in addition to three
  isolated lifecycle failures that pass on fresh rerun.
- **Blocks PASS:** Yes.

## Unverified areas

- The canonical root browser lane stopped at the browser/PWA stage after
  recording its 35 failures, so no PASS evidence exists for the full release
  surface. WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, and the parked full-release M7B gate remain
  outside the development profile under D-044.

## Residual risks

- The existing large Vite chunk advisory remains non-blocking.
- One PWA update and one Lab assertion failed once in the canonical mixed lane
  and passed in isolated fresh-port reruns. They are retained as lifecycle
  noise and were not used to soften V-228-001.
