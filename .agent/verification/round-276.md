# Verification Round 276 — Build and Jobs visual simplification repair

Candidate SHA: `0fe9dcd5e315bd39d48d7a1181a3eec982ef2b59`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes; it matched the
  supplied candidate exactly. The initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the relevant `plan.md` sections 20.2,
  20.5, 20.7, and 27, D-044 through D-047, the complete decisions route, and
  immutable rounds 269–275.
- Independent checklist: Build rail identity and contextual action
  hit-testing; Jobs baseline, selected workload, and Queue 1; stage/detail
  replacement and close; 320px and 393px portrait geometry at normal and 200%
  text; 44px targets and fixed-nav clearance; pointer, keyboard, and touch
  equivalence; reload/offline persistence; startup, build, unit, balance, PWA,
  and canonical browser behavior.
- No production implementation was changed. The verifier added only this
  immutable report and its active finding routes in `catalog.json`.

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`, macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Playwright `1.61.1`.
- `./scripts/setup` succeeded. Repository-pinned Chromium and the ignored
  `.cache/ms-playwright` browser cache were used.
- Loopback startup required the documented scoped host permission. Every
  verifier-started browser/server process exited after its lane.

## Commands executed and results

| Command | Result |
| --- | --- |
| `./scripts/setup` | Passed. |
| `npm run format:check`; `npm run lint`; `npm run typecheck`; `npm run test:canonical-unit` | Passed; canonical unit suite **1,187/1,187**. |
| `E2E_PORT=5961 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-275-build-jobs-repair.spec.ts tests/e2e/round-276-build-jobs-repair.spec.ts tests/e2e/round-274-build-jobs-visual.spec.ts tests/e2e/ux-foundation.spec.ts tests/e2e/verifier-round-205-machine-specialization.spec.ts tests/e2e/navigation-affordance.spec.ts --workers=1 --reporter=line` | **23/23 passed**; candidate-specific Build/Jobs, navigation, modal, and Lab lanes passed. |
| `./scripts/verify --profile=development` | Catalog/setup/format/lint/typecheck/unit, deterministic balances, production build, and production audit passed. Root browser/PWA ran **779 tests: 770 passed, 9 failed** and stopped before the script's Pages step. |
| `E2E_PORT=5962 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/command-deck.spec.ts tests/e2e/first-session.spec.ts tests/e2e/phase-3-density.spec.ts tests/e2e/round-015-expansion.spec.ts tests/e2e/round-136-visual-art.spec.ts --grep 'stage details replace|first-session rail remains usable|Phase 3 density stays reachable|Phase 3 placement tray remains cancellable|Phase 3 explicit placement|round 015 task market and workstation expansion|Build uses the local workshop illustration' --workers=1 --reporter=line` | **6 passed / 9 failed** in an independent isolation run. All nine canonical failures reproduced outside the aggregate runner. |
| `E2E_PORT=5963 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages` | **11/11 passed**, including the Pages worker/offline flow and UX foundation checks. |
| `./scripts/agent-status --json` | Passed after testing; HEAD remained the supplied candidate before verifier commit. |

## Requirement matrix

| Plan/decision requirement | Evidence | Result |
| --- | --- | --- |
| §20.2 / §20.5 / D-204: compact objective, bottleneck, one pipeline, selected workload, and Queue 1 remain visible | Focused Build/Jobs lane 23/23, including fresh Jobs and 320/393 large-text probes | Met in the targeted states. |
| §20.5 / §20.7: selecting a stage exposes compatible actions and a later stage/module can replace the current Details surface | Canonical and isolated `command-deck.spec.ts:510`, `phase-3-density.spec.ts:367`, and `round-015-expansion.spec.ts:231` fail because the existing Details/placement surface intercepts pointer input | **Not met; V-276-001 blocks PASS.** |
| §20.5 / §20.7: starter and expanded rails have no nested vertical scroll at 320/393 and 200% text | Isolated `first-session.spec.ts` fails at 375px and 393px with `noNestedRailScroll=false`; `phase-3-density.spec.ts` fails at 393px with `nestedPipelineScroll=true` | **Not met; V-276-002 blocks PASS.** |
| §20.4 / D-045: actionable controls retain 44px geometry and stay clear of fixed navigation | Candidate-specific 320/393 checks and retained Lab probe passed; the broader isolated Phase 3 rail boundary remains red | Partial; shared portrait contract is not accepted. |
| Details replacement/close/focus and cross-screen interaction remain reachable | UX Foundation and candidate modal lanes pass; retained Request Buffer close fails at both 320px and 393px because the Help summary intercepts it | **Not met; V-276-003 blocks PASS.** |
| Exact simulation/economy/persistence behavior stays unchanged | 1,187 unit tests, deterministic balance lanes, build, and production audit passed; save-stability tests passed within the root browser run | Met for tested engine and lifecycle evidence. |
| Startup, PWA, reload/offline, and Pages scope | Setup passed; independent Pages lane 11/11 passed; canonical root lane stopped before its own Pages step | Partial; Pages evidence is independently green, but canonical gate is red. |

## Findings

### V-276-001 — Build Details and placement surfaces intercept valid stage actions

- Severity: High; blocks acceptance.
- Related requirements: `plan.md` §§20.5 and 20.7, D-204/D-205 contextual
  action and Details replacement contract.
- Expected: selecting another stage/module, or selecting a compatible empty
  position during explicit placement, dismisses/replaces the current Details
  surface and leaves the target action hit-testable. The placement tray must
  not obscure `Snap here`.
- Actual: the real click is intercepted by the open Details surface's
  `equip-action`, `.build-detail-actions`, or explanatory body. The explicit
  Runtime stage click times out; the expansion `Snap here` click is intercepted
  by `slot-meta` or the placement tray.
- Reproduction: run the isolated 15-test command above. Failures are
  `command-deck.spec.ts:510`, `phase-3-density.spec.ts:367`, and
  `round-015-expansion.spec.ts:231`; the Playwright logs show the exact
  intercepting elements and 30-second click timeouts.
- Concrete evidence: the same failures reproduce after a fresh server in the
  independent isolation run (**9/9 canonical failures reproduced**, not runner
  order noise). This is a real pointer/lifecycle defect, even though the
  narrower Round 276 repair lane passes.
- Blocks PASS: yes.

### V-276-002 — Large-text portrait rails retain a nested vertical scroll owner

- Severity: High; blocks acceptance.
- Related requirements: `plan.md` §20.5, §20.7 Phase 3, D-045 portrait density,
  and the no nested expanded-pipeline scroll-trap contract.
- Expected: the starter/expanded ordered rail remains bounded at representative
  portrait widths, including 200% text; only the intentional horizontal rail
  may scroll, and no vertical rail scroll hides actionable controls.
- Actual: at 375px and 393px with 200% text, `first-session.spec.ts` reports
  `noNestedRailScroll=false`. At 393px with 200% text,
  `phase-3-density.spec.ts` reports `nestedPipelineScroll=true`.
- Reproduction: run the isolated 15-test command above and inspect the three
  `first-session`/`phase-3-density` failures. The assertions fail before later
  interaction steps, so the defect is present in the initial geometry.
- Concrete evidence: these failures reproduce independently on the candidate;
  the candidate-selected 320/393 Build screenshot lane does not cover the
  retained first-session/Phase 3 structure that still owns vertical overflow.
- Blocks PASS: yes.

### V-276-003 — Request Buffer Details close remains pointer-obscured

- Severity: Medium; blocks the canonical presentation contract.
- Related requirements: `plan.md` §§20.5 and 20.7 cross-screen Details
  behavior, D-045 focus/interaction consistency, and the retained visual-art
  regression boundary.
- Expected: the visible `Close Request Buffer details` control is hit-testable
  at both representative portrait widths and can return the user to the Build
  surface.
- Actual: at 320px and 393px, Playwright's click is intercepted by the header
  `summary[aria-label="Help and motion settings"]`; both tests time out at
  `round-136-visual-art.spec.ts:88`.
- Reproduction: the same isolated 15-test command above reproduces both
  failures after a fresh startup.
- Concrete evidence: the canonical run and the independent run each report
  the two exact 30-second pointer-interception timeouts.
- Blocks PASS: yes.

## Unverified areas

- The development canonical command stopped at the root browser lane, so its
  later Pages/offline step was not reached; the separate Pages lane passed
  11/11 and is recorded above.
- WebKit, native VoiceOver/TalkBack, physical-device touch, battery/thermal
  measurements, and the parked M7B commercial gate remain unavailable or
  outside the development profile under D-044.
- No verifier-owned production repair was attempted. Screenshot inspection is
  supplementary evidence and does not waive failed real-pointer or geometry
  assertions.

## Residual risks

- The focused Round 276 lane passes because it exercises the repaired compact
  Build/Jobs selectors in a narrower state; retained first-session, Phase 3,
  expansion, and visual-art structures still expose the shared interaction
  seam.
- The canonical gate ran before this immutable report and its new catalog
  routes were written. No second canonical gate was started; the report
  intentionally records that gate as the final pre-report result rather than
  relabeling it.
