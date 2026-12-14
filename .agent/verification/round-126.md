# Verification Round 126 — cross-platform compact-deck repair

Candidate SHA: `b98f3ef6a9a6755270f1e44c3f61dd5004ec9109`

VERDICT: FAIL

## Scope and authority

- Evaluated exactly the supplied candidate. `git rev-parse HEAD` matched the
  supplied SHA before any verifier edit and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, and `catalog.json`.
- Read the exact compact-surface authorities in `plan.md` §§20.4–20.6 and
  24.6, `.agent/DECISIONS.md` D-053–D-059, `.agent/RELEASE_ACCEPTANCE.md`,
  and immutable Rounds 121–125. The checklist covered fixed command surfaces,
  primary-control reachability, 44px targets, 320×693 and 393×742, 200% text,
  malformed-save recovery, reload, offline Pages behavior, and console errors.
- The candidate changes production CSS only. The verifier added one
  independent browser hit-testing probe and this immutable report/catalog
  evidence.

## Environment and setup

- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, repository Playwright
  `1.61.1`, pinned Chromium from `.cache/ms-playwright`, and repository-local
  npm/browser caches.
- The first unprivileged canonical attempt stopped at the known macOS `tsx`
  IPC `EPERM`; the exact command was rerun with the required host permission.
- No verification process remained after the completed lanes. Native
  VoiceOver/TalkBack, physical battery/thermal, and strict WebKit offline
  top-level reload remain the parked D-044 commercial gate.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | Candidate matched; initial tree clean; status parsed successfully; Round 125 was the latest accepted PASS. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-126-final ... E2E_PORT=4512 ./scripts/verify --profile=development` | Reached 81 unit files and 419 tests, then stopped at the known sandbox `tsx` IPC `EPERM` during balance. |
| `E2E_PORT=4513 ... npx playwright test` for compact surfaces, Round 123 sweep, Round 124 notices, Round 121 normal, and Round 122 adversarial suites | PASS: 37/37 at 320×693 and 393×742, including normal/32px text, all destinations/pages, recovery notices, and 44px controls. |
| `E2E_PORT=4514 ... npx playwright test` for Round 124 status boundary, save stability, first-session, and navigation suites | PASS: 20/20, including malformed/tampered recovery, reload/offline, onboarding, 200% text, and navigation lifecycle. |
| `E2E_PORT=4518 ... tests/e2e/verifier-round-126-hit-testing.spec.ts` | PASS at 16px root text, FAIL at 32px root text. The independent probe found the three overlap/interception findings below. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-126-final-escalated ... E2E_PORT=4527 ./scripts/verify --profile=development` | Static, lint, typecheck, unit, balance, build, production audit, and the root browser lane completed. Root browser reported 305/307 passing, with the two 32px hit-testing cases failing. Verification stopped at root-browser-pwa before the canonical Pages lane. |
| `E2E_PORT=4528 ... npm run test:e2e:pages -- --reporter=line` | PASS: 2/2 Pages/offline tests. |
| `git diff --check`; `npx prettier --check tests/e2e/verifier-round-126-hit-testing.spec.ts .agent/verification/catalog.json` | PASS. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| M7A stable eight-destination routing and retained PWA behavior | 305/307 root browser tests, focused navigation suite, and 2/2 Pages/offline tests | Met for the exercised lanes |
| D-053–D-056 fixed command surfaces at 320×693 and 393×742, normal and 200% text, no clipped targets | Focused 37-test matrix passes valid geometry, but independent center hit-testing finds large-text overlaps | Not met, V-126-001 through V-126-003 |
| M7C summaries and primary actions remain reachable | Existing focused suites pass at normal text; Build, Career, and Upgrades large-text primary controls are intercepted | Not met |
| M7D malformed-save recovery, dismissal, reload, and offline lifecycle | Round-124 status boundary, save-stability, global-notice suites, and Pages/offline pass | Met for exercised recovery paths |
| Existing engine, save schema, accounting, balance, and production audit | 419 unit tests, all balance lanes, build, and production audit with zero production vulnerabilities | Met |
| M7B native/WebKit/performance gate | D-044 | Parked commercial infrastructure/operator gate |

## Rule-of-Three evidence

1. **Normal** — Both portrait widths at 16px root text pass the independent
   hit-testing matrix. The retained compact, onboarding, navigation, save, and
   notice suites also pass.
2. **Boundary** — At 32px root text, the Build module card, Career hours input,
   and Upgrades details disclosure are overlapped or intercepted at the
   representative portrait widths. These are correctable large-text defects.
3. **Lifecycle** — Malformed/tampered recovery, reload, dismissal, offline
   Pages resume, and existing first-session transitions pass. The remaining
   failures are presentation reachability at large text, not save or engine
   lifecycle behavior.

## Findings

### V-126-001 — Build module card is covered at 320px and 200% text

- **Severity:** High
- **Related requirement:** D-056/D-059, M7C-DENSITY-001, `plan.md` §20.4
- **Expected behavior:** The active pipeline stage remains visible and
  selectable above the fixed navigation at 320×693 with 200% text. No primary
  target may be obscured by the module-drawer action.
- **Actual behavior:** With a sealed established state, viewport `320×693`,
  and root text `32px`, the center of the `Request Buffer` module-card is hit
  by the `Open module drawer` button. The screenshot shows the module card
  continuing behind that action, with its lower content hidden.
- **Reproduction:**
  1. Run `E2E_PORT=4518 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-126-hit-testing.spec.ts --config=playwright.config.ts --reporter=line --grep='320px/32px'`.
  2. Open Build after the test seeds `createEstablishedScenarioState(12619)`
     and applies `32px` root text.
  3. Inspect the reported `Request Buffer`/`Open module drawer` center
     intersection or the attached screenshot in `test-results/`.
- **Concrete evidence:** `tests/e2e/verifier-round-126-hit-testing.spec.ts`
  reports `elementFromPoint` on the module-card center as the drawer button.
- **Blocks PASS:** Yes.

### V-126-002 — Career evening-hours input is covered at large text

- **Severity:** High
- **Related requirement:** M7C-DENSITY-001, `plan.md` §20.6
- **Expected behavior:** Career allocation inputs remain visible and editable,
  with their labeled 44px hit areas, at both representative portrait widths
  with 200% text.
- **Actual behavior:** At `320×693` and `393×742` with root text `32px`, the
  center of the `Freelance delivery evening hours` number input is hit by the
  `Run scheduled evening` button. The allocation control is visually covered
  by the dominant action.
- **Reproduction:**
  1. Run the same verifier probe with `--grep='320px/32px'` and
     `--grep='393px/32px'`.
  2. Navigate to Career, where the seeded Evening page exposes the freelance
     allocation control and Run action.
  3. Inspect the probe's center hit report for the input/button pair.
- **Concrete evidence:** The independent probe records the input's center
  `elementFromPoint` as `button.career-run-action` at both widths.
- **Blocks PASS:** Yes.

### V-126-003 — Upgrades details disclosure is intercepted at large text

- **Severity:** High
- **Related requirement:** D-056/D-059, M7C-DENSITY-001, `plan.md` §20.6
- **Expected behavior:** The Module Store's details disclosure remains
  independently activatable, and its contextual action remains reachable, at
  393×742 with 200% text.
- **Actual behavior:** On Upgrades page 5 at `393×742` with root text `32px`,
  Playwright's center trial click on `Compare module details and tradeoffs`
  is intercepted by `Place Basic Cleaner in Build`. The disclosure cannot be
  activated at its own hit target.
- **Reproduction:**
  1. Run `E2E_PORT=4518 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-126-hit-testing.spec.ts --config=playwright.config.ts --reporter=line --grep='393px/32px'`.
  2. Navigate to Upgrades section 5, Module Store.
  3. Observe the trial-click actionability error naming the intercepted summary
     and the placement button.
- **Concrete evidence:** The canonical root-browser output records the exact
  Playwright interception: `Place Basic Cleaner in Build` intercepts pointer
  events on `Compare module details and tradeoffs`.
- **Blocks PASS:** Yes.

## Unverified areas and residual risks

- Native VoiceOver/TalkBack speech, physical battery/thermal baselines, and
  strict WebKit offline top-level reload remain unavailable and explicitly
  parked under D-044.
- The candidate's existing authored normal/large-text geometry checks pass, but
  they do not detect center-point overlap between adjacent controls. The
  verifier-owned hit-testing probe supplies that missing evidence.
- No production implementation was changed by verification.
