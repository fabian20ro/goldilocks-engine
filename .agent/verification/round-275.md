# Verification Round 275 — Build and Jobs visual simplification repair

Candidate SHA: `67988bd5c5e26fcb0711699f0d65a9909cbc05b9`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly: `67988bd5c5e26fcb0711699f0d65a9909cbc05b9`.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the relevant `plan.md` sections 20.2,
  20.5, 20.7, and 27, D-045, D-202, D-204, D-205, the candidate handoff, and
  the immutable Round 274 report.
- Independent checklist: Build rail identity and contextual action hit-testing;
  Jobs baseline and restored performance dashboard; Queue 1 and disclosure
  reachability; 320x693 and 393x742 at normal and 200% text; fixed-nav
  clearance; 44px targets; touch/pointer/keyboard equivalence; reload and
  persistence; startup, build, unit, balance, PWA, and canonical browser
  behavior.
- Added only verifier-owned evidence: the adversarial Playwright test below and
  the missing catalog route for the still-active Round 274 findings. No
  production implementation file was changed.

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`, macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Playwright `1.61.1`.
- Repository-pinned Chromium and ignored `.cache/ms-playwright` were used.
- The loopback launcher required the documented scoped host permission once;
  startup completed and the canonical preview/browser processes exited after
  the run. No browser process remained afterward.

## Commands executed and results

| Command | Result |
| --- | --- |
| `./scripts/setup` | Passed. |
| `npm run typecheck`; `npm run lint`; `npm run format:check`; `git diff --check` | Passed. |
| `E2E_PORT=5912 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/phase-4-currency.spec.ts tests/e2e/round-015-expansion.spec.ts tests/e2e/verifier-round-016.spec.ts tests/e2e/verifier-round-017.spec.ts tests/e2e/verifier-round-069.spec.ts tests/e2e/round-241-performance-history.spec.ts tests/e2e/verifier-round-205-machine-specialization.spec.ts tests/e2e/round-233-economy-layout.spec.ts tests/e2e/verifier-round-233-adversarial.spec.ts tests/e2e/round-275-build-jobs-repair.spec.ts --workers=1 --reporter=line` | Passed **31/31** focused retained/repair cases. |
| `E2E_PORT=5907 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-123-surface-sweep.spec.ts tests/e2e/verifier-round-121-compact.spec.ts tests/e2e/verifier-round-123-independent.spec.ts tests/e2e/verifier-round-128-independent.spec.ts tests/e2e/verifier-round-136-independent.spec.ts tests/e2e/verifier-round-137-adversarial.spec.ts tests/e2e/verifier-round-138-adversarial.spec.ts tests/e2e/round-225-world-identity.spec.ts --workers=1 --reporter=line` | Passed **35/35** candidate-selected portrait/stage cases; the broader canonical run still reproduced overflow variants. |
| `E2E_PORT=5920 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-275-adversarial.spec.ts --workers=1 --reporter=line` | **1 failed / 1 passed**. The real 320px/large-text Build Remove path is not hit-testable; fresh Jobs baseline passed. |
| `./scripts/verify --profile=development` before the catalog route | Stopped at the verification-catalog validator because active `V-274-001` through `V-274-005` had no catalog status. Added one verifier-owned active route; no production change. |
| `./scripts/verify --profile=development` after the catalog route | Format, lint, typecheck, **168 files / 1,187 unit tests**, all deterministic balances, production build, and audit passed. Root browser/PWA stopped at **757 passed / 20 failed**; the final failure list includes the new adversarial failure, retained Build overflow, and Lab fixed-nav failures. |
| `./scripts/agent-status` | Passed before verifier edits; live HEAD remained the supplied candidate until the verifier commit. |

## Requirement matrix

| Plan/decision requirement | Evidence | Result |
| --- | --- | --- |
| §20.2 and D-204: one compact objective/bottleneck, one pipeline, selected workload and Queue 1 visible | Focused repair lane and fresh Jobs adversarial case; exact `$0.065/job`, Info, Queue 1, and no empty dashboard tiles observed | Met for the tested fresh state. |
| §20.5/D-205: selecting a Build stage exposes reachable Remove/Bypass and Place/Snap actions | Candidate-owned 393px normal test passes; independent 320x693 with root text 32px reports `elementFromPoint` does not return the real Remove button, and the canonical adversarial test fails | **Not met.** |
| D-204/D-205: restored structured performance records retain Net/Delivery/Success/PR dashboard evidence after reload | Focused retained lane and candidate repair test pass with seeded `$1.25` record and KPI controls | Met in the targeted lifecycle path. |
| §20.5/§20.7 and D-204/D-205: no nested vertical scroll trap or portrait overflow at 320/393 and large text | Canonical retained cases report pipeline `scrollHeight=172` against `clientHeight=155` at both 320 and 393; 20-case root lane remains red | **Not met.** |
| §20.4/D-045/D-202: visible primary actions are at least 44px and clear fixed navigation | Candidate Jobs checks pass; retained Machine Specialization probe reports `Apply Explore` bottom `618.984375` versus nav top `616.21875` at 320px/200% | **Not met** for the shared portrait guardrail. |
| Presentation-only Build/Jobs changes preserve engine, accounting, persistence, and deterministic balance behavior | 1,187 unit tests, 20,001-seed upgrade balance, remaining balance suites, build, and production audit passed | Engine/build evidence met; UI acceptance remains blocked. |
| Startup, reload/resume, PWA and offline setup | Setup and focused browser startup passed; canonical development run stopped at root-browser-pwa before later Pages/offline lanes | Partial; full canonical acceptance not met. |

## Findings

### V-274-001 — Build contextual actions remain unreachable at the large-text boundary

- Severity: High; blocks acceptance.
- Related requirements: `plan.md` §20.5, D-204 Build boundary, D-205 Action
  boundary, and D-045 44px/pointer contract.
- Expected: after selecting an equipped module, the real Remove/Bypass action
  and the explicit Place/Snap action remain hit-testable above the fixed rail at
  320px and 200% text. The ordered pipeline must not own pointer input over
  contextual controls.
- Actual: at 320x693 with `document.documentElement.style.fontSize = "32px"`,
  the Details button is in an in-flow surface extending below the viewport.
  `elementFromPoint` at the button center does not return the button, so the
  first real Remove action cannot be activated. The new verifier test fails at
  `tests/e2e/verifier-round-275-adversarial.spec.ts:61`; canonical output
  reports `Expected: true / Received: false`.
- Reproduction:
  `E2E_PORT=5920 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright
  test tests/e2e/verifier-round-275-adversarial.spec.ts --workers=1
  --reporter=line`.
- Concrete evidence: the same test measures the 44px button but fails the real
  pointer target assertion before attempting Remove, Place, Snap, or reload.
  The normal-size 393px candidate test is insufficient for this required
  portrait/large-text boundary.

### V-274-002 — Build portrait rail still has a vertical overflow trap

- Severity: High; blocks acceptance.
- Related requirements: `plan.md` §20.5/§20.7 and D-204/D-205 Responsive and
  Portrait boundaries.
- Expected: Build remains bounded at 320x693 and 393x742, including large-text
  states; only the intentional horizontal rail may scroll, with no vertical
  gameplay scroll owner or clipped target.
- Actual: the canonical browser lane reports `pipelineScrollHeight=172` and
  `pipelineClientHeight=155` for both 320px and 393px retained portrait cases.
  The failures occur in `round-234-simultaneous-goals.spec.ts`,
  `round-274-build-jobs-visual.spec.ts`, and `verifier-round-042.spec.ts`.
- Reproduction: run the final `./scripts/verify --profile=development`; inspect
  the root-browser artifacts named above. The exact failures assert `172 <=
  155` and fail.
- Concrete evidence: 20 canonical browser failures include these independent
  retained geometry assertions even though the candidate-selected 35-case
  matrix reported green. The production viewport therefore still violates the
  no-scroll contract in a lifecycle/cross-feature neighbor.

### V-274-004 — Large-text Lab Apply action remains below fixed navigation

- Severity: Medium; blocks the shared cross-screen portrait guardrail.
- Related requirements: `plan.md` §20.4, D-045/D-202 44px/fixed-nav boundary.
- Expected: at 320x693 and 200% text, visible `Apply Explore` remains fully
  above `.bottom-nav` and retains a 44px hit area.
- Actual: canonical `verifier-round-205-machine-specialization.spec.ts` reports
  `navTop=616.21875` and button `bottom=618.984375`, 2.765625 CSS px below the
  navigation boundary.
- Reproduction: the final canonical command includes this test; the isolated
  focused command from the retained lane fails the same geometry assertion.
- Concrete evidence: candidate handoff claimed this finding repaired, but the
  exact retained test remains in the canonical 20-failure list.

## Unverified areas

- The development canonical run stopped at root-browser-pwa after 757 passed
  and 20 failed; its later Pages/offline stages were not reached in this run.
- WebKit, native VoiceOver/TalkBack, physical-device touch, battery/thermal
  measurements, and the parked M7B commercial gate remain unavailable or out of
  the development profile under D-044.
- Visual screenshots were retained as evidence, but no manual visual review was
  used to waive failed geometry or real-pointer assertions.

## Residual risks

- The final Build CSS still has competing compact/large-text layout paths. The
  normal 393px action path passes while the 320px/200% surface falls below the
  viewport, indicating a cascade-sensitive hit-testing defect.
- Several retained failures are variants of the same overflow seam; fixing only
  the new adversarial selector would leave the cross-screen portrait contract
  broken.
- Canonical Pages/offline evidence remains stale until a later candidate passes
  the root browser lane and reaches those stages.
