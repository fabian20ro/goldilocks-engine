# Verification Round 196 — Prestige signal truthfulness

Candidate SHA: `e06d4243fa6801161c60dac72b4d468a9e8c4d75`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before changing any file. It matched the
  supplied candidate SHA.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, `plan.md` §18,
  D-011, D-116, the retained Round-195 PASS report, the Prestige implementation,
  and the candidate tests.
- The verifier added only
  `src/simulation/verifierRound196Prestige.test.ts` and this report.

## Environment and setup

- macOS arm64, repository-pinned Node/npm, Vitest, and Playwright.
- Repository-local npm and Playwright caches were used.
- The candidate tree was clean before verifier artifacts were added.
- The canonical command used scoped host permission for its pinned loopback
  server and browser lane. No application process remained after completion.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD` | PASS; exact candidate `e06d4243fa6801161c60dac72b4d468a9e8c4d75`. |
| `./scripts/agent-status --json` | PASS; clean accepted Round-195 base with this candidate as the unverified descendant. |
| `./node_modules/.bin/vitest run --coverage=false src/simulation/verifierRound196Prestige.test.ts src/simulation/prestige.test.ts src/simulation/verifierRound195Prestige.test.ts` | PASS; 3 files, 18 tests. |
| `E2E_PORT=5462 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/prestige.spec.ts` | PASS; 2/2 portrait tests, including 320px, 393px, enlarged text, reduced motion, reload, and offline context. |
| `npm run format:check -- --ignore-unknown` | PASS. |
| `npm run lint -- --no-warn-ignored` | PASS. |
| `npm run typecheck` | PASS. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-196-final-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5463 ./scripts/verify --profile=development` | PASS; 686 unit tests, all balance lanes, build, production audit, 462/462 Chromium/PWA tests, and 2/2 Pages/offline tests. |

The development profile recorded `m7b-commercial-gate=blocked` under D-044.
This is the explicitly parked WebKit/native/physical commercial lane, not a
candidate defect.

## Independent probes

The verifier probes cover the Rule of Three for this signal seam.

1. Normal state. Credible evidence at exactly 72.0% reports a credible signal.
2. Adversarial boundary. 71.9999% reports 71.9% covered and does not claim
   credibility. Full coverage with `inconclusive`, `at-risk`, or `failed`
   assessment reports that assessment and does not claim credibility.
3. Lifecycle and neighbor state. Mill precision is retained when either paid
   or unpaid Career costs require it, cents remain compact when both values are
   exact cents, failed jobs and reliability incidents each produce the bounded
   Recovery Playbook signal, and the signal function leaves the state unchanged.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Evidence Notebook only calls evidence credible when both private assessment is `credible` and coverage is at least 72% | Independent threshold and assessment probes, candidate unit tests | Pass |
| Coverage display does not round a value below the threshold up to 72% | Independent 71.9999% probe and candidate boundary test | Pass |
| Cost Map displays related paid/unpaid amounts at a shared precision | Independent mill/cents probe and candidate unit tests | Pass |
| Recovery Playbook exposes either failed-job or reliability-incident context | Independent lifecycle neighbor probe and candidate tests | Pass |
| Signals remain contextual and information-only | Pure-function state immutability probe, prior Demand Scout and restart probes | Pass |
| Prestige remains voluntary, bounded, and non-economic | Round-195 independent reset/provenance probes, candidate lifecycle tests | Pass |
| Retained lesson and fresh-run reset persist safely | Round-195 independent reset/restore probes and 462-test browser/PWA lane | Pass |
| 320px/393px, large text, reduced motion, reload, offline, and no-scroll presentation | Focused Prestige Playwright and canonical root/Pages lanes | Pass |
| Existing balances, build, audit, and catalog remain valid | Canonical development profile and catalog validation | Pass |

## Findings

No unresolved candidate defects.

## Unverified areas

- WebKit parity, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted exact-SHA publication, and commercial
  acceptance remain parked under D-044.

## Residual risks

- The production bundle continues to emit Vite's existing large-chunk advisory.
- npm advisory data and browser/runtime versions are time-sensitive.
- The local offline single-player threat boundary permits a deliberate coherent
  rewrite of every saved field and its integrity seal, as recorded by D-109.
