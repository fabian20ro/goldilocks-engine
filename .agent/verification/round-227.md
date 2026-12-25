# Verification Round 227 — cast/rival formatting repair

Candidate SHA: `97e6362808b4d076ff26b3fcfe1c3a888cd09a3a`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly, and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status
  --json`, `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the
  verification catalog, the applicable `plan.md` sections 20, 22, 27, 29, and
  34, complete `.agent/DECISIONS.md` entries D-040–D-047 and D-143–D-148, the
  accepted Round 225 report, and the unresolved Round 226 report.
- The checklist covers the formatting repair, the five remembered cast
  members, active Oren and Sana rounds, stable Career section routing, locked
  and zero-score boundaries, portrait/offline/reload/reduced-motion behavior,
  and retained Career, relationship, save, and economy contracts.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Playwright `1.61.1`.
- Playwright used the repository-local `.cache/ms-playwright` browsers and
  deterministic loopback ports. Local-process permission was required for
  browser servers. Focused servers exited cleanly after each lane.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status --json` | Candidate matched exactly, status parsed successfully, and initial worktree was clean. |
| `npx prettier --check .`; `npm run typecheck`; `npm run lint -- --max-warnings 0`; `git diff --check` | Passed. The Round 226 formatting finding is resolved. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-227-final ./scripts/verify --profile=development` | Failed in canonical unit stage with 8 failures. Seven `careerView.test.tsx` tests cannot reach the established Career pages after the new cast page is inserted. `openingRunBalance.test.ts` also exceeds the default 5-second timeout. The command stopped before balance, build, audit, and root browser stages. |
| `npx vitest run src/ui/careerView.test.tsx --reporter=verbose --maxWorkers=1` | Failed 7/9. The rendered Career pager has `People & active rivals` selected as section 2, while retained tests expect the original Career details at section 2. |
| `npx vitest run src/simulation/openingRunBalance.test.ts --reporter=verbose --maxWorkers=1` | Passed 1/1 in 4.20s without coverage. This does not clear the canonical coverage timeout. |
| `E2E_PORT=4285 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-226-cast-rivals.spec.ts tests/e2e/verifier-round-226-adversarial.spec.ts --config=playwright.config.ts --reporter=line` | Passed 5/5 after the required loopback-permission retry. Covers cast selection, active rival comparison, locked and zero-score states, changed-seed stability, reload, touch, reduced motion, bundled assets, 320px, 393px, and 200% text. |
| `E2E_PORT=4286 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/career.spec.ts tests/e2e/career-hierarchy.spec.ts tests/e2e/round-168-relationships.spec.ts --config=playwright.config.ts --reporter=line` | Failed 19/22. All 19 failures stop at the retained `Career loop` heading because the newly inserted cast section shifts the established section indices. The three relationship tests passed. |

## Requirement matrix

| Applicable requirement | Evidence | Result |
| --- | --- | --- |
| Round 226 formatting repair | Repository-wide Prettier, typecheck, lint, and diff checks | Met. |
| Five relationship records, local portraits, remembered reactions, selectable cast, active Oren/Sana comparison | Round 226 cast and independent browser lanes, 5/5 | Met in focused evidence. |
| Locked, awaiting, legitimate zero-score, changed-seed, reload, offline asset, touch, reduced-motion, and 320/393 geometry boundaries | `verifier-round-226-adversarial.spec.ts`, 3/3 within the 5-test lane | Met in focused evidence. |
| Existing Career section order and detail actions remain reachable | Canonical unit 7/9 failures and retained Career browser 19/22 failures | **Not met. V-227-001 blocks PASS.** |
| Canonical development profile passes all locally testable checks | `./scripts/verify --profile=development` stopped at unit stage with 8 failures | **Not met. V-227-001 and V-227-002 block PASS.** |

## Rule-of-Three evidence

1. **Normal:** New cast/rival focused tests show the five portraits, one
   selected person, one active comparison lane, readable scores, and the live
   bracket cue at 393px.
2. **Boundary:** Independent tests show locked lanes, a real submitted Cup
   score of `0`, changed-seed stability within a round, 320px/200% text, and
   reduced-motion behavior.
3. **Lifecycle/cross-feature:** Reload and bundled/offline portrait checks pass,
   while the retained Career section and relationship suites expose the route
   index regression across the existing Career detail and recovery surfaces.

## Findings

### V-227-001 — Major — cast page shifts the established Career section order

- **Related plan requirement:** plan §20 bottom-navigation and presentation
  stability, §27 retained regression coverage, D-045, and M7C-NAV-001.
- **Expected behavior:** Adding the cast and rival presentation keeps the
  existing Career section order and stable labels. Existing page 2 remains the
  Career detail surface so retained Career tests and user navigation reach
  `Career loop`, route projections, evening controls, and recovery actions.
- **Actual behavior:** `CareerView` inserts `People & active rivals` before the
  previously established detail sections. The rendered pager reports page 2 of
  10 as `People & active rivals`. Retained tests selecting `Career section 2`
  then cannot find `career-projection-freelance`, `Freelance delivery details`,
  or the `Career loop` heading. The canonical unit lane fails 7 tests and the
  retained browser Career lane fails 19 tests for this same reason.
- **Reproduction:** From a clean checkout at the candidate SHA, run
  `npx vitest run src/ui/careerView.test.tsx --reporter=verbose --maxWorkers=1`,
  or run the retained browser command in the command table. Inspect the
  rendered `SurfacePager` and select `Career section 2`.
- **Evidence:** `src/ui/App.tsx` inserts the cast section before the existing
  Career sections. The failing tests are
  `src/ui/careerView.test.tsx`, `tests/e2e/career.spec.ts`, and
  `tests/e2e/career-hierarchy.spec.ts`.
- **Blocks PASS:** Yes.

### V-227-002 — Major — canonical opening balance unit exceeds its timeout

- **Related plan requirement:** plan §27 canonical verification and the
  development profile requirement M7C-PROFILES-001.
- **Expected behavior:** The canonical unit stage completes the existing
  900-second opening balance test within its configured Vitest timeout.
- **Actual behavior:** In the canonical coverage run,
  `openingRunBalance.test.ts` times out at the default 5 seconds after running
  for 5.57 seconds. A focused no-coverage run passes in 4.20 seconds, showing
  the boundary is timing-sensitive but still causes the required canonical
  command to fail.
- **Reproduction:** Run
  `VERIFY_EVIDENCE_DIR=.cache/verification/round-227-final ./scripts/verify
  --profile=development` from the candidate SHA and inspect
  `.cache/verification/round-227-final/unit.log`.
- **Evidence:** The canonical log records the timeout and the focused command
  records 1/1 passed without coverage.
- **Blocks PASS:** Yes, because the required canonical profile did not finish.

## Unverified areas

- Because the canonical profile stopped in unit tests, its later balance,
  production audit, build, root Chromium, and Pages/offline stages were not
  reached in this round. The focused cast/rival browser matrix and the retained
  Career/relationship matrix provide the behavior evidence listed above.
- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, and the parked full-release M7B gate remain
  outside the development profile under D-044.

## Residual risks

- The opening balance timeout passed in a focused no-coverage run, so its
  scheduling sensitivity should be distinguished from the deterministic Career
  section-order regression.
- The existing large Vite chunk advisory remains non-blocking.
