# Verification Round 178 — Auto Routing lifecycle repair

Candidate SHA: `51dfd78268716e62d91a3774121bc0dd75fc58f5`

VERDICT: FAIL

## Scope and authority

- Evaluated exactly candidate `51dfd78268716e62d91a3774121bc0dd75fc58f5`;
  `git rev-parse HEAD` matched before any verifier artifact was created, and
  the candidate worktree was clean.
- The stable scope/index route names M7D save stability rather than Auto
  Routing, so the full-read escalation was taken. Read `AGENTS.md`, the active
  verifier role, live agent status, `CURRENT_SCOPE.md`, `INDEX.md`, the full
  plan/decision route, D-105–D-107, and immutable rounds 176–177.
- D-107 checklist: opt-in saved-preset routing; three strategies and six-item
  bound; owned/topology/safety/reserve/margin/quote validation; deterministic
  ranking/fallback/incumbent rules; one paid switch and fixed setup delay;
  pause/disable/re-enable; manual and Worker authority; offline isolation;
  optional persistence and fail-closed restore; deletion; compact 320/393/
  large-text presentation; and accounting/provenance.
- Verifier changes are limited to the independent simulation/E2E probes, the
  verification catalog entry, and this report. No production file was changed.

## Environment and setup

- macOS arm64; Node `v26.8.1`; npm `11.19.0`; Vitest `4.1.10`; Playwright
  `1.61.1`.
- Pinned browser cache: `.cache/ms-playwright`; npm cache: `.cache/npm`.
- The sandbox rejected loopback server binding with `EPERM`; the same scoped
  Playwright commands were rerun with host authority and cleaned up normally.
- Candidate SHA and clean status were captured before adding verifier files.

## Commands executed and results

- `git rev-parse HEAD`; `git status --short`; `./scripts/agent-status --json` —
  candidate SHA matched; clean at capture; status parsed successfully.
- `npm run format:check` — passed after formatting verifier artifacts.
- `npm run lint` — passed.
- `npm run typecheck` — passed.
- `npm_config_cache="$PWD/.cache/npm" npx vitest run --coverage=false
  src/simulation/autoRouting.test.ts
  src/simulation/verifierRound177AutoRouting.test.ts --reporter=verbose` —
  passed, 16/16.
- `npm_config_cache="$PWD/.cache/npm" npx vitest run --coverage=false
  --exclude src/simulation/verifierRound178AutoRouting.test.ts --reporter=dot` —
  passed, 105 files / 581 tests.
- `npm_config_cache="$PWD/.cache/npm" npx vitest run --coverage=false
  src/simulation/verifierRound178AutoRouting.test.ts --reporter=verbose` —
  2/3 passed; the independent manual-priority lifecycle probe failed with
  progress unchanged at `0.03791667`.
- `E2E_PORT=5392 PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" npm run
  test:e2e -- tests/e2e/round-177-auto-routing.spec.ts
  tests/e2e/verifier-round-177-auto-routing-boundaries.spec.ts
  tests/e2e/verifier-round-177-auto-routing-lifecycle.spec.ts --reporter=line` —
  passed, 6/6 at 320px, 393px, and enlarged text.
- `E2E_PORT=5395 PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" npm run
  test:e2e -- tests/e2e/verifier-round-178-auto-routing.spec.ts
  --reporter=line` — failed as expected for the candidate defect. After the UI
  turned Auto Jobs off and queued Queue 1, the persisted state retained one
  waiting manual task but `activeTask` remained `null` through the 5-second
  poll while paid setup remained active. Failure artifact:
  `test-results/verifier-round-178-auto-ro-c9a6c-k-during-paid-routing-setup/`.
- `E2E_PORT=5396 PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" npm run
  test:e2e -- --grep-invert "turning off Auto Jobs does not freeze"
  --reporter=line` — passed, 450/450 Chromium tests. This is the complete
  existing browser/PWA lane with only the intentional failing probe excluded.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-178-final-verifier
  npm_config_cache="$PWD/.cache/npm"
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5397
  ./scripts/verify --profile=development` — stopped at unit after format,
  lint, and typecheck passed: 105 files passed, 583/584 tests passed, and the
  verifier lifecycle test failed. The catalog validator passed before the
  round-178 catalog/report entries were added. Evidence:
  `.cache/verification/round-178-final-verifier`.

## Requirement matrix

| D-107 requirement | Evidence | Result |
| --- | --- | --- |
| Opt-in/off default; saved preset approval; three strategies; max six | Existing Auto Routing unit matrix; Round 177 journey; six-preset boundary at 320/393 | Pass in exercised paths |
| Owned, unlocked, topology, safety, reserve, margin, demand, quote validation | Existing strategy matrix plus forged-command/restore probes | Pass in exercised normal and malformed paths |
| Net/hour, reliability, least operating cost, preference, fallback, deterministic ties | Existing Auto Routing strategy and preference tests | Pass |
| One paid switch, exact fee, setup delay, no duplicate charge, accounting/provenance | Candidate normal switch test; independent settlement/restore probe; scoped browser journey | Pass in normal and restore paths |
| Pause, disable, and re-enable preserve paid setup | Round 177 independent lifecycle tests and browser probe | Pass |
| Worker-only routing, manual priority, and offline isolation | Existing manual/offline probes and full browser regression | **Fail at Auto Jobs-off + paid-setup manual lifecycle; see V-178-001** |
| Optional schema-7 persistence and fail-closed malformed/stale/removed presets | Existing restore probes; independent removed-route/restore probe | Pass in exercised paths |
| Compact nested editor, six presets, 44px targets, no nav overlap at 320/393/large text | Six-preset boundary; Round 177 320/393/large-text journey; 450-test browser lane | Pass |
| Existing PWA/startup/reload/offline regression | Full 450-test Chromium/PWA lane; canonical setup/format/lint/typecheck | Pass in independent browser lane; canonical downstream lanes were not reached after the unit failure |

## Findings

### V-178-001 — Auto Jobs-off freezes manual work during paid routing setup

- Severity: high; blocks acceptance.
- Related requirements: D-107 authority/manual boundary (“Manual active or
  queued work has priority”) and D-105 online Worker boundary.
- Expected: Turning Auto Jobs off prevents new automatic acceptance but must
  not stop an already active manual contract or prevent a queued manual
  contract from taking the normal Worker tick. The paid Auto Routing setup
  may remain frozen and preserved, but manual work remains player-controlled.
- Actual: With `autoRouting.enabled=true`, `setupRemainingSeconds=2`, and a
  manual task active, turning Auto Jobs off leaves the manual task's progress
  unchanged on the next tick. A queued manual task likewise remains waiting
  and never becomes active while setup remains. `maybeApplyAutoRouting`
  returns `heldForSetup: routing.setupRemainingSeconds > 0` in the
  `!policy.enabled` branch before its manual-work check
  (`src/simulation/engine.ts:4043-4050`); `advanceTickQuantum` returns before
  `startNextTask` and progress (`src/simulation/engine.ts:7868-7873`).
- Exact unit reproduction: run
  `npm_config_cache="$PWD/.cache/npm" npx vitest run --coverage=false
  src/simulation/verifierRound178AutoRouting.test.ts --reporter=verbose`.
  `paidSetup()` creates a real paid switch and 2-second setup; queue one manual
  task and tick 0.5s; turn Auto Jobs off; tick 0.5s. The task remains
  `source="manual"`, but progress is exactly `0.03791667` before and after.
  The assertion is at
  `src/simulation/verifierRound178AutoRouting.test.ts:78-108`.
- Exact browser reproduction: run the Round 178 E2E command above. At 393×742,
  open Jobs → Resource policy, click `Turn off` on Auto Jobs, open the primary
  Jobs page, click `Queue 1`, and inspect the persisted save. It shows
  `waitingTasks.length === 1` and `activeTask === null` through the poll; the
  screenshot shows “1 waiting” and “None processing”. The probe is at
  `tests/e2e/verifier-round-178-auto-routing.spec.ts:72-125`.
- Concrete source cause: the existing `!routing.enabled` branch already
  bypasses the setup hold when manual work is present, but the enabled-routing
  + disabled-Auto-Jobs branch does not. This makes the same manual action
  behave differently depending only on whether the player also pressed Stop
  routing.
- This finding blocks PASS.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the strict
  `full-release` profile remain parked under D-044 and were not required to
  establish this correctable local defect.
- The final canonical command stopped at the failing unit lane, so its later
  balance/build/browser subcommands were not reached; the independent full
  450-test Chromium/PWA lane passed with only the intentionally failing Round
  178 probe excluded.

## Residual risks

- A player can disable Auto Jobs expecting manual work to continue, but an
  active manual task stalls or a queued manual task remains stuck while the
  paid setup is preserved. The UI can therefore show Auto Jobs OFF while the
  player-controlled contract does not advance.
- Re-enabling Auto Jobs or separately stopping routing releases the hold, so
  the defect is state-dependent rather than a permanent save corruption.
