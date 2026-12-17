# Verification Round 139 — event-bound progress feedback

Candidate SHA: `2c8aa558966724698f9294a8e7bd4dda065df829`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before adding verifier artifacts. It matched
  the supplied candidate SHA and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, the complete verification catalog,
  `plan.md` §§20.5–20.7, §§24.2–24.6, and §27, D-044–D-045, D-069–D-074,
  `.agent/RELEASE_ACCEPTANCE.md`, Round 138, and the candidate handoff.
- Independent checklist covered event-bound settlement feedback, exact gross /
  paid-cost / net accounting, failure cause, next-purchase funding, first /
  later payout lifecycle, active-only motion, reduced motion, upgrade ownership
  versus installation, 320×693 and 393×742 portrait geometry, reload/offline
  behavior, and retained simulation/PWA contracts.

## Environment and setup

- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, repository-pinned
  Playwright `1.61.1`, Chromium and npm caches under the repository.
- The first unprivileged Playwright launch hit local loopback `EPERM`. The same
  pinned commands were rerun with the documented host permission and executed.
- No production implementation was changed. The verifier added only
  `tests/e2e/verifier-round-139-adversarial.spec.ts` and this report.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | PASS: exact SHA matched, initial tree clean, status parsed and routed round 139. |
| `npm run format:check`; `npm run lint -- --no-warn-ignored`; `npm run typecheck -- --pretty false`; `npx vitest run src/ui/progressFeedback.test.ts --coverage=false` | PASS: formatting, lint, typecheck, and 4/4 candidate transition tests. |
| `E2E_PORT=4891 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-139-progress-feedback.spec.ts --reporter=line` | PASS: 6/6 candidate progress, funding, reload, failure, motion, and ownership tests. |
| `E2E_PORT=4899 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-139-adversarial.spec.ts --reporter=line` | FAIL: 2/4 passed. The independent 320×693 toast-width probe and zero-cash paid-cost probe failed. Reduced-motion and persisted-settlement no-replay probes passed. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-139-verifier-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4894 ./scripts/verify --profile=development` | FAIL: catalog, setup, format, lint, typecheck, 83 unit files / 428 tests, all balances, build, production audit, and 373/374 root browser tests completed. The root lane stopped on the independent 320×693 clipping probe. Evidence is under `.cache/verification/round-139-verifier-final`. |
| `E2E_PORT=4895 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages -- --reporter=line` | PASS: 2/2 Pages/offline tests. |
| `npx prettier --check tests/e2e/verifier-round-139-adversarial.spec.ts`; `git diff --check` | PASS after the final verifier-only test formatting. |
| Pure deterministic zero-cash probe using `npx tsx` | PASS as a probe, and exposed V-139-002: the engine event has `settlementOperatingCostPaid=0` while the transition exposes configured `settlementOperatingCost=0.025`. |

The canonical development gate ran before the final verifier-only zero-cash
probe was added. Its result is therefore valid for the candidate and the first
independent probe version, but is stale with respect to that later verifier
artifact. The focused final 4-test run records the additional accounting
finding without rerunning the canonical gate in a loop.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-074 event-bound fresh settlement pulse and no replay after reload/offline restore | Candidate 6/6 suite; independent reload probe; transition selector inspection | Met for lifecycle identity, subject to the two toast defects below. |
| D-074 gross, paid operating cost, and net change in settlement feedback | Independent 320×693 probe; independent zero-cash failure probe; engine ledger inspection | **Not met.** V-139-001 and V-139-002 block acceptance. |
| D-074 live funding target and semantic module art | Candidate funding test and 320/393 captures; canonical root lane before stop | Met for the exercised states. |
| D-074 active-only pipeline motion and reduced-motion equivalent | Candidate motion test; independent reduced-motion probe at 393px | Met. |
| D-074 purchase versus explicit placement/activation distinction | Candidate ownership test; transition unit boundaries; production diff inspection | Met for the exercised purchase path. |
| D-074 no engine command, ledger, quote, save-schema, Worker, or navigation changes | Candidate diff contains UI/helper/CSS/tests/docs only; unit, balances, build, and audit pass | Met. |
| M7C portrait fixed-deck, 44px, and no document overflow boundaries | 373 passing root tests before the failing probe, retained geometry suites, candidate 320/393 tests | Existing boundaries pass. The new toast remains clipped within its own copy cell at 320px. |
| Persistence, reload, offline, PWA, and Pages packaging | Independent no-replay probe, root PWA tests before stop, Pages/offline 2/2 | Met for development scope. |
| Parked M7B WebKit/native/physical-performance matrix | D-044 and release matrix | Unavailable and correctly parked. |

## Findings

### V-139-001 — Settlement toast clips the required net amount at 320×693

- **Severity:** High. Blocks PASS.
- **Related requirement:** `plan.md` §20.6 restrained progress feedback and
  portrait acceptance, D-074 interaction contract.
- **Expected:** The compact settlement toast keeps the short completed-job
  identity, gross, paid cost, and net change visibly readable at 320×693.
- **Actual:** At 320×693, `.progress-toast-copy small` has
  `scrollWidth=158` and `clientWidth=117` with `text-overflow: ellipsis`.
  The screenshot shows the net fragment truncated to `+$...` in the toast.
  The lower settlement card retains a net value, but that does not make the
  toast itself complete.
- **Reproduction:** Run
  `E2E_PORT=4899 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-139-adversarial.spec.ts -g "320px settlement toast" --reporter=line`.
  Queue the starter at 320×693, set 64× speed, and inspect
  `test-results/verifier-round-139-adversa-6fa37--the-320px-settlement-toast/test-failed-1.png`.
- **Evidence:** The probe fails `scrollWidth <= clientWidth + 1`, receiving
  `158` versus `118`. The captured image visibly shows the clipped `+$...`
  fragment while gross and cost remain in the right-hand ledger cells.

### V-139-002 — Failure toast reports configured cost instead of paid cost

- **Severity:** High. Blocks PASS.
- **Related requirement:** `plan.md` §20.6 exact settlement accounting and
  D-074's explicit paid-operating-cost contract.
- **Expected:** The toast's cost value must equal the engine's
  `settlementOperatingCostPaid`, with exact accounting still available below.
- **Actual:** `selectSettlementTransition` aggregates
  `settlementOperatingCost`, and `ProgressToast` labels that value `cost`.
  In a zero-cash failed delivery the engine records configured cost `0.025`
  and paid cost `0`, while the toast displays `$0.025 cost`.
- **Reproduction:** Run
  `E2E_PORT=4899 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-139-adversarial.spec.ts -g "paid cost" --reporter=line`.
  Seed a zero-cash state with the runtime module removed, queue one task, and
  run at 64× speed.
- **Evidence:** The independent probe reads the toast ledger values as
  `['$0.00', '$0.025']` and fails the required paid value `$0.00`. The engine
  event simultaneously contains `settlementOperatingCostPaid: 0` and
  `settlementOperatingCost: 0.025`. The screenshot shows `$0.025 cost` next to
  `$0.00 gross` and `$0.00 net`.

## Unverified areas

- Full-release M7B WebKit parity, native VoiceOver/TalkBack, physical mobile
  performance, memory, battery, and thermal evidence remain unavailable and
  parked under D-044.
- Fifth/twelfth milestone recognition was inspected in the existing
  `settlementPresentation` selector but was not given a new independent
  browser scenario in this round.
- The canonical root lane stopped at the first new verifier failure, while the
  separate Pages/offline lane passed independently.

## Residual risks

- The toast is pointer-transparent and underlying simulation controls remain
  operable, but at 320px the toast visually overlaps the compact simulation
  strip while it is active. Future repair should preserve the existing
  no-scroll and info/settings reachability checks while giving the toast a
  complete accounting row.
- Development dependency advisories remain in the setup output. The production
  audit lane passed with zero vulnerabilities.
