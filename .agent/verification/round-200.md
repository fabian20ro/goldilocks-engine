# Verification round 200 — Laboratory room accessible naming and lifecycle

Candidate SHA: `6c4372409238e14f2c25b01d2da7da13151bc6f8`

Environment: macOS workspace, repository-pinned Node/npm, repository-local npm
and Playwright caches, pinned Chromium, deterministic loopback Playwright
server.

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before adding verifier artifacts. It matched the
  supplied candidate SHA.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the catalog, plan
  Laboratory requirements, D-040, D-117–D-119, Round-199, and the Laboratory
  implementation and regression suites.
- The candidate repairs the Round-199 accessible-name finding by allowing an
  explicit `SurfacePager` page label. The Laboratory room now exposes `Lab
  room` through visible text, title, data surface metadata, and ARIA.

## Commands and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD` | PASS; exact candidate `6c4372409238e14f2c25b01d2da7da13151bc6f8`. |
| `./scripts/agent-status` | PASS; routing state parsed and candidate was the unverified descendant of the Round-196 PASS. |
| `E2E_PORT=5470 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-199-laboratory-hub.spec.ts tests/e2e/verifier-round-198-laboratory-hub.spec.ts tests/e2e/round-197-laboratory-hub.spec.ts tests/e2e/laboratory.spec.ts` | Initial sandbox loopback launch received `EPERM`. Scoped host-permission rerun passed 9/9. |
| `npm run format:check -- --ignore-unknown && npm run lint -- --no-warn-ignored && npm run typecheck && npx vitest run --coverage=false src/simulation/laboratory.test.ts` | PASS; formatting, lint, typecheck, and 10 Laboratory unit tests. |
| `E2E_PORT=5471 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-200-laboratory-hub.spec.ts tests/e2e/verifier-round-199-laboratory-hub.spec.ts tests/e2e/verifier-round-198-laboratory-hub.spec.ts tests/e2e/round-197-laboratory-hub.spec.ts` | PASS; 10/10 focused tests. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-200-final-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5472 ./scripts/verify --profile=development` | PASS; catalog, setup, format, lint, typecheck, 686 unit tests, balances, build, production audit, 474/474 root Chromium/PWA tests, and 2/2 Pages/offline tests. |

The development profile recorded the WebKit/native/physical commercial lane as
blocked under D-044, as required by the repository contract. The production
audit reported zero vulnerabilities.

## Independent Rule-of-Three probes

1. Normal state. At 320px, the Lab room tab has one accessible name, `Lab room`,
   and all five physical station buttons remain selectable. Selecting an
   available station opens its inspector and does not change saved money or
   ownership until the explicit acquire action is pressed.
2. Boundary state. At 320px with 200% text, station hit targets are at least
   44px, do not intersect, and the document has no horizontal overflow. The
   generic `Laboratory section 2` accessible name is absent. Existing locked,
   Info, reward-lock, and large-text probes passed.
3. Lifecycle neighbor. Active and selected laboratory states, reduced motion,
   direct assignment, reload-compatible saved fixtures, short portrait height,
   and multiple free pipelines passed through the focused and canonical browser
   lanes. No page errors were observed by the independent probe.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-117 room derives station, ownership, activity, and collaborator state from the durable Laboratory state | Round-197/198 focused journeys and canonical root browser lane | Pass |
| D-117 direct station selection uses existing acquire and assignment commands | Independent explicit-acquire probe and Round-197/198 suites | Pass |
| D-118 distinct illustrated hardware and truthful locked/available/active states | Round-197/198/199 focused journeys, screenshots, canonical root browser lane | Pass |
| D-119 Info and actions stay inside the fixed deck at supported portraits and enlarged text | Independent geometry probe, Round-198 Info test, compact-surface regression, canonical browser lane | Pass |
| D-119 Laboratory room exposes a meaningful accessible navigation label | Independent 320px/large-text probe, Round-199 probe, canonical browser lane | Pass |
| M7C portrait, reduced-motion, touch/keyboard, reload/offline, and navigation regression | Canonical 474-test Chromium/PWA lane and 2-test Pages/offline lane | Pass |
| Existing simulation, accounting, build, and balance contracts remain intact | 686 unit tests, all balance lanes, build, audit, lint, typecheck | Pass |

## Findings

No unresolved candidate defects.

## Unverified areas

- WebKit parity, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted exact-SHA publication, and commercial
  acceptance remain parked under D-044.

## Residual risks

- The production bundle continues to emit Vite's existing large-chunk advisory.
- npm advisory data and browser/runtime versions are time-sensitive.
- The offline single-player threat boundary recorded by D-109 remains in force.
