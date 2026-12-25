# Verification Round 232 — Live Economy Dashboard + Upgrade ROI

Candidate SHA: `57709a9e528cf3f3e04d4e720a7daeb32c8298a1`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly; the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status
  --json`, `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the
  catalog, the complete `plan.md`, `.agent/DECISIONS.md`, and the applicable
  immutable verification archive.
- The independent checklist covers D-153/D-154 settlement filtering and
  accounting, half-open 1× elapsed intervals, switchable economy metrics and
  sparkline, Info disclosure, quote-bounded ROI/payback safeguards, fixed
  Jobs/Upgrades decks, 320/393 portrait geometry, 200% text, reload/offline,
  reduced motion, malformed input, and browser error recovery.

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Playwright `1.61.1`.
- Repository-local Playwright browsers: `.cache/ms-playwright`.
- Loopback binding required the approved escalated command path. Focused and
  final browser processes cleaned up after each run.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status --json` | Candidate matched exactly; status parsed successfully; initial worktree clean. |
| `npx vitest run --coverage=false src/ui/economyDashboard.test.ts` | 6/6 passed. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-231-economy.spec.ts tests/e2e/round-232-economy-layout.spec.ts --config=playwright.config.ts --reporter=line` | 20/20 passed at 320/393px and normal/200% text. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/jobs-portrait-margin.spec.ts tests/e2e/verifier-round-134-independent.spec.ts --config=playwright.config.ts --reporter=line` | 8/8 retained fixed-deck tests passed. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-232-adversarial.spec.ts --config=playwright.config.ts --reporter=line` | 3/3 independent adversarial tests passed: hit-testing, Info close/reload, finite ROI, and bounded Compare drawer. |
| `npm run typecheck`; `npm run lint -- --max-warnings 0`; `npm run format:check` | All passed. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-232-final ./scripts/verify --profile=development` | Catalog/setup/format/lint/typecheck passed; 1,025 unit tests passed; all balance lanes passed including 20,001 upgrade seeds; build and production audit passed; root browser/PWA lane ran 583 tests, 569 passed and 14 failed, then stopped before `pages-offline`. |
| `git diff --check` | Passed before report authoring. |

## Requirement matrix

| Applicable requirement | Evidence | Result |
| --- | --- | --- |
| Only structured success/failure settlements feed the dashboard; full configured cost, paid cost, economic net, and cash change remain distinct | `src/ui/economyDashboard.test.ts` 6/6, focused Round 231 E2E, Info disclosure probe | Met on the changed surface. |
| Rates use D-154 `(first,last]` 1× elapsed time; single/same-tick history has no rate | Unit coverage for baseline exclusion, one result, same-tick results, and equal elapsed-hour ROI math | Met. |
| Net/hour, Deliveries/minute, Success-rate, economic-net sparkline, Info disclosure, reload, and no NaN/Infinity | Focused Round 231/232 E2E 20/20 and independent 3/3 | Met on the changed surface. |
| ROI uses active/queued locked quote or current queue quote and engine offer math; payback is withheld for invalid, loss-making, no-uplift, and guaranteed-failure projections | Unit boundary coverage, Round 231/232 E2E, independent 320px/200% drawer probe | Met on the changed surface. |
| Existing fixed Jobs and Upgrades decks retain 44px actions above navigation at 320/393 and 200% text | Retained portrait lane 8/8 and Round 232 layout lane 20/20 | Met for the repaired fixed-deck path. |
| The dashboard creates no new scroll owner or clipped/offscreen control and preserves the existing compact Jobs metric contract | Canonical root browser failures in `round-123-surface-sweep`, `verifier-round-122`, `verifier-round-123`, `verifier-round-130`, and `command-deck` | **Not met; V-232-001 and V-232-002 block acceptance.** |
| Existing lifecycle, reduced-motion, reload/offline, malformed recovery, and browser-error boundaries remain intact | 569/583 canonical root tests passed; 14 failures remain, including the Info/Jobs failures below. Pages/offline stage was not reached after root-browser failure. | **Not met for the complete canonical lane.** |

## Rule-of-Three evidence

1. **Normal valid state:** The changed dashboard and ROI surfaces render and
   switch correctly at 320/393px and normal/200% text. Focused Round 231/232
   suites pass 20/20.
2. **Closest adversarial boundary:** Malformed settlement payloads, invalid or
   zero price, loss-making, no-uplift, guaranteed-failure, and no-rate-window
   cases pass unit checks. The independent 320px/200% probe finds no NaN,
   horizontal overflow, clipped Compare drawer, or undersized action.
3. **Lifecycle/cross-feature neighbor:** Reload, Info close/focus, Jobs action
   hit-testing, and the retained post-settlement fixed-deck path pass focused
   probes. The full cross-feature surface sweep still finds the closed Info
   subtree as a nested scroll owner and an offscreen `Close` control.

## Findings

### V-232-001 — Major — Closed economy Info leaves a nested scroll owner and offscreen control

- **Related plan requirement:** D-153 dashboard boundary (no new scroll owner),
  D-153 portrait/lifecycle boundary, and `plan.md` §§20, 20.2, 20.4, 20.6,
  and 27.
- **Expected behavior:** A closed Info disclosure must not add a scrollable
  descendant or a visible/offscreen control to the fixed Jobs command surface.
  When open, its accounting detail must remain bounded and dismissible.
- **Actual behavior:** `.economy-info-popover` is always present with
  `overflow: auto` and no closed-state `display: none`. The canonical surface
  probes report it as a nested vertical scroller with a `1919px` scroll delta;
  the large-text redesigned-surface probe reports its `Close` button as a
  clipped visible control. The focused Info-open probe passes only because it
  tests the open overlay geometry and does not audit the closed descendant.
- **Reproduction:**
  `VERIFY_EVIDENCE_DIR=.cache/verification/round-232-final
  ./scripts/verify --profile=development`, then inspect the failures in
  `tests/e2e/round-123-surface-sweep.spec.ts`,
  `tests/e2e/verifier-round-122-adversarial.spec.ts`,
  `tests/e2e/verifier-round-123-independent.spec.ts`, and
  `tests/e2e/verifier-round-130-independent.spec.ts` at 320/393px and
  200% text.
- **Concrete evidence:** Root browser reports 10 failures across those
  retained probes. The failing geometry names `economy-info-popover` and
  `Close`; the relevant implementation is `src/ui/App.tsx` around the Info
  button and `src/ui/styles.css` around `.economy-info-popover`.
- **Blocks acceptance:** Yes.

### V-232-002 — Major — Jobs compact metric contract hides the required Cost readout

- **Related plan requirement:** D-068/D-069 retained Jobs compact command-deck
  contract and D-153 progressive-disclosure accounting boundary.
- **Expected behavior:** The retained Jobs metric band keeps the compact
  Cost/Net/Delivery readout visible while the full configured/paid accounting
  remains in Info. The new dashboard may add Success-rate as a switchable
  metric without removing the retained Cost signal.
- **Actual behavior:** The candidate hides every metric `small` element with
  `.economy-dashboard-tabs > button small { display: none; }`; the Cost label
  therefore exists only as hidden DOM under the Net tab. The retained
  `command-deck.spec.ts` assertion cannot see Cost at either 320px or 393px.
- **Reproduction:**
  `VERIFY_EVIDENCE_DIR=.cache/verification/round-232-final
  ./scripts/verify --profile=development`, or open Jobs at either supported
  portrait width and inspect `getByTestId("jobs-metric-strip").getByText("Cost",
  { exact: true })`.
- **Concrete evidence:** Root browser reports both
  `tests/e2e/command-deck.spec.ts:321` cases failed because the exact `Cost`
  label was hidden. The affected rule is `src/ui/styles.css` near line 31114.
- **Blocks acceptance:** Yes.

## Unverified areas

- The development gate stopped at root-browser failure, so its `pages-offline`
  stage did not run in this round. Focused reload/offline probes and the
  retained PWA tests that ran before the stop passed where reached.
- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, and the parked full-release M7B gate remain
  outside the development profile under D-044.
- Two unrelated retained save-fixture UI cases (`verifier-round-035` and
  `verifier-round-050`) also failed in the root browser run; no simulation or
  save implementation file changed in this candidate, so they are not assigned
  new round-232 finding IDs. They remain visible as canonical residual risk.

## Residual risks

- The focused economy/ROI lane is green, but the complete root browser lane is
  not green. The next candidate must close the Info subtree/offscreen-control
  regression and reconcile the retained Cost contract with the new metric tabs.
- The final gate ran before this immutable report and catalog routing commit;
  no production implementation changed after that gate. The gate result is
  reported exactly as captured above.
