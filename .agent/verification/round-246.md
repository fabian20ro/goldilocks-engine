# Verification Round 246 — Optimization Challenges replay contract

Candidate SHA: b77c7928561149e267df94a94aa93c800684848a

VERDICT: FAIL

## Scope and authority

- Captured git rev-parse HEAD before verifier-owned changes. It matched the
  supplied candidate exactly and the initial worktree was clean.
- Read AGENTS.md, .codex/agents/verifier.toml, ./scripts/agent-status,
  .agent/CURRENT_SCOPE.md, .agent/verification/INDEX.md,
  .agent/verification/catalog.json, the full challenge decisions D-166–D-168,
  the previous Round 245 report, and the candidate implementation.
- Independent checklist covered settlement-only progress, progressive unlocks,
  Bronze/Silver/Gold targets, event deduplication, malformed optional-memory
  recovery, bounded permanent rewards, reset/prestige/reload/offline lifecycle,
  benchmark non-awarding, and fixed-deck portrait presentation.

## Environment and setup

- macOS workspace, Node/npm from the repository environment.
- Pinned Playwright browsers under .cache/ms-playwright.
- Unprivileged loopback launch initially returned EPERM. The documented scoped
  reruns used the repository server with escalation and completed.
- Worktree was clean after all checks.

## Commands and results

| Command | Result |
| --- | --- |
| git rev-parse HEAD; git status -sb; ./scripts/agent-status | Exact candidate matched, clean initial worktree, status parsed successfully. |
| npx vitest run --coverage=false src/simulation/optimizationChallenges.test.ts src/simulation/optimizationChallenges.round245.adversarial.test.ts | 16/16 passed. |
| E2E_PORT=5466 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-245-optimization-challenges.spec.ts tests/e2e/round-243-build-optimization.spec.ts tests/e2e/command-deck.spec.ts tests/e2e/compact-surfaces.spec.ts tests/e2e/verifier-round-241-adversarial.spec.ts --workers=1 | 34/34 passed at 320/393 portraits, large text, benchmark, reload, malformed-save, gameplay-toast, and fixed-deck paths. |
| VERIFY_EVIDENCE_DIR=.cache/verification/round-246-final ./scripts/verify --profile=development | Catalog, setup, format, lint, typecheck, 1,077/1,077 unit tests, all balance lanes, build, and production audit passed. Root browser recorded 616/618 and stopped at two failures. |
| E2E_PORT=5467 ... npm run test:e2e -- tests/e2e/verifier-round-031.spec.ts --grep "postmortem and next-seed replay" --workers=1 | Failed 1/1 consistently. |
| E2E_PORT=5468 ... npm run test:e2e -- tests/e2e/verifier-round-035.spec.ts --grep "resets a stale matching saturated checkpoint" --workers=1 | 1/1 passed in isolation. |
| E2E_PORT=5469 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages | 2/2 passed. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Ten permanent challenges with progressive Bronze/Silver/Gold targets | Challenge unit suite, focused browser lane, source inspection, rendered challenge captures | Met for normal state. |
| Only engine-owned settlements advance progress and benchmarks never award | 16 focused/adversarial unit tests, 34 focused browser tests | Met for exercised paths. |
| Duplicate events, malformed builds, malformed optional memory, reset, prestige, reload, and offline behavior remain safe | Adversarial unit tests, focused browser lane, canonical units and balance | Met for exercised paths. |
| Medal feedback and bounded permanent insight rewards remain visible | Gameplay toast, medal card, large-text browser coverage | Met. |
| Existing replay contract remains green after adding durable challenge memory | Full root browser and isolated Round 031 replay probe | Failed. V-246-001. |
| Fixed-deck presentation remains bounded at 320/393 and large text | Challenge E2E, command-deck, compact-surfaces, and root browser lanes | Met. |
| Pages/offline shell remains worker-backed | Pages/offline lane 2/2 | Met. |

## Findings

### V-246-001 — Retained replay acceptance still rejects the durable challenge rail

- Severity: medium
- Related requirements: D-166 persistence boundary, D-167 lifecycle boundary,
  retained verifier-round-031 replay contract.
- Expected behavior: The replay action must retain the newly earned challenge
  rail according to the feature contract, and the retained replay acceptance
  test must assert the complete current meta shape. The test must also verify
  that challenge rewards persist while current-run values reset.
- Actual behavior: Replay next scenario produces a valid fresh run with
  meta.challenges containing ten reset challenge entries, while
  tests/e2e/verifier-round-031.spec.ts still uses an exact equality assertion
  for the pre-challenge meta shape. The assertion fails before it can accept
  the new durable rail.
- Reproduction: run
  E2E_PORT=5467 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-031.spec.ts --grep "postmortem and next-seed replay" --workers=1.
  It fails at tests/e2e/verifier-round-031.spec.ts:175 with the received
  meta.challenges object. The same test fails in the canonical root browser
  lane as 1/618 failure. The failure reproduces in a fresh isolated server,
  so it is not an aggregate timing flake.
- Concrete evidence: .cache/verification/round-246-final/root-browser-pwa.log
  and the isolated Playwright output. The candidate's own unit lifecycle test
  confirms the intended challenge persistence, which means the retained browser
  contract is stale and must be updated together with the feature candidate.
- Blocks PASS: yes.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked M7B
  commercial gate remain outside the development profile under D-044.

## Residual risks

- The challenge implementation's normal settlement, validation, and UI lanes
  pass. The candidate cannot be accepted until the retained replay acceptance
  is brought in line with the intentionally durable challenge rail and rerun
  through the canonical browser lane.
- Vite emits the existing large-chunk advisory. Production audit reported no
  dependency vulnerabilities.
