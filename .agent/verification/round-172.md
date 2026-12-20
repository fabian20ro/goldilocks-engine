# Round 172 independent verification

Candidate SHA: `0581bb88a54cfc2b14c58d9979e7de6dcbc4aca7`

VERDICT: FAIL

## Environment and setup

- macOS workspace using the repository-pinned Node/npm, Vitest, and Playwright
  setup.
- Playwright browsers and npm cache used from the ignored repository-local
  caches.
- `git rev-parse HEAD` was captured before verifier changes and matched the
  supplied candidate SHA.
- The candidate worktree was clean at capture time. The verifier added only
  `src/simulation/verifier-round-172-relationships.test.ts`, this immutable
  report, and its catalog entry.
- `./scripts/agent-status --json` parsed successfully before testing.

## Commands executed and results

- `git rev-parse HEAD` — matched
  `0581bb88a54cfc2b14c58d9979e7de6dcbc4aca7`.
- `npm run format:check` — passed.
- `npm run lint` — passed.
- `npm run typecheck` — passed.
- `npx vitest run --coverage=false src/simulation/relationships.test.ts src/simulation/verifier-round-172-relationships.test.ts --reporter=dot` — 17 passed, 1 failed. The independent forged-ledger probe reproduced V-172-001.
- `E2E_PORT=5301 npm run test:e2e -- tests/e2e/round-168-relationships.spec.ts` with repository-local browsers and escalated local server permission — 3/3 passed. The relationship UI was reachable at the authored portrait scenarios.
- `E2E_PORT=5302 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- --reporter=line` with escalated local server permission — 438/438 passed, including PWA/save stability, 320/393 portrait, 200% text, and relationship UI regression coverage.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-172-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" ./scripts/verify --profile=development` — catalog, setup, format, lint, and typecheck passed. Unit stopped with 533 passed and 1 failed across 97 files because the independent regression failed. Balance, build, production audit, and Pages/offline lanes were not reached in this command.
- `npm run validate:verification-catalog` — passed after indexing this report and finding.
- `git diff --check` — passed.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Five named contacts persist, render in the existing opportunity rail, and expose relationship choices | Relationship browser 3/3 and full root browser 438/438, including portrait and large-text coverage | Pass for reachable UI paths |
| Mara has a standard retainer and an explicit exclusive fork with visible consequences | Relationship browser 3/3 and authored relationship tests | Pass for normal authored paths |
| Retainer earnings are deterministic, sub-tick accounted, and cannot preserve fabricated economy state | Independent forged-ledger probe 0/1; canonical unit lane stopped | **Fail — V-172-001** |
| Base and follow-up opportunities remain one-shot and replay-safe | Candidate relationship suite and full root browser regression | Pass for tested paths |
| Save/reload, offline, PWA, navigation, and portrait boundaries remain intact | Full root browser 438/438; static checks passed | Pass for the directly exercised browser paths. Canonical later lanes were not reached |

## Findings

### V-172-001 — retainer ledger accepts credited seconds without canonical elapsed time

- Severity: high; blocks acceptance.
- Related requirements: D-102 economy/save boundary, D-103 integrity closure,
  M7D save-stability boundaries, and `plan.md` §§17, 24.6, and 34.
- Expected behavior: a retainer's credited seconds and accumulated earnings
  must be bounded by the canonical simulation time actually elapsed since the
  accepted contract, including the standard/exclusive rate split and carried
  remainder. A forged persisted ledger must fail closed before it can preserve
  or mint passive income.
- Actual behavior: a valid retainer accepted at tick 30 accepts
  `creditedStandardSeconds: 1000`, `totalEarned: 17.5`,
  `cashRemainder: 0`, and `lastCreditedTick: 30`. The ledger formula matches
  those numbers, so `isRelationshipStateShapeValid(forged, 30)` returns `true`.
  `applyRetainerIncome(forged, 0, 30)` preserves the fabricated `$17.50`
  balance instead of resetting or rejecting the state.
- Exact reproduction:

  1. Start with `createInitialRelationshipState()`.
  2. Resolve `urgent-client` primary at tick 10, `client-contract` primary at
     tick 20, and `client-retainer` primary at tick 30 using
     `applyRelationshipChoice`.
  3. Clone the contract with `creditedStandardSeconds: 1000`,
     `totalEarned: 17.5`, `cashRemainder: 0`, and `lastCreditedTick: 30`.
  4. Call `isRelationshipStateShapeValid(forged, 30)`. It returns `true`.
  5. Call `applyRetainerIncome(forged, 0, 30)`. The returned contract still
     contains `totalEarned: 17.5`.

- Concrete evidence: `src/simulation/verifier-round-172-relationships.test.ts`
  fails at the assertion that the forged state must be invalid. The independent
  command reports 17 passing and 1 failing test. The candidate's ledger checks
  reproduce the supplied totals but do not constrain credited seconds to
  canonical elapsed time.
- Blocking status: blocks PASS because untrusted relationship state can retain
  fabricated passive economy progress without any elapsed simulation time.

## Unverified areas

- The canonical development command stopped at the independent unit regression,
  so balance, build, production-audit, and Pages/offline lanes were not reached
  in that command. The direct full root browser lane passed 438/438.
- WebKit, native VoiceOver/TalkBack, physical mobile performance, battery and
  thermal evidence remain parked under D-044/M7B.

## Residual risks

- The implementation needs a cross-field elapsed-time invariant tying credited
  standard/exclusive seconds to the engine's canonical simulated clock or an
  independently authenticated durable elapsed ledger. After repair, rerun a
  fresh verifier round while preserving the passing relationship UI and PWA
  regression matrix.
