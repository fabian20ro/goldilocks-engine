# Verification Round 255 — Duel Analysis & Revenge

Candidate SHA: `f96d6d3cf55242d7a353fae1ebf76780d0255d50`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly; the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status
  --json`, `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the full `plan.md`, the full decisions
  log, the Round 253/254 reports, the candidate handoff, the Duel Analysis
  implementation, and the retained Rival Duel probes.
- The in-scope contract is D-182–D-185, with D-176–D-181 as the regression
  boundary: immutable replay, same-contest What If/Revenge, durable history,
  fixed-deck portrait usability, semantic persistence guards, and honest
  objective completion.

## Environment and setup

- macOS workspace; repository Node/npm environment.
- Repository-pinned Playwright Chromium in `.cache/ms-playwright`.
- `./scripts/agent-status --json` parsed cleanly and identified this SHA as the
  fresh unverified candidate descendant of the Round 254 accepted candidate.
- An unprivileged loopback launch hit the documented `EPERM` restriction.
  Scoped Playwright launches with explicit loopback ports and escalation
  completed; verifier-started servers exited after each run.

## Independent adversarial artifact

- Added `src/ui/rivalDuels.round255.adversarial.test.ts`.
- The test covers the Rule-of-Three save boundary (normal finished result,
  malformed/mismatched finished snapshot, and an impossible bounded Oren lane)
  without changing production implementation code.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status --json` | Exact candidate matched; initial worktree clean; live status parsed successfully. |
| `./scripts/setup` | Passed. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium` | Repository-local Chromium available. |
| `npm run format:check`; `npm run lint`; `npm run typecheck`; `npm run build` | Passed. Build emitted only the existing Vite large-chunk advisory. |
| `npx vitest run --coverage=false src/ui/rivalDuels.test.ts` | **11/11 passed**. |
| `npx vitest run --coverage=false src/ui/rivalDuels.test.ts src/ui/rivalDuels.round255.adversarial.test.ts` | Existing suite **11/11 passed**; independent adversarial suite **0/2 passed** (both findings reproduced). |
| `E2E_PORT=5723 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-255-duel-analysis.spec.ts --workers=1 --reporter=line` | **3/3 passed**: Oren and Sana loss → replay → What If → Revenge, reload, history, 320/393, 200% text, read-only storage, and geometry/hit checks. |
| `E2E_PORT=5724 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-252-rival-duels.spec.ts tests/e2e/career-hierarchy.spec.ts tests/e2e/round-226-cast-rivals.spec.ts --workers=1 --reporter=line` | **16/16 passed**: retained Rival Duel, Career, cast, reload/offline, malformed memory, 320px, 200%, and clip/hit probes. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-255-final PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./scripts/verify --profile=development` | Catalog/setup/format/lint/typecheck passed; unit gate stopped at **1 failed file, 157 passed; 2 failed tests, 1,121 passed** because of the two independent adversarial failures. Downstream canonical lanes did not run. |
| `git diff --check` | Passed. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-182 replay uses the persisted attempt, with no invented analysis | Round 255 browser flow 3/3; existing duel unit suite 11/11; replay/decisive/failure-time assertions | Met for normal completed records. |
| D-182 same locked contest and read-only What If | Round 255 browser flow 3/3; storage and rival-lane immutability assertions | Met. |
| D-182 explicit Revenge reruns the same rival, level, quote, conditions, and prep | Round 255 browser flow 3/3; retained rematch suite | Not met at the full guard boundary; V-255-002. |
| D-183 decisive frame, lead changes, failure-time calculation, and durable W/L/T history | Unit suite and Round 255 browser flow; 320px Info/history checks | Met for valid persisted attempts. |
| D-184 aligned What If cards, single action line, and readable Info record | Round 255 browser flow and inspected replay/Breakdown/What If captures | Met. |
| D-185 recommendation copy follows measured Oren/Sana projection | Round 255 browser assertions; candidate focused unit suite | Met. |
| D-179/D-180 full finished-attempt/result matching and semantic save recovery | Existing malformed timeline probes pass, but independent finished-snapshot mismatch probe fails | **Not met; V-255-001 blocks acceptance.** |
| D-176–D-181 deterministic lanes, objective accounting, rewards, fixed deck, reload/offline, 320/393 and 200% controls | 16/16 retained browser tests plus 3/3 current browser tests; existing unit suite | Met for valid/complete races; impossible-lane guard remains unresolved by V-255-002. |
| Parked WebKit/native/commercial gate under D-044 | Development profile | Unverified by design; not the cause of this FAIL. |

## Findings

### V-255-001 — Finished active snapshot can diverge from its persisted result

- Severity: High; blocks acceptance.
- Related requirements: D-179 save boundary; D-182 replay/persistence boundary.
- Expected: once `active.outcome` is non-null, the active attempt must match the
  persisted result's complete attempt snapshot, including the selected build,
  locked contest, metrics, and timeline totals. A mismatched completion must be
  discarded on load.
- Actual: `validSavedActive` in `src/ui/rivalDuels.ts` compares rival/level,
  outcome, finished time, scalar metrics, margin, quote, and conditions, but
  does not compare the result's `attempt` or the active build/timelines. A
  valid finished Oren record with only `active.build.computeAllocation` changed
  from 80 to 81 loads with the forged active attempt intact.
- Reproduction: `npx vitest run --coverage=false
  src/ui/rivalDuels.round255.adversarial.test.ts -t "rejects a finished active
  snapshot"`; the test creates and finishes a real duel, changes only the
  active build snapshot, serializes local storage, and observes
  `loadDuelMemory().active !== null`.
- Concrete evidence: the adversarial test fails at line 61 with the tampered
  active attempt returned; the persisted `result.attempt` still contains the
  original build.

### V-255-002 — Formally eligible Oren build can create an unfinishable active race

- Severity: High; blocks acceptance.
- Related requirements: D-177 objective boundary; D-180 finished-attempt
  invariant; D-182 final Revenge/start eligibility guard.
- Expected: the final start guard must reject a legal-looking build that cannot
  reach Oren's twenty successes within the bounded simulation, or otherwise
  return a valid attempt that can finish. No active race may become permanently
  non-resumable/non-finishable.
- Actual: a valid owned workstation/expansion build with benchmark reliability
  below 0.71 is reported `eligible: true`. All locked Oren conditions are at
  least 0.71, so `simulateLane` reaches 200 attempts with zero successes. The
  resulting active attempt violates `validAttempt` (which requires 20 Oren
  successes), while `startDuel` still returns `error: null` and stores it.
  Subsequent `duelProgress` returns the empty non-done state and `finishDuel`
  leaves the active race in place.
- Reproduction: `npx vitest run --coverage=false
  src/ui/rivalDuels.round255.adversarial.test.ts -t "does not start an Oren
  race"`; the probe asserts the real build benchmark is eligible with measured
  reliability below 0.71, then observes `startDuel(...).error === null` and a
  non-null active attempt.
- Concrete evidence: the adversarial test fails at line 101 because the start
  guard returns no error for the impossible lane.

## Unverified areas

- The canonical development command stopped at the unit gate after the two
  correctable candidate defects, so its later balance/build/root-browser/Pages
  lanes were not reached in this round. Changed UI behavior is independently
  covered by the focused 3/3 and retained 16/16 browser runs above.
- WebKit, native VoiceOver/TalkBack, physical-device performance, and the
  parked commercial gate remain outside the development profile under D-044.

## Residual risks

- The existing Vite chunk-size advisory remains; it is unrelated to these
  findings.
- The browser evidence covers valid normal/reload/offline flows, but candidate
  acceptance requires fixing both save-boundary identity matching and the
  impossible Oren start guard, then obtaining a fresh verifier round.
