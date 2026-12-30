# Verification Round 266 — Dynamic Championship Seasons

Candidate SHA: `a1033ff2d3f755cf742d8b1ef1b6ca82a41053bf`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate SHA and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the complete `plan.md`, the complete
  decisions log, the Round 260–265 reports, the candidate handoff, the Dynamic
  Seasons implementation, and retained Rival Duel/Championship probes.
- The independent checklist covers D-200 progression, each named modifier,
  deterministic combinations, immutable engine attempts, planner forecasts,
  What If/Revenge, mastery, legacy high-season loading, High Stakes scoring and
  debrief, disclosure, mobile targets, persistence, and retained D-176–D-199
  behavior.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Vitest `4.1.12`, Playwright `1.61.1`.
- `./scripts/setup` succeeded and uses ignored repository-local `.cache` paths
  for npm and the pinned Chromium browser.
- Unprivileged loopback/tsx IPC startup returned `EPERM`; scoped reruns with
  loopback permission succeeded. Browser processes started by the verifier
  exited after each run.
- Verifier-owned changes are limited to this report, catalog entries, and two
  independent tests. No production implementation file was modified.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | Exact candidate matched, status parsed cleanly, and the initial worktree was clean. |
| `./scripts/setup`; `npm run format:check`; `npm run lint`; `npm run typecheck` | Passed. |
| `npx vitest run --coverage=false src/ui/rivalChampionship.test.ts src/ui/rivalChampionship.round263.verifier.test.ts src/ui/rivalDuels.test.ts src/ui/maraDuels.test.ts` | **43/43 passed** on the changed Championship/Duel unit lane. |
| `npx vitest run --coverage=false src/ui/rivalChampionship.round266.verifier.test.ts` | **3/5 passed, 2 failed**: What If returned `Clear the earlier duel level first.`; High Stakes debrief reported 3 lost points instead of 6. |
| `E2E_PORT=5901 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-266-dynamic-seasons.spec.ts --workers=1 --reporter=line` | **12/12 passed** for the candidate-authored Dynamic Seasons browser lane, including 320/393px, 200% text, touch Close, legacy loader, mastery, and real-stage persistence. |
| `E2E_PORT=5902 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-266-dynamic-seasons.spec.ts --workers=1 --reporter=line` | **3/3 failed** on independent probes: disabled What If/Revenge after a dynamic stage; unlocked Revenge persisted no `seasonEffects`; legacy High Stakes standings rendered `You 15 pts` instead of `You 12 pts`. |
| `E2E_PORT=5903 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-266-dynamic-seasons.spec.ts -g 'unlocked dynamic revenge' --workers=1 --reporter=line` | Reproduced the Revenge defect independently: the active duel had `seasonEffects` undefined. |
| `npm run build` | Passed; Vite emitted the existing large-chunk advisory. |
| `npm run balance:upgrades` | Scoped IPC rerun completed the deterministic balance lane with 20,001 seeds and zero failures. |
| `E2E_PORT=5906 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- --workers=1 --reporter=line` | Started the canonical 723-test root lane; after **19 passed**, it was intentionally interrupted because the serial aggregate was progressing at roughly 17 tests/minute and the focused Dynamic Seasons browser evidence was already complete. 703 tests did not run. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-266-final NPM_CONFIG_OFFLINE=true PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./scripts/verify --profile=development` | **Failed at the canonical unit step** on the two verifier regression assertions above; preflight therefore did not reach later canonical lanes. |
| `npm run test:e2e:pages` | Passed, 2/2 Pages/offline checks. |
| `git diff --check`; `npm run validate:verification-catalog` | Passed after verifier-only report/catalog updates. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-200 progression: Seasons 1–5 ladder, season 6+ fixed rotation, deterministic combinations | Candidate unit/E2E lanes and source inspection | Met on exercised paths. |
| D-200 Energy Crisis, Hardware Shortage, Overclock Festival, Ironman, High Stakes, Unstable Network, and combined effects | 43 focused tests, 12 candidate E2E tests, source inspection | Met for normal real races and forecasts. |
| D-200 effects immutable on attempts and shared by real/forecast lanes | Focused lane, candidate E2E persistence, source inspection | Met for start/finish/planner; What If/Revenge fail as recorded in V-266-001. |
| D-200 What If and Revenge preserve championship unlock/effect context | Independent unit and browser probes | **Not met — V-266-001.** |
| D-200 High Stakes truthful 15-point perfect score and doubled table scoring | Candidate completion tests; independent legacy standings/debrief probes | **Not met for legacy standings/debrief — V-266-002, V-266-003.** |
| D-200 legacy 3/1/0 stage and completed high-season records remain loadable without reset | Candidate E2E legacy loader checks | Loader accepts records, but current standings corrupt the visible total; V-266-002. |
| D-200 legacy Ironman two-change records expose zero remaining changes | Candidate E2E recovery check | Met. |
| D-200 mastery, bounded history, calendar, disclosure, Close/Escape, mobile targets | Candidate 12-test E2E lane at 320/393px, 200%, and touch | Met on exercised paths. |
| D-176–D-199 retained Championship/Planner/Duel behavior | Focused 43-test lane and candidate browser lane; canonical gate stopped at verifier unit failures | No additional defect found on the changed surface; full canonical aggregate was not reached. |
| Build, setup, format, lint, typecheck, balance, Pages/offline | Commands above | Met. |

## Rule-of-Three evidence

1. **Normal valid state** — Dynamic named modifiers alter real Oren/Ivo/Sana
   lanes, forecasts carry effects, and the candidate browser flow persists a
   settled stage.
2. **Closest malformed/recovery boundary** — Legacy 3/1/0 High Stakes stage
   records and legacy Ironman two-change memory load through the UI; the legacy
   standings/debrief assertions expose the score-preservation boundary defect.
3. **Lifecycle/cross-feature neighbor** — What If and Revenge were exercised
   after a finished level-5 Dynamic Championship stage, including a separate
   setup with solo level 5 already unlocked; both effect-context failures are
   reproducible.

## Findings

### V-266-001 — Major — Dynamic What If/Revenge loses championship context

- **Related requirement:** D-200 Engine boundary.
- **Expected:** A finished Dynamic Championship stage remains analyzable and
  replayable through What If and Revenge. Championship unlock context and the
  immutable `seasonEffects` must survive into any new attempt.
- **Actual:** `duelWhatIf` calls `startDuel` without `championship: true`, so a
  finished level-5 stage with no solo level-5 wins returns `Clear the earlier
  duel level first.` and the UI disables Revenge. When solo level 5 is seeded
  as unlocked, the UI Revenge path starts a new duel without
  `analysisTarget.seasonEffects`; the persisted active attempt has no seasonal
  effects.
- **Reproduction:** Run `npx vitest run --coverage=false
  src/ui/rivalChampionship.round266.verifier.test.ts` and inspect the failing
  What If test. Run the independent E2E file with `E2E_PORT=5902` for the
  disabled path; rerun `-g 'unlocked dynamic revenge'` with `E2E_PORT=5903` for
  the missing-effect path.
- **Evidence:** `src/ui/rivalDuels.ts:2875–2894` omits `championship: true`;
  `src/ui/RivalDuelsPanel.tsx:2058–2076` omits both `championship: true` and
  `seasonEffects` in `startRevenge`; the verifier unit and browser assertions
  fail with the values above.
- **Blocks PASS:** Yes.

### V-266-002 — Major — Legacy High Stakes standings recompute archived points

- **Related requirement:** D-200 Persistence boundary.
- **Expected:** A legacy completed season with normal 3/1/0 stage points,
  including a normal 3-point Mara finale, remains visibly intact after load.
- **Actual:** The loader accepts the record, but `championshipStandings`
  recomputes every result through the current High Stakes multiplier. A legacy
  perfect 12-point record renders `You 15 pts` in the live standings.
- **Reproduction:** Run the `legacy high-stakes scores remain unchanged in the
  live standings` test in
  `tests/e2e/verifier-round-266-dynamic-seasons.spec.ts` with the pinned E2E
  command. It receives `1You15 pts` where `12 pts` is required.
- **Evidence:** `src/ui/rivalChampionship.ts:837–861` adds
  `championshipScoreForStage(...)` instead of preserving the accepted
  persisted `result.points`; the independent browser assertion fails.
- **Blocks PASS:** Yes.

### V-266-003 — Moderate — High Stakes debrief undercounts doubled misses

- **Related requirement:** D-200 Modifier and planner/debrief boundary.
- **Expected:** High Stakes doubles the Mara finale points for every outcome;
  a lost finale represents 6 missed points and a tied finale represents 4.
- **Actual:** `championshipDebrief` still computes `3 - result.points`, so a
  lost High Stakes finale reports 3 lost points.
- **Reproduction:** Run the High Stakes debrief test in
  `src/ui/rivalChampionship.round266.verifier.test.ts`; it expects 6 and
  receives 3.
- **Evidence:** `src/ui/rivalChampionship.ts:1396–1441` uses the hard-coded
  base-three cap instead of the season/stage score cap.
- **Blocks PASS:** Yes.

## Unverified areas

- The canonical development script stopped at the verifier unit failures, so
  its aggregate root-browser lane was not reached through `./scripts/verify`;
  a standalone canonical root run was intentionally interrupted after 19/723
  tests once the focused candidate and independent Dynamic Seasons browser
  lanes had supplied the changed-surface evidence.
- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked M7B
  commercial gate remain outside the development profile under D-044.

## Residual risks

- Dynamic attempts with valid but non-calendar modifier combinations are not
  independently fuzzed; the reported failures are deterministic normal/lifecycle
  boundary defects.
- Vite emits the existing large-chunk advisory.
- The online npm registry/audit endpoint was not required for this report; setup
  and offline/local lanes were used.
