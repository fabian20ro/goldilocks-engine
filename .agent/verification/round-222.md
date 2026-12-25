# Verification Round 222 — first-fifteen-minute opening flow

Candidate SHA: `b47cae9df8b9b08ece2e27d6d3d75172f6c68a1d`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before adding verifier-owned evidence. It
  matched the supplied candidate exactly and the candidate worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the full `plan.md`, complete
  `.agent/DECISIONS.md`, the accepted Round 221 report, and the relevant
  immutable first-session, fixed-deck, reward, and recovery probes.
- The checklist covers the finite first-session continuation, one next action,
  exact destination tabs, durable Auto Jobs gating, explicit queue agency,
  forecasted bounded funding, live locked quote disclosure, 15-minute timing,
  320/393 portrait density, 200% text, reload/recovery, and retained fixed-deck
  reachability.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Playwright `1.61.1`.
- Playwright used the repository-local `.cache/ms-playwright` browsers and
  deterministic loopback ports. Escalated local-process permission was needed
  for browser servers and the canonical balance lane. Browser processes were
  cleaned up after each completed lane.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | Candidate matched exactly; initial worktree clean; status parsed successfully. |
| `npm run typecheck`; `npm run lint -- --max-warnings 0`; focused Prettier | Passed. |
| `npx vitest run --coverage=false src/ui/openingRun.test.ts src/ui/openingQueuePlan.test.ts src/simulation/openingRunBalance.test.ts` | 9 tests passed. |
| `npm run balance:opening-run` | Passed. Manual, forecast-shortcut, and opt-in Auto Jobs paths ran 900 elapsed seconds. First payout 9 seconds, first module purchase/placement 36 seconds, 3-job funding shortcut, and 17.5 simulated hours were reported. |
| `node --import tsx src/simulation/runFirstSessionBalance.ts` | 41 seeds, 0 failures. The package script's unprivileged tsx IPC bind was unavailable, so the equivalent dependency-local loader was used. |
| `E2E_PORT=5662 ... round-222-opening-run.spec.ts first-session.spec.ts` | 15/15 passed. |
| `E2E_PORT=5664 ... verifier-round-222-adversarial.spec.ts` | 2/2 passed. The shortcut remained reachable at 320px with 32px root text, queued only after an explicit click, did not add another queue after reload, and disappeared after a malformed near-capacity save reset. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-222-final ./scripts/verify --profile=development` | Static, 1,011-unit, balance, build, and audit checks passed. Root browser/PWA lane ran 535 tests with 532 passed and 3 failed. Pages lane was rerun independently below. |
| `E2E_PORT=5665 ... npm run test:e2e:pages -- --reporter=line` | 2/2 passed. |
| `E2E_PORT=5666 ... verifier-round-134-independent.spec.ts round-133-minimal-info.spec.ts` | Reproduced 3 failures and 5 passes. The three failures are the fixed-deck regression listed below. |
| `git diff --check` | Passed. |

## Requirement matrix

| Applicable requirement | Evidence | Result |
| --- | --- | --- |
| First-session guide remains finite and continues with one visible next beat after placement | Opening-run focused lane, opening presenter unit tests, and 900-second balance runner | Met. |
| Cue uses engine-derived Auto Jobs provenance and keeps enabling explicit | Opening transition test and Auto Jobs gate presenter/engine inspection | Met. |
| Cue lifetime uses 900 elapsed seconds derived from `SIMULATION_TIME_SCALE` | Opening presenter inspection and `balance:opening-run` | Met. |
| Shortcut is bounded to 2–9 forecast deliveries, checks capacity/paused/unlocked state, and exposes locked quote range | Focused unit tests and independent adversarial test | Met. |
| Shortcut does not auto-queue, auto-spend, or replay after reload | Independent adversarial test and command-boundary inspection | Met. |
| Jobs, Upgrades, and Build destinations remain correctly highlighted | Opening-run focused browser lane | Met. |
| Fresh first-module journey remains reachable at 320/393 and 200% text | Focused opening lane and independent shortcut probe | Met for the new shortcut itself. |
| Existing fixed Jobs deck keeps every visible action above fixed navigation after settlement/reload | Canonical root browser lane and retained Round 133/134 probes | **Not met. V-222-001 blocks acceptance.** |
| Save/offline/PWA and retained navigation contracts | Canonical static/build/audit checks, root lane, and Pages/offline 2/2 | Existing retained checks passed except the fixed-deck regression listed below. |

## Rule-of-Three evidence

1. **Normal:** Fresh first-session interaction reaches settlement, visible
   funding shortcut, explicit queue, first module purchase, placement, and
   opening continuation. 15/15 focused browser tests passed.
2. **Boundary:** At 320px with 32px root text the shortcut is geometrically
   inside the viewport, and a queue-capacity/malformed-save boundary hides it
   after safe recovery. Independent probes passed 2/2.
3. **Lifecycle/cross-feature:** Reload does not replay the explicit queue
   command, first-session and placement suites pass, and Pages/offline passes.
   The same shortcut introduces a retained post-settlement fixed-deck failure
   after reload, recorded below.

## Findings

### V-222-001 — Major — opening funding shortcut pushes retained Jobs controls under fixed navigation

- **Related plan requirement:** `plan.md` §§20.1, 20.2, 20.5, 20.6, and 27.
  D-140's opening funding shortcut must fit the existing fixed portrait deck
  while preserving Queue 1, Queue 10, Pause, Clear, and exact details.
- **Expected behavior:** After the first settlement, including reload and
  320px/200% text, every visible Jobs action remains reachable above the fixed
  bottom navigation with no deck overflow or clipped target.
- **Actual behavior:** The new visible `Queue N → module` shortcut adds a row to
  the post-settlement Jobs action deck. The retained fixed-deck probes report
  `Clear waiting tasks (0)` below/under the fixed navigation at 320px normal
  text and at 320px/200% text. The 393px minimal-surface atlas also cannot
  hit-test that action's center. The shortcut itself is visible, but adding it
  makes an existing required control unreachable.
- **Reproduction:** Run
  `E2E_PORT=5666 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-134-independent.spec.ts tests/e2e/round-133-minimal-info.spec.ts --config=playwright.config.ts --reporter=line`.
  The canonical reproduction is already in
  `.cache/verification/round-222-final/root-browser-pwa.log`.
- **Concrete evidence:** At 320px/16px after reload the retained probe measured
  `Clear waiting tasks (0)` bottom `664.28125` against navigation top
  `619.21875`, with `outside=true` and `covered=true`. At 320px/32px it measured
  bottom `641` against navigation top `621`, with `outside=true`. The candidate
  adds `.opening-funding-shortcut` and renders it in `.job-actions` before the
  existing Queue 10, Pause, and Clear actions.
- **Blocks PASS:** Yes. This is a correctable candidate layout defect in the
  same seam requested by the round and violates the retained no-clipping/mobile
  acceptance contract.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked full-release
  M7B gate remain outside the development profile under D-044.

## Residual risks

- The existing large Vite chunk advisory remains non-blocking.
- The canonical development lane stopped after the root browser failures, so its
  Pages/offline step was run separately and passed 2/2.
- The canonical executable gate ran before this immutable report and catalog
  entry were authored. The added verifier test was already included in that
  lane. Catalog validation and formatting were rerun after report authoring,
  and no production code changed during evidence authoring.
