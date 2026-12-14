# Verification Round 121 — fixed command-surface candidate

Candidate SHA: `0257178580fede28b6c9d393c55228775aa6058c`

VERDICT: FAIL

## Scope and authority

- Evaluated exactly the supplied candidate. `git rev-parse HEAD` matched the
  supplied SHA before any verifier edit. The initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, and `catalog.json`.
- Took the broad UI/full-read route through `plan.md`, `.agent/DECISIONS.md`,
  `.agent/RELEASE_ACCEPTANCE.md`, the active M7C density requirements, and the
  prior immutable Round 120 report.
- Candidate scope is the fixed command-surface redesign. The relevant
  requirement is the D-053/D-054 and M7C contract that all eight destinations
  retain complete, reachable command surfaces at 320x693 and 393x742 without
  gameplay page scrolling, clipped actions, or undersized targets. Existing
  simulation, save, Worker, PWA, and accounting boundaries remain regression
  requirements.

## Environment and setup

- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, repository Playwright
  `1.61.1`, Chromium and WebKit from `.cache/ms-playwright`, and npm cache in
  `.cache/npm`.
- The first canonical development attempt reached the browser lane but stopped
  because an unrelated existing Vite process occupied port 4173. The exact
  candidate was rerun on isolated `E2E_PORT=4452`; Playwright-managed browser
  and preview processes cleaned up.
- The worktree was clean before verifier artifacts were added. No production
  implementation file was modified by verification.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | Candidate matched; initial tree clean; status parsed with Round 120 PASS as the latest accepted report. |
| `E2E_PORT=4452 VERIFY_EVIDENCE_DIR=.cache/verification/round-121-dev-rerun npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" ./scripts/verify --profile=development` | PASS for catalog, setup, format, lint, typecheck, 81 files/417 unit tests, all balance lanes, build, production audit, 268 root browser/PWA tests, and 2 Pages/offline tests. The parked M7B gate was recorded as blocked under D-044. |
| `E2E_PORT=4455 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-121-normal.spec.ts --config=playwright.config.ts --reporter=line` | FAIL at both 320px and 393px in the seeded post-onboarding Jobs surface. The test stopped at the first Jobs defect. |
| `E2E_PORT=4457 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-121-diagnostic.spec.ts --config=playwright.config.ts --reporter=line` | PASS as a diagnostic run. It recorded the independent geometry matrix for all eight destinations at both widths. Jobs overflowed by 752/717 CSS pixels and Upgrades by 75/78 CSS pixels. |
| `E2E_PORT=4454 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-121-compact.spec.ts --config=playwright.config.ts --reporter=line` | FAIL at both widths in seeded Build at 200% text. Build overflowed by 860/625 CSS pixels and hid the pipeline/action area. |
| `E2E_WEBKIT_PORT=4458 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:webkit` | Structured `BLOCKED`: the two WebKit tests otherwise succeeded, but offline reload hit the known WebKit internal error. This is the parked D-044 infrastructure gate. |
| `npm run validate:verification-catalog`; `git diff --check` | PASS after verifier artifacts were prepared. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| M7A stable eight-tab routing and retained PWA behavior | Canonical 268 root browser tests, 2 Pages/offline tests, and retained navigation suites | Met for the tested routing/PWA boundary |
| D-053/D-054 fixed command surfaces at 320x693 and 393x742 | Independent seeded matrix exposed Jobs and Upgrades overflow and clipped controls | Not met |
| M7C live destination summaries and reachable next actions | Canonical editorial tests pass, but seeded Jobs dispatch/policy controls and the second Upgrades goal are below the fixed navigation | Not met |
| D-054 complete Jobs context and player-directed dispatch | Jobs retains the content in the DOM but hides dispatch plans, workload cards, queue controls, and policy controls below the viewport after onboarding | Not met |
| 200% text and accessible first actions | Seeded Build at 200% has 625/860px overflow, hiding the pipeline and first actionable area | Not met |
| Existing engine, save, accounting, and recovery contracts | Canonical unit, balance, save-stability, root browser, and Pages/offline lanes pass | Met for this candidate lane |
| M7B WebKit/native/performance gate | WebKit offline reload remains an explicit infrastructure blocker. Native/device evidence was not available. | Parked/blocked under D-044 |

## Findings

### V-121-001 — Established Jobs deck hides required controls — blocking PASS

- **Severity:** High
- **Related requirement:** D-053/D-054, M7C-DENSITY-001, `plan.md` §20.5
- **Expected behavior:** After onboarding, the Jobs destination remains a fixed
  command surface at both required portrait widths. Dispatch plans, workload
  choices, queue controls, and policy controls remain reachable without a
  vertical gameplay scroll or a control below the bottom navigation.
- **Actual behavior:** With a valid sealed established state, `.app-scroll-region`
  has `scrollHeight - clientHeight` of `752` at 320x693 and `717` at 393x742.
  The diagnostic probe reports the two dispatch buttons, all alternative
  workload cards, Queue 10, Pause, Clear waiting tasks, and both policy inputs
  below the bottom navigation. CSS `overflow-y: hidden` prevents the player
  from reaching this content by normal touch scrolling.
- **Reproduction:**
  1. Run `E2E_PORT=4455 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-121-normal.spec.ts --config=playwright.config.ts --reporter=line`.
  2. The test seeds `createEstablishedScenarioState(12102)`, opens Jobs, and
     fails at both portrait widths with the overflow above.
  3. Run the diagnostic command in the command table to see the complete
     clipped-control list.
- **Concrete evidence:** `tests/e2e/verifier-round-121-normal.spec.ts`,
  `tests/e2e/verifier-round-121-diagnostic.spec.ts`, and the diagnostic output
  retained in the verifier session. The 320px screenshot shows the Jobs page
  ending at the fixed navigation while its market-rhythm content continues
  below it.
- **Blocks PASS:** Yes. A core destination and the newly added gameplay choice
  are inaccessible in the normal established state.

### V-121-002 — Second investment goal is inaccessible — blocking PASS

- **Severity:** High
- **Related requirement:** D-050, D-053/D-054, M7C-DENSITY-001
- **Expected behavior:** Both player-directed post-module investment goals are
  selectable from the Upgrades command surface at 320x693 and 393x742.
- **Actual behavior:** The seeded Upgrades page has `75` pixels of vertical
  overflow at 320px and `78` at 393px. The second `Focus this goal` control is
  below the bottom navigation. The first goal is visible, but the GPU route
  cannot be selected by ordinary touch or keyboard navigation without a hidden
  programmatic scroll.
- **Reproduction:**
  1. Run the diagnostic command in the command table.
  2. Seeded `createEstablishedScenarioState(12103)` opens Upgrades at both
     portrait widths.
  3. Inspect the reported `clipped` list and `overflow` values for Upgrades.
- **Concrete evidence:** `tests/e2e/verifier-round-121-diagnostic.spec.ts`
  records `Focus this goal` below navigation and the screenshot
  `test-results/verifier-round-121-upgrades-320.png` shows only the first
  investment card before the fixed navigation.
- **Blocks PASS:** Yes. This removes one of the two routes implemented in the
  preceding accepted revival slice.

### V-121-003 — Build loses its first action at 200% text — blocking PASS

- **Severity:** High
- **Related requirement:** M7C-DENSITY-001, D-054 accessibility contract,
  `plan.md` §20.4–§20.5
- **Expected behavior:** Large text keeps the active Build pipeline and its
  first actionable control visible and reachable, with no clipped target or
  inaccessible gameplay viewport. Contextual long detail may use a bounded
  fallback, but the main command deck cannot hide the pipeline.
- **Actual behavior:** With a valid established state and root text size set to
  200%, the Build `.app-scroll-region` overflows by `860` pixels at 320x693 and
  `625` pixels at 393x742. The screenshot shows the large HUD/objective area
  ending at the bottom navigation before the active pipeline and first action.
- **Reproduction:**
  1. Run `E2E_PORT=4454 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-121-compact.spec.ts --config=playwright.config.ts --reporter=line`.
  2. The test seeds `createEstablishedScenarioState(12101)`, applies a 200%
     root text size, opens Build, and fails at both widths with the overflow
     above.
- **Concrete evidence:** `tests/e2e/verifier-round-121-compact.spec.ts` and
  its 320px screenshot in `test-results/`.
- **Blocks PASS:** Yes. The first interaction surface is inaccessible at the
  required text scale.

## Unverified areas and residual risks

- Native VoiceOver/TalkBack speech, physical battery/thermal measurements, and
  strict WebKit offline reload remain unavailable or blocked by the documented
  D-044 infrastructure/operator gate.
- The canonical development lane's new compact tests use a fresh onboarding
  state and therefore do not exercise the established full Jobs deck or the
  seeded two-goal Upgrades page. The independent seeded probes above cover
  that gap.
- The implementation's large-text CSS fallback is scoped to contextual Jobs
  policy/settlement surfaces. It does not resolve the main Build deck overflow.

## Residual risk

The candidate retains the simulation and persistence contracts, but the fixed
surface redesign currently hides core post-onboarding actions. It must not be
accepted or deployed until the three layout seams are repaired and a fresh
independent verifier reruns the seeded normal/large-text matrix.
