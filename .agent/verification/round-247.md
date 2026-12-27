# Verification Round 247 — Optimization Challenges replay acceptance

Candidate SHA: `7090e51cac52bade0d676f06d46db76660a593ce`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly: `7090e51cac52bade0d676f06d46db76660a593ce`.
- Initial worktree was clean and `./scripts/agent-status` parsed successfully.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the full challenge decisions D-166–D-169,
  the previous Round 245 and Round 246 reports, the candidate handoff, the
  replay acceptance, and the challenge implementation.
- Independent checklist covered settlement-only challenge progress, progressive
  unlocks, Bronze/Silver/Gold targets, event deduplication, malformed optional
  memory recovery, bounded permanent rewards, reset/prestige/reload/offline
  lifecycle, benchmark non-awarding, replay retention, and fixed-deck portrait
  presentation.

## Environment and setup

- macOS workspace, Node/npm from the repository environment.
- Pinned Playwright browsers under `.cache/ms-playwright`.
- Unprivileged loopback launch initially returned `EPERM`. The documented
  scoped reruns used the repository server with escalation and completed.
- Verifier-started preview processes were cleaned up by Playwright.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | Exact candidate matched, initial worktree clean, status parsed successfully. |
| `npm run format:check`; `npm run lint`; `npm run typecheck` | Passed. |
| `npx vitest run --coverage=false src/simulation/optimizationChallenges.test.ts src/simulation/optimizationChallenges.round245.adversarial.test.ts` | 16/16 passed. |
| `E2E_PORT=5470 ... tests/e2e/verifier-round-031.spec.ts --grep "postmortem and next-seed replay" --workers=1` | 1/1 passed at 320/393px with 200% text. |
| `E2E_PORT=5472 ... tests/e2e/verifier-round-035.spec.ts --grep "resets a stale matching saturated checkpoint" --workers=1` | 1/1 passed in isolation. |
| `E2E_PORT=5474 ... tests/e2e/round-245-optimization-challenges.spec.ts tests/e2e/round-243-build-optimization.spec.ts tests/e2e/command-deck.spec.ts tests/e2e/compact-surfaces.spec.ts tests/e2e/verifier-round-241-adversarial.spec.ts tests/e2e/verifier-round-031.spec.ts --workers=1` | 35/35 passed. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-247-final ./scripts/verify --profile=development` | Catalog, setup, format, lint, typecheck, 1,077/1,077 canonical unit tests, all balance lanes, build, and production audit passed. Root browser recorded 617/618. The retained Round 035 stale-checkpoint probe failed in aggregate, then passed isolated 1/1 on a fresh port. |
| `E2E_PORT=5476 ... tests/e2e/verifier-round-035.spec.ts --grep "resets a stale matching saturated checkpoint" --workers=1` | 1/1 passed after the canonical run. |
| `E2E_PORT=5477 ... npm run test:e2e:pages` | Pages/offline 2/2 passed. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Ten permanent challenges with progressive Bronze/Silver/Gold targets | Challenge unit suite, retained challenge browser lane, source inspection, and rendered captures from the preceding candidate round | Met. |
| Only engine-owned settlements advance progress and benchmarks never award | Challenge unit/adversarial tests, 35-test focused browser lane, and challenge boundary inspection | Met. |
| Duplicate settlement IDs, malformed builds, malformed optional memory, reset, prestige, reload, and offline behavior remain safe | 16 focused unit tests, retained browser lane, canonical units and balance, Pages/offline 2/2 | Met. |
| Medal feedback and bounded permanent insight rewards remain visible | Challenge gameplay-toast and large-text browser coverage | Met. |
| Replay retains permanent challenge history and resets only run-local challenge state | Round 031 replay acceptance 1/1 at both portrait widths with 200% text, exact challenge-rail assertions, and source inspection | Met. |
| Existing replay acceptance remains strict after adding durable challenge memory | Exact `meta` equality now includes performance and challenge rails, with real settlement seeded before replay | Met. |
| Fixed-deck presentation remains bounded at 320/393 and large text | Challenge, command-deck, compact-surfaces, and replay browser lanes | Met. |
| Pages/offline shell remains worker-backed | Pages/offline 2/2 | Met. |
| Parked M7B WebKit/native/physical-performance/commercial gate | D-044 development profile | Unverified by design, outside this candidate gate. |

## Rule-of-Three evidence

1. **Normal valid state:** a real settlement creates challenge progress and the
   replay acceptance preserves earned tier, best value, and reward points while
   resetting run-local fields.
2. **Closest malformed/recovery boundary:** malformed challenge memory and
   invalid awards/progress are rejected by the prior candidate validator tests,
   while the replay test uses exact field assertions instead of a permissive
   partial match.
3. **Lifecycle neighbor:** reset/replay, reload, offline shell, 320/393
   portraits, 200% text, fixed-deck navigation, and gameplay toast all pass.

## Findings

No unresolved candidate defects.

Round 246 finding V-246-001 is resolved. The retained replay acceptance now
seeds a real engine settlement, checks that challenge progress existed before
replay, and asserts durable versus run-local fields explicitly. The one
aggregate Round 035 failure is a retained order-sensitive timing probe and
passed in two isolated fresh-port runs, including after the final canonical
gate. It does not touch the challenge or replay implementation.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, and the parked M7B commercial gate remain
  outside the development profile under D-044.

## Residual risks

- The retained Round 035 save-reset probe can race in the full aggregate browser
  order. Its isolated behavior passed before and after the canonical run.
- Vite emits the existing large-chunk advisory. Production audit reported no
  dependency vulnerabilities.
