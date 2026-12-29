# Verification Round 264 — Championship Strategy Planner interaction boundary

Candidate SHA: `10534cc998dc908b23cbd470b8ebc50710d0a7f9`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the complete `plan.md`, the complete
  decisions log, the Round 260–263 reports, and the candidate handoff.
- The checklist covered D-199 forecast parity, Plan A/B comparison, odds,
  debrief, persistence isolation, D-198/D-199 portrait geometry, the repaired
  V-263-001/V-263-002 boundaries, and retained D-176–D-198 Rival Duel and
  Championship behavior.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Vitest `4.1.12`, and Playwright `1.61.1`.
- `./scripts/setup` succeeded and used the ignored repository-local
  `.cache/ms-playwright` browser path.
- The unprivileged loopback launcher returned `EPERM`. Scoped loopback reruns
  with the same pinned browser succeeded. Browser processes exited after each
  run.
- Verifier changes are limited to this report, catalog entries, and
  `tests/e2e/verifier-round-264-planner.spec.ts`.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | Exact candidate matched, status parsed cleanly, and the initial worktree was clean. |
| `./scripts/setup`; `npm run format:check`; `npm run lint`; `npm run typecheck` | Passed. |
| `npx vitest run --coverage=false src/ui/rivalChampionship.test.ts src/ui/rivalChampionship.round263.verifier.test.ts src/ui/rivalDuels.test.ts src/ui/maraDuels.test.ts` | **39/39 passed**. |
| `E2E_PORT=5884 ... npm run test:e2e -- tests/e2e/round-261-rival-championship.spec.ts tests/e2e/round-263-championship-planner.spec.ts tests/e2e/verifier-round-263-championship-planner.spec.ts --workers=1` | **18/18 passed**. Repaired geometry, concrete preview conditions, full real season, and campaign isolation passed. |
| `E2E_PORT=5889 ... npm run test:e2e -- tests/e2e/verifier-round-264-planner.spec.ts --workers=1` | **3/5 passed, 2 failed**. Normal 320/393 tabs and malformed planner fallback passed. Both 200% text tab-hit tests failed because an underlying Career control intercepted the pointer. |
| `E2E_PORT=5888 ... npm run test:e2e -- --workers=1` | **705/708 passed**. The two V-264-001 large-text failures reproduced. One unrelated retained Round 200 laboratory assertion failed at `43.999969px` versus `44px`. |
| `E2E_PORT=5887 ... npm run test:e2e:pages -- --workers=1` | **2/2 passed**. |
| `npm run build` | Passed. Vite emitted the existing large-chunk advisory. |
| `npm audit --omit=dev --audit-level=high` | Initial registry lookup failed under the sandbox. The scoped network retry passed with **0 vulnerabilities**. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-264-final PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./scripts/verify --profile=development` | Incomplete. Catalog, setup, format, lint, typecheck, and canonical unit **1,165/1,165** passed. The gate stopped at `balance:upgrades` after the process produced no output for the scoped wait. Browser and production-audit stages were run separately as recorded above. |
| `npx prettier --check tests/e2e/verifier-round-264-planner.spec.ts`; `git diff --check`; `npm run validate:verification-catalog` | Passed after verifier artifacts were prepared. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-199 forecast uses the real Oren, Sana, Ivo, and Mara lanes without campaign mutation | 39 focused unit tests, 18 focused browser tests, and the full retained browser lane | Met for exercised paths. |
| D-199 Plan A/B comparison, W/T/L path, rank, points, and two-change budget | Focused unit and browser suites, including third-change rejection | Met for exercised paths. |
| D-199 deterministic shared-first and outright-first odds | Focused unit and planner browser suites | Met for exercised paths. |
| D-199 completed-season debrief and feasible alternative/fallback | Focused unit suite and debrief surface coverage | Met for exercised paths. Persisted stage records still do not retain all contest conditions, so debrief remains a residual design risk after later state changes. |
| D-199 isolated planner persistence and campaign-save isolation | Focused browser suite, malformed planner probe, and full retained browser lane | Met for exercised paths. |
| V-263-001 repaired planner body remains above the fixed rail | Previous independent geometry probe and Round 264 geometry checks | Resolved. |
| V-263-002 Season Preview names concrete lane conditions | Independent preview probe | Resolved. |
| D-198/D-199 every planner action remains physically reachable at 320/393 and 200% text | Round 264 real pointer probe across all four planner views | **Not met — V-264-001.** |
| D-176–D-198 retained Rival Duel and Championship behavior | 18 focused tests, 705/708 full browser aggregate, Pages 2/2 | Passed on the changed surface. |

## Rule-of-Three evidence

1. **Normal valid state** — Plan A/B, odds, preview, and debrief controls work
   at normal 320px and 393px, and all prior Championship flows pass.
2. **Closest adversarial boundary** — At 200% text, the visible planner tab
   button's center is covered by a Career surface control. Playwright retries
   the real click until timeout. The planner has no alternate scroll or tap
   recovery path.
3. **Lifecycle neighbor** — The malformed planner record fails closed, the
   campaign save remains unchanged, and the full retained browser lane reaches
   the same large-text failures without introducing additional Championship
   regressions.

## Findings

### V-264-001 — Major — large-text planner tabs are covered by Career controls

- **Related requirement:** D-198 deck boundary, D-199 persistence/disclosure
  boundary, and active catalog requirement `M7C-DENSITY-001`.
- **Expected:** At 320px and 393px with 200% text, every visible Strategy
  Planner tab remains above the surrounding Career surface, has a 44px target,
  and accepts real pointer or touch activation without scrolling.
- **Actual:** The planner tab button has a 44px bounding box, but its hit point
  is covered by an underlying Career control. At 320px Playwright reports the
  `Career section 5` surface-pager button intercepting the click. At 393px it
  reports the `Show Rival duels` summary intercepting the click. The user
  cannot switch from Preview to Compare, Odds, or Debrief at large text.
- **Reproduction:**
  `E2E_PORT=5889 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-264-planner.spec.ts --workers=1 --reporter=line`
  The tests named `every planner tab is reachable at 320px large text` and
  `every planner tab is reachable at 393px large text` fail at the first real
  `.click()` call. Normal 320px and 393px tests pass.
- **Evidence:** `tests/e2e/verifier-round-264-planner.spec.ts`, the Playwright
  pointer-interception traces, and the candidate rules in
  `src/ui/styles.css` show that the planner body is visually repositioned but
  does not establish a stacking context above the Career surface pager at the
  large-text layout.
- **Blocks acceptance:** Yes. The new planner's primary view-switching actions
  are inaccessible in a required accessibility/layout mode.

## Unverified areas

- The canonical development gate did not reach later balance, browser, or
  production-audit stages because `balance:upgrades` stopped producing output.
  Those lanes were run independently where possible and are reported above.
- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked M7B
  commercial gate remain outside the development profile under D-044.

## Residual risks

- `ChampionshipStageResult` retains outcome/build metadata without the full
  locked contest quote, conditions, or Mara policy. A later state change could
  make a debrief recommendation differ from the lane that was actually played.
- Vite emits the existing large-chunk advisory. The unrelated Round 200
  laboratory fractional-pixel assertion remains a retained historical failure.
