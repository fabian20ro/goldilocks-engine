# Verification Round 259 — Mara Reliability Duels

Candidate SHA: `52c1f182d4f6b0de44ba3b30763ea8a75903ba89`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes; it matched the
  supplied candidate exactly and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the verification
  catalog, the full `plan.md`, the complete decisions log, Round 252–258
  reports, the candidate handoff, the Mara implementation, and retained duel
  probes.
- Independent checklist: D-191 fixed Mara protocol/rules, policy and deadline
  tradeoffs, exact failure evidence, isolated progression and persistence;
  D-192 sequential retries, objective-first outcomes, deadline/quality causes,
  balance and What If truth; D-193 decisive/complete failure replay and
  history; D-194 fixed-deck recovery actions at normal and large text; and
  D-176–D-190 plus M7C portrait, persistence, offline, and navigation
  regression boundaries.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine`; macOS arm64; Node
  `v26.8.1`; npm `11.19.0`; Vitest `4.1.12`; Playwright `1.61.1`.
- `./scripts/setup` succeeded. Pinned Chromium and npm dependencies used from
  ignored repository-local `.cache` paths.
- The first unprivileged loopback launch was denied with `EPERM`; scoped
  loopback reruns with explicit ports succeeded. Verifier-started browser and
  preview processes exited after each run.
- Added only verifier artifacts: this immutable report, the catalog routes for
  the two findings, `src/ui/rivalDuels.round259.verifier.test.ts`, and
  `tests/e2e/verifier-round-259-adversarial.spec.ts`. No production code was
  modified by this verifier.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | Exact candidate matched; status parsed cleanly; initial worktree clean. |
| `./scripts/setup`; `npm run format:check`; `npm run lint`; `npm run typecheck`; `npx vitest run --coverage=false src/ui/maraDuels.test.ts src/ui/rivalDuels.test.ts` | Setup, formatting, lint, typecheck passed; focused candidate unit suites **27/27 passed**. |
| `npx vitest run --coverage=false src/ui/rivalDuels.round259.verifier.test.ts` | **3/3 independent persistence/lifecycle probes passed**: read-only What If with locked contest, canonical condition/policy recovery, and forged failure evidence recovery. |
| `npx vitest run --coverage=false src/ui/maraDuels.test.ts src/ui/rivalDuels.test.ts src/ui/rivalDuels.round259.verifier.test.ts` | **30/30 passed** across candidate and verifier-focused Mara/duel tests. |
| `E2E_PORT=5820 ... npm run test:e2e -- tests/e2e/round-259-reliability-duels.spec.ts tests/e2e/round-252-rival-duels.spec.ts tests/e2e/round-255-duel-analysis.spec.ts tests/e2e/round-257-budget-duels.spec.ts --workers=1 --reporter=line` | **30/31 passed**. All six Mara tests and all retained Oren/Sana/Ivo tests passed; the retained Round-255 replay test failed. |
| `E2E_PORT=5821 ... npm run test:e2e -- tests/e2e/round-255-duel-analysis.spec.ts --workers=1 --reporter=line` | **1/3 failed** in isolation at the replay-toggle assertion; the other two analysis tests passed. |
| `E2E_PORT=5824 ... npm run test:e2e -- tests/e2e/verifier-round-259-adversarial.spec.ts --workers=1 --reporter=line` | **Failed as expected for V-259-002**: measured normal-text replay action heights were `[36, 36, 36]`, not the required `[44, 44, 44]`. |
| `npm run build`; `npx prettier --check ...`; `npm run lint`; `npm run typecheck` | Build, focused formatting, lint, and typecheck passed; build emitted only the existing Vite chunk-size advisory. |
| Screenshot inspection of `mara-entry-393.png`, `mara-actions-320-data-large.png`, and `mara-failure-navigation-393-200pct.png` | Mara policy/risk entry, replay Decisive/Jump failure/Play controls, multiple-failure card, What If paging, and large-text fixed-deck placement were visibly inspected. The replay action labels are compact `Decisive`, `Jump failure`, `Play`; the normal-size control-height defect is independently measured above. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-259-final PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./scripts/verify --profile=development` | Final canonical gate run after verifier artifacts were prepared; see the result below. |

The final canonical evidence is retained at
`.cache/verification/round-259-final/`.

Canonical gate result: verification-catalog, setup, format, lint, typecheck,
unit (163 files / 1,153 tests), balance, build, and production-audit passed.
The root-browser-pwa lane ran 678 tests: 676 passed and 2 failed (the retained
Round-255 replay-label regression and V-259-002); verification stopped at that
lane, so later profile lanes did not run. The complete output is retained in
`.cache/verification/round-259-final/root-browser-pwa.log` and the command
returned non-zero.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-191 five fixed Mara rules, deterministic shared conditions, independent rival lane, and stored workload metrics | Candidate Mara unit suite, 6/6 Mara browser tests, source inspection, and inspected entry/race/failure screenshots | Met for exercised rules and lanes. |
| D-191 0–2 retries, off/standard/strict verification, risk/ETA/deadline preview, and no campaign mutation | Candidate policy/retry tests; independent 3-test verifier suite; Mara browser setup and What If flows | Met. |
| D-191 exact policy, metrics, objective state, and failure events persist; What If/Revenge reuse the locked contest | Independent persistence probes; candidate replay/What If/Revenge tests; offline reload flow | Met for valid and malformed cases exercised. |
| D-191 five-level progression, idempotent Mara trophy/history, zero Oren/Sana prep reward, and older-save defaults | Candidate sequential five-level unit/browser flow and reward assertions | Met for exercised progression. |
| D-192 sequential retry accounting, streak-rule semantics, deadline/quality cause truth, objective-first outcomes, and policy-engine projections | Candidate 9-case Mara unit suite including exact deadline boundary, retry rescue, streak disqualification, quality cause, tie/loss, and unstable deadline | Met. |
| D-193 decisive-failure selection, every failure reachable, exact event fields, and replay jump | Candidate failure-navigation browser test, Mara unit decisive-index test, and inspected 393/200% replay screenshot | Met for exercised valid failures. |
| D-194 Policy/Build paging, fixed-deck action reachability at 320/393 and large text, and 44px recovery actions | Candidate 6-test Mara browser lane and screenshots cover paging/bounds at data-large/root-200; independent normal-text 44px probe fails with V-259-002, and retained replay label regression fails with V-259-001 | **Not met; V-259-001 and V-259-002 block acceptance.** |
| D-176–D-190 Oren/Sana/Ivo deterministic lanes, persistence, replay, What If/Revenge, reward, and fixed-deck regressions | Retained suites in the 31-test run: Oren/Sana/Ivo tests passed except the retained replay-toggle assertion; prior Round-258 accepted evidence remains the baseline | **Regression failure V-259-001.** |
| M7C portrait, bottom-navigation, offline/reload, and page-error regression boundaries applicable to this surface | Candidate Mara bounds/offline tests, retained duel lanes, inspected screenshots, and canonical development profile | Not accepted because the changed replay surface has unresolved defects. |
| Parked M7B WebKit/native/performance/commercial gate under D-044 | Development profile policy | Unverified by design; outside this candidate gate. |

## Rule-of-Three evidence

1. **Normal valid state:** candidate Mara setup/race/result flows, all five
   sequential wins, What If policy/build pages, replay navigation, and the
   independent read-only persistence probes passed.
2. **Closest malformed/adversarial boundary:** verifier unit probes copied a
   valid Mara result while changing canonical conditions/policy or a recorded
   failure timestamp; all were discarded on load. The independent browser
   probe measured the normal-text action target boundary and reproduced the
   36px controls.
3. **Lifecycle neighbor:** Mara result analysis survived offline reload at
   320px/root-200 text, retained Oren/Sana/Ivo suites were exercised, and the
   replay toggle regression was reproduced both in the aggregate and in an
   isolated Round-255 run.

## Findings

### V-259-001 — Mara replay control regresses retained action labeling

- Severity: Major; blocks acceptance.
- Related requirements: D-194 replay recovery actions; retained D-184
  analysis controls and D-176–D-190 duel regression boundary.
- Expected: the accepted replay control remains an explicit accessible action
  with the full visible state label (`Play replay`, `Pause replay`, or
  `Resume replay`) while it is keyboard/touch activated and the replay is
  running or paused. Existing Round-255 acceptance must remain green.
- Actual: `RivalDuelsPanel` renders only `Play`, `Pause`, or `Resume` as the
  button text, while the longer phrase is only in `title`. In the retained
  analysis flow, after keyboard activation the control briefly renders `Pause`
  and then returns to `Play`; the assertion for the accepted visible action
  label times out.
- Reproduction:
  1. Run
     `E2E_PORT=5821 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-255-duel-analysis.spec.ts --workers=1 --reporter=line`.
  2. The test opens a recorded Oren loss, enters Replay, focuses
     `duel-replay-toggle`, and presses Enter.
  3. The accepted assertion at `tests/e2e/round-255-duel-analysis.spec.ts:196`
     expects `Pause replay`; the candidate reports `Play` after the replay
     reaches its end, with the captured log showing an intermediate `Pause`
     title/text mismatch.
- Concrete evidence: the isolated run failed **1/3** with expected
  `Pause replay` and received `Play`; the candidate source visibly uses the
  compact labels at `src/ui/RivalDuelsPanel.tsx:1708–1712` and keeps the full
  phrase only in `title`.
- This finding blocks PASS. Restore the retained explicit action label while
  preserving compact geometry, or provide an equivalent visible/programmatic
  label that keeps the accepted replay behavior and regression suite green.

### V-259-002 — Normal-text Mara replay actions are below the 44px target minimum

- Severity: Major; blocks acceptance.
- Related requirement: D-194 native 44px recovery actions at normal text,
  `data-text-scale="large"`, and stylesheet root 200%; retained M7C portrait
  accessibility boundary.
- Expected: Decisive, Jump failure, and Play/Pause remain native 44 CSS-pixel
  hit targets at the required 320×693 and 393×742 portrait sizes, including
  normal text.
- Actual: at 393×742 normal text, all three Mara replay action buttons measure
  36px high. The large-text cascade raises them to 44px, but normal text keeps
  the lower `.rival-duel-replay-actions button { min-height: 36px; }` rule.
- Reproduction:
  1. Run
     `E2E_PORT=5824 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-259-adversarial.spec.ts --workers=1 --reporter=line`.
  2. The probe seeds a clean save, starts Mara level 1 with verification off,
     waits for the recorded loss, opens Replay, and measures every button in
     `duel-replay-actions` with `getBoundingClientRect()`.
  3. The exact assertion receives `[36, 36, 36]` while requiring `[44, 44, 44]`.
- Concrete evidence: the independent pinned Playwright run failed with the
  exact received array `[36, 36, 36]`; source inspection identifies
  `src/ui/styles.css:11608–11612` as the normal-size override.
- This finding blocks PASS. Raise the normal-text action row to the required
  44px minimum without introducing clipping or a nested scroll surface.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked M7B
  commercial gate remain outside the development profile under D-044.
- The canonical development command's exact summary and any unrelated
  historical timing failures are retained in `.cache/verification/round-259-final/`;
  they do not erase the two isolated candidate defects above.

## Residual risks

- Vite emits the existing large-chunk advisory; production audit is otherwise
  expected to remain clean.
- Mara normal-size replay actions and retained replay labeling must be repaired
  in a fresh implementation round before release verification can pass.
