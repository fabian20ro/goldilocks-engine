# Verification Round 147 — compact personal-goal route repair

Candidate SHA: `8ebff469e80118d6a681b6300f6df9ee547484db`

VERDICT: FAIL

## Environment and setup

- Captured `git rev-parse HEAD` before changing any file. It matched the
  supplied candidate SHA.
- Worktree was clean at candidate capture.
- macOS workspace, Node `v26.8.1`, npm `11.19.0`, repository-local Playwright
  cache, pinned Chromium.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, `plan.md`, D-050,
  D-081, and the Round 146 immutable report.

## Commands and results

| Command | Result |
| --- | --- |
| `npm run format:check` | PASS |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npx vitest run --coverage=false src/ui/personalGoals.test.ts src/ui/investmentFocus.test.ts src/ui/commandDeck.test.tsx` | PASS — 12 tests |
| `E2E_PORT=4917 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-146-personal-goals.spec.ts tests/e2e/verifier-round-146-personal-goal-boundaries.spec.ts --reporter=line` | PASS — 7 tests |
| Independent `verifier-round-147-personal-goal-boundaries.spec.ts` | PASS — 3 tests |
| `./scripts/verify --profile=development` | FAIL in root browser/PWA — 388 passed, 18 failed; catalog, setup, format, lint, typecheck, 438 unit tests, balances, build, and production audit passed |
| Focused retained fixed-deck probe `verifier-round-133-independent.spec.ts --grep "one info trigger"` | FAIL — 320px case, PASS — 393px normal case |

The first canonical attempt stopped at formatting because the verifier probe
needed Prettier formatting. The probe was formatted and the canonical command
was rerun. The result above is from that corrected full run.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-050 keeps exactly two coarse investment-focus choices and the existing Upgrades route | `verifier-round-147-personal-goal-boundaries.spec.ts`, 5 pager tabs and focus panel | PASS in focused probe |
| D-081 goal selection, change, clear, malformed preference, save isolation, reload | Round 146 candidate suite plus independent 3-test probe | PASS in focused probes |
| D-081 goal reused across Build, Jobs, Upgrades, and return preview | Round 146 focused suite | PASS in focused probes |
| Fixed-deck reachability at 320/393 and 200% text | Canonical root browser/PWA and retained independent fixed-deck probes | FAIL |
| Build, unit, balance, production package, and offline lanes | Canonical development run | PASS |

## Findings

### V-147-001 — High — Personal-goal focus controls fall below the fixed navigation

- Related requirements: D-050, D-081, D-045 fixed-deck portrait contract.
- Expected behavior: Embedding the personal-goal selector inside the existing
  investment-focus page must preserve the fixed command deck. Every visible
  actionable control must remain inside the app region, above bottom navigation,
  at 320×693 and enlarged text.
- Actual behavior: The two investment-focus cards still render `Focus this goal`
  controls after the compact personal-goal panel. At 320×693 the controls end at
  `bottom=671.609375` while the fixed navigation begins at
  `navTop=619.21875`. One control is covered by navigation and the other is
  outside the app region. The document has no horizontal overflow, so this is a
  vertical fixed-deck failure.
- Reproduction:
  1. Start the repository with the pinned Playwright setup.
  2. Run `E2E_PORT=4920 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-133-independent.spec.ts --grep "one info trigger" --reporter=line`.
  3. Observe the 320px failure for `Upgrades normal 320`.
  4. The canonical run reproduces the same seam across `compact-surfaces`,
     Round 123, verifier rounds 121–128, and Round 133 fixed-deck tests. The
     canonical evidence records 18 browser failures, including the controls
     named `Focus this goal`.
- Concrete evidence: canonical log `.cache/verification/round-147-final/root-browser-pwa.log`,
  focused trace under `test-results/verifier-round-133-indepen-2426a-o-clipped-controls-at-320px/`.
- Blocks acceptance: Yes. Existing fixed-deck and D-050 interaction contracts
  regress when the personal-goal UI is present.

## Unverified areas

- Full-release M7B WebKit parity, native VoiceOver/TalkBack, physical mobile
  performance, memory, battery, and thermal evidence remain parked under D-044.
- The canonical root lane stopped after the fixed-deck failures, so later
  root-browser cases in that invocation were not accepted as complete evidence.

## Residual risks

- The personal-goal projection and persistence logic passed focused checks, but
  the candidate cannot be accepted until the embedded investment-focus controls
  fit the fixed deck at the supported portrait and text-scale boundaries.
- The production bundle retains Vite's existing large-chunk advisory.
