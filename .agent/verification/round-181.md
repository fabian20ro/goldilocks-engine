# Verification Round 181 — Auto Routing malformed-rail recovery

Candidate SHA: `5c91bc629a1d2a6f50fd304853f878771ff1f52e`

VERDICT: PASS

## Scope and authority

- Evaluated exactly candidate `5c91bc629a1d2a6f50fd304853f878771ff1f52e`;
  `git rev-parse HEAD` matched before verifier artifacts were created and the
  candidate worktree was clean at capture.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live agent status,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the catalog, the
  full `plan.md`/decisions route, D-105–D-107, and immutable rounds 176–180.
- Independent D-107 checklist: opt-in saved-preset routing; three strategies
  and six-item bound; owned/topology/safety/reserve/margin/quote validation;
  deterministic ranking/fallback/incumbent rules; one paid switch and fixed
  setup delay; pause/disable/re-enable; manual and Worker authority; offline
  isolation; optional persistence and fail-closed recovery; deletion;
  accounting/provenance; and compact 320/393/large-text presentation.
- The candidate changes repair bounded cleanup of malformed Auto Jobs rails and
  uncorroborated automatic tasks. Verifier changes are limited to the
  independent simulation probe and this immutable report; no production file
  was changed by verification.

## Environment and setup

- macOS arm64; Node `v26.8.1`; npm `11.19.0`; Vitest `4.1.10`; Playwright
  `1.61.1` with repository-local ignored npm/browser caches.
- The initial sandboxed browser launch was rejected with loopback `EPERM`.
  Scoped host-authorized reruns started and cleaned up the pinned server and
  browser processes normally.
- `./scripts/agent-status --json` parsed successfully before verification.

## Commands executed and results

- `git rev-parse HEAD`; `git status --porcelain=v1`; `./scripts/agent-status
  --json` — exact candidate SHA matched and worktree was clean at capture.
- `npm_config_cache="$PWD/.cache/npm" npx vitest run --coverage=false
  src/simulation/autoRouting.test.ts
  src/simulation/verifierRound177AutoRouting.test.ts
  src/simulation/verifierRound178AutoRouting.test.ts
  src/simulation/verifierRound179AutoRouting.test.ts
  src/simulation/verifierRound180AutoRouting.test.ts --reporter=verbose` —
  5 files, 31/31 passed.
- `npm_config_cache="$PWD/.cache/npm" npx vitest run --coverage=false
  src/simulation/verifierRound181AutoRouting.test.ts --reporter=verbose` —
  3/3 independent adversarial tests passed. The probe covers null/invalid
  counters, invalid realized net, invalid paid increment, malformed routing
  shape/accounting, corroborated automatic work, uncorroborated automatic
  work, manual queue retention, reload, and resumed manual progress.
- `E2E_PORT=5422 PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" npm
  run test:e2e -- tests/e2e/round-177-auto-routing.spec.ts
  tests/e2e/verifier-round-177-auto-routing-boundaries.spec.ts
  tests/e2e/verifier-round-177-auto-routing-lifecycle.spec.ts
  tests/e2e/verifier-round-178-auto-routing.spec.ts --reporter=line` — 7/7
  focused Chromium journeys passed at 320px, 393px, and large text.
- `npm run format:check`; `npm run lint`; `npm run typecheck` — passed.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-181-final-verifier
  npm_config_cache="$PWD/.cache/npm"
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5423
  ./scripts/verify --profile=development` — passed the catalog, setup,
  format, lint, typecheck, 109 files/599 unit tests, all deterministic balance
  lanes, build, production audit (0 vulnerabilities), root Chromium/PWA
  451/451, and Pages/offline 2/2. Evidence is under
  `.cache/verification/round-181-final-verifier`. The development profile
  explicitly records the M7B commercial gate as parked under D-044.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Opt-in/off by default; saved preset approval; three strategies; max six | Candidate Auto Routing matrix, retained Round 177 focused journeys, six-preset boundary tests, canonical 599-unit lane | Pass |
| Owned hardware, modules, topology, workload/expansion unlock, safety, reserve, margin, demand, and quote validation | Candidate/retained route validation tests, forged/stale restore probes, canonical unit and browser lanes | Pass |
| Net/hour, reliability, least operating cost, preferred workload, fallback, and deterministic ties | Candidate strategy/preference matrix and focused UI route journeys | Pass |
| One paid switch, exact fee, setup delay, no processing during setup, ledger/accounting attribution | Candidate switch/settlement tests, retained lifecycle probes, canonical unit/browser/PWA lanes | Pass |
| Worker-only route changes; manual priority; offline isolation | Rounds 177–180 independent lifecycle probes, Round 181 manual-priority recovery probe, canonical 451/451 browser lane | Pass |
| Pause, disable, and re-enable preserve paid setup without a second fee | Retained Round 177 lifecycle tests, Round 178 manual-priority journey, canonical unit/browser lanes | Pass |
| Malformed/stale/removed routing and malformed Auto Jobs persistence fail closed without losing the sealed run or stale charges | Round 179 stale-route recovery; Round 180 malformed-accounting regression; Round 181 malformed-rail matrix and corroborated-task boundary; canonical 599/599 unit lane | Pass |
| Compact nested editor; six presets; 44px targets; no fixed-rail overlap at 320/393/large text | Focused 7/7 Chromium journeys and canonical root 451/451 | Pass |
| Existing Worker, save/reload/offline, PWA, navigation, startup, build, and balance boundaries | Canonical setup, balances, build, audit, root Chromium/PWA 451/451, and Pages/offline 2/2 | Pass |
| Parked M7B WebKit/native/performance/commercial evidence | D-044 and development profile output | Explicitly parked; outside this development verification profile |

## Findings

No unresolved candidate defects. The prior V-180-001 malformed-accounting
boundary now preserves unrelated progress, drops only uncorroborated automatic
work, retains manual queue state, disables the optional automation rails, and
resumes manual work after reload. The independent normal, malformed, and
lifecycle probes plus the canonical gate pass.

## Unverified areas

- WebKit parity, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted exact-SHA publication, and commercial
  acceptance remain explicitly parked under D-044.

## Residual risks

- The D-044 commercial/device evidence remains outstanding by policy; it is not
  part of this development candidate gate.
