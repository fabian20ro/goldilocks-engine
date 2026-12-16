# Verification Round 134 — post-settlement Jobs fixed-deck boundary

Candidate SHA: `3ece89e0d87ed4b1589ca034b2045c94f286656e`

VERDICT: FAIL

## Scope and authority

- Evaluated exactly candidate `3ece89e0d87ed4b1589ca034b2045c94f286656e`.
  `git rev-parse HEAD` matched before verifier edits; the initial worktree was
  clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, `.agent/verification/catalog.json`,
  `plan.md` §§20.2–20.7, 23, 27, and 34, and decisions D-044–D-045,
  D-055–D-070. Checklist: contextual info lifecycle; minimal live Jobs copy;
  selected workload/Cost-Net-Delivery/Queue 1; Queue/Pause/Clear action
  reachability; fixed no-scroll portrait geometry; 44px targets; reduced
  motion; save/reload/offline/recovery; startup/cleanup; and browser errors.
- Verifier changed only `.agent/verification/catalog.json`, this report, and
  `tests/e2e/verifier-round-134-independent.spec.ts`. No production code was
  changed.

## Environment and setup

- macOS Darwin arm64; Node `v26.8.1`; npm `11.19.0`; repository Playwright
  `1.61.1`; pinned Chromium and npm caches under the repository.
- Development profile used. M7B WebKit/native/performance evidence remains
  parked under D-044 and is not a development-candidate verdict gate.
- The fresh verifier probe starts from a blank save, dismisses Quick Start,
  queues the starter, waits for the real settlement at 64×, applies 16px or
  32px root text, and measures visible controls, fixed navigation geometry,
  hit-testing, nested overflow, reload persistence, and browser errors.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | PASS: exact candidate matched; initial tree clean; live status parsed with Round 133 as latest immutable report and unresolved failure state. |
| `E2E_PORT=4764 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-133-independent.spec.ts tests/e2e/round-133-minimal-info.spec.ts tests/e2e/round-123-surface-sweep.spec.ts tests/e2e/verifier-round-126-hit-testing.spec.ts tests/e2e/verifier-round-128-independent.spec.ts tests/e2e/save-stability.spec.ts tests/e2e/verifier-round-129-pwa-boundary.spec.ts --reporter=line` | PASS: 28/28. Prior V-133 large-text Jobs fixed-deck boundary, all eight contextual-info lifecycle paths, retained density/hit-testing, save/reload/offline, malformed recovery, and PWA late-write cleanup passed. |
| `E2E_PORT=4765 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/jobs-settlement-density.spec.ts --reporter=line` | PASS: 9/9. Successful, zero-payout, partial-payment, reduced-motion, touch accounting, and settlement reload evidence passed at 320×693 and 393×742. |
| `npx prettier --write tests/e2e/verifier-round-134-independent.spec.ts` | PASS: verifier probe formatted. |
| `E2E_PORT=4766 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-134-independent.spec.ts --reporter=line` | FAIL as expected from the independent probe: 0/4 passed. All four post-settlement cases expose the same fixed-deck seam; exact geometry is in V-134-001. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-134-final PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm_config_cache=.cache/npm E2E_PORT=4767 ./scripts/verify --profile=development` | FAIL at `root-browser-pwa`: catalog/setup/format/lint/typecheck, 81 unit files/419 tests, all balance lanes, build, and production audit passed; root browser/PWA ran 342 tests with 338 passed and the four fresh verifier tests failing. The script stopped before Pages/offline. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-067: one contextual info action per destination, concise live facts/next choice, no mutation/navigation | Retained independent Round-133 probe traversed Build, Jobs, Career, Upgrades, Inspect, Research, Lab, and World at 320/393; trigger count, dialog, Close/Escape, focus restoration, and no clipped normal/large Jobs deck passed. | Met for exercised states. |
| D-068: readable Jobs Cost/Net/Delivery strip; no duplicate in-tab onboarding direction; truthful settlement/dispatch | Round-133 focused suite and 28-test retained lane passed; Jobs settlement-density 9/9 passed exact successful/failure accounting and dispatch lifecycle. | Met. |
| D-069 / M7C-DENSITY-001: at 200% text Queue/Pause/Clear remain above fixed navigation with no page/nested vertical scroll | Round-133 independent probe and retained Round-123/126/128 suites pass for the established/no-settlement deck at 320×693 and 393×742. Fresh post-settlement onboarding probe puts the same action rail outside the visible fixed deck at both widths. | **Not met — V-134-001.** |
| D-070: first-settlement outcome/accounting/comparison/action rail ordered and independently reachable | Candidate-authored 393px default atlas assertion passes for its covered path. Independent 320px default post-settlement probe finds Pause/Clear below navigation; 393px default retains 7px region overflow; 320/393 at 32px place the settlement/actions far below the viewport. | **Not met — V-134-001.** |
| M7D save/reload/offline/malformed recovery and truthful state | Unit gate 419/419; save-stability and PWA retained suites pass; settlement-density touch/reload passes 9/9. Fresh post-settlement reload branch is not reached because the pre-reload fixed-deck assertion fails. | Semantic persistence met; affected presentation lifecycle remains unresolved. |
| 44px targets, reduced motion, horizontal overflow, startup/cleanup, page/console errors | Retained 28/28 and settlement 9/9 pass; canonical preflight/build/audit pass. Fresh probe records zero document horizontal overflow before its geometry assertion, but its final browser-error assertion is not reached after the deterministic layout failure. | Partial; blocked by V-134-001 for the post-settlement matrix. |
| D-044 parked M7B WebKit/native/performance matrix | Development profile explicitly parks these lanes. | Parked; not claimed. |

## Rule-of-Three evidence

1. **Normal valid state** — Established/no-settlement Jobs and all eight
   destinations pass the retained fixed-deck/info probes at 320/393 and
   normal/32px text.
2. **Closest lifecycle boundary** — After the first starter settles while the
   finite onboarding shell remains active, the Jobs action rail is clipped:
   at 320×693/16px Pause and Clear end at `661.8125` while navigation starts at
   `619.21875`; at 320×693/32px Pause/Clear end at `1316.703125` while nav
   starts at `621`; at 393×742/32px they end at `1201.96875` while nav starts
   at `670`. The gameplay region reports 50px, 714px, and 550px overflow in
   those cases respectively.
3. **Lifecycle neighbor** — The retained settlement suite proves exact
   accounting and touch/reload persistence 9/9, while the fresh probe's
   post-settlement reload path fails at the preceding geometry assertion. The
   defect therefore crosses the first-settlement transition rather than being
   limited to a static initial render.

## Findings

### V-134-001 — Post-settlement onboarding Jobs action rail is clipped below the fixed navigation

- **Severity:** high; blocks PASS.
- **Related requirements:** D-069, D-070, `M7C-DENSITY-001`.
- **Expected:** After the starter settlement, the compact Jobs outcome,
  comparison disclosure, and Queue/Pause/Clear action rail remain ordered and
  independently reachable in the fixed 320×693 and 393×742 decks. At 200%
  text, exact-copy fallback may scroll its contextual settlement content, but
  player-controlled action targets must not be hidden below the fixed
  navigation or a hidden nested vertical region.
- **Actual:** Fresh Playwright reaches the real starter settlement. At
  320×693/16px, Pause and `Clear waiting tasks (0)` have bottom `661.8125`
  versus bottom-nav top `619.21875`; Pause's center is hit by navigation and
  the gameplay region overflows by 50px. At 320×693/32px, the settlement
  accounting summary, comparison action, Queue 10, Pause, and Clear end at
  `1122.46875`, `1072.125`, `1188.921875`, and `1316.703125` respectively,
  versus nav top `621`, with 714px region overflow. At 393×742/32px the same
  controls end at `1005.046875`, `957.390625`, `1074.1875`, and `1201.96875`
  versus nav top `670`, with 550px region overflow. At 393×742/16px actions
  are above navigation but the region still reports 7px intrinsic overflow.
- **Reproduction:** From a clean candidate checkout run
  `E2E_PORT=4766 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e
  -- tests/e2e/verifier-round-134-independent.spec.ts --reporter=line`.
  The four tests fail at the first post-settlement geometry assertion. The
  captured traces/screenshots are under
  `test-results/verifier-round-134-indepen-*/`.
- **Concrete evidence:** `tests/e2e/verifier-round-134-independent.spec.ts`
  is verifier-authored and uses real UI commands; canonical root-browser
  reproduces all four failures as tests 339–342/342. The 320px default
  screenshot visibly ends after Queue 10 while Pause/Clear are below the
  fixed navigation; 320px/32px visibly clips the settlement/action continuation
  at the viewport.
- **Blocks PASS:** Yes. Repair the onboarding post-settlement layout or move
  its secondary sections into explicit paged/contextual surfaces while keeping
  Queue/Pause/Clear reachable, then rerun the fresh verifier and canonical
  gate.

## Unverified areas

- Pages/offline lane was not reached by `./scripts/verify` after the root browser
  stopped; focused save/PWA suites passed.
- Full-release M7B WebKit, native VoiceOver/TalkBack, and mobile performance/
  battery evidence remain unavailable/parked under D-044.
- The fresh probe's final browser-error and post-reload assertions did not run
  after the first geometry failure; retained lifecycle probes supplied the
  independent semantic evidence.

## Residual risks

- The repair may affect finite onboarding state, settlement accounting
  disclosure visibility, comparison handoff, or action hit-testing. Recheck
  normal and 32px text at both portraits, then reload/offline and touch.
- V-133-001 remains active in the routing catalog until a future PASS report
  closes the complete fixed-deck regression chain; its independent geometry
  evidence passed on this candidate.
