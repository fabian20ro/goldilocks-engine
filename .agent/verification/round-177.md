# Round 177 independent verification — Auto Routing

Candidate SHA: `0f129164ad8886423620fc3b99888bca92dc524d`

VERDICT: FAIL

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`
- Node `v26.8.1`; npm `11.19.0`; Vitest `4.1.10`; Playwright `1.61.1`.
- Candidate SHA captured before verifier edits; matched the Orchestrator SHA.
- Pinned browser cache: `.cache/ms-playwright`.
- Loopback Playwright server required escalation after sandbox `EPERM`; all
  scoped browser runs cleaned up their server processes.
- Verifier changes: independent simulation probes, two independent browser
  probes, catalog routes, this report. No production implementation changes.

## Commands executed and results

- `./scripts/agent-status --json` — passed; clean candidate at capture.
- `npm run format:check` — passed.
- `npm run lint` — passed.
- `npm run typecheck` — passed.
- `npm_config_cache="$PWD/.cache/npm" npx vitest run --coverage=false src/simulation/autoJobs.test.ts src/simulation/autoRouting.test.ts --reporter=dot` — passed, 22/22.
- `npm_config_cache="$PWD/.cache/npm" npx vitest run --coverage=false --exclude src/simulation/verifierRound177AutoRouting.test.ts --reporter=dot` — passed, 104 files / 575 tests.
- `npm_config_cache="$PWD/.cache/npm" npx vitest run --coverage=false src/simulation/verifierRound177AutoRouting.test.ts --reporter=dot` — failed as expected for this candidate: 2 independent lifecycle probes plus the re-enable probe failed; 2 persistence/offline probes passed.
- `E2E_PORT=5375 PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" npm run test:e2e -- tests/e2e/round-177-auto-routing.spec.ts --reporter=line` — sandbox launch blocked by loopback `EPERM`; rerun with scoped escalation passed 3/3.
- `E2E_PORT=5376 PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" npm run test:e2e -- tests/e2e/verifier-round-177-auto-routing-boundaries.spec.ts --reporter=line` — 393px passed; 320px failed with six presets overlapping the fixed navigation.
- `E2E_PORT=5377 PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" npm run test:e2e -- tests/e2e/verifier-round-177-auto-routing-lifecycle.spec.ts --reporter=line` — failed: Stop routing remained enabled during paid setup.
- `E2E_PORT=5378 PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" npm run test:e2e -- --grep-invert "six approved presets|Stop routing remains actionable" --reporter=line` — 445 passed, 2 failed. Existing `round-175-auto-jobs.spec.ts` bounded-panel assertions failed at 320px and 393px.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-177-final-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5379 ./scripts/verify --profile=development` — failed at unit: 104 files, 577 passed / 3 failed; the three independent lifecycle probes below exposed the candidate defects. Evidence: `.cache/verification/round-177-final-verifier`.

## Requirement matrix

| D-107 requirement | Evidence | Result |
| --- | --- | --- |
| Opt-in/off default; saved preset approval; three strategies; max six | Initial-state inspection; candidate 22-test simulation lane; round-177 3-case browser journey | Pass in exercised normal path |
| Owned/unlocked/topology/safety/reserve/margin/demand/quote validation | Candidate strategy matrix; independent forged-command and restore probe | Pass in exercised normal/malformed paths |
| Net/hour, reliability, least operating cost; preferred workload; fallback; deterministic ties | Candidate simulation strategy and preference tests (22/22) | Pass in exercised normal path |
| One paid switch fee; setup delay; no processing during setup; accounting/ledger | Candidate normal switch test and focused browser journey | Normal path passes; disable boundary fails V-177-001 |
| Incumbent saved/unsaved handling | Candidate unsaved-incumbent test; source inspection | Pass in exercised normal path |
| Worker-only route changes; manual priority; offline isolation | Candidate manual-priority test; independent offline probe; focused browser | Normal/manual/offline paths pass; setup disable path fails V-177-001 |
| Pause/disable/re-enable lifecycle | Candidate pause test was a false positive because disable did not commit; independent lifecycle probes | Fail V-177-001 |
| Schema-7 optional persistence and fail-closed malformed/stale route restore | Independent forged command/restore probe; candidate stale-restore test | Pass in exercised restore paths |
| Preset deletion removes approved route set | Source path inspected; setup-deletion shares the failing active-ID mutation boundary | Not accepted; covered by V-177-001 risk |
| Compact Jobs editor; 44px targets; no fixed-rail overlap at 320/393/large text | Candidate 3-case browser journey; independent six-preset 320/393 probe; full root browser lane | Fail V-177-002 and V-177-003 |

## Findings

### V-177-001 — Paid setup lifecycle cannot be disabled safely

- Severity: high; blocks PASS.
- Related requirements: D-107 cost/setup boundary; D-107 authority/manual
  boundary; D-107 persistence boundary.
- Expected: Stop routing must set `enabled=false` while retaining the paid
  `setupRemainingSeconds`; no automatic contract may be accepted during that
  remaining setup; re-enable must resume the same setup without a second fee.
- Actual: The UI-shaped `SET_AUTO_ROUTING(enabled:false, presets:...)` clears
  `activePresetId` while setup is nonzero. `isAutoRoutingStateConsistent`
  rejects that state, so `applyCommand` returns the old enabled route. The UI
  button remains `Stop routing`. The direct command without `presets` does
  disable, but `maybeApplyAutoRouting` then returns `heldForSetup:false`, and
  `maybeAcceptAutoJob` accepts an unrelated automatic task while setup remains
  paid. Re-enable with the UI-shaped command is rejected for the same invalid
  state.
- Reproduction: run the verifier test file. The first test reports `enabled`
  remained `true`; the second reports `accepted` became `1`; the re-enable test
  reports `enabled` remained `false`. The Playwright lifecycle probe reproduces
  the user-visible Stop button failure at 393px with a paused, sealed setup
  fixture.
- Evidence: `src/simulation/verifierRound177AutoRouting.test.ts`,
  `tests/e2e/verifier-round-177-auto-routing-lifecycle.spec.ts`.

### V-177-002 — Six approved presets overlap the 320px fixed navigation rail

- Severity: high; blocks PASS.
- Related requirement: D-107 presentation boundary (support up to six approved
  presets without a page-scroll surface).
- Expected: Six approved presets, their 44px targets, and route actions remain
  visible/actionable above the fixed navigation at 320x693.
- Actual: The six-card grid becomes two rows. Independent geometry measured
  `panelBottom=656.21875` and `navTop=619.21875`; the panel overlaps the rail by
  36px and the lower route actions are hidden. The same probe passed at 393px.
- Reproduction: `tests/e2e/verifier-round-177-auto-routing-boundaries.spec.ts`
  with the pinned Playwright command above.
- Evidence: test failure screenshot and trace under
  `test-results/verifier-round-177-auto-ro-6460e-he-navigation-rail-at-320px/`.

### V-177-003 — Closed Auto Jobs panel regressed below-nav geometry

- Severity: high; blocks PASS.
- Related requirement: D-107 presentation boundary; retained compact Jobs
  surface contract.
- Expected: Adding the closed Auto Routing disclosure must leave the existing
  Auto Jobs policy surface inside the fixed navigation reserve.
- Actual: The existing canonical `round-175-auto-jobs.spec.ts` failed before
  route details were opened. At 320px it measured `panelBottom=663.515625`
  against the allowed `620.21875`; at 393px it measured `669.515625` against
  the allowed `669.21875`. The route summary adds vertical height even while
  closed, so the prior Auto Jobs surface is no longer bounded.
- Reproduction: `E2E_PORT=5378 ... npm run test:e2e -- --grep-invert
  "six approved presets|Stop routing remains actionable" --reporter=line`.
- Evidence: `tests/e2e/round-175-auto-jobs.spec.ts` failures in the 445-pass,
  2-failure full root browser lane.

## Unverified areas

- WebKit, native accessibility, and parked M7B device/performance lanes were
  not run; they are not needed to establish these correctable Chromium/UI and
  Worker defects.
- Preset deletion during an active paid setup was not separately clicked; its
  UI command uses the same `presets`-supplied active-ID clearing path as
  V-177-001.
- Full-release profile intentionally not run; development profile is the local
  candidate lane.

## Residual risks

- A player can believe routing stopped while the Worker continues the route
  (UI-shaped command), or receive an unrelated automatic contract while a paid
  setup is still recorded (direct command path).
- Up to six presets are supported in state but not in the required compact
  320px presentation; route actions can be inaccessible behind fixed nav.
- The pre-existing Auto Jobs compact surface is broken even with zero approved
  routing presets, so the regression affects players who never opt into Auto
  Routing.
