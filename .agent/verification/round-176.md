# Verification Round 176 — Auto Jobs

Candidate SHA: `c58f63d094cc066336c5576c988b9207a2aebdd0`

VERDICT: PASS

## Scope and authority

- Evaluated exactly the supplied candidate SHA. `git rev-parse HEAD` matched
  before any verifier file change, and the candidate worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, the live agent status,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, D-105/D-106 in
  `.agent/DECISIONS.md`, the Auto Jobs implementation/tests, and the immutable
  Round 175 report.
- Independent checklist: the three-job/0.10-reputation unlock; durable earned
  unlock and fail-closed provenance; explicit policy controls; online Worker
  acceptance and manual priority; quote/cost/margin/reserve safety; failure
  stop and accounting; schema-7 persistence/recovery; ledger attribution; and
  compact 320/393/enlarged-text presentation.
- The verifier added only
  `src/simulation/verifier-round-176-auto-jobs.test.ts` and this report.

## Environment and setup

- macOS arm64; Node `v26.8.1`; npm `11.19.0`; repository-pinned Vitest and
  Playwright `1.61.1` with ignored repository-local npm/browser caches.
- The initial sandboxed browser launch could not bind its loopback port
  (`EPERM`). The same scoped browser commands were rerun with host authority;
  all required browser lanes then started and cleaned up normally.
- `./scripts/agent-status --json` parsed successfully before and after the
  verification work.

## Commands executed and results

- `git rev-parse HEAD`; `git status --short`; `./scripts/agent-status --json` —
  exact SHA matched and the candidate was clean before verifier artifacts.
- `npx vitest run --coverage=false src/simulation/autoJobs.test.ts
  src/simulation/verifier-round-175-auto-jobs.test.ts
  src/simulation/verifier-round-176-auto-jobs.test.ts --reporter=verbose` —
  3 files, 16/16 passed. This covers normal unlock/opt-in, earned unlock
  persistence after reputation falls, forged unlock-bit recovery, watermark
  bounds, manual priority, policy boundaries, failure accounting, malformed
  state, legacy normalization, and offline separation.
- `E2E_PORT=5345 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run
  test:e2e -- tests/e2e/round-175-auto-jobs.spec.ts --reporter=line` — 3/3
  passed at 320px, 393px, and enlarged text; no page/console errors or
  navigation overlap were reported.
- An initial full independent browser run reached 422/444 before one
  intermittent PWA stale-worker identity timeout stopped the fail-fast lane;
  the isolated failing test passed on immediate rerun. The final canonical
  browser lane below passed all 444/444, so this transient run did not remain
  unresolved.
- A pre-correction canonical attempt stopped at 564/565 unit tests because an
  early verifier fixture incorrectly rejected a legitimate watermark-backed
  unlock after reputation fell. The fixture was corrected to target the real
  malformed boundary (watermark beyond corroborated manual progress); the
  corrected focused suite passed and the final canonical gate was run once
  after that correction.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-176-final-verifier-corrected
  npm_config_cache="$PWD/.cache/npm"
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5349
  ./scripts/verify --profile=development` — passed: verification catalog,
  setup, format, lint, typecheck, 103 files/565 unit tests, all deterministic
  balance lanes, build, production audit (0 vulnerabilities), root
  browser/PWA 444/444, and Pages/offline 2/2. M7B remains explicitly parked
  under D-044 by the selected development profile.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-105 unlocks only after three successful manual Jobs and 0.10 reputation; the earned unlock remains permanent | Candidate Auto Jobs tests plus Round 175 and Round 176 independent probes cover the normal gate, post-reputation persistence, forged bit, and watermark boundary | Pass |
| D-105 explicit opt-in controls: off switch, reserve cash, minimum margin, preferred workload, preview, and safe fallback | Auto Jobs unit suite, focused 320/393/enlarged-text Playwright flow, and canonical browser lane | Pass |
| D-105 online Worker tick only; manual active/waiting work has priority; quote, safety, affordability, margin, and reserve rules are enforced | Independent and candidate unit matrix plus canonical 444/444 browser regression | Pass |
| D-105 failed automatic work stops the policy, records actual cost, requires explicit re-enable, and never duplicates offline or upgrade work | Auto Jobs failure/accounting/offline tests plus canonical unit, balance, and browser lanes | Pass |
| D-105/D-106 optional schema-7 rail validates malformed state and persists counters, net, task, and stop reason | Persistence, malformed, forged accounting, legacy normalization, stale provenance, and watermark-boundary tests; canonical 565/565 unit lane | Pass |
| D-105/D-106 automatic settlement attribution and existing Jobs pager presentation | Ledger assertion, focused portrait/enlarged-text flow, compact-surface regression, and canonical 444/444 browser lane | Pass |
| Existing Worker, save/reload/offline, PWA, navigation, and fixed portrait boundaries remain intact | Final canonical root browser/PWA 444/444 and Pages/offline 2/2 | Pass |
| M7B WebKit/native/performance/commercial evidence | D-044 | Explicitly parked; outside this development verification profile |

## Findings

No unresolved candidate defects. The only failed execution was the
pre-correction verifier-owned watermark fixture described above; it was not a
production failure, and the corrected probe plus final canonical gate passed.

## Unverified areas

- WebKit parity, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted exact-SHA publication, and commercial
  acceptance remain explicitly parked under D-044.

## Residual risks

- The standard D-044 commercial/device evidence remains outstanding by policy;
  it is not part of this development candidate gate.
