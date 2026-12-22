# Verification Round 195 — Prestige

Candidate SHA: `307ddbea869cc05651a08dc819d41664ac7c5787`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before changing any file. It matched the
  supplied candidate SHA.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, `plan.md` §18,
  D-011, D-116, the Prestige implementation, its tests, and the retained
  replay/save/offline browser probes.
- The verifier added only
  `src/simulation/verifierRound195Prestige.test.ts` and this report.

## Environment and setup

- macOS arm64, Node/npm from the repository environment.
- Repository-local npm and Playwright caches were used.
- The first unprivileged focused browser launch was denied loopback binding
  (`EPERM`). The same pinned command passed after scoped host permission.
- The candidate tree was clean before verifier artifacts were added. It is
  clean after the verification commit.

## Commands executed and results

| Command | Result |
| --- | --- |
| `./scripts/agent-status` | PASS; candidate identified as the fresh Round-195 verification target. |
| `./node_modules/.bin/vitest run --coverage=false src/simulation/verifierRound195Prestige.test.ts src/simulation/prestige.test.ts` | PASS; 2 files, 11 tests. Independent probes cover unearned-lesson rejection, full run reset with meta preservation, malformed optional-rail recovery, and core metadata retention. |
| `E2E_PORT=5447 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/prestige.spec.ts` | PASS; 2/2 at 393px and 320px with 200% text, reduced motion, reload, and offline context. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-195-final-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5448 ./scripts/verify --profile=development` | Catalog/setup/format/lint/typecheck, 679 unit tests, balances, build, and production audit passed. The root lane reached 461/462 before one timing-sensitive archived offline-policy assertion stopped the wrapper. |
| `E2E_PORT=5450 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e` | PASS on the immediate full-lane rerun; 462/462 Chromium/PWA tests. The archived assertion that stopped the wrapper passed in this clean rerun. |
| `E2E_PORT=5451 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages` | PASS; 2/2 Pages/offline tests. |

The one failed execution in the wrapper was an isolated archived test timing
flake. Its exact focused rerun passed, and the complete 462-test root lane
passed immediately afterward. No candidate behavior defect remained
reproducible.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Prestige is voluntary and visibly gated by meaningful Bedroom Developer progress | Independent state fixture, implementation inspection, Career and Run Ending UI, canonical unit/browser lanes | Pass |
| One earned lesson can be selected and explicitly confirmed or cancelled | Prestige unit tests and 2-test portrait Playwright flow | Pass |
| Lessons are contextual and information-only, with no flat economic or production bonus | Demand Scout quote comparison, lesson signal implementation, full unit/balance lanes | Pass |
| Prestige resets money, equipment, pipeline, queues, active work, automation, Career/Research/Lab, opportunities, evaluation, and away-time | Independent reset probe plus candidate lifecycle test | Pass |
| Completed ending/diagnostic history, replay count, earned lessons, and selected lesson persist | Independent reset/restore probe and candidate persistence tests | Pass |
| Malformed optional Prestige data resets only that rail and preserves core state | Independent malformed-rail probe, candidate recovery test, full restore/browser lanes | Pass |
| Repeated commands, reload, offline, 320px, 393px, large text, reduced motion, and no-scroll presentation | Candidate Playwright flow, independent browser lane, canonical 462-test root lane | Pass |
| Existing balances, build, production audit, Pages/offline and verification catalog | Canonical pre-browser lanes, full root rerun, Pages/offline rerun, catalog validation | Pass |
| M7B native/WebKit/physical commercial evidence | D-044 | Explicitly parked outside the development profile |

## Findings

No unresolved candidate defects. The wrapper's single archived browser timeout
was not reproducible in the focused or immediate full-lane rerun and is retained
as a transient execution risk in the evidence above.

## Unverified areas

- WebKit parity, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted exact-SHA publication, and commercial
  acceptance remain parked under D-044.

## Residual risks

- The production bundle continues to emit Vite's existing large-chunk advisory.
- npm advisory data and browser/runtime versions are time-sensitive.
- The local offline single-player threat boundary permits a deliberate coherent
  rewrite of every saved field and its integrity seal, as recorded by D-109.
