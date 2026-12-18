# Verification Round 151 — Career specialization

Candidate SHA: `637e9de87d2acd9c8cde2b1879e30f6762842c25`

VERDICT: FAIL

## Environment and setup

- Captured `git rev-parse HEAD` before any verifier file change; it matched the
  supplied candidate SHA exactly. The initial worktree was clean.
- macOS workspace; Node `v26.8.1`; npm `11.19.0`; repository-local npm and
  Playwright caches; pinned Chromium.
- `./scripts/agent-status` succeeded before verification and parsed the prior
  immutable reports. Read `AGENTS.md`, the verifier role, the routing maps,
  the complete plan/decisions/archive route required for this cross-milestone
  feature, and D-084.
- Candidate production scope is the schema-7 nullable Career specialization,
  guarded Worker command, route effects/projections, existing Career chooser,
  and scoped portrait/large-text presentation.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `./scripts/agent-status` | PASS; exact candidate SHA matched and status metadata parsed cleanly. |
| `npm run typecheck` | PASS before verifier artifacts. |
| `npm test -- --runInBand` | FAIL as an unsupported Vitest option; no tests executed. Correct Vitest invocations below passed. |
| `npx vitest run src/simulation/careerSpecializations.test.ts` | PASS; 8/8 candidate specialization tests. |
| `npx vitest run src/simulation/engine.test.ts src/simulation/careerBalance.test.ts src/simulation/careerProjection.test.ts src/simulation/saveFixtures.test.ts src/simulation/saveRecovery.test.ts` | PASS; 97/97 focused regression tests. |
| `E2E_PORT=4931 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-151-specialization.spec.ts` | Initial sandbox launch was denied `EPERM`; the required loopback-permission rerun passed 2/2 candidate tests at 393px and 320px/200% text. |
| `npx vitest run --coverage=false src/simulation/verifierRound151.test.ts src/simulation/careerSpecializations.test.ts` | PASS; 12/12 independent engine/save/lifecycle tests. |
| `E2E_PORT=4935 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-151-adversarial.spec.ts` | 1/2 passed. Reduced-motion preview purity passed; the 320px/200% Info/action boundary failed because the Info disclosure was hidden. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-151-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4936 ./scripts/verify --profile=development` | Catalog, setup, format, lint, typecheck, 88 unit files/454 tests, all balance lanes, build, and production audit passed. Root browser/PWA reached 419/420; the new independent Info boundary failed, so the canonical lane stopped. Summary: `.cache/verification/round-151-verifier/summary.txt`. |

The final canonical gate was run after all executable verifier tests were ready.
The immutable report and its catalog routing entry were authored afterward;
no executable verifier test/tool changed after the gate, so it was not rerun.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| After three completed evenings, the player may explicitly commit one irreversible path while cancel/never-commit keeps the neutral generalist viable | `src/simulation/verifierRound151.test.ts`; Round-151 candidate E2E preview/cancel/commit/reload flow | Met. Premature choice is rejected, cancel leaves the saved identity null, and one confirmed path persists. |
| Choices remain preview-only until the guarded `SELECT_CAREER_SPECIALIZATION` Worker command; invalid, repeat, ended-run, and reset boundaries do not mutate identity | Independent engine tests for invalid/repeat/ended/reset; candidate unit tests; full canonical unit lane | Met. Invalid and ended commands return the same state; repeat keeps the first identity; RESET clears it. |
| Three cards expose live three-night projections against the same neutral mix with cash/Cup/Deskflow deltas | Candidate `CareerSpecializationChooser`; candidate unit tests; 393px E2E confirmation | Met for the tested chooser. All three cards render quantitative values and deltas; no save mutation occurs during preview. |
| Route effects apply to real evening work and are reused by offline/strategy/personal-goal projections with authoritative rounding | Independent actual `RUN_EVENING` comparison; candidate `careerSpecializations.test.ts`; `projectCareerPlanWithSpecialization` and route implementation inspection | Met for tested seams. Freelance specialization changes an actual run, and candidate/unit coverage exercises offline and plan projections. |
| Legacy schema-7 saves missing the nullable field restore as neutral and reseal with a migration note; sealed premature specialization fails closed | Independent restore tests plus candidate specialization tests; engine restore path | Met. Missing-field save restores neutral and receives a new seal; sealed impossible pre-three-evening specialization resets to the safe baseline. |
| Ordinary plans, purchases, evaluation, release, offline policy, reload, and existing Career navigation remain available | Focused engine/save suites; candidate Round-151 E2E reload/Plan 3 nights; canonical 419 passing browser tests | Met for the candidate scope; no ordinary command or navigation seam regressed in exercised checks. |
| Existing Career surface/Plan 3 nights, glyph/navy-gold language, no new tab/scroll rail, and cards/confirmation/cancel/Info remain usable at 320/393px, desktop, and 200% text | Candidate E2E at 393px and 320px/200%; independent adversarial geometry test | FAIL. The required Info disclosure is hidden at 320px/200% text; see V-151-001. |

## Findings

### V-151-001

- Severity: medium; blocks PASS.
- Related plan requirement: D-084 presentation contract; `plan.md` §§20 and
  27 portrait/scalable-text usability boundary.
- Expected behavior: the specialization chooser's Info disclosure remains
  visible and usable, alongside confirmation/cancel, at 320px and 200% text
  (and the corresponding 393px boundary).
- Actual behavior: the candidate large-text CSS hides the disclosure:
  `html[data-text-scale="large"] .career-content .career-specialization-info`
  has `display: none` in `src/ui/styles.css` (around line 11997).
- Exact reproduction: run
  `E2E_PORT=4935 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-151-adversarial.spec.ts`,
  or open Career at 320×693, open “Choose your path”, set
  `document.documentElement.style.fontSize = "200%"` and
  `document.documentElement.dataset.textScale = "large"`, then inspect
  `.career-specialization-info`.
- Concrete evidence: the independent Playwright assertion
  `expect(info).toBeVisible()` failed with `Expected: visible; Received:
  hidden` at `tests/e2e/verifier-round-151-adversarial.spec.ts:86`; the final
  canonical root browser lane recorded the same failure as test 420/420.
- Resolution status: unresolved in this candidate; a production CSS repair is
  required before PASS.

## Unverified areas

- D-044's parked M7B commercial gate remains outside this development verdict:
  WebKit parity, native VoiceOver/TalkBack, physical mobile performance,
  memory, battery, and thermal evidence were not run.
- No hosted deployment or exact-SHA publish was requested in this verification
  round.

## Residual risks

- The failed large-text Info boundary leaves the permanent-tradeoff
  explanation unavailable exactly where D-084 requires it; players can still
  commit a path, but the decision context is not fully reachable.
- Vite continues to emit its existing large-bundle advisory; production audit
  itself passed with zero shipped-dependency vulnerabilities.
