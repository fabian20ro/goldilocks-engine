# Verification Round 274 — Build and Jobs visual simplification

Candidate SHA: `5719963c994c2ed4fbe4a13b511b2660987ffc21`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly; the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the complete
  relevant `plan.md` sections 20.2, 20.5, 20.7, and 27, the complete relevant
  decisions D-045, D-202, D-203, and D-204, the candidate handoff, and the last
  accepted Round 273 report.
- Independent checklist: Build objective/bottleneck/rail and contextual
  actions; Jobs pre-settlement baseline and post-settlement metric/PR
  controls; Queue 1 and disclosure focus behavior; 320x693 and 393x742 at
  normal and 200% text; reduced motion; no document or nested vertical
  overflow; 44px targets; touch/keyboard/pointer reachability; retained
  settlement, placement, persistence, and specialization behavior; setup,
  build, unit, PWA, and Pages startup checks.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine`, macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Vitest `4.1.12`, Playwright `1.61.1`.
- `./scripts/setup` succeeded and used the repository-local ignored browser
  cache. Unprivileged loopback launch returned `EPERM`; the documented scoped
  host-permission reruns were used. Each verifier-started web server exited
  after its run.
- No production files were changed by this verifier. The only intended change
  is this immutable report.

## Commands executed and results

| Command | Result |
| --- | --- |
| `./scripts/setup` | Passed. |
| `npm run typecheck`; `npm run lint`; `npm run format:check`; `npx vitest run --coverage=false src/ui/commandDeck.test.tsx src/ui/uxGuardrails.test.ts` | Passed; focused unit lane 8/8. |
| `E2E_PORT=5850 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-274-build-jobs-visual.spec.ts --workers=1 --reporter=line` | Passed **5/5**. New Build/Jobs visual lane covered stage/drawer focus, fresh baseline cost, Queue 1 touch persistence, Info focus restoration, 320/393 and 200% Jobs geometry, and desktop width. |
| `E2E_PORT=5851 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-218-fixed-deck.spec.ts tests/e2e/round-231-economy.spec.ts tests/e2e/round-232-economy-layout.spec.ts --workers=1 --reporter=line` | Passed **25/25** retained focused tests. |
| `E2E_PORT=5852 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/ux-foundation.spec.ts --workers=1 --reporter=line` | Passed **9/9**. |
| `E2E_PORT=5853 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages -- --workers=1 --reporter=line` | Passed **11/11** Pages/offline-prefix tests. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/local npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" ./scripts/verify --profile=development` | Formatting/catalog/setup/lint/typecheck, **168 files / 1,187 unit tests**, balances, build, and production audit passed. Root browser/PWA stopped after **739 passed / 33 failed**; Pages was not reached by this stopped canonical run. |
| `E2E_PORT=5855 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-233-economy-layout.spec.ts tests/e2e/verifier-round-233-adversarial.spec.ts --workers=1 --reporter=line` | **5 failed / 5 passed**. Four fresh-market layout assertions and one independent economy Info assertion still expect the old pre-settlement metric strip; the module/ROI probes passed. |
| `E2E_PORT=5856 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/hype-fear.spec.ts tests/e2e/phase-4-currency.spec.ts tests/e2e/round-015-expansion.spec.ts tests/e2e/round-123-surface-sweep.spec.ts tests/e2e/round-136-visual-art.spec.ts tests/e2e/round-138-workshop-stages.spec.ts tests/e2e/round-225-world-identity.spec.ts tests/e2e/round-241-performance-history.spec.ts tests/e2e/verifier-round-016.spec.ts tests/e2e/verifier-round-017.spec.ts tests/e2e/verifier-round-069.spec.ts tests/e2e/verifier-round-121-compact.spec.ts tests/e2e/verifier-round-123-independent.spec.ts tests/e2e/verifier-round-128-independent.spec.ts tests/e2e/verifier-round-136-independent.spec.ts tests/e2e/verifier-round-137-adversarial.spec.ts tests/e2e/verifier-round-138-adversarial.spec.ts tests/e2e/verifier-round-205-machine-specialization.spec.ts --workers=1 --reporter=line` | **27 failed / 37 passed**. Reproduced pointer interception, Build large-text overflow, Jobs performance-history regression, and Machine Specialization clipping. |
| `E2E_PORT=5857 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/hype-fear.spec.ts --workers=1 --reporter=line` | Passed **3/3** in isolation; the canonical Hype/Fear failure is recorded as order-sensitive runner noise, not used as a finding. |
| `E2E_PORT=5858 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-205-machine-specialization.spec.ts --workers=1 --reporter=line` | Failed **1/1** in a fresh isolated process: Apply button bottom is 2.765625 CSS px below the fixed navigation boundary. |
| `./scripts/agent-status` | Passed and confirmed HEAD is the unverified Round 274 candidate. |

## Requirement matrix

| Plan/decision requirement | Evidence | Result |
| --- | --- | --- |
| §20.2 one objective, one bottleneck, one pipeline; D-204 Build summary | New Round 274 lane 5/5; candidate DOM/CSS inspection | Met for normal-size Build; large-text gate remains failed below. |
| §20.5 Build ordered rail and placement/remove/bypass interaction; tap, keyboard, and touch equivalence | New lane stage selection/drawer 5/5; retained phase-4, Round 015, verifier 016/017/069 failures show `.pipeline` descendants intercept real clicks on contextual actions | **Not met**. |
| §20.5 Jobs selected workload, Queue 1, exact price/cost, Info disclosure | New lane 5/5, including touch Queue 1 and focus return; retained post-settlement/performance lanes fail | **Partial; not met across lifecycle states**. |
| D-204 pre-settlement baseline and restoration of Net/Delivery/Success/PR after structured settlements | Fresh baseline cue passed; Round 233 and Round 241 retained tests fail to recover metric/PR controls for valid seeded performance records | **Not met**. |
| §20.5/D-045 portrait 320/393, 100%/200% text, no nested/document vertical overflow, fixed nav clear | Round 123, verifier 121/123/128/136/137/138/225 probes reproduce 4–65px Build/deck overflow at portrait/large-text states | **Not met**. |
| §20.4/D-045 44px and above-nav action reachability | New Queue 1/Info checks passed; Round 205 isolated probe places `Apply Explore` 2.765625px below navigation | **Not met**. |
| Reduced motion, reload, offline, persistence | Focused new lane and Pages suite passed applicable paths; overflow/interception failures block a clean retained lifecycle acceptance | **Partial**. |
| Simulation/economy determinism and exact accounting | Canonical unit, balance, build, and production audit passed; blocked UI settlement probes cannot be accepted as end-to-end green | Engine evidence met; UI gate not met. |
| Installation/startup/PWA/Pages | Setup passed; Pages focused lane 11/11 passed; canonical stopped before its Pages stage | Setup met; canonical release gate not met. |

## Findings

### V-274-001 — Build pipeline rail intercepts contextual action controls

- Severity: High; blocks PASS.
- Related requirements: `plan.md` §20.5 Build editing presentation; D-204 Build
  boundary; D-045 interaction and 44px contract.
- Expected: selecting an equipped module exposes a real, reachable
  Remove/Bypass action; explicit `Place in Build` remains clickable. Pipeline
  presentation must not intercept adjacent action controls.
- Actual: Playwright resolves the correct button, but every click retries until
  timeout because a `<div class="slot-meta">` or `<small>` inside
  `ol[data-testid="pipeline"]` intercepts pointer events. This blocks module
  removal and placement flows at 393x850, including settlement and expansion
  setup.
- Reproduction: run the isolated `5856` command above. Failures are
  `phase-4-currency.spec.ts:190`, `round-015-expansion.spec.ts:231`,
  `verifier-round-016.spec.ts:17`, `verifier-round-017.spec.ts:65`, and
  `verifier-round-069.spec.ts:86`; each reports the same pointer-interception
  retry log.
- Concrete evidence: the candidate's new stage-selection/drawer probe passes,
  but the retained real-pointer actions cannot be activated. The defect is
  correctable in the candidate's Build layout/hit-testing cascade.

### V-274-002 — Build deck exceeds its large-text portrait budget

- Severity: High; blocks PASS.
- Related requirements: `plan.md` §20.5/§20.7 and D-045/D-204 responsive
  boundary: 320x693 and 393x742, 200% text, no vertical scroll trap, fixed nav
  clear.
- Expected: the Build gameplay region remains bounded at both portrait widths
  at 32px root text, with no overflow or clipped action.
- Actual: the retained geometry probes report Build region overflow of 5px at
  320/32 and 4px at 393/32. The visual-art/stage probes additionally report
  28px deck overflow in the same compact Build states, and the world-identity
  large-portrait probe reports 65px. These are reproducible in the isolated
  `5856` run, not only in the stopped aggregate.
- Reproduction: `round-123-surface-sweep.spec.ts`,
  `verifier-round-121-compact.spec.ts`, `verifier-round-123-independent.spec.ts`,
  and `verifier-round-128-independent.spec.ts` in the `5856` command; inspect
  the assertion values above. The new Round 274 Build test checks only the
  16px pipeline height and therefore does not cover this failed 32px boundary.

### V-274-003 — Performance records disappear from a valid restored Jobs state

- Severity: High; blocks PASS.
- Related requirements: D-204 economy boundary, §20.5 Jobs dispatch cards, and
  retained personal-record behavior.
- Expected: when a restored state contains structured performance settlements,
  Jobs exposes Net/Delivery/Success/PR controls and the PR trigger shows the
  best record, even if the compact ledger summary has no newly sampled rows.
- Actual: `round-241-performance-history.spec.ts` seeds three valid performance
  settlements with best net `$1.25`, but the candidate branches only on
  `summary.samples.length`. Jobs renders the pre-settlement baseline and
  `PR—0 seen`; `economy-metric-deliveries` and `economy-metric-success` are
  absent. Both retained performance-history tests fail, including after reload.
- Reproduction: `E2E_PORT=5856 ... npx playwright test
  tests/e2e/round-241-performance-history.spec.ts --workers=1 --reporter=line`
  (included in the command above); first failure expects `$1.25`, second cannot
  find the Delivery control.

### V-274-004 — Large-text Lab Apply action falls below fixed navigation

- Severity: Medium; blocks PASS under the shared cross-screen portrait guardrail.
- Related requirements: §20.4 accessibility and D-045/D-202 44px/fixed-nav
  boundary.
- Expected: at 320x693 and 200% text, the visible `Apply Explore` control stays
  fully above `.bottom-nav` and remains a 44px hit target.
- Actual: fresh isolated Round 205 reports `navTop=616.21875` and button
  `bottom=618.984375`, 2.765625px beneath navigation. The candidate therefore
  fails a previously accepted cross-screen large-text guardrail.
- Reproduction: `E2E_PORT=5858 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright
  npx playwright test tests/e2e/verifier-round-205-machine-specialization.spec.ts
  --workers=1 --reporter=line`.

### V-274-005 — Canonical retained economy assertions are left inconsistent with D-204

- Severity: Medium; blocks the canonical acceptance gate.
- Related requirements: D-204 pre-settlement baseline and §27 retained browser
  suites.
- Expected: a candidate that changes the pre-settlement Jobs surface also
  updates the retained valid tests or otherwise keeps the canonical suite
  green while preserving the new contract.
- Actual: four `round-233-economy-layout.spec.ts` fresh-market cases and one
  `verifier-round-233-adversarial.spec.ts` case still require the removed
  `Cost`/sparkline dashboard in the no-settlement state. The focused new lane
  passes the intended baseline behavior, but the canonical root gate fails on
  these retained checks.
- Reproduction: `E2E_PORT=5855 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright
  npx playwright test tests/e2e/round-233-economy-layout.spec.ts
  tests/e2e/verifier-round-233-adversarial.spec.ts --workers=1 --reporter=line`
  gives 5 failures and 5 passes. This finding remains a candidate acceptance
  defect even though D-204 supports the new product behavior: the repository's
  canonical verification is not green and the retained test contract was not
  migrated.

## Unverified areas

- The canonical root run stopped before its Pages/offline stage; the focused
  Pages lane passed 11/11 but is not a substitute for the stopped full gate.
- WebKit, native screen readers, physical-device touch, battery/thermal
  measurements, and the parked M7B commercial gate remain outside the
  development profile under D-044.
- Full manual visual review was not used to waive failed geometry or hit-test
  assertions.

## Residual risks

- The final CSS cascade contains multiple late Build/Jobs responsive blocks;
  pointer interception and cumulative large-text overflow indicate that their
  geometry/hit-testing interactions need repair before release.
- The isolated Hype/Fear test passed 3/3, so its one aggregate failure is
  order-sensitive historical noise rather than an additional finding. The
  remaining 32 canonical failures are covered by the findings above or their
  repeated geometry/action variants.
- The production bundle retains the existing large-chunk advisory.
