# Verification Round 122 — large-text fixed-deck candidate

Candidate SHA: `d8a6757a3e37dc7ad33f5d6bb670ed4a8a7a2020`

VERDICT: FAIL

## Scope and authority

- Evaluated exactly the supplied candidate. `git rev-parse HEAD` matched the
  supplied SHA before any verifier edit. The initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, and `catalog.json`.
- Took the required broad UI/full-read route through `plan.md`,
  `.agent/DECISIONS.md`, `.agent/RELEASE_ACCEPTANCE.md`, the active M7C density
  requirements, and the immutable Round 120 and Round 121 reports.
- The applicable contract is D-053/D-054/D-055, M7C-DENSITY-001, and
  `plan.md` §§20.4–20.5, requiring complete fixed command surfaces at
  320x693 and 393x742, no normal gameplay-page vertical scroll, reachable
  actions, and 44px targets. Contextual long detail may use a bounded overlay
  or drawer; the main destination deck may not hide its command surface.

## Environment and setup

- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, repository Playwright
  `1.61.1`, Chromium from `.cache/ms-playwright`, and npm cache in
  `.cache/npm`.
- The worktree was clean before verifier artifacts were added. Verification did
  not modify production implementation files.
- The first canonical attempt reached the balance lane but stopped when the
  sandbox denied `tsx` creation of its local IPC pipe (`EPERM`). The exact
  candidate was rerun with the documented host permission and completed the
  full development gate.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | Candidate matched; initial tree clean; live status parsed successfully with Round 121 FAIL and Round 120 as the latest accepted PASS. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-122-dev npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4453 ./scripts/verify --profile=development` | Reached balance verification, then stopped on sandbox `EPERM` while `tsx` opened its local IPC pipe. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-122-dev-escalated npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4453 ./scripts/verify --profile=development` | PASS for catalog/setup/format/lint/typecheck, 81 unit files and 417 tests, all balance lanes, build, production audit (0 vulnerabilities), 274 root browser/PWA tests, and 2 Pages/offline tests. M7B remains parked under D-044. |
| `E2E_PORT=4461 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-122-adversarial.spec.ts --config=playwright.config.ts --reporter=line` | Independent 32px-root-text matrix failed in Jobs Dispatch plans at both widths: overflow 105px at 320x693 and 49px at 393x742; 320px also clipped dispatch controls. |
| `E2E_PORT=4462 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-122-adversarial.spec.ts --config=playwright.config.ts --reporter=line --grep contextual` | PASS. The contextual Build drawer and Jobs workload comparison overlay stayed bounded and dismissible at large text. |
| `E2E_PORT=4469 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-122-adversarial.spec.ts --config=playwright.config.ts --reporter=line --grep "remaining fixed"` | Diagnostic run completed and recorded Upgrades Module Store overflow 21px at 320px, Research Frontier overflow 83/86px, Research Team overflow 83/45px, and a 40px Career offline-policy label at both widths. |
| `E2E_PORT=4471 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-122-adversarial.spec.ts --config=playwright.config.ts --reporter=line --grep "fixed decks stay non-scrolling"` | FAIL at both widths in Jobs Dispatch plans, reproducing the overflow and the 320px clipped controls. |
| `E2E_PORT=4472 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-122-adversarial.spec.ts --config=playwright.config.ts --reporter=line --grep "Module Store|Research Frontier|offline toggle"`; `E2E_PORT=4475 ... --grep "offline toggle"` | Module Store and Research assertions failed at their reported overflow values; the corrected Career disclosure probe failed at both widths because the labeled toggle height was 40px, below 44px. |
| `npx prettier --write .agent/verification/catalog.json tests/e2e/verifier-round-122-adversarial.spec.ts`; `npm run validate:verification-catalog`; `git diff --check` | PASS after verifier artifacts were prepared. |

The final canonical gate predates only verifier-owned test/catalog/report
artifacts; no production file changed after that gate, so it was not rerun in a
loop.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| M7A stable eight-destination routing and retained PWA behavior | Canonical 274 root browser/PWA tests and 2 Pages/offline tests | Met for the exercised lane |
| D-053/D-054 fixed command surfaces at 320x693 and 393x742 | Independent seeded 32px matrix exposes Jobs overflow/clipping and additional destination overflow | Not met |
| D-055 named Jobs pages and complete large-text Jobs deck | Jobs Dispatch plans overflows by 105/49px; 320px dispatch actions are below the fixed navigation | Not met |
| M7C-DENSITY-001 complete destination surfaces and reachable actions | Upgrades Module Store, Research Frontier, and Research Team retain hidden overflow at required widths | Not met |
| M7C 44px target contract | Career Safe freelance-only automation label is 40px high at both required widths | Not met |
| Contextual bounded detail behavior | Independent Build drawer and Jobs workload comparison overlay probe passes at 32px root text and can dismiss | Met for these overlays |
| Existing engine, save, accounting, reload, and recovery contracts | Canonical 417 unit tests, balance lanes, build, root browser/PWA, and Pages/offline checks pass | Met for this candidate lane |
| M7B native/WebKit/performance gate | Parked D-044 infrastructure/operator gate; no new native/device evidence | Parked, not a candidate defect |

## Findings

### V-122-001 — Jobs Dispatch plans overflow at large text — blocking PASS

- **Severity:** High
- **Related requirement:** D-053/D-054/D-055, M7C-DENSITY-001,
  `plan.md` §20.5
- **Expected behavior:** After onboarding, every named Jobs page remains a
  fixed command surface at both required portrait widths. Dispatch plans and
  their actions remain reachable without gameplay-page scrolling or controls
  below the fixed bottom navigation.
- **Actual behavior:** With a valid sealed established state and 32px root
  text, the Dispatch plans page has `.app-scroll-region` overflow of `105px`
  at 320x693 and `49px` at 393x742. At 320px, `Dispatch cash sprint` and
  `Dispatch market rotation` are below the bottom navigation and clipped.
  The region uses `overflow-y: hidden`, so ordinary touch scrolling cannot
  recover the hidden actions.
- **Reproduction:**
  1. Run the `4461` command in the command table, or the focused `4471`
     command.
  2. The probe seeds `createEstablishedScenarioState(12201)`, applies
     `document.documentElement.style.fontSize = "32px"`, opens Jobs, and
     visits every pager page at 320x693 and 393x742.
  3. Observe active label `Dispatch plans`, overflow `105`/`49`, and the
     clipped control names at 320px.
- **Concrete evidence:** `tests/e2e/verifier-round-122-adversarial.spec.ts`
  and the focused Playwright output.
- **Blocks PASS:** Yes. A named post-onboarding Jobs page hides its core
  dispatch actions.

### V-122-002 — Upgrades Module Store overflows the fixed deck — blocking PASS

- **Severity:** High
- **Related requirement:** D-054, M7C-DENSITY-001, `plan.md` §20.5
- **Expected behavior:** The named Module Store page remains within the fixed
  Upgrades deck at 320x693, with its actions reachable and no gameplay-page
  vertical overflow.
- **Actual behavior:** At 320x693 with 32px root text, the Module Store page
  has `.app-scroll-region` overflow of `21px` while `overflow-y` is `hidden`.
- **Reproduction:** Run the `4469` diagnostic or the dedicated Module Store
  assertion in `tests/e2e/verifier-round-122-adversarial.spec.ts`; it seeds the
  established state, opens Upgrades, selects pager page 5, and measures the
  fixed deck.
- **Concrete evidence:** The independent probe identifies the active page as
  `Module Store` and returns `{ overflow: 21, mode: "hidden" }` at 320px.
- **Blocks PASS:** Yes. The required fixed-deck invariant is false on a named
  Upgrades destination.

### V-122-003 — Research Frontier overflows at both required widths — blocking PASS

- **Severity:** High
- **Related requirement:** D-054, M7C-DENSITY-001, `plan.md` §20.5
- **Expected behavior:** Research Frontier stays within the fixed Research
  deck at 320x693 and 393x742, without hidden vertical continuation.
- **Actual behavior:** With 32px root text, `.app-scroll-region` overflow is
  `83px` at 320x693 and `86px` at 393x742; `overflow-y` remains `hidden`.
- **Reproduction:** Run the `4469` diagnostic or the dedicated Research
  assertion. Seed the established state, open Research, and select pager page
  3.
- **Concrete evidence:** The probe reports active page `Research Frontier` and
  the two overflow values above.
- **Blocks PASS:** Yes. The page content extends below the non-scrollable
  gameplay deck.

### V-122-004 — Research Team overflows at both required widths — blocking PASS

- **Severity:** High
- **Related requirement:** D-054, M7C-DENSITY-001, `plan.md` §20.5
- **Expected behavior:** Research Team stays within the fixed Research deck at
  both required portrait widths, with no hidden continuation below navigation.
- **Actual behavior:** With 32px root text, `.app-scroll-region` overflow is
  `83px` at 320x693 and `45px` at 393x742; `overflow-y` remains `hidden`.
- **Reproduction:** Run the `4469` diagnostic or the dedicated Research
  assertion. Seed the established state, open Research, and select pager page
  4.
- **Concrete evidence:** The probe reports active page `Research Team` and the
  two overflow values above.
- **Blocks PASS:** Yes. A required named Research page violates the fixed-deck
  invariant at both widths.

### V-122-005 — Career offline toggle label is below the 44px target — blocking PASS

- **Severity:** Medium
- **Related requirement:** D-055, M7C-DENSITY-001, `plan.md` §20.5
- **Expected behavior:** The Safe freelance-only automation offline-policy
  toggle has a labeled touch target at least 44 CSS pixels wide and high at
  both required widths.
- **Actual behavior:** After opening the Safe freelance-only automation
  disclosure at 32px root text, the visible `.policy-toggle` label measures
  at least 44px wide but exactly `40px` high at both 320x693 and 393x742.
  The native checkbox is therefore wrapped by a labeled hit area below the
  required target height.
- **Reproduction:** Run the `4475` focused command. The probe opens Career,
  selects pager page 7, opens the `Show Safe freelance-only automation`
  disclosure, and measures the visible `.offline-policy-form .policy-toggle`.
- **Concrete evidence:** Both focused cases fail the `height >= 44` assertion
  with a measured height of `40`.
- **Blocks PASS:** Yes. This is a user-facing target-size violation on a named
  Career page.

## Unverified areas and residual risks

- Native VoiceOver/TalkBack speech, physical battery/thermal measurements, and
  strict WebKit offline reload remain unavailable or blocked by the documented
  D-044 infrastructure/operator gate. M7B remains parked; this does not excuse
  the five correctable fixed-deck defects above.
- The canonical development lane passes its current authored browser suite,
  but the independent probe adds a stricter 32px root-text all-pager matrix and
  therefore exposes seams not covered by that lane.
- Rule-of-Three coverage is present: normal valid state is covered by the
  canonical established-state and browser lanes; the closest malformed/
  adversarial boundary is the 32px text-scale fixed-deck probe; lifecycle and
  cross-feature neighbors are covered by the contextual overlay dismissal and
  canonical save/reload/offline checks.

## Residual risk

The candidate retains the simulation, persistence, balance, and PWA contracts,
but its large-text fixed-surface contract is not complete. It must not be
accepted or deployed until V-122-001 through V-122-005 are repaired and a fresh
independent verifier reruns the seeded normal, large-text, and target-size
matrix.
