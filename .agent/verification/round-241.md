# Verification Round 241 — personal records and performance history

Candidate SHA: `4dea5f28035bd2ca365e6f25e82dccac1227ef3c`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the relevant `plan.md` sections 8, 9,
  20, and 27, complete `.agent/DECISIONS.md` entries D-132, D-133, D-135,
  D-153, D-154, D-160, and D-161, the candidate handoff, and round 240.
- Independent checklist: settlement-only records, rolling three-result rates
  including failures, event idempotency, bounded history, malformed optional
  memory recovery, reload, reset/prestige separation, fixed-deck geometry,
  320/393 portraits, large text, reduced motion, keyboard/touch, and retained
  command-deck/economy/replay contracts.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Vitest `4.1.12`, Playwright `1.61.1`.
- Pinned Chromium and npm cache used from repository-local `.cache` paths.
- Loopback browser launches required the documented scoped local-process
  permission. Verifier-started preview processes were cleaned up by Playwright.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `./scripts/agent-status` | Exact candidate matched; status parsed successfully. |
| `npm run format:check`; `npm run lint`; `npm run typecheck` | Passed on the candidate before verifier-owned additions. |
| `npx vitest run --coverage=false src/simulation/performanceHistory.test.ts src/simulation/economy.test.ts src/simulation/saveRecovery.test.ts` | 11/11 passed. |
| `E2E_PORT=5481 ... tests/e2e/round-241-performance-history.spec.ts` | Initial unprivileged loopback launch was `EPERM`; scoped rerun passed 2/2. |
| `npx vitest run --coverage=false src/simulation/performanceHistory.round241.adversarial.test.ts` | 0/1 passed. Replaying an older retained event appended it again. |
| `E2E_PORT=5483 ... tests/e2e/verifier-round-241-adversarial.spec.ts` | 1/2 passed. Malformed optional memory recovered. Escape did not close the record dialog. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-241-final ./scripts/verify --profile=development` | Catalog, setup, format, lint, typecheck passed. Unit stopped at 1,049/1,050 because the verifier regression test reproduced the duplicate-event defect. |
| `E2E_PORT=5482 ... npm run test:e2e -- --workers=1` | 596/607 passed. Candidate-related failures were the Delivery/Success label contract, Jobs accessible-name collision, nine-versus-eight dashboard controls, and replay meta shape. Round 035 stale-checkpoint failure remains a known retained baseline race. |
| `E2E_PORT=5484 ... command-deck.spec.ts round-231-economy.spec.ts game.spec.ts verifier-round-232-adversarial.spec.ts` | 26/35 passed. Exact label, accessible-name, and control-count failures reproduced at both portraits and large text. |
| `E2E_PORT=5485 ... tests/e2e/verifier-round-031.spec.ts` | 0/1 passed. Replay exact-meta assertion lacks the new empty performance rail. |
| `npx prettier --write ... verifier-owned tests`; `git diff --check`; focused `prettier --check` | Passed for verifier-owned artifacts. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Settlement events update best net, rolling rates, and bounded recent history | Candidate unit suite 11/11 and candidate E2E 2/2 | Partial. Older-event idempotency fails in V-241-001. |
| Rolling rates use three current-run settlements and include failures | Candidate unit suite and record modal E2E | Met for exercised normal path. |
| Records survive reload and malformed optional memory does not destroy a valid run | Candidate E2E 2/2; independent malformed-save E2E 1/1 | Met. |
| Reset/prestige retain recognition while clearing run resources | Reset unit path passed, existing prestige flow passed, and engine path inspected | Partially evidenced. A direct performance-through-prestige browser probe remains unverified. |
| PR record surface is bounded, readable, selectable, and reachable at 320/393 and large text | Candidate E2E 2/2; independent large-text geometry passed before close assertion | Partial. Escape close fails in V-241-006. |
| Existing fixed-deck, Jobs economy, accessible routing, and replay contracts remain green | Full root browser 596/607 and targeted 26/35 | Failed. V-241-002 through V-241-005. |
| Canonical development profile | Stopped at verifier regression unit failure | Failed. |
| Parked M7B WebKit/native/performance/commercial gate | D-044 development profile | Unverified by design. |

## Rule-of-Three evidence

1. **Normal valid state:** candidate performance unit and browser lanes render
   records, current-versus-best values, success/failure bars, and reload
   persistence.
2. **Closest malformed/adversarial boundary:** malformed optional performance
   memory resets to an empty rail while preserving money and the valid run.
   Replaying an older valid event is not idempotent and is recorded as
   V-241-001.
3. **Lifecycle neighbor:** reset/replay, fixed-deck reload, large-text modal,
   and retained economy lanes were exercised. Replay exact-meta, Jobs labels,
   control cardinality, and modal Escape expose the findings below.

## Findings

### V-241-001 — Older settlement events are recorded twice

- Severity: high
- Related requirement: D-161 recognition boundary
- Expected behavior: event identity makes a settlement update idempotent even
  when a previously retained event is replayed after a newer event.
- Actual behavior: the guard checks only `lastSettlementEventId`. Replaying
  `evt-first` after `evt-second` appends a third entry, increments totals, and
  changes success-rate recognition.
- Reproduction: run
  `npx vitest run --coverage=false src/simulation/performanceHistory.round241.adversarial.test.ts`.
- Evidence: the test fails with `runSettlements` changing from 2 to 3 and a
  duplicate `evt-first` in `recent`.
- Blocks PASS: yes.

### V-241-002 — Jobs dashboard labels regress to Del and Rate

- Severity: medium
- Related requirement: D-161 presentation boundary and retained M7C density
  contract
- Expected behavior: the live Jobs dashboard keeps the established readable
  Delivery and Success metric labels while adding the personal-record glance.
- Actual behavior: candidate renders `Del` and `Rate`. The command-deck and
  round-231 economy suites cannot find exact `Delivery` at 320/393 and both
  text scales.
- Reproduction: run the targeted command-deck/economy command from the table
  above.
- Evidence: 6 exact-label failures and the accessibility snapshots show
  `Del — / elapsed min` and `Rate — jobs`.
- Blocks PASS: yes.

### V-241-003 — Success-rate copy collides with the Jobs route name

- Severity: medium
- Related requirement: retained M7C accessibility and navigation contract
- Expected behavior: the primary Jobs route has one unambiguous accessible
  button name.
- Actual behavior: the success-rate metric's visible `jobs` suffix makes
  `getByRole("button", { name: "Jobs" })` resolve both the metric and the
  navigation tab. The malformed-preset recovery flow fails before it can
  observe the starter settlement.
- Reproduction: run
  `E2E_PORT=5484 ... npm run test:e2e -- tests/e2e/game.spec.ts --workers=1`.
- Evidence: strict-mode error lists `economy-metric-success` and the primary
  Jobs tab as the two matches.
- Blocks PASS: yes.

### V-241-004 — Retained fixed-deck probe is left at the old eight-control contract

- Severity: medium
- Related requirement: D-161 presentation boundary and M7C fixed-deck density
- Expected behavior: the authorized PR control is covered by an updated
  retained geometry contract, with every metric and action still hit-reachable.
- Actual behavior: the candidate renders nine controls, while the retained
  round-232 probe still asserts exactly eight. The nine controls are each at
  least 44 CSS pixels and above navigation, but the canonical lane fails.
- Reproduction: run
  `E2E_PORT=5484 ... npm run test:e2e -- tests/e2e/verifier-round-232-adversarial.spec.ts --workers=1`.
- Evidence: both 320/32 and 393/16 cases report expected 8, received 9.
- Blocks PASS: yes.

### V-241-005 — Replay acceptance is left at the old meta shape

- Severity: medium
- Related requirement: D-161 run boundary and retained replay lifecycle
- Expected behavior: replay acceptance includes the durable empty performance
  rail while still proving no playable resources cross the run boundary.
- Actual behavior: replay returns the intended `performance` object with
  `runId: 1`, but the retained exact-meta assertion expects the pre-feature
  shape and fails.
- Reproduction: run
  `E2E_PORT=5485 ... npm run test:e2e -- tests/e2e/verifier-round-031.spec.ts --workers=1`.
- Evidence: expected meta has only ending/replay/unlock fields, received meta
  adds the empty performance rail.
- Blocks PASS: yes.

### V-241-006 — Escape does not close the personal-record dialog

- Severity: medium
- Related requirement: D-161 presentation boundary, keyboard lifecycle
- Expected behavior: Escape closes the open record surface regardless of
  whether focus remains on the opening trigger or has moved inside the dialog.
- Actual behavior: the handler is attached to a non-focusable dialog container.
  Opening the surface leaves focus on the trigger, so Escape leaves the dialog
  visible.
- Reproduction: run the second test in
  `tests/e2e/verifier-round-241-adversarial.spec.ts`.
- Evidence: geometry and large-text bounds pass, then `page.keyboard.press`
  leaves `[data-testid="performance-popover"]` visible.
- Blocks PASS: yes.

## Unverified areas

- WebKit/native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked M7B
  commercial gate remain outside the development profile.
- Direct personal-record retention through a successful Prestige command was
  not isolated in a new browser fixture. Existing prestige behavior passed and
  the engine reset path was inspected.

## Residual risks

- Round 035's stale-checkpoint probe failed in the aggregate run as in the
  previous accepted round. It is an order-sensitive baseline race unrelated to
  the changed performance surface and was not promoted to a new finding.
- Vite emitted the existing large-chunk advisory. Production dependency audit
  completed without vulnerabilities before the canonical unit stop.
