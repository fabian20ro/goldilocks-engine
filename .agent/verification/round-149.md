# Verification Round 149 — three-night Career strategy

Candidate SHA: `df47348c8347eb5a063db9d6301820646b76da88`

VERDICT: FAIL

## Environment and setup

- Captured `git rev-parse HEAD` before changing any file; it matched the
  supplied candidate SHA. The candidate worktree was clean at capture time.
- macOS workspace, Node `v26.8.1`, npm `11.19.0`, repository-local npm and
  Playwright caches, pinned Chromium.
- `./scripts/agent-status --json` succeeded before verification. Read
  `AGENTS.md`, the verifier role, `CURRENT_SCOPE.md`, `INDEX.md`, the full
  Career strategy decision D-082, the relevant plan sections, and the cited
  Career history.
- The only verifier-authored executable artifact is
  `tests/e2e/verifier-round-149-adversarial.spec.ts`; it does not modify
  production code.

## Commands executed and results

| Command | Result |
| --- | --- |
| `npm run typecheck` | PASS |
| `npm run lint` | PASS |
| `npx vitest run --coverage=false src/ui/careerStrategies.test.ts src/ui/careerView.test.tsx` | PASS — 2 files, 12 tests |
| `E2E_PORT=4919 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-149-career-strategies.spec.ts --reporter=line` | PASS — 2 tests |
| `E2E_PORT=4919 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-149-adversarial.spec.ts --reporter=line` | FAIL — 3 tests passed; the independent geometry test found the 32px Info disclosure target |
| `E2E_PORT=4921 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/pwa-update.spec.ts tests/e2e/verifier-round-028.spec.ts --grep "installs and atomically refreshes pages from A to B\|converges an already-open pages client after A to B" --reporter=line` | PASS — 2 focused reproductions |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-149-verifier-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4920 ./scripts/verify --profile=development` | FAIL at root-browser-pwa: catalog, setup, format, lint, typecheck, 86 unit files/442 tests, all balance lanes, build, and audit passed; root browser had 399 passed, 3 failed, 12 not run |

The first focused browser launch was denied loopback binding by the default
sandbox (`EPERM`). The same repository-pinned command was rerun with the
required loopback permission. The canonical gate used that permission as well.
Its two unrelated PWA failures reproduced as passing in the focused rerun;
they remain recorded because the canonical root lane itself was not green.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-082 Cash sprint, Cup push, and Deskflow build presets; three sequential evenings on authoritative accounting | `careerStrategies.test.ts`, `round-149-career-strategies.spec.ts`, independent branch comparison; all three showed distinct Night 3 projections and the released Deskflow branch showed revenue/debt/maintenance | PASS |
| Strategy selection is browser-local and preview-only; no save, schedule, Worker, route, purchase, submission, release, or offline side effect | Independent preview loop compared the sealed save byte-for-byte before/after all three selections; released branch also remained save-stable | PASS |
| Explicit Load tonight replaces only the App-session draft; Run remains the transaction; reload restores Worker allocations | Independent seeded schedule probe loaded Deskflow, checked all four draft fields, confirmed completed evenings/save allocations unchanged, then reloaded and recovered the original schedule | PASS |
| Compact comparison, per-night allocation, cumulative cost/cash, progress, constraints, and released support tradeoff | Focused unit/UI tests, candidate browser suite, and independent released-state probe | PASS for content and accounting |
| Active personal-goal savings link is carried into the strategy surface | `CareerView`/strategy integration path inspected; existing personal-goal suites cover the separate preference | Unverified in this independent round |
| Existing navigation/save/reload/offline/320/393/desktop/200% contracts and no new scroll surface | Candidate 2-test suite, independent offline reload, independent geometry at 320/393 normal and large text, canonical retained suites | FAIL — the normal-text Info control is undersized |
| Canonical development checks remain green | `.cache/verification/round-149-verifier-final/summary.txt` and root-browser log | FAIL — candidate geometry defect plus two unrelated PWA failures stopped the lane |

## Findings

### V-149-001 — strategy Info disclosure is below the touch-target contract

- Severity: Major.
- Related requirements: `plan.md` §20.2/§20.4 accessibility and progressive
  disclosure; D-082 presentation contract and its compact-control reversal
  condition.
- Expected behavior: every actionable strategy control, including the Info
  disclosure that contains the explanatory text, remains a large one-handed
  target (at least 44 CSS pixels) at the supported 320px and 393px portrait
  widths.
- Actual behavior: at normal text scale the visible `Info · how to read this`
  summary measures 32 CSS pixels high at both 320×693 and 393×742. The
  independent probe found no clipping, nested scroller, or horizontal overflow;
  this is specifically a shrunken actionable target. The scoped rule at
  `src/ui/styles.css:7709-7712` sets `min-height: 2rem` in the compact portrait
  media query.
- Exact reproduction: run the independent command in the command table; open
  Career, Career section 3, and `Plan 3 nights` at either supported portrait
  width. The test fails at the geometry assertion for
  `Info · how to read this`; the captured DOM rectangle height is `32`.
- Concrete evidence: `test-results/verifier-round-149-adversa-bba53-ck-at-portrait-and-200-text/test-failed-1.png`, the focused test output, and the canonical failure at test 414.
- Blocks PASS: yes. This violates the explicit no-touch-target-shrinking rule
  and D-082's compact-control acceptance boundary.

## Unverified areas

- The active personal-goal link was not seeded and asserted inside this round's
  new strategy browser probe; existing goal suites and the integration path
  remain available for the next repair verification.
- Full-release M7B WebKit parity, native accessibility, physical mobile
  performance, memory, battery, and thermal evidence remain parked under D-044.
- The canonical root lane stopped before its Pages/offline step because of the
  root-browser failures.

## Residual risks

- The canonical root lane also reported `pwa-update.spec.ts:599` context
  destruction and `verifier-round-028.spec.ts:217` stale-worker identity
  mismatch. Both exact tests passed in the focused reproduction, so they are
  treated as intermittent infrastructure/lifecycle evidence rather than a
  second Career finding; the canonical run remains recorded as failed.
- Forecasts remain expected-value guidance; later purchases, route outcomes,
  and release state can diverge from a three-night projection.
- The production bundle retains Vite's existing large-chunk advisory; the
  production audit returned zero vulnerabilities.
