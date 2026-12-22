# Verification Round 197 — Laboratory Visual Hub

Candidate SHA: `2b21e42fd99a4be0a97c0cc3c479887771e3fc44`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before changing any file. It matched the
  supplied candidate SHA.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, `plan.md` §§20 and
  27, D-040, D-045, D-117, the Round-196 PASS report, `src/ui/LaboratoryView.tsx`,
  `src/ui/styles.css`, and the candidate browser coverage.
- Added only the verifier probe
  `tests/e2e/verifier-round-197-laboratory-hub.spec.ts`, this immutable report,
  and its catalog entry.

## Environment and setup

- macOS arm64, Node `v26.8.1`, npm `11.19.0`.
- Repository-pinned Vitest and Playwright with repository-local caches.
- Candidate worktree was clean before verifier artifacts were added.
- Focused browser runs started and cleaned the repository-managed Vite server.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD` | PASS; exact candidate `2b21e42fd99a4be0a97c0cc3c479887771e3fc44`. |
| `./scripts/agent-status --json` | PASS; current head is the unverified descendant of accepted Round 196. |
| `npm run test:e2e -- tests/e2e/round-197-laboratory-hub.spec.ts` | PASS; candidate locked/active journeys 2/2 at 393px and 320px with enlarged text. |
| `npm run test:e2e -- tests/e2e/verifier-round-197-laboratory-hub.spec.ts` | FAIL; independent large-text geometry probe 1/2. Selection persistence probe passed. |
| `npx vitest run --coverage=false src/simulation/laboratory.test.ts` | PASS; 10/10. |
| `npm run typecheck` | PASS. |
| `npm run lint -- --no-warn-ignored` | PASS. |
| `npm run format:check -- --ignore-unknown` | PASS after formatting the verifier probe. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-197-final-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5447 ./scripts/verify --profile=development` | STOPPED at format because the newly added verifier probe had not yet been formatted. This gate is stale after the test-only formatting fix and was not rerun under the one-final-gate rule. |

The candidate's existing focused browser tests, unit tests, typecheck, and lint
passed. The canonical gate did not reach its later lanes because the verifier
probe itself stopped it at formatting before the probe could run in that lane.

## Independent probes

The verifier probes cover the visual hub Rule of Three.

1. Normal state. An unlocked lab shows the room, owned Bench Node, available
   stations, and direct station selection without changing the saved lab state.
2. Boundary state. At 320 CSS pixels with 32px root text, all five station
   buttons remain within the scene and the page has no horizontal overflow.
   Their hit targets must remain distinct so direct tapping cannot select an
   adjacent station.
3. Lifecycle/neighbor state. Selecting Evidence Rig leaves the durable save
   untouched until an explicit acquire or assignment command.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-117 derives room, station, activity, and owned state from durable Laboratory state | Candidate implementation, candidate 2/2 browser journey, laboratory unit suite 10/10 | Pass on exercised paths |
| D-117 station tap/keyboard inspection exposes explicit existing commands without implicit spending or assignment | Independent selection persistence probe 1/1; candidate interaction coverage | Pass |
| D-117 locked and active room states remain visible at portrait widths | Candidate Playwright 2/2 at 393px and 320px; independent setup | Pass |
| D-117 enlarged text keeps direct station targets distinct and inspectable | Independent geometry probe at 320px/32px | **Fail** |
| M7C-DENSITY-001 preserves portrait/text-scale interaction without ambiguous hit targets | Independent geometry probe and screenshot evidence | **Fail** |
| Existing Lab simulation behavior remains intact | `laboratory.test.ts` 10/10, typecheck, lint | Pass on exercised paths |

## Findings

### V-197-001 — Laboratory station hit targets overlap at enlarged text

- Severity: High
- Related requirements: D-117 presentation/evidence boundary and
  M7C-DENSITY-001.
- Expected behavior: At 320px and enlarged text, each visible station remains a
  distinct, usable hit target. Direct station inspection must have unambiguous
  pointer and keyboard focus behavior without a new scroll surface.
- Actual behavior: With `document.documentElement.style.fontSize = "32px"`,
  all five station buttons overlap. The Bench Node box is 238.5px wide and
  overlaps every other station. The remaining station boxes also overlap one
  another. The page has `scrollWidth=320`, so the defect is ambiguous hit
  testing and visual legibility rather than horizontal overflow.
- Exact reproduction: Run
  `npm run test:e2e -- tests/e2e/verifier-round-197-laboratory-hub.spec.ts`.
  The first test prints the measured boxes and fails on the `overlaps` array.
- Concrete evidence: At 320px/32px, scene bounds are approximately
  `left=19.39 right=300.61`, while measured station intersections include
  Bench Node with all four other stations, Parallel Rack with Evidence Rig,
  Archive Node, and Enterprise Node, and Evidence Rig with Archive Node and
  Enterprise Node. The candidate screenshot is
  `output/playwright/round-197/lab-active-320-large.png`.
- Blocks PASS: Yes. This violates the explicit enlarged-text direct-inspection
  contract and makes the new primary interaction ambiguous on a supported
  portrait configuration.

## Unverified areas

- The canonical development gate did not progress beyond format because of the
  initially unformatted verifier probe. Its later unit, balance, build, audit,
  full browser, and Pages/offline lanes were not rerun in this verifier turn.
- WebKit parity, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted exact-SHA publication, and commercial
  acceptance remain parked under D-044.

## Residual risks

- The candidate's visual station layout uses absolute hotspot positions and
  rem-sized boxes. Any future text-scale or narrow-width change should retain
  the independent non-overlap check.
- The production bundle emits the existing large-chunk advisory. This did not
  determine the finding.
- npm advisory data and browser/runtime versions are time-sensitive.
