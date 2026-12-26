# Verification Round 242 — personal-record regression repair

Candidate SHA: `0d5bea8ec86f95dd5f832a9e8b104b906007c1a1`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the verification
  catalog, the relevant `plan.md` sections 8, 9, 20, and 27, D-132, D-133,
  D-135, D-153, D-154, D-160, D-161, the candidate handoff, and rounds 240–241.
- Independent checklist: retained-event idempotency, three-result current-run
  rates including failures, bounded history, malformed optional memory,
  reload, replay, reset/prestige separation, fixed-deck geometry, 320/393
  portraits, large text, reduced motion, keyboard/touch, and retained economy
  contracts.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Vitest `4.1.12`, Playwright `1.61.1`.
- Pinned Chromium and npm cache used from repository-local `.cache` paths.
- Loopback browser launches required the documented scoped local-process
  permission. Verifier-started preview processes were cleaned up.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | Exact candidate matched; status parsed successfully; initial worktree clean. |
| `npx vitest run --coverage=false src/simulation/performanceHistory.test.ts src/simulation/performanceHistory.round241.adversarial.test.ts src/simulation/economy.test.ts src/simulation/saveRecovery.test.ts` | 13/13 passed. Covers normal settlements, duplicate latest/older retained events, rolling metrics, malformed boundaries, and recovery. |
| `E2E_PORT=5521 ... npm run test:e2e -- tests/e2e/round-241-performance-history.spec.ts tests/e2e/verifier-round-241-adversarial.spec.ts tests/e2e/verifier-round-232-adversarial.spec.ts tests/e2e/verifier-round-031.spec.ts tests/e2e/round-231-economy.spec.ts tests/e2e/command-deck.spec.ts --workers=1` | 29/29 passed at retained portrait, large-text, replay, malformed-save, economy, and command-deck paths. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-242-final ./scripts/verify --profile=development` | Catalog, setup, format, lint, typecheck, 1,051 unit tests, all balance lanes, build, and production audit passed. Root browser recorded 608/609, with one retained Round 050 save-reset probe failing in the aggregate run. |
| `E2E_PORT=5531 ... npm run test:e2e -- tests/e2e/verifier-round-050.spec.ts --workers=1 --grep "invalid post-purchase save resets before another deduction"` | 1/1 passed in isolation. This is the same order-sensitive retained save probe documented in earlier accepted verification and does not touch the changed performance surface. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Settlement events update best records and bounded recent history | 1,051 canonical unit tests, focused performance tests, and PR E2E | Met. |
| Older retained events are idempotent after newer events | Adversarial unit test and focused browser lane | Met. The guard checks every retained event identity. |
| Rolling rates use three current-run settlements and include failures | Source inspection, unit lane, and record-surface E2E | Met. |
| Records survive reload and malformed optional memory does not destroy a valid run | Malformed-save E2E and reload PR E2E | Met. |
| Reset/prestige preserve recognition without carrying playable resources | Engine source inspection, replay acceptance, and existing lifecycle suites | Met for the changed schema-7 rail. |
| Delivery and Success labels and Jobs route name remain unambiguous | Economy and command-deck focused browser lanes | Met. |
| PR surface is bounded, readable, selectable, and Escape-dismissible at 320/393 and large text | 29/29 focused browser tests, including 200% geometry and Escape | Met. |
| Fixed-deck/no-scroll and nine-control geometry remain valid | Updated retained round-232 probe and full root browser lane | Met for the changed surface. |
| Existing engine, economy, save, navigation, and accounting contracts | 1,051 unit tests, all balance lanes, build, audit, and 608/609 root browser tests | Met. The one aggregate failure passed in isolation and is a known retained timing race. |
| Parked M7B WebKit/native/performance/commercial gate | D-044 development profile | Unverified by design, not a candidate defect. |

## Rule-of-Three evidence

1. **Normal valid state:** settlement updates render current-versus-best
   records, recent success/failure bars, and the compact PR control.
2. **Closest malformed/adversarial boundary:** malformed optional performance
   memory resets to an empty rail without losing the playable save, and an
   older retained event is rejected without changing totals or recognition.
3. **Lifecycle neighbor:** reload, replay, fixed-deck geometry, keyboard
   Escape, large text, touch-sized controls, and retained economy routes pass.

## Findings

No unresolved candidate defects.

The aggregate development browser run produced one failure in the retained
Round 050 invalid post-purchase save-reset probe. The exact test passed in an
isolated rerun. The failure is an order-sensitive baseline timing race and is
unrelated to the candidate's changed files, which are performance-history
deduplication, Jobs labels, replay expectations, and the PR keyboard listener.

## Unverified areas

- WebKit/native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked M7B
  commercial gate remain outside the development profile.

## Residual risks

- The retained Round 050 save-reset probe should eventually wait for the
  durable Worker publication before asserting the reset localStorage payload.
- Vite emits the existing large-chunk advisory. Production audit reports no
  dependency vulnerabilities.
