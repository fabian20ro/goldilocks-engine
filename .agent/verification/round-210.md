# Verification Round 210 — Research Teams typed settlement provenance

Candidate SHA: `0ebb1c58b6d220852ef4108f97d8242be40b5ffa`

VERDICT: BLOCKED

## Scope and authority

- Captured `git rev-parse HEAD` before verifier edits. It matched the supplied
  candidate exactly; the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status --json`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, the full relevant plan/decision/archive
  route, D-127–D-131, and immutable rounds 206–209.
- The checklist covers real Lab pipeline settlement provenance, typed outcome
  replay, strict ordering and `lastRunTick` reconciliation, malformed optional
  rail recovery, stage-history replay, duplicate/wrong-lane boundaries, the
  compact Research Teams portrait UI, and regression setup.
- Added only the verifier-owned test
  `src/simulation/verifierRound210ResearchTeams.test.ts`; no production code
  was changed.

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`.
- Node `v26.8.1`; npm `11.19.0`; Playwright `1.61.1`.
- Candidate browser setup uses repository-local npm and Playwright caches under
  `.cache/`.
- The first Playwright launch was denied at the loopback boundary with
  `EPERM`; the same pinned command was rerun with scoped host permission and
  completed with no leftover server process.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `./scripts/agent-status --json` | Candidate matched; status parsed cleanly; initial worktree clean. |
| `npm exec vitest run --coverage=false src/simulation/labMegaprojects.test.ts src/simulation/verifierRound209ResearchTeams.test.ts src/simulation/verifierRound210ResearchTeams.test.ts src/simulation/laboratory.test.ts` | 4 files; 41 tests passed. |
| `E2E_PORT=5510 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/laboratory.spec.ts tests/e2e/round-206-research-teams.spec.ts tests/e2e/round-207-research-teams.spec.ts tests/e2e/round-208-research-teams.spec.ts --config=playwright.config.ts` | 11/11 pinned Chromium tests passed at 320px, 393px, and enlarged text; team, active, choice, completion, Info, blocker, and persistence paths passed. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-210-final-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5511 ./scripts/verify --profile=development` | Catalog, setup, format, lint, and typecheck passed. Unit lane stopped at 138 files: 743/747 tests passed; four long deterministic sweep/property tests timed out under the canonical worker configuration. Later canonical lanes were not reached. |
| `npm exec vitest run --coverage=false src/simulation/engine.test.ts src/simulation/evaluationReplay.test.ts src/simulation/careerBalance.test.ts src/simulation/verifierRound031.test.ts` | 4 files; 74/74 tests passed without coverage. |
| `./node_modules/.bin/vitest run --coverage --maxWorkers=1` | 138/138 files; 747/747 tests passed; coverage thresholds passed. This isolated the canonical failure to the default worker/resource timing, but is not a substitute for the canonical command. |
| `git diff --check` | Passed. |

The four canonical timeouts were `careerBalance.test.ts` (5-second test
budget), `engine.test.ts` (5-second budget), `evaluationReplay.test.ts`
(20-second budget), and `verifierRound031.test.ts` (20-second budget). They
showed no assertion failure; the same full suite passed with a serialized
coverage worker. The required canonical gate therefore remains incomplete.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-127: finite Research Teams projects use real Lab pipeline settlements, preserve team fit, choices, rewards, and existing Lab prerequisites | Existing Lab/Research Teams suites, independent Round-210 simulation tests, and 11 pinned browser tests | Met on focused exercised paths; broad canonical gate blocked. |
| D-129: credited keys replay stage order, preserve failed traces, and remain unique/ordered | Existing Lab megaproject suite plus independent wrong-lane, mixed-outcome, duplicate, and rollback probes | Met on exercised paths. |
| D-130: keys reconcile with real lane counters, `lastRunTick`, and aggregate accounting | Round-208/209 regressions plus independent Round-210 mixed success/failure and wrong-lane probes | Met on exercised paths. |
| D-131: every settlement has typed sequence/outcome/start/finish evidence; contradictory, out-of-order, duplicate, and stale-last-tick evidence resets only the optional rail | Independent Round-210 six-test suite; candidate typed-settlement tests | Met on focused restore/runtime paths. |
| D-128: malformed optional rail fails closed without damaging surrounding Lab state | Existing rounds 206–209 plus independent Round-210 malformed-history tests | Met on exercised paths. |
| Research Teams portrait presentation and lifecycle | 11/11 pinned Chromium tests at 320/393 and enlarged text, including Info geometry and player choice/pause/resume | Met on exercised paths. |
| Existing cross-milestone unit, balance, build, audit, root browser/PWA, and Pages lanes | Canonical gate stopped in unit before later lanes | Unverified by the canonical profile. |
| Reproducible setup and startup | Repository-local setup, pinned Playwright startup, scoped loopback retry, clean process teardown | Met for focused lanes; canonical gate remains blocked by timing infrastructure. |

## Rule-of-Three evidence

1. **Normal** — Mixed failed/successful settlements on one lane retain the
   exact successful stage credit; focused Lab and browser suites cover normal
   queue/tick, team, choice, pause/resume, completion, and reward behavior.
2. **Boundary** — Wrong-lane credit, contradictory outcome, out-of-order and
   duplicate settlement sequences, and `lastRunTick` mismatch reset the
   optional rail during sealed restore.
3. **Lifecycle** — Typed settlement evidence survives serialization/restore;
   portrait browser flows cover reload/persistence, touch-sized controls, Info,
   and enlarged text. The full canonical lifecycle could not proceed past the
   worker-sensitive unit lane.

## Findings

No correctable candidate defect was observed. The required canonical
development gate is blocked by four resource-sensitive test timeouts under its
default worker configuration; the same 747-test coverage suite passes with one
serialized worker, so this is not reported as an implementation FAIL.

## Unverified areas

- The canonical development command did not reach balance, build, production
  audit, full root browser/PWA, or Pages/offline lanes after the unit timeout.
- WebKit, native VoiceOver/TalkBack, physical-device performance, and the
  parked M7B commercial gate remain outside this development candidate under
  D-044.

## Residual risks

- A fresh verification attempt on a stable host or with the repository's
  canonical worker resources is required before acceptance can be decided.
- Vite retains its existing large-chunk advisory during builds.
- The offline single-player threat boundary recorded by D-109 remains in
  force; no cloud/account surface is introduced by this candidate.
