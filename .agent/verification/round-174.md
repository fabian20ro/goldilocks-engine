# Round 174 independent verification

Candidate SHA: `5c52b125d6a9904dcd23f0f62f08641882d9344d`

VERDICT: PASS

## Environment and setup

- macOS workspace; repository-pinned Node/npm, Vitest, and Playwright.
- Playwright browsers and npm cache used from ignored repository-local
  directories.
- `git rev-parse HEAD` was captured before verifier changes and matched the
  Orchestrator-supplied candidate SHA exactly.
- Candidate worktree was clean at capture. Verifier added only the independent
  long-project test and this immutable report.
- `./scripts/agent-status --json` parsed successfully.
- Development verification explicitly records the M7B commercial gate as
  parked under D-044; this round evaluates the locally testable candidate.

## Commands executed and results

- `git rev-parse HEAD`; `git status --short`; `./scripts/agent-status --json` —
  exact SHA matched, status parsed, and candidate was clean before verifier
  artifacts.
- Focused existing suite covering long projects, Lab gating, Career UI,
  reward-module inventory, Research, save recovery/fixtures, closed-world
  recovery, and Worker protocol — 9 files, 89/89 passed.
- `npx vitest run --coverage=false
  src/simulation/verifier-round-174-long-projects.test.ts` — 4/4 independent
  adversarial tests passed.
- `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test
  tests/e2e/round-174-long-projects.spec.ts --config=playwright.config.ts
  --reporter=line` — 3/3 passed at 320×693, 393×742, and enlarged text.
- Read-only old-save migration probe with repository-pinned `tsx` — after the
  sandbox-denied IPC attempt was rerun with approved host permission, a sealed
  save with `longProjects` removed restored to four default records, recorded
  `schema-v7-long-projects-added`, and passed structural validation.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-174-final-verifier
  npm_config_cache="$PWD/.cache/npm"
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5331
  ./scripts/verify --profile=development` — passed catalog/setup/format/lint/
  typecheck, 100 unit files and 549 tests, all deterministic balance lanes,
  build, production audit, 441 root browser/PWA tests, and 2 Pages/offline
  tests. The evidence is in `.cache/verification/round-174-final-verifier/`.
- `git diff --check` — passed.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Four optional relationship-led commitments; one active project; authored gameplay prerequisites | `longProjects.test.ts`, focused unit suite, Round 174 browser seed/locked-state checks | Pass |
| Immediate upfront cost, matching route-specific evening credit, mid-course choice, explicit finish, and no preview/idle/wrong-route/duplicate progression | Existing long-project lifecycle tests plus independent verifier test covering preview, pause, wrong route, duplicate evening, reset, and explicit finish | Pass |
| Six reward-only modules; no ordinary-shop purchase; distinct branch rewards; no automatic install, queue, run, or hidden spend | Long-project reward tests, independent project-only shop probe, canonical unit and browser lanes | Pass |
| Enterprise branches: fourth capacity or Enterprise Node; continuity requires capacity and a separately assigned machine for four concurrent lanes | Existing Lab/long-project concurrency test and full laboratory balance lane | Pass |
| Optional schema-7 state, deterministic restore, stale/malformed pointer and reward/cost rejection, and fail-closed provenance | Independent malformed-state tests, old-save migration probe, save recovery/fixture suites, canonical unit lane | Pass |
| Career-only entry; compact Plan/Long-project overlay; portraits, route-coded nights, locked/choice/finish states, Info and explicit Load action | Round 174 Playwright flow and screenshots | Pass |
| Portrait geometry at 320/393, enlarged text, fixed navigation, no horizontal overflow or panel overlap | Independent Playwright geometry assertions at 320×693, 393×742, and 20px root text | Pass |
| Existing Worker, save/offline, PWA, navigation, and Lab regressions | Canonical development gate: 549 unit tests, 441 root browser/PWA tests, 2 Pages/offline tests | Pass |
| M7B WebKit/native/performance/commercial release evidence | D-044 | Parked; outside the development profile and not relabeled as local evidence |

## Findings

No unresolved implementation findings. Normal valid flow, malformed/recovery
boundary, and lifecycle/cross-feature neighbors all passed.

## Unverified areas

- WebKit parity, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, and hosted deployment remain the explicitly
  parked M7B commercial gate under D-044.

## Residual risks

- This candidate has local development evidence only; it is not a deployment
  receipt and has not closed the parked commercial gate.
