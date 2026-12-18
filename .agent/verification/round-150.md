# Verification Round 150 — Career strategy outcome board

Candidate SHA: `70385c86825db9979f8c238ae501bfe1524a9f7b`

VERDICT: PASS

## Environment and setup

- Captured `git rev-parse HEAD` before any verifier file change; it matched the
  supplied candidate SHA exactly. The initial worktree was clean.
- macOS workspace; Node `v26.8.1`; npm `11.19.0`; repository-local npm and
  Playwright caches; pinned Chromium.
- `./scripts/agent-status --json` succeeded before verification. Read
  `AGENTS.md`, the verifier role, `CURRENT_SCOPE.md`, `INDEX.md`, the complete
  D-082/D-083 decisions, the relevant `plan.md` sections, and the cited Career
  reports and regression probes.
- The candidate changes no engine, Worker, save-schema, PWA, or navigation
  implementation. Its production scope is the Career strategy presentation and
  its scoped layout repair.

## Commands executed and results

| Command | Result |
| --- | --- |
| `./scripts/agent-status --json` | PASS; live Git/report metadata parsed cleanly. |
| `npm run format:check && npm run lint && npm run typecheck && npx vitest run --coverage=false src/ui/careerStrategies.test.ts src/ui/careerView.test.tsx` | PASS; formatting, lint, typecheck, and 12 focused unit/UI tests. |
| `E2E_PORT=4950 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-149-career-strategies.spec.ts tests/e2e/verifier-round-149-adversarial.spec.ts tests/e2e/round-150-career-strategies.spec.ts` | PASS; 8/8 focused candidate and independent Career tests after the required loopback-permission rerun. The initial sandboxed launch was denied `EPERM` before startup. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-150-verifier-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4951 ./scripts/verify --profile=development` | Static, setup, format, lint, typecheck, 86 unit files/442 tests, all balance lanes, build, and production audit passed. Root browser reached 413 passing tests before one retained PWA context-race failure at `pwa-update.spec.ts:858`; the lane stopped before its final two tests. |
| `E2E_PORT=4952 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/pwa-update.spec.ts --grep "root B activation never evicts" --reporter=line` | PASS; the exact canonical failure reproduced 1/1 in isolation. |
| `E2E_PORT=4953 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- --reporter=line` | 415/416 passed; one different retained PWA context-destruction race at `pwa-update.spec.ts:905`; all Career and strategy tests passed. |
| `E2E_PORT=4954 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/pwa-update.spec.ts --grep "root B remains controllable when only a Pages A cache remains" --reporter=line` | PASS; the exact aggregate failure reproduced 1/1 in isolation. |
| `node scripts/validate-verification-catalog.mjs` and `git diff --check` | PASS; catalog is valid and no whitespace errors were introduced. |

The two aggregate PWA failures are cross-scope service-worker navigation races:
each exact test passed in a clean isolated browser run, the PWA implementation
is outside this candidate diff, and the same pattern is documented in prior
verification history. They are retained as a residual infrastructure risk,
not treated as a Career candidate defect.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-082 Cash sprint, Cup push, and Deskflow build presets use the specified allocations and three sequential cloned-state projections | `src/ui/careerStrategies.test.ts`; focused Round-149 suite; independent branch comparison; released-product Deskflow probe | Met. All three branches produce distinct Night 3 outcomes and released Deskflow includes revenue, maintenance, and debt tradeoffs. |
| Strategy choice is browser-local and preview-only; selection does not mutate save, schedule, Worker, route work, purchases, submissions, release, transfer, or offline automation | `verifier-round-149-adversarial.spec.ts` compares sealed save bytes and durable schedule before/after each branch; Round-150 suite repeats save isolation | Met. |
| Explicit Load tonight replaces only the App-session draft; Run remains the sole transaction; reload restores Worker data | Independent Load/reload probe; Round-150 manual Run probe; full root Career suite | Met. Loaded Cup allocation runs exactly one evening, advances durable Career progress, and the next overlay recomputes from live state. |
| Outcome board exposes compact comparison, large cash/cost outcomes, a catalog-backed progress meter, concise Night 1–3 rows, constraints/tradeoffs, and active personal-goal runway | Round-150 browser tests at 320/393 and large text; inspected Round-150 captures; focused unit/UI tests | Met. Cash, Cup, and Deskflow outcomes, Night 3, Cup meter, Used 12 GB GPU goal, and Info disclosure are visible. |
| D-083 choices, Load tonight, Close, and Info remain at least 44 CSS pixels; essential text does not clip or overflow; no inner scroll surface | Round-150 geometry at 320/393 with 200% text; independent Round-149 geometry at normal and large text; retained fixed-deck/root suites | Met. Controls meet the target; panel/client scroll dimensions, essential right/bottom bounds, horizontal overflow, clipping, and nested scrollers remain clear. This independently resolves V-149-001. |
| Existing portrait, scalable-text, accessibility, reload/offline, navigation, save, Worker, PWA, and reduced-motion boundaries remain intact | 415/416 direct root browser tests with only the isolated PWA race; 8/8 focused Career/adversarial tests; static/unit/balance/build/audit lanes | Met for the candidate scope. No production engine/Worker/save/PWA/navigation seam changed. |
| Reproducible development verification and production safety | Catalog/setup/static/unit/balance/build/audit portions of canonical development gate; pinned Playwright startup and cleanup; isolated PWA retries | Met. Production audit reports zero shipped-dependency vulnerabilities; Vite’s existing large-bundle advisory remains non-blocking. |

## Findings

No unresolved candidate findings. The prior V-149-001 Info-target defect is
resolved: normal and large text now retain the 44px disclosure target at both
supported portrait widths, with no clipping or inner scroll.

## Unverified areas

- D-044’s parked M7B commercial gate remains outside this development verdict:
  WebKit parity, native VoiceOver/TalkBack, physical mobile performance,
  memory, battery, and thermal evidence were not run.
- No hosted deployment or exact-SHA publish was requested in this verification
  round.

## Residual risks

- The aggregate root browser run remains susceptible to two retained
  cross-scope PWA context-destruction races; both exact failures passed in
  isolation, and no PWA code changed here. A future release gate should retain
  the PWA lane and investigate the race rather than suppressing it.
- Strategy projections are expected-value guidance and can diverge after later
  purchases, evaluation, release, or real route outcomes. The browser-local
  preference remains advisory and does not persist simulation state.
- The production build continues to emit Vite’s existing large-chunk advisory.
