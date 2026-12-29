# Verification Round 263 — Championship Strategy Planner

Candidate SHA: `d1c34e8f998d8fdc00e8febed1cd1190ccfac560`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate SHA. The candidate worktree was clean at capture time.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the complete
  `plan.md`, the complete decisions log, the verification archive, and the
  exact Rival Championship sources cited by the routing records.
- Independent checklist covered D-199 forecast parity and read-only isolation,
  Plan A/B comparison and change-budget accounting, deterministic odds,
  completed-season debrief, isolated planner persistence, D-198 fixed-deck
  geometry, and D-176–D-198 retained Rival Duel/Championship boundaries.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Vitest `4.1.12`, and Playwright `1.61.1`.
- `./scripts/setup` succeeded. Playwright used the repository-local ignored
  `.cache/ms-playwright` browser path.
- No production implementation file was modified by the verifier. Verifier
  artifacts are the two independent tests, this report, and its catalog
  entries.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | Exact candidate matched; status parsed cleanly; initial worktree was clean. |
| `./scripts/setup`; `npm run format:check`; `npm run lint`; `npm run typecheck` | Passed. |
| `npx vitest run --coverage=false src/ui/rivalChampionship.test.ts src/ui/rivalChampionship.round263.verifier.test.ts src/ui/rivalDuels.test.ts src/ui/maraDuels.test.ts` | **39/39 passed**. Includes independent real-lane parity, read-only state/memory checks, third-change rejection, and a debrief recomputation boundary check. |
| `E2E_PORT=5870 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-263-championship-planner.spec.ts --workers=1 --reporter=line` | **5/5 passed** for the candidate-authored planner flow. |
| `E2E_PORT=5877 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-263-championship-planner.spec.ts --workers=1 --reporter=line` | **1/6 passed, 5 failed**. The campaign-isolation check passed. Four portrait/text geometry checks and the concrete stage-condition preview check failed; details below. |
| `E2E_PORT=5878 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-261-rival-championship.spec.ts tests/e2e/round-263-championship-planner.spec.ts tests/e2e/verifier-round-263-championship-planner.spec.ts tests/e2e/round-252-rival-duels.spec.ts tests/e2e/round-255-duel-analysis.spec.ts tests/e2e/round-257-mara-reliability.spec.ts tests/e2e/round-259-rival-championship.spec.ts --workers=1 --reporter=line` | **44/49 passed, 5 failed**. Retained Championship/Duel lanes passed; the five failures are the independent planner failures above. |
| `E2E_PORT=5879 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages -- --workers=1 --reporter=line` | **2/2 passed**. Pages/offline checks passed separately. |
| `npm run build` | Passed. Vite emitted the existing large-chunk advisory. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-263-final PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./scripts/verify --profile=development` | **Incomplete**. Catalog, setup, format, lint, typecheck, and canonical unit (**1,164/1,164**) passed. The gate reached `balance:upgrades` and produced no output; it was stopped with exit 130 after the scoped wait. Browser and production-audit stages were therefore not reached in this run. |
| `git diff --check`; `npm run validate:verification-catalog` | Passed after this report was created and catalog entries were added. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-199 Forecast boundary: planner uses `startDuel` + `finishDuel`, including Ivo/Mara lanes, without campaign mutation | Independent Vitest parity across Oren, Sana, Ivo, and Mara; state and DuelMemory JSON remained unchanged; campaign-save browser check passed | Met for the exercised lane and isolation paths. |
| D-199 Plan boundary: two plans, W/T/L, points/rank/eligibility, and two-change budget | Candidate unit suite and planner browser flow; independent third-change test rejects the fourth alternating build | Met for the exercised logic. |
| D-199 Odds boundary: deterministic shared-first/outright-first paths | Source inspection and the 36-test focused suite | No defect found in this round. |
| D-199 Debrief boundary: missed points and feasible same-lane alternatives or Build Lab fallback | Candidate debrief unit coverage and source inspection | The displayed lost-point/fallback path is present; same locked-lane persistence remains a residual design risk because stage records retain no contest quote/conditions/policy. |
| D-199 isolated persistence and lazy disclosure | Candidate planner storage tests/implementation inspection; planner opens under Championship disclosure; campaign save remained unchanged after Plan B apply | Met for persistence/isolation. |
| D-198/D-199 fixed mobile deck, no nested scroll owner, 44px controls at 320/393 and 200% text | Independent geometry probe at 320/393 normal and large text | **Not met — V-263-001.** |
| Season Preview communicates the concrete stage lanes it forecasts, including Ivo budget and Mara reliability condition | Independent preview probe; rendered text was only generic objectives | **Not met — V-263-002.** |
| D-176–D-198 retained Rival Duel/Championship behavior | Retained Championship/Duel suites in the combined run; Pages/offline 2/2 | Passed on the changed surface. |

## Rule-of-Three evidence

1. **Normal valid state** — Forecasts for all four rivals settled through the
   real `startDuel`/`finishDuel` lane and matched outcome, player metric, rival
   metric, and quote without mutating simulation or duel memory.
2. **Closest malformed/adversarial boundary** — A Plan A/B sequence requiring
   a third rig signature change was rejected as infeasible; the independent
   browser probe also tested campaign-save isolation after applying Plan B.
3. **Lifecycle/UI neighbor** — The planner was opened at 320px and 393px in
   normal and 200% text modes and the retained Championship/Duel/reload/offline
   lanes were rerun. The new planner fails the fixed-rail geometry boundary.

## Findings

### V-263-001 — Major — planner controls are hidden below the fixed rail

- **Related requirement:** D-198 Deck boundary and D-199 persistence/disclosure
  boundary; active catalog requirement `M7C-DENSITY-001`.
- **Expected:** Opening Strategy Planner keeps every visible button/select at
  least 44px and reachable above the fixed Career bottom rail at 320px and
  393px, in normal and 200% text, without adding a nested scroll owner.
- **Actual:** The planner body renders below the bounded Championship board.
  The independent probe found the first visible controls below the rail:
  `bottom=715.53125` vs `navTop=669.21875` at 320px normal,
  `bottom=716.046875` vs `navTop=669.21875` at 393px normal,
  `bottom=739.3125` vs `navTop=671` at 320px large text, and
  `bottom=737.3125` vs `navTop=671` at 393px large text. All measured
  controls were 44px high, but `scrollHeight` stayed at the viewport height,
  so there is no scroll recovery path.
- **Reproduction:**
  `E2E_PORT=5877 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-263-championship-planner.spec.ts --workers=1 --reporter=line`
  The four tests named `open planner controls remain above the fixed rail`
  fail at the geometry assertions.
- **Evidence:** `tests/e2e/verifier-round-263-championship-planner.spec.ts`,
  `src/ui/RivalDuelsPanel.tsx:1151-1165`, and the large-text rule in
  `src/ui/styles.css:11334-11348` position the planner body after the fixed
  board (`top: 100%`) while the board remains height-bounded/overflow-hidden.
- **Blocks acceptance:** Yes. Newly shipped planner actions are inaccessible
  on the retained portrait/text boundaries.

### V-263-002 — Moderate — Season Preview omits concrete lane conditions

- **Related requirement:** D-199 Forecast boundary (including Ivo's temporary
  budget catalog and Mara's reliability policy); active catalog requirement
  `M7C-DENSITY-001`.
- **Expected:** Before the first stage, Season Preview identifies the concrete
  conditions represented by each forecast lane so the player can choose a
  build knowingly; in particular Ivo's level-1 budget and Mara's selected
  reliability rule should be visible rather than replaced by generic flavor.
- **Actual:** The preview renders only the four generic `DuelDefinition`
  objectives: `Finish the same 20 jobs first.`, `Earn more net from the same
  20 jobs.`, `Build the strongest rig inside Ivo's fixed budget.`, and
  `Survive five increasingly strict reliability trials.` It does not expose
  the concrete `$25` Ivo constraint or Mara's `Clean Run` condition, so the
  preview does not communicate the lane inputs that the forecast actually
  uses.
- **Reproduction:**
  `E2E_PORT=5877 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-263-championship-planner.spec.ts --workers=1 --reporter=line`
  The test `season preview names each concrete stage condition before the
  first start` fails. Received text was exactly:
  `Season preview / Open field · level 1 conditions / Finish the same 20 jobs
  first. · Earn more net from the same 20 jobs. · Build the strongest rig
  inside Ivo's fixed budget. · Survive five increasingly strict reliability
  trials.`
- **Evidence:** `src/ui/RivalDuelsPanel.tsx:1250-1261` maps only
  `duelDefinition(rival).objective`; the concrete Ivo/Mara rules live in the
  duel lane but are not rendered in this preview.
- **Blocks acceptance:** Yes. The first planning decision is made without
  the constraints that distinguish two of the four forecasts.

## Unverified areas

- The canonical development gate did not reach balance completion, browser, or
  production-audit stages because `balance:upgrades` stopped producing output
  and was stopped after the scoped wait. The focused browser suites and Pages
  suite provide narrower evidence, not a substitute for that incomplete gate.
- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked M7B
  commercial gate remain outside the development profile under D-044.

## Residual risks

- `ChampionshipStageResult` persists outcome/build metadata but not the actual
  contest quote, conditions, or Mara policy. `championshipDebrief()` therefore
  recomputes alternatives from the current `SimulationState`; a post-season
  demand/policy change could make a recommendation differ from the lane that
  was actually played. This should be addressed when V-263-001/V-263-002 are
  repaired or promoted to a dedicated regression finding.
- Vite emits the existing large-chunk advisory. The separately run Pages/
  offline suite passed 2/2.
