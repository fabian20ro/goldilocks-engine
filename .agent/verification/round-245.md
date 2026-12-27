# Verification Round 245 — Optimization Challenges

Candidate SHA: `9078f4906043d7df4706717d9663e71b7193f481`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the full `plan.md`, the complete
  `.agent/DECISIONS.md`, the retained verification archive, D-160–D-167, and
  the candidate implementation independently.
- Independent checklist: settlement-only challenge progress, progressive
  unlocks without hidden carryover, Bronze/Silver/Gold targets, idempotent
  replay and offline behavior, permanent bounded rewards, reset/prestige
  lifecycle, malformed optional-save recovery, benchmark non-awarding, and
  fixed-deck 320/393 plus large-text presentation.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Vitest `4.1.12`, Playwright `1.61.1`.
- Repository-local npm and Chromium caches under `.cache`.
- The first unprivileged Playwright launch hit loopback `EPERM`. The documented
  scoped local-process rerun succeeded. Verifier-started preview processes were
  cleaned up.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status --json` | Exact candidate matched; initial worktree clean; status parsed successfully. |
| `npm run format:check && npm run lint && npm run typecheck && npm run build && npx vitest run --coverage=false` | Format, lint, typecheck, build, and **1,073/1,073** unit tests passed. |
| `E2E_PORT=5461 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-245-optimization-challenges.spec.ts tests/e2e/round-243-build-optimization.spec.ts tests/e2e/command-deck.spec.ts tests/e2e/compact-surfaces.spec.ts tests/e2e/verifier-round-241-adversarial.spec.ts --workers=1` | **34/34 passed** at 320/393 portraits, large text, reload, malformed-save recovery, benchmark, and gameplay-toast paths. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-245-final ./scripts/verify --profile=development` | Catalog, setup, format, lint, typecheck, **1,073/1,073** canonical unit tests, all balance lanes, build, and audit passed. Root browser recorded **616/618**, with retained Round 031 and Round 035 timing probes failing in aggregate. The canonical gate stopped at root browser before Pages/offline. |
| `npx vitest run --coverage=false src/simulation/optimizationChallenges.round245.adversarial.test.ts` | **3/3 failed**, reproducing the malformed challenge-memory defects below. |
| `npx prettier --check src/simulation/optimizationChallenges.round245.adversarial.test.ts`; `git diff --check` | Passed. |

The two aggregate root-browser failures are retained order-sensitive save/replay
probes. They are separate from the challenge feature and were not used as the
blocking findings.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Ten permanent optimization challenges with Bronze/Silver/Gold targets and progressive unlocks | Candidate unit suite, challenge E2E 5/5, source inspection, rendered captures | Met for normal state. |
| Only real engine settlements advance progress, with benchmark previews unable to award | Challenge unit/E2E lanes and `recordOptimizationChallenge` boundary inspection | Met. |
| Duplicate settlement IDs, malformed builds, unknown catalog content, reset, prestige, reload, and offline behavior remain safe | Candidate unit suite, retained E2E 34/34, and source inspection | Met for exercised valid and malformed-build paths. |
| Medal feedback and bounded permanent insight rewards are visible and do not carry resources | Challenge E2E gameplay toast, Gold-complete, and large-text captures | Met for valid state. |
| Optional challenge memory validates tier/best/reward consistency and malformed saves recover to an empty challenge rail | Independent adversarial tests and sealed-save restore probe | **Failed.** V-245-001 and V-245-002. |
| Fixed-deck presentation remains readable and reachable at 320/393 and large text | Challenge E2E 5/5, retained command-deck and compact-surface suites | Met. |
| Parked M7B WebKit/native/physical-performance/commercial gate | D-044 development profile | Unverified by design, outside this candidate gate. |

## Findings

### V-245-001 — Challenge award memory can be forged independently of durable tier progress

- Severity: high
- Related requirement: D-167 optional challenge-memory validation and M7D-SAVE-002
- Expected behavior: `isOptimizationChallengeStateValid` rejects a
  `lastAward`/`recentAwards` pair whose challenge, tier, reward, or event does
  not correspond to the durable progress and retained settlement rail. A sealed
  save containing that malformed optional memory must restore with a fresh empty
  challenge rail.
- Actual behavior: the initial zero-point challenge state accepts a forged Gold
  award for Green Computing with event ID `forged-award` and reward points 3.
  The award event is absent from `recentSettlementEventIds`, its tier is absent
  from progress, and its reward points are absent from `rewardPoints`. A sealed
  save preserves that award through `restoreSimulationState`.
- Reproduction: run
  `npx vitest run --coverage=false src/simulation/optimizationChallenges.round245.adversarial.test.ts`
  and inspect the first test. The direct result is `true` instead of `false`.
  The third test demonstrates the same value surviving the save boundary.
- Concrete evidence: `src/simulation/optimizationChallenges.round245.adversarial.test.ts:8`
  and the candidate validator in `src/simulation/optimizationChallenges.ts`.
- Blocks PASS: yes.

### V-245-002 — Current-run challenge progress can exceed its personal best

- Severity: medium
- Related requirement: D-167 tier-to-best-value validation and M7D-SAVE-002
- Expected behavior: current-run progress must never exceed the retained
  personal best. Such malformed optional memory must fail validation and be
  replaced with an empty challenge rail during restore.
- Actual behavior: the initial state accepts Green Computing with
  `currentValue: 4` and `bestValue: 0`. The save validator does not enforce the
  current-to-best invariant, so malformed progress remains visible and can be
  used as the starting point for later scoring.
- Reproduction: run
  `npx vitest run --coverage=false src/simulation/optimizationChallenges.round245.adversarial.test.ts`
  and inspect the second test. The direct result is `true` instead of `false`.
- Concrete evidence: `src/simulation/optimizationChallenges.round245.adversarial.test.ts:36`
  and `isOptimizationChallengeStateValid` in
  `src/simulation/optimizationChallenges.ts`.
- Blocks PASS: yes.

## Unverified areas

- Pages/offline was not reached by the canonical development gate because the
  root browser stopped at two retained aggregate timing failures. The focused
  browser lane covered the candidate's PWA-compatible UI paths.
- WebKit, native VoiceOver/TalkBack, physical performance, and hosted exact-SHA
  deployment remain outside the development profile under D-044.

## Residual risks

- The challenge feature is correct for normal engine-owned settlement state and
  its focused UI journeys, but optional challenge-memory validation must be
  tightened before release. The defects are correctable in the validator and
  restore boundary without changing challenge economy semantics.
- Vite emits the existing large-chunk advisory. Production audit reported no
  dependency vulnerabilities.
