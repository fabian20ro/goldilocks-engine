# Round 270 — UX Foundation independent verification

Candidate SHA: `cbdb141438c2e814624ecc76595a63bdcaac9c02`

VERDICT: FAIL

## Scope and authority

- Authority read: `AGENTS.md`, `.codex/agents/verifier.toml`, `plan.md` §§20.2,
  20.4, and 20.5, D-202 in `.agent/DECISIONS.md`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, and immutable
  Round 269 report.
- Candidate scope: shared UX guardrails, dialog keyboard isolation, focus
  restoration, responsive portrait behavior, and the D-202 Career/Automation
  review boundaries. Existing placement, navigation, accounting, persistence,
  and PWA behavior remain regression boundaries.
- Candidate SHA was captured before verifier changes and matched the SHA
  supplied by the Orchestrator.

## Environment and setup

- macOS arm64; Node `v26.8.1`; npm `11.19.0`.
- Vitest `4.1.12`; repository-pinned Playwright `1.61.1`.
- `./scripts/agent-status` succeeded before verification.
- `./scripts/setup` succeeded. The first unprivileged loopback launch was
  denied with `EPERM`; the same pinned Playwright commands were rerun with
  scoped loopback permission. Web servers exited after each run.
- A repository-local archive of the prior candidate
  `5a7ee2f3cba801dd2c55bb8a962199388ee19924` was used as an isolated control;
  it passed each of the six candidate-failing focused tests below.

## Commands executed and results

| Command | Result |
| --- | --- |
| `npm run format:check` | PASS |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm run test:canonical-unit` | PASS — 168 files / 1,187 tests |
| `./scripts/verify --profile=development` | FAIL at root browser/PWA — 745/751 passed; setup, format, lint, typecheck, unit, balance, build, and production audit (0 vulnerabilities) passed |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-269-ux.spec.ts tests/e2e/ux-foundation.spec.ts --workers=1 --reporter=line` | PASS — 14/14 |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-270-ux.spec.ts --workers=1 --reporter=line` | PASS — 3/3 independent probes |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages -- --workers=1 --reporter=line` | PASS — 10/10 |
| Candidate focused reruns for `command-deck` stage details, both `first-session` placement cases, `navigation-affordance` 320px, and the two currency assertions | FAIL — all six reproduce independently |
| Same six focused tests on control `5a7ee2f3cba801dd2c55bb8a962199388ee19924` | PASS — 6/6 |

The verifier-owned probe is `tests/e2e/verifier-round-270-ux.spec.ts`. It
covers forward/reverse focus containment at 320/393px, Escape and opener
restoration for Quick Start, Build Info, and Automation Profiles, modal
semantics, and background-focus exclusion.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Plan §§20.2/20.4 shared portrait shell, 44px targets, scalable text, and responsive density | Candidate UX suite 8/8, Round-269 verifier suite 6/6, independent probe 3/3, Pages 10/10 | PASS for exercised UX seams |
| Plan §20.5 item details: live details, replacement, close/Escape, focus restoration, and equivalent keyboard path | Existing `command-deck.spec.ts` replacement test fails after Escape; independent modal surfaces pass | FAIL — stage Details does not restore focus and is trapped by the shared hook despite rendering as a non-modal section |
| D-202 layout contract: shared target/safe-area/overscroll rules | Candidate geometry and portrait suites; unit/balance/build lanes | PASS for exercised target seams |
| D-202 overlay boundary: true modal, pointer barrier, Escape, opener restoration, and keyboard isolation | Independent 3/3 probe plus retained 14/14 focused suites | PASS for Quick Start, Build Info, and Automation Profiles |
| D-202 Career compact rows and dedicated details | Round-269 focused suite; independent 320/200% probes | PASS |
| D-202 Automation review boundary | Round-269 focused suite and independent profile probe | PASS |
| M7A 320px navigation reveal and stable bottom navigation | Canonical `navigation-affordance.spec.ts` fails after the new focus boundary; control candidate passes | FAIL — active World cannot be revealed/kept visible in the existing acceptance flow |
| Placement handoff, Escape/Cancel recovery, and focus return | Both `first-session.spec.ts` cancellation tests fail; control candidate passes | FAIL — explicit Place no longer exposes the pending-placement tray |
| Exact settlement accounting at the cash floor | `phase-4-currency.spec.ts` and `verifier-round-069.spec.ts` both fail; control candidate passes | FAIL — rendered configured cost changes from `$0.010` to `$0.025` |
| Startup, build, unit, deterministic balances, production audit, and Pages scope | Canonical development lane and Pages lane | PASS for completed lanes; root browser gate remains failed |

## Findings

### V-270-001 — Major — stage Details loses opener focus after Escape

- Related requirement: Plan §20.5 item-details focus restoration and D-202
  keyboard boundary.
- Expected: Replacing one stage Details surface with another and pressing
  Escape closes the active surface and restores focus to the originating stage
  control. A non-modal Details section must retain native tab semantics unless
  it is explicitly labeled as a modal.
- Actual: `tests/e2e/command-deck.spec.ts` fails at line 526 after opening
  Basic Cleaner, replacing it with Quantized Model, and pressing Escape:
  `getByTestId('slot-runtime').getByRole('button', {name: /^Quantized Model/})`
  is not focused. The candidate's shared `useDialogFocusScope` is applied to
  `DetailsSurface`, whose rendered root is a plain labeled `section` rather
  than a `role="dialog"` modal. The prior candidate passes the same test.
- Reproduction:
  1. Run `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/command-deck.spec.ts --grep "stage details replace" --workers=1 --reporter=line`.
  2. At 393×742, click the Basic Cleaner stage button, then the Quantized Model
     stage button, then press Escape.
  3. Observe that the Quantized Model stage button is not focused.
- Concrete evidence: candidate focused rerun fails; exact control SHA passes.
- Blocks acceptance: yes. This violates the required keyboard-equivalent
  details lifecycle and can strand keyboard users after a normal replacement.

### V-270-002 — Major — explicit module placement no longer enters pending placement

- Related requirement: Plan §20.5 placement handoff and the retained
  first-session Rule of Three (normal explicit placement, Escape/Cancel
  recovery, focus return).
- Expected: Clicking `Place Basic Cleaner in Build` enters the pending
  placement state, renders `Cancel placement`, and Escape or Cancel clears it
  while returning focus to the detail-origin control.
- Actual: Both existing `first-session.spec.ts` tests fail before the
  cancellation action because `Cancel placement` is not visible after the
  explicit Place click. The same two tests pass on the prior candidate.
- Reproduction:
  1. Run `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/first-session.spec.ts --grep "clears pending placement" --workers=1 --reporter=line`.
  2. Open Basic Cleaner Details at 393×742 and click `Place Basic Cleaner in
     Build`.
  3. Observe that `getByRole('button', {name: 'Cancel placement'})` never
     becomes visible; repeat for both Escape and Cancel variants.
- Concrete evidence: candidate run fails 2/2; exact control SHA passes 2/2.
- Blocks acceptance: yes. The new shared focus behavior breaks an existing
  explicit handoff and its recovery path.

### V-270-003 — Major — 320px active navigation reveal regresses

- Related requirement: M7A/D-041 narrow overflow contract retained by D-202:
  44px targets, announced overflow, and active keyboard/touch destination
  revealed inside the bottom navigation.
- Expected: At 320×693, the active World destination becomes visible after
  keyboard activation and Jobs remains visible after touch activation, with
  overflow cues and no document overflow.
- Actual: `navigation-affordance.spec.ts` times out in
  `assertVisibleInsideNavigation` after the keyboard World activation. The
  active button remains outside the nav viewport. The candidate's new
  Quick-Start focus trap is active during this existing startup flow, so focus
  cannot leave the declared modal to activate/reveal the background nav.
- Reproduction:
  1. Run `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/navigation-affordance.spec.ts --grep "320px overflow is announced" --workers=1 --reporter=line`.
  2. Use a fresh 320×693 context, focus World, press Enter, and inspect the
     bottom navigation geometry.
  3. Observe the active World button is not inside the visible nav bounds.
- Concrete evidence: candidate focused rerun fails; exact control SHA passes.
  The modal itself must remain keyboard-isolated; the acceptance flow needs a
  coherent startup/modal boundary rather than silently accepting a blocked
  navigation action.
- Blocks acceptance: yes. The retained narrow-navigation acceptance lane is
  red and the first actionable destination is not reproducibly reachable in
  that flow.

### V-270-004 — Major — cash-floor settlement accounting renders the wrong cost

- Related requirement: retained exact settlement accounting and Plan §20.5
  live evidence; no UX change may alter simulation/economy data.
- Expected: With saved cash `$0.005` and the three starter processing modules
  removed, the failed Interactive Chat settlement renders `$0.010 configured
  actual costs · $0.005 paid · $0.005 unpaid because cash cannot go below
  $0.000`.
- Actual: Both focused accounting tests render `$0.025 configured actual costs
  · $0.005 paid · $0.020 unpaid because cash cannot go below $0.000`, while
  the rest of the failure record remains visible. The exact prior candidate
  passes the expected `$0.010` equation.
- Reproduction:
  1. Run `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/phase-4-currency.spec.ts tests/e2e/verifier-round-069.spec.ts --grep "settlement cash floor|mill settlement equation" --workers=1 --reporter=line`.
  2. Seed `$0.005`, remove Basic Cleaner, Quantized Model, and Smoke Check,
     queue Interactive Chat at 64×, and inspect Latest settlement.
  3. Observe `$0.025` rather than `$0.010` configured actual costs.
- Concrete evidence: candidate focused run fails 2/2; exact control SHA passes
  3/3 for the navigation/currency control group and the prior currency tests
  pass in isolation.
- Blocks acceptance: yes. This is a visible exact-accounting regression in a
  boundary that the UX candidate was required to preserve.

The canonical aggregate also reports all four findings above; none is hidden
as an aggregate-only flake. The independent modal probe passes, so the prior
Round-269 focus-isolation finding is resolved for the three declared modal
surfaces, but the broader Details/placement lifecycle remains unresolved.

## Unverified areas

- Native VoiceOver/TalkBack, physical-device touch, and WebKit behavior were
  unavailable in this repository lane. They remain the D-044 parked commercial
  gate and were not substituted with Chromium evidence.
- Manual contrast and human visual review were not release gates; automated
  geometry, semantics, and screenshot evidence were used.
- Full-release hosted/deployment evidence was not run because the development
  canonical gate already failed on correctable candidate behavior.

## Residual risks

- The shared focus hook now spans true modal overlays and non-modal Details
  surfaces; further modal/detail combinations may inherit the same lifecycle
  defect.
- Placement and accounting regressions can silently alter the first-session
  economy even though the candidate contains no intended simulation-content
  change.
- The narrow navigation flow has a startup modal ownership ambiguity: modal
  isolation is required, but the retained test path must explicitly close or
  hand off from Quick Start before activating global navigation.
