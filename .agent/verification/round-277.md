# Verification Round 277 — Build and Jobs visual simplification repair

Candidate SHA: `45ae4d59e2e279f644cd3ad23128b0859c5a375a`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes; it matched the
  supplied candidate exactly. The initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the verification
  catalog, plan §§20.2–20.7 and 27, D-044–D-207, and the relevant immutable
  rounds 269–276.
- Independent checklist: Build objective/bottleneck/pipeline hierarchy;
  contextual Details actions; Jobs selected workload, exact price, risk, and
  Queue 1; 320/375/393 portrait geometry; normal/200% text; 44px targets;
  pointer, keyboard, touch, reload/offline, malformed-state, startup, build,
  unit, balance, PWA, and canonical browser behavior.
- No production implementation was changed. Verifier-owned changes are this
  report and the catalog route for its stable findings.

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`; macOS arm64.
- Node `v26.8.1`; npm `11.19.0`; Playwright `1.61.1`.
- `./scripts/setup` passed. Pinned Chromium used from ignored
  `.cache/ms-playwright`. Loopback startup required the documented scoped host
  permission. Browser/server processes started by the verifier exited after
  each lane.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short`; `./scripts/agent-status` | Candidate SHA matched; clean before verifier edits; status parsed successfully. |
| `./scripts/setup` | Passed. |
| `E2E_PORT=6007 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/command-deck.spec.ts tests/e2e/first-session.spec.ts tests/e2e/phase-3-density.spec.ts tests/e2e/round-015-expansion.spec.ts tests/e2e/round-136-visual-art.spec.ts --grep 'stage details replace\\|first-session rail remains usable\\|Phase 3 density stays reachable\\|Phase 3 placement tray remains cancellable\\|Phase 3 explicit placement\\|round 015 task market and workstation expansion\\|Build uses the local workshop illustration' --workers=1 --reporter=line` | **15/15 passed**. Retained Build/Jobs, placement, portrait, and visual-art reproduction lane. |
| `E2E_PORT=6008 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-275-adversarial.spec.ts tests/e2e/round-276-build-jobs-repair.spec.ts tests/e2e/round-277-build-jobs-evidence.spec.ts --workers=1 --reporter=line` | **7/7 passed**. Independent adversarial hit testing, reload, 200% Jobs, atlas, and tall 375/393 rail lane. |
| `npx prettier --write .agent/verification/catalog.json` | Verifier-owned catalog formatting repair; no production files changed. |
| `./scripts/verify --profile=development` | Catalog/setup/format/lint/typecheck/unit passed; canonical unit **1,187/1,187**; all deterministic balance lanes passed, including **20,001/20,001** upgrade seeds; production build and audit passed. Root browser ran **782 tests: 776 passed, 6 failed** and stopped before the script's Pages step. |
| `E2E_PORT=6009 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages` | **11/11 passed**, including Pages worker/offline and UX Foundation lanes. |

## Requirement matrix

| Plan/decision requirement | Evidence | Result |
| --- | --- | --- |
| §§20.2, 20.5 / D-204/D-207: compact objective, bottleneck, one ordered Build rail, contextual actions, selected Jobs workload, and one primary Queue action | Focused 7/7 and retained 15/15 lanes; relevant canonical tests otherwise green | Targeted seam present, but full portrait contract is blocked by V-277-001, V-277-002, and V-277-004. |
| §20.5 / §20.7: visible Build actions remain physically hit-testable through startup/context surfaces | Canonical `phase-4-currency.spec.ts:190` and `verifier-round-069.spec.ts:86` both time out on Remove; Quick Start step 4 intercepts pointer events | **Not met; V-277-001 blocks acceptance.** |
| §20.5 / §20.7: no document or nested vertical scroll trap at representative portrait widths | Candidate-specific tall-portrait lane passes, but simultaneous-goal mission rail reports document overflow at both 320 and 393; research deck reports 1px overflow at 320 | **Not met; V-277-002 and V-277-004 block acceptance.** |
| §20.5: intrinsic module reflow preserves the intended normal/large layout contract | `verifier-round-021` passes at 320 and large text, but 393px normal output card computes `grid` where the retained contract requires `flex` | **Not met; V-277-003 blocks acceptance.** |
| D-045 / D-207: exact Jobs quote/cost/risk semantics and concise visual identity without changing queue behavior | Round 277 Jobs lane, retained Jobs lanes, unit, balance, and canonical Jobs tests passed | Met in tested Jobs states. |
| §20.4 / D-045: actionable controls retain 44px geometry and fixed-nav clearance | Focused Build/Jobs and retained portrait lanes passed; canonical portrait overflow findings remain | Partial; global presentation contract is not accepted. |
| Engine, Worker, accounting, persistence, and deterministic balance remain unchanged | Unit 1,187/1,187; balance passed; build and production audit passed; save/PWA tests reached before the root-lane stop | Met for executed engine/lifecycle evidence. |
| Installation/startup/PWA/offline reproducibility | Setup passed; root browser server started and cleaned up; separate Pages/offline lane 11/11 passed | Partial: the development canonical gate is red and stopped before its own Pages step. |

## Findings

### V-277-001 — Quick Start overlay intercepts visible Build actions

- Severity: High; blocks acceptance.
- Related requirements: `plan.md` §§20.5 and 20.7; D-204/D-207 action
  hit-testing and contextual-surface contract.
- Expected: a visible Build Remove/Bypass action remains physically actionable
  during the supported startup flow; a tutorial surface must not leave the
  underlying command visibly available while its controls intercept the real
  pointer path.
- Actual: both retained mill-settlement tests resolve the real
  `Remove Basic Cleaner from Prepare and bypass position` button, but its click
  is intercepted by `<button aria-label="Quick start step 4">4</button>` inside
  `.quick-start-host-open` until the 30-second timeout.
- Reproduction: run the canonical development command, or run the two failing
  tests `tests/e2e/phase-4-currency.spec.ts:190` and
  `tests/e2e/verifier-round-069.spec.ts:86`. Playwright logs show the exact
  intercepting element and repeated pointer retries.
- Concrete evidence: the same failure appears twice in the 782-test canonical
  root lane, after fresh server startup.
- Blocks acceptance: yes.

### V-277-002 — Simultaneous-goal mission rail exceeds the fixed portrait deck

- Severity: High; blocks acceptance.
- Related requirements: `plan.md` §§20.2, 20.5, and 20.7; D-045/D-207 fixed
  portrait density and no document scroll trap.
- Expected: three compact live goals and the mission summary fit the fixed
  portrait deck without document-level vertical overflow at 320×693 and
  393×742.
- Actual: `round-234-simultaneous-goals.spec.ts` measures `appScrollHeight`
  greater than `appClientHeight`: 620 versus 619 at 320px and 678 versus 668
  at 393px.
- Reproduction: run the canonical development command and inspect the two
  failures `tests/e2e/round-234-simultaneous-goals.spec.ts:185`.
- Concrete evidence: both widths fail in the fresh canonical root run, while
  the malformed-pin and 200% recovery cases in the same file pass.
- Blocks acceptance: yes.

### V-277-003 — 393px normal module output uses the wrong layout mode

- Severity: Medium; blocks acceptance.
- Related requirements: `plan.md` §§20.5 and 20.7; intrinsic module-copy reflow
  and responsive Build rail contract.
- Expected: the expanded output module uses the retained normal 393px `flex`
  composition; the 320px and large-text fallback may use the compact `grid`
  composition.
- Actual: `tests/e2e/verifier-round-021.spec.ts` receives computed display
  `grid` at 393px normal text where it expects `flex`. Its 320px and 200%
  checks pass.
- Reproduction: run the canonical development command and inspect
  `tests/e2e/verifier-round-021.spec.ts:82`, especially the assertion at line
  100.
- Concrete evidence: one 393px failure in the canonical root lane; no console
  or page error was required to trigger it.
- Blocks acceptance: yes.

### V-277-004 — 320px research deck retains one pixel of vertical overflow

- Severity: Medium; blocks acceptance.
- Related requirements: `plan.md` §20.7; D-045/D-207 portrait fixed-deck and
  no nested/document overflow contract.
- Expected: a reloaded research-stage deck at 320×693 has zero document
  overflow, no clipped actionable controls, and no nested vertical scroll owner.
- Actual: `verifier-round-138-adversarial.spec.ts` measures
  `.app-scroll-region.scrollHeight - clientHeight === 1` after reload, against
  an allowed maximum of zero.
- Reproduction: run the canonical development command and inspect
  `tests/e2e/verifier-round-138-adversarial.spec.ts:143` (the stage research,
  320px case).
- Concrete evidence: the research case fails in the canonical root lane while
  the other stage/width checks in that matrix continue; the measured defect is
  directly user-visible as a document overflow boundary.
- Blocks acceptance: yes.

## Unverified areas

- The development canonical command stopped at the red root browser lane, so
  its later Pages step was not reached; the separate Pages lane above passed.
- WebKit, native VoiceOver/TalkBack, physical-device touch/performance, and
  the parked M7B commercial gate remain unavailable or outside the development
  profile under D-044.
- No verifier-owned production repair was attempted. Screenshot/trace
  artifacts supplement, but do not waive, failed real-pointer and geometry
  assertions.

## Residual risks

- The focused Round 277 lane passes its narrow Build/Jobs states, but the
  canonical suite exposes shared startup/deck CSS seams outside those seeded
  states. Existing active findings from rounds 269, 270, 274, and 276 remain
  cataloged; this FAIL report does not close them.
- The candidate appends broad compact-media cascades. V-277-003 and V-277-004
  show that the cascade still affects retained non-target portrait layouts.
- The final canonical gate ran before this immutable report and catalog route
  were written. No second `./scripts/verify` was started; the report records
  that exact gate result rather than relabeling it.
