# Verification Round 152 — Career specialization presentation repair

Candidate SHA: `537766aba84b9bb707e9cb502d54636f3a5c45ee`

VERDICT: PASS

## Environment and setup

- Captured `git rev-parse HEAD` before any verifier file change; it matched the
  supplied candidate SHA exactly. The candidate worktree was clean at capture.
- macOS workspace; Node `v26.8.1`; npm `11.19.0`; repository-local npm and
  Playwright caches; pinned Chromium.
- `./scripts/agent-status` succeeded and parsed the immutable report history.
  Because this is a cross-milestone Career/save/presentation seam, the full
  plan, decisions, release-acceptance, and relevant verification archive route
  was read. D-084 and D-085 are the direct product authorities.
- Candidate scope: schema-7 nullable Career specialization, guarded Worker
  command and route effects, the existing Career chooser, and its portrait and
  large-text presentation repair.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `./scripts/agent-status` | PASS; exact candidate SHA matched and live status metadata parsed cleanly. |
| `npx vitest run --coverage=false src/simulation/verifierRound151.test.ts src/simulation/careerSpecializations.test.ts src/simulation/saveFixtures.test.ts src/simulation/saveRecovery.test.ts` | PASS; 4 files, 51 tests. Independent invalid/repeat/ended/reset, route, offline, projection, and restore boundaries passed. |
| `npm run test:save-stability` | PASS; 2 files, 39 tests. |
| `npm run lint && npm run typecheck` | PASS. |
| `npm run validate:verification-catalog && git diff --check` | PASS before final gate. |
| `npm run test:e2e -- tests/e2e/round-152-specialization.spec.ts tests/e2e/verifier-round-151-adversarial.spec.ts` | PASS after the required scoped loopback-permission rerun; 4/4 candidate and independent presentation probes. The initial sandboxed launch was denied `EPERM` before startup. |
| `npm run test:e2e -- tests/e2e/verifier-round-152-lifecycle.spec.ts` | PASS after the verifier fixture was made reload-safe; 2/2. Commit persistence, locked identity after reload, 320×693/200% Info/actions, hit testing, and no document/panel overflow passed. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx tsx -e '…desktop Career chooser probe…'` | PASS; 1280×800 desktop chooser, selected confirmation, Info disclosure, cancel, and overlay all visible and inside the viewport; document overflow false. |
| `npm run test:e2e` | 423/424 passed; one retained cross-scope stale-worker race occurred at `verifier-round-028.spec.ts`. The exact isolated probe `npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts` passed 2/2. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-152-verifier-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" ./scripts/verify --profile=development` | PASS. Catalog/setup/format/lint/typecheck passed; unit 88 files/454 tests; all balance lanes, build, production audit (0 shipped vulnerabilities), root browser/PWA 424/424, and Pages/offline 2/2 passed. Summary: `.cache/verification/round-152-verifier-final/summary.txt`. The development profile explicitly records the parked M7B commercial gate as blocked under D-044. |

The final canonical gate was run after the verifier-owned lifecycle test was
ready. No executable verifier artifact changed afterward.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| After three completed evenings, one explicit irreversible path is available; cancel/never-commit keeps the neutral generalist viable | `src/simulation/verifierRound151.test.ts`; candidate and independent Career E2E; lifecycle commit/reload probe | Met. Premature selection is rejected, cancel leaves the identity neutral, and one confirmed path persists and locks. |
| Preview remains pure until the guarded `SELECT_CAREER_SPECIALIZATION` Worker command; invalid, repeat, ended-run, and reset boundaries do not change the durable identity | Independent engine tests; candidate specialization tests; full unit lane | Met. Invalid and ended commands return the same state; repeat keeps the first path; RESET clears it. |
| Client/Cup/Studio cards show live three-night projections against one neutral mix with cash/Cup/Deskflow deltas | `CareerSpecializationChooser`; candidate presentation tests; independent preview-purity probe; full browser lane | Met. All cards render compact visible metrics and accessible full names/effects; selecting a card does not mutate the save. |
| Route effects are authoritative across real evening work, projections, offline safety, and strategy/personal-goal context | `src/simulation/verifierRound151.test.ts`; `src/simulation/careerSpecializations.test.ts`; engine projection/effect inspection; full unit/balance/browser lanes | Met. Actual route effects and offline/projection accounting use the same engine path and rounding. Each specialization has asymmetric tradeoffs; no universal production multiplier. |
| Schema-7 missing specialization restores neutral and reseals; sealed premature/invalid specialization fails closed | Independent restore tests and candidate specialization tests; save-stability suite and E2E recovery lifecycle | Met. Missing-field migration records a step and reseals; impossible sealed identities reset to a safe neutral run. |
| Ordinary plans, purchases, evaluation, release, offline policy, reload, and existing navigation remain available | Existing Career/save/Worker suites; Round-151 reload/Plan 3 nights; full 424-test root browser lane and Pages/offline lane | Met for this candidate scope; no adjacent command, persistence, navigation, or PWA regression observed. |
| Existing Career surface and Plan 3 nights retain glyph/navy-gold language without a new tab or vertical scroll rail | Candidate `App.tsx`/`styles.css` inspection; portrait, desktop, and full root browser geometry | Met. The chooser remains an existing fixed Details surface. |
| Cards, selected confirmation, cancel, and Info are usable at 320/393px, desktop, normal and 200% text | `round-152-specialization.spec.ts`; independent `verifier-round-151-adversarial.spec.ts`; verifier lifecycle geometry at 320×693/200%; desktop probe at 1280×800 | Met. Info is visible/openable, selected permanence cue is present, all required actions are inside and hit-testable, and there is no inner/page vertical overflow. This resolves V-151-001. |

## Findings

No unresolved candidate findings.

- V-151-001 is resolved by this candidate. The former large-text rule hiding
  `.career-specialization-info` is removed; independent 320×693/200% geometry
  and lifecycle probes now pass.
- V-149-001 remains resolved by Round 150 and was retained in the full browser
  regression lane; its catalog entry is updated to point at that PASS report.

## Unverified areas

- D-044's parked M7B commercial gate remains outside this development verdict:
  pinned WebKit parity, native VoiceOver/TalkBack, physical mobile performance,
  memory, battery, and thermal evidence were not run. The canonical development
  profile recorded this explicitly as `m7b-commercial-gate=blocked`.
- No hosted exact-SHA deployment was performed in this verification round.

## Residual risks

- The exploratory aggregate root-browser run exposed a retained cross-scope
  service-worker race in V028; the exact test passed in isolation and the
  final canonical root lane passed all 424 tests. Keep the PWA lane in future
  release verification.
- Vite continues to emit its existing large-bundle advisory; production audit
  passed with zero shipped-dependency vulnerabilities.
