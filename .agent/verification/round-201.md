# Verification round 201 — Infrastructure Management

Candidate SHA: `e62657dbcd55c68ccdf3b1dca10deb1869356e5b`

Environment: macOS workspace, repository-pinned Node/npm, repository-local npm
and Playwright caches, pinned Chromium, deterministic loopback Playwright
server.

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before adding verifier artifacts. It matched the
  supplied candidate SHA.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the verification
  catalog, `plan.md` Laboratory requirements, D-040, D-117–D-122, Round-200,
  the candidate handoff, and the Laboratory implementation and regression
  suites.
- The candidate adds optional power, cooling, and space infrastructure with
  paid tiers and a staggered no-spend mode.

## Commands and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD` | PASS; exact candidate `e62657dbcd55c68ccdf3b1dca10deb1869356e5b`. |
| `./scripts/agent-status` | PASS; routing state parsed and candidate was an unverified descendant of Round-200 PASS. |
| `npx vitest run --coverage=false src/simulation/verifierRound201Infrastructure.test.ts src/simulation/laboratory.test.ts src/simulation/longProjects.test.ts` | PASS; 25/25 tests. |
| `E2E_PORT=5521 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-201-infrastructure.spec.ts` | PASS after scoped host-permission rerun; 2/2 tests at 393px and 320px enlarged text. The sandboxed launch first received loopback `EPERM`. |
| `E2E_PORT=5522 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/laboratory.spec.ts tests/e2e/round-197-laboratory-hub.spec.ts tests/e2e/compact-surfaces.spec.ts` | FAIL; 12/17 passed, 5 regressions. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-201-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5523 ./scripts/verify --profile=development` | STOPPED at format because the verifier regression test was initially unformatted. It reached catalog and setup only. The test was formatted afterward, so this canonical result is stale and was not rerun in this verifier turn. |
| `npx vitest run --coverage=false src/simulation/verifierRound201Infrastructure.test.ts src/simulation/laboratory.test.ts src/simulation/longProjects.test.ts && npm run format:check -- --ignore-unknown` | PASS after formatting verifier artifacts; 25/25 tests and formatting passed. |

The focused browser lane showed no application process remaining. The existing
regression run is the decisive evidence for the candidate defects below.

## Independent Rule-of-Three probes

1. Normal state. Each infrastructure tier charges its authored amount once,
   reload retains the tier and cumulative investment, and staggered mode changes
   power/thermal demand without spending. The independent unit probes passed.
2. Boundary state. A sealed infrastructure object with forged tier,
   zero investment, and a future action tick loses only the optional
   infrastructure field during restore. Active Laboratory pipelines and cash
   remain intact. The independent unit probes passed.
3. Lifecycle and neighboring UI state. Existing Lab portrait and compact-deck
   regressions fail after the new capacity/panel surface is present. The locked
   Laboratory page overflows its fixed command deck, and established Lab room
   fixtures cannot reach their expected explicit acquisition action.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-122 power, cooling, and space metrics derive from machines and active lanes | Independent unit probes and focused Infrastructure browser lane | Pass on focused paths |
| D-122 paid tiers use exact escalating accounting and no-spend staggered fallback | Independent unit probes, focused Infrastructure browser lane | Pass on focused paths |
| D-122 malformed optional infrastructure recovers locally | Independent malformed-save probe | Pass |
| D-122 full-rack machine/pipeline denial and Enterprise reward boundary | Candidate focused Infrastructure browser assertions | Pass on covered paths |
| D-122 / D-045 compact portrait surface | Focused 320px/393px Infrastructure tests pass, but existing compact-deck regression fails on locked Lab page | **Fail** |
| D-117/D-120 existing Lab room remains actionable after infrastructure capacity rules | Existing Lab Visual Hub suite fails three explicit-acquisition tests in the full-rack fixture | **Fail** |
| Existing Lab lifecycle, balance, build, and PWA contracts | Canonical gate did not reach these lanes. Focused simulation and browser checks only | Unverified beyond focused evidence |

## Findings

### V-201-001 — Infrastructure candidate introduces vertical overflow in the locked Laboratory deck

- Severity: High
- Related requirements: D-045/M7C-DENSITY-001 and D-122 presentation boundary.
- Expected behavior: The fixed command deck remains free of vertical scrolling at
  320px and 393px, including the locked Laboratory state.
- Actual behavior: The existing compact-surface test reports
  `scrollHeight - clientHeight = 37` at both 320px and 393px while visiting
  the locked Laboratory page. The command deck therefore has hidden content
  below its viewport.
- Exact reproduction:

  ```sh
  E2E_PORT=5522 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
    npm run test:e2e -- tests/e2e/compact-surfaces.spec.ts
  ```

  The failing test is `all destinations keep vertical scrolling out of the
  command deck`, at both representative widths. The captured 320px screenshot
  is `test-results/compact-surfaces-all-desti-fc7f7-f-the-command-deck-at-320px/test-failed-1.png`.
- Concrete evidence: The assertion expected zero vertical overflow and received
  37 pixels at both widths.
- Blocks PASS: Yes. This violates the existing fixed-deck portrait contract.

### V-201-002 — Existing Laboratory hub acquisition journeys regress under the new capacity guard

- Severity: High
- Related requirements: D-117 direct station interaction, D-122 space
  constraint integration, and the existing Laboratory browser contract.
- Expected behavior: The established Lab room journey remains actionable under
  its seeded state, or its fixture is updated as part of the candidate to
  provide the infrastructure headroom required by the new product rule.
- Actual behavior: Three existing Lab Visual Hub tests cannot find the explicit
  `Acquire station` button after selecting the available Parallel Rack. The
  candidate reports the new `Need floor space` state because the fixture has
  3.0/3.0 slots already used. The new full-rack rule is visible, but the
  accepted regression suite is left failing.
- Exact reproduction:

  ```sh
  E2E_PORT=5522 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
    npm run test:e2e -- tests/e2e/round-197-laboratory-hub.spec.ts
  ```

  Failing tests are `laboratory hub reflects locked and active equipment
  states`, `laboratory hub stays within portrait bounds and exposes direct
  assignment`, and `laboratory inspector remains reachable above the nav on a
  short portrait`.
- Concrete evidence: The locator `getByRole('button', { name: /Acquire station/ })`
  is absent in all three journeys. The focused Infrastructure suite separately
  confirms the new full-rack denial behavior.
- Blocks PASS: Yes. The canonical browser contract is red on an existing Lab
  destination after this candidate.

## Unverified areas

- Because the canonical command stopped at format on a verifier-authored test,
  it did not reach balance, build, production audit, the full root browser lane,
  or Pages/offline. The implementation candidate's own partial gate also
  stopped during progression balance. Focused simulation and browser lanes are
  reported above.
- WebKit parity, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, and commercial acceptance remain parked under
  D-044.

## Residual risks

- The infrastructure model is deterministic and bounded, not a physical
  electrical simulation. That is consistent with D-122, but the overflow and
  regression failures must be repaired before acceptance.
- The production bundle emits Vite's existing large-chunk advisory.
- npm advisory data and browser/runtime versions are time-sensitive.
- The offline single-player threat boundary recorded by D-109 remains in force.
