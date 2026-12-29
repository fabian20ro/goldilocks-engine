# Candidate handoff — Round 262 Rival Championship repair

Implementation base: `3d07828f8e49f95d5a0c8fb893a8a59554a287b2`.
Candidate SHA: assigned by the final semantic commit and returned separately.
Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Completed-season memory now fails closed unless the current four-stage list
  has a matching, valid current-season archive record. Stage records are checked
  semantically, so a rewardless forged completion cannot resume as complete.
- First-stage settlement now reports `changedBuild: false`; only a signature
  change after an earlier settled stage consumes/report a rig change.
- Championship rig selection is a 44px target at normal text and large text.
- Added a px-budgeted large-text championship deck: all visible controls remain
  reachable above the fixed Career rail at 320/393px with root text at 200%,
  without adding a nested scroll surface.

## Plan requirements covered

- D-196/D-197 malformed persistence, fair rig-change accounting, and complete
  seasonal lifecycle remain isolated from the campaign save/economy.
- D-197 portrait accessibility contract now covers the rig selector as well as
  existing stage/start/info controls.
- D-194 fixed Career deck and low-text Info disclosure constraints are preserved
  at large text.

## Verifier findings resolved

- V-261-001 — bounded the open large-text Championship board above the fixed
  bottom rail at 320/393px.
- V-261-002 — require a matching current-season archive for completed memory;
  malformed completion resets to a fresh season.
- V-261-003 — raised the Championship rig selector to the shared 44px target.
- V-261-004 — first stage no longer records a nonexistent rig change.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npm run build
npx vitest run --coverage=false src/ui/rivalChampionship.test.ts src/ui/rivalDuels.test.ts src/ui/maraDuels.test.ts src/ui/rivalDuels.round258.verifier.test.ts src/ui/rivalDuels.round259.verifier.test.ts
npx prettier --check src/ui/RivalDuelsPanel.tsx src/ui/rivalChampionship.ts src/ui/styles.css .agent/DECISIONS.md .agent/HANDOFF.md
npm run lint
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-261-championship.spec.ts --reporter=line
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-261-rival-championship.spec.ts --reporter=line
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-035.spec.ts --reporter=line
git diff --check
```

The focused Playwright commands use the pinned browser from ignored
`.cache/ms-playwright`; each runner starts and cleans its deterministic
loopback server. The canonical `./scripts/verify` gate is intentionally
deferred to the fresh independent Verifier as requested.

## Important architectural decisions

- Championship memory remains isolated at
  `goldilocks-rival-championship-v1`; archive validation never touches the
  simulation save.
- Large-text rules use explicit px dimensions only for the Championship board,
  because rem values scale with the user's 200% root text size. The existing
  Info disclosure remains the prose route and all controls keep native targets.

## Known limitations and risks

- The retained independent reload/isolation probe currently has a timing-sensitive
  campaign-save assertion: in this environment the app's normal 500ms simulation
  tick advances the campaign save from tick 500 to 1000 during `page.reload()`.
  It is unrelated to Championship storage and was not changed; the authored
  full-season flow and all four repair probes pass. Independent verification
  should classify this existing probe behavior separately from the four repaired
  findings.
- WebKit, native VoiceOver/TalkBack, physical-device performance, hosted
  deployment, and the parked M7B commercial gate remain outside this turn.

## Checks and exact results

- `npm run typecheck` — passed.
- `npm run build` — passed; Vite retained the existing large-chunk advisory.
- Focused Rival Championship/Rival Duel/Mara verifier unit suite — **40 passed**.
- `npx prettier --check ...` — passed.
- `npm run lint` — passed.
- `tests/e2e/verifier-round-261-championship.spec.ts` — **6 passed, 1 failed**;
  the one failure is the existing reload campaign-save timing assertion above;
  archive, 44px, first-stage metadata, and both fixed-rail probes pass.
- `tests/e2e/round-261-rival-championship.spec.ts` — **7/7 passed**, including
  real Oren→Sana→Ivo→Mara play, exhausted swaps, reload, permanent crest, and
  Season 2 rollover at 320/393px and large text.
- `tests/e2e/verifier-round-035.spec.ts` — **2/2 passed**.
- `git diff --check` — passed.
- `./scripts/verify --profile=development` — intentionally deferred to the
  fresh independent Verifier; no canonical gate run in this turn.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Candidate handoff — Round 261 Rival Championship

Implementation base: `98b5d196f5538556bb67d778572df60d4db209e0`.
Candidate SHA: assigned by the final semantic commit and returned separately.
Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Added a compact Rival Championship board inside Career → Rival Duels. Four
  fixed stages run Oren speed, Sana profit, Ivo budget, and Mara reliability
  using the existing deterministic duel lanes.
- Added cumulative 3/1/0 stage scoring, five-entry fair parallel standings
  (every contender has four possible 0/1/3 rounds, equal totals share rank),
  two bounded rig signature changes per season, stage-by-stage persistence,
  reload recovery, and idempotent settlement after a completed duel.
- Added permanent seasonal Bronze/Silver/Gold/Platinum medal records with
  exclusive crest/archive reward copy, visible collected/locked crest slots,
  attainable 3/6/9/12 cutoffs, a truthful no-medal result below Bronze, and a
  harder next-season condition bracket through existing duel levels.
- Kept campaign economy, automation, relationship state, ordinary duel unlocks,
  and regular Rival Duel UI behavior isolated. Championship bypasses a solo
  unlock only through an explicit contest flag.
- Added compact visual treatment, Info disclosure, 44px controls, and browser
  checks at 320/393px with normal and large text. The complete real four-stage
  flow consumes both swaps, proves the third change is disabled, reloads the
  completed season, and starts Season 2 without a new Career destination or
  page scroll.

## Plan requirements covered

- User-approved Rival Championship: fixed four-rival circuit, cumulative points,
  dynamic standings, meaningful limited configuration changes, permanent medal
  tiers, recurring seasonal progression, and long-term reward archive.
- Existing rival mechanics and economy remain authoritative; championship uses
  the real Oren/Sana/Ivo/Mara race/result lifecycle rather than a mock result.
- D-196/D-197 record the product boundaries, fair standings, crest persistence,
  tie handling, and seasonal evidence contract.

## Verifier findings resolved

- No unresolved verifier findings were present at the implementation base
  (`round-260.md` was PASS). This round adds the user-requested feature and its
  focused regression coverage.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npx vitest run --coverage=false src/ui/rivalChampionship.test.ts src/ui/rivalDuels.test.ts src/ui/maraDuels.test.ts
npx prettier --check src/ui/RivalDuelsPanel.tsx src/ui/rivalDuels.ts src/ui/rivalChampionship.ts src/ui/rivalChampionship.test.ts src/ui/styles.css tests/e2e/round-261-rival-championship.spec.ts .agent/DECISIONS.md .agent/HANDOFF.md
npm run lint
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-261-rival-championship.spec.ts --workers=1 --reporter=line
./scripts/verify --profile=development
git diff --check
```

The pinned Playwright browser is installed in the ignored repository-local
`.cache/ms-playwright` path. `./scripts/run` and Playwright use deterministic
loopback ports and clean up their preview processes.

## Important architectural decisions

- Championship memory is isolated under
  `goldilocks-rival-championship-v1`; malformed or unavailable storage fails
  closed to a fresh season and never touches the simulation save.
- `startDuel(..., { championship: true })` is the only unlock bypass and only
  exists to let the seasonal bracket use the current condition level. Ordinary
  rival starts retain their existing progression lock.
- Stage settlement is recorded from both the normal race completion path and a
  reload/resume recovery effect. Duplicate stage and season settlement is
  rejected by stable stage/season keys.
- Two rig changes are counted by build signature versus the immediately
  previous stage; reusing the same rig is free, while switching after the two
  changes is disabled with an explicit reason.
- Rival form points are deterministic and season-rotated; a featured rival gets
  the honest opposite of the player's real stage result. Season records age out
  after 100 rows, but collected crest IDs never do.

## Known limitations and risks

- The five supported duel levels are the available seasonal difficulty ladder;
  seasons beyond the final bracket replay level-five conditions and remain
  archived, rather than fabricating a sixth rival ruleset.
- Championship rewards are persistent local crest collectibles and archive
  records, not a new campaign currency or external leaderboard.
- Canonical independent verification and publication remain pending.

## Checks not run

- WebKit, native VoiceOver/TalkBack, physical-device performance, and hosted
  deployment — outside this implementation turn.

## Checks and exact results

- `npm run typecheck` — passed.
- `npx vitest run --coverage=false src/ui/rivalChampionship.test.ts
src/ui/rivalDuels.test.ts src/ui/maraDuels.test.ts` — 33 passed.
- `npm run lint` — passed.
- `npm run build` — passed.
- `npx prettier --check` on the changed production, test, decision, and handoff
  files — passed.
- `E2E_PORT=5848 ... round-261-rival-championship.spec.ts` — 2 passed.
- `E2E_PORT=5851 ... round-261-rival-championship.spec.ts` — 7 passed in 49.3s
  (before the stronger persisted-medal assertion).
- `E2E_PORT=5853 ... --grep "complete four-stage"` — 1 passed in 40.2s,
  including real Oren→Sana→Ivo→Mara play, exhausted swaps, reload, persistent
  earned crest/medal, and Season 2 rollover.
- 320/393 normal and large-text Championship layout cases — passed.
- Retained Oren/Sana/Ivo/Mara browser suites before the final adjustment —
  21 passed; no retained production surface was changed by the adjustment.
- `./scripts/verify --profile=development` — passed after the fair-table/crest
  changes: 1,159 unit tests, all balance lanes, build, production audit,
  685 browser tests, and 2 Pages tests. The profile explicitly reports the
  parked M7B commercial gate as blocked under D-044.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Candidate handoff — Round 260 Mara retained-analysis repair

Implementation base: `c91df69fe4c538c27160f75dd6ba0bd33b7e62ad`.
Candidate SHA: assigned by the final semantic commit and returned separately.
Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Resolved V-259-001: Oren, Sana, and Ivo replay controls again use the full
  visible `Decisive · <time>s`, `Play replay`, `Pause replay`, and `Resume
replay` labels. Mara keeps its compact three-column labels and selected
  failure context.
- Resolved V-259-002: Mara Decisive, Jump failure, and Play/Pause controls are
  native 44px targets at normal text, `data-text-scale="large"`, and stylesheet
  root 200%.
- Scoped dense replay, What If, and history compaction to actual Mara analysis.
  Retained Oren/Sana/Ivo replay text, bars, and history are not hidden by Mara
  selectors. Normal retained geometry remains unchanged.

## Plan requirements covered

- D-194 large-text recovery actions remain reachable while the fixed Career deck
  stays within its real overflow ancestors.
- D-176–D-190 retained replay labels, history, normal geometry, and Oren/Sana/
  Ivo analysis flows remain intact.
- V-259-001 and V-259-002 are addressed by production code and independently
  exercised by the retained suites plus the verifier adversarial probe.

## Verifier findings resolved

- V-259-001 — restored explicit non-Mara replay action labels and retained
  keyboard/touch state labels.
- V-259-002 — raised Mara replay action row controls to 44px at normal text.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npx vitest run --coverage=false src/ui/maraDuels.test.ts src/ui/rivalDuels.test.ts src/ui/rivalDuels.round259.verifier.test.ts
npm run lint
npx prettier --check src/ui/RivalDuelsPanel.tsx src/ui/styles.css tests/e2e/round-259-reliability-duels.spec.ts .agent/DECISIONS.md .agent/HANDOFF.md
E2E_PORT=5824 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-259-adversarial.spec.ts --workers=1 --reporter=line
E2E_PORT=5821 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-255-duel-analysis.spec.ts --workers=1 --reporter=line
E2E_PORT=5820 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-259-reliability-duels.spec.ts tests/e2e/round-252-rival-duels.spec.ts tests/e2e/round-255-duel-analysis.spec.ts tests/e2e/round-257-budget-duels.spec.ts --workers=1 --reporter=line
git diff --check
```

Pinned Playwright uses the ignored repository-local `.cache/ms-playwright`
browser path. Each E2E command uses a scoped loopback port and cleans up its
preview process.

## Checks and exact results

- Focused typecheck — passed.
- Focused Mara/duel Vitest — **30 passed**.
- Independent `verifier-round-259-adversarial.spec.ts` — **1 passed**;
  normal-text Mara action heights measured `[44, 44, 44]`.
- Isolated retained Round-255 analysis — **3 passed**; explicit `Pause replay`
  assertion and keyboard activation passed.
- Retained Round-252 + Round-255 + Round-257 + Round-259 browser suites —
  **31 passed**.
- Lint, Prettier, and `git diff --check` — passed.
- `./scripts/verify --profile=development` — intentionally deferred to the
  fresh independent Verifier; no canonical gate run in this turn.

## Important architectural decisions

- Mara compact controls are marked with `mara-replay-actions`; non-Mara
  analysis renders the accepted legacy button markup and labels.
- Mara-only dense rules use `.rival-duels-panel.mara-mode` and preserve the
  retained history row for Oren/Sana/Ivo. No simulation, persistence, economy,
  or campaign automation behavior changed.

## Known limitations and risks

- Canonical independent verification and publication remain pending.
- WebKit, native accessibility, hosted deployment, and the parked M7B
  commercial gate were not run in this focused repair turn.

## Checks not run

- `./scripts/verify --profile=development` — deferred to the independent
  Verifier per the Orchestrator request.
- WebKit, native VoiceOver/TalkBack, physical-device performance, and hosted
  deployment — outside this focused repair turn.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Candidate handoff — Round 259 Mara Reliability Duels follow-up

Implementation base: `4bdddadf2100788f900addf1ecbf832fafb7599c`.
Candidate SHA: assigned by the final semantic commit and returned separately.
Independent Verifier review and publication remain pending.

## Follow-up delta

- Retries now run sequentially and stop on the first rescue. Clean Run and Zero
  Tolerance keep their explicit no-error streak semantics. Failure events carry
  actual attempts, retry delay, recovered state, and exact cause.
- Deadline crossings and incomplete objectives are explicit lane state. Risk
  cannot report low after a guaranteed loss; What If and setup now use the same
  simulation engine and show `ETA / deadline · status · reason`.
- Mara scoring is objective-first: an incomplete/disqualified player lane
  cannot win on score; both failed objectives tie. Levels vary hard jobs and
  deadlines so balanced builds matter and max safety can lose the unstable
  bracket. Mara's opponent remains an independent deterministic lane.
- Mara What If keeps policy, comparison, and Revenge above the fixed Career nav
  through a scoped compact layout. The entry reward now says reliability trophy,
  not campaign prep.
- Failure Replay now defaults to the decisive unrecovered deadline (then the
  first unrecovered event), exposes every recorded failure through prev/next and
  select controls, and keeps full job/cause/attempt/retry-delay/cost/deadline
  evidence visible without ellipsis. Clean Run and Zero Tolerance disable and
  explain irrelevant retries; setup risk is an index, not a probability.
- Playwright now seeds both a real progressed build and a deliberately failing
  build, wins all five unlocked levels, proves level-five locking before
  progression, exercises multiple-failure navigation, and reloads the loss
  replay while offline at 320px and stylesheet `:root` 200%.
- Large-text controls are functional rather than hidden: Replay opens on the
  exact selected failure, Decisive/Jump failure/Play-Pause share one compact
  action row, and Mara What If pages between Policy and Build so both editors
  remain reachable without a nested scroll. Streak trials display `0` retries.
- The browser lane now proves normal text plus `data-text-scale="large"` and
  stylesheet root 200% at 320×693, including build selection, failure metadata
  above the fixed nav, Replay actions, and What If Policy/Build paging.
- Refreshed screenshots:
  `output/playwright/round-259-reliability-duels/mara-entry-393.png`,
  `mara-race-393.png`, `mara-failure-replay-393.png`, `mara-what-if-393.png`,
  `mara-result-393.png`, `mara-breakdown-393.png`,
  `mara-entry-320-200pct.png`, `mara-breakdown-320-200pct.png`,
  `mara-replay-320-200pct.png`, `mara-what-if-320-200pct.png`,
  `mara-reload-replay-320-200pct.png`,
  `mara-failure-navigation-393-200pct.png`,
  `mara-all-levels-393-200pct.png`, `mara-actions-320-data-large.png`,
  `mara-actions-320-root200.png`.

## Implemented behavior summary

- Added Mara as the fourth Career Rival Duel with a dedicated deterministic
  rules/simulation module. Five rules are playable and progressively unlock:
  Clean Run, Under Pressure, Zero Tolerance, Unstable System, and Mission
  Critical mixed workloads.
- Added real pre-race retries (0/1/2), verification intensity (off/standard/
  strict), risk/ETA/deadline preview, independent rival metrics, disqualification
  and tie/loss/win scoring, animated two-lane race, and durable Mara trophies,
  history, streaks, and best scores.
- Persisted locked conditions, policy, workload metrics, risk, completion state,
  and exact failure events. Failure Replay jumps to the failure timestamp and
  shows job/workload/cause/retries/attempts/recovery delay/verification/deadline time. Existing Replay,
  Breakdown, What If, and Revenge now preserve Mara's exact sequence and allow
  editable policy projections before a same-opponent revenge race.
- Added migration defaults for older duel saves, strict malformed Mara-policy
  and canonical lane/timeline recovery guards, no duplicate first-clear awards,
  and no campaign resource/automation mutation.
- Added focused unit and Playwright coverage plus screenshots:
  `output/playwright/round-259-reliability-duels/mara-entry-393.png`,
  `mara-race-393.png`, `mara-failure-replay-393.png`, and
  `mara-what-if-393.png`.

## Plan requirements covered

- Mara — Reliability Duels: complete five-level playable rival, deterministic
  shared conditions, independent lane, meaningful policy tradeoffs, visible
  risk/deadline meter, disqualification and ties, exact failure replay,
  Replay/Breakdown/What If/Revenge integration, progression/history/trophies,
  reload/offline-safe persistence, no campaign automation/resource changes.
- Retains accepted D-176–D-190 Oren/Sana/Ivo contracts and legacy save
  migration. Mara uses the existing Career portrait deck and no new navigation.
- Browser boundary: Mara entry/race/failure/What If screenshots, real 320/393
  control bounds and hit-safe analysis actions, normal/data-large/root-200 text
  at 320×693, and retained Rival Duel suites.

## Verifier findings resolved

- No new immutable verifier finding was supplied for this round. The candidate
  resolves the assigned Mara scope, including malformed policy, exact lane
  reconstruction, failure evidence, and idempotent trophy progression.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npx vitest run --coverage=false src/ui/maraDuels.test.ts src/ui/rivalDuels.test.ts
npm run test:canonical-unit
npm run lint
npx prettier --check src/ui/maraDuels.ts src/ui/maraDuels.test.ts src/ui/rivalDuels.ts src/ui/rivalDuels.test.ts src/ui/RivalDuelsPanel.tsx src/ui/styles.css tests/e2e/round-259-reliability-duels.spec.ts .agent/DECISIONS.md .agent/HANDOFF.md
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-259-reliability-duels.spec.ts --workers=1 --reporter=line
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-259-reliability-duels.spec.ts --workers=1 --reporter=line
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-252-rival-duels.spec.ts tests/e2e/round-255-duel-analysis.spec.ts tests/e2e/round-257-budget-duels.spec.ts --reporter=line
npm run build
git diff --check
```

Pinned Playwright uses the repository-local ignored `.cache/ms-playwright`
browser path. The Playwright web server binds deterministic loopback and
cleans up its process after each run.

## Checks and exact results

- `npm run typecheck` — passed.
- Focused Mara + retained Duel Vitest — **27 passed**.
- `npm run test:canonical-unit` — not rerun in this focused follow-up; the
  prior candidate's 162-file / 1144-test result remains historical evidence.
- `npm run lint` — passed.
- `npx prettier --check <focused files>` — passed.
- `npm run build` — passed.
- `npm run test:e2e -- tests/e2e/round-259-reliability-duels.spec.ts --workers=1 --reporter=line` — **6 passed**; all five Mara levels won with the
  progressed build, level five stayed locked before progression, multiple
  failures were navigable with decisive-deadline default, and offline reload
  replay passed. The new 320×693 lane exercised normal text,
  `data-text-scale="large"`, and stylesheet root 200% with Replay actions and
  What If Policy/Build paging above the fixed nav.
- Retained Round-252 Rival Duels + Round-255 analysis + Round-257 Budget Duels
  browser suites — **25 passed** after the scoped Mara layout change.
- `git diff --check` — passed.
- `npm test -- --coverage=false` — attempted but the package script already
  supplies `--coverage`, so Vitest rejected duplicate option values; the
  canonical unit command above passed all tests.
- `./scripts/verify --profile=development` — intentionally deferred to the
  independent Verifier; no canonical release gate was run in this turn.

## Important architectural decisions

- Mara's pure rules and simulation live in `src/ui/maraDuels.ts`; the
  existing duel ledger remains the persistence/analysis owner. This avoids
  coupling Mara policy calculations to campaign reducers.
- A Mara attempt stores enough deterministic evidence to reconstruct both lanes:
  rule/conditions, policy, per-workload metrics, exact timelines, risks,
  completion/disqualification flags, and failure events. The same guard protects
  start, What If, finish, and reload.
- Mission Critical deliberately mixes interactive, batch, and long-document
  workload identities. Its rival rate is tuned to leave a narrow, build- and
  policy-dependent victory path rather than making max retries/verification
  universally dominant.
- Mara first clears award a separate trophy/history record but no Oren/Sana
  reliability-prep points. Older v1 duel memories gain zero-valued Mara maps.

## Known limitations and risks

- Canonical independent verification and publication remain with the
  independent Verifier. WebKit, native accessibility, hosted deployment, and
  full release checks were not run in this Implementer turn.
- The risk/ETA preview is a direct simulation projection; the recorded lane
  timeline and failure events remain authoritative for results and replay.
- Browser screenshots are generated under ignored output paths.

## Checks not run

- `./scripts/verify --profile=development` — intentionally deferred to the
  independent Verifier per the Orchestrator request.
- WebKit, native accessibility, hosted deployment, and full release checks —
  not run in this Implementer turn.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Candidate handoff — Round 258 Ivo persistence and editor legibility repair

Implementation base: `1a7c6ec5342ecf3b671dbe8d8e041d0ad80d1665`.
Candidate SHA: final commit SHA returned to the Orchestrator after commit.
Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Ivo persistence is now canonical at every boundary. Load, direct replay,
  finish/result recovery, and rematch start revalidate the fixed neutral
  conditions, per-round quotes, workload IDs, rival build, budgets, and both
  actual player/rival simulation lanes. A forged quote, condition, build, OOM,
  capacity, constraint, timeline, or outcome is rejected; a valid settled save
  remains browseable and replayable.
- Canonical Ivo simulation uses the neutral initial state and the same locked
  quotes/conditions/rival-build constructors as a fresh contest. No campaign
  tier, specialization, challenge points, prep, money, unlock, or RNG state can
  alter a loaded or replayed Ivo result.
- The 320px / stylesheet-200% editor keeps the blocked score fully visible,
  shows the expansion action as `+3 · $45`, and uses compact `OOM risk · safer
rig` feedback while retaining the full reason in the control title.

## Plan requirements covered

- V-257-001: forged Ivo quote/condition state cannot survive reload or replay.
- V-257-002: a persisted Ivo OOM or otherwise illegal build cannot retain a
  forged win; the neutral legal save path remains available.
- Ivo Budget Duels fixed-condition, fixed-quote, independent-lane, persistence,
  recovery, and bounded portrait-editor requirements remain covered without
  changing accepted Oren/Sana behavior.

## Verifier findings resolved

- V-257-001 — exact canonical condition/quote and replay-lane validation on
  load, direct replay, result recovery, and rematch start.
- V-257-002 — canonical neutral projection rejects OOM/capacity/constraint
  violations for both lanes before a persisted or rematched attempt can score.
- 320px / 200% editor text crop — compact scoped labels preserve readable
  score, expansion price, and failure guidance inside the fixed deck.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npx vitest run --coverage=false src/ui/rivalDuels.test.ts src/ui/rivalDuels.round255.adversarial.test.ts src/ui/rivalDuels.round257.adversarial.test.ts src/ui/rivalDuels.round258.adversarial.test.ts
npm run lint -- --no-warn-ignored
npx prettier --check src/ui/rivalDuels.ts src/ui/RivalDuelsPanel.tsx src/ui/styles.css src/ui/rivalDuels.round258.adversarial.test.ts tests/e2e/round-257-budget-duels.spec.ts .agent/DECISIONS.md .agent/HANDOFF.md
E2E_PORT=5792 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-257-budget-duels.spec.ts --workers=1 --reporter=line
E2E_PORT=5790 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-255-duel-analysis.spec.ts --workers=1 --reporter=line
E2E_PORT=5791 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-252-rival-duels.spec.ts tests/e2e/career-hierarchy.spec.ts --workers=1 --reporter=line
git diff --check
```

## Checks and exact results

- `npm run typecheck` — passed.
- Focused Vitest — **27 passed** across four Ivo/duel files.
- `npm run lint -- --no-warn-ignored` — passed.
- Prettier check and `git diff --check` — passed.
- Round-257 Budget Duels browser suite — **10 passed** on the final
  fingerprinted validator build (E2E_PORT=5792).
- Retained Round-255 analysis suite — **3 passed**.
- Retained Round-252 Rival Duels + Career hierarchy suites — **14 passed**.
- Screenshot inspection: `output/playwright/round-257-budget-duels/editor-320-200pct.png`
  shows the complete blocked score, `+3 · $45`, and compact OOM guidance.
- `./scripts/verify --profile=development` — intentionally deferred to the
  independent Verifier; no canonical gate was run in this follow-up.

## Important architectural decisions

- A canonical Ivo attempt is validated by reconstructing both real lanes from
  the neutral initial state and exact contest locks, then comparing timeline
  and aggregate metrics with the persisted snapshot. The same validator is
  shared by load/replay and start/rematch paths.
- The validator caches only an object plus its serialized fingerprint, so an
  in-memory mutation cannot reuse a stale validity result. It never mutates a
  save or changes the campaign simulation. Invalid records fail closed to an
  empty active round/result history.
- Blocked editor copy is scoped to the dense large-text view. Full reasons stay
  available through the title/Info affordance, and normal-size constraint text
  is unchanged.

## Known limitations and risks

- Canonical release verification and publication remain with the independent
  Verifier. WebKit, native accessibility, hosted deployment, and full release
  checks were not run in this Implementer turn.
- Browser screenshots are generated under ignored output paths.

## Checks not run

- `./scripts/verify --profile=development` — intentionally deferred to the
  independent Verifier per the Orchestrator request.
- WebKit, native accessibility, hosted deployment, and full release checks —
  not run in this Implementer turn.

## Exact candidate handoff

- Candidate SHA: final commit SHA returned separately after commit.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Candidate handoff — Round 257 Ivo Budget Duels fixed-deck follow-up

Implementation base: `b108c2c71ba9bc35db2414e81135031311703be7`.
Candidate SHA: final commit SHA returned to the Orchestrator after commit.
Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Ivo remains a neutral loaner bench: fixed bedroom CPU / Lantern-3B q4
  baseline, catalog-only prices, no campaign cash, specialization, prep,
  challenge points, unlocks, or RNG state. OOM/capacity failure is blocked and
  cannot produce a positive projected score or enter a race.
- The five real constraints stay visible as live budget, reliability, power,
  processing-count, mixed-workload, net/20, and reason feedback. Processing
  count comes from catalog slot types; the workstation expansion makes level 4's
  at-most-three cap substantive. The neutral starter clears only the opening
  level; later levels need a deliberate legal reliability/cost build.
- Editor navigation is fixed-page: redundant rival/level rails collapse into a
  44px Change control while editing, and result mode gets the same context
  switch at large text. Starting a race closes setup context. Change restores
  rival/level access without a nested page or scroll.
- Expanded loaner slots use four-slot pages with explicit previous/next controls
  and a page indicator. Compact What If uses a single 44px slot-cycle control,
  keeping hardware/module/slot/expansion/reset actions reachable at 320px and
  stylesheet 200% root text.
- What If is a real editable Ivo loaner build, preserving locked quote,
  conditions, prep, workload IDs, and catalog rules across reload. Opponent
  inspection, Replay, Breakdown, Revenge, loss → tune → settled WIN, trophies,
  stale recovery, and offline/reload behavior remain in Career Rival Duels.
- Every visible button, select, and disclosure is checked against every real
  overflow ancestor. Large analysis hides only its compact record header while
  open; Oren/Sana record visibility after analysis remains unchanged.

## Plan requirements covered

- Ivo — Budget Duels: complete five-level playable rival with fair independent
  conditions/quotes, real distinct mixed workloads, animated race/result/margin,
  opponent inspection, progression/trophies, persistence/reload/offline,
  Replay/Breakdown/What If editing, one-tap Revenge, loss-to-tune recovery,
  boundary guards, and campaign isolation.
- Preserves accepted Oren/Sana behavior and D-176–D-189 fixed-deck,
  deterministic-contest, save-recovery, reward, and geometry boundaries.

## Verifier findings resolved

- Pre-freeze 257 issues: editor/result clipping, hidden Change access, expanded
  slot overflow, overlapping large-text record/rival chrome, processing-cap
  reachability, blocked OOM score, mixed quote parity, and visible control-hit
  bounds. Covered by the focused Round-257 suite and retained Round-252/255 +
  Career hierarchy geometry suites.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npx vitest run --coverage=false src/ui/rivalDuels.test.ts src/ui/rivalDuels.round255.adversarial.test.ts
npm run lint -- --no-warn-ignored
npx prettier --check src/ui/RivalDuelsPanel.tsx src/ui/rivalDuels.ts src/ui/rivalDuels.test.ts src/ui/styles.css tests/e2e/round-257-budget-duels.spec.ts .agent/DECISIONS.md .agent/HANDOFF.md
E2E_PORT=5785 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-257-budget-duels.spec.ts --workers=1 --reporter=line
E2E_PORT=5786 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-255-duel-analysis.spec.ts --workers=1 --reporter=line
E2E_PORT=5787 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-252-rival-duels.spec.ts tests/e2e/career-hierarchy.spec.ts --workers=1 --reporter=line
git diff --check
```

Playwright uses the pinned `@playwright/test` dependency and ignored
repository-local `.cache/ms-playwright`; the test runner starts deterministic
loopback servers and cleans them up. Screenshots:

- `output/playwright/round-257-budget-duels/entry-editor-393.png`
- `output/playwright/round-257-budget-duels/race-393.png`
- `output/playwright/round-257-budget-duels/result-opponent-393.png`
- `output/playwright/round-257-budget-duels/what-if-393.png`
- `output/playwright/round-257-budget-duels/editor-320-expanded.png`
- `output/playwright/round-257-budget-duels/editor-320-200pct.png`
- `output/playwright/round-257-budget-duels/result-320-200pct.png`
- `output/playwright/round-257-budget-duels/what-if-320-200pct.png`

## Checks and exact results

- `npm run typecheck` — passed after the fixed-page and slot-cycle edits.
- Focused Vitest (`rivalDuels`, retained Round 255 adversarial) — **20 passed**.
- `npm run lint -- --no-warn-ignored` — passed.
- Prettier check on changed UI, tests, decisions, and handoff — passed.
- Full focused Round-257 browser suite — **10 passed** after paged slots,
  compact What If cycle, and final analysis-header scope. Coverage includes
  neutral/fresh and unlocked brackets, cap boundary, sequential five wins,
  loss → tune → Revenge → settled WIN, stale/reload, mixed lock parity,
  reduced motion, 320/393, 200% root, ancestor clipping, and centered hits.
- Retained Round-255 analysis suite — **3 passed**.
- Retained Round-252 Rival Duels + Career hierarchy — **14 passed**.
- `git diff --check` — passed.
- `./scripts/verify --profile=development` — intentionally deferred to the
  independent Verifier under the sequential protocol.

## Important architectural decisions

- Ivo budget pricing/projection remains pure over a loaner clone; no campaign
  reducer/action receives purchase, unlock, specialization, or prep commands.
- The Ivo contest lock stores budget, constraint kind, rival build/spend,
  per-round quotes, and workload IDs in immutable `DuelAttempt`; What If,
  Revenge, rematch, reload, and offline resume cannot silently resample it.
- OOM/capacity failure is never a successful attempt, even if a benchmark emits
  partial metrics. The fixed rival is validated through the same neutral loaner
  rules as a player build.
- Fixed context rails are CSS-scoped to Ivo editor/result/analysis states; the
  retained Oren/Sana record and Career hierarchy stay visible after analysis.

## Known limitations and risks

- Canonical release verification and publication remain with the independent
  Verifier. `./scripts/verify --profile=development` is intentionally not run
  in this follow-up, per the Orchestrator request.
- Browser screenshot files are generated artifacts under ignored output paths;
  exact paths are listed above for independent inspection.
- WebKit, native accessibility, hosted deployment, and full release checks are
  not run in this Implementer turn.

## Checks not run

- `./scripts/verify --profile=development` — intentionally deferred to the
  independent Verifier.
- WebKit, native accessibility, hosted deployment, and full release checks —
  not run in this Implementer turn.

## Exact candidate handoff

- Candidate SHA: final commit SHA returned separately after commit.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Candidate handoff — Round 256 Duel Analysis & Revenge recovery repair

Implementation base: `d065f5a0726cabba666df1cc38f4d0159eb1f8c9`.
Candidate SHA: pending commit. Independent Verifier review and publication
remain pending.

## Implemented behavior summary

- Finished active-round reload now requires the complete immutable attempt
  snapshot to byte-match its persisted result, including build, lanes,
  conditions, metrics, and lifecycle fields. A summary-only match cannot
  resurrect a hand-edited analysis.
- `startDuel` validates the fully simulated attempt through the same semantic
  validator used by reload and finish. Impossible bounded races (including an
  Oren lane that cannot reach twenty successes) return a user-visible error and
  leave memory inactive; What If and Revenge inherit the same guard.

## Plan requirements covered

- Duel Analysis & Revenge recovery: valid finished-round reload remains
  browseable, malformed/mismatched records fail closed, and no unfinishable
  attempt can enter the UI or storage.
- Preserves the existing replay, What If, Revenge, rematch, persistence,
  offline, and fixed portrait-deck behavior from D-176–D-185.

## Verifier findings resolved

- V-255-001: finished active restore now compares the complete saved attempt,
  not only scalar result summaries.
- V-255-002: final start validation rejects races that cannot satisfy their
  rival objective within the bounded simulation and leaves no stuck active
  attempt.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npx vitest run --coverage=false src/ui/rivalDuels.test.ts src/ui/rivalDuels.round255.adversarial.test.ts
npm run typecheck
npm run build
E2E_PORT=5722 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-255-duel-analysis.spec.ts
npm run format:check
npm run lint
git diff --check
```

Playwright uses the pinned `@playwright/test` dependency and ignored
repository-local `.cache/ms-playwright`; the app starts on deterministic
loopback through the repository test runner. The canonical
`./scripts/verify --profile=development` run is intentionally deferred to the
independent Verifier under the sequential protocol.

## Checks and exact results

- `npx vitest run --coverage=false src/ui/rivalDuels.test.ts src/ui/rivalDuels.round255.adversarial.test.ts` — **13 passed**.
- `npm run typecheck` — passed.
- `npm run build` — passed (Vite production bundle; chunk-size advisory only).
- Round 255 focused browser suite — **3 passed** (including valid reload,
  What If, same-sequence Revenge, 320/393, and 200% fixed-deck coverage).
- `npm run format:check`, `npm run lint`, and `git diff --check` — passed.

## Important architectural decisions

- A finished result is the authority for resuming its active analysis only
  when its stored `attempt` is an exact snapshot match. Legacy results without
  an attempt remain honest history and cannot restore a fabricated race.
- The simulation constructs one candidate `DuelAttempt`, validates it before
  storing it, and returns the original memory on failure. This keeps the UI,
  What If, and Revenge paths fail-closed without mutating rewards or live
  simulation state.

## Known limitations and risks

- Canonical release verification, publication, and the parked commercial gate
  remain with the independent Verifier.
- Legacy results created before timeline snapshots can show their outcome but
  cannot truthfully offer replay/What If; the UI labels those records as legacy.

## Checks not run

- `./scripts/verify --profile=development` — intentionally deferred to the
  independent Verifier under the sequential protocol.
- WebKit, native accessibility, hosted deployment, and full release checks —
  not run in this Implementer turn.

## Exact candidate handoff

- Candidate SHA: pending commit.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Candidate handoff — Round 255 Duel Analysis & Revenge

Implementation base: `59b4894f022afc98bd1f8eb824f3292d439eb8cd`.
Candidate SHA: pending commit. Independent Verifier review and publication
remain pending.

## Implemented behavior summary

- Finished Oren and Sana rounds persist an immutable attempt snapshot with both
  real lane timelines, exact locked quote/conditions, metrics, costs, failures,
  outcome, and build. Corrupt/mismatched result snapshots fail closed; legacy
  results remain browseable with an honest unavailable-analysis fallback.
- Added compact tabbed Round Analysis: timeline replay with play/pause/scrub,
  numeric lane scores, a deterministic jump to Oren's first-twenty decisive
  frame, honest first-lead/tie/overtake handling, side-by-side time/failure-loss
  /gross/cost/net breakdown, and recorded-data-only recommendations.
- Failure loss is now the sum of each failed attempt's recorded elapsed interval,
  including processing and retry delay, rather than a catalog penalty estimate.
- Added read-only What If projections for current, owned Build Lab presets,
  historical owned duel builds, and a legal one-step compute quick tune. The
  projection reuses the exact quote/20 conditions/saved prep bonus, shows
  aligned Original/Projected/Delta signed margins plus one concise tip, never
  mutates live state/results/rewards, marks unavailable builds, and starts
  Revenge only after a fresh eligibility guard. Rematch uses the same saved
  prep lock.
- Breakdown now has one visible recorded Action line; full W/L/T, streak, and
  best-margin detail is readable from the Info popover even when the compact
  200% header hides secondary copy.
- Oren losing-round tips now say to raise compute allocation to cut time, while
  a winning What If says the projected Oren seconds. Sana tips stay in net
  dollars. No tip promises recovery of the full original gap or failed-time
  total.
- Added durable per-rival W/L/tie, win streak, best margin, and compact
  recent-result browsing. The summary survives the bounded 50-result rotation;
  legacy saves without it derive only from available results. Revenge starts
  the selected build against the same rival, level, quote, conditions, and prep.
  Active races hide non-actionable rival tabs so both lanes and the footer remain
  inside the fixed portrait deck.
- Added focused unit and Playwright coverage for Oren and Sana loss → replay →
  What If → real Revenge win, saved-prep parity after later trophies, non-
  overtake replay semantics, read-only storage, malformed timeline/result
  recovery, reload, portrait 320/393, 200% text, 320px large-text history,
  both-axis clip ancestors,
  center hit bounds for stats/history/replay/What If/result, screenshots, and
  retained Career / Rival Duels geometry.

## Plan requirements covered

- Duel Analysis & Revenge: real replay, performance attribution from recorded
  facts only, fair same-contest What If, persistent rivalry history, and one
  explicit rematch action.
- Preserves D-176–D-181: deterministic shared lanes, rival fairness, reward
  idempotence, semantic timeline validation, fixed deck, 44px controls,
  reduced-motion-safe CSS, keyboard/touch controls, reload/offline resume, and
  no nested duel scroll surface.

## Verifier findings resolved

- Pre-freeze 255 gaps resolved: decisive Oren winner frame and numeric replay
  scores; no-overtake/tie semantics; timeline-derived failure time; saved-prep
  What If/Revenge/Rematch parity; original/projected/delta plus actionable
  recommendation copy; durable per-rival history summaries beyond the recent
  rotation; visual comparison/recommendation duplication; readable per-rival
  stats; and 320/393 × normal/200% geometry/hit evidence across Replay,
  Breakdown, What If, Result, History, and Info.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npx vitest run --coverage=false src/ui/rivalDuels.test.ts
npm run typecheck
E2E_PORT=5722 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-255-duel-analysis.spec.ts
E2E_PORT=5716 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-252-rival-duels.spec.ts tests/e2e/career-hierarchy.spec.ts
npm run format:check
npm run lint
git diff --check
```

Playwright uses the pinned `@playwright/test` dependency and ignored
repository-local `.cache/ms-playwright`; the app starts on deterministic
loopback through the repository test runner. The canonical `./scripts/verify
--profile=development` run is intentionally deferred to the independent
Verifier under the sequential protocol.

## Checks and exact results

- `npx vitest run --coverage=false src/ui/rivalDuels.test.ts` — **11 passed**.
- `npm run typecheck` — passed.
- `npm run build` — passed (Vite production bundle; chunk-size advisory only).
- Round 255 focused browser suite — **3 passed** (Oren loss → replay → What If
  → real win, Sana loss → replay → What If → same-sequence win, reload, saved
  analysis/history reopen, 320/393, 200%, large-text history, no side effects,
  both-axis clip and centered control bounds, plus replay/history/What If
  /Info screenshots and copy-correctness assertions).
- Retained Career + Rival Duels browser suite — **14 passed**.
- `npm run format:check`, `npm run lint`, and `git diff --check` — passed.

## Important architectural decisions

- `DuelAttempt` is the single source for replay and breakdown; no reconstructed
  timings or invented failure causes are displayed. Oren's decisive point is
  the first twenty-success frame; failed-attempt loss sums recorded timeline
  intervals.
- What If calls the existing pure duel projection with `active: null` and an
  explicit quote/condition/prep lock. Revenge and ordinary Rematch call
  `startDuel` again with that same lock, so the final eligibility check remains
  authoritative.
- Candidate history is bounded by the existing 50-result memory cap while
  compact per-rival stats persist independently. Legacy saves without stats use
  only their available results. The quick tune changes only compute allocation
  and is still run through owned-build eligibility.
- The fixed Career deck remains page-scoped. During an active race, rival
  selection is removed from the visual deck because it cannot be used until
  the race ends; both actual lanes and the countdown footer remain visible. At
  explicit 200% root text, the recent-history row stays in the same fixed deck
  using only scoped gap/padding reductions.

## Known limitations and risks

- Canonical release verification, publication, and the parked commercial gate
  remain with the independent Verifier. Rival balance is unchanged.
- Legacy results created before timeline snapshots can show their outcome but
  cannot truthfully offer replay/What If; the UI labels those records as legacy.

## Checks not run

- `./scripts/verify --profile=development` — intentionally deferred to the
  independent Verifier under the sequential protocol.
- WebKit, native accessibility, hosted deployment, and full release checks —
  not run in this Implementer turn.

## Exact candidate handoff

- Candidate SHA: pending commit.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Previous candidate handoff — Round 253 Rival Duels semantic/layout follow-up

Implementation base: `aef4a890805717239a582016860c50508a66d7aa`.
Candidate SHA: pending commit. Independent Verifier review and publication
remain pending.

## Implemented behavior summary

- Active duel persistence now validates lane semantics, not only shape:
  success counters advance exactly by each boolean success, gross/cost totals
  are cumulative, and signed net equals gross minus cost. Oren requires twenty
  successful jobs (including retries); Sana requires exactly twenty attempts.
  Corrupted player or rival lanes are discarded on resume.
- Sana's visual race meter advances on attempts from 0/20 while its score
  remains signed net. A negative first job can no longer render a full meter.
- Rival Duels retains the Career disclosure hierarchy and uses one scoped
  fixed-deck cascade for 320/393px portrait and 200% root text. The rival page
  alone receives the compact page height; retained Career pages keep their
  destinations and order. The large-text pager count is bounded so the cast
  header remains non-overlapping.
- Added semantic corruption regression coverage for both rivals, Sana meter
  geometry coverage, and the retained Career hierarchy expectation.

## Plan requirements covered

- V-252-001: semantic timeline validation covers both rival lanes and success
  flag/counter disagreement recovery.
- V-252-002: fixed-deck scope, `.career-disclosure` hierarchy, 44px controls,
  page-specific sizing, retained Career page ordering, and 320/393px plus 200%
  layout checks.

## Verifier findings resolved

- V-252-001 resolved by semantic `validTimeline` and objective-specific
  completion validation in `validAttempt`.
- V-252-002 resolved by scoped compact CSS, 44px build/level/actions, and the
  retained Career hierarchy class.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npx vitest run --coverage=false src/ui/rivalDuels.test.ts
npm run format:check
npm run lint
npm run typecheck
E2E_PORT=4181 npm run test:e2e -- tests/e2e/round-252-rival-duels.spec.ts --workers=1
E2E_PORT=4186 npm run test:e2e -- tests/e2e/career-hierarchy.spec.ts tests/e2e/compact-surfaces.spec.ts tests/e2e/round-123-surface-sweep.spec.ts tests/e2e/round-226-cast-rivals.spec.ts tests/e2e/verifier-round-121-compact.spec.ts tests/e2e/verifier-round-122-adversarial.spec.ts tests/e2e/verifier-round-123-independent.spec.ts tests/e2e/verifier-round-128-independent.spec.ts tests/e2e/verifier-round-252-adversarial.spec.ts --workers=1
git diff --check
```

Playwright uses pinned `@playwright/test` and the ignored repository-local
`.cache/ms-playwright` browser cache. Refreshed screenshots:

- `output/playwright/round-252-duels/entry-393.png`
- `output/playwright/round-252-duels/race-393.png`
- `output/playwright/round-252-duels/sana-race-393.png`
- `output/playwright/round-252-duels/result-393.png`
- `output/playwright/round-252-duels/large-393.png`

## Checks and exact results

- focused unit — **8 passed** (`src/ui/rivalDuels.test.ts`), including both
  semantic lane-corruption recovery cases.
- typecheck, lint, and format check — passed.
- Rival Duels browser journey — **11 passed**: entry/race/result, Sana
  attempts meter, reload/offline, malformed recovery, 320px, 200% text,
  Build Lab return, exact rematch, and capped reward copy.
- impacted retained layout/adversarial browser lane — **48 passed** across
  Career hierarchy, compact surfaces, round-123 sweeps, cast rivals,
  verifier rounds 121/122/123/128, and round-252 adversarial checks.
- `git diff --check` — pending final run after documentation edit.

## Important architectural decisions

- Timeline validation is a semantic invariant at the save boundary. The same
  predicate protects reload, offline resume, finished-result replay, and both
  rival objectives; no active lane is reconstructed from counters.
- Fixed-deck CSS scopes page sizing to the page containing Rival Duels, so
  other Career pages retain their established geometry while the duel board
  remains no-scroll at compact portrait sizes.

## Known limitations and risks

- Canonical release verification and publication remain with the independent
  Verifier. Rival balance values remain deterministic design data.

## Checks not run

- `./scripts/verify --profile=development` — intentionally deferred to the
  independent Verifier under the sequential protocol.
- WebKit, native accessibility, hosted deployment, and full release checks —
  not run in this Implementer turn.

## Exact candidate handoff

- Candidate SHA: pending commit.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Previous candidate handoff — Round 252 Rival Duels follow-up

Implementation base: `09b9e96b2bd392fd3ef8f3434f880ad98e661d53`.
Candidate SHA is returned separately after commit. Independent Verifier review
and publication remain pending.

## Implemented behavior summary

- Replaced player-derived rival projections with a deterministic, persisted
  two-lane contest: one locked quote and twenty shared job conditions.
- Oren now runs until twenty successful jobs, retrying failures with real
  elapsed delay and recording attempts. Sana runs exactly twenty attempts and
  records signed gross minus every attempt cost, including negative net.
- Rival rate, reliability, cost, and failure delay are independent fixed
  per-level configurations. Build changes alter only the player lane; rival
  timeline, quote, and conditions stay unchanged.
- Race animation reads cumulative persisted lane timelines. The player lane
  uses the equipped-rig marker while each rival lane shows its cast portrait.
  Results show
  success/attempt counts or signed net, explicit margin/tie handling, and the
  current bottleneck, with large live scores and visually expanding cumulative
  meters.
- Duel prep now selects the real current build, owned Build Lab preset, or
  valid historical duel build. A loss offers Tune build in Build Lab; the
  Inspect Build Lab page has an explicit Return to Rival Duels action.
- Each of the ten first-clear trophies grants +0.5 percentage points of
  explicit player reliability preparation, capped at +5% only after all ten;
  rematches say `Already cleared` and never grant another point. The bonus
  never weakens the rival. Saved old trophy/history records survive, while old
  or malformed active races are discarded rather than reconstructed.
- At normal and explicit 200% root text, Rival Duels remains a compact fixed
  deck: both rivals, all level controls, build selection, Start, Tune, and
  result actions stay visible and center-hit-testable. Explanatory copy is
  behind the corner Info control; the enlarged screenshot no longer cuts the
  duel header away.
- The five levels for each rival are proven by sequential actual wins. Sana's
  final two levels use a legal owned efficiency build; her level-five target is
  attainable but no longer an identical easy clear. Duplicate cleared levels
  normalize to one trophy; gaps, invalid counters, and orphaned finished
  attempts fail closed. The UI explicitly shows the +5% prep cap after all ten
  first clears.

## Plan requirements covered

- Round-252 Rival Duels: both rivals, five levels, same locked workloads/quotes,
  deterministic fair conditions, actual owned build selection, animated race,
  loss/recovery path, sequential actual wins, records/trophies, exact rematches,
  and meaningful permanent reward.
- Preserves D-145/D-146 and D-161–D-175 Career pager destinations/order,
  compact fixed-deck presentation, portraits, reduced motion, and 320/393px
  plus 200% root text reachability.
- Rule of Three evidence: valid race, malformed/locked recovery, and
  reload/offline/non-mutating lifecycle. Unit coverage proves all ten levels
  are sequential actual wins with eligible builds, and both Oren and Sana
  demonstrate loss → changed build → win while their opponent lane remains
  fixed; malformed storage covers duplicate normalization, non-contiguous
  levels, and fake finished-active rejection.

## Verifier findings resolved

- Removed Sana's `playerMetric * margin` opponent derivation and all metric
  clamping.
- Replaced the ten-minute projection with the requested 20-job/20-attempt
  contest accounting.
- Added real failure retries, cumulative timelines, shared condition/quote
  persistence, independent rival targets, selectable owned builds, and Build
  Lab return navigation.
- Added fixed-deck 200% text containment, portrait-led race lanes, control
  rectangle/center hit tests, sequential ten-win balance evidence, exact
  rounded rematch replay, duplicate trophy normalization, contiguous-level
  validation, fake completion rejection, distinct player/rival identity, and
  capped reward copy.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npx vitest run --coverage=false src/ui/rivalDuels.test.ts
npm run format:check
npm run lint
npm run typecheck
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-252-rival-duels.spec.ts --workers=1
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/career.spec.ts tests/e2e/round-243-build-optimization.spec.ts --workers=1
git diff --check
```

Playwright uses pinned `@playwright/test` and the ignored repository-local
`.cache/ms-playwright` browser cache. Focused browser evidence screenshots:

- `output/playwright/round-252-duels/entry-393.png`
- `output/playwright/round-252-duels/race-393.png`
- `output/playwright/round-252-duels/sana-race-393.png`
- `output/playwright/round-252-duels/result-393.png`
- `output/playwright/round-252-duels/large-393.png`

## Checks and exact results

- focused unit — **7 passed** (`src/ui/rivalDuels.test.ts`), including ten
  sequential actual wins, Sana's legal level-five build, rounded rematch
  replay, duplicate/invalid trophy recovery, contiguous-level rejection, and
  valid-finished versus orphaned-active persistence.
- typecheck — passed.
- lint — passed.
- `npm run format:check` — passed.
- `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e --
tests/e2e/round-252-rival-duels.spec.ts --workers=1` — **11 passed**:
  entry/race/result with equipped-rig and Oren portrait assertions, Sana race
  portrait capture, and
  rematch/reload, preset selection plus Build Lab return after loss,
  malformed memory, offline resume, capped reward copy, 320px reduced
  motion/clipping, full 320/393px 200% control rectangle/center hit testing,
  and exact rematch after changing builds.
  The first sandbox launch could not bind loopback (`EPERM`); the same command
  reran with approved loopback access and passed.
- retained Career + Build Lab browser lane — **20 passed, 1 transient timeout**;
  the unrelated Career Worker persistence test was rerun in isolation and
  passed (**1 passed**).
  Rerun command: `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/career.spec.ts -g "visibly holds a failed Career save" --workers=1`.
- screenshots inspected from all five paths above; Oren and Sana race captures
  show the equipped-rig player marker against the correct rival portrait, and
  the 200% capture keeps the full Rival Duels board and result controls in
  frame.

## Important architectural decisions

- `src/ui/rivalDuels.ts` is pure projection/record logic. `startDuel` snapshots
  the selected owned build and never dispatches queue, resource, ledger, or
  settlement commands.
- Timeline points are immutable attempt data; reload/offline resumes the same
  sequence rather than recalculating a rival. Sana net is intentionally signed.
- `duelBuildCandidates` deduplicates current, presets, and valid result builds;
  Build Lab navigation is an explicit return path, not a new primary tab.
- See D-177–D-179 in `.agent/DECISIONS.md` for the fairness, reward, identity,
  prep, and save boundaries.

## Known limitations and risks

- Rival target arrays are deterministic design values; later balance passes may
  tune them without changing the saved-attempt contract.
- The Worker continues ordinary idle ticks while a duel is open; duel logic
  does not spend resources or create live records.
- WebKit, native accessibility, hosted deployment, and the canonical release
  verifier remain outside this Implementer turn.

## Checks not run

- `./scripts/verify --profile=development` — intentionally deferred to the
  independent Verifier under the sequential protocol.
- Full-release commercial, WebKit, native, and hosted checks — not run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit. Parent Orchestrator receives the exact
  SHA and focused command results directly.

# Candidate handoff — Round 251 Jobs action geometry repair

Implementation base: `59f9ce2e56b894c7b659b9b43a48b175f8461128`. Candidate SHA
is returned separately after commit. Independent Verifier review and publication
remain pending.

## Implemented behavior summary

- Repaired the Jobs operational Queue/Pause-or-Resume/Clear row so large root
  text uses a bounded two-row grid: Queue spans the first row and the two
  secondary controls have independent columns. No intrinsic-width action
  carousel remains in the selected-workload deck.
- Applied the repair to both pinned and unpinned challenge-tracker states,
  while excluding the existing onboarding funding composition, which retains
  its dedicated compact layout.
- Added a browser geometry regression covering 320/393 CSS px, 100/200% root
  text, unpinned/active/paused/reload states, every action rectangle, center
  hit-testing, fixed-navigation clearance, and document horizontal overflow.

## Plan requirements covered

- V-250-001: pinned Jobs action controls remain reachable inside the portrait
  deck at large text; the adjacent unpinned state receives the same protection
  against the same intrinsic-width failure.
- D-173/D-174/D-175: pinned tracker docking remains in existing header space;
  operational controls stay reachable without adding scroll or obscuring the
  fixed navigation; onboarding funding geometry remains unchanged.

## Verifier findings resolved

- V-250-001 exact retained probe: **2/2 passed** at 320/393 CSS px and 200%
  root text.
- New Round 251 matrix: **16/16 passed** across pinned/unpinned adjacent
  states, active/paused jobs, reload/resume, 320/393 CSS px, and 100/200%.
- Retained adjacent challenge/layout/impact lane: **45/45 passed**.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
E2E_PORT=5646 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-251-jobs-action-geometry.spec.ts tests/e2e/verifier-round-250-adversarial.spec.ts --workers=1 --reporter=line
E2E_PORT=5645 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-248-challenge-tracking.spec.ts tests/e2e/round-245-optimization-challenges.spec.ts tests/e2e/round-243-build-optimization.spec.ts tests/e2e/round-217-pipeline-impact.spec.ts tests/e2e/round-232-economy-layout.spec.ts tests/e2e/compact-surfaces.spec.ts tests/e2e/verifier-round-248-adversarial.spec.ts tests/e2e/round-218-fixed-deck.spec.ts --workers=1 --reporter=line
npm run format:check
npm run typecheck
npm run lint
git diff --check
```

Results: the final focused geometry run (including the exact V-250-001 probe)
passed **18/18**; the retained adjacent lane passed **45/45**. Browser runs use
the ignored repository-local
`.cache/ms-playwright` cache and Playwright-managed loopback servers.

## Important architectural decisions

- The repair is CSS-local to the selected-workload `.job-actions` deck. It
  keeps the existing Queue/Pause/Clear DOM and engine commands, changes no save
  schema or simulation behavior, and introduces no new scroll owner.
- The pinned selector remains explicit for the docked tracker. A second
  large-text selector covers the same operational row when no tracker is
  pinned, excluding `.has-opening-funding-deck` so its existing onboarding
  composition is not overridden.
- The regression uses real saved simulation state and real browser hit tests;
  it does not call `scrollIntoView` or substitute text-only assertions.

## Known limitations and risks

- Full-release commercial, WebKit, native, physical performance, and hosted
  deployment checks remain outside this development candidate.
- The canonical development gate is deferred to the independent Verifier under
  the sequential protocol.

## Checks not run

- `./scripts/verify --profile=development` was intentionally not run by this
  Implementer, per the sequential verifier protocol.
- Full-release commercial, WebKit, native, and hosted deployment checks were
  not run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit. Parent Orchestrator receives the exact
  SHA and focused command results directly.

# Candidate handoff — Round 250 pinned tracker retained-layout follow-up

Implementation base: `7861ac55e51c45fdc5522168a7acb3e7220c7525`. Candidate SHA
is returned separately after commit. Independent Verifier review and publication
remain pending.

## Implemented behavior summary

- Docked the valid pinned Build tracker into the existing workstation hero;
  Build no longer inserts a tracker flow row between mission and pipeline.
- Kept Jobs and Upgrades trackers in the existing pager header budget, with a
  fixed 44px dock at normal and 200% text. Compact headings now retain a
  readable challenge name, `current/target` score, recommendation line, and
  44px Info target.
- Scoped the 320px/200% Jobs fix to pinned tracker state: the header is 44px,
  the pager is 414px, and the recovered tail keeps Queue/Pause/Clear above the
  fixed navigation. Unpinned fixed-deck geometry is unchanged.
- Added `scripts/round-250-pinned-matrix.mjs` for reproducible screenshots and
  hit tests across Build, Jobs, and Upgrades at 320/393 CSS px and 100/200%
  root text.

## Plan requirements covered

- V-249 retained fixed-deck geometry across the missing 15 spec files.
- Pinned Jobs/Build/Upgrades remain visible without obscuring header or bottom
  navigation at the required portrait widths and text scale.
- Existing onboarding, goals/ROI, D-161–D-174 challenge/save contracts,
  automation/offline/prestige, shopping projections, and fixed Info disclosure
  remain intact.

## Verifier findings resolved

- The retained 15-spec lane was rerun after the repair: **61/61 passed**.
- The adjacent challenge/layout/impact lane was rerun after the repair:
  **45/45 passed**.
- The pinned matrix covers all 12 combinations; every result reports
  `documentOverflow: false`, `trackerAboveNav: true`, and a successful Info
  center hit. The compact title remains measurable at 320px/200% instead of
  collapsing to a one-letter sliver.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright node --import tsx scripts/round-250-pinned-matrix.mjs
E2E_PORT=5632 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-130-visual.spec.ts tests/e2e/round-138-workshop-stages.spec.ts tests/e2e/round-225-world-identity.spec.ts tests/e2e/verifier-round-121-compact.spec.ts tests/e2e/verifier-round-121-normal.spec.ts tests/e2e/verifier-round-122-adversarial.spec.ts tests/e2e/verifier-round-123-independent.spec.ts tests/e2e/verifier-round-126-hit-testing.spec.ts tests/e2e/verifier-round-128-independent.spec.ts tests/e2e/verifier-round-133-independent.spec.ts tests/e2e/verifier-round-134-independent.spec.ts tests/e2e/verifier-round-136-independent.spec.ts tests/e2e/verifier-round-137-adversarial.spec.ts tests/e2e/verifier-round-138-adversarial.spec.ts tests/e2e/verifier-round-219-adversarial.spec.ts --workers=1 --reporter=line
E2E_PORT=5633 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-248-challenge-tracking.spec.ts tests/e2e/round-245-optimization-challenges.spec.ts tests/e2e/round-243-build-optimization.spec.ts tests/e2e/round-217-pipeline-impact.spec.ts tests/e2e/round-232-economy-layout.spec.ts tests/e2e/compact-surfaces.spec.ts tests/e2e/verifier-round-248-adversarial.spec.ts tests/e2e/round-218-fixed-deck.spec.ts --workers=1 --reporter=line
git diff --check
```

Results: retained 15-spec lane 61/61; adjacent challenge/layout lane 45/45;
pinned matrix 12/12 geometry and screenshots. Browser runs use the ignored
repository-local `.cache/ms-playwright` cache and Playwright-managed loopback
servers. Canonical `./scripts/verify --profile=development` is intentionally
deferred to the fresh independent Verifier.

Screenshot evidence (all 12 files):
`output/playwright/round-250-pinned/{build,jobs,upgrades}-{320,393}-{16,32}.png`.
Representative inspected files: `build-320-32.png`, `jobs-320-32.png`, and
`upgrades-320-32.png`; each shows the pinned challenge name, compact score,
recommendation, and Info target without pushing the navigation band.

## Important architectural decisions

- Build's tracker is absolutely positioned only inside the workstation hero;
  the central workstation action and mission/pipeline ordering remain intact.
- Docked tracker heading density is local to `.challenge-tracker.compact.docked`:
  no global mission, market, or inventory geometry override was restored.
- The narrow Jobs rule is conditional on both the pinned tracker and the exact
  320px/720px viewport budget; no-pin Jobs keeps the accepted baseline.

## Known limitations and risks

- Full-release commercial, WebKit, native, physical performance, and hosted
  deployment checks remain outside this development candidate.
- Canonical `./scripts/verify --profile=development` remains the independent
  Verifier's responsibility.

## Checks not run

- Canonical `./scripts/verify --profile=development` was not run by this
  Implementer, per the sequential verifier protocol.
- Full-release commercial, WebKit, native, and hosted deployment checks were
  not run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit. Parent Orchestrator receives the exact
  SHA and focused command results directly.

# Candidate handoff — Round 250 retained fixed-deck repair

Implementation base: `37d473f95631cef2f0189721c666725528230453`. Candidate SHA
is returned separately after commit. Independent Verifier review and publication
remain pending.

## Implemented behavior summary

- Removed the unconditional tracker flow row from normal Build, Jobs, and
  Upgrades surfaces. A valid pinned tracker is now docked in the existing
  `SurfacePager` header; Build Lab retains its detailed tracker surface.
- Restored the no-pin Upgrades header shape by passing the existing Auto
  Upgrades action directly when no tracker is pinned. Pinned header actions
  remain compact and 44px-reachable.
- Added a 320px/200% personal-goal budget that keeps the 44px goal picker and
  both `Focus this goal` actions above navigation while moving secondary impact
  copy to the existing details route.
- Added a 320px/200% simultaneous-goal rail budget scoped to the live-goal
  mission only. The objective, presentation controls, three cards, and 11px
  progress rows stay inside the mission clipping ancestor.
- Restored the Build Lab compact tracker’s 54px large-text budget, scoped to
  `.optimization-challenges`, preserving Round 245 medal-panel bounds without
  reintroducing global deck geometry overrides.

## Plan requirements covered

- V-249 fixed-deck contract across Build, Jobs, Upgrades, Build Lab, onboarding,
  malformed pin, reload, 320/393 CSS px, and 100/200% text.
- Pinned tracking remains visible and actionable; unpinned surfaces retain
  their accepted baseline geometry.
- Existing onboarding, goals/ROI, D-161–D-172 challenge/save contracts,
  automation/offline/prestige, shopping projections, and fixed Info disclosure
  remain intact.

## Verifier findings resolved

- `V-249-001` — Jobs fixed-deck controls no longer clip after tracker removal
  from normal flow; retained 320/393 and 100/200% sweep passes.
- `V-249-002` — Upgrades focus actions and Build Lab actions remain reachable;
  no-pin Upgrades no longer gains a wrapper-induced overflow row.
- `V-249-003` — simultaneous goals, malformed-pin 200% text, and opening-deck
  geometry remain inside their real clipping ancestors.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npm run build
npx vitest run --coverage=false src/ui/challengeTracking.test.ts src/ui/challengeTracking.round248.adversarial.test.ts
E2E_PORT=5623 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-123-surface-sweep.spec.ts tests/e2e/round-148-upgrades-focus-deck.spec.ts tests/e2e/round-224-opening-deck.spec.ts tests/e2e/round-234-simultaneous-goals.spec.ts tests/e2e/verifier-round-223-adversarial.spec.ts --workers=1 --reporter=line
E2E_PORT=5627 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-248-challenge-tracking.spec.ts tests/e2e/round-245-optimization-challenges.spec.ts tests/e2e/round-243-build-optimization.spec.ts tests/e2e/round-217-pipeline-impact.spec.ts tests/e2e/round-232-economy-layout.spec.ts tests/e2e/compact-surfaces.spec.ts tests/e2e/verifier-round-248-adversarial.spec.ts tests/e2e/round-218-fixed-deck.spec.ts --workers=1 --reporter=line
git diff --check
```

Results: focused challenge unit lane 33/33; retained Round 249 fixed-deck
lane 21/21; complete retained challenge/layout lane 45/45; format, lint,
typecheck, build, and diff checks passed. Browser runs use the ignored
repository-local `.cache/ms-playwright` cache and Playwright-managed loopback
servers. Canonical `./scripts/verify --profile=development` is intentionally
deferred to the fresh independent Verifier.

## Important architectural decisions

- A tracker is a normal flow child only inside Build Lab. Outside it, a valid
  pin occupies existing `SurfacePager` header space; no pin produces no tracker
  row and no baseline layout change.
- Narrow 200% rules are scoped to the exact live challenge/personal-goal seam;
  global mission, market, and inventory ordering overrides were removed.
- The mission rail keeps the two 44px presentation controls, metric-first goal
  cards, and 11px compact progress labels; secondary copy remains available in
  existing detail surfaces.

## Known limitations and risks

- Full-release commercial, WebKit, native, physical performance, and hosted
  deployment checks remain outside this development candidate.
- Canonical `./scripts/verify --profile=development` remains the independent
  Verifier's responsibility.

## Checks not run

- Canonical `./scripts/verify --profile=development` was not run by this
  Implementer, per the sequential verifier protocol.
- Full-release commercial, WebKit, native, and hosted deployment checks were
  not run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit. Parent Orchestrator receives the exact
  SHA and focused command results directly.

# Candidate handoff — Round 249 verifier-finding repair

Implementation base: `2d02a352d79b885a2f798ef52f91a95562a24a55`. Candidate SHA
is returned separately after commit. Independent Verifier review and publication
remain pending.

## Implemented behavior summary

- Speed Demon evidence now anchors elapsed time at the first successful delivery
  in the retained three-entry window. Attempts, successes, observed successful
  rate, and modeled rate remain separate; a leading failure cannot inflate the
  observed rate.
- Recommendations now share the engine's `guaranteedFailure` truth for budget,
  Minimalist, Heavy Lifter, and Low Waste. Impossible Long Document work routes
  to Build with a capacity blocker and never calls the work profitable or sends
  the player to Jobs. Minimalist still reports catalog-derived process count.
- Challenge guidance closes from the keyboard with Escape after Info is opened;
  the listener is mounted only while the fixed dialog is open.
- The mobile fixed-deck upgrade catalogue consistently orders the available
  comparison shelf before the owned baseline, including an unpinned/no-tracker
  state. Real impact cards therefore stay inside the 320/393 viewport and at
  200% root text.

## Plan requirements covered

- Challenge Tracking & Smart Recommendations retained all ten challenge paths,
  observed-vs-projected separation, explicit navigation-only actions, and the
  compact fixed-deck presentation.
- M7D save/UI stability retained deterministic current-build guidance,
  malformed-preference recovery, reload-safe preferences, keyboard/touch
  targets, and no new save schema or simulation command.

## Verifier findings resolved

- `V-248-001` — first-success speed evidence anchor now ignores a failure before
  the first successful delivery.
- `V-248-002` — impossible workload recommendations now use the shared engine
  capacity blocker and avoid misleading profitable claims or Jobs routing.
- `V-248-003` — Info guidance dialog now closes on Escape.
- `V-248-004` — retained fixed-deck available impact card now remains bounded at
  320/393px with 16px/32px root text.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npx vitest run --coverage=false src/ui/challengeTracking.round248.adversarial.test.ts src/ui/challengeTracking.test.ts
E2E_PORT=5600 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-248-adversarial.spec.ts --workers=1 --reporter=line
E2E_PORT=5603 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-218-fixed-deck.spec.ts --workers=1 --reporter=line
E2E_PORT=5604 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-248-challenge-tracking.spec.ts tests/e2e/round-245-optimization-challenges.spec.ts tests/e2e/round-243-build-optimization.spec.ts tests/e2e/round-217-pipeline-impact.spec.ts tests/e2e/round-232-economy-layout.spec.ts tests/e2e/compact-surfaces.spec.ts --workers=1 --reporter=line
npm run typecheck
npm run lint
npm run format:check
git diff --check
```

Focused adversarial tracking unit tests passed 33/33. The Escape browser
regression passed 1/1. The retained fixed-deck suite passed 5/5. The adjacent
challenge/pipeline/economy/compact browser lane passed 39/39. Typecheck, lint,
format, and diff checks passed. Canonical `./scripts/verify --profile=development`
is intentionally deferred to the fresh independent Verifier.

## Important architectural decisions

- Speed evidence uses the same retained run window and counts delivery
  intervals from the first observed success; no forecast is converted into a
  medal claim.
- `estimateWorkloadOffer(...).guaranteedFailure` is the single recommendation
  blocker for capacity-impossible work. The guidance remains read-only and
  navigates to Build for recovery.
- Available-first ordering is a fixed-deck layout contract independent of
  challenge pin state, so shopping impact remains reachable before any swipe.
- Rule-of-Three checks cover normal speed history, leading-failure adversarial
  history, and retained-window lifecycle; normal and impossible recommendations
  plus reload/layout neighbors; and mouse/keyboard Escape plus portrait/large
  text geometry.

## Known limitations and risks

- Full-release commercial, WebKit, native, physical performance, and hosted
  deployment checks remain outside this development candidate.
- The canonical development/full-release gate remains the independent
  Verifier's responsibility.

## Checks not run

- Canonical `./scripts/verify --profile=development` was not run by this
  Implementer, per the sequential verifier protocol.
- Full-release commercial, WebKit, native, and hosted deployment checks were
  not run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit. Parent Orchestrator receives the exact
  SHA and focused command results directly.

# Candidate handoff — Round 248 follow-up: metric-first guidance closure

Implementation base: `8c261e6c39a748f0a3ce785b7e967767f121bc81`. Candidate SHA
is returned separately after commit. Independent Verifier review and publication
remain pending.

## Implemented behavior summary

- Added a versioned, fail-safe tracking preference: pin/change/unpin any
  unlocked challenge from Build Lab, keep recommendations opt-in/out, and
  persist the preference independently from the durable simulation save.
- Added a compact live tracker to Build, Jobs, and Upgrades. It reads settled
  challenge state, current streak fields, next medal, remaining count, and a
  bounded progress bar without introducing a scroll surface or stealing the
  simultaneous-goal pin.
- Added deterministic contextual recommendations for all ten challenges. Each
  recommendation uses the current build, selected workload, locks, cost,
  ownership, and concrete blocker; actions navigate only and never auto-spend.
  Workload Tour and Recovery Artist are labelled observed-only.
- Added same-workload challenge impact to rig/module shopping: real pipeline
  target resolution and metric calculations produce before/after estimates,
  price, threshold fit/miss, observed medal progress, and explicit installed,
  activation, available, unaffordable, locked, or unavailable state.
- Made the compact impact metric a real 11px full-width card row. Compare now
  contains a reachable, scrollable challenge-fit detail for both rig and module
  cards with observed medal, before→after metric, threshold, availability, and
  price. Direct equipped-card rendering no longer collapses to a title sliver.
- Follow-up closure makes the compact line metric-first (`before → after ·
threshold result`), puts the challenge-fit section first in Compare, and
  fixes the label rail so `Installed`, full availability, price, and threshold
  remain visible at 320px and 200% root text. Pinned shopping shelves put a
  real uninstalled rig/module comparison before the owned shelf.
- Added a fixed 44px tracker `Info` target. It opens the full current-build
  recommendation in a fixed, non-clipped dialog with observed/configuration
  provenance. Build Lab controls are short and legible: `Hints on/off`,
  `Track`, `Track next`, `Jobs`, `Build`, `Upgrades`, and `Inspect`.
- Corrected Speed Demon advice to reject projected gains below `+0.1/m`, which
  prevents rounded `+0.0/m` purchase recommendations. It evaluates valid free
  compute-budget steps first (the seeded case now recommends 85% for +0.3/m),
  then material upgrades/save targets, otherwise gives an honest measured-work
  next step. Updated the real Speed Demon screenshot and exact unit/browser
  assertions.
- Corrected Minimalist to count catalog slot types (`findSlot(...).type ===
"process"`), Speed Demon to show observed successful rate separately from
  attempts/forecast, and reliability guidance to avoid a 99.9% prerequisite or
  guaranteed-failure claim.
- Added fitting-next-challenge guidance after medals with explicit tracking
  controls visible even for Bronze/Silver, simultaneous-award handling,
  Gold-complete handling, and an all-complete state. Unpin remains an independent
  action; recommendation-off removes next/recommendation actions. Narrow
  Inspect Build Lab keeps its actions above the fixed navigation band.

## Plan requirements covered

- Challenge Tracking & Smart Recommendations scope for all ten Optimization
  Challenges.
- Fixed-deck/minimal visual presentation, portrait 320/393 layouts, 200% root
  text-scale coverage, reduced-motion-compatible inherited behavior, keyboard
  and touch-sized controls, reload persistence, malformed preference recovery,
  and real clipping-ancestor geometry checks.
- Preserved onboarding, goals/ROI, D-161–D-169 challenge/save contracts,
  automation/offline/prestige behavior, and no new simulation command/schema.

## Verifier findings resolved

- No new immutable verifier finding was supplied for this round. The candidate
  includes focused regression coverage for the requested tracking seam and
  preserves the accepted Round 247 base.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npm run lint
npm run format:check
npx vitest run --coverage=false src/ui/challengeTracking.test.ts src/ui/pipelineExperience.test.ts src/simulation/optimizationChallenges.test.ts
E2E_PORT=4174 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-248-challenge-tracking.spec.ts
E2E_PORT=4176 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-248-challenge-tracking.spec.ts --workers=1
E2E_PORT=4177 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-248-challenge-tracking.spec.ts tests/e2e/round-245-optimization-challenges.spec.ts tests/e2e/round-243-build-optimization.spec.ts tests/e2e/round-217-pipeline-impact.spec.ts tests/e2e/round-232-economy-layout.spec.ts tests/e2e/compact-surfaces.spec.ts --workers=1
E2E_PORT=5521 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-248-challenge-tracking.spec.ts tests/e2e/round-245-optimization-challenges.spec.ts tests/e2e/round-232-economy-layout.spec.ts tests/e2e/compact-surfaces.spec.ts --workers=1
E2E_PORT=4175 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-248-challenge-tracking.spec.ts tests/e2e/round-245-optimization-challenges.spec.ts tests/e2e/round-243-build-optimization.spec.ts tests/e2e/round-217-pipeline-impact.spec.ts tests/e2e/round-232-economy-layout.spec.ts tests/e2e/compact-surfaces.spec.ts --workers=1
E2E_PORT=5517 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-248-challenge-tracking.spec.ts tests/e2e/round-245-optimization-challenges.spec.ts tests/e2e/round-243-build-optimization.spec.ts tests/e2e/verifier-round-241-adversarial.spec.ts tests/e2e/round-218-fixed-deck.spec.ts tests/e2e/round-232-economy-layout.spec.ts tests/e2e/round-233-economy-layout.spec.ts tests/e2e/round-217-pipeline-impact.spec.ts tests/e2e/command-deck.spec.ts tests/e2e/compact-surfaces.spec.ts --workers=1
git diff --check
```

`./scripts/setup` pins dependencies and keeps npm/Playwright caches under the
ignored repository `.cache/` directory. Focused unit, typecheck, lint, and
format checks completed successfully. The follow-up unit lane passed 46/46 and
the focused browser lane passed 6/6 after the final impact-width and no-scroll
guidance fixes. The impacted combined browser lane passed 39/39, including the
12/12 compact fixed-deck cases. Browser evidence inspected from:

- `output/playwright/round-248-followup-pinned-tracker-393.png`
- `output/playwright/round-248-followup-settled-progress-393.png`
- `output/playwright/round-248-followup-upgrade-impact-320.png`
- `output/playwright/round-248-followup-upgrade-detail-320.png`
- `output/playwright/round-248-followup-upgrade-detail-320-200.png`
- `output/playwright/round-248-followup-rig-detail-320.png`
- `output/playwright/round-248-followup-next-suggestion-393.png`
- `output/playwright/round-248-followup-speed-advice-393.png`

## Important architectural decisions

- Tracking is advisory UI state, separate from the simulation save. It is
  validated on read and never part of challenge scoring or reset/prestige state.
- Shopping projection delegates module placement to the existing
  `projectModuleImpactForWorkload` resolver and uses `calculateMetrics` plus the
  current workload quote; no purchase/equip command is dispatched by guidance.
- Observed progress and projected threshold fit are rendered as separate facts;
  projections cannot award medals or claim observed outcomes.
- Compact challenge metric text is fixed at 11px minimum and spans equipped
  card columns; full facts stay in the existing Compare disclosure, with the
  challenge section first and all its rows visible without scrolling the
  guidance. The existing body remains available for unrelated secondary
  Compare rows and never changes the shopping action.
- Recommendation detail is a fixed viewport dialog opened from the compact
  tracker `Info` target. It is not trapped by a clipping ancestor and does not
  auto-scroll the page or spend resources. Upgrades keeps the existing global
  screen-info affordance instead of adding a third fixed target to its already
  full catalogue deck; Build and Jobs retain the compact recommendation Info
  target where the live guidance is surfaced.
- Speed Demon does not advertise negligible gains. The recommendation engine
  uses a material `+0.1/m` floor, target-crossing priority, and free allocation
  tuning before purchase guidance.
- After any medal, next-goal selection is opt-in. When the current challenge is
  pinned, `Unpin challenge` remains available beside a separate `Track next`
  action; the recommendations switch controls both recommendation text and
  next-goal actions.
- The narrow Inspect Build Lab heading is hidden only inside the existing
  320/393 fixed-deck budget because the compact tracker already carries the
  current challenge identity there.

## Known limitations and risks

- Full-release commercial, WebKit, native, physical performance, and hosted
  deployment checks remain outside this development candidate.
- Canonical `./scripts/verify --profile=development` is intentionally deferred
  to the fresh independent Verifier under the sequential protocol.
- Workload Tour and Recovery Artist have no predictive threshold projection;
  the UI deliberately reports observed-only guidance.
- Compact next-fit copy is intentionally bounded to the fixed-deck line; the
  Build Lab card repeats the next challenge and provides the full explicit
  action while the tracker `Info` dialog owns full recommendation detail.

## Checks not run

- Canonical development/full-release verification intentionally not run here;
  independent Verifier owns the fresh canonical gate.
- Full-release commercial, WebKit, native, and hosted deployment checks were
  not run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit. Parent Orchestrator receives the exact
  SHA and focused command results directly.

# Candidate handoff — Round 247 Optimization Challenges replay contract

Implementation base: `b9017227dd204eeaf2fcd09058821ef6a527b31a`. Candidate SHA
is returned separately after commit. Independent Verifier review and publication
remain pending.

## Implemented behavior summary

- Retained Round 031 replay acceptance now includes the complete durable
  challenge rail instead of comparing the pre-challenge meta shape.
- The replay probe seeds a real engine settlement, proves reward points and
  current-run progress existed before replay, then asserts permanent medal
  tier/best/reward retention and reset `currentValue`, streak, workload set,
  settlement IDs, transient awards, and incremented run ID.
- The expected performance rail is derived from the pre-replay snapshot:
  historical totals/recent/bests remain retained while run-local counters and
  last-record fields reset. No production replay semantics were weakened.

## Plan requirements covered

- Resolved `V-246-001`: strict replay acceptance now asserts the challenge
  state expected by D-166–D-169 and verifies permanent-vs-run-local behavior.
- Preserved existing postmortem, next-seed, portrait large-text, and offline
  replay boundaries.

## Verifier findings resolved

- `V-246-001` — retained Round 031 replay acceptance was stale after adding the
  durable optimization-challenge rail.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npx prettier --check tests/e2e/verifier-round-031.spec.ts .agent/DECISIONS.md .agent/HANDOFF.md
npm run typecheck
E2E_PORT=5470 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-031.spec.ts --grep "postmortem and next-seed replay" --workers=1
E2E_PORT=5472 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-035.spec.ts --grep "resets a stale matching saturated checkpoint" --workers=1
git diff --check
```

Focused replay evidence: Round 031 replay acceptance passed **1/1** at both
320px and 393px with 200% text; the adjacent Round 035 stale-checkpoint probe
passed **1/1** in isolation. The first combined run reproduced Round 035's
pre-existing order-sensitive failure; the exact isolated probe passed.

## Important architectural decisions

- This is a retained acceptance-contract repair only. The test derives the
  expected historical performance rail from the actual pre-replay save and
  computes challenge reset fields explicitly, preventing a broad
  `objectContaining` escape hatch.
- The seed uses `createEstablishedScenarioState`, real `QUEUE_JOBS`, and real
  `tick`; the challenge reward is not synthetic UI/localStorage memory.

## Known limitations and risks

- Canonical `./scripts/verify --profile=development` is intentionally deferred
  to the fresh independent Verifier under the sequential protocol.
- Full-release commercial, WebKit, native, physical performance, and hosted
  deployment checks remain outside this development candidate.

## Checks not run

- Canonical development/full-release verification intentionally not run here;
  independent Verifier owns the fresh canonical gate.
- Full-release commercial, WebKit, native, and hosted deployment checks were not
  run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit. Parent Orchestrator receives the exact
  SHA and focused command results directly.

# Candidate handoff — Round 246 Optimization Challenges save-consistency repair

Implementation base: `1e70b409343dab6af59ea63eb001eee00bfa3b12`. Candidate SHA
is returned separately after commit. Independent Verifier review and publication
remain pending.

## Implemented behavior summary

- Challenge validator now binds `lastAward`/`recentAwards` to the latest
  retained settlement event, matching durable challenge tier and progress
  event; duplicate challenge/event award entries are rejected and reward deltas
  cannot exceed the awarded tier.
- Current-run progress is required to stay at or below personal best. Malformed
  optional challenge memory therefore normalizes to an empty challenge rail at
  restore without discarding the playable save.
- Added lifecycle evidence for normal simultaneous medals, non-award recovery,
  reload, RESET/PRESTIGE_RESTART retention, and offline automation/reload.

## Plan requirements covered

- Resolved V-245-001: forged award memory no longer validates independently of
  durable progress and the retained settlement rail.
- Resolved V-245-002: impossible current-run progress above personal best is
  rejected and recovered as optional-memory corruption.
- Preserved settlement-only awards, idempotent event identity, bounded rewards,
  progressive unlocks, prestige/reset persistence, and automation lifecycle.

## Verifier findings resolved

- `V-245-001` — award/progress/event consistency.
- `V-245-002` — current progress cannot exceed personal best.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npx prettier --check src/simulation/optimizationChallenges.ts src/simulation/optimizationChallenges.test.ts .agent/DECISIONS.md .agent/HANDOFF.md
npm run typecheck
npm run lint
npx vitest run --coverage=false src/simulation/optimizationChallenges.round245.adversarial.test.ts src/simulation/optimizationChallenges.test.ts
git diff --check
```

Focused evidence: adversarial save-boundary and challenge lifecycle suites
passed **16/16** after the repair. The lifecycle test covers simultaneous
awards, recovery clearing, sealed reload, RESET/PRESTIGE_RESTART retention, and
offline automation followed by reload. Full unit suite passed **1,077/1,077**;
production build passed.

## Important architectural decisions

- The new consistency check is pure validation; it does not change scoring or
  economy behavior. Old schema-7 rails without `recentAwards` use `lastAward`
  as the compatibility fallback.
- Award validity is tied to the latest settlement because the UI rail is
  explicitly transient and is replaced/cleared on the next settlement.

## Known limitations and risks

- Canonical `./scripts/verify --profile=development` is intentionally deferred
  to the fresh independent Verifier under the sequential protocol.
- Full-release commercial, WebKit, native, physical performance, and hosted
  deployment checks remain outside this development candidate.

## Checks not run

- Canonical development/full-release verification intentionally not run here;
  independent Verifier owns the fresh canonical gate.
- Full-release commercial, WebKit, native, and hosted deployment checks were not
  run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit. Parent Orchestrator receives the exact
  SHA and focused command results directly.

# Candidate handoff — Round 245 Optimization Challenges follow-up

Implementation base: `b3e63703b29eb9581fe258cc164e0c2acd7c63aa`. Candidate SHA
is returned separately after commit. Independent Verifier review and publication
remain pending.

## Implemented behavior summary

- Locked challenges are gated before scoring; they never carry hidden progress
  into their unlock. Challenge saves reject null progress, forged point/tier
  combinations, duplicate event IDs, malformed awards, and invalid build
  topology/content. Corrupt optional memory still recovers without discarding
  the playable run.
- Speed Demon now uses successful deliveries over elapsed successful intervals,
  with failures excluded from the numerator and the first delivery treated as
  an anchor. A real engine reachability test drives every challenge through
  Bronze/Silver/Gold targets, including Speed Demon 15, Minimalist 10, and
  Heavy Lifter 15.
- One settlement may award multiple medals. `recentAwards` retains the full
  simultaneous set for feedback, clears after a non-awarding settlement, and
  renders a compact global medal toast on gameplay surfaces outside Build Lab.
- The challenge card keeps the condition, Bronze/Silver/Gold targets, current
  progress, permanent insight bonus, and “Gold complete” state readable at
  320px with 200% text. Minimalist explicitly counts process modules because
  valid engine builds require input/output boundary modules.

## Plan requirements covered

- Progressive unlock pacing with no pre-unlock carryover.
- Successful-settlement speed condition and reproducible late-game engine
  reachability for all ten challenge Gold targets.
- Optional-memory corruption recovery, forged point/tier rejection, and
  D-165 catalog/topology/build-boundary validation.
- Simultaneous medal feedback, gameplay-visible toast, fixed-deck portrait
  geometry, 200% text readability, and false “Next Gold” correction.

## Verifier findings resolved

- Follow-up gaps from the Round 245 freeze review: locked scoring, speed
  cadence, real reachability proof, corrupt-memory hardening, large-text
  condition/bonus visibility, simultaneous awards, Gold label, and gameplay
  feedback.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npm run build
npx vitest run --coverage=false src/simulation/optimizationChallenges.test.ts
E2E_PORT=5450 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-245-optimization-challenges.spec.ts --workers=1
E2E_PORT=5450 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-245-optimization-challenges.spec.ts tests/e2e/round-243-build-optimization.spec.ts tests/e2e/command-deck.spec.ts tests/e2e/compact-surfaces.spec.ts tests/e2e/verifier-round-241-adversarial.spec.ts --workers=1
git diff --check
```

Focused evidence: optimization unit lane passed **12/12** after the follow-up;
the challenge browser lane passed **5/5** at 320×693 and 393×742, including
locked, earned, large-text, Gold-complete, and gameplay-toast journeys.
The final full unit suite passed **1,073/1,073** and the retained browser lane
passed **34/34**.

Screenshots:

- `output/playwright/round-246-challenge-locked-393.png`
- `output/playwright/round-246-challenge-award-320-large.png`
- `output/playwright/round-246-challenge-award-toast-393.png`

## Important architectural decisions

- `recentAwards` is optional for old schema-7 challenge rails; valid legacy
  rails remain readable, while new writes always include the bounded array.
- Challenge unlock checks use the pre-settlement reward-point snapshot, so one
  settlement cannot recursively score a freshly revealed goal.
- Speed and reachability evidence live in engine-owned `tick` tests; no direct
  synthetic ledger injection certifies a challenge target.

## Known limitations and risks

- Build Lab remains estimate-only for observed sequence goals such as Workload
  Tour and Recovery Artist; only settled engine evidence awards them.
- Canonical `./scripts/verify --profile=development` is intentionally deferred
  to the fresh independent Verifier for this candidate.
- Full-release commercial, WebKit, native, physical performance, and hosted
  deployment checks remain outside this development candidate.

## Checks not run

- Canonical development/full-release verification intentionally not run here;
  independent Verifier owns the fresh canonical gate.
- Full-release commercial, WebKit, native, and hosted deployment checks were not
  run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit. Parent Orchestrator receives the exact
  SHA and focused command results directly.

# Candidate handoff — Round 245 Optimization Challenges

Implementation base: `b617cb0f24ee84422c20fd60a3b981c55a489a60`. Candidate SHA
is returned separately after commit. Independent Verifier review and publication
remain pending.

## Implemented behavior summary

- Adds ten permanent optimization challenges with Bronze, Silver, and Gold
  targets. Green Computing, Speed Demon, Perfectionist, Budget Genius,
  Minimalist, Heavy Lifter, Reliability First, Workload Tour, Low Waste, and
  Recovery Artist use real settlement evidence and progressively reveal after
  earned insight points.
- Settlement event identity is retained in a bounded challenge rail. Duplicate
  Worker snapshots, malformed build content, unknown catalog items, previews,
  and benchmark projections cannot award progress. RESET and PRESTIGE_RESTART
  preserve earned medals and insight points while clearing run-local counters,
  streaks, distinct-workload progress, and recovery context.
- Each newly earned medal tier grants one permanent insight point. The existing
  metric calculation applies a bounded 0–3% throughput bonus and matching cost
  reduction. No cash, equipment, queues, automation, or resources carry over.
- Build Lab exposes an unlocked challenge goal selector and a read-only fit
  estimate for Build B. The live challenge card shows medal, current-run
  progress, best value, next target, award feedback, and the permanent effect.
  Benchmark results hide the full card to keep the fixed deck bounded.

## Plan requirements covered

- Permanent challenge goals, progressive unlock hints, visible Bronze/Silver/Gold
  progress, personal bests, timely medal acknowledgement, and bounded permanent
  rewards.
- Engine-owned settlement evidence only, including automation/offline-compatible
  Worker updates, event deduplication, malformed optional-memory recovery,
  reload/persistence, reset/prestige lifecycle, and no false benchmark progress.
- Build Lab challenge fit estimates remain clearly marked as estimates and never
  mutate the simulation. Existing Build Lab, records, ROI, queue, and fixed-deck
  contracts remain in place.
- Portrait 320/393 and large-text UI uses a horizontal challenge selector and a
  compact selected card. No new primary route or nested scroll owner was added.

## Verifier findings resolved

- No new immutable verifier findings. This is a new round from the accepted
  Round 244 candidate.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npm run build
npx vitest run --coverage=false src/simulation/optimizationChallenges.test.ts src/simulation/performanceHistory.test.ts
E2E_PORT=5450 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-245-optimization-challenges.spec.ts tests/e2e/round-243-build-optimization.spec.ts tests/e2e/command-deck.spec.ts tests/e2e/compact-surfaces.spec.ts tests/e2e/verifier-round-241-adversarial.spec.ts --workers=1
git diff --check
```

Focused evidence: full unit suite passed **1,069/1,069**. The optimization
challenge unit lane passed **8/8**, the retained Build Lab/fixed-deck/browser
lane passed **31/31**, and the challenge browser lane passed **2/2** at 320×693,
393×742, and large text. Screenshots are
`output/playwright/round-245-optimization-challenges-393.png` and
`output/playwright/round-245-optimization-challenges-320-large.png`.
Playwright uses the pinned repository-local `.cache/ms-playwright` browser and
deterministic loopback preview startup.

## Important architectural decisions

- `meta.challenges` is an optional schema-7 rail. Missing or malformed optional
  memory initializes to an empty challenge rail without discarding a valid run.
- `recordOptimizationChallenge` is called only after an engine settlement and
  requires a known workload, hardware, model, slot, and module snapshot. The
  Build Lab preview uses a separate pure presenter and cannot reach this writer.
- Insight rewards are deliberately small and bounded. Existing metric behavior
  stays unchanged until a real medal tier is earned.

## Known limitations and risks

- A challenge with an observed-only condition, such as recovery or workload
  variety, cannot be certified by one benchmark window. Build Lab labels that
  limitation and points to settled evidence.
- Canonical `./scripts/verify --profile=development` is intentionally deferred
  to the fresh independent Verifier for this candidate.
- WebKit, native accessibility, physical performance, and the parked M7B
  commercial gate remain outside the development profile under D-044.

## Checks not run

- Canonical development/full-release verification intentionally not run here.
  Independent Verifier owns the fresh canonical gate.
- Full-release commercial, WebKit, native, and hosted deployment checks were not
  run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit. Parent Orchestrator receives the exact
  SHA and focused command results directly.

# Follow-up candidate handoff — Round 244 Build Lab trust-boundary repair

Implementation base: `718744d47119ec50b103ddd0470d972b62e5b3e5`. Candidate SHA
is returned separately after commit. Independent Verifier review and publication
remain pending.

## Implemented behavior summary

- `RESTORE_BUILD` now fails closed for unknown workload, model-tier, and career
  specialization IDs before unlock checks or recalculation. The existing
  atomic warning path preserves rig, workload, career, resources, queue, and
  ledger state on hostile input.
- Benchmark projection now requires exact starter/expanded slot topology,
  known slot/module compatibility, unique modules, known rig/workload/model /
  expansion content, and known career specialization. Locked or unowned known
  builds remain comparable; malformed/unknown builds retain unavailable/null
  projection values.

## Plan requirements covered

- V-243-001: unknown workload restore no longer reaches `recalculate` or
  throws, even when hostile state claims the workload is unlocked.
- V-243-002: shape-valid duplicate/wrongly ordered topology no longer enters
  metric calculation; `projectionAvailable` is false with null metrics and
  financial projections.
- Related unknown-field boundaries for model tier and career specialization are
  guarded in both restore eligibility and benchmark projection.
- Existing valid comparison, restore, Auto Routing detach, queue rejection,
  persistence, portrait, and Details/Metrics behavior remains unchanged.

## Verifier findings resolved

- `V-243-001` — unknown workload restore throws at the trust boundary.
- `V-243-002` — shape-valid malformed topology is projected by benchmark.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npx vitest run --coverage=false src/simulation/buildComparison.test.ts src/simulation/verifier-round-243-adversarial.test.ts src/simulation/performanceHistory.test.ts src/simulation/performanceHistory.round241.adversarial.test.ts src/simulation/engine.test.ts
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-243-build-optimization.spec.ts --workers=1
npm run format:check
npm run lint
npm run typecheck
git diff --check
```

Focused evidence: the mapped unit lane passed **73/73** across five files,
including all three Round-243 adversarial probes; the Build Lab browser lane
passed **4/4** at 393×742 and 320×693 with large text. Playwright used the
pinned repository-local `.cache/ms-playwright` browser and deterministic
loopback startup with the approved scoped permission.

## Important architectural decisions

- Restore keeps the authoritative engine guard as the sole mutation boundary;
  UI eligibility remains advisory and cannot grant unlocks or bypass catalog
  validation.
- Benchmark structural validation intentionally does not require ownership or
  workload unlock, preserving comparison of visible locked/unowned known builds
  while rejecting content/topology that the engine cannot safely project.

## Known limitations and risks

- Legacy personal-best rows without snapshots remain unavailable for restore;
  benchmark values remain deterministic projections rather than observed
  settlements.
- Canonical `./scripts/verify --profile=development` is intentionally deferred
  to the fresh independent Verifier for this focused repair.

## Checks not run

- Canonical development/full-release verification intentionally not run here;
  independent Verifier owns the fresh canonical gate.
- Full release/WebKit/native checks and publication intentionally not run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Follow-up candidate handoff — Round 243 fixed Build Lab result deck

Implementation base: `373c0c9465e4ec3b2a2f2ffbb113ed57b0a75cde`. Candidate SHA
is returned separately after commit. Independent Verifier review and publication
remain pending.

## Implemented behavior summary

- Removed the redundant Build Lab heading/counter and kept the existing page
  identity on the pager/tab and panel landmark.
- Benchmark results now use explicit `Metrics` / `Details` tabs. Metrics always
  shows exactly the four key rows (net/hour, jobs/min, success, power); Details
  exposes memory pressure, thermal pressure, net/window, the concrete rig /
  pipeline / model / settings differences, and an actionable eligibility or
  capacity reason. Click-time result locking remains unchanged.
- Details geometry is compact and deterministic at 393px and 320px with large
  text. Redundant identity/source lines are removed, visible tradeoff cards
  fill the metrics deck without adding a scroll owner, and all values retain
  touch/keyboard hit targets. The browser test checks row rectangles against
  every clipping ancestor plus `elementFromPoint` hit tests.
- The browser fixture now compares multiple real configuration differences
  (rig, prepare module, quantization, compute allocation, and memory reserve)
  while keeping Restore B eligible. Updated rendered screenshots are captured
  before restore for Metrics and Details at 393px and Metrics at 320px/large.

## Plan requirements covered

- Build Comparison & Optimization: visible fixed result pages, complete metric
  reachability without vertical scrolling, concrete multi-difference identity,
  and explicit restore after inspection.
- Accessibility/fixed-deck boundary: named Metrics/Details tabs, no nested
  vertical scroll surface, geometry + hit testing at 393 and 320/large, and
  clear status/reason copy retained in Details.
- Existing record attribution, pure benchmark, locked result, restore guards,
  reload persistence, queue failure, offline/reset/prestige and navigation
  boundaries remain unchanged.

## Verifier findings resolved

- Pre-freeze Round 243 screenshot gap: both supplied result decks were cut off
  at the bottom. Fixed by explicit result modes, compact details layout, and
  clipping/hit assertions covering both metric pages and the multi-difference
  Details page.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npm run test:e2e -- tests/e2e/round-243-build-optimization.spec.ts
git diff --check
```

Focused evidence: format check, lint, and typecheck passed; the focused Round
243 browser lane passed **4/4** at 393×742 and 320×693 with large text. The final focused
browser run used the pinned repository-local `.cache/ms-playwright` browser;
loopback server startup required the approved scoped sandbox escalation. The
rendered captures were inspected at:

- `output/playwright/round-243-build-compare-393.png`
- `output/playwright/round-243-build-compare-393-details.png`
- `output/playwright/round-243-build-compare-320-large.png`

## Important architectural decisions

- Result tabs are presentation-only state. They never rerun projections or
  mutate the locked comparison; any input change/rerun returns to Metrics.
- The Details page is the bounded diagnostic page: it owns the three secondary
  metrics, concrete differences, and reason copy so every non-key result is
  reachable without a page scroll.
- Existing `BuildSnapshot`, benchmark, restore, and attribution contracts are
  unchanged; this follow-up only changes result presentation and evidence.

## Known limitations and risks

- Benchmark values remain deterministic projections, not observed settlement
  results. Legacy records without snapshots remain unavailable for restore.
- The canonical `./scripts/verify --profile=development` gate is intentionally
  not rerun in this focused follow-up; the independent Verifier must run it on
  the committed candidate.

## Checks not run

- Canonical `./scripts/verify --profile=development` intentionally deferred to
  the fresh independent Verifier per the orchestrator instruction.
- Full release/WebKit/native checks and publication intentionally not run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Follow-up candidate handoff — Round 243 Build Lab edge repairs

Implementation base: `9f0b6db9266084bdd11fb0fedbb4b3c80122055b`. Candidate SHA
is returned separately after commit. Independent Verifier review and publication
remain pending.

## Implemented behavior summary

- Rolling three-settlement personal records now retain a build only for a
  uniform, valid, same-workload window. Settlement snapshots use the actual
  event workload; mixed, legacy, malformed, or mismatched windows remain
  unattributed rather than inheriting the last/current build.
- Benchmark projections fail closed for unknown build/workload content with
  explicit unavailable values; no unknown build is replaced by the live build.
  A benchmark result is captured at click time and remains locked until rerun or
  an input change.
- Build Lab now has an explicit page name and concrete rig, ordered
  slot/module, workload, model/quantization/specialization, settings, and
  expansion differences. Higher-is-better and lower-is-better metrics use
  direction-aware winners with neutral ties; power and thermal/memory pressure
  no longer show the wrong winner color.
- Build Lab is appended after the established Ledger page: legacy Inspect
  section 4 remains the event log, while the new section 5 has a visible
  `Build Lab` tab label and an accessible description. Closed benchmark
  disclosures remove their descendants from fixed-deck geometry; all exposed
  select/summary/action controls retain 44px hit targets.
- Restore keeps the authoritative atomic guard and exposes actionable disabled
  reasons to touch/keyboard users. Real browser coverage captures a settlement,
  reloads, restores, checks persistence, and exercises queued-work rejection
  plus capacity-failure benchmarking.

## Plan requirements covered

- Record Builds: truthful actual-workload attribution, complete configuration
  snapshots, legacy compatibility, and mixed/uniform rolling-window guards.
- Compare Builds: current/preset/record identities, side-by-side ROI/rate,
  reliability, power, capacity pressure, direction-aware visual tradeoffs, and
  concrete configuration differences.
- Benchmark: same-engine deterministic projection, fixed quote/horizon,
  estimated-only labeling, no live-state mutation, unavailable-input fail-closed
  behavior, and click-time result locking.
- Restore Best: explicit atomic apply, authoritative ownership/unlock/topology/
  specialization/queue guards, actionable failure copy, reload persistence, and
  unchanged queue/resources.
- Existing fixed-deck/no-scroll, 320/393 portrait, large text, presets,
  Auto Routing, reload, reset/prestige, offline, replay, and navigation/pager
  boundaries remain in scope.

## Verifier findings resolved

- Follow-up gaps from the pre-freeze Round 243 review: direction-aware power /
  thermal winner semantics; discoverable Build Lab tab naming; concrete build
  differences; 320px large-text metric visibility; actionable restore reasons;
  mixed/legacy/settled-workload attribution; no unknown-build projection;
  click-time benchmark locking; and real capture/reload/restore + failure paths.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npx vitest run --coverage=false src/simulation/performanceHistory.test.ts src/simulation/buildComparison.test.ts src/simulation/engine.test.ts
E2E_PORT=5438 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-243-build-optimization.spec.ts --workers=1
./scripts/verify --profile=development
git diff --check
```

Focused evidence: format, lint, and typecheck passed; the impacted simulation
lane passed **68/68**; retained navigation/pager/fixed-deck suites passed
**39/39**; and the Round 243 browser lane passed **4/4** at 393×742 and
320×693 with large text. Loopback preview required the approved scoped sandbox
escalation; Playwright used the pinned repository-local `.cache/ms-playwright`
browser. Rendered captures were inspected at
`output/playwright/round-243-build-compare-393.png` and
`output/playwright/round-243-build-compare-320-large.png`.

## Important architectural decisions

- See D-163 in `.agent/DECISIONS.md`: event workload is authoritative; rolling
  attribution requires three matching snapshots; unknown projections stay
  unavailable; result values are click-time snapshots; Build Lab metric colors
  follow metric direction.
- `BuildSnapshot` remains optional on the existing schema-7 performance rail.
  Invalid optional memory is isolated by the existing save recovery path; valid
  legacy records remain readable without invented attribution.

## Known limitations and risks

- Legacy personal-best rows without a retained snapshot remain unavailable as
  restore candidates; the UI does not fabricate a build for them.
- Benchmark values remain deterministic projections, not observed settlement
  results. Locked/unowned builds can remain visible for comparison but cannot be
  restored.
- The canonical gate was run once before the final fixed-deck/pager repairs;
  its root browser lane reported 20 failures, including the then-new Build Lab
  page-4 ordering and hidden closed-disclosure geometry. Those failures were
  repaired and the mapped retained suites now pass 39/39. Per the one-run
  protocol, the canonical gate is not looped in this turn; the independent
  verifier must run it against the final candidate SHA.

## Checks not run

- Canonical `./scripts/verify --profile=development` is stale relative to the
  final pager/CSS edits; rerun by the independent verifier on the committed
  candidate (the prior run stopped at root-browser-pwa after 593/613 tests with
  20 failures).
- Full release/WebKit/native checks and publication intentionally not run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Current candidate handoff — Round 243 Build Comparison & Optimization

Implementation base: `5f570175a1a16aafd4ceae81a868a4e1088a97b3`. Candidate SHA
is returned separately after commit. Independent Verifier review and publication
remain pending.

## Implemented behavior summary

- Settlement-promoted personal best records now optionally retain the exact
  build snapshot that produced them: rig, ordered slots/modules, expansion,
  workload, branch/allocation/reserve, model tier, quantization, and career
  specialization. Legacy records without snapshots remain un-attributed.
- Build Lab, inside the existing Inspect/Build tooling, compares the current
  build, saved presets, and eligible personal-record builds side by side. It
  exposes net/hour, jobs/min, success, power, memory/thermal pressure, and
  fixed-window net with visible estimated-only/quote/state-unchanged context.
- Fair benchmarking reuses the real metric and offer engine against one quote,
  workload, and bounded horizon. It never mutates live queue, cash, RNG,
  demand, ledger, records, or automation state; malformed/unknown content fails
  closed to safe display metrics while retaining ineligibility.
- Explicit Restore B applies an eligible snapshot atomically. It rejects
  malformed, unowned, locked, incompatible, duplicated, specialization-mismatched,
  or queued/active-work builds without partial changes. A valid restore preserves
  resources/queue and detaches the active Auto Routing preset only after success.

## Plan requirements covered

- Build Comparison & Optimization: record attribution, current/preset/record
  comparison, pure fair benchmark, and explicit atomic restore.
- Save compatibility: build payload is optional within the existing schema-7
  performance rail; old records/presets remain readable and are not falsely
  attributed.
- Existing fixed-deck/no-scroll, accessibility, reduced-motion, preset,
  Auto Routing, reload/offline, reset/prestige, and replay boundaries remain
  unchanged.
- Rule of Three: valid record/current comparison; malformed, unknown,
  duplicate, locked, unowned, and queued restore rejection; successful restore
  and Auto Routing detach cross-feature behavior; 320/393 and large-text UI.

## Verifier findings resolved

- No new immutable verifier finding IDs were assigned to this user-requested
  feature slice. The implementation includes regression coverage for all
  restore/benchmark failure boundaries discovered during focused review.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npm run build
npx vitest run --coverage=false
npx vitest run --coverage=false src/simulation/buildComparison.test.ts src/simulation/engine.test.ts
E2E_PORT=5438 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-243-build-optimization.spec.ts --workers=1
git diff --check
```

Focused evidence: format check, lint, typecheck, production build, and the full
unit suite passed. The full unit suite passed **1,056/1,056**; the impacted
engine/build lane passed **59/59**. The round-243 browser lane passed **2/2**
at 393×742 and 320×693 with large text. Rendered captures:
`output/playwright/round-243-build-compare-393.png` and
`output/playwright/round-243-build-compare-320-large.png`. Playwright uses the
pinned repository-local `.cache/ms-playwright` browser and deterministic
loopback preview server; scoped loopback permission was required.

## Important architectural decisions

- `BuildSnapshot` is optional on each `PersonalPerformanceRecord`; recognition
  only stores it when a new best is actually promoted. No current configuration
  is retroactively assigned to legacy records.
- `benchmarkBuild` projects `calculateMetrics` and `estimateWorkloadOffer`
  without calling command/tick/persistence paths. Both sides use the same
  selected quote and explicit 1–60 minute horizon.
- `RESTORE_BUILD` validates ownership, unlocks, topology, slot compatibility,
  duplicate modules, specialization, and empty queue before mutating anything.
  Automation detach is performed only after those guards pass.

## Known limitations and risks

- Legacy personal-best rows without a retained snapshot remain unavailable as
  restore candidates; the UI still shows the record through the existing PR
  surface, without inventing attribution.
- Benchmark values are deterministic projections, not observed settlement
  results. Locked/unowned builds remain visible for tradeoff context but cannot
  be restored.
- The canonical full `./scripts/verify --profile=development` gate was not run
  in this Implementer turn; the independent Verifier owns that gate.

## Checks not run

- `./scripts/verify --profile=development` intentionally deferred to the fresh
  independent Verifier under the sequential protocol.
- Full release/WebKit/native checks and publication intentionally not run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Current candidate handoff — Round 242 personal-record regression repair

Implementation base: `90601d9d4a11d0111dcc233869e6c3355d1916e9`. Candidate SHA
is returned separately after commit. Independent Verifier review and publication
remain pending.

## Implemented behavior summary

- Older retained settlement IDs are now deduplicated, not only the latest ID;
  replay cannot inflate totals, recent history, or recognition.
- The live Jobs dashboard restores the established Delivery and Success labels;
  its Success suffix no longer collides with the primary Jobs route name.
- The retained fixed-deck geometry contract now covers the authorized PR control
  (nine controls) and replay acceptance includes the durable empty performance
  rail without carrying playable resources.
- The personal-record surface closes on Escape from any focus location through
  a scoped keyboard listener; normal PR bars remain native buttons for keyboard
  and touch activation.

## Plan requirements covered

- D-153/D-154: settlement-only metrics and the live dashboard remain aligned.
- D-161: bounded records remain deterministic, event-idempotent across retained
  replay, use comparable three-job current-run samples, and carry no resources.
- M7C fixed-deck/no-scroll, accessible routing, replay, reload, offline, and
  320/393 presentation contracts remain covered.
- Rule of Three: normal settlement, retained older-event replay, and keyboard /
  reload / fixed-deck lifecycle neighbors.

## Verifier findings resolved

- **V-241-001:** deduplicate every retained event identity, not only the latest
  settlement ID.
- **V-241-002:** restore exact visible Delivery and Success labels.
- **V-241-003:** replace the `jobs` suffix with `rate` to keep route names
  unambiguous.
- **V-241-004:** update the retained geometry contract to assert nine controls
  and the PR control.
- **V-241-005:** update replay acceptance to assert the durable empty
  performance rail and run reset.
- **V-241-006:** close the record surface on Escape regardless of focus.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npm run build
npx vitest run --coverage=false
npx vitest run --coverage=false src/simulation/performanceHistory.test.ts src/simulation/performanceHistory.round241.adversarial.test.ts src/simulation/saveRecovery.test.ts
E2E_PORT=5437 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-241-performance-history.spec.ts tests/e2e/verifier-round-241-adversarial.spec.ts tests/e2e/round-231-economy.spec.ts tests/e2e/verifier-round-232-adversarial.spec.ts tests/e2e/verifier-round-031.spec.ts --workers=1
git diff --check
```

Focused evidence: format, lint, typecheck, build, and the full unit suite
**1,051/1,051** passed. The impacted unit lane passed **13/13** and the
combined retained browser lane passed **37/37**. It covers record modal
Escape, keyboard bar selection, malformed save recovery, Delivery/Success
labels, nine-control geometry, replay meta, 320/393 portraits, and 200% text.
Rendered captures remain at
`output/playwright/round-241-performance-393-open.png`,
`output/playwright/round-241-performance-320-large-dashboard.png`, and
`output/playwright/round-241-performance-320-large.png`. Playwright uses the
pinned repository-local `.cache/ms-playwright` browser and deterministic
loopback preview server; scoped loopback permission was required.

## Important architectural decisions

- `meta.performance` is an optional schema-7 compatibility rail. Missing legacy
  memory remains valid and initializes lazily at the first new settlement, so
  historical fixtures remain idempotent.
- Recognition uses economic net (gross payout minus configured operating cost),
  while the existing cash ledger remains untouched. Rolling rates use the
  first/last tick of the last three current-run settlements and never use
  wall-clock idle time. Retained IDs are the bounded replay identity set.
- The visible PR card is a fourth compact metric tab. It opens a fixed modal-like
  record surface directly; its Escape listener is active only while that
  surface is open.

## Known limitations and risks

- Net/hour and deliveries/minute need three current-run settlements. Success
  rate is visible for the available current-run sample; personal rate records
  are only promoted after the rolling window is ready. A run with fewer than
  three results shows no fabricated rate.
- Record history is intentionally local and bounded to twelve visible recent
  outcomes. It is not cloud-synced or a leaderboard.

## Checks not run

- `./scripts/verify --profile=development` intentionally deferred to the fresh
  independent Verifier under the sequential protocol.
- Full release/WebKit/native checks and publication intentionally not run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Current candidate handoff — Round 240 available-space breakpoint repair

Implementation base: `95a7f8828b1adc3c29a11a526f17956f3784b545`. Candidate SHA
is returned separately after commit. Independent Verifier review and publication
remain pending.

## Implemented behavior summary

- Generalizes the Pipeline Store expansion-card budget from an inline-style
  stimulus to the actual available-space boundary: `max-width: 350px` and
  `max-height: 720px`. The same explicit heading/capacity/threshold/Compare/Buy
  rows now apply to normal text, inline root-font 200%, and stylesheet-driven
  root-font 200%.
- Keeps the 44px Buy/Equip target above fixed navigation with no document
  overflow, while preserving the existing threshold preview and details.
- Leaves engine state, ownership/activation, purchase, and breakpoint semantics
  unchanged; only the responsive presentation selector changed.

## Plan requirements covered

- D-160 and M7C-DENSITY-001: reachable breakpoint previews and explicit actions
  stay visible at the constrained 320px available-space boundary regardless of
  the mechanism that produces larger text.
- D-153/D-154: existing fixed-deck/no-scroll and ROI/action containment remain
  intact; module and rig behavior are not altered.
- Rule of Three: normal 320px expansion, inline-root 200%, stylesheet-root 200%
  at 320/393, plus the retained all-surface compact audit.

## Verifier findings resolved

- **V-239-001:** replaced `html[style*="font-size"]` gating with an explicit
  viewport-space media query. The retained `:root { font-size: 200% !important
}` compact audit now keeps Pipeline Store actions above navigation.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npm run lint -- --quiet
npm run build
npx prettier --check .
E2E_PORT=5412 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-121-compact.spec.ts --config=playwright.config.ts --workers=1 --grep "320px"
E2E_PORT=5413 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-238-breakpoints.spec.ts --workers=1 --grep "shows the unlock path"
E2E_PORT=5414 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-239-breakpoint-repair.spec.ts --workers=1 --grep "root 200%"
E2E_PORT=5415 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-121-compact.spec.ts --config=playwright.config.ts --workers=1
git diff --check
```

Pre-fix retained reproduction: `verifier-round-121-compact.spec.ts -g
"320px"` failed at `Upgrades page 3 clipped action`. Post-fix: that exact
probe **1/1 passed**; normal expansion **1/1 passed**; inline-root 200%
regression **1/1 passed**; complete stylesheet-root 200% audit **2/2 passed**
at 320/393. Playwright uses the pinned repository-local `.cache/ms-playwright`
browser and deterministic loopback preview server.

Visual capture: `output/playwright/round-239-expansion-320-root-200.png`.

## Important architectural decisions

- Available viewport space, not an implementation-specific root-style mutation,
  is the selector authority for this compact expansion layout. Pixel media
  bounds keep the rule stable when root `rem` units change under 200% text.
- The existing expansion card DOM and five-row structure are reused; no new
  gate, save field, command, or page was introduced.

## Known limitations and risks

- The compact expansion budget is intentionally scoped to the 320px-class,
  short portrait boundary. Wider/taller layouts retain their existing budgets.
- Canonical full verification, full release/WebKit/native checks, hosted
  publication, and external deployment remain outside this candidate.

## Checks not run

- `./scripts/verify --profile=development` intentionally deferred to the fresh
  independent Verifier under the sequential protocol.
- Full release and publication checks intentionally not run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Current candidate handoff — Round 239 breakpoint repair

Implementation base: `cd02605aecc0fda3e8e80bad8b55ea98242c5da7`. Candidate SHA
is returned separately after commit. Independent Verifier review and publication
remain pending.

## Implemented behavior summary

- Repairs the root-font-only 200% expansion path at 320×693 with an explicit
  bounded threshold/action grid. The Long Document/Small Fine-tune forecast and
  Buy target remain above the fixed navigation, retain center hit testing, and
  do not add document overflow.
- Restores the normal-scale module card to its three-row budget so the compact
  ROI line remains inside the card and above Compare/purchase actions at 393px.
- Adds a focused Playwright regression lane covering the expansion root-font
  boundary and normal module ROI/action ordering.

## Plan requirements covered

- D-160 and M7C-DENSITY-001: reachable breakpoint previews stay visible before
  purchase, with no scroll owner or fixed-nav obstruction.
- D-153/D-154 and Plan §§8, 9, 20, 27: existing engine gates, fixed Upgrades
  deck, ROI comparison, and explicit action targets remain unchanged.
- Rule of Three: expansion root-font boundary (including hit test), normal
  module containment, and retained lifecycle/200%/reload neighbors.

## Verifier findings resolved

- **V-238-001:** root-style 200% expansion cards now have explicit rows for
  heading, capacity, threshold forecast, Compare, and Buy; the target is above
  the navigation band and covered by a regression assertion.
- **V-238-002:** removed the accidental fourth row from normal module cards;
  the ROI text no longer falls below the purchase action or outside its clip.
- **V-238-003:** this handoff is formatted with the repository Prettier check.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npm run lint -- --quiet
npm run build
npx prettier --check .
E2E_PORT=5399 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-239-breakpoint-repair.spec.ts --workers=1
E2E_PORT=5400 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-238-breakpoints.spec.ts --workers=1
E2E_PORT=5401 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-233-economy-layout.spec.ts --workers=1
E2E_PORT=5402 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-126-hit-testing.spec.ts --config=playwright.config.ts --workers=1
git diff --check
```

Playwright uses the pinned repository-local `.cache/ms-playwright` browser and
deterministic loopback preview server. Focused results: Round-239 **1/2** on
the first run before removing an over-specific 11px assertion for the existing
ROI compact line, then **2/2**; Round-238 **6/6**; Round-233 **8/8**; retained
hit testing **4/4**. Canonical `./scripts/verify --profile=development` is
intentionally deferred to the fresh independent Verifier.

Visual captures: `output/playwright/round-239-expansion-320-root-200.png` and
`output/playwright/round-239-module-393.png`.

## Important architectural decisions

- The expansion fix targets the actual verifier stimulus (`html[style*="font-size"]`)
  and reuses the existing expansion card children; it does not invent a new
  capability gate or alter save/economy state.
- The module fix restores the prior three-row normal card contract rather than
  hiding ROI text or moving the action. Detailed comparison remains in the
  existing disclosure.

## Known limitations and risks

- The expansion-specific compact grid applies only to the 320px short-height
  root-font path. Other widths continue to use their existing responsive
  budgets.
- Canonical full verification, full release/WebKit/native checks, hosted
  publication, and external deployment remain outside this candidate.

## Checks not run

- `./scripts/verify --profile=development` intentionally deferred to the fresh
  independent Verifier under the sequential protocol.
- Full release and publication checks intentionally not run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Current candidate handoff — Round 238 follow-up: legible thresholds and lifecycle proof

Implementation base: `cb9f239556451ef600866c27d7544e5af529d2ba`. Candidate SHA
is returned separately after commit. Independent Verifier review and publication
remain pending.

## Implemented behavior summary

- Keeps the real Long Document memory gate and workload ownership gates in the
  upgrade cards, with a readable glance line: `Long Document / Over by 4 GB →
0.4 GB over`, or `Fits on equip` when the projection crosses.
- Moves exact memory accounting, guaranteed-failure semantics, current
  prerequisites, ownership-vs-activation, and downgrade loss into the existing
  Compare/Info disclosure. Closed cards no longer repeat the detailed prose.
- Guards the memory preview against the independent `no model stage` failure;
  queueability is never claimed from RAM math alone. Unlock previews use the
  authoritative `workloadUnlockProgress` requirements and remain presentation-
  only.
- Adds real browser lifecycle evidence: buy → equip → select Long Document →
  queue → downgrade → reload, with action feedback after each actual mutation.
  Adds normal 320px and 200% text containment checks with explicit 11–12px
  minimum glance typography and refreshed screenshots.

## Plan requirements covered

- D-132/D-133/D-135/D-154 and Plan §§8, 9, 20, 27: state-derived progression,
  before/after comparison, live engine gates, fixed Upgrades deck, no nested
  scroll owner, and explicit player actions remain intact.
- D-160: reachable discrete memory/capability thresholds, near-miss gap,
  ownership-versus-activation distinction, and visible benefit before purchase.
- Rule of Three: normal near miss, exact crossing, missing-model boundary,
  purchase/equip/queue/downgrade/reload lifecycle, and 320/393/200% UI paths.

## Follow-up items resolved

- Replaced unreadable ~5px threshold prose with legible minimal glance labels;
  compact large-text labels are `Long Doc`, `4 → 0.4 over`, and `Purchase →
unlock`.
- Removed duplicate closed-card detail; Compare/Info now carries actual
  prerequisites and the capability/memory loss on downgrade.
- Added missing-model guard and retained disabled purchase semantics for locked
  money/time states; no locked workload is described as queueable.

## Focused evidence

- `npm run typecheck` — passed.
- `npm run lint -- --quiet` — passed.
- `npm run build` — passed (Vite emitted only the existing large-chunk advisory).
- `npx vitest run --coverage=false src/ui/breakpointPreview.test.ts src/ui/pipelineExperience.test.ts src/ui/economyDashboard.test.ts` — passed; breakpoint unit lane 5/5, retained focused files 14/14.
- `E2E_PORT=4179 npm run test:e2e -- tests/e2e/round-238-breakpoints.spec.ts --workers=1` — **6/6 passed**. Covers near, exact crossing, expansion unlock, Compare details, real lifecycle, normal 320px, 393px, and 200% text.
- Final retained upgrade/expansion rerun (`round-012-upgrades.spec.ts` and
  `round-015-expansion.spec.ts`) — **9/9 passed** after the normal-320 grid
  adjustment.
- Retained impacted browser lane (rounds 012, 015, 217, 218, 231, 232, 233,
  234, compact surfaces, phase-3 density) — **67/67 passed**.
- Retained adversarial lanes: round-235 **2/2**, round-236 **4/4**, round-237
  **3/3**; round-234/235 retained Vitest — **1/1** and **2/2**.
- Visual inspection passed. Screenshots:
  `output/playwright/round-238-breakpoint-rig-393.png`,
  `output/playwright/round-238-breakpoint-expansion-320.png`,
  `output/playwright/round-238-breakpoint-rig-320.png`,
  `output/playwright/round-238-breakpoint-rig-320-large.png`.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npm run lint -- --quiet
npm run build
npx vitest run --coverage=false src/ui/breakpointPreview.test.ts src/ui/pipelineExperience.test.ts src/ui/economyDashboard.test.ts
E2E_PORT=4179 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-238-breakpoints.spec.ts --workers=1
git diff --check
```

Playwright uses the pinned repository-local `.cache/ms-playwright` browser and
the deterministic loopback preview server. Canonical
`./scripts/verify --profile=development` is intentionally deferred to the
fresh independent Verifier.

## Important architectural decisions

- `projectModuleImpactForWorkload` and `projectHardwareImpactForWorkload` reuse
  existing pure comparison math; `workloadUnlockProgress` remains the single
  capability gate authority.
- Memory fit is the priority preview because it is a hard queue gate. One
  nearest threshold keeps the fixed deck compact; full requirements stay in
  Compare/Jobs details.
- Candidate ownership is projected in a shallow state copy only. The save is
  never mutated; purchase, equip, install, and queue remain explicit commands.
- Large-text cards use an explicit threshold grid row and fixed 12px glance
  text so the forecast is neither clipped nor overlapped by Compare/actions.

## Known limitations and risks

- The first technical breakpoint is Long Document memory fit. Candidates that do
  not improve the real memory gap intentionally show no threshold banner.
- A rig with both a memory preview and a later workload capability requirement
  shows memory first; the Jobs lock card retains complete progress text.
- Canonical full verification, full-release/WebKit/native checks, hosted
  publication, and external deployment remain outside this candidate.

## Checks not run

- `./scripts/verify --profile=development` intentionally deferred to the fresh
  independent Verifier under the sequential protocol.
- Full release and publication checks intentionally not run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit. Parent Orchestrator receives the exact
  SHA and focused command results directly.

# Current candidate handoff — Round 237 goal marks and onboarding containment

Implementation base: `8aae16c704bd2d1341e500d3cd7c195064edc28a`. Candidate SHA
is returned separately with this handoff. Independent Verifier review and
publication remain pending.

## Implemented behavior summary

- Resolves V-236-001. The normal 320px `176px` pipeline budget now applies only
  when a non-onboarding mission has live goals; onboarding and zero-goal decks
  retain the `168px` budget. The first-run absolute help layer is fixed only in
  the 320px onboarding state so it cannot add app-region scrollable overflow;
  its visual position and controls remain unchanged.
- Shortens visible simultaneous-goal category marks to single-line forms such
  as `JOB`, `RESEARCH`, `PROJECT`, `PRESTIGE`, `INVEST`, `QUEUE`, and `NEXT`.
  Full category text remains available to DOM/accessibility and Info.
- Extends card containment evidence with `Range` bottom checks for every label,
  title, and progress/ETA row, catching glyph/text clipping below the card.
  Refreshed 320/393/200% captures remain in
  `output/playwright/round-235/simultaneous-goals-*.png`.
- No simulation, economy, save, pin, navigation, or primary-page behavior
  changed.

## Plan requirements covered

- D-155/D-157/D-158/D-159 and Plan §§20/27: at most three compact goals remain
  readable inside the fixed Build deck; visible marks do not wrap; actual text
  ranges stay inside cards; onboarding, zero-goal, one-goal, and live-goal
  320px states remain no-scroll with 44px controls preserved.
- Rule of Three: live three-goal normal state; malformed/completed/reload and
  200% text boundaries; onboarding overlay and retained first-session/personal
  neighbors.

## Verifier findings resolved

- **V-236-001:** state-scoped pipeline sizing plus a narrow onboarding overlay
  containment rule removes the raw 320×693 app-region overflow while retaining
  the measured live-goal budget.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npm run lint -- --quiet
E2E_PORT=4374 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test .agent/verification/round-236-adversarial.spec.ts --config=.agent/verification/round-236-playwright.config.ts --workers=1
E2E_PORT=4375 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-234-simultaneous-goals.spec.ts --workers=1
E2E_PORT=4376 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test .agent/verification/round-235-adversarial.spec.ts --config=.agent/verification/round-235-playwright.config.ts --workers=1
E2E_PORT=4378 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/command-deck.spec.ts tests/e2e/compact-surfaces.spec.ts tests/e2e/phase-3-density.spec.ts tests/e2e/round-130-visual.spec.ts tests/e2e/round-136-visual-art.spec.ts tests/e2e/verifier-round-042.spec.ts tests/e2e/verifier-round-130-independent.spec.ts tests/e2e/verifier-round-131-theme.spec.ts tests/e2e/verifier-round-138-adversarial.spec.ts --workers=1 --reporter=dot
E2E_PORT=4379 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/first-session.spec.ts tests/e2e/round-146-personal-goals.spec.ts tests/e2e/verifier-round-146-personal-goal-boundaries.spec.ts --workers=1 --reporter=dot
npx prettier --check src/ui/simultaneousGoals.tsx src/ui/styles.css tests/e2e/round-234-simultaneous-goals.spec.ts .agent/DECISIONS.md .agent/HANDOFF.md
git diff --check
```

Playwright uses the pinned repository-local `.cache/ms-playwright` browser and
deterministic loopback Vite server. The focused escalated runs passed:
Round-236 **4/4**, simultaneous-goal **4/4**, Round-235 **2/2**, retained
geometry **57/57**, first-session/personal **18/18**. Canonical
`./scripts/verify --profile=development` is deferred to the fresh independent
Verifier.

## Important architectural decisions

- Category shortening is a presenter-only mapping; goal selection, pin IDs,
  Info copy, and simulation state remain unchanged.
- Range checks measure the rendered text itself, while the onboarding fixed
  positioning removes only absolute overlay scroll accounting at the affected
  width/state.

## Known limitations and risks

- The historical Round-035 stale-checkpoint lane remains intermittently
  failing under immediate storage inspection, as documented in the prior
  handoff; no recovery code or test was changed here.
- Canonical release verification, WebKit/native checks, hosted publication, and
  external deployment remain outside this candidate.

## Checks not run

- `./scripts/verify --profile=development` intentionally deferred to the fresh
  independent Verifier under the sequential protocol.
- Full release and publication checks intentionally not run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Current candidate handoff — Round 236 320px simultaneous-goal deck repair

Implementation base: `097ce61054103c13f51b300c70cca9cbb33414b6`. Candidate SHA
is returned separately with this handoff. Independent Verifier review and
publication remain pending.

## Implemented behavior summary

- Repairs V-235-001 in the normal 320px fixed Build deck. The mission budget
  expands only for a non-onboarding mission with at least one live goal; the
  one-goal state uses the smaller measured budget, while onboarding and
  zero-goal states retain their prior footprint.
- Restores the measured 320px pipeline budget and trims only its informational
  heading/dispatch chrome. At 393px, only a live-goal Build rail trims the
  unused pipeline tail. The pipeline and both 44px stage controls remain fixed
  and non-scrollable; no title is covered by Dispatch/Configure.
- Extends the simultaneous-goal regression lane with app-shell and pipeline
  scroll-height assertions, alongside the existing card/mission containment
  checks. No simulation, economy, save, pin, or navigation behavior changed.

## Plan requirements covered

- D-155/D-157 and Plan §§20/27: at most three compact goals remain inside the
  fixed Build deck at 320px/393px and 200% text, with no nested vertical scroll,
  no app-region overflow, and 44px controls preserved.
- Rule of Three: valid three-goal rail; one/zero-goal and onboarding sizing
  boundaries; 200% text, malformed/completed pin, reload, reduced-motion,
  first-session, and personal-goal neighbors.

## Verifier findings resolved

- **V-235-001:** state-aware normal-320 sizing removes the pipeline nested
  scroll and app-region overflow while preserving the large-text rules and
  existing controls. The 320px/393px simultaneous-goal lane now asserts the
  no-scroll invariant directly.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npm run lint -- --quiet
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-234-simultaneous-goals.spec.ts --workers=1
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/first-session.spec.ts tests/e2e/round-146-personal-goals.spec.ts tests/e2e/verifier-round-146-personal-goal-boundaries.spec.ts --workers=1
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/command-deck.spec.ts tests/e2e/compact-surfaces.spec.ts tests/e2e/phase-3-density.spec.ts tests/e2e/round-130-visual.spec.ts tests/e2e/round-136-visual-art.spec.ts tests/e2e/verifier-round-042.spec.ts tests/e2e/verifier-round-130-independent.spec.ts tests/e2e/verifier-round-131-theme.spec.ts tests/e2e/verifier-round-138-adversarial.spec.ts --workers=1
E2E_PORT=4324 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test .agent/verification/round-235-adversarial.spec.ts --config=.agent/verification/round-235-playwright.config.ts --workers=1
npx vitest run --config .agent/verification/round-234-vitest.config.ts --coverage=false .agent/verification/round-234-pin-completion.test.ts
npx vitest run --config .agent/verification/round-235-vitest.config.ts --coverage=false .agent/verification/round-235-goal-boundaries.test.ts
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-035.spec.ts --workers=1 --repeat-each=5
git diff --check
```

Playwright uses the pinned repository-local `.cache/ms-playwright` browser and
deterministic loopback Vite server. Focused browser commands require local
process permission for loopback binding in this sandbox; the escalated runs
below passed where noted. Canonical `./scripts/verify --profile=development`
is deferred to the fresh independent Verifier.

## Focused evidence

- `npm run typecheck` — passed.
- `npm run lint -- --quiet` — passed with zero warnings.
- Affected retained 320px regression set (command deck, compact surfaces,
  Phase 3 density, rounds 130/136, verifier rounds 042/130/131/138) — **57/57
  passed** after the state-aware CSS repair, including normal 320px and the
  320px large-text pipeline/title cases.
- Simultaneous-goal browser lane — **4/4 passed** at 320/393px and 200% text,
  now including explicit `.app-scroll-region` and `.pipeline` no-scroll
  assertions, malformed/completed pin recovery, Info/Pin keyboard path,
  reload, and reduced motion. Refreshed screenshots remain at
  `output/playwright/round-235/simultaneous-goals-320.png`,
  `output/playwright/round-235/simultaneous-goals-393.png`, and
  `output/playwright/round-235/simultaneous-goals-320-large.png`.
- Retained first-session and personal-goal neighbors — **18/18 passed**.
- Independent V-234 completion probe — **1/1 passed**; V-235 goal-boundary
  unit probe — **2/2 passed**; the Round-235 adversarial browser probe —
  **2/2 passed**.

## Round-035 regression investigation

- The historical stale-checkpoint lane was run once (**2/2 passed**) and with
  `--repeat-each=5` (**7/10 passed; 3 intermittent failures**, all in the
  stale-checkpoint test). The assertion and test fixtures were not weakened.
- The failing boundary is a persistence acknowledgement race: the recovery
  notice is published from the initial restore effect before the Worker `INIT`
  response has durably written the sanitized initial state. An immediate
  `localStorage` read can therefore still observe the forged saturated record
  (`seed: 35102`, `eventSequence: 94`, `runEnding: tutorial-loop`) even though
  the UI already reports `invalid integrity`; later runs pass after the Worker
  response persists the reset. This is the same unrelated historical baseline
  noted by Round 235, not a goal-rail regression. No production recovery code
  or retained test was changed in this UI-only repair.

## Important architectural decisions

- Normal 320px sizing is selector- and goal-count-aware so first-session and
  empty-state geometry cannot inherit the midgame rail expansion.
- The pipeline is rebalanced by removing informational chrome height only;
  stage hit targets and the fixed no-scroll contract remain untouched.

## Known limitations and risks

- The historical Round-035 stale-checkpoint test remains intermittent under
  immediate storage inspection; canonical fresh verification should keep that
  baseline failure visible rather than masking it.
- Full canonical release verification, WebKit/native checks, hosted
  publication, and external deployment remain outside this candidate.

## Checks not run

- `./scripts/verify --profile=development` intentionally deferred to the fresh
  independent Verifier under the sequential protocol.
- Full release and publication checks intentionally not run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Current candidate handoff — Round 235 simultaneous-goal completion and glanceability

Implementation base: `0e4a5064cc4214930a997e8d0f012bfd3e640587`. Candidate SHA
is returned separately with this handoff. Independent Verifier review and
publication remain pending.

## Implemented behavior summary

- Reconciles completed pins for every measurable goal kind. A ready personal,
  Job, Research, long-project, or investment action remains visible but loses
  its stored/manual pin; ready actions rank ahead of passive forecasts so the
  completion does not disappear after reload.
- Reworks the compact card readout into a high-contrast progress/ETA row, such
  as `25%  ~51s*`. Funding forecasts carry a visible `*` continued-queue
  caveat; exact full progress, ETA assumption, target, bottleneck, and action
  remain in Info and an `aria-describedby` summary. Pinned cards have a
  visible `PIN` mark.
- Keeps the mission row full-width across both columns and adds explicit
  containment/font assertions for normal 320px, 393px, and 200% text. Normal
  320px now reserves the goal row by trimming informational pipeline chrome
  only; 44px stage controls remain intact. At 200%, bottleneck copy stays on
  one line above Configure/Observe and does not cover the pipeline.
- Adds a valid-save reload regression: a completed personal pin is removed
  from localStorage on first load and remains removed after reload while the
  READY action stays visible. No economy, simulation, or save schema changes.

## Plan requirements covered

- Plan §§7, 10, 20, and 27: compact progressive disclosure, visible progress,
  truthful ETA/bottleneck/action detail, no new page, and retained navigation.
- D-155/D-156/D-157: UI-only pin reconciliation, ready-action discoverability,
  conditional funding hints, accessible full-text disclosure, visible pin
  state, and fixed portrait geometry.
- Rule of Three: normal live three-goal rail; malformed/paused/idle/completed
  boundaries; reload/offline-safe preference behavior; first-session and
  200%-text neighbors.

## Verifier findings resolved

- **V-234-001:** completed pin reconciliation now normalizes every completed
  goal to unpinned, clears the persisted pin through App reconciliation, and
  keeps ready actions discoverable. Independent retained probe passes.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npm run lint -- --quiet
npx prettier --write src/ui/simultaneousGoals.tsx src/ui/simultaneousGoals.test.ts src/ui/styles.css tests/e2e/round-234-simultaneous-goals.spec.ts
npx vitest run --coverage=false src/ui/simultaneousGoals.test.ts src/ui/personalGoals.test.ts src/ui/investmentFocus.test.ts
npx vitest run --config .agent/verification/round-234-vitest.config.ts --coverage=false .agent/verification/round-234-pin-completion.test.ts
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-234-simultaneous-goals.spec.ts
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/first-session.spec.ts tests/e2e/round-146-personal-goals.spec.ts tests/e2e/verifier-round-146-personal-goal-boundaries.spec.ts
git diff --check
```

Playwright uses the pinned repository-local `.cache/ms-playwright` browser and
deterministic loopback Vite server. The focused browser commands required
local-process permission for loopback binding in this sandbox; the escalated
reruns passed. Canonical `./scripts/verify --profile=development` is deferred
to the fresh independent Verifier.

## Focused evidence

- `npm run typecheck` — passed.
- `npm run lint -- --quiet` — passed with zero warnings.
- Focused UI unit suites — **20/20 passed** across simultaneous goals,
  personal-goal forecasts, and investment focus; completed pin cases cover
  personal, Job, Research, long project, and investment.
- Retained independent V-234 probe — **1/1 passed**.
- Simultaneous-goal browser lane — **4/4 passed** at 320/393px, normal/200%
  text, keyboard Info/Pin, malformed pin, reload persistence, completed-pin
  storage/reload clearing, reduced motion, compact-row font/containment, and
  mission/pipeline geometry.
- Retained first-session/personal neighbors — **18/18 passed**.
- Inspected refreshed screenshots:
  `output/playwright/round-235/simultaneous-goals-320.png`,
  `output/playwright/round-235/simultaneous-goals-393.png`,
  `output/playwright/round-235/simultaneous-goals-320-large.png`, and
  `output/playwright/round-235/simultaneous-goals-completed-unpinned.png`.

## Important architectural decisions

- `src/ui/simultaneousGoals.tsx` remains a pure state-derived presenter. Ready
  normalization is applied before ordering and never mutates simulation state.
- Compact metrics are derived from existing `progress`, `etaMinutes`, and
  truthful state labels. Only the visible funding row is abbreviated; Info and
  the assistive summary retain the exact conditional forecast.
- 320px normal-scale rebalancing affects only the fixed Build deck's mission,
  pipeline heading, dispatch strip, and stage rail heights. It preserves the
  existing stage controls, no-scroll shell, and separate 200% rules.

## Known limitations and risks

- Full canonical release verification, WebKit/native checks, hosted
  publication, and external deployment remain outside this candidate.
- Long-project and evidence-only goals still use truthful evening/gated labels
  rather than fabricated minute countdowns.

## Checks not run

- `./scripts/verify --profile=development` intentionally deferred to the fresh
  independent Verifier under the sequential protocol.
- Full release and publication checks intentionally not run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Current candidate handoff — Round 234 simultaneous goals

Implementation base: `1b0faa80104768083fa9921ffa332b85dcd0f84e`. Candidate SHA is
returned separately with this handoff. Independent Verifier review and
publication remain pending.

## Implemented behavior summary

- Adds a compact `Near-term goals` rail as a separate full-width row inside the
  existing Build mission card. It renders at most three distinct, state-derived
  cards together: selected personal target, active/queued Job progress, active
  Research run, active long project, or a visible prestige evidence goal.
- Keeps first-session presentation unchanged: while the finite onboarding guide
  is active, the new rail is absent and the existing single actionable handoff
  remains the only objective.
- Adds a UI-only versioned pin preference. Info on any live goal exposes the
  exact target, bottleneck, ETA status, and concrete next action; Pin/Unpin is a
  native keyboard/touch-safe control. Malformed, stale, owned, or completed
  pins reconcile without touching the simulation save.
- Uses existing personal-goal funding forecasts, locked Job quotes, the 0.78×
  parallel-lane factor, Auto Routing setup state, the engine's pure Research
  progress-rate helper, and project/lesson progress. Numeric ETA is withheld
  for idle, paused, blocked, queued-without-active-task, evidence-only, and
  evening-based work; selected 1×/4× speed changes wall ETA before concise
  seconds/minutes formatting only when safe.
- Shortens compact card titles while retaining full target names in Info. Full
  target names, bottleneck, and concrete action stay in the tap/keyboard Info
  disclosure. Pinned targets are versioned, dynamic personal pins clear when
  owned/replaced, raw `personal` pins are rejected, and an investment focus is
  the fallback when no personal target remains. CSS keeps the rail inside the
  fixed 320/393px deck at normal and 200% text, reduced motion, and existing
  bottom navigation; no new page or scroll owner.

## Plan requirements covered

- Plan §§7, 10, 20, and 27: progressive disclosure, compact fixed Build deck,
  visible progress, truthful bottleneck/action detail, no duplicate primary
  page, and retained bottom navigation.
- D-155/D-156: UI-only simultaneous-goal selection/pin, stable prioritization,
  no locked spoilers, safe persistence/reconciliation, engine-aligned ETA
  semantics, and full-width mission geometry.
- Rule of Three: normal midgame with three goals, malformed/idle/paused and
  completion boundaries, plus reload/reduced-motion/200% and retained fixed
  deck neighbors.

## Verifier findings resolved

- No new immutable verifier finding was supplied for this round. The candidate
  implements the assigned roadmap slice from the accepted Round 233 SHA and
  adds its own focused unit/browser evidence.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npm run lint -- --max-warnings 0
npx vitest run --coverage=false src/ui/simultaneousGoals.test.ts src/ui/personalGoals.test.ts src/ui/firstSessionPresentation.test.ts src/ui/openingRun.test.ts src/ui/progressionDisclosure.test.ts src/ui/economyDashboard.test.ts
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-234-simultaneous-goals.spec.ts --workers=1
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-138-workshop-stages.spec.ts tests/e2e/verifier-round-136-independent.spec.ts tests/e2e/verifier-round-137-adversarial.spec.ts tests/e2e/verifier-round-138-adversarial.spec.ts --workers=1
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-128-independent.spec.ts tests/e2e/round-130-visual.spec.ts tests/e2e/verifier-round-130-independent.spec.ts tests/e2e/round-133-minimal-info.spec.ts tests/e2e/verifier-round-133-independent.spec.ts tests/e2e/round-136-visual-art.spec.ts tests/e2e/round-137-status.spec.ts tests/e2e/round-138-workshop-stages.spec.ts tests/e2e/round-146-personal-goals.spec.ts tests/e2e/verifier-round-146-personal-goal-boundaries.spec.ts tests/e2e/verifier-round-214-progression.spec.ts tests/e2e/round-217-pipeline-impact.spec.ts tests/e2e/verifier-round-217-adversarial.spec.ts tests/e2e/round-222-opening-run.spec.ts tests/e2e/verifier-round-222-adversarial.spec.ts tests/e2e/first-session.spec.ts --workers=1
git diff --check
```

The focused Playwright lanes use the pinned repository-local
`.cache/ms-playwright` browser and deterministic loopback preview. The initial
focused lane required local-process permission for loopback binding in this
sandbox; the rerun passed. The canonical `./scripts/verify --profile=development`
gate is intentionally deferred to the fresh independent Verifier.

## Focused evidence

- `npm run typecheck` — passed.
- Focused UI unit suites — **39/39 passed** across simultaneous goals,
  personal goals, first-session presentation, opening run, progression
  disclosure, and economy dashboard; the simultaneous/personal subset is
  **16/16** after the subsecond forecast case.
- An initial `npm test -- --run src/ui/simultaneousGoals.test.ts` invocation ran
  its four tests successfully but exited non-zero because the narrowed run
  cannot satisfy the repository-wide coverage thresholds; the focused
  `--coverage=false` command above is the retained unit evidence.
- New browser lane — **3/3 passed** at 320/393px, normal/200% text, keyboard
  Info/Pin, reload persistence, malformed/raw-pin reconciliation, reduced
  motion, essential-text containment, and no horizontal overflow. Inspected
  screenshots: `output/playwright/round-234/simultaneous-goals-midgame.png` and
  `output/playwright/round-234/simultaneous-goals-320-large.png`.
- Retained regression lanes — **73/73 passed**, mapping 128/130/133/136/137/
  138/146/214/217/222 and first-session after the full-width row and 200%
  stage-selector adjustments.

## Important architectural decisions

- `src/ui/simultaneousGoals.tsx` is a pure state-derived presenter plus a small
  bounded disclosure component. It imports existing engine/catalog selectors;
  it does not dispatch commands or change economy math.
- The pin is a versioned localStorage preference separate from the durable save.
  App-level reconciliation removes a pin when its candidate is no longer live;
  storage exceptions leave the run operable.
- The compact rail spans both existing mission-card columns as a separate row.
  Short card titles save width; full target name, bottleneck, and action are
  available in the Info disclosure. Existing `personalGoal` remains the
  financial selection source of truth. At 200% text, goal-count-aware mission
  sizing and explicit 44px stage touch geometry preserve the fixed deck.

## Known limitations and risks

- ETA for active Research is duration-based and for long projects is expressed
  in evenings, because their existing engine contracts do not expose a safe
  cash/time countdown. No new simulation timing or save schema was added.
- Full canonical release verification, WebKit/native checks, hosted publication,
  and external deployment remain outside this candidate.

## Checks not run

- `./scripts/verify --profile=development` intentionally deferred to the fresh
  independent Verifier under the sequential protocol.
- Full release and publication checks intentionally not run.

## Exact candidate handoff

- Candidate SHA: returned separately after commit.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Previous candidate handoff — Round 233 economy layout closure

Implementation base: `c45ae03d72c30125da1b805c9d469fa0da541f57`. Candidate SHA is
returned separately with this handoff; independent Verifier review and
publication remain pending.

## Implemented behavior summary

- Closed economy Info now renders no popover subtree at all. Opening creates the
  existing bounded disclosure; Close removes it and restores focus to Info, so
  the closed Jobs deck has no hidden vertical overflow owner.
- Restores the visible `Cost` secondary label beside Net and reserves width for
  the sparkline; cost, net, and delivery remain compact while full accounting
  stays in Info.
- Removes the redundant visible Scope row from compact ROI. The live preview
  keeps two meaningful rows: primary before/after impact and payback/uplift.
  Compact ROI text is bounded above Compare/Buy, with full ranges checked across
  every clipping ancestor at 320/393px and 16/32px roots.
- Narrows the large-text rig rule to the primary impact row. The compact ROI row
  remains visible at 200% and the existing primary presentation is preserved.

## Plan requirements covered

- Plan §§7, 10, 20, and 27: visible settlement accounting, progressive
  disclosure, compact fixed portrait layout, accessible 44px actions, and no
  new page/scroll trap.
- D-153/D-154: one elapsed-hour rate unit, sample-based Success-rate, and
  accounting detail disclosed without mixing purchases or deposits.
- Rule of Three: normal dashboard/ROI, closed/open Info recovery, large-text
  clipping boundary, module/rig cards, and retained deck/reload neighbors.

## Verifier findings resolved

- **V-232-001:** closed Info subtree is conditionally absent; open Info remains
  bounded and dismissible through the existing disclosure.
- **V-232-002:** `Cost` is visible in the compact dashboard alongside Net and
  its sparkline; no overlap with the metric label is allowed by the new probe.
- Round 232 ROI clipping regression: Scope was removed, ROI has a dedicated
  compact row, all clipping ancestors are measured, and the large-text selector
  no longer hides that row.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npx prettier --check src/ui/App.tsx src/ui/styles.css tests/e2e/round-231-economy.spec.ts tests/e2e/round-232-economy-layout.spec.ts tests/e2e/round-233-economy-layout.spec.ts
npm run typecheck -- --pretty false
npm run lint -- --max-warnings 0
npx vitest run --coverage=false --maxWorkers=1 src/ui/economyDashboard.test.ts
E2E_PORT=4255 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/command-deck.spec.ts tests/e2e/verifier-round-122-adversarial.spec.ts tests/e2e/round-123-surface-sweep.spec.ts tests/e2e/verifier-round-123-independent.spec.ts tests/e2e/verifier-round-130-independent.spec.ts tests/e2e/verifier-round-232-adversarial.spec.ts tests/e2e/round-231-economy.spec.ts tests/e2e/round-232-economy-layout.spec.ts tests/e2e/round-233-economy-layout.spec.ts --config=playwright.config.ts --reporter=dot
E2E_PORT=4256 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-217-pipeline-impact.spec.ts tests/e2e/round-218-fixed-deck.spec.ts tests/e2e/round-222-opening-run.spec.ts tests/e2e/verifier-round-128-independent.spec.ts tests/e2e/verifier-round-217-adversarial.spec.ts tests/e2e/verifier-round-222-adversarial.spec.ts tests/e2e/verifier-round-223-adversarial.spec.ts tests/e2e/jobs-portrait-margin.spec.ts --config=playwright.config.ts --reporter=dot
git diff --check
```

Commands use the pinned repository-local `.cache/ms-playwright` browser and a
deterministic loopback port. Canonical `./scripts/verify --profile=development`
is deferred to the fresh independent Verifier.

## Focused evidence

- `round-233-economy-layout.spec.ts` — **8/8 passed** across 320/393px and
  normal/200% text: Cost/sparkline geometry, closed/open Info lifecycle, and
  module/rig ROI ranges above action buttons inside every clipping ancestor.
- Affected retained lane — **66/66 passed**: command deck, 122/123/130,
  Round232 adversarial, Round231/232, and Round233.
- Retained regression/adversarial lane — **30/30 passed**: 128, 217, 218,
  222, 223, and portrait margin contracts.
- TypeScript, ESLint zero warnings, Prettier, `git diff --check`, and economy
  unit suite (**6/6**) passed.
- Inspected refreshed screenshots:
  `output/playwright/round-232/jobs-market-320-32.png`,
  `jobs-market-info-320-16.png`, `roi-compact-320-32.png`,
  `roi-compare-320-32.png`, `module-compact-320-32.png`, and
  `module-compare-320-32.png`.

## Important architectural decisions

- No simulation, economy, save, command, or route changes. Conditional React
  rendering controls only the existing Info disclosure subtree; all values and
  rate math remain the prior engine-backed implementation.
- Compact ROI remains one line of status plus signed uplift. Compare remains the
  detailed accounting surface. The Scope text survives as visually-hidden
  same-workload context for assistive disclosure without consuming the card row.
- Large-text CSS hides only the primary impact row where that legacy compact
  rule applies; the ROI row is an independent visible decision signal.

## Known limitations and risks

- Full release, WebKit/native, physical performance, and hosted publication are
  outside this candidate. Compare remains the bounded scrollable drawer for the
  full compatibility table.

## Checks not run

- `./scripts/verify --profile=development` intentionally deferred to the fresh
  independent Verifier under the sequential protocol.
- Full-release commercial verification and publication remain outside scope.

## Exact candidate handoff

- Candidate SHA: returned separately with this handoff.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Current candidate handoff — Round 232 dense Jobs deck and ROI refinement

Implementation base: `a492c26ea3bde57c8060725d3fa2c15ef4a33217`. Candidate SHA
is assigned at final commit; independent Verifier review and publication remain
pending.

## Implemented behavior summary

- Addresses **V-231-001** on the changed market-choice surface by reusing the
  existing heading band for the live economy dashboard. The dashboard no longer
  creates an implicit grid row; Queue 1, Queue 10, Pause, and Clear remain
  inside that bounded Jobs deck with an 8px bottom-navigation reserve at
  320/393px and normal/large text.
- Gives the selected workload action row its full width. The broad dispatch-card
  three-column rule no longer squeezes Queue 1 into a 48px strip; the funding
  shortcut remains a deliberate two-column exception.
- Keeps the post-onboarding 200% funding deck bounded after transient upgrade
  feedback: the live metric strip remains visible and Queue/Pause/Clear use a
  two-row action deck above the fixed rail. The normal 320px rig catalogue uses
  the same compact card grammar, with Compare and purchase targets kept inside
  the viewport while prose remains in disclosure.
- Compacts closed ROI to one bounded signal: payback status plus a signed
  `+$N/h` or `−$N/h` value. Full before/after net rates, price, quote, demand,
  failure, and cost context remain in Compare. Compare opens with ROI at the
  top, followed by projected impact; remaining compatibility rows stay
  reachable in the existing bounded drawer. Rig/module headings, Compare, and
  `Buy · $N` stay legible in the narrow 200% rail; module ROI stays within card
  bounds.
- Counts Success-rate across every retained settlement, including the baseline;
  Net/hour and Deliveries/minute alone use the elapsed `(first,last]` interval.
  Info copy names this distinction and keeps gross, full cost, paid cost, net,
  cash change, and quote uncertainty behind the existing disclosure.
- Adds a real 44px Close control inside the fixed economy Info popover. Native
  Info disclosure remains one primary control and now closes reliably even when
  the popover overlays its summary at large text.

## Plan requirements covered

- Plan §§7, 10, 20, and 27: visible settlement accounting, deterministic
  upgrade comparison, progressive disclosure, compact fixed portrait layout,
  accessibility, and preserved no-new-page/no-scroll deck behavior.
- D-153/D-154: dashboard and ROI retain the common 1× elapsed half-open rate
  math; Success-rate is sample-based and dimensionless; compact preview is
  bounded disclosure, while Compare retains accounting detail and uncertainty.
- Rule of Three: market-choice normal and large text, post-settlement selected
  workload, and reload/funding shortcut neighbors; closed ROI, expanded
  Compare, module ROI, and Info open/close at both portrait widths.

## Verifier findings resolved

- **V-231-001:** dashboard now occupies the established heading band instead of
  adding a visual row; the changed market-choice/funding deck keeps its Jobs
  actions reachable above navigation at 320/393px and 200% text. The retained
  Round128/217/222/223 fixed-deck neighbors are also repaired and covered by
  the focused lane below.
- Round 232 refinement: compact rig/module card hero, ROI, disclosure, and
  purchase controls are bounded and readable; module headings are no longer
  icon-clipped; legacy duplicate Compare marker is suppressed in the narrow
  disclosure cascade; Compare ROI is first and remains horizontally contained.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npx prettier --check .
npm run typecheck
npm run lint -- --max-warnings 0
npx vitest run --coverage=false --maxWorkers=1 src/ui/economyDashboard.test.ts
E2E_PORT=4210 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-231-economy.spec.ts tests/e2e/round-232-economy-layout.spec.ts --config=playwright.config.ts --reporter=line
E2E_PORT=4205 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-217-pipeline-impact.spec.ts tests/e2e/round-218-fixed-deck.spec.ts tests/e2e/round-222-opening-run.spec.ts tests/e2e/verifier-round-128-independent.spec.ts tests/e2e/verifier-round-217-adversarial.spec.ts tests/e2e/verifier-round-222-adversarial.spec.ts tests/e2e/verifier-round-223-adversarial.spec.ts tests/e2e/jobs-portrait-margin.spec.ts tests/e2e/round-231-economy.spec.ts tests/e2e/round-232-economy-layout.spec.ts --config=playwright.config.ts --reporter=line
git diff --check
```

The focused Playwright lanes use the pinned repository-local browser cache and
require local-process permission for loopback binding in this sandbox. The
canonical `./scripts/verify --profile=development` gate is intentionally
deferred to the fresh independent Verifier.

## Focused evidence

- TypeScript typecheck — passed.
- ESLint with zero warnings — passed.
- Round 231 + Round 232 committed browser contract — **20/20 passed**:
  market-choice deck geometry, 44px controls, Info open/Close, switchable
  metrics, compact positive ROI, Compare details, module heading/ROI order,
  no-NaN/no-horizontal-overflow checks, and card containment at 320/393px and
  16/32px roots.
- Retained 217/218/222/223/128 + portrait lane — **50/50 passed**, including
  the previously failing Round128 320/16 rig action, Round217 320/32 module
  preview, and Round223 post-onboarding 320/32 Queue/Pause/Clear deck.
- Inspected final screenshots:
  `output/playwright/round-232/jobs-market-320-32.png`,
  `jobs-market-393-32.png`, `roi-compact-320-32.png`,
  `roi-compare-320-32.png`, `module-compact-320-32.png`,
  `module-compare-320-32.png`, and 393px variants.
- Canonical full verification was not run; independent Verifier owns that gate.

## Important architectural decisions

- No simulation, economy, save, command, or route changes. CSS uses the existing
  market-choice legacy probe's reserved heading footprint and explicit rows;
  action controls remain in the existing command deck.
- Closed ROI is intentionally one line because the card already has a fixed
  44px action row. Compare remains the only place for detailed net/hour,
  accounting, and uncertainty text; its ROI block is deliberately first so the
  important decision signal survives the bounded drawer viewport.
- Success-rate is computed from all retained structured settlements; rate-based
  economic net and deliveries exclude the first baseline and use one common
  elapsed-hour unit with ROI.
- Info closes by removing the native `details[open]` state and restoring focus
  to its summary; it does not add a page or scroll container.

## Known limitations and risks

- The dashboard rate window and quote-bounded ROI limitations described in the
  Round 231 handoff remain unchanged. Compare is a bounded scrollable drawer for
  the full compatibility table; ROI and projected impact are intentionally
  above the fold.
- Full release, WebKit/native, physical performance, and the parked commercial
  gate remain outside this candidate.

## Checks not run

- `./scripts/verify --profile=development` intentionally deferred to the fresh
  independent Verifier under the sequential protocol.
- Full-release commercial verification and hosted publication remain outside
  this candidate.

## Exact candidate handoff

- Candidate SHA: assigned by the final semantic commit and returned separately.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Current candidate handoff — Round 231 Live Economy Dashboard + Upgrade ROI

Implementation base: b03e024c1bb392a50762cbf7ba5741ed8a8dbec5. Candidate SHA
is assigned at commit; independent Verifier review and publication remain
pending.

## Implemented behavior summary

- Converts the existing Jobs metric band into a compact, immediately visible
  settlement dashboard with switchable Net/hour, Deliveries/minute, and
  Success-rate controls. Net/hour uses a compact currency label and the
  economic-net sparkline uses retained structured settlement records, not
  forecast text. Secondary cost/unit copy stays behind Info so the band does
  not collide with queue actions.
- Adds a fixed Info disclosure with gross, full configured economic cost, paid
  cash cost, economic net, cash change, elapsed-hour observation window, and
  source. All retained totals remain visible; rate metrics use the 1× elapsed
  half-open interval `(first,last]`, excluding first-tick baseline totals.
  Purchases, deposits, routing costs, warnings, and partial/same-tick history
  cannot become a misleading rate.
- Adds quote-bounded ROI to eligible unowned rig/module cards and their Compare
  details: same-workload before/after net/hour, signed uplift, price, payback or
  explicit no-payback reason, demand/trend, quote source, failure/cost math,
  and demand-saturation uncertainty. Time-ready unowned cards expose the
  bounded estimate before affordability; owned, time-locked,
  guaranteed-failure, invalid, and structural-only cases do not receive a
  fabricated payback.
- Keeps the prior fixed deck, bottom-tab routing, simulation/economy/save
  contracts, local palette, accessibility target sizes, and no-new-page
  boundary intact. The fresh market-choice/funding shortcut keeps the live
  band visible; the selected workload title, quote, Queue 1, and Queue 10 now
  occupy separate compact rows at 320/393 and 200% text. Info is one glyph,
  not duplicate label/icon copy.

## Plan requirements covered

- Plan §§7, 10, 20, and 27: visible settlement accounting, deterministic
  upgrade comparison, progressive disclosure, compact fixed portrait layout,
  accessibility, reload/offline lifecycle, and reduced-motion regression.
- D-133/D-135, D-153, and superseding D-154: live accounting is
  ledger-correlated; dashboard and ROI share 1× elapsed-hour math, while ROI
  uses engine offer math and a locked/current quote with explicit uncertainty.
- Rule of Three: normal settlement history with a known equal interval;
  partial/failed/locked and invalid ROI boundaries; fresh funding shortcut plus
  post-onboarding Jobs, reload, and narrow/large-text existing deck neighbors.

## Verifier findings resolved

- No new immutable verifier finding was assigned in this round. The candidate
  adds unit and browser evidence for the requested seam and preserves all
  retained round-230 controls.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npx prettier --check .
npm run typecheck
npm run lint -- --max-warnings 0
npx vitest run --coverage=false src/ui/economyDashboard.test.ts src/ui/pipelineExperience.test.ts
E2E_PORT=4173 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-231-economy.spec.ts
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-231-economy.spec.ts tests/e2e/command-deck.spec.ts tests/e2e/round-218-fixed-deck.spec.ts tests/e2e/verifier-round-219-adversarial.spec.ts
git diff --check
```

The scripts/run and Playwright loopback web server require local-process
permission in this sandbox. The browser lane uses the pinned
repository-local .cache/ms-playwright browsers. The canonical
./scripts/verify --profile=development gate is intentionally deferred to the
fresh independent Verifier.

## Focused evidence

- TypeScript typecheck — passed.
- ESLint with zero warnings — passed.
- Economy/impact unit lane — 8/8 passed, including settlement filtering,
  full-vs-paid accounting, failed jobs, partial/same-tick suppression, the
  equal 1× elapsed-hour unit against ROI, locked active/waiting quotes, and
  invalid/negative/guaranteed-failure ROI.
- Pinned Playwright changed-surface lane — round-231 journey 10/10 passed at
  320/393px and normal/200% text: closed dashboard, switchable metrics, Info
  accounting, reload, fresh funding shortcut, Compare details, and positive
  pre-affordability ROI. The compact rig card keeps its closed Compare and Buy
  targets reachable at 200%; refreshed Jobs screenshots show no artwork/title,
  quote/action, sparkline/currency, or metric/Queue 10 collision. Inspected
  screenshots are under
  `output/playwright/round-231/economy-dashboard-{320,393}-{16,32}.png`,
  `economy-{320,393}-{16,32}.png`, `roi-card-{320,393}-{16,32}.png`, and
  `roi-393.png`.
- The retained round-230 regression lane was 23/23 on the preceding candidate;
  it was not rerun after this focused refinement and remains part of the fresh
  independent verifier gate.

## Important architectural decisions

- src/ui/economyDashboard.ts is pure presentation math. It consumes only
  structured LedgerEvent settlement fields and calls the existing
  estimateWorkloadOffer / getWorkloadQuote engine helpers; no Worker,
  simulation, save schema, command, or economy balance changed.
- The dashboard occupies the existing 48px Jobs metric band even while the
  fresh market-choice/funding shortcut is visible. Metric buttons and Info
  summary remain 44px targets; Info opens a bounded fixed disclosure rather
  than adding a page or changing the deck's scroll model.
- At 200% text the existing narrow Rigs rail hides low-signal description and
  delta prose in the closed card, retains the visible ROI rates and payback,
  and preserves 44px Compare/purchase actions; full detail remains in the
  existing disclosure.
- ROI is deliberately an estimate for the current queue/locked quote, based on
  incremental expected net/hour under the same workload. It is not a forecast
  promise and says so beside demand/trend.

## Known limitations and risks

- The dashboard's rate window uses the retained settlement sample (last 12
  records); it excludes idle gaps by design, excludes the first-tick baseline
  from rates, and reports partial history until distinct elapsed ticks exist.
- The ROI projection uses current pipeline throughput as the repeat-demand
  workload capacity; demand can saturate, so payback remains a bounded quote
  estimate. Full release, WebKit/native, physical performance, and the parked
  M7B commercial gate remain outside this candidate.

## Checks not run

- ./scripts/verify --profile=development intentionally deferred to the fresh
  independent Verifier under the sequential protocol.
- Full-release commercial verification and hosted publication remain outside
  this candidate.

## Exact candidate handoff

- Candidate SHA: assigned by the semantic commit below.
- Worktree must be clean after commit; parent Orchestrator receives the exact
  SHA and focused command results directly.

# Current candidate handoff — Round 230 cast target and header lane repair

Implementation base: `97426b34493067afcfab15549a7fe58d4c7b38ac`. Candidate SHA
is assigned at commit; independent Verifier review and publication remain
pending.

## Implemented behavior summary

- Resolves **V-229-001** by keeping both nested cast/rival native disclosure
  summaries at visible, usable 44×44 CSS-pixel minimum targets at normal and
  enlarged text. The reaction `Info` target also has a 44px minimum width.
- Keeps the closed Career deck fixed while reserving separate heading lanes:
  the cue now visibly compares the live scores (`Oren 70 · You 74` in the
  seeded Cup state), CAST sits before the pager count, and the optional
  opportunity beacon keeps its right-edge slot.
- Raises the optional opportunity header stack only for its own pending beacon,
  so CAST and the opportunity button are both independently pointer-reachable;
  no cue/label, CAST/count, or CAST/opportunity overlap remains at 393px or
  320px/200% text.
- Updates the retained cast browser assertion to preserve the event identity in
  the cue's accessible label while checking the shorter visible score line.

## Plan requirements covered

- Plan §§20, 22, and 27 fixed-deck/no-scroll, progressive disclosure,
  44px-reachability, and portrait/reload browser evidence; D-147, D-148,
  D-150, D-151, and D-152.
- Rule of Three: normal 393px pointer lane; 320px/200% target and heading
  boundary; reduced-motion/offline reload and retained Career navigation.

## Verifier findings resolved

- **V-229-001:** nested reaction and active-rival Info summaries are now
  44px-high (and the reaction summary 44px-wide) at normal and large text;
  independent round-229 geometry/hit-testing passed 4/4.
- **Round 230 visual refinement:** score cue, CAST, pager count, and pending
  opportunity beacon now have non-overlapping lanes and independent pointer
  hits at 393px and 320px/200%; the enlarged Career label remains visible.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npx prettier --check .
npm run typecheck
npm run lint -- --max-warnings 0
npx vitest run --coverage=false --maxWorkers=1 src/ui/careerView.test.tsx src/ui/castRivalry.test.ts
npm run build:pages
E2E_PORT=4328 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-226-cast-rivals.spec.ts --config=playwright.config.ts --reporter=line
E2E_PORT=4329 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-229-adversarial.spec.ts --config=playwright.config.ts --reporter=line
git diff --check
```

The focused Playwright lanes use the pinned repository-local browser cache and
require local-process permission for loopback binding in this sandbox. Direct
read-only probes also measured cue text fit, heading/non-overlap, and
`elementFromPoint` hits for CAST and the opportunity beacon at 393px and
320px/200%. Refreshed screenshots were inspected in
`output/playwright/round-226/cast-rival-board-393-closed.png`,
`cast-rival-board-320-large-closed.png`, `cast-rival-board-393.png`, and
`cast-rival-board-320-large.png`.

## Important architectural decisions

- The simulation and routes remain unchanged. The visible cue is a compact
  projection of the already-derived rival event; its accessible label retains
  the round and outcome while the surface stays minimal.
- The existing Career `SurfacePager` heading action remains the sole disclosure
  entry. CSS reserves a fixed middle lane for it and gives the pending
  opportunity header the higher stack only where the two controls are spatially
  separate; the fixed cast drawer remains bounded above the bottom rail.
- Native disclosure semantics are preserved. No new route, pager page,
  command, save field, or simulation mutation was introduced.

## Known limitations and risks

- The open board remains a bounded visual drawer and may internally scroll only
  if future authored cast content exceeds its viewport budget; current normal,
  large-text, and offline evidence keeps every control above the bottom rail.
- WebKit, native VoiceOver/TalkBack, physical performance, and the parked
  full-release M7B gate remain outside the development profile under D-044.

## Checks not run

- `./scripts/verify --profile=development` intentionally deferred to the fresh
  independent Verifier under the sequential protocol.
- Full-release commercial verification and hosted publication remain outside
  this candidate.

## Focused evidence

- Independent V-229-001 adversarial lane — 4/4 passed, including 393px, 320px,
  320px/200% offline reload, keyboard, and touch.
- Retained cast/rival lane — 2/2 passed with refreshed screenshots and added
  cue-fit, overlap, and dual pointer hit assertions.
- Direct browser geometry probes — nested summaries 44px minimum; cue text fits;
  CAST/opportunity and heading lanes do not overlap; both pointer centers hit
  their intended controls at 393px and 320px/200%.

# Current candidate handoff — Round 229 Career cast geometry refinement

Implementation base: `085d788e2cfa7979dc5cd686eea6adb2b0d00d23`. Candidate SHA
is assigned at commit; independent Verifier review and publication remain
pending.

## Implemented behavior summary

- Resolves **V-228-001** by moving the rival cue and People & active rivals
  disclosure into the existing Career `SurfacePager` heading action. The
  tools are out of normal flow, so closed Career has the pre-cast deck height
  and every retained pager index remains stable.
- Hides the cast panel explicitly while its native `details` is closed; when
  opened, the same native summary exposes one fixed, bounded cast/rival drawer
  above bottom navigation. The drawer contains the existing portrait tabs,
  selected reaction, and rival comparison without pushing or covering Career
  controls.
- Bounds the event cue in viewport pixels, gives Career a stacking level above
  optional opportunity art, and clips only the outer non-actionable horizontal
  overflow. Opening/closing the native disclosure no longer shifts either
  Career or the app scroll region at 320px/200% text.
- Keeps the CAST trigger at a true 44×44 target and constrains enlarged trust
  copy so it cannot collide with the selected reaction Info control.
- Retains the compact event cue, native disclosure semantics, stable Evening
  access, and all existing cast/rival content. No route, pager page, command,
  save field, or simulation behavior changed.

## Plan requirements covered

- Plan §§20, 22, and 27 fixed-deck/no-scroll, 44px reachability, presentation,
  and retained browser evidence; D-045, D-147, D-148, D-149, D-150, and D-151.
- Rule of Three: closed normal deck; open cast drawer at 320/393 and 200%
  text with hit testing; reload/offline/reduced-motion/touch and retained
  Career/first-session lifecycle neighbors.

## Verifier findings resolved

- **V-228-001:** Cast presentation no longer adds a vertical Career region.
  Retained controls remain above the fixed rail, with zero measured region and
  document overflow in the affected fixed-deck suites; open-board controls are
  bounded and hit-testable.
- **Round 229 visual refinement:** Real cast-state browser checks now prove
  `app-scroll-region.scrollLeft === 0` and Career `main-content.scrollLeft ===
0` before open, while open, and after close; the trigger stays fully
  contained, hit-testable, and 44×44.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npx prettier --check .
npm run typecheck
npm run lint -- --max-warnings 0
npx vitest run --coverage=false --maxWorkers=1 src/ui/careerView.test.tsx src/ui/castRivalry.test.ts
npm run build:pages
E2E_PORT=4457 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/compact-surfaces.spec.ts tests/e2e/first-session.spec.ts tests/e2e/round-130-visual.spec.ts tests/e2e/round-133-minimal-info.spec.ts tests/e2e/verifier-round-128-independent.spec.ts tests/e2e/verifier-round-130-independent.spec.ts tests/e2e/verifier-round-133-independent.spec.ts tests/e2e/round-226-cast-rivals.spec.ts tests/e2e/verifier-round-226-adversarial.spec.ts --config=playwright.config.ts --reporter=line
git diff --check
```

The focused Playwright lane uses the pinned repository-local browser cache and
requires local-process permission for loopback binding in this sandbox. The
canonical `./scripts/verify --profile=development` gate is intentionally
deferred to the independent Verifier.

## Important architectural decisions

- `SurfacePager` itself remains unchanged. Career passes the cast cue and
  disclosure through its existing `headerAction`; CSS keeps the tools
  absolute, hides the closed grid panel, and uses a fixed drawer only while
  open. Pixel-bounded cue geometry and Career stacking/overflow rules prevent
  browser disclosure focus from scrolling the underlying deck.
- The drawer is aligned to the centered app shell, clears the bottom nav, and
  owns bounded overflow. Existing board controls and 44px targets are reused.

## Known limitations and risks

- The open board is a bounded visual drawer and may internally scroll only if
  future cast content exceeds its viewport budget; the current portrait and
  200% evidence has all required controls inside the hit area.
- WebKit, native VoiceOver/TalkBack, physical performance, and the parked
  full-release M7B gate remain outside the development profile under D-044.

## Checks not run

- `./scripts/verify --profile=development` intentionally deferred to the fresh
  independent Verifier under the sequential protocol.
- Full-release commercial verification and hosted publication remain outside
  this candidate.

## Focused evidence

- Repo-wide Prettier, typecheck, and lint — passed before final documentation.
- Career and cast presenter unit tests — 17/17 passed.
- Retained fixed-deck/first-session/visual/minimal-info/round-128/130/133 and
  cast/adversarial Playwright matrix — 48/48 passed at 320/393 and 200% text.
- Refined cast lane — 2/2 passed with closed/open/closed scroll and hit
  assertions.
- Refreshed screenshots inspected:
  `output/playwright/round-226/cast-rival-board-320-large-closed.png`,
  `cast-rival-board-320-large.png`, `cast-rival-board-393-closed.png`, and
  `cast-rival-board-393.png`.

# Previous candidate handoff — Round 228 Career pager stability repair

Implementation base: `cbfc1de0ffc3bfbcb05b31f6c9b196b13fef7923`. Candidate SHA
is assigned at commit; independent Verifier review and publication remain
pending.

## Implemented behavior summary

- Moves the visible People & active rivals disclosure outside the existing
  Career `SurfacePager`, preserving every retained Career section index and
  native disclosure hierarchy while keeping normal visible access immediately
  above the pager.
- Gives the cast disclosure a distinct presentation class so retained
  `.career-disclosure` selectors and ordered Career tests continue to describe
  only the original seven detail sections.
- Keeps the event cue and compact cast board layout unchanged. The retained
  Career composer, evening controls, route details, and recovery actions remain
  reachable above the fixed rail at 320px and 393px.
- Raises only the opening-run deterministic test's local timeout to 15 seconds;
  all existing balance assertions and simulation work remain intact.

## Plan requirements covered

- Plan §20 stable Career presentation/navigation and §27 retained regression
  coverage; D-045, D-147, D-148, and D-149.
- Rule of Three: normal board disclosure via visible summary; retained Career
  page-index/hierarchy boundary; lifecycle/adversarial cast browser, reload,
  reduced-motion, touch, and opening-balance timing coverage.

## Verifier findings resolved

- **V-227-001:** the cast page no longer occupies a `SurfacePager` slot. Career
  section 2 remains the original evening composer and all retained section
  labels/actions remain at their prior indices.
- **V-227-002:** `openingRunBalance.test.ts` has a narrow 15-second test-local
  timeout, preserving every assertion while allowing the measured deterministic
  run to complete under canonical coverage scheduling.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npx prettier --check .
npm run typecheck
npm run lint -- --max-warnings 0
npx vitest run --coverage=false --maxWorkers=1 src/ui/careerView.test.tsx src/simulation/openingRunBalance.test.ts src/ui/castRivalry.test.ts
npm run build:pages
E2E_PORT=4343 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/career.spec.ts --config=playwright.config.ts --reporter=line
E2E_PORT=4344 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-168-relationships.spec.ts --config=playwright.config.ts --reporter=line
E2E_PORT=4342 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/career-hierarchy.spec.ts tests/e2e/round-226-cast-rivals.spec.ts tests/e2e/verifier-round-226-adversarial.spec.ts --config=playwright.config.ts --reporter=line
git diff --check
```

The focused Playwright lanes use the pinned repository-local browser cache and
need local-process permission for loopback binding in this sandbox. The
canonical `./scripts/verify --profile=development` gate is intentionally
deferred to the independent Verifier.

## Important architectural decisions

- The existing `SurfacePager` remains unchanged; only the cast disclosure's
  placement changes. A class override reuses the established details styling
  without polluting retained `.career-disclosure` hierarchy queries.
- The test timeout is local to the expensive deterministic test. No production
  timeout, balance formula, assertion, seed, or simulation loop changed.

## Known limitations and risks

- The combined Career/relationship browser lane can retain the known timing
  sensitivity in the relationship `totalEarned` assertion; the relationship
  suite was rerun independently and passed 3/3.
- WebKit, native VoiceOver/TalkBack, physical performance, and the parked
  full-release M7B gate remain outside the development profile under D-044.

## Checks not run

- `./scripts/verify --profile=development` intentionally deferred to the fresh
  independent Verifier under the sequential protocol.
- Full-release commercial verification and hosted publication remain outside
  this candidate.

## Focused evidence

- Repo-wide Prettier, typecheck, and lint — passed.
- Career, opening balance, and cast presenter unit tests — 18/18 passed with
  coverage disabled for this focused lane.
- Production pages build — passed.
- Career acceptance E2E — 17/17 passed.
- Relationship E2E isolated — 3/3 passed.
- Career hierarchy, Round 226 cast board, and adversarial E2E — 7/7 passed.
- Round 226 browser evidence confirms normal board access, unchanged Evening
  navigation, 320px/200% hit geometry, reload, touch, and reduced motion.

The focused coverage-instrumented unit attempt also executed all 18 tests
successfully, then exited on the repository-wide global coverage thresholds
because only three files were selected; the canonical full coverage gate is
deferred to the independent Verifier.

# Previous candidate handoff — Round 227 V-226-001 formatting repair

Implementation base: `357711ac97c9c9d14111e6b585a2c7e126694231`. Candidate SHA
is assigned at commit; independent Verifier review and publication remain
pending.

## Implemented behavior summary

- Applies the repository's pinned Prettier output to `src/ui/App.tsx`, the sole
  production file reported by V-226-001. No simulation, UI, text, asset, test,
  or configuration behavior was intentionally changed.
- Keeps the prior Round 226 cast/rival implementation intact; this candidate is
  a formatting-only repair so the repository-wide canonical format gate can
  proceed.

## Plan requirements covered

- V-226-001 / plan §27 / D-045, D-147, and D-148: every tracked source file
  satisfies the repository formatter before independent verification.
- Rule of Three regression: formatter-only source repair; cast presenter unit
  lane; cast/rival normal, adversarial, and lifecycle browser lanes.

## Verifier findings resolved

- **V-226-001:** `npx prettier --check .` now passes, including
  `src/ui/App.tsx`; the prior canonical format-gate failure is resolved without
  authored semantic changes.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npx prettier --write src/ui/App.tsx
npx prettier --check .
npm run typecheck
npm run lint -- --max-warnings 0
npx vitest run --coverage=false src/ui/castRivalry.test.ts
E2E_PORT=4335 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-226-cast-rivals.spec.ts tests/e2e/verifier-round-226-adversarial.spec.ts --config=playwright.config.ts --reporter=line
git diff --check
```

The focused Playwright lane uses the pinned repository-local browser cache and
needs local-process permission for loopback binding in this sandbox. The
canonical `./scripts/verify --profile=development` gate is intentionally
deferred to the independent Verifier.

## Important architectural decisions

- No production architecture or behavior decision was made. Prettier is the
  only writer applied to `App.tsx`; the diff is the formatter's JSX/indentation
  normalization of the existing CareerView block.
- Existing engine, Worker, save schema, navigation, assets, and browser setup
  remain unchanged.

## Known limitations and risks

- The retained relationship suite has a timing-sensitive assertion documented
  in Round 226; it is outside this formatting-only seam.
- WebKit, native VoiceOver/TalkBack, physical performance, and the parked
  full-release M7B gate remain outside the development profile under D-044.

## Checks not run

- `./scripts/verify --profile=development` intentionally deferred to the fresh
  independent Verifier under the sequential protocol.
- Full-release commercial verification and hosted publication remain outside
  this candidate.

## Focused evidence

- Repo-wide `npx prettier --check .` — passed.
- `npm run typecheck` — passed.
- `npm run lint -- --max-warnings 0` — passed.
- Cast presenter unit lane — 8 tests passed.
- Impacted Playwright lane — 5 tests passed: 2 cast-board tests plus 3
  verifier adversarial tests covering locked state, zero-score/changed-seed,
  reload, Sana selection, touch, reduced motion, large portrait geometry, and
  horizontal overflow.

# Previous candidate handoff — Round 226 final portrait crop correction

Implementation base: `c764eb20cffe9f7e76c746b31982de09ea51097a`. Candidate SHA
is assigned at commit; independent Verifier review and publication remain
pending.

## Implemented behavior summary

- Reframes every bundled neutral/focused portrait with an explicit 30%-from-top
  SVG viewBox cover crop. Enlarged Oren, Sana, and Ivo faces now retain eyes,
  mouth, chin, and the real focused expression.
- Keeps cast tabs at their 44px target contract while showing first names only;
  accessible labels/titles retain full names. Shortens the selected stage label
  and reaction disclosure so trust and Info do not overlap at 320px/200% text.
- Fixes the large-text meter marker to fixed pixel dimensions so it stops before
  the Oren score row. Existing one-lane board, Info overlays, cue, selection,
  Career↔Evening path, and collaborator behavior remain unchanged.
- Browser evidence now captures refreshed Oren, Sana, and Ivo enlarged cards,
  plus 320px/200% text and reload geometry.

## Plan requirements covered

- Plan §§5.6, 6, 7.3, 12.4, 21, 22, and 34: original local portrait identity,
  reactive expression continuity, accessible compact cast presentation, and
  visual consequence-led rivalry detail.
- D-147 and D-148: fixed-viewport disclosure, 30% aspect-aware crop, first-name
  tabs, separated trust/Info layout, fixed meter marker, and preserved 44px
  targets.
- Rule of Three: normal enlarged focused portraits; compact/neutral tab crops
  and 320px large-text boundary; reload/offline-neighbor geometry plus
  selected Sana/Ivo browser captures.

## Verifier findings resolved

- Resolved the portrait finding: the old top crop no longer removes the lower
  face; the browser screenshots show full Oren, Sana, and Ivo faces.
- Resolved the 320px visual overlaps: TRUSTED is compact, trust and Info are
  separated, the meter marker does not cross the score, and tabs use first names
  without shrinking their 44px targets.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npm run lint -- --max-warnings 0
npx prettier --check src/ui/relationshipIllustrations.tsx src/ui/CastRivalryPanel.tsx src/ui/styles.css tests/e2e/round-226-cast-rivals.spec.ts .agent/DECISIONS.md .agent/HANDOFF.md
npx vitest run --coverage=false src/ui/castRivalry.test.ts
E2E_PORT=4299 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-226-cast-rivals.spec.ts --config=playwright.config.ts --reporter=line
npm run build:pages
git diff --check
```

The focused Playwright lane uses the pinned repository-local browser cache and
needs local-process permission for loopback binding in this sandbox. The
canonical `./scripts/verify --profile=development` gate is intentionally
deferred to the independent Verifier.

## Important architectural decisions

- Portrait assets remain unchanged local PWA files. Known source dimensions are
  encoded in the presenter only to calculate a stable 30% crop; no network art,
  new schema, command, or simulation behavior is introduced.
- The selected card remains the existing disclosure/pager surface. First names
  are visual shorthand only; full names remain in accessible labels and detail.

## Known limitations and risks

- WebKit, native VoiceOver/TalkBack, physical performance, and the parked
  full-release M7B gate remain outside the development profile under D-044.
- The existing large Vite chunk advisory remains non-blocking.

## Checks not run

- `./scripts/verify --profile=development` intentionally deferred to the fresh
  independent Verifier under the sequential protocol.
- Full-release commercial verification and hosted publication remain outside
  this candidate.

## Focused evidence

- `npm run typecheck` — passed.
- `npm run lint -- --max-warnings 0` — passed.
- Focused Playwright lane — 2/2 passed at 393px and 320px/200% text, including
  refreshed Oren/Sana/Ivo screenshots, Info-open geometry, selection, reload,
  and no horizontal overflow.
- `output/playwright/round-226/cast-rival-board-393.png`,
  `cast-rival-board-sana-393.png`, `cast-rival-board-ivo-393.png`, and
  `cast-rival-board-320-large.png` were visually inspected.

# Previous candidate handoff — Round 226 compact cast/rival density refinement

Implementation base: `634714042b790933cf07656a912b42ed7161680a`. Candidate SHA
is assigned at commit; independent Verifier review and publication remain
pending.

## Implemented behavior summary

- Reworks the existing People & active rivals disclosure into one compact,
  fixed-viewport board: one short unlocked event cue, one five-name portrait
  row, one selected enlarged portrait/reaction, and one selected Oren or Sana
  comparison. Reactions and next moves remain available through Info summaries.
- Removes duplicate board headings, the oversized "Rivals moved" slogan, rival
  card duplication, visible implementation jargon, and portrait eye clipping.
  The cue stays outside the pager without adding a new pager index.
- Keeps reaction and next-move Info expansions as positioned overlays, so
  opening them does not push comparison controls below the fixed bottom rail.
- Keeps the actual Career actions and selected rivalry model authoritative:
  selecting Sana shows only Sana's launch card; selecting Oren shows only
  Oren's Cup card. Branch consequences remain in Info copy, and recruited
  collaborators still use durable researcher IDs/catalogue names.
- Rival scores no longer change when mutable `state.seed` changes during an
  existing round. Player Cup results use `submissions > 0`, preserving a real
  zero score instead of treating it as no result.
- Uses a top-anchored local portrait crop and dense large-text CSS so tabs,
  detail, comparison, and hit targets remain above the fixed rail at 320px and
  393px without horizontal overflow.

## Plan requirements covered

- Plan §§5.6, 6, 7.3, 12.4, 21, 22, and 34: remembered cast reactions,
  active opponents, actual player-result comparisons, original local portraits,
  visual progressive disclosure, and consequence-led guidance.
- D-145, D-146, and D-147: existing relationship/research sources, recurring
  simulation-time events, stable rival scoring, zero-score correctness, compact
  disclosure, no new command/schema, and fixed-rail geometry.
- Rule of Three: normal winning selection; locked/awaiting and zero-score
  boundary; changed-seed/reload/offline-neighbor plus Career↔Evening navigation
  and large-text browser geometry.

## Verifier findings resolved

- Resolved the pre-verification board-density finding: controls no longer sit
  below the viewport at 320px large text; the test records `elementFromPoint`
  hit checks and bottom positions for every portrait tab, selected detail, and
  active comparison before and after reload.
- Resolved duplicate headings/oversized cue and clipped portrait composition by
  keeping one compact cue, one selected card, and top-anchored artwork.
- Resolved the open-Info density edge: reaction and next-move prose expands in
  place, and the 320px large-text test repeats hit/bottom geometry with Info
  open.
- Resolved the mutable-seed and zero-score edge cases with deterministic unit
  coverage for both Cup and launch rival values and a real zero submission.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npm run lint -- --max-warnings 0
npx prettier --check src/ui/CastRivalryPanel.tsx src/ui/styles.css src/ui/activeRivalEvents.ts src/ui/relationshipIllustrations.tsx src/ui/castRivalry.test.ts tests/e2e/round-226-cast-rivals.spec.ts .agent/DECISIONS.md .agent/HANDOFF.md
npx vitest run --coverage=false src/ui/castRivalry.test.ts
E2E_PORT=4299 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-226-cast-rivals.spec.ts --config=playwright.config.ts --reporter=line
npm run build:pages
git diff --check
```

The focused Playwright lane uses the pinned repository-local browser cache and
needs local-process permission for loopback binding in this sandbox. The
canonical `./scripts/verify --profile=development` gate is intentionally
deferred to the independent Verifier.

## Important architectural decisions

- `selectActiveRivalEvents` remains a pure read-only projection. Round scores
  use simulation age and round number; no rival save record, Worker command,
  reward, ledger entry, or schema field is introduced.
- `CastRivalryPanel` retains the existing disclosure and maps selection to the
  relevant event lane. `Info` summaries are the only expansion path for
  reaction/consequence/next-move prose; the board does not create nested routes.
- Portrait art remains bundled locally through the existing PWA asset graph;
  no new remote dependency or external IP is introduced.

## Known limitations and risks

- Rival event history remains reproducibly derived from simulation age and
  durable player totals rather than a new event ledger. Sana's player score is
  pending until Deskflow is actually released.
- WebKit, native VoiceOver/TalkBack, physical performance, and the parked
  full-release M7B gate remain outside the development profile under D-044.
- The existing large Vite chunk advisory remains non-blocking.

## Checks not run

- `./scripts/verify --profile=development` intentionally deferred to the fresh
  independent Verifier under the sequential protocol.
- Full-release commercial verification and hosted publication remain outside
  this candidate.

## Focused evidence

- `npm run typecheck` — passed.
- `npm run lint -- --max-warnings 0` — passed.
- Focused Prettier — passed after final source/test edits.
- Focused Vitest cast lane — 8 tests passed, including Cup and launch score
  stability after a changed seed and a real zero-score submission.
- Focused Playwright lane — 2/2 passed at 393px and 320px/200% text, including
  selected Sana/Oren cards, Career↔Evening navigation, cue visibility, reload,
  collaborator name, hit testing, and no horizontal overflow.
- `output/playwright/round-226/cast-rival-board-393.png` and
  `cast-rival-board-320-large.png` were visually inspected.

# Previous candidate handoff — Round 226 active rivals refinement

Implementation base: `00fb8d29a67d75693519b0c37d4f2b0a73714ae0`. Candidate SHA
is assigned at commit; independent Verifier review and publication remain
pending.

## Implemented behavior summary

- Replaces capped time/progress rival meters with deterministic recurring Cup
  and Deskflow launch rounds. Oren submits a discrete score every six simulated
  hours; Sana releases a discrete score every eight simulated hours. The cue
  and board show round, event, personal best/launch result, clear lead, next
  move, and branch consequence.
- Uses actual durable player results: Oren compares `bestScore` and submission
  count; Sana's launch result derives from released product revenue/releases,
  service debt, distribution-shift risk, and current reliability. Existing
  Career actions remain the only way to answer a round; no fake rival state,
  penalty, command, reward, ledger entry, or save field was added.
- Adds a compact Live bracket cue above the Career pager, so events remain
  visible while the full cast/rival board stays inside the existing disclosure.
  Locked early saves show the real unlock requirement.
- Derives scene collaborators from `research.recruitedResearcherIds` and
  `researchCatalog` names. Earned Studio/Lab presence now shows real recruited
  names (for example Mira Voss), not a trust-stage proxy.
- Adds five locally bundled original expression-variant portraits generated
  through the imagegen skill. Non-neutral remembered expressions visibly swap
  to the second sheet in cast, rival, and scene-presence views.

## Plan requirements covered

- Plan §§5.6, 6, 7.3, 12.4, 21, 22, and 34: agents with memory, recurring
  rivals/collaborators, emotional continuity, original visual identity, and
  consequences that remain legible through actual player results.
- D-145 and D-146: pure deterministic round events, locked-lane disclosure,
  real best-score/launch-result comparison, branch-sensitive consequence,
  true recruited collaborator names, local expression variants, and lifecycle
  safety without a new command/schema.
- Rule of Three: normal winning/losing event comparison; locked/no-result and
  malformed/unknown collaborator filtering; late simulated rounds plus cloned
  reload-safe state and 320/393 portrait browser coverage.

## Verifier findings resolved

- The pre-verification Round 226 gap is addressed: Career navigation reaches
  the board at 320/393, the committed 393 screenshot is captured with Career
  and the disclosure open, and the active cue is visible outside the pager.
- Capped 23h/49h projections are replaced by changing discrete rounds and
  actual player score/result comparisons; no permanent late-game tie formula.
- Stage-two trust-only collaborator presence is replaced with validated
  recruited researcher IDs and catalogue names.
- Expression rings alone are no longer the visual variant: focused/warm/
  guarded portraits use the second original generated sheet.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npm run lint -- --max-warnings 0
npx prettier --check src/ui/styles.css src/ui/relationshipIllustrations.tsx src/ui/activeRivalEvents.ts src/ui/castRivalry.ts src/ui/castRivalry.test.ts src/ui/CastRivalryPanel.tsx tests/e2e/round-226-cast-rivals.spec.ts .agent/DECISIONS.md .agent/HANDOFF.md
npx vitest run --coverage=false src/ui/castRivalry.test.ts src/ui/workshopStage.test.ts src/simulation/relationships.test.ts
E2E_PORT=4299 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-226-cast-rivals.spec.ts --config=playwright.config.ts --reporter=line
npm run build:pages
git diff --check
```

The focused Playwright lane used the pinned repository-local browser cache and
needed local-process permission for loopback binding in this sandbox. The
canonical `./scripts/verify --profile=development` gate is intentionally
deferred to the independent Verifier.

## Important architectural decisions

- `selectActiveRivalEvents` is a pure simulation-clock presenter. Round scores
  use seed, round, relationship branch/stage, and the current durable player
  state; the engine Worker and persistence schema remain unchanged.
- `selectCastRivalryBoard` maps event snapshots into the existing Career
  disclosure and derives collaborators through `findResearcher`. Unknown IDs
  are filtered, so malformed researcher lists cannot invent a visible name.
- The Live bracket cue is a read-only shell-level presentation surface outside
  the `SurfacePager`, while `CastRivalryPanel` remains progressively disclosed.

## Art provenance and evidence

- Original generated expression contact sheet was cropped into
  `src/assets/portraits/{mara,oren,ivo,sana,celia}-focused.jpg`. No external IP,
  logos, readable third-party text, or remote runtime asset is used.
- `output/playwright/round-226/cast-rival-board-393.png` shows Career page 2,
  the Live bracket cue, open People & active rivals disclosure, selected Oren,
  and Mira Voss collaborator text. `cast-rival-board-320-large.png` covers
  320px/200% text, reduced visual density, reload, and no horizontal overflow.

## Known limitations and risks

- Rival event history is reproducibly derived from sealed age/seed and durable
  player totals rather than stored as a new event ledger; no hidden rival save
  exists. Sana's player score remains pending until Deskflow is actually
  released.
- WebKit, native VoiceOver/TalkBack, physical performance, and the parked
  full-release M7B gate remain outside the development profile under D-044.
- The existing large Vite chunk advisory remains non-blocking.

## Checks not run

- `./scripts/verify --profile=development` intentionally deferred to the
  independent Verifier under the sequential protocol.
- Full-release commercial verification and hosted publication remain outside
  this candidate.

## Focused evidence

- `npm run typecheck` — passed.
- `npm run lint -- --max-warnings 0` — passed.
- Focused Prettier — passed after final source/test edits.
- Focused Vitest lane — 3 files, 31 tests passed.
- New rival browser lane — 2/2 passed at 393px and 320px/200% text, including
  Career navigation, visible cue, explicit cast selection, reload, collaborator
  name, and no horizontal overflow.
- Screenshots visually inspected from `output/playwright/round-226/`.

`npx prettier --check src/ui/App.tsx` was also probed and reports existing
baseline formatting differences in that legacy file. No whole-file formatter
rewrite was retained; the functional App diff is 27 lines, and `git diff
--check` passes.

# Current candidate handoff — Round 225 world identity refinement

Implementation base: `be580a1886daa3b72c38b77266c28becf2c0c016`. Candidate SHA
is assigned at commit; independent Verifier review and publication remain
pending.

## Implemented behavior summary

- Refines the earned-world panorama set with original locally generated art:
  Bedroom rig, GPU bench, Research studio with a visible collaborator, and
  Local lab with two researchers, server banks, and the original computer
  visibly retained in-frame at every stage.
- Adds a temporary unobstructed full-scene viewer from the existing hero
  Inspect control. It has a stage label, one minimal caption, local bundled
  art, Escape/backdrop/Close touch exits, and focus return to the originating
  control. No permanent CTA row, route, spoiler, save field, or economy path.
- Moves the viewer to the shell stacking context so the header and bottom rail
  cannot cover the scene. Existing stage shell accents, arrival art remount,
  ambient sweep, reduced-motion behavior, offline asset bundling, and all
  command-deck contracts remain intact.

## Plan requirements covered

- Plan §§20–22: unmistakable earned visual identity, larger staffed world,
  readable portrait composition, progressive disclosure, and restrained
  presentation motion.
- D-040/D-045/D-143 plus the Round 225 refinement boundary: original art,
  continuous protagonist/computer anchor, no purple/neon-green/emoji surface,
  optional art inspection without navigation regression, and no locked-stage
  spoilers.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npm run lint -- --max-warnings 0
npx prettier --check src/ui/App.tsx src/ui/styles.css tests/e2e/round-225-world-identity.spec.ts .agent/DECISIONS.md .agent/HANDOFF.md
npx vitest run --coverage=false src/ui/workshopStage.test.ts
E2E_PORT=4285 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-225-world-identity.spec.ts --config=playwright.config.ts --reporter=line
E2E_PORT=4286 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-138-workshop-stages.spec.ts tests/e2e/round-136-visual-art.spec.ts tests/e2e/progression-disclosure.spec.ts --config=playwright.config.ts --reporter=line
npm run build:pages
git diff --check
```

The focused Playwright server needed local-process escalation for loopback
binding in this sandbox. Browser files use the ignored repository-local cache.
Canonical development verification remains deferred to the fresh Verifier.

## Art provenance and evidence

- Bedroom and GPU bench are the original Round 225 local imagegen outputs.
- Research studio and Local lab are original imagegen edits of the Round 225
  scene direction, regenerated to make the collaborator/researchers and the
  distinctive cream/dark/orange-fan computer unmistakable. No external IP,
  logos, or readable third-party text is used.
- Art-only, full art-viewer, and full interface captures for all four stages
  are in `output/playwright/round-225/world-{bedroom,expansion,research,laboratory}-art-393.png`,
  `world-{bedroom,expansion,research,laboratory}-viewer-393.png`, and
  `world-{bedroom,expansion,research,laboratory}-393.png`; the
  320px/200%/reduced-motion capture is
  `world-laboratory-320-large-reduced.png`.

## Known limitations and checks not run

- `./scripts/verify --profile=development` is intentionally deferred to the
  independent Verifier under the sequential protocol.
- WebKit/native/performance M7B lanes and hosted publication remain outside
  this development candidate under D-044.

---

# Candidate handoff — Round 224 fixed Jobs deck composition

Implementation base: `fa43e96ff3cc2cf719d6caa3e332af205bb07321`. Development
candidate; candidate SHA assigned at commit. Independent Verifier review and
publication remain pending.

## Implemented behavior summary

- Moves the post-onboarding funding shortcut beside the selected workload's
  Queue 1 action. The existing `.job-actions` deck now retains Queue 10, Pause,
  and Clear only, so no target path can add a fifth button or third row.
- Applies the same fixed-height Jobs composition to all short funding-target
  states. The redundant metric strip yields its existing vertical band; all
  retained controls stay 44px and above bottom navigation at 320/393px and
  200% text.
- Keeps the bounded GPU Queue N shortcut visible when the live 2–9 delivery
  forecast qualifies. Expansion I remains a real personal target but does not
  render an ineligible shortcut when its 45-credit forecast exceeds the bound.
- Preserves Queue 1/Queue 10 contracts, onboarding comparison-row placement,
  explicit player agency, reload persistence, and alternative market-choice
  layouts. No economy, save schema, or automatic command changed.

## Plan requirements covered

- Plan §§7, 20, 20.2, 20.4, 20.5, 20.6, and 27: first-15-minute friction,
  compact visual hierarchy, fixed portrait controls, accessibility, and agency.
- V-223-001: post-onboarding GPU shortcut no longer adds a third Jobs action
  row or pushes controls below the fixed navigation.
- D-140, D-141, and D-142: bounded forecast, explicit Queue N, shared selected
  workload footprint, no fake expansion cue, and no fifth button invariant.

## Verifier findings resolved

- V-223-001: the post-onboarding funding deck is compact and fixed for the
  starter-target GPU path and the no-shortcut Expansion I path.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npm run lint -- --max-warnings 0
npx prettier --check src/ui/App.tsx src/ui/styles.css tests/e2e/verifier-round-223-adversarial.spec.ts tests/e2e/round-224-opening-deck.spec.ts .agent/DECISIONS.md .agent/HANDOFF.md
npx vitest run --coverage=false src/ui/openingRun.test.ts src/ui/openingQueuePlan.test.ts src/simulation/openingRunBalance.test.ts
E2E_PORT=5753 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-223-adversarial.spec.ts --config=playwright.config.ts --reporter=line
E2E_PORT=5759 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-224-opening-deck.spec.ts --config=playwright.config.ts --reporter=line
git diff --check
```

Browser dependencies use the ignored repository-local Playwright cache and
deterministic loopback startup from the pinned project configuration.
Canonical development verification remains deferred to the fresh Verifier.

## Important architectural decisions

- `openingFundingTarget` marks the target deck; `openingQueuePlan` still marks
  the actual eligible shortcut. This separates compact layout from the
  2–9-job forecast and prevents expansion from showing a misleading action.
- The shortcut remains a normal `QUEUE_JOBS` command. Quote ranges, capacity,
  failures, and explicit player intent remain unchanged.
- Compact dimensions are scoped to `.jobs-primary-page` and the target deck;
  starter/onboarding market-choice surfaces retain their existing layouts.

## Known limitations and risks

- Expected-net forecasts are not guarantees; a failed task can leave funding
  short. Queue 1 remains available for finer control.
- WebKit, native accessibility, physical performance, and parked full-release
  M7B lanes remain outside development profile under D-044.
- Existing large Vite chunk advisory remains non-blocking.

## Checks not run

- `./scripts/verify --profile=development` intentionally deferred to the
  independent Verifier under the sequential protocol.
- Full-release commercial verification and hosted deployment remain out of
  scope under D-044.

## Focused evidence

- Retained `verifier-round-223-adversarial.spec.ts` — 4/4 passed at 320/393px,
  normal and 200% text; all controls remained above navigation and region
  overflow was zero.
- New `round-224-opening-deck.spec.ts` — 4/4 passed for GPU and Expansion I at
  393px normal and 320px/200% text, including reload persistence, three
  retained action buttons, target-specific shortcut presence/absence, and zero
  region overflow.
- Temporary geometry probe inspected the compact 320px normal and large-text
  composition; no temporary test file remains tracked.
- `npm run typecheck` — passed.
- `npm run lint -- --max-warnings 0` — passed.
- Focused Prettier check — passed.
- Focused Vitest lane — 3 files, 9 tests passed.
- Retained Round 222/223/first-session browser lane — 25/25 passed.
- Retained Round 223 adversarial geometry lane — 4/4 passed.

---

# Candidate handoff — Round 223 fixed-deck funding shortcut repair

Implementation base: `59a12c4df5ba8a1442091e24a1fafe36604ec51a`. Development
candidate; candidate SHA assigned at commit. Independent Verifier review and
publication remain pending.

## Implemented behavior summary

- Keeps the compact opening cue, durable Auto Jobs predicate, manual/personal
  goal agency, module derivation, and finite time window from the prior pass.
- Derives the finite window from `15 * 60` elapsed seconds and exported
  `SIMULATION_TIME_SCALE`; no duplicated hours magic constant or misleading
  quantum wording.
- Adds a bounded explicit funding batch in the existing Jobs action deck. It
  appears only for a live eligible workload, positive saturation forecast,
  2–9 estimated deliveries, and enough queue capacity. It never auto-queues,
  spends, or promises success.
- The shortcut shows `Queue N → module/GPU/Expansion I` and the locked quote
  range in the same compact action. Queue 1 and Queue 10 remain unchanged.
- Opening funding cues now point to Jobs while short and Upgrades once
  affordable. If both focus investments are already active, the investment cue
  disappears instead of inventing another objective.
- Moves the first-session funding shortcut beside `Open workload comparison` in
  the existing 44px comparison row. Queue 1, Queue 10, Pause, and Clear keep
  their original 2×44px fixed deck; no third row or scroll owner is introduced.
- `balance:opening-run` now compares the same fresh route: manual singles vs
  the explicit forecast batch, including locked quote differences, alongside
  the opt-in automation path.

## Plan requirements covered

- Plan §§7, 20, 20.2, 20.4, 20.5, 20.6, and 27: first-session sequencing,
  one next action, reduced copy, accessibility, agency, portrait density, and
  practical first-15-minute friction reduction.
- V-222-001: the opening shortcut no longer expands the fixed Jobs action deck;
  retained Clear waiting tasks hit-testing is restored after settlement/reload
  at 320/393px and normal/200% text.
- D-132, D-136, and D-137 boundaries remain unchanged. No economy value,
  persistence field, navigation destination, hidden boost, or automatic spend/
  queue was added.
- Rule of Three: valid forecast batch; paused/locked/near-capacity no-shortcut
  boundaries; selected hardware target; fresh UI 393px action; 320px/large-text
  opening cue; advanced-save and both-investments-complete termination.

## Verifier findings resolved

- V-222-001: the funding shortcut now shares the fixed comparison row instead
  of adding a visible action row that pushed Clear under bottom navigation.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npm run lint -- --max-warnings 0
npx prettier --check src/ui/App.tsx src/ui/styles.css src/ui/openingRun.ts src/ui/openingRun.test.ts src/ui/openingQueuePlan.ts src/ui/openingQueuePlan.test.ts src/simulation/openingRunBalance.ts src/simulation/openingRunBalance.test.ts src/simulation/runOpeningRunBalance.ts tests/e2e/round-222-opening-run.spec.ts package.json
npx vitest run --coverage=false src/ui/openingRun.test.ts src/ui/openingQueuePlan.test.ts src/simulation/openingRunBalance.test.ts
npm run balance:opening-run
E2E_PORT=4175 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-222-opening-run.spec.ts
E2E_PORT=4175 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/first-session.spec.ts
E2E_PORT=5667 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-134-independent.spec.ts tests/e2e/round-133-minimal-info.spec.ts --config=playwright.config.ts --reporter=line
E2E_PORT=5668 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-222-opening-run.spec.ts tests/e2e/verifier-round-222-adversarial.spec.ts --config=playwright.config.ts --reporter=line
git diff --check
```

Browser dependencies use the ignored repository-local Playwright cache. The
focused lane uses deterministic loopback startup from the pinned project
configuration. Canonical development verification is deferred to the fresh
Verifier.

## Important architectural decisions

- `selectOpeningQueuePlan` reuses `projectDeliveriesToTarget`, the existing
  sequential demand/saturation forecast. It validates workload unlock, pause,
  queue capacity, and positive forecast before returning a plan.
- The action remains a normal `QUEUE_JOBS` command. The quote range is visible
  because each accepted task locks its current quote; the aria label says the
  funding result is estimated and failures can leave a shortfall.
- The first-session shortcut is rendered in a shared comparison row. The
  existing action deck remains a fixed two-row grid, so all four retained
  controls stay 44px and above the bottom navigation.
- `selectOpeningRunCue` derives its cutoff from elapsed 1× seconds and
  `SIMULATION_TIME_SCALE`. Legacy markers, advanced saves, and completed focus
  investments remain outside the continuation.
- The balance runner uses seed 4 because it deterministically reaches the
  first module and produces a non-empty automation path. It reports manual
  funding queue commands (4) versus the forecast batch (2) and the locked
  `$1.303 → $0.917` quote range.

## Known limitations and risks

- Expected-net forecasts are not guarantees; a failed task can leave the
  player short. Queue 1 remains available for finer control.
- WebKit, native accessibility, physical performance, and parked full-release
  M7B lanes remain outside development profile under D-044.
- Existing large Vite chunk advisory remains non-blocking.

## Checks not run

- `./scripts/verify --profile=development` intentionally deferred to the
  independent Verifier under the sequential protocol.
- Full-release commercial verification and hosted deployment remain out of
  scope under D-044.

## Focused evidence

- Retained fixed-deck/minimal-surface browser lane — 8/8 passed, including
  320/393px normal and 200% text, reload, hit-testing, and Clear reachability.
- Opening-run plus Round-222 adversarial lane — 6/6 passed, including the
  fresh funding shortcut, 320px/200% text, reload no-replay, and capacity
  recovery boundary. Visually inspected
  `output/playwright/round-222/fresh-funding-shortcut-393.png`; the comparison
  and funding actions share one row while Queue 1/10, Pause, and Clear remain
  visible as 44px controls.
- `npm run typecheck` — passed.
- `npm run lint -- --max-warnings 0` — passed.
- Prettier focused check — passed.
- Focused Vitest lane — 3 files, 9 tests passed.
- `npm run balance:opening-run` — manual and optimized paths both ran 900
  elapsed seconds at 1× / simulated age 17.5h. First payout 9s; first module
  purchase/placement 36s after 4 completed jobs. Manual funding: 4 explicit
  queue commands before placement. Forecast batch: 2 commands, 3 jobs,
  locked quotes `$1.303 → $0.917`; the resulting lower cash is intentional and
  disclosed because later reservations saturate demand. Opt-in automation still
  records 17 auto-completed jobs from 18 accepted.
- Opening-run Chromium lane — 4/4 passed at 393px, 320px + 200% text,
  automation/manual-choice transition, and fresh player journey using the
  explicit funding shortcut through purchase + placement. No horizontal
  overflow; cue clears fixed bottom navigation.
- Existing first-session contract lane — 11/11 passed, including 320/375/393
  portrait + 200% text, reload, failed recovery, touch-drag, cancellation,
  reduced motion, and the retained Queue 1/Queue 10 contracts.
- Screenshots visually inspected: `output/playwright/round-222/opening-393.png`,
  `opening-320.png`, `automation-next-action-393.png`, and
  `fresh-funding-shortcut-393.png`.

---

# Candidate handoff — Round 221 bounded large-text reward toast

Implementation base: `e25f49a33eafde63ad23789ba225413f2632011d`. Development
candidate; candidate SHA is assigned at commit. Independent Verifier review and
publication remain pending.

## Implemented behavior summary

- Settlement feedback now gives the cash change its own prominent visual value,
  alongside gross payout and paid operating cost.
- Successful delivery feedback recognizes presentation-only milestones at jobs
  1, 5, and 12. It never grants hidden currency, quality, reputation, or
  progression.
- The same settlement boundary announces only durable progression features that
  actually moved from locked to available or complete. Current-route previews
  remain unlabeled as unlocked.
- Reward labels share the existing short-lived progress toast. They remain
  visible with reduced motion and at 320/393px, including 200% text, without
  replaying after reload or changing the save/economy.
- The signed cash delta has its own short earnings pop animation. It sits next
  to the outcome mark, away from the optional opportunity illustration, and
  becomes static with reduced motion.
- Milestone and unlock names use one readable grouped label each. They do not
  repeat a tiny `Unlocked` chip for every feature.
- Failure settlements retain their distinct cause, gross, paid-cost, and cash
  feedback. The reward row is omitted for failed jobs.
- The global large-text header remains bounded (`overflow: hidden`) so the
  resource rail cannot intercept Simulation or Settings disclosures. Only the
  settlement toast uses a local fixed presentation at `top: 112px`; it remains
  non-interactive and does not change global hit-testing or create a scroll
  owner.

## Plan requirements covered

- Plan §§7, 20, 20.4, 20.5, 20.6, and 27 restrained settlement feedback,
  milestone recognition, live next progression, reduced motion, accessibility,
  and portrait density.
- Rule of Three coverage for a normal successful settlement, failed settlement,
  and reload/large-text/reduced-motion lifecycle.
- D-132, D-133, D-134, and D-135 boundaries remain unchanged. No simulation
  command, persistence field, economy value, route, or navigation destination
  was added.

## Verifier findings resolved

- **V-220-001:** Removed the global large-text `app-header` overflow override
  that let the resource rail cover the Simulation disclosure. The reward toast
  now escapes the bounded header locally, with pointer events disabled and a
  bounded 320/393px layout. Retained large-text global-chrome probes pass again.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npm run lint -- --max-warnings 0
npx prettier --check src/ui/App.tsx src/ui/progressFeedback.ts src/ui/progressFeedback.test.ts src/ui/styles.css tests/e2e/round-220-visible-rewards.spec.ts
npx vitest run --coverage=false src/ui/progressFeedback.test.ts src/ui/settlementPresentation.test.ts src/simulation/engine.test.ts
E2E_PORT=4271 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-220-visible-rewards.spec.ts tests/e2e/verifier-round-220-adversarial.spec.ts tests/e2e/command-deck.spec.ts tests/e2e/verifier-round-136-independent.spec.ts tests/e2e/verifier-round-137-adversarial.spec.ts tests/e2e/round-136-visual-art.spec.ts tests/e2e/round-137-status.spec.ts --grep "compact global chrome keeps full controls and focus|settlement|reward|milestone|unlock|header|Simulation|active task|RUNNING|expanded|status|large|reduced|reload|failure|normal|touch|offline" --config=playwright.config.ts --reporter=line
E2E_PORT=4272 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-139-progress-feedback.spec.ts tests/e2e/verifier-round-139-adversarial.spec.ts tests/e2e/jobs-settlement-density.spec.ts --config=playwright.config.ts --reporter=line
git diff --check
```

Browser dependencies use the ignored repository-local Playwright cache. The
focused lane uses the deterministic loopback startup from the pinned project
configuration. The canonical development gate is deferred to the independent
Verifier.

## Important architectural decisions

- `selectSettlementTransition` remains the single boundary detector. Milestone
  and unlock labels derive from the before/after simulation states, so restored
  `lastSettlement` records cannot replay feedback.
- Progression labels report only a transition to `available` or `complete`.
  A feature that is merely the current route remains a progress cue in its own
  surface and is not called unlocked here.
- The reward card is presentation-only. It reads ledger-derived settlement
  values and durable progression state and does not mutate commands or saves.
- The cash delta is placed in the left reward column so the fixed opportunity
  art cannot cover it. The overlap probe checks the two rectangles at 393px.
- Large-text portraits use a bounded, readable toast with explicit pixel
  sizing. The toast alone is fixed below the bounded global header, retains
  `pointer-events: none`, and does not create a scroll owner or intercept
  global disclosures.

## Known limitations and risks

- The reward card is transient and lasts 4.2 seconds, matching the existing
  progress-toast lifecycle. Persistent accounting remains in Jobs settlement
  Details and the ledger.
- WebKit, native accessibility, physical performance, and the parked full
  release M7B gate remain outside the development profile under D-044.
- The existing large Vite chunk advisory remains non-blocking.

## Checks not run

- `./scripts/verify --profile=development` was intentionally deferred for the
  independent Verifier under the sequential protocol.
- Full-release commercial verification and hosted deployment remain out of
  scope under D-044.

## Focused evidence

- `npm run typecheck` — passed.
- `npx vitest run --coverage=false src/ui/progressFeedback.test.ts src/ui/settlementPresentation.test.ts src/simulation/engine.test.ts` — 3 files, 66 tests passed.
- `npx prettier --write src/ui/styles.css` followed by the handoff check — passed.
- Focused retained/reward browser matrix — 18 passed. It covers the repaired
  320/393px large-text global disclosures, Round-136/137 art/status and
  reload/pause boundaries, Round-220 milestone/unlock/failure/reduced-motion
  probes, earnings animation, and opportunity-art overlap.
- Retained settlement-density matrix — 19 passed. It covers 320/393 normal and
  reduced-motion failure/recovery, exact accounting, touch, reload, and the
  Round-139 cash/failure/non-replay boundaries.
- Screenshots visually inspected —
  `output/playwright/round-220/first-delivery-rewards-393.png` and
  `output/playwright/round-220/first-delivery-rewards-320-large-reduced.png`.

---

# Candidate handoff — Round 219 inline flow and impact disclosure

Implementation base: `171851209b8edbaa1e573a8b98a6a63db406553c`. Development
candidate; candidate SHA is assigned at commit. Independent Verifier review and
publication remain pending.

## Implemented behavior summary

- Moves the data-flow track into the existing Build dispatch strip. The rail
  keeps its original footprint; the packet remains tied to real task progress
  and still reflects active, idle, queued, paused, reduced-motion, and failure
  states.
- Replaces the cramped three-row compact impact preview with one readable
  changed metric (`Reliab.` when applicable), before → after values, signed
  delta, and a same-workload scope. The existing Compare disclosure now owns
  the complete six-signal projection and placement explanation.
- Keeps the full Compare accessible name in the DOM while rendering the short
  `Compare` affordance at narrow widths with a 44px target. Purchase remains
  ownership-only; installation/equip remains a separate action.
- Uses one fixed 205px compact Build bay so active expansion, dispatch, and
  two 44px module controls end above fixed navigation at 320/393px.

## Plan requirements covered

- D-133, D-134, and D-135; Plan §§7, 20, 20.4, 20.6, 23, and 27 for
  measured flow motion, bottleneck/failure truth, before/after impact, compact
  disclosure, accessibility, and fixed-deck portrait density.
- Rule of Three coverage for active/normal flow, paused/reduced-motion/failure
  boundaries, and reload/expanded-stage lifecycle.
- Existing save schema, economy, routes, purchase/equip semantics, touch and
  keyboard behavior remain unchanged.

## Verifier findings resolved

- **V-218-001:** The nested `More signals` control is gone. Full impact lives
  in the existing Compare disclosure; the visible narrow affordance is short,
  accessible, and measured at 44px.
- **V-218-002:** Flow no longer adds a Build section. The inline dispatch
  layout and 205px compact bay keep desktop and 320/393 normal/large-text
  layouts above navigation, including active expansion and reload.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npm run lint -- --max-warnings 0
npx prettier --check src/ui/App.tsx src/ui/styles.css tests/e2e/round-218-fixed-deck.spec.ts
npx vitest run --coverage=false src/ui/pipelineExperience.test.ts src/ui/progressFeedback.test.ts
E2E_PORT=4239 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-130-visual.spec.ts tests/e2e/verifier-round-136-independent.spec.ts tests/e2e/verifier-round-137-adversarial.spec.ts tests/e2e/verifier-round-138-adversarial.spec.ts tests/e2e/verifier-round-122-adversarial.spec.ts tests/e2e/verifier-round-123-independent.spec.ts tests/e2e/round-123-surface-sweep.spec.ts tests/e2e/compact-surfaces.spec.ts tests/e2e/verifier-round-126-hit-testing.spec.ts tests/e2e/round-217-pipeline-impact.spec.ts tests/e2e/verifier-round-217-adversarial.spec.ts tests/e2e/round-218-fixed-deck.spec.ts --reporter=line
E2E_PORT=4238 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-218-fixed-deck.spec.ts --grep "inline-flow|Compare" --reporter=line
git diff --check
```

Focused evidence: typecheck, lint, formatting, 8 focused unit tests, the final
65-test desktop/portrait/reduced-motion/reload/pipeline regression lane, and
the focused inline-flow/Compare regression passed. The first retained lane
exposed the known 9px expansion overflow; the 205px bay correction was then
rerun across the complete lane with no failures. Screenshots captured
and visually inspected:

- `output/playwright/round-217/pipeline-flow-320.png`
- `output/playwright/round-217/pipeline-flow-393.png`
- `output/playwright/round-217/upgrade-impact-320.png`
- `output/playwright/round-217/upgrade-impact-393.png`
- `output/playwright/round-217/upgrade-impact-card-393.png`
- `output/playwright/round-217/upgrade-impact-details-320.png`

## Important architectural decisions

- `PipelineFlow` remains presentation-only and consumes the worker state that
  already drives progress, pause, failure, and bottleneck truth. Its DOM now
  lives inside `.dispatch-strip`; no second flow section or layout owner was
  added.
- `getImpactRows` is the single projection row source for both the compact
  preview and Compare details. Projection values continue to come from the
  existing same-workload engine metrics.
- Legacy nested-preview hiding is scoped to a direct child of the old preview
  shape, so the new full Compare projection is never hidden at narrow widths.

## Known limitations and risks

- The module catalogue remains a horizontal rail; off-card sections use the
  existing horizontal touch/keyboard reachability.
- Full canonical verification and hosted publication remain pending
  independent review. This candidate is not an acceptance verdict and was not
  published.
- Full-release M7B WebKit/native/performance/commercial lanes remain parked
  under D-044.

## Checks not run

- `./scripts/verify --profile=development` was intentionally deferred to the
  independent Verifier per the round scope.
- Full release verification and hosted deployment were not run.

# Candidate handoff — Round 218 fixed-deck and impact compaction

Implementation base: `7827a3f96cb11ece76fe9e80a5b745cb3277234f`. Development
candidate; candidate SHA is assigned at commit. Independent Verifier review and
publication remain pending.

## Implemented behavior summary

- Reserves a compact Build bay for the animated flow plus the ordered module
  rail. The flow remains visible and the two 44px module targets stay above the
  fixed bottom navigation at 320/393px, normal and 200% text.
- Makes the available module catalogue the first compact horizontal section.
  Upgrade cards now bound the heading, same-workload impact preview, details
  disclosure, and purchase/equip action inside one card. Details and action
  share a compact two-column row; long secondary signal text remains in the
  existing disclosure.
- Keeps the existing purchase-versus-install behavior and impact truth. No
  save fields, commands, economy values, routes, or scroll owners were added.

## Plan requirements covered

- D-133 flow, impact, purchase/equip, reduced-motion, and portrait boundaries.
- Plan §§7, 20, 20.4, 20.6, 23, and 27 requirements for animated flow,
  bottleneck visibility, before/after deltas, accessibility, and fixed-deck
  portrait density.
- D-134 fixed-deck/actionability decision.
- Rule of Three coverage for normal compact layout, 200% text boundary, and
  reload/paused/failure lifecycle via the retained Round 217 probes.

## Verifier findings resolved

- **V-217-001:** Pipeline flow and module rail now fit the reserved Build bay;
  Build panel and module controls end above fixed navigation at both required
  portrait widths and text scales.
- **V-217-002:** Impact cards use bounded grid tracks and compact details/action
  rows. Available cards, before/after values, target stage, purchase, and
  details controls remain within the 320/393px card bounds at normal and large
  text.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npm run lint -- --max-warnings 0
npx prettier --check src/ui/styles.css tests/e2e/round-218-fixed-deck.spec.ts
npx vitest run --coverage=false src/ui/pipelineExperience.test.ts src/ui/progressFeedback.test.ts
E2E_PORT=4200 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-217-pipeline-impact.spec.ts tests/e2e/verifier-round-217-adversarial.spec.ts --reporter=line
E2E_PORT=4201 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/compact-surfaces.spec.ts tests/e2e/verifier-round-126-hit-testing.spec.ts --reporter=line
E2E_PORT=4203 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-218-fixed-deck.spec.ts --reporter=line
git diff --check
```

Focused evidence: typecheck, lint, formatting, 8 focused unit tests, 5
Round-217 pipeline/impact probes, 16 retained compact-surface/hit-testing
cases, and 4 Round-218 fixed-deck cases passed. The browser lane captured and
visually inspected:

- `output/playwright/round-217/pipeline-flow-320.png`
- `output/playwright/round-217/pipeline-flow-393.png`
- `output/playwright/round-217/upgrade-impact-320.png`
- `output/playwright/round-217/upgrade-impact-393.png`
- `output/playwright/round-217/upgrade-impact-card-393.png`

## Important architectural decisions

- The flow and impact remain presentation-only. Worker state and
  `projectHardwareImpact` / `projectModuleImpact` remain the sole sources of
  progress and metrics; CSS only allocates the portrait budget.
- Available inventory is ordered first only in the compact catalogue. The
  underlying catalogue and horizontal navigation remain intact for owned and
  locked choices.
- The existing native Details disclosure is the only secondary text surface;
  no nested vertical scroll owner or new action semantics were introduced.

## Known limitations and risks

- The narrow catalogue remains horizontally browsable; off-card sections are
  intentionally outside the initial viewport and are reached with the existing
  horizontal touch rail.
- Full canonical verification and hosted publication remain pending
  independent review. This candidate is not an acceptance verdict and was not
  published.
- Full-release M7B WebKit/native/performance/commercial lanes remain parked
  under D-044.

## Checks not run

- `./scripts/verify --profile=development` was intentionally deferred to the
  independent Verifier per the round scope.
- Full release verification and hosted deployment were not run.

# Candidate handoff — Round 217 animated pipeline and upgrade impact

Implementation base: `8c365955405cdf06a3afb6de513976b537d3775f`. Development
candidate; candidate SHA is assigned at commit. Independent Verifier review and
publication remain pending.

## Implemented behavior summary

- Adds a compact `Data flow` track to Build. The packet position follows the
  active task's real progress and stage order. Queued, paused, idle, bottleneck,
  and failure states remain labeled and visually distinct. Reduced motion keeps
  the measured position while disabling movement.
- Adds a same-workload projected impact panel to rig and module upgrade cards.
  Throughput, reliability, and operating cost show before → projected values
  with signed tradeoffs. Latency, memory, and predicted quality remain in the
  compact More signals disclosure. Projection is presentation-only and never
  dispatches a purchase or placement command.
- Keeps purchase separate from installation/equip. The post-purchase toast
  names ownership, while confirmed placement/equip shows the engine's exact
  before/after metrics.
- Keeps the presentation within the existing bottom navigation, save schema,
  economy, stage ordering, touch/keyboard controls, and portrait layout rules.

## Plan requirements covered

- Plan §§7, 20, 20.4, 20.6, 23, and 27 requirements for animated flows,
  bottleneck visibility, before/after deltas, reduced motion, accessibility,
  and 320/393 portrait evidence.
- D-133 flow, impact, purchase/equip, and portrait boundaries.
- Rule of Three coverage for active movement, paused/failure boundary, and
  reload/portrait lifecycle through focused unit and browser tests.

## Verifier findings resolved

- No unresolved verifier findings existed at the implementation base. This
  candidate adds focused regression coverage for the new presentation seam.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npm run lint -- --max-warnings 0
npx prettier --check src/ui/App.tsx src/ui/styles.css src/ui/progressFeedback.ts src/ui/pipelineExperience.ts src/ui/pipelineExperience.test.ts tests/e2e/round-217-pipeline-impact.spec.ts
npx vitest run --coverage=false src/ui/pipelineExperience.test.ts src/ui/progressFeedback.test.ts
E2E_PORT=4178 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-217-pipeline-impact.spec.ts --config=playwright.config.ts
git diff --check
```

Focused evidence passed. Typecheck, lint, formatting, 8 focused unit tests, and
the 2-test Chromium lane passed. The browser lane captured
`output/playwright/round-217/pipeline-flow-393.png`,
`output/playwright/round-217/pipeline-flow-320.png`,
`output/playwright/round-217/upgrade-impact-393.png`,
`output/playwright/round-217/upgrade-impact-320.png`, and
`output/playwright/round-217/upgrade-impact-card-393.png`. The test also checks
document width at 320px and the purchase → placement transition.

## Important architectural decisions

- `pipelineExperience.ts` calculates a same-workload projection through the
  existing `calculateMetrics` function. It never mutates state or creates a new
  simulation command.
- `PipelineFlow` is a presentation component. Worker state remains the sole
  source of task progress, pause, failure, and bottleneck truth.
- Secondary signals remain behind the existing native Details disclosure to
  preserve compact portrait density and no new vertical scroll owner.

## Known limitations and risks

- The pipeline rail remains the existing ordered horizontal presentation on
  narrow portraits. The new flow track itself has no horizontal or vertical
  scroll behavior.
- Full canonical verification and hosted publication remain pending independent
  review. This candidate is not an acceptance verdict and was not published.
- Full-release M7B WebKit/native/performance/commercial lanes remain parked
  under D-044.

## Checks not run

- `./scripts/verify --profile=development` was intentionally deferred to the
  independent Verifier per the round scope.
- Full release verification and hosted deployment were not run.

# Previous candidate handoff — Round 216 progressive disclosure repair

Implementation base: `f7a859805c1321103927af754024b6a966ab2b68`. Development
candidate; candidate SHA is assigned at commit. Independent Verifier review and
publication remain pending.

## Implemented behavior summary

- Mirrors the real durable recognition gates in the progression presenter:
  Research accepts delivery, reputation, Cup submission, or released product;
  World accepts the existing Hype/Fear recognition gate. Alternate routes now
  restore destination labels and controls at the same moment as the engine.
- Keeps one actionable `NEXT` rail. The selector falls back to the remaining
  current unfinished milestone instead of showing `ONLINE` early. Automation
  changes from `Auto Jobs` to `Auto Upgrades` after the first rail opens, and
  Prestige progress counts earned lessons rather than `prestige.count` resets.
- Derives the physical room rank and label from `selectWorkshopStage`, including
  an owned GPU. Bedroom, Bench, Studio, and Lab now visibly add distinct card,
  rack, cable, and lab hardware layers over the original anime scene.
- Rebuilds the feature map as eight compact milestone buttons with short labels
  and explicit state. Selecting any milestone updates one shared readable
  detail panel with its complete requirement, current progress, and hint. The
  map remains a non-scrolling disclosure and retains full accessible text for
  every feature.
- Keeps the Research header disclosure and Build room rail on the same
  presenter without adding a destination, command, or save field.
- Hides locked Lab inspector controls and locked Auto Jobs / Auto Upgrades
  policy controls until their durable gates open. Locked Research is a concise
  preview: the unreachable disabled evidence action and heavy roster/goal copy
  are removed while its recognition cue remains truthful and browseable.
- Keeps the large-text Machine Specialization action rail two pixels clear of
  fixed navigation after fractional line-box rounding.

## Plan requirements covered

- D-132 disclosure, visual, navigation, and economy boundaries; plan §§7, 20,
  20.2, 20.4, 20.5, and 20.6.
- Rule-of-Three coverage for normal fresh/earned routes, alternate recognition
  and locked previews, and reload/large-text portrait lifecycle.
- Existing save schema, owned-versus-installed distinction, bottom navigation,
  offline/reload behavior, and destination browsing paths remain unchanged.

## Verifier findings resolved

- **V-215-001:** the locked Auto Upgrades header now receives the same fixed
  deck budget at 393px/200% text as the 320px boundary, removing the 3px
  vertical overflow.
- **V-215-002:** malformed or tampered recovery copy is bounded and compact on
  narrow portraits. Its status remains visible, its 44px Dismiss control and
  recovery details remain present, and the NEXT/map plus workstation action
  stays reachable after reload.

- **V-214-001:** progression/navigation gates now use the same recognition
  predicates as Research and Hype/Fear, including competition and product
  routes.
- **V-214-002:** the map is an optional compact disclosure with no duplicate
  header overlay; telemetry stays in the lower-left gutter and Build controls
  remain hit-testable at 320/393 and large text.
- **V-214-003:** the clipped locked Research evidence action is removed and
  locked team/goal content collapses to a reachable concise preview.
- **V-214-004:** the fixed Lab action column uses a structural two-pixel offset,
  keeping Apply above navigation at 320px enlarged text.

## Economy evidence

The candidate retains the substantive D-132 balance change from the base:
batch recovery moved from `0.09/h` to `0.12/h` and delivery reliability from
`0.80` to `0.82`, preserving the risky route. The deterministic 41-seed
progression sweep reports:

- first meaningful module: `$4`, exactly 3 successful jobs, `0.7875–1.8375h`;
- used rig: exactly 15 successful jobs, `3.675–7.0875h`;
- Expansion I: `11.161–14.768h`; full catalogue: `29.118–35.593h`;
- fresh strategy net: starter `1.239`, batch `1.463`, long document `-0.065`;
- batch quote: `1.901` immediately after burst, `2.000` after one hour recovery;
- first-session and progression sweeps: `0` failed seeds.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npm run lint -- --max-warnings 0
npx prettier --check src/ui/progressionDiscoveryMap.tsx src/ui/styles.css src/ui/App.tsx src/ui/LaboratoryView.tsx src/ui/ResearchView.tsx src/ui/WorldView.tsx src/ui/editorial.ts src/ui/progressionDisclosure.test.ts src/ui/progressionDisclosure.ts src/ui/researchView.test.tsx tests/e2e/progression-disclosure.spec.ts
npm exec vitest run --coverage=false src/ui/editorial.test.ts src/ui/progressionDisclosure.test.ts src/ui/verifierRound214Progression.test.ts src/ui/researchView.test.tsx src/ui/worldView.test.tsx src/ui/workshopStage.test.ts --reporter=dot
npm run balance:progression
E2E_PORT=5745 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/progression-disclosure.spec.ts tests/e2e/verifier-round-214-progression.spec.ts --config=playwright.config.ts
E2E_PORT=5744 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-128-independent.spec.ts --config=playwright.config.ts
git diff --check
```

Focused evidence: typecheck, lint, formatting, 24 focused unit tests, the
41-seed progression balance sweep with zero failures, 7/7 progression and
alternate-recognition Chromium tests, and 6/6 independent fixed-deck and
recovery Chromium tests passed. The browser lanes cover fresh 393px, the
eight-button map and selected detail, earned module and expansion/reload,
late-Lab physical layers, alternate recognition, 320/393px large text, and
malformed recovery after reload. Browser and tsx commands use repository-local
`.cache` paths. Loopback and temporary IPC permission failures were rerun with
the approved host permission.

## Important architectural decisions

- `selectProgressionDisclosure` is presentation-only but imports the engine's
  recognition predicates and `selectWorkshopStage`; no new command or save
  field was introduced.
- `ProgressionDiscoveryMap` is the only map renderer. Build owns the room rail;
  Research owns the optional header disclosure. Eight state buttons feed one
  shared detail panel. No global overlay or duplicate CTA is added.
- Locked surfaces retain their explicit navigation/preview paths while hiding
  controls that cannot yet execute. The map is compact and non-scrolling; its
  full requirement remains accessible through the selected panel and the
  visually-hidden text attached to every milestone button.
- Economy parameters are unchanged in this repair; the measurable D-132 tuning
  and seed guardrails are retained and re-run rather than replaced by cosmetic
  progress copy.

## Known limitations and risks

- Full canonical verification and hosted publication remain pending independent
  review. This candidate is not an acceptance verdict and was not published.
- The optional map can visually cover part of the workstation art while open;
  it remains a bounded disclosure separate from the primary no-scroll deck.
- Full-release M7B WebKit/native/performance/commercial lanes remain parked
  under D-044.

## Checks not run

- `./scripts/verify --profile=development` was intentionally deferred to the
  independent Verifier per the round scope; no canonical rerun was performed.
- Full release verification and hosted deployment were not run.

# Candidate handoff — Round 213 Large-text Lab deck geometry

Implementation base: `61a8155706791eb28a37aeecb4a45b05aad7e310`. Development
candidate only; candidate SHA is assigned at commit. Independent Verifier review
and publication remain pending.

## Implemented behavior summary

- Keeps the Machine Specialization preview action column at `80px` under the
  large-text mode instead of scaling the `7rem` column with the `32px` root
  font.
- Preserves the existing Lab deck, Info disclosure, role controls, preview,
  Apply hit target, keyboard semantics, and touch behavior without adding
  scrolling or changing simulation state.

## Plan requirements covered

- D-126 / M7C-DENSITY-001: Lab controls remain inside the fixed portrait deck
  at enlarged text, including the 320px viewport boundary.
- Compact Lab and adjacent Research Teams / Auto Routing surfaces retain their
  no-scroll, reachable control contract.

## Verifier findings resolved

- **V-212-001:** At 320x693 with enlarged text, `Apply` previously ended at
  `655.75px`, below the fixed navigation top at `622px`. The fixed action
  column keeps the preview and Apply control inside the clipping ancestor;
  the repaired Round-205 probe now passes.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npx prettier --check src/ui/styles.css
npx vitest run --coverage=false src/simulation/laboratory.test.ts src/simulation/verifierRound206ResearchTeams.test.ts src/simulation/verifierRound207ResearchTeams.test.ts src/simulation/verifierRound208ResearchTeams.test.ts src/simulation/verifierRound209ResearchTeams.test.ts src/simulation/verifierRound210ResearchTeams.test.ts src/simulation/autoRouting.test.ts src/simulation/verifierRound177AutoRouting.test.ts src/simulation/verifierRound178AutoRouting.test.ts
E2E_PORT=5545 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-205-machine-specialization.spec.ts --config=playwright.config.ts
E2E_PORT=5546 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/laboratory.spec.ts tests/e2e/round-201-infrastructure.spec.ts tests/e2e/round-206-research-teams.spec.ts tests/e2e/round-207-research-teams.spec.ts tests/e2e/round-208-research-teams.spec.ts tests/e2e/verifier-round-204-machine-specialization.spec.ts tests/e2e/verifier-round-205-machine-specialization.spec.ts tests/e2e/compact-surfaces.spec.ts tests/e2e/verifier-round-177-auto-routing-boundaries.spec.ts tests/e2e/verifier-round-177-auto-routing-lifecycle.spec.ts tests/e2e/verifier-round-178-auto-routing.spec.ts --config=playwright.config.ts
```

Focused evidence from this turn:

- TypeScript build check passed.
- Prettier check and `git diff --check` passed.
- Focused simulation lane: 9 files, 69 tests passed.
- Impacted Chromium portrait lane: 36 tests passed, including 320px and 393px
  normal/large text, Lab, Infrastructure, Research Teams, Compact, and Auto
  Routing. Round-205 enlarged-text Apply geometry passed after the CSS change.

The independent Verifier should run the full canonical development gate:

```sh
VERIFY_EVIDENCE_DIR=.cache/verification/round-213-independent \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  ./scripts/verify --profile=development
```

## Important architectural decisions

- Only the large-text specialization preview rule changes its action-column
  sizing; normal layout and all simulation/persistence code remain untouched.
- The action column uses CSS pixels because it is a fixed deck control, while
  labels and role controls continue to follow the existing text-scale rules.

## Known limitations and risks

- Full canonical verification and hosted publication remain pending independent
  review.
- Full-release M7B WebKit/native/performance/commercial lanes remain parked
  under D-044.

## Checks not run

- Full `./scripts/verify --profile=development` intentionally deferred to the
  independent Verifier because this turn was limited to the impacted focused
  lanes and the canonical gate is extensive.
- Full-release verification and hosted publication remain outside this
  development candidate.

# Candidate handoff — Round 212 Canonical seed isolation and Research Teams selector

Implementation base: `a1dab429e6beafec3d9d7878a51250f663b26996`. Development
candidate only; candidate SHA is assigned at commit. Independent Verifier review
and publication remain pending.

## Implemented behavior summary

- Splits independent balance/property seed sweeps into parameterized Vitest
  cases: Career seeds `-50..50`, Evaluation seeds `1..121`, Round-031 seeds
  `1..17`, and the seven dispatch-plan seeds. Every seed keeps its full
  assertion set; no timeout is increased and no check is skipped.
- Makes the Research Teams choice assertion target the accessible `Evidence
Atlas progress` element exactly, removing the reproducible three-match
  locator ambiguity.
- Adds the missing active catalog route for immutable finding `V-211-001`, so
  the verification catalog validates every archived finding before the
  canonical lanes start.
- No production gameplay, simulation, persistence, or timeout-budget changes.

## Plan requirements covered

- Canonical development verification remains complete and fail-fast while
  independent deterministic cases no longer aggregate into one contention-
  sensitive test timeout.
- Research Teams portrait regression retains exact accessible targeting and
  the existing compact Lab interaction contract.

## Verifier findings resolved

- **V-211-001:** The career `-50..50` sweep and other demonstrated independent
  seed corpora now run as separate parameterized cases, protecting every seed
  and assertion under the existing default test budget. The missing catalog
  status for the immutable finding is also restored.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
node scripts/validate-verification-catalog.mjs
npx prettier --check .agent/HANDOFF.md .agent/verification/catalog.json src/simulation/careerBalance.test.ts src/simulation/evaluationReplay.test.ts src/simulation/verifierRound031.test.ts src/ui/dispatchPlans.test.ts tests/e2e/round-208-research-teams.spec.ts
npx eslint src/simulation/careerBalance.test.ts src/simulation/evaluationReplay.test.ts src/simulation/verifierRound031.test.ts src/ui/dispatchPlans.test.ts tests/e2e/round-208-research-teams.spec.ts --max-warnings 0
npm run typecheck
npx vitest run --coverage=false src/simulation/careerBalance.test.ts src/simulation/evaluationReplay.test.ts src/simulation/verifierRound031.test.ts src/ui/dispatchPlans.test.ts
npm run test:canonical-unit
E2E_PORT=5533 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-208-research-teams.spec.ts --config=playwright.config.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-212-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright E2E_PORT=5534 ./scripts/verify --profile=development
```

Focused evidence from this turn:

- Four focused simulation files: 266 tests passed without coverage.
- Serialized coverage lane: 138 files, 989 tests passed; coverage thresholds
  passed.
- Research Teams browser lane: 4/4 pinned Chromium tests passed at 393px,
  including blocker, choice/pause/resume, completion, Info, and exact target
  selection.
- Canonical development run: catalog, setup, format, lint, typecheck, unit
  (138 files/989 tests), all balance lanes including 20,001 upgrade seeds,
  build, and production audit passed. Root browser reached 496 passed before
  stopping on three retained failures in `verifier-round-115`,
  `verifier-round-144-adversarial`, and
  `verifier-round-205-machine-specialization`; Pages/offline did not run.
- Independent rerun of those retained files: Round 115 2/2 passed and Round
  144 2/2 passed, isolating them as aggregate-host timing failures. Round 205
  still fails deterministically at 320px enlarged text (`Apply` bottom
  655.75px versus navigation top 622px); no production layout change is in
  scope for this tooling repair.
- Catalog validation, targeted formatting/lint, and `git diff --check` passed.

## Important architectural decisions

- `it.each` is used only for independent deterministic cases. Assertions and
  seed ranges remain complete; no broad aggregate assertion or early exit was
  introduced.
- The E2E fix uses the existing accessible progress label and exact text; no
  production selector or visual markup was added.
- `V-211-001` remains an active catalog entry until the independent Verifier
  records its resolution; the immutable Round-211 report is untouched.

## Known limitations and risks

- The canonical development gate reaches the root browser lane but remains
  blocked by the retained Round-205 320px geometry failure; Pages/offline did
  not run after that stop. The Round-115 and Round-144 failures reproduced only
  under the aggregate run and passed independently.
- Full-release M7B WebKit/native/performance/commercial lanes remain parked
  under D-044.

## Checks not run

- Pages/offline in the canonical development profile, because root-browser-pwa
  stopped at the retained Round-205 geometry failure.
- Full-release verification and hosted publication remain outside this
  development candidate.

# Candidate handoff — Round 211 Serialized canonical unit lane

Implementation base: `0ea718e24a02279ba915191dd2587eea82ac053a`. Development
candidate only; candidate SHA is assigned at commit. Independent Verifier review
and publication remain pending.

## Implemented behavior summary

- Adds `npm run test:canonical-unit`, using the proven
  `vitest run --coverage --maxWorkers=1` command.
- Routes only the `unit` preflight step in `scripts/verify` through that
  serialized lane, resolving Round 210's worker-contention block without
  changing test budgets, coverage, or gameplay.
- Keeps the normal `npm test` script unchanged (`vitest run --coverage`) for
  ordinary developer use.

## Plan requirements covered

- Reproducible canonical candidate verification with repository-local tooling.
- Round 210's incomplete canonical unit lane has an explicit, deterministic
  worker configuration; later canonical lanes remain unchanged.

## Verifier findings resolved

- Round 210 BLOCKED condition: default-worker timing prevented the canonical
  unit lane from completing even though the same 747-test suite passed with one
  worker. The canonical command now invokes that proven serialized lane.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm test
npm run test:canonical-unit
npm run format:check
npm run lint
npm run typecheck
node scripts/validate-verification-catalog.mjs
sh -n scripts/verify
```

Focused evidence from this turn:

- `npx vitest run --coverage=false src/test/agentWorkflowRouting.test.ts src/test/verifierRound083Workflow.test.ts src/test/verifyWorkflow.test.ts` — 3 files, 16 tests passed.
- `npm run test:canonical-unit` — 138 files, 747 tests passed; coverage thresholds passed (185.99s).
- Package-script invariant check, `sh -n scripts/verify`, verification-catalog validation, and `git diff --check` passed.

The independent Verifier should run the full canonical development gate:

```sh
VERIFY_EVIDENCE_DIR=.cache/verification/round-211-independent \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  ./scripts/verify --profile=development
```

The Implementer intentionally leaves that long full gate to the independent
Verifier; this turn proves the changed unit lane without duplicating balance,
build, audit, and browser lanes.

## Important architectural decisions

- `npm test` remains the default-worker developer command; no existing test is
  weakened or skipped.
- `scripts/verify` selects a named serialized worker lane only for its
  canonical unit step. No timeout increase, coverage relaxation, or gameplay
  change is involved.

## Known limitations and risks

- Full canonical development verification and hosted publication remain
  pending independent review.
- Full-release M7B WebKit/native/performance/commercial lanes remain parked
  under D-044.

## Checks not run

- Full `./scripts/verify --profile=development` intentionally not run by this
  Implementer after the focused serialized unit proof; independent Verifier is
  responsible for the complete gate to avoid duplicated long lanes.
- Full-release verification and hosted publication remain outside this
  development candidate.

# Candidate handoff — Round 210 Research Teams typed outcome provenance

Implementation base: `1b3384a00237cd891145e8993dc2cd8bca49c3f9`. Development
candidate only; candidate SHA is assigned at commit. Independent Verifier review
and publication remain pending.

## Implemented behavior summary

- Adds durable typed settlement evidence to each real Lab pipeline: sequence,
  outcome, start tick, and finish tick. Engine settlement records append before
  megaproject progress is applied.
- Megaproject restore and runtime credit now correlate every retained key with
  the matching lane, sequence, typed success/failure outcome, and ordering;
  mixed outcomes on one lane and independent cross-lane offsets replay
  deterministically.
- Rejects contradictory settlement history, stale `lastRunTick`, malformed or
  duplicated lane history, cross-project duplicate keys, and stage histories
  that claim success for failed runs. Valid last-32 megaproject rollover and
  legacy Lab counter suffixes remain supported; missing evidence resets only
  the optional rail.
- Extends focused simulation coverage for real queue/tick settlement,
  mixed success/failure, cross-lane offsets, rollover, duplicate keys, outcome
  mismatch, and last-run contradictions. Existing portrait browser regressions
  remain green.

## Plan requirements covered

- Resolves V-209-001 under D-127/D-129/D-130 and adds D-131 typed outcome
  provenance while preserving D-109 local-consistency semantics.
- Preserves Research, Career, endings, offline, Prestige, schema-7 recovery,
  Lab paid queues, Research Teams choices/rewards, and the compact portrait UI.

## Verifier findings resolved

- **V-209-001:** successful megaproject credit can no longer consume a failed
  pipeline sequence merely because an unrelated lane has a completed run.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
node scripts/validate-verification-catalog.mjs
npx prettier --check .agent/DECISIONS.md .agent/HANDOFF.md src/simulation/types.ts src/simulation/laboratory.ts src/simulation/labMegaprojects.ts src/simulation/engine.ts src/simulation/evaluationBalance.ts src/simulation/labMegaprojects.test.ts tests/e2e/round-207-research-teams.spec.ts tests/e2e/round-208-research-teams.spec.ts
npx eslint src/simulation/types.ts src/simulation/laboratory.ts src/simulation/labMegaprojects.ts src/simulation/labMegaprojects.test.ts src/simulation/engine.ts src/simulation/evaluationBalance.ts tests/e2e/round-207-research-teams.spec.ts tests/e2e/round-208-research-teams.spec.ts --max-warnings 0
npm run typecheck -- --pretty false
npx vitest run --coverage=false src/simulation/verifierRound206ResearchTeams.test.ts src/simulation/verifierRound207ResearchTeams.test.ts src/simulation/verifierRound208ResearchTeams.test.ts src/simulation/verifierRound209ResearchTeams.test.ts src/simulation/labMegaprojects.test.ts src/simulation/laboratory.test.ts
E2E_PORT=5493 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-206-research-teams.spec.ts tests/e2e/round-207-research-teams.spec.ts tests/e2e/round-208-research-teams.spec.ts --config=playwright.config.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-210-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./scripts/verify --profile=development
```

`./scripts/setup` uses ignored repository-local npm/Playwright caches;
`./scripts/run` and Playwright use deterministic loopback startup. Browser
lanes require scoped host permission to bind loopback and clean up their
server.

## Important architectural decisions

- `LaboratoryPipelineSettlement` is optional schema-7 evidence for backwards
  compatibility. New queue/tick settlements append a strict per-lane sequence;
  megaproject records may only reference matching retained evidence.
- Full typed history is retained so completed megaprojects remain replayable
  after lane rollover or unrelated Lab work. Legacy counters without typed
  history remain valid only when no megaproject key claims that evidence.
- Stage replay consumes the recorded outcome instead of branching success or
  failure nondeterministically. Runtime duplicate checks cover the whole
  optional rail, while restore keeps D-109's bounded optional-rail recovery.

## Known limitations and risks

- Full-release M7B WebKit/native/performance/commercial lanes remain parked
  under D-044. No hosted publication is performed by the Implementer.
- Vite retains its existing large-chunk advisory during build/browser startup.

## Checks not run

- Full-release verification and hosted publication remain outside this
  development candidate.
- The single canonical development gate was run once after all executable
  changes. It stopped at root-browser-pwa after 468 passed, with seven
  unrelated browser failures and 24 later tests not run; no second canonical
  run was started. Evidence: `.cache/verification/round-210-final/`.

## Focused evidence before canonical gate

- Typecheck passed.
- Focused simulation matrix: 6 files / 48 tests passed.
- Round-206/207/208 browser lane: 10 tests passed.
- Focused ESLint passed; changed-source Prettier was applied.

## Final evidence

- Canonical catalog, setup, format, lint, typecheck, unit (137 files / 741
  tests), balance, build, and production-audit lanes passed.
- Canonical root browser/PWA lane reached 468 passed and stopped on seven
  unrelated existing browser failures (Laboratory bootstrap, PWA update,
  personal-goal timing, relationship timing, expansion fixture, Auto Routing
  waiting timing, and Round-205 specialization geometry); 24 tests were not
  run after the stop.
- Focused rerun of those seven cases: five passed; the two persistent
  unrelated cases are `verifier-round-178-auto-routing.spec.ts` (waiting task
  expected 1, observed 0) and `verifier-round-205-machine-specialization.spec.ts`
  (Apply bottom 655.75px, nav top 622px). Neither touched file is changed by
  Round 210. No unrelated production/UI fix was made.

# Candidate handoff — Round 209 Research Teams real pipeline provenance

Implementation base: `084a76536f2d755e70d361209e2042eebdd21666`. Development
candidate only; candidate SHA is assigned at commit. Independent Verifier review
and publication remain pending.

## Implemented behavior summary

- Reconciles every retained megaproject run key with the real Laboratory
  pipeline ledger: lane existence, sequence bound, non-null `lastRunTick`, and
  start-tick ordering. Credits at runtime only the just-settled lane/sequence
  whose pipeline counters already advanced.
- Adds aggregate provenance guards across the whole megaproject rail: no key
  can appear in two projects, successful/failed counters cannot exceed the
  corresponding real Lab totals, and valid last-32 rollover/resume remains
  accepted. Malformed ghost success, ghost failure, duplicate cross-project,
  and outcome-mismatch records reset only the optional rail on restore.
- Updates focused fixtures to advance real pipeline counters before direct
  progress calls, preserving genuine queue/tick tests and valid pause/resume.
- Removes Info line clamping and portrait clipping, adds bottom padding, and
  avoids repeating the same team reason in both the fit row and single Next
  blocker row.

## Plan requirements covered

- Resolves V-208-001 / D-127 / D-129 real pipeline accounting while preserving
  D-127/D-128 team fit, stage replay, reward, timestamps, failure traces,
  choices, and rollover boundaries.
- Preserves D-109 and existing Research, Career, endings, offline, Prestige,
  schema-7 recovery, Lab paid queues, and route contracts.
- Retains the compact Info-first Lab deck at 320/393 and enlarged text with no
  gameplay scroller, no duplicate blocker prompt, and no new primary route.

## Verifier findings resolved

- **V-208-001:** forged valid-shaped keys such as `reproducibility:99` now fail
  against actual pipeline totals; duplicate keys across projects and aggregate
  success/failure mismatches also fail closed.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
node scripts/validate-verification-catalog.mjs
npx prettier --check .agent/DECISIONS.md src/simulation/labMegaprojects.ts src/simulation/engine.ts src/ui/LaboratoryView.tsx src/ui/styles.css src/simulation/labMegaprojects.test.ts tests/e2e/round-206-research-teams.spec.ts tests/e2e/round-207-research-teams.spec.ts tests/e2e/round-208-research-teams.spec.ts
npx eslint src/simulation/labMegaprojects.ts src/simulation/engine.ts src/ui/LaboratoryView.tsx src/simulation/labMegaprojects.test.ts tests/e2e/round-206-research-teams.spec.ts tests/e2e/round-207-research-teams.spec.ts tests/e2e/round-208-research-teams.spec.ts --max-warnings 0
npm run typecheck -- --pretty false
npx vitest run --coverage=false src/simulation/verifierRound206ResearchTeams.test.ts src/simulation/verifierRound207ResearchTeams.test.ts src/simulation/verifierRound208ResearchTeams.test.ts src/simulation/labMegaprojects.test.ts src/simulation/laboratory.test.ts src/simulation/saveFixtures.test.ts src/simulation/longProjects.test.ts
E2E_PORT=5489 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-208-research-teams.spec.ts tests/e2e/round-206-research-teams.spec.ts tests/e2e/round-207-research-teams.spec.ts --config=playwright.config.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-209-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./scripts/verify --profile=development
```

`./scripts/setup` uses ignored repository-local npm/Playwright caches;
`./scripts/run` and Playwright use deterministic loopback startup. Browser
lanes require scoped host permission to bind loopback and clean up their
server. Canonical root browser ran 499 tests and Pages offline ran 2 tests.

## Important architectural decisions

- Pipeline totals are aggregate evidence, so validation requires each retained
  sequence to be within the real lane total and globally unique, then caps
  aggregate megaproject success/failure claims by real completed/failed totals.
  It does not invent per-sequence outcome history absent from the Laboratory
  schema.
- `applyLaboratoryMegaprojectRunProgress` is now a strict boundary: the key
  lane and sequence must equal the already-updated pipeline counter. The
  production queue/tick path updates counters before invoking it; direct tests
  model that same ordering.
- Info remains an overlay, but portrait rules explicitly reset prior
  `-webkit-line-clamp`/box display and add enough padding for the complete copy.
  Team fit uses a neutral selection hint when the actionable reason is already
  shown in `Next blocker`.

## Known limitations and risks

- Pipeline counters do not retain per-sequence outcome history; aggregate
  success/failure caps are the strongest provenance available without a schema
  change, and no schema change is in scope.
- Full-release M7B WebKit/native/performance/commercial lanes remain parked
  under D-044. No hosted publication is performed by the Implementer.
- Vite retains its existing large-chunk advisory during build/browser startup.

## Checks not run

- Full-release verification and hosted publication were not run; they remain
  outside this development candidate. The development canonical gate completed
  all applicable local lanes; M7B is explicitly recorded as parked under D-044.

## Final evidence

- `node scripts/validate-verification-catalog.mjs` — passed: 208 immutable
  reports / 213 findings / 14 active requirements.
- Focused semantic/lifecycle lane — 7 files / 87 tests passed.
- Full unit suite — 136 files / 739 tests passed.
- Round-206/207/208 browser lane — 10 tests passed; Info screenshot is fully
  readable with no clamp/ancestor clipping and the blocker appears once.
- Canonical development gate (single allowed attempt) — passed catalog, setup,
  format, lint, typecheck, unit (136 files / 739 tests), balance, build,
  production audit, root browser/PWA (499 tests), and Pages offline (2 tests).
  M7B commercial gate remains explicitly blocked/parked by D-044.

# Candidate handoff — Round 208 Research Teams provenance and blockers

Implementation base: `01d5bbd676092b62c1452d4fecae78d4d49746d7`. Development
candidate only; candidate SHA is assigned at commit. Independent Verifier review
and publication remain pending.

## Implemented behavior summary

- Hardens the optional Research Teams rail with fail-closed provenance replay:
  run keys must use an authored stage pipeline lane, remain unique and ordered
  per lane, replay the recorded stage history, and retain a bounded last-32
  window without ghost counter credit.
- Enforces the complete cross-field lifecycle: successful counters match stage
  targets plus current progress, failures remain non-crediting, choice history
  is stage-ordered, fit/team/timestamps are coherent through current-tick
  restore, completion reward matches the selected final choice, and
  `lastProjectId` names only a completed record.
- Keeps the actual engine queue/tick loop playable after pause and resume by
  restoring the persisted lead/support team. Adds player-visible fit/counters,
  final reward, and the first actionable prerequisite when a project cannot
  start; replaces generic disabled team copy with `Cannot start`/`Cannot
resume` and keeps Info readable outside clipping ancestors.
- Adds Round-208 browser coverage for missing-pipeline blockers,
  choice–pause–resume, completed reward persistence/navigation, Info geometry,
  portrait 393px, and retained Round-206/207 regression updates.

## Plan requirements covered

- Resolves D-129 provenance, lifecycle, reward, rollover, and visible-blocker
  boundaries while preserving D-127/D-128, queue/tick, paid Lab work,
  offline, Prestige, schema-7 recovery, and D-109 boundaries.
- Retains genuine end-to-end progression and differentiated choices for all
  three authored projects, complementary lead/support fit tradeoffs, malformed
  restore recovery, inaccessible configurations, duplicate/repeat protection,
  early active-run credit, same-tick duplicate starts, and reversible project
  switching.
- Keeps the compact dark Lab deck: no primary-nav expansion, no gameplay
  scroll surface, minimal visible copy with corner Info, no emoji/neon
  green/purple styling, and portrait/large-text controls readable and
  hit-testable.

## Verifier findings resolved

- **V-207-001:** active ghost counters without persisted credited keys now fail
  restore validation; valid counters must replay from retained provenance.
- **V-207-002:** completed rewards now equal the reward attached to the
  selected final-stage choice; earlier-stage or mismatched rewards reset the
  optional rail.
- **V-207-003:** start/completion ticks are safe, current-tick bounded, and
  completion cannot precede start; non-completed records cannot retain a
  completion tick.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
node scripts/validate-verification-catalog.mjs
npx prettier --check .agent/DECISIONS.md src/simulation/labMegaprojects.ts src/simulation/engine.ts src/ui/LaboratoryView.tsx src/ui/styles.css src/simulation/labMegaprojects.test.ts tests/e2e/round-206-research-teams.spec.ts tests/e2e/round-207-research-teams.spec.ts tests/e2e/round-208-research-teams.spec.ts
npx eslint src/simulation/labMegaprojects.ts src/simulation/engine.ts src/ui/LaboratoryView.tsx src/simulation/labMegaprojects.test.ts tests/e2e/round-206-research-teams.spec.ts tests/e2e/round-207-research-teams.spec.ts tests/e2e/round-208-research-teams.spec.ts --max-warnings 0
npm run typecheck -- --pretty false
npx vitest run --coverage=false src/simulation/verifierRound206ResearchTeams.test.ts src/simulation/verifierRound207ResearchTeams.test.ts src/simulation/labMegaprojects.test.ts src/simulation/laboratory.test.ts src/simulation/saveFixtures.test.ts src/simulation/longProjects.test.ts
E2E_PORT=4189 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/laboratory.spec.ts tests/e2e/round-201-infrastructure.spec.ts tests/e2e/round-206-research-teams.spec.ts tests/e2e/round-207-research-teams.spec.ts tests/e2e/round-208-research-teams.spec.ts --config=playwright.config.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-208-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./scripts/verify --profile=development
```

`./scripts/setup` uses ignored repository-local npm/Playwright caches;
`./scripts/run` and Playwright use deterministic loopback startup. Browser
lanes require scoped host permission to bind loopback and clean up their
server. The canonical gate's retained root lane ran 499 tests and its Pages
offline lane ran 2 tests.

## Important architectural decisions

- `isLaboratoryMegaprojectStateShapeValid` remains the single cross-field
  validator. It validates replayable stage history against authored project
  lanes and resets only malformed optional megaproject data during restore.
- The retained run-key window is intentionally bounded to 32 entries. Omitted
  historical runs are accepted only when the visible suffix can still replay
  to the persisted stage/counter state; duplicate, wrong-lane, out-of-order,
  and impossible-success history fails closed.
- UI readiness uses existing Lab pipeline/infrastructure state. The blocker row
  exposes the first actionable prerequisite instead of inventing a new route
  or silently mutating the Lab; selection sync resumes the persisted team.

## Known limitations and risks

- Projects intentionally require an already configured Lab; no project silently
  buys machines, pipelines, infrastructure, or queue capacity.
- Full-release M7B WebKit/native/performance/commercial lanes remain parked
  under D-044. No hosted publication is performed by the Implementer.
- Vite retains its existing large-chunk advisory during build/browser startup.

## Checks not run

- Full-release verification and hosted publication were not run; they remain
  outside this development candidate. The development canonical gate completed
  all applicable local lanes; M7B is explicitly recorded as parked under D-044.

## Final evidence

- `npm run typecheck -- --pretty false` — passed.
- Focused semantic/lifecycle lane — 6 files / 83 tests passed.
- Retained Lab + Round-206/207/208 browser lane — 13 tests passed; Round-208
  screenshots are under `output/playwright/round-208/` and were inspected.
- `node scripts/validate-verification-catalog.mjs` — passed: 207 immutable
  reports / 212 findings / 14 active requirements.
- Canonical development gate (single allowed attempt) — passed all local lanes:
  catalog, setup, format, lint, typecheck, unit (135 files / 735 tests),
  balance, build, production audit, root browser/PWA (499 tests), and Pages
  offline (2 tests). M7B commercial gate remains explicitly blocked/parked by
  D-044.

# Candidate handoff — Round 207 Research Teams repair

Implementation base: `9c4a9c0a3f64598e1aa27274317bc7de6ae42aa2`. Development
candidate only; candidate SHA is assigned at commit. Independent Verifier review
and publication remain pending.

## Implemented behavior summary

- Repairs optional megaproject restore invariants: available records cannot
  retain ghost accounting, unfinished records cannot retain final rewards, and
  every started/paused/completed record has a bounded start tick. Invalid data
  still resets only the optional megaproject rail.
- Keeps Research Teams at the end of the Lab SurfacePager with an explicit
  visible/accessibility label, preserving prior Machines, Pipelines,
  Infrastructure, and founding route indices.
- Refactors the Research Teams UI into a compact deck: project tabs, phase
  progress, readable Lead/Support collaborator rows, fit state, next target,
  choice actions, and a corner Info disclosure. Removes repeated prose and
  keeps Pause/Start/choice/Info hit areas at least 44px.
- Adds portrait evidence at 393px team/active/choice states and 320px large
  text, including ancestor-clipping checks for controls and the expanded Info
  copy. Existing Round-206 expectations now follow the compact labels.

## Plan requirements covered

- Resolves D-127 lifecycle/accounting recovery without weakening the existing
  queue/tick, choice, reward, offline, Prestige, or schema-7 boundaries.
- Resolves the Round-206 verifier findings V-206-001, V-206-002, and V-206-003.
- Preserves genuine engine-command progression for all three authored projects,
  fit tradeoffs, inaccessible prerequisites, malformed restore/reward replay,
  early active-run credit, same-tick duplicate starts, and reversible project
  switching through the retained focused simulation suite.
- Covers D-128: fail-closed optional-rail restore, stable Lab route labels, and
  compact Info-first portrait presentation without a gameplay scroll surface.

## Verifier findings resolved

- **V-206-001:** semantically inconsistent available records now fail shape
  validation and restore to a clean available board.
- **V-206-002:** active/choice/paused unfinished records with a final reward
  now fail shape validation and restore without the reward.
- **V-206-003:** Research Teams moved to the final Lab page and receives an
  explicit label; retained Lab/infrastructure route tests pass unchanged.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
node scripts/validate-verification-catalog.mjs
npx prettier --check src/simulation/labMegaprojects.ts src/ui/LaboratoryView.tsx src/ui/styles.css tests/e2e/round-206-research-teams.spec.ts tests/e2e/round-207-research-teams.spec.ts
npx eslint src/simulation/labMegaprojects.ts src/ui/LaboratoryView.tsx tests/e2e/round-206-research-teams.spec.ts tests/e2e/round-207-research-teams.spec.ts --max-warnings 0
npm run typecheck -- --pretty false
npx vitest run --coverage=false src/simulation/verifierRound206ResearchTeams.test.ts src/simulation/labMegaprojects.test.ts src/simulation/laboratory.test.ts src/simulation/saveFixtures.test.ts
E2E_PORT=4181 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-207-research-teams.spec.ts --config=playwright.config.ts
E2E_PORT=4179 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/laboratory.spec.ts tests/e2e/round-201-infrastructure.spec.ts tests/e2e/round-206-research-teams.spec.ts tests/e2e/round-207-research-teams.spec.ts --config=playwright.config.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-207-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./scripts/verify --profile=development
```

`./scripts/setup` uses ignored repository-local npm/Playwright caches;
`./scripts/run` and Playwright use deterministic loopback startup. Browser
lanes require scoped host permission to bind loopback and clean up their
server.

## Important architectural decisions

- `isLaboratoryMegaprojectStateShapeValid` remains the single cross-field
  validator for the optional rail. It rejects impossible accounting/reward
  combinations rather than repairing individual fields into an ambiguous run.
- The panel receives a `label` prop so SurfacePager can derive the same
  Research teams visible label from the component element; `pageAriaLabels`
  remains an explicit accessibility override.
- The final CSS block is scoped to the Research Teams deck and overrides the
  prior narrow Info max-height only when the Info disclosure is open-capable at
  320px large text. No other Lab surface or simulation timing rule changes.

## Known limitations and risks

- Projects intentionally require an already configured Lab; no project silently
  buys machines, pipelines, infrastructure, or queue capacity.
- Full-release M7B WebKit/native/performance/commercial lanes remain parked
  under D-044. No hosted publication is performed by the Implementer.
- Vite retains its existing large-chunk advisory during browser startup.

## Checks not run

- Full-release verification and hosted publication are not run; they remain
  outside this development candidate. The canonical development result is
  recorded below after the single allowed gate. The gate stopped at its first
  catalog lane because the immutable Round-206 findings had no catalog rows;
  the catalog was repaired afterward and its focused validator passed. The
  remaining canonical lanes were not looped in this role turn.

## Final evidence

- `npm run typecheck -- --pretty false` — passed.
- Focused semantic/lifecycle lane — 4 files / 72 tests passed, including all
  three engine-command project completions, fit/inaccessible prerequisites,
  malformed restore/reward replay, early active-run credit, repeat-start and
  reversible-switch checks.
- Existing Lab plus Round-206/Round-207 browser regression lane — 9 tests
  passed at 393px and 320px large text; screenshots under
  `output/playwright/round-207/` inspected.
- Round-207 screenshot lane — 4 tests passed; team-selection, active-target,
  choice, and 320px large Info screenshots are present under
  `output/playwright/round-207/`.
- `node scripts/validate-verification-catalog.mjs` after catalog repair —
  passed: 206 immutable reports / 209 findings / 14 active requirements.
- Canonical development gate (single allowed attempt) — stopped at
  `verification-catalog` because V-206-001/002/003 from the immutable Round-206
  report had no catalog status. The three active catalog rows were then added;
  the independent Verifier must rerun the full gate against this candidate.

# Candidate handoff — Round 206 Research Teams & Megaprojects

Implementation base: `01869d589e71f0135da2d69588da023f2ef004b6`. Development
candidate only; candidate SHA is assigned at commit. Independent Verifier review
and publication remain pending.

## Implemented behavior summary

- Adds three finite, original Lab megaprojects — Evidence Atlas, Adaptive Grid,
  and Open Foundation — with three pipeline-backed stages each. Successful
  queue/tick completions advance only the active matching stage; failed traces
  remain visible without stage credit.
- Adds retained Research collaborator selection with lead/support roles,
  differentiated discipline/trait/chemistry fit, complementary-skill gating,
  and distinct stage choices/rewards that update existing Lab, Research,
  infrastructure, reputation, and strategic-option state.
- Adds reversible pause/switch/resume, persisted run-key/choice/reward guards,
  malformed optional-rail restore recovery, active-run completion credit after
  project start, and same-tick duplicate-start rejection without progress loss.
- Presents the loop as a second page inside the existing Lab SurfacePager with
  compact status/progress/next-target controls and Info disclosure. Portrait
  320/393 and enlarged-text layouts keep 44px actions in the fixed deck without
  an internal gameplay scrollbar.

## Plan requirements covered

- Covers the owner-authorized Research Teams & Megaprojects expansion using
  existing Lab pipelines, infrastructure tiers, specialized machines, and
  recruited collaborators; no new primary destination or unrelated system was
  added.
- Preserves Research, Career projects, Lab paid queues, endings, recovery,
  offline, Prestige, schema-7 restore, and D-109 boundaries. No retroactive
  stage credit, duplicate choice, or duplicate reward is possible.
- Keeps the dark blue/cyan/amber/slate Lab palette, minimal primary copy, Info
  disclosure, no emoji/neon green/purple styling, and no vertical gameplay
  scroll surface.

## Verifier findings resolved

- No unresolved verifier finding IDs existed at the implementation base.
- Parent-directed lifecycle coverage: genuine engine queue/tick progression for
  all three authored projects, choices checked against the authored preview,
  fit tradeoffs, inaccessible machine/infrastructure setup, malformed restore,
  reward replay, early active-run credit, same-tick duplicate start, and
  reversible project switching.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
node scripts/validate-verification-catalog.mjs
npm run format:check
npm run lint
npm run typecheck
npm run build
npx vitest run --coverage=false src/simulation/labMegaprojects.test.ts src/simulation/laboratory.test.ts src/simulation/engine.test.ts
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/round-206-research-teams.spec.ts --config=playwright.config.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-206-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  ./scripts/verify --profile development
```

`./scripts/setup` uses ignored repository-local npm/Playwright caches;
`./scripts/run` and Playwright use deterministic loopback startup. Browser lanes
require scoped host permission to bind loopback and clean up their server.

## Important architectural decisions

- `src/simulation/labMegaprojects.ts` is the single authored catalog and pure
  state-transition seam. It validates/rebuilds only the optional rail at sealed
  restore; existing Lab state remains authoritative.
- Stage progress is keyed by the completed pipeline run counter and persisted
  run key. Choice IDs must match their authored stage and final reward IDs are
  retained on the record; infrastructure tier rewards also account for their
  authored investment cost.
- Pause is an explicit reversible command. An active/choice project cannot be
  restarted over itself; another project can start only after pause, and resume
  retains progress, paid work, team, and run keys.
- The UI reuses `SurfacePager` and applies fixed-pixel compact rules only to
  this Lab decision deck at narrow portrait sizes, including a large root font
  without relying solely on the app text-scale attribute.

## Known limitations and risks

- Projects intentionally require an already configured Lab; no project silently
  buys machines, pipelines, infrastructure, or queue capacity.
- Full-release M7B WebKit/native/performance/commercial lanes remain parked
  under D-044. No hosted publication is performed by the Implementer.

## Checks not run

- Full-release verification and hosted publication are not run; they remain
  outside this development candidate. The canonical development gate is run
  once below; it stopped in the unit lane before browser/build lanes on a stale
  golden expectation, which was repaired afterward. Per the role protocol it
  was not looped in this turn; the independent Verifier should rerun it against
  the committed candidate.

## Final evidence

- `npm run test` — 133 test files / 723 tests passed after the legacy fixture
  expectation repair.
- `npm run format:check`, `npm run lint`, `npm run typecheck`, and `npm run build`
  — passed after the repair.
- Focused megaproject unit lifecycle, recovery, balance, and existing Lab/engine
  lanes — passed; 3 files / 84 tests, plus 2 save-fixture/lifecycle files / 42
  tests.
- Focused Round-206 browser lane — passed at 393px and 320px with enlarged text;
  screenshots under `output/playwright/round-206/` inspected.
- The single canonical development gate was started with evidence directory
  `.cache/verification/round-206-final/`; catalog, setup, format, lint, and
  typecheck passed, then the pre-repair unit lane reported 4 legacy fixture
  equality failures because restore now adds the intentional initial
  megaproject board. The failure is superseded by the focused/full unit result
  above; the remaining root-browser, balance, build, audit, and Pages lanes
  were not reached in that stale run.

# Candidate handoff — Round 205 Machine Specialization repair

Implementation base: `9e6ffcf00dfed27083c470be5a0658e81bb76a7b`. Development
candidate only; candidate SHA is assigned at commit. Independent Verifier review
and publication remain pending.

## Implemented behavior summary

- Repairs the Machine Specialization Lab deck at 320/393px normal and enlarged
  text: role controls remain 44px, labels stay on one line, and the proposed
  current→proposed preview plus Apply action stays inside the fixed deck.
- Keeps assignment-mode actions and role controls contained together by hiding
  only redundant owned-machine facts at narrow widths.
- Restores visible full-rack recovery guidance for unowned stations while
  retaining the disabled `Need floor space` action.
- Adds a dedicated Round-205 screenshot/mode matrix for idle, assignment,
  proposed-before-Apply, queued lock, active lock, and full-rack recovery.
- Makes the legacy save-fixture expected value independent: only an absent
  machine role receives the expected Generalist default; present values are
  retained without calling production normalization.
- Registers V-204-001/002/003 in the verification catalog so the immutable
  Round-204 report remains machine-checkable.

## Plan requirements covered

- Resolves V-204-001: all five role controls stay above navigation at 320/393
  normal and large text.
- Resolves V-204-002: proposed-role metrics and a visible, hit-testable Apply
  action remain inside the existing Lab room deck.
- Resolves V-204-003: full-rack capacity explanation remains visible in the
  room inspector.
- Preserves D-122–D-125, fixed bottom-tab routing, no vertical scroll surface,
  no new destination, and the existing dark blue/amber/cyan/slate palette.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
node scripts/validate-verification-catalog.mjs
npm run format:check
npm run lint
npm run typecheck
npm run build
npx vitest run --coverage=false src/simulation/saveFixtures.test.ts
E2E_PORT=5472 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-205-machine-specialization.spec.ts
E2E_PORT=5473 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- \
  tests/e2e/laboratory.spec.ts \
  tests/e2e/round-197-laboratory-hub.spec.ts \
  tests/e2e/verifier-round-197-laboratory-hub.spec.ts \
  tests/e2e/verifier-round-198-laboratory-hub.spec.ts \
  tests/e2e/verifier-round-199-laboratory-hub.spec.ts \
  tests/e2e/verifier-round-200-laboratory-hub.spec.ts \
  tests/e2e/round-201-infrastructure.spec.ts \
  tests/e2e/verifier-round-204-machine-specialization.spec.ts \
  tests/e2e/round-204-machine-specialization.spec.ts \
  tests/e2e/round-205-machine-specialization.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-205-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  ./scripts/verify --profile development
```

`./scripts/setup` uses ignored repository-local npm/Playwright caches;
`./scripts/run` and Playwright use deterministic loopback startup. Browser lanes
require scoped host permission to bind loopback and clean up their server.

## Important architectural decisions

- Specialization presentation now uses fixed pixels only where the compact
  portrait deck needs invariance under the 200% root text-scale override;
  semantic role effects and the paid-run reservation model are unchanged.
- Owned-machine descriptive prose may be compacted, but unowned acquisition
  and full-rack recovery copy has a distinct class and remains visible.
- The save fixture assertion has a local legacy-default helper instead of
  importing `normalizeLaboratoryMachineSpecializations` for its expected value.

## Known limitations and risks

- Full-release M7B WebKit/native/performance/commercial lanes remain parked
  under D-044. No hosted publication is performed by the Implementer.
- The canonical development result is recorded below after the single allowed
  gate; no second canonical run is permitted in this role turn.

## Checks not run

- Full release and hosted publication are not run; they remain outside this
  repair candidate.

## Final evidence

- `node scripts/validate-verification-catalog.mjs` — passed; 204 reports / 206
  findings / 14 active requirements.
- Focused Lab unit lane (`saveFixtures`, `laboratory`, verifier rounds 201–204)
  — 6 files / 71 tests passed; the save-fixture file alone passed 35 tests.
- Focused Lab browser lane (existing Lab coverage plus Round 204/205) — 27
  tests passed, including 320/393 normal/large text and all six Round-205
  mode/screenshot states.
- Round-205 mode/screenshot lane — 4 tests passed; screenshots under
  `output/playwright/round-205/`, including `preview-before-apply-393.png` and
  `active-320-large.png`.
- Independent Round-204 fixed-deck matrix — 6 tests passed.
- Existing Infrastructure regression — 2 tests passed.
- `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run build` —
  passed.
- Canonical development gate in
  `.cache/verification/round-205-final/` — passed: catalog, setup, format,
  lint, typecheck, 713 unit tests, all balance lanes, build, production audit,
  488 root browser tests, and 2 Pages/offline tests. The M7B commercial gate is
  explicitly blocked by the development profile under D-044.

# Candidate handoff — Round 204 Machine Specialization

Implementation base: `5bf631fff1721433fe6e38d0bdc24b535c9b2c1b`. Development
candidate only; candidate SHA is assigned at commit. Independent Verifier review
and publication remain pending.

## Implemented behavior summary

- Adds five bounded, reversible Lab machine roles: Generalist, Reproducibility,
  Research, Delivery, and Continuity. Role factors affect preferred pipeline
  duration/cost/reliability/reproducibility and always expose power/heat load.
- Adds an explicit Lab-room role flow: selected role remains visible on the
  station and Machines cards; a role choice first shows current→proposed
  duration, cost, power, heat, and reliability; Apply commits it. Active or
  queued work locks reconfiguration.
- Captures paid queue duration/cost and machine-role snapshots. Active runs
  capture their outcome at start. Later assignment or malformed/legacy role
  data cannot reprice a paid queue or rewrite an active result.
- Normalizes missing/forged legacy machine roles to Generalist without losing
  the Lab, preserves the Enterprise Node reward as Generalist, and validates
  specialization commands at the Worker boundary.
- Keeps the role inspector inside the existing Lab room at 320/393 portrait
  widths, including large text. Info explains that percentages describe
  duration rather than a speed stat; redundant effect prose stays out of the
  primary inspector.

## Plan requirements covered

- Covers only the user-authorized Laboratory Expansion step 3: Machine
  Specialization. No later expansion step, new primary destination, schema bump,
  cloud/account feature, or publication was added.
- Preserves D-040 Lab paths and D-122–D-124 infrastructure behavior, accounting,
  reward node, active/queued runs, reload, offline, automation, Prestige, and
  ending paths. Existing dark blue/amber/cyan/slate palette remains; no emoji,
  neon green/purple theme, or vertical scroll surface was added.

## Verifier findings resolved

- No unresolved verifier finding IDs existed at the implementation base.
- Parent-directed lifecycle requirement: assignment after a paid queue retains
  its captured duration/cost and machine profile; active assignment is rejected
  rather than mutating an active outcome.
- Parent-directed overload/lifecycle requirement: queues and active work remain
  retained under overload and existing Staggered/headroom recovery remains the
  escape path.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npm run build
npx vitest run --coverage=false src/simulation/laboratory.test.ts
npm run test:e2e -- tests/e2e/round-204-machine-specialization.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-204-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  ./scripts/verify --profile development
```

`./scripts/setup` uses ignored repository-local npm/Playwright caches;
`./scripts/run` uses deterministic loopback startup. The focused browser lane
requires scoped host permission to bind loopback and cleans up its server.

## Important architectural decisions

- `LAB_MACHINE_SPECIALIZATIONS` is the single authored catalog. Pipeline factors
  average all assigned machines; a purpose role contributes its authored factor
  only to its preferred pipeline, while a mismatched purpose falls back to
  Generalist run factors and retains its infrastructure load.
- New queue entries store `expectedDurationHours`, `committedCost`, and machine
  specialization snapshots. Start and completion use those snapshots, while
  legacy queues without them use the existing bounded calculation.
- `restoreSimulationState` normalizes missing/invalid optional role values
  after validating the original save seal. `isLaboratoryStateShapeValid` accepts
  old machine records and validates new reservation/outcome fields.
- The existing Lab room inspector owns preview/commit presentation. Its five
  44px role controls fit one row in portrait; Info retains the longer semantic
  explanation.

## Known limitations and risks

- Role reconfiguration is intentionally unavailable while a machine has any
  active or queued work; finish the lane before changing its profile.
- Infrastructure remains the existing deterministic planning model; Staggered
  and paid tier headroom are the available overload recovery paths.
- Full-release M7B WebKit/native/performance/commercial lanes remain parked
  under D-044. No hosted publication was performed; independent Verifier review
  remains pending.

## Checks not run

- The one canonical development gate was run once at
  `.cache/verification/round-204-final`. It reached the unit lane and stopped
  on four stale golden-fixture equality assertions because legacy Lab machines
  now intentionally normalize to `specialization: "generalist"`.
- Those assertions were repaired in `src/simulation/saveFixtures.test.ts` and
  the full unit suite subsequently passed 130 files / 709 tests, with format,
  lint, typecheck, build, focused Lab tests, and focused browser tests passing.
  The canonical gate was not rerun in this role turn; the independent Verifier
  should rerun it against the committed candidate.
- No full-release M7B lanes or hosted publication were run.

## Final evidence

- `npm run test` — 130 test files / 709 tests passed.
- `npx vitest run --coverage=false src/simulation/laboratory.test.ts` — 23 tests passed.
- `npm run test:e2e -- tests/e2e/round-204-machine-specialization.spec.ts` — 2 tests passed at 393px and 320px large text; screenshots inspected:
  `output/playwright/round-204/specialization-393.png` and
  `output/playwright/round-204/specialization-320-large.png`.
- `npm run format:check`, `npm run lint`, `npm run typecheck`, and `npm run build` — passed.
- Canonical evidence directory: `.cache/verification/round-204-final/`.
- No publication is performed by the Implementer.

Historical handoffs follow below.

# Candidate handoff — Round 202 Lab infrastructure repair

Implementation base: `e404d71a67ca4a4b073d7ceaa11f1969ef18272b`. Development
candidate only; candidate SHA is assigned at commit. Independent Verifier review
and publication remain pending.

## Implemented behavior summary

- Repairs the Lab room pager budget at 320px/393px: the physical room no longer
  inherits the generic 37px portrait reserve, so page 2 remains inside the
  fixed app deck without vertical scrolling.
- Keeps the large-text Infrastructure rail contained: a reserved Info heading
  row, three readable upper metrics, legible Balanced/Staggered choices, and
  visible Power grid/Cooling loop/Floor space prices remain in the existing
  panel with 44px controls.
- Updates acquisition journeys to use an explicit funded/Tier-1 floor-space
  fixture ($50 cash, $7 cumulative investment). The hard 3.0/3.0 denial remains
  covered separately by the default full-rack Infrastructure fixture.

## Plan requirements covered

- Covers only Laboratory Expansion step 2: energy, cooling, physical space, and
  capacity decisions for existing Lab machines and pipelines.
- Preserves D-040 Lab paths, accounting, earned rewards, active runs, pause,
  reload, offline, automation, Prestige, and ending behavior. No other
  expansion step or primary navigation destination was added.
- Keeps the current dark blue, amber, cyan, slate, and salmon warning palette;
  no emoji, neon green/purple theme, or text-heavy primary surface was added.

## Verifier findings resolved

- `V-201-001`: removed the Lab room's 37px `app-scroll-region` overflow at
  portrait widths via a measured room pager budget; compact/surface sweeps now
  report zero region overflow at 320/393 and 16/32px checks.
- `V-201-002`: purchase fixtures now explicitly fund acquisition and add floor
  capacity. Original Acquire station assertions remain active; full-rack
  machine/pipeline denial and rare full-rack reward coverage remain separate.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check -- --ignore-unknown
npm run lint -- --no-warn-ignored
npm run typecheck
npx vitest run --coverage=false \
  src/simulation/verifierRound201Infrastructure.test.ts \
  src/simulation/laboratory.test.ts src/simulation/longProjects.test.ts
E2E_PORT=5554 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-123-surface-sweep.spec.ts \
  tests/e2e/verifier-round-122-adversarial.spec.ts \
  tests/e2e/verifier-round-128-independent.spec.ts \
  tests/e2e/verifier-round-198-laboratory-hub.spec.ts \
  tests/e2e/verifier-round-200-laboratory-hub.spec.ts \
  tests/e2e/round-197-laboratory-hub.spec.ts \
  tests/e2e/round-201-infrastructure.spec.ts \
  tests/e2e/compact-surfaces.spec.ts
E2E_PORT=5555 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/verifier-round-200-laboratory-hub.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-202-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright E2E_PORT=5543 \
  ./scripts/verify --profile=development
```

`./scripts/setup` uses ignored repository-local npm/Playwright caches;
`./scripts/run` uses deterministic loopback startup. Focused simulation checks
passed 25/25. The focused browser batch passed 45/46 after the room CSS repair;
its only miss was the stale `$20` fixture expectation. After that expectation
was corrected, the Round-200 acquisition file passed 2/2. Browser launch
required scoped host permission; no application process remained running.

The single canonical development gate was run once at the command above before
the final room-selector/fixture repair. It passed catalog/setup/format/lint/
typecheck, 128 unit files / 696 tests, all balance lanes, build, and production
audit. Its root-browser-PWA lane reached 468 passed and stopped on 8 failures:
the now-repaired Lab room 37px budget and the stale $20 purchase fixtures.
Evidence is retained in `.cache/verification/round-202-final/`; this canonical
result is stale relative to the final narrow repair, so the independent
Verifier should rerun the full gate. M7B WebKit/native/performance/commercial
lanes remain parked under D-044.

## Important architectural decisions

- The room fix is presentation-only: `:has(.laboratory-hub)` receives the same
  measured portrait pager budget as the Lab hero, while Infrastructure's
  existing optional state, commands, accounting, and reward rules remain the
  source of truth.
- Acquisition tests deliberately seed valid Tier-1 infrastructure and exact
  cumulative investment. Full-rack behavior stays in the default tier-zero
  fixture, preventing test setup from weakening hard capacity enforcement.
- No production simulation or persistence schema changed in this repair.

## Known limitations and risks

- Infrastructure demand is a deterministic planning model, not an electrical
  simulation; it intentionally stays legible and bounded for the Lab endgame.
- Staggered mode advances one active lane per quantum, so it trades throughput
  for headroom rather than creating free capacity.
- The post-repair full canonical gate and independent Verifier review remain
  pending; this handoff is not an acceptance verdict. No hosted publication was
  performed.

## Checks not run

- A second `./scripts/verify --profile=development` was not run after the final
  narrow CSS/fixture repair because the single canonical gate for this role turn
  had already been consumed. The stale canonical delta is explicitly recorded
  above for the independent Verifier.
- WebKit/native/performance/commercial lanes remain parked under D-044.

## Final evidence

- `npx vitest run --coverage=false src/simulation/verifierRound201Infrastructure.test.ts src/simulation/laboratory.test.ts src/simulation/longProjects.test.ts` — 25 tests passed.
- `npm run format:check -- --ignore-unknown`, `npm run lint -- --no-warn-ignored`, and `npm run typecheck` — passed before the final documentation-only handoff update; Prettier also reported all changed executable files unchanged after the repair.
- Focused Lab/compact Playwright batch — all fixed-deck, acquisition, infrastructure, and compact-surface checks passed after the repair; corrected Round-200 acquisition rerun passed 2/2.
- Screenshots inspected: `output/playwright/round-201/infrastructure-393.png` and `output/playwright/round-201/infrastructure-320-large.png`.
- No publication is performed by the Implementer.

Historical handoffs follow below.

## Historical handoff — Round 201 Infrastructure Management

Implementation base: `6df2fe60985436de80870fa9e0be140f30a5466e`. Development
candidate only; candidate SHA is assigned at commit. Independent Verifier review
and publication remain pending.

## Implemented behavior summary

- Adds optional Lab infrastructure state for power, cooling, and physical space.
  Demand derives from owned machine electricity/compute and active lanes; three
  bounded upgrade tiers expose exact escalating spend and cumulative investment.
- Balanced mode preserves parallel progress. Staggered is the no-spend fallback:
  it reduces active power/heat demand by 20% and advances one active lane per
  quantum. Overload is visible, blocks new starts, and records the concrete
  power/cooling/space warning.
- Normal machine/pipeline purchases now require rack headroom. The Lab room
  inspector and legacy Machines/Pipelines cards both explain full-rack denial.
  Enterprise Node remains a rare project reward even on a full rack; its space
  debt is visible and recoverable through a paid space upgrade.
- Malformed optional infrastructure is recovered locally. Invalid tiers,
  investment totals, modes, or action ticks never clamp into free capacity;
  legacy saves without the field retain active runs and resolve to safe tier zero.
- Infrastructure is integrated into the existing Lab rail pager, Info holds
  longer explanation, and normal/large portrait CSS keeps the rail inside the
  fixed deck at 320px and 393px without a new destination or vertical scroll.

## Plan requirements covered

- Covers only Laboratory Expansion step 2: energy, cooling, physical space, and
  capacity decisions for existing Lab machines and pipelines.
- Preserves D-040 Lab paths, accounting, earned rewards, active runs, pause,
  reload, offline, automation, Prestige, and ending behavior. No other
  expansion step or primary navigation destination was added.
- Keeps the current dark blue, amber, cyan, slate, and salmon warning palette;
  no emoji, neon green/purple theme, or text-heavy primary surface was added.

## Verifier findings resolved

- No unresolved verifier finding was assigned on the accepted Round-200 base.
- Added stable regression evidence for malformed optional-field recovery, exact
  cumulative costs, no-spend staggered recovery, overload blocking, full-rack
  machine/pipeline denial, and the Enterprise Node full-rack reward boundary.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npx vitest run src/simulation/laboratory.test.ts src/simulation/longProjects.test.ts \
  --pool=threads --coverage.enabled=false
E2E_PORT=5512 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-201-infrastructure.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-201-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5504 \
  ./scripts/verify --profile=development
```

`./scripts/setup` uses ignored repository-local npm/Playwright caches;
`./scripts/run` uses deterministic loopback startup. Focused unit coverage is
22/22. Focused browser coverage is 2/2 at 393px and 320px with enlarged text;
the normal and large-text screenshots were inspected at:
`output/playwright/round-201/infrastructure-393.png` and
`output/playwright/round-201/infrastructure-320-large.png`.

The canonical development gate was started once with the exact command above.
It passed catalog/setup/format/lint/typecheck, 127 unit files / 693 tests,
numeric prototype, first-session balance (41 seeds, 0 failures), and upgrade
balance (20,001 seeds, 0 failures), then was intentionally stopped with
Ctrl-C / exit 130 while `balance:progression` was running, before build and
browser/PWA checks. Evidence is retained in
`.cache/verification/round-201-final/`; the gate is incomplete, not a release
verdict. M7B WebKit/native/performance/commercial lanes remain parked under
D-044.

## Important architectural decisions

- Infrastructure remains optional in `LaboratoryState` so old saves migrate
  without rewriting the Lab. Strict shape validation requires tier values and
  `totalInvestment` to equal the authored upgrade-cost sum; malformed optional
  state is removed locally during restore.
- `startLaboratoryRun` refuses new starts while any infrastructure constraint is
  overloaded. Existing active work continues, while `advanceLaboratory` emits
  an actionable warning and Staggered mode offers bounded recovery.
- Space checks apply only to normal machine/pipeline purchases. The project
  reward path intentionally bypasses the purchase gate, preserving earned
  rewards and exposing the resulting rack debt.

## Known limitations and risks

- Infrastructure demand is a deterministic planning model, not an electrical
  simulation; it intentionally stays legible and bounded for the Lab endgame.
- Staggered mode advances one active lane per quantum, so it trades throughput
  for headroom rather than creating free capacity.
- Independent Verifier review and publication remain pending; this is not an
  acceptance verdict.

## Checks not run

- The canonical `./scripts/verify --profile=development` did not complete:
  `balance:progression` was still running when the command was interrupted
  (exit 130), so later career/evaluation/research/hype-fear/laboratory balance,
  build, production audit, root browser/PWA, and Pages lanes were not run.
  Parent should decide whether to rerun the long canonical gate before
  independent verification. No hosted publication was performed.

## Final evidence

- Focused `npx vitest run src/simulation/laboratory.test.ts src/simulation/longProjects.test.ts --pool=threads --coverage.enabled=false` — passed 22/22.
- Focused `npx tsc -b --pretty false`, Prettier check, and ESLint on all changed source/test files — passed after final UI edits.
- `E2E_PORT=5512 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-201-infrastructure.spec.ts` — passed 2/2, including full-rack Lab room/legacy card messaging, readable upgrade prices, visible/openable Info, accounting copy without clipping, 44px touch targets, and normal/large portrait containment. Browser launch required scoped host permission; no application process remained.
- No publication is performed by the Implementer.

## Implemented behavior summary

- Prestige’s Evidence Notebook signal now calls the same `privateEvidenceReady`
  predicate used by earning/readiness. It reports one-decimal coverage without
  rounding a 71.9% value up to the 72% target, and shows the private assessment
  when it is failed, at-risk, or inconclusive.
- Cost Map copy uses the exact Career cost quantity (`$3.00` target and shared
  currency formatting for paid/unpaid amounts). Recovery copy and requirement
  explicitly describe either a failed job or a reliability incident, with the
  existing unpaid-cost and incident bounds.
- No lesson earning, reset, economy, production, or persistence rule changed.
  The existing Prestige UI remains the only presentation surface; contextual
  hints are compact and decision-oriented.

## Plan requirements covered

- Preserves plan §18’s bounded, non-universal institutional memory: lessons
  change decision context, not output or economy.
- Preserves D-116’s Evidence Notebook requirement (credible private assessment
  plus 72% coverage) and Recovery Playbook boundary (first failed-job-or-
  reliability signal, no unpaid balance, at most one reliability incident).
- Adds normal, boundary, and lifecycle regression evidence for signal truth,
  mill-level cost display, both Recovery signal paths, and retained copy after
  a fresh Prestige run. No `plan.md` or immutable verifier report was edited.

## Verifier findings resolved

- No unresolved verifier finding was assigned on the accepted Round 195 base.
- Corrected the contextual signal defect identified for this round: rounded
  coverage or a non-credible assessment can no longer produce the credible
  Evidence Notebook hint.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npx vitest run --coverage=false src/simulation/prestige.test.ts
npm run format:check -- --ignore-unknown
npm run lint -- --no-warn-ignored
npm run typecheck
E2E_PORT=5452 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/prestige.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-196-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5453 \
  ./scripts/verify --profile=development
```

`./scripts/setup` uses ignored repository-local npm/Playwright caches;
`./scripts/run` uses deterministic loopback startup. The focused Prestige test
file passed 11/11; format, lint, and typecheck passed; the pinned portrait
Prestige browser suite passed 2/2 with host permission. The canonical command
passed on this candidate. M7B remains parked under D-044.

## Important architectural decisions

- `prestigeLessonSignal` delegates the Evidence Notebook readiness decision to
  `privateEvidenceReady`; it does not recreate a rounded display threshold.
- Cost hints use `formatCompactCurrency` with both related amounts, retaining
  mill precision whenever either paid or unpaid amount needs it.
- Recovery remains information-only. The signal counts the existing aggregate
  failed-job plus reliability-incident signals; it does not alter the lesson
  earned predicate or any simulation outcome.
- D-116 keeps Prestige separate from RESET and keeps the optional Prestige rail
  schema-compatible. Existing Career/Run Ending disclosures and no-scroll
  navigation remain unchanged.

## Known limitations and risks

- Prestige offers four authored lessons; additional strategy lessons require a
  later product decision and balance evidence.
- Lesson hints are contextual only; they do not automate choices or guarantee
  a run outcome.
- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Independent Verifier review and publication remain pending; this is not an
  acceptance verdict.

## Checks not run

- Full-release commercial verification and hosted deployment remain out of
  scope under D-044.

## Focused evidence

- `npx vitest run --coverage=false src/simulation/prestige.test.ts` — 11 tests
  passed.
- `npm run format:check -- --ignore-unknown`, `npm run lint -- --no-warn-ignored`,
  and `npm run typecheck` — passed.
- Unprivileged focused browser launch — loopback bind denied with `EPERM` by the
  sandbox; no application process was left running.
- `E2E_PORT=5452 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/prestige.spec.ts` — 2/2 passed at 393px and 320px with enlarged text, reduced motion, reload, and offline context after scoped host permission.

## Final evidence

- `VERIFY_EVIDENCE_DIR=.cache/verification/round-196-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5453 ./scripts/verify --profile=development` — passed catalog/setup/format/lint/typecheck, 682 unit tests, all balance lanes, build, production audit, 462 root Chromium/PWA tests, and 2 Pages/offline tests. The development profile explicitly records the parked M7B commercial gate as blocked under D-044.

Implementation base: `55573918b3436b0e07abd73ab16628dff61e6492`. Development
candidate only; independent verification and publication remain pending.

## Implemented behavior summary

- Added a disabled-by-default, opt-in Offline Automation rail for already
  configured Auto Jobs, Auto Routing, and Auto Upgrades. It uses bounded
  deterministic 60-second event quanta, fixed scaled elapsed time, existing
  setup/switch costs, retries, risk/evidence gates, spending cap, and cash
  reserve. Manual work always keeps priority.
- Major purchases, equipment/module activation, publication, sensitive
  decisions, and manual rig changes remain deferred. Auto Upgrades may buy
  eligible ownership but never equip it.
- Added one compact durable return report: jobs, gross, operating/switching/
  upgrade/total spend, deferred decisions, incidents, evidence, policy actions,
  stop rationale, and bounded start/end ticks. Repeated reload/Worker
  publication/visibility-like re-entry cannot apply the same saved interval.
- Added a nested Career disclosure with explicit delegation controls, visual
  return briefing, Info facts, and bounded portrait-friendly command menu.

## Plan requirements covered

- Covers plan §19 Offline progression: safe operating envelope, delegated
  spending/retry/risk/coverage/reserve policy, escalation/deferred actions, and
  compact return report.
- Covers plan §24.1–§24.5: deterministic ordered commands, fixed scaled time,
  event-driven bounded processing, durable accounting, and explicit lifecycle
  handling. Existing schema-7 compatibility is retained; the new rail is an
  optional field with an absent-by-default legacy representation and rail-only
  malformed recovery.
- D-113 authorizes the narrow exception to D-105/D-107/D-108. No `plan.md` or
  immutable verifier report was edited.

## Verifier findings resolved

- No unresolved verifier finding was assigned on the accepted Round 191 base.
- Added regression evidence for the new seam: normal configured continuation,
  manual-priority/cap boundary, malformed optional-rail recovery, elapsed-time
  partition equivalence, routing setup plus switching cost, an eligible offline
  upgrade, restore/reload, and visibility-like repeated Worker publication.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npx vitest run --coverage=false src/simulation/offlineAutomation.test.ts \
  src/simulation/autoJobs.test.ts src/simulation/autoRouting.test.ts \
  src/simulation/autoUpgrades.test.ts \
  src/simulation/verifierRound183AutoUpgrades.test.ts \
  src/simulation/verifierRound185AutoUpgrades.test.ts \
  src/simulation/verifierRound189Breakthroughs.test.ts \
  src/ui/useSimulation.test.tsx
npm run format:check -- --ignore-unknown
npm run lint
npm run typecheck
E2E_PORT=5435 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-192-offline-automation.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-192-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5436 \
  ./scripts/verify --profile=development
```

`./scripts/setup` uses ignored repository-local npm/Playwright caches;
`./scripts/run` uses deterministic loopback startup. Focused simulation/UI
tests passed 64/64, the narrower lifecycle rerun passed 15/15, format/lint/
typecheck passed, and the focused portrait browser suite passed 3/3 with host
permission. The one canonical development gate and its pre-repair result are
recorded below; the repaired candidate is intentionally handed to the
independent Verifier for the next canonical run. M7B remains parked under
D-044.

## Important architectural decisions

- D-113 keeps Offline Automation separate from the existing online rails and
  disabled by default. It delegates their current rules rather than inventing
  an offline job/routing/upgrade model.
- Offline hours are converted to scaled simulation milliseconds once, then
  processed in bounded event quanta. This keeps one hour equivalent to two
  half-hour returns and avoids 70× clock drift or repeated rounding credit.
- The saved-at marker and one-shot Worker ref gate startup application; a
  quarter-hour minimum ignores tiny reload noise. A durable report is written
  only after the ordered Worker response.
- Offline Automation data is optional and validated independently. Invalid
  optional policy/report data falls back to the disabled rail while preserving
  the established run.

## Known limitations and risks

- The rail only continues policies already configured and eligible at departure;
  it does not create new content or resolve major/high-risk/sensitive actions.
- Conservative deterministic quanta may defer a whole next quantum when its
  projected cost would breach the cap/reserve; this is intentional and shown in
  the report.
- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Independent Verifier review and publication remain pending; this is not an
  acceptance verdict.

## Checks not run

- Full-release commercial verification and hosted deployment remain out of
  scope under D-044.
- The first focused browser invocation could not bind loopback in the sandbox
  (`EPERM`); the same pinned suite passed with the required host permission.
- The one canonical development verification run was not rerun after the
  focused browser repair; its pre-repair failure and the passing repair lane
  are recorded below. The independent Verifier must run it on the candidate.

## Focused evidence

- `npx vitest run --coverage=false ...` — 64 tests passed across 8 files.
- `npx vitest run --coverage=false src/simulation/offlineAutomation.test.ts src/ui/useSimulation.test.tsx` — 15 tests passed.
- `npm run format:check -- --ignore-unknown`, `npm run lint`, and
  `npm run typecheck` passed.
- `E2E_PORT=5435 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-192-offline-automation.spec.ts` — 3/3 passed.
- The repaired focused regression set (compact surfaces, surface sweep,
  verifier rounds 055/058/122/151, and Round 192) passed 37/37 at 320/393.

## Final evidence

- One canonical run was executed with host permission:
  `VERIFY_EVIDENCE_DIR=.cache/verification/round-192-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5436 ./scripts/verify --profile=development`.
  Catalog/setup/format/lint/typecheck/unit (656), all balance lanes, build, and
  audit passed. Its root browser lane found 447/458 passing and 11 failures
  caused by the then-nested summary selector and fixed-deck placement. Those
  executable defects were repaired afterward; the targeted 37/37 browser
  regression set now passes. Per protocol, no second canonical gate was run;
  the independent Verifier must run the canonical gate on the committed
  repaired candidate. Evidence is retained in `.cache/verification/round-192-final`.

# Candidate handoff — Round 188 Auto Upgrades durable settlement funding

Implementation base: `3dcee0113d80cf4e5852cc94fdbb74ffd6980f60`. Development
candidate only. Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Auto Upgrades now retains cumulative positive realized settlement net. Later
  cumulative losses cannot erase already-valid positive funding, while spent
  capital plus the reinvestment pool remains bounded by durable positive net.
- Every new automated purchase carries typed funding evidence: the exact
  positive settlement event ID, settlement tick, and positive cash delta.
  Retained settlement events are cross-checked against the ledger; evicted
  evidence is accepted only through its old sequence boundary and durable
  funding record.
- Restore rejects positive-but-inconsistent pool/spend totals, copied Worker
  markers on manual purchases, missing or malformed funding, future IDs, and
  mismatched settlement identity without resetting the surrounding simulation.
  The Auto Upgrades rail fails closed only.
- Schema-7 legacy histories reconstruct only from retained typed Worker
  purchase evidence and a retained positive settlement. Existing rollover and
  rail-only reset behavior remains intact.

## Plan requirements covered

- Resolves V-187-001 and V-187-002 under D-109, D-108, and M7D-SAVE-002.
- Preserves valid manual and automatic histories, ledger rollover, Auto Jobs
  reserve/fee protection, exact ownership attribution, and safe-save behavior.
  The explicit local accounting-consistency boundary is documented: deliberate
  coherent rewriting of every offline field and its seal is outside scope.
  No `plan.md` edit and no immutable verifier report edit.

## Verifier findings resolved

- V-187-001: reinvestment totals now require durable positive realized funding,
  not merely gross earnings; previously valid positive funding survives later
  losses without being erased.
- V-187-002: manual purchases cannot satisfy Auto Upgrades provenance by
  copying the Worker marker, notice, or optional history; funding must bind to
  an actual positive settlement event and timing.
- Allied coverage: positive-but-mismatched totals, multiple purchases, ledger
  rollover/eviction, legacy reconstruction, future IDs, malformed evidence,
  swapped/copy records, and rail-only recovery.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build:pages
E2E_PORT=5415 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/round-183-auto-upgrades.spec.ts \
  tests/e2e/round-175-auto-jobs.spec.ts \
  tests/e2e/round-177-auto-routing.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-188-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415 \
  ./scripts/verify --profile=development
```

`./scripts/setup` uses ignored repository-local npm and Playwright caches;
`./scripts/run` serves deterministic loopback startup. The final development
gate exited 0: 623 unit tests across 115 files, all deterministic balance
lanes, production build, zero production vulnerabilities, 454 Chromium/PWA
tests, and 2 Pages/offline tests. M7B remains parked under D-044.

## Important architectural decisions

- D-109 establishes cumulative positive realized settlement net as the durable
  local funding ledger. A later negative settlement does not subtract prior
  positive funding; a new positive settlement adds only its positive delta.
- `AutoUpgradeFundingEvidence` binds each automated purchase to a typed,
  engine-authored positive settlement event, exact rounded net, and non-future
  tick. Retained events must match exactly; evicted events require a valid old
  sequence relationship. Missing explicit funding fails closed, while the
  schema-7 legacy path reconstructs only from retained typed evidence.
- Inconsistent optional Auto Upgrades data disables only that rail and keeps
  resources, ownership, ledger, and the rest of the simulation recoverable.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Auto Upgrades does not equip, place, or activate purchased assets.
- The save boundary does not defend against a deliberate coherent rewrite of
  all offline fields and the integrity seal; that case is outside the approved
  local threat model.
- Independent Verifier review and publication remain pending; this is not an
  acceptance verdict.

## Checks not run

- Full-release commercial verification and hosted deployment remain out of
  scope under D-044.
- The first focused browser invocation could not bind loopback under sandbox
  permissions; the same pinned 9-test suite passed with host permission.
- No separate canonical retry was run after the successful Round 188 gate.

## Focused evidence

- `npx vitest run --coverage=false src/simulation/autoUpgrades.test.ts src/simulation/verifierRound183AutoUpgrades.test.ts src/simulation/verifierRound184AutoUpgrades.test.ts src/simulation/verifierRound185AutoUpgrades.test.ts src/simulation/verifierRound186AutoUpgrades.test.ts src/simulation/verifierRound187AutoUpgrades.test.ts src/simulation/autoJobs.test.ts src/simulation/autoRouting.test.ts` — 54 tests passed.
- `npm test` — 623 tests across 115 files passed.
- `npm run format:check`, `npm run lint`, `npm run typecheck`, and
  `npm run build:pages` passed.
- Focused browser suites passed 9/9 at supported portrait surfaces.

## Final evidence

- `VERIFY_EVIDENCE_DIR=.cache/verification/round-188-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415 ./scripts/verify --profile=development` exited 0. Evidence records catalog validation, locked setup, formatting, lint, typecheck, 623 unit tests, all balance lanes, build, production audit, 454 Chromium/PWA tests, and 2 Pages/offline tests. M7B remains explicitly parked under D-044.

# Candidate handoff — Round 187 Auto Upgrades typed Worker provenance

Implementation base: `1b417da29b691a6921c2f9960402e5d938098ee5`. Development
candidate only. Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Auto Upgrades capital-purchase ledger events now carry typed, engine-authored
  `capitalPurchaseSource: "auto-upgrades"` provenance. Manual Build/Upgrades
  purchases never emit that marker, so a copied Auto Upgrades notice cannot
  reclassify player spending.
- Durable purchase history carries matching Worker provenance. Retained
  purchase and notice IDs must match their exact events, tick, adjacency,
  source marker, and `eventSequence` bound. Future or malformed retained IDs
  fail closed.
- Fully evicted pairs remain valid only with durable Worker provenance, exact
  consecutive old IDs, and a valid retained-tail boundary. Partial rollover
  (capital event evicted while its first retained notice remains) is accepted
  only for the exact paired sequence and notice text.
- Legacy inference scans only typed Worker purchase events. Untyped legacy
  capital prose, copied notices, swapped purchase/notice records, and
  inconsistent optional history cannot create automated accounting. Malformed
  optional history disables only the Auto Upgrades rail and preserves the
  surrounding run state.

## Plan requirements covered

- Resolves V-186-001 and V-186-002 under D-108 and M7D-SAVE-002.
- Preserves schema 7, exact manual/automatic ownership attribution, bounded
  ledger rollover, safe-save/fail-closed behavior, Auto Jobs reserve/fees, and
  explicit manual equip/place/activate handoff. No `plan.md` edit and no
  immutable verifier report edit.

## Verifier findings resolved

- V-186-001: retained purchase/notice IDs beyond `state.eventSequence` are
  rejected; retained identity and tick bounds are checked before provenance.
- V-186-002: manual capital events lack the Worker-only marker and are rejected
  even beside an exact copied notice.
- Allied coverage: partial/full eviction, contiguous retained-tail validation,
  future and malformed IDs, swapped history records/notices, typed legacy
  reconstruction, untyped legacy rejection, and rail-only recovery.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build:pages
E2E_PORT=5415 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/round-183-auto-upgrades.spec.ts \
  tests/e2e/round-175-auto-jobs.spec.ts \
  tests/e2e/round-177-auto-routing.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-187-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415 \
  ./scripts/verify --profile=development
```

`./scripts/setup` uses ignored repository-local npm and Playwright caches;
`./scripts/run` serves deterministic loopback startup. The final development
gate exited 0: 619 unit tests across 114 files, all deterministic balance
lanes, production build, zero production vulnerabilities, 454 Chromium/PWA
tests, and 2 Pages/offline tests. M7B remains parked under D-044.

## Important architectural decisions

- `AutoUpgradePurchaseProvenance` is a closed type with the sole value
  `"auto-upgrades"`. The marker is written only by `maybeApplyAutoUpgrade` and
  is required for retained capital-event attribution; manual purchase paths
  continue to use the shared capital evidence without the marker.
- The optional history `provenance` is required when both paired ledger events
  have rolled out. A legacy record without it may normalize only from a
  retained typed Worker event plus its exact adjacent notice; untyped legacy
  events are not reconstructed because copied prose is ambiguous.
- Retained ledger sequences must form the contiguous bounded tail and stay at
  or below `state.eventSequence`. This keeps old-pair acceptance distinct from
  future-ID acceptance without treating optional history corruption as a full
  simulation reset.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Auto Upgrades does not equip, place, or activate purchased assets.
- Existing saves whose old Auto Upgrades events predate typed provenance lose
  only unverifiable automated purchase attribution on restore; the rail fails
  closed rather than trusting ambiguous manual-looking history.
- Independent Verifier review and publication remain pending; this is not an
  acceptance verdict.

## Checks not run

- Full-release commercial verification and hosted deployment remain out of
  scope under D-044.
- The first focused browser invocation could not bind loopback under sandbox
  permissions; the same pinned 9-test suite passed with host permission.
- No separate canonical retry was run after the successful Round 187 gate.

## Focused evidence

- `npx vitest run --coverage=false src/simulation/autoUpgrades.test.ts src/simulation/verifierRound183AutoUpgrades.test.ts src/simulation/verifierRound184AutoUpgrades.test.ts src/simulation/verifierRound185AutoUpgrades.test.ts src/simulation/verifierRound186AutoUpgrades.test.ts src/simulation/autoJobs.test.ts src/simulation/autoRouting.test.ts` — 50 tests passed.
- `npm test` — 619 tests across 114 files passed.
- `npm run format:check`, `npm run lint`, `npm run typecheck`, and
  `npm run build:pages` passed.
- Focused browser suites passed 9/9 at supported portrait surfaces.

## Final evidence

- `VERIFY_EVIDENCE_DIR=.cache/verification/round-187-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415 ./scripts/verify --profile=development` exited 0. Evidence records catalog validation, locked setup, formatting, lint, typecheck, 619 unit tests, all balance lanes, build, production audit, 454 Chromium/PWA tests, and 2 Pages/offline tests. M7B remains explicitly parked under D-044.

# Candidate handoff — Round 186 Auto Upgrades paired-ledger provenance

Implementation base: `4cd3f4b3640cd25cfb4d61d6f0ba9e798be9b77a`. Development
candidate only. Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Auto Upgrades purchase history now carries the exact engine-authored
  `noticeEventId` paired with each automated capital purchase. Restore requires
  the expected capital success event and adjacent Auto Upgrades notice when
  both remain in the bounded ledger.
- Genuine partial ledger rollover remains valid: when the capital event is
  evicted but its first retained adjacent notice remains, the exact old pair is
  accepted. Fully evicted pairs are accepted only when both IDs are older than
  the retained ledger tail and no future/impossible sequence can pass.
- Manual capital events, copied or mismatched notice IDs, retained notices with
  wrong text/order, retained capital events without notices, future IDs, and
  malformed ledger provenance fail closed. Legacy histories reconstruct only
  from exact engine-authored purchase/notice pairs and normalize the notice ID.
- History ordering and tick bounds are enforced; mixed manual/automatic ledger
  histories and multiple purchases remain attributable to the exact automated
  pair. New purchases append the notice before recording its paired ID.

## Plan requirements covered

- Resolves V-185-001 and V-185-002 under D-108 and M7D-SAVE-002.
- Preserves schema 7 compatibility, bounded ledger rollover, exact manual vs
  automatic attribution, safe-save/fail-closed recovery, and Auto Jobs reserve
  protection. No `plan.md` edit and no immutable verifier report edit.

## Verifier findings resolved

- V-185-001: future or absent `ledgerEventId` values are no longer accepted as
  arbitrary rolled-out purchases; only exact old paired provenance survives
  full eviction, including the capital-evicted/notice-retained boundary.
- V-185-002: a manual purchase copied into Auto Upgrades history is rejected
  without the adjacent exact Auto Upgrades notice; retained/legacy/mixed-order
  histories are cross-checked against the paired ledger evidence.
- Allied coverage: partial and full rollover, future IDs, malformed IDs,
  retained-notice identity, exact notice text/order, legacy reconstruction,
  reversed history, multiple purchases, and manual/automatic coexistence.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build:pages
E2E_PORT=5415 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/round-183-auto-upgrades.spec.ts \
  tests/e2e/round-175-auto-jobs.spec.ts \
  tests/e2e/round-177-auto-routing.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-186-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415 \
  ./scripts/verify --profile=development
```

`./scripts/setup` uses ignored repository-local npm and Playwright caches;
`./scripts/run` serves deterministic loopback startup. Focused unit coverage
passed 48 tests; full `npm test` passed 617 tests across 113 files. Focused
portrait browser regressions passed 9/9. The final development gate exited 0:
all balance lanes, build, zero production vulnerabilities, 454 Chromium/PWA
tests, and 2 Pages/offline tests. M7B remains parked under D-044.

## Important architectural decisions

- `noticeEventId` is optional only for schema-7 legacy compatibility. A legacy
  record is normalized to the exact adjacent notice when that pair is retained;
  it cannot claim a fully evicted record without both paired IDs and a safe old
  sequence relationship.
- Rollover validation uses parsed ledger sequence identity, not ledger array
  position alone. The one-sided boundary is accepted only when the retained
  notice is the first entry, is exact, and immediately follows the evicted
  capital sequence.
- Auto purchase processing stages and validates the notice first, then stores
  its ID with the capital purchase history. Manual Build/Upgrades actions do
  not emit the Auto Upgrades notice and therefore cannot satisfy provenance.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Auto Upgrades does not equip, place, or activate purchased assets.
- Independent Verifier review and publication remain pending; this is not an
  acceptance verdict.

## Checks not run

- Full-release commercial verification and hosted deployment remain out of
  scope under D-044.
- No separate canonical retry was run after the successful Round 186 gate.

## Focused evidence

- `npx vitest run --coverage=false src/simulation/autoUpgrades.test.ts src/simulation/autoJobs.test.ts src/simulation/autoRouting.test.ts src/simulation/verifierRound183AutoUpgrades.test.ts src/simulation/verifierRound184AutoUpgrades.test.ts src/simulation/verifierRound185AutoUpgrades.test.ts` — 48 tests passed.
- `npm test` — 617 tests across 113 files passed.
- `npm run format:check`, `npm run lint`, `npm run typecheck`, and
  `npm run build:pages` passed.
- Focused browser suites passed 9/9 at supported portrait surfaces.

## Final evidence

- `VERIFY_EVIDENCE_DIR=.cache/verification/round-186-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415 ./scripts/verify --profile=development` exited 0. Evidence records catalog validation, locked setup, formatting, lint, typecheck, 617 unit tests, all balance lanes, build, production audit, 454 Chromium/PWA tests, and 2 Pages/offline tests. M7B remains explicitly parked under D-044.

# Candidate handoff — Round 185 Auto Upgrades purchase provenance closure

Implementation base: `f373c92c8fd9bcec45ec683e96870d5e62044aaf`. Development
candidate only. Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Auto Upgrades now records one durable purchase-history entry for every
  automated capital purchase: unique catalogue identity, exact catalogue cost,
  purchase kind, simulation tick, and the exact capital-purchase ledger ID.
- Restore consistency derives automated accounting from that unique paid
  ownership evidence. `purchased`, `spent`, `lastPurchaseId`, and
  `lastPurchaseKind` must match the complete history; each item must be owned,
  non-reward-only, catalogue-priced, and backed by a matching retained ledger
  event when that event has not rolled out of the bounded ledger.
- Legacy schema-7 Auto Upgrades saves without the new optional history are
  reconstructed from adjacent engine-authored capital-purchase/Auto Upgrades
  events when retained. New history survives ledger rollover, so multiple
  valid automated purchases remain restorable after old ledger entries age out.
- Malformed, stale, impossible, duplicate, count-mismatched, cost-mismatched,
  identity-mismatched, or ownership-mismatched purchase evidence fails closed
  to the disabled Auto Upgrades rail without mutating catalogue ownership.
- Added Rule-of-Three tests for normal exact accounting, adversarial identity /
  count / cost / ownership recovery, legacy restore, multiple purchases across
  ledger rollover, and coexistence with a manual purchase. The round-184
  verifier fixture received formatting-only normalization so the canonical
  format lane remains deterministic.

## Plan requirements covered

- Resolves V-184-001 and V-184-002 under D-108 and M7D-SAVE-002.
- Preserves D-108's explicit ownership handoff: Auto Upgrades buys ownership
  only; manual Build/Upgrades actions still equip, place, or activate items.
- Preserves schema 7, exact capital ledger accounting, optional-rail recovery,
  manual purchase history, and bounded ledger behavior. No `plan.md` edit and
  no immutable verifier report edit.

## Verifier findings resolved

- V-184-001: nonzero persisted automated spend without a unique paid purchase
  record now resets the rail.
- V-184-002: persisted purchase count/identity without matching exact spend and
  ownership evidence now resets the rail.
- Allied coverage: positive-but-mismatched totals, count mismatch, stale last
  identity, unknown/stale IDs, kind/cost mismatch, missing ownership, duplicate
  identities, multiple purchases, bounded-ledger rollover, legacy auto history,
  and manual purchase coexistence.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build:pages
E2E_PORT=5415 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/round-183-auto-upgrades.spec.ts \
  tests/e2e/round-175-auto-jobs.spec.ts \
  tests/e2e/round-177-auto-routing.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-185-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415 \
  ./scripts/verify --profile=development
```

`./scripts/setup` uses ignored repository-local npm and Playwright caches;
`./scripts/run` serves deterministic loopback startup. The final development
gate completed with 614 unit tests, all balance lanes, 454 Chromium/PWA tests,
2 Pages/offline tests, and zero production vulnerabilities. M7B remains parked
under D-044.

## Important architectural decisions

- `purchaseHistory` is an optional schema-7 field for backward compatibility;
  an empty aggregate rail remains valid without it, while nonzero legacy
  aggregates require exact retained ledger reconstruction.
- History records are unique by catalogue item and ledger event, and exact
  catalogue costs are recomputed during restore rather than trusting persisted
  cost fields. Retained ledger events are cross-checked; rolled-out events are
  represented by the durable unique history plus current ownership.
- Legacy history inference uses only an engine-authored structured capital
  purchase immediately followed by the exact Auto Upgrades notice; manual
  capital purchases are not attributed to automation.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Auto Upgrades does not equip, place, or activate purchased assets.
- Independent Verifier review and publication remain pending; this is not an
  acceptance verdict.
- An exploratory local `tsx` probe was blocked by sandbox IPC/then malformed
  shell quoting; it was not verification evidence. Focused Vitest and browser
  suites supplied the intended evidence.

## Checks not run

- Full-release commercial verification and hosted deployment remain out of
  scope under D-044.
- The first focused browser invocation could not bind loopback under sandbox
  permissions; the same pinned 9-test suite passed with host permission.
- No separate canonical retry was run after the successful Round 185 gate.

## Focused evidence

- Auto Upgrades + prior independent probes: 15 tests passed; combined Auto
  Upgrades/Auto Jobs/Auto Routing/round-183/round-184 suite: 45 passed.
- `npm test`: 614 tests across 112 files passed.
- `npm run format:check`, `npm run lint`, `npm run typecheck`, and
  `npm run build:pages` passed.
- Focused portrait browser regressions passed 9/9 at 320px, 393px, and large
  text.

## Final evidence

- `VERIFY_EVIDENCE_DIR=.cache/verification/round-185-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415 ./scripts/verify --profile=development` exited 0. Evidence records catalog validation, locked setup, format, lint, typecheck, 614 unit tests, all balance lanes, build, production audit, 454 Chromium/PWA tests, and 2 Pages/offline tests. The M7B commercial gate remains explicitly parked under D-044.

# Candidate handoff — Round 184 Auto Upgrades trust-boundary repair

Implementation base: `a341cee3b291e29e9c531ac75c07e1037bf52a16`. Development
candidate only. Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Auto Upgrades unlock provenance now fails closed when the optional Auto Jobs
  rail is missing, malformed, or locked. A persisted policy watermark cannot
  bypass the trusted Auto Jobs prerequisite or advance beyond manual progress.
- Auto Upgrades restore consistency now bounds the combined `spent` and
  `reinvestmentPool` ledger against realized gross earnings, rejecting forged
  pool-plus-spend balances while preserving valid current restores.
- Added focused recovery tests for missing, future, and malformed unlock
  provenance; forged aggregate capital; and a valid persisted restore.
- Pinned development `jsdom` to `27.3.0`, which brings `parse5` to `8.1.1`
  and removes the reported high development audit advisories without changing
  the shipped production dependency graph.

## Plan requirements covered

- Preserves D-108 Auto Upgrades' online-only Worker policy, explicit player
  control, safe-save/fail-closed behavior, no retroactive or duplicate accrual,
  and the Auto Jobs prerequisite.
- Preserves schema 7 and the existing owned catalogue; malformed optional rails
  reset only the affected automation policy.
- No `plan.md` or immutable verifier report edits.

## Verifier findings resolved

- V-183-001: a persisted Auto Upgrades watermark no longer unlocks the policy
  when the Auto Jobs prerequisite is explicitly locked or untrusted.
- V-183-002: restore rejects independently plausible but jointly impossible
  `spent + reinvestmentPool` totals instead of accepting fabricated capital.
- Allied missing/malformed/future provenance and valid-restore cases are covered
  by `src/simulation/autoUpgrades.test.ts`.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build:pages
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/round-183-auto-upgrades.spec.ts \
  tests/e2e/round-175-auto-jobs.spec.ts \
  tests/e2e/round-177-auto-routing.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-184-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415 \
  ./scripts/verify --profile=development
```

`./scripts/setup` uses the ignored repository-local npm and Playwright caches;
`./scripts/run` serves deterministic loopback startup. The final development
gate completed with 608 unit tests, 454 Chromium/PWA tests, 2 Pages/offline
tests, and zero production vulnerabilities. The development profile records
the M7B commercial gate as parked under D-044.

## Important architectural decisions

- The unlock watermark is evidence only when the Auto Jobs rail and its own
  provenance are trusted; normalization derives the current unlock state from
  the live gate rather than trusting a raw persisted boolean.
- The capital ledger uses a joint invariant: realized gross earnings must cover
  both already-spent capital and the remaining reinvestment pool.
- `jsdom@27.3.0` is an exact Node-compatible development pin; production code
  and the production dependency audit remain unchanged.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Auto Upgrades does not equip, place, or activate purchased assets.
- Independent Verifier review and publication remain pending; this is not an
  acceptance verdict.

## Checks not run

- An exploratory `npm test -- --runInBand` was invalid for Vitest and failed on
  the unknown option; canonical `npm test` passed afterward.
- Full-release commercial verification and hosted deployment remain out of
  scope under D-044.

## Focused evidence

- `npx vitest run --coverage=false src/simulation/autoUpgrades.test.ts src/simulation/verifierRound183AutoUpgrades.test.ts` passed 9 tests.
- Focused Auto Upgrades, Auto Jobs, Auto Routing, and round-183 unit tests
  passed 39 tests; full `npm test` passed 608 tests across 111 files.
- `npm run format:check`, `npm run lint`, `npm run typecheck`, and
  `npm run build:pages` passed.
- Focused browser suites passed 9/9 at the supported portrait surfaces.
- `npm audit --omit=dev --audit-level=high` and full high-severity audit both
  reported zero vulnerabilities after the jsdom/parse5 pin.

## Final evidence

- `VERIFY_EVIDENCE_DIR=.cache/verification/round-184-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415 ./scripts/verify --profile=development` exited 0. Its evidence directory records catalog validation, locked setup, formatting, lint, typecheck, 608 unit tests, balance lanes, build, production audit, 454 Chromium/PWA tests, and 2 Pages/offline tests. M7B remains parked under D-044.

# Candidate handoff — Round 183 Auto Upgrades

Implementation base: `e5f55c9f39d5e9a0318c99a308d499dbda028db2`. Development
candidate only. Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Added a durable optional schema-7 `autoUpgrades` rail and Worker-owned
  `SET_AUTO_UPGRADES` policy.
- Auto Upgrades unlocks after six manual successful Jobs, 0.25 reputation, and
  the Auto Jobs unlock. Positive realized settlement cash change contributes
  the selected percentage to a bounded reinvestment pool exactly once.
- Performance, efficiency, and return-on-investment strategies rank owned-safe
  hardware, modules, and expansions. One purchase occurs only when pool and
  cash reserve cover the exact price. Ownership persists, while equipping,
  placement, and expansion activation remain explicit player actions.
- Added compact Upgrades UI drawer in the existing Upgrades pager chrome with
  status, pool, next-purchase forecast, rules, reserve, strategy, and Info.
  The established five-page pager remains unchanged; the drawer is bounded at
  320/393 portrait and large text so no pager action is covered or pushed into
  the navigation rail.

## Plan requirements covered

- Recorded product assumptions in D-108 without editing `plan.md`.
- Preserves schema 7, online Worker ownership, exact capital ledger messages,
  explicit Build/Upgrades handoff, save integrity, and offline boundaries.

## Verifier findings resolved

- No unresolved verifier finding was present at implementation start.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build:pages
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/round-183-auto-upgrades.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-183-final3 \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415 \
  ./scripts/verify --profile=development
```

## Important architectural decisions

- `autoUpgrades` is optional schema-7 state. Missing or malformed rails
  normalize to a disabled safe default and never mutate owned catalogue items.
- Only positive realized settlement cash change feeds the pool. Auto Upgrades
  never runs from offline policy or UI timers.
- The Auto Upgrades disclosure lives in the pager header, preserving the
  established five-page route. Its opened details body uses the existing
  bounded upgrade drawer, with a fixed 44px trigger independent of text scale.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Auto Upgrades does not equip, place, or activate purchased assets.
- Independent Verifier review and publication remain pending. The development
  canonical gate passed; M7B remains parked under D-044.

## Checks not run

- An exploratory `npm test -- --runInBand` was invalid for Vitest and failed on
  the unknown option; canonical `npm test` passed afterward.
- The first `round-183-final` canonical attempt stopped at format because D-108
  was not yet Prettier-formatted; after that fix its browser lane found 20
  fixed-deck failures from the temporary sixth Upgrades page. The panel was
  moved into the drawer and focused checks passed.
- `round-183-final2` canonical rerun found 6 hit-testing failures: the compact
  header trigger overlapped tabs at 200% text. The trigger geometry was fixed;
  focused 27/27 regression checks passed.
- `round-183-final3` is the final canonical run and passed all development
  lanes. Full-release commercial verification and hosted deployment are out of
  scope.
- Full-release commercial verification and hosted deployment are out of scope.

## Focused evidence

- `npm run format:check`, `npm run lint`, and `npm run typecheck` passed.
- Focused Auto Upgrades, Auto Jobs, and Auto Routing unit tests passed 35/35.
- Full unit suite passed 604 tests across 110 files.
- Auto Upgrades browser checks passed 3/3 at 320px, 393px, and enlarged text.
- Focused layout regression passed 27/27, including compact surfaces, 320/393
  hit-testing at normal/200% text, fixed-deck boundaries, and contextual-info
  probes.
- Existing Upgrades portrait regression passed 2/2; Auto Jobs portrait suite
  passed 3/3.
- `npm run build:pages` passed.

## Final evidence

- `VERIFY_EVIDENCE_DIR=.cache/verification/round-183-final3 npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415 ./scripts/verify --profile=development` passed with verification catalog, setup, format, lint, typecheck, 604 unit tests across 110 files, all balance lanes, build, production audit, 454 Chromium/PWA tests, and 2 Pages/offline tests. The output records `m7b-commercial-gate=blocked` as parked under D-044.
- The prior failed attempts remain immutable in `.cache/verification/round-183-final` and `.cache/verification/round-183-final2`; no verifier report was rewritten.

# Candidate handoff — Round 182 dependency vulnerability remediation

Implementation base: `085212d6d2ab00e516b34f72f7ce6486251adf5d`. Development
candidate only; no independent Verifier verdict, publication, or deployment.

## Implemented behavior summary

- Updated the pinned development toolchain to patched compatible releases
  `vite@8.4.5`, `vitest@4.1.12`, `@vitest/coverage-v8@4.1.12`, and
  `typescript-eslint@8.77.0`.
- Refreshed the lockfile transitive graph, including patched `cross-spawn`,
  `brace-expansion`, `js-yaml`, `nanoid`, `postcss`, `semver`, `source-map-js`,
  and `ws` versions.
- Kept React and React DOM as the only production dependencies. No shipped
  gameplay, simulation, persistence, navigation, or PWA behavior changed.

## Plan requirements covered

- Preserves D-026's production/development dependency boundary and pinned
  manifest contract.
- Restores the zero-vulnerability requirement in the full dependency audit
  while retaining the existing reproducible npm/Playwright setup.
- No `plan.md` or immutable verifier report edits.

## Verifier findings resolved

- No unresolved verifier finding was present at implementation start. This
  candidate addresses the user-requested dependency advisories reported by
  npm audit, including the critical Vite and cross-spawn chains.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npm test
npm run test:e2e
npm run test:e2e:pages
npm audit
npm audit --omit=dev --audit-level=high
VERIFY_EVIDENCE_DIR=.cache/verification/round-182-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415 \
  ./scripts/verify --profile=development
```

`./scripts/setup` runs locked `npm ci` and installs pinned Chromium/WebKit into
the ignored repository-local `.cache/ms-playwright` directory. `./scripts/run`
serves the deterministic loopback startup.

## Important architectural decisions

- Direct versions remain exact pins in both `package.json` and the lockfile.
- Updates stay within the existing Node 20.19+/22.12+ engine and tool major
  lines, avoiding a broad toolchain migration.
- Production audit remains separate from the all-dependency audit. Both were
  run after the lock refresh and reported zero vulnerabilities.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Independent Verifier review and publication/deployment remain pending.
- The npm audit advisory database is time-sensitive and should be rerun on
  future dependency changes.

## Checks not run

- Full-release commercial verification remains intentionally unrun because
  M7B is parked under D-044. The development profile records that gate as
  blocked and completes every locally testable lane.
- Full-release commercial verification and hosted deployment are out of scope
  for this candidate.

## Focused evidence

- Clean locked install passed with `npm ci --ignore-scripts --prefer-offline`.
- `npm run format:check`, `npm run lint`, and `npm run typecheck` passed.
- `npm test` passed with 109 files and 599 tests.
- `npm audit` and `npm audit --omit=dev --audit-level=high` each reported zero
  vulnerabilities.

## Final evidence

- `VERIFY_EVIDENCE_DIR=.cache/verification/round-182-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415 ./scripts/verify --profile=development` passed after rerunning with external permission for the sandbox-blocked tsx IPC boundary.
- Verification catalog, setup, format, lint, typecheck, 599 unit tests,
  balances, build, production audit, 451 Chromium/PWA tests, and 2 Pages/
  offline tests passed. The report records the parked M7B gate as blocked.

## Candidate commit

- Exact SHA returned separately after the final development gate and clean
  status check.

# Candidate handoff — Round 181 malformed Auto Jobs rail recovery

Implementation base: `ff17bb0338074c462c7dcdaedc3129caf4a45296`. Development
candidate only; no independent Verifier verdict, publication, or deployment.

## Implemented behavior summary

- Malformed, contradictory, or absent Auto Jobs rails now drop only
  uncorroborated automatic active/waiting tasks. Manual active work, manual
  queue, money, completed progress, and ledger history remain intact.
- Auto Jobs accounting resets to a disabled safe policy when its cost, stats,
  or provenance cannot be corroborated. Auto Routing then disables stale or
  mismatched state without inventing a charge or causing a full-run reset.
- Normalized optional rails are idempotent through seal/restore and the next
  Worker tick. A valid Auto Jobs rail with only stale routing still preserves
  accepted automatic work.

## Plan requirements covered

- D-106 malformed counters/realized accounting/uncorroborated automatic task
  boundary; D-107 optional routing persistence and fail-closed recovery.
- Valid, absent, and invalid Jobs/Routing combinations; malformed cost/stats;
  active automatic work with manual waiting; manual active work with automatic
  waiting; no automatic work; stale pointers; next-tick and repeated-restore
  lifecycle.
- No `plan.md` or immutable verifier report edits; no publication.

## Verifier findings resolved

- V-180-001: a validly sealed save with malformed Auto Jobs switching
  accounting now preserves the run, money, completed work, ledger, and manual
  queue while dropping uncorroborated automatic work instead of falling back to
  a fresh run.

## Superseded Round 189 draft setup (see corrected handoff below)

```sh
./scripts/setup
npm ci --cache .cache/npm --prefer-offline
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npx vitest run --coverage=false \
  src/simulation/autoJobs.test.ts src/simulation/autoRouting.test.ts \
  src/simulation/verifierRound177AutoRouting.test.ts \
  src/simulation/verifierRound178AutoRouting.test.ts \
  src/simulation/verifierRound179AutoRouting.test.ts \
  src/simulation/verifierRound180AutoRouting.test.ts \
  src/simulation/saveFixtures.test.ts src/simulation/saveRecovery.test.ts \
  --reporter=dot
VERIFY_EVIDENCE_DIR=.cache/verification/round-181-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5413 \
  ./scripts/verify --profile=development
E2E_PORT=5414 PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" \
  npm run test:e2e -- tests/e2e/jobs-settlement-density.spec.ts --reporter=line
```

`./scripts/run` serves deterministic loopback startup. Browser dependencies
and downloads stay under ignored repository-local `.cache/` paths.

## Important architectural decisions

- `resetAutoJobsRail` first filters only `source: "auto"` tasks, recomputes
  queue/carry from surviving manual work, then installs the disabled policy.
  This keeps the save boundary transactional for unrelated simulation state.
- Normalization checks the resulting Auto Jobs policy against automatic task
  count before structural validation, preventing an optional-rail contradiction
  from escalating into a whole-save reset.
- Missing legacy Auto Jobs state retains the established manual unlock derivation
  but cannot authorize automatic tasks; the normalized disabled policy uses a
  stable stop reason for repeated restore idempotence.

## Known limitations and risks

- The final development gate reached root Chromium/PWA but stopped at one
  unrelated timing-sensitive settlement-density assertion (`task-500-1` vs
  expected `task-0-1`); the focused 9-test settlement file passed immediately
  afterward. The canonical gate was not rerun.
- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Independent Verifier review and publication/deployment remain pending.
- The production bundle retains the existing Vite chunk-size warning.

## Checks not run

- WebKit, native accessibility, physical-device performance, full-release
  verification, hosted deployment, and publication were not run by this role.
- The development gate did not reach later Pages lanes because root-browser
  stopped after 450/451 tests; its preceding catalog/setup/format/lint/
  typecheck, 108-file unit lane (596/596), balance, build, and production audit
  all passed.

## Focused evidence

- Auto Jobs/Auto Routing/save recovery matrix: 81 tests passed before the final
  gate; after adding the manual-active boundary, the Auto Routing file passed
  18/18 and typecheck/lint/format/diff checks passed.
- Focused settlement browser rerun: 9/9 passed at 320px and 393px, including
  the assertion that failed once in the canonical 451-test lane.

## Final evidence

- Final command attempted exactly once:
  `VERIFY_EVIDENCE_DIR=.cache/verification/round-181-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5413 ./scripts/verify --profile=development`.
- Result: stopped at root-browser-pwa after 450/451 passed; one settlement
  density test failed on a task-ID timing mismatch. No later canonical rerun.

## Candidate commit

- Exact SHA returned separately after the clean-status check.

# Candidate handoff — Round 180 stale Auto Routing recovery

Implementation base: `f65757d4916ef19e340f72940b9d9aab4b8033d6`. Development
candidate only; no independent Verifier verdict, publication, or deployment.

## Implemented behavior summary

- Stale, deleted, malformed, or missing Auto Routing state now disables only
  that routing rail. The run, active/manual/automatic tasks, progress, and
  Auto Jobs realized accounting remain intact.
- The fallback copies only validated historical switch totals from the Auto
  Jobs rail, reconstructing a coherent switch count and `$0.25` increments;
  forged route totals cannot create a charge or alter accounting. Invalid
  Auto Jobs switching totals fail closed to the disabled policy without
  discarding the simulation run.
- Restored fallback state is idempotent through another seal/restore. A valid
  preset can be reapproved without an immediate or duplicate fee. Legacy
  D-106 enabled Auto Jobs saves without provenance fields retain their earned
  unlock and paid history when the routing rail is absent.

## Plan requirements covered

- V-179-001 stale/deleted/malformed/missing routing recovery with preserved
  run state and historical paid-switch/net accounting.
- D-107 fail-closed routing, Worker-only cost authority, no stale setup, and no
  new charge after restore/reapproval.
- D-106 legacy enabled migration and negative forged-accounting neighbors.
- No `plan.md` or immutable verifier report edits; no publication.

## Verifier findings resolved

- V-179-001: valid sealed saves with stale active presets no longer fall back
  to a fresh run; routing resets safely while `$0.25` historical accounting,
  money, completed work, active tasks, and manual progress survive.

## Setup, startup, and verification commands

```sh
./scripts/setup
npm ci --cache .cache/npm --prefer-offline
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npx vitest run --coverage=false \
  src/simulation/autoJobs.test.ts src/simulation/autoRouting.test.ts \
  src/simulation/verifierRound177AutoRouting.test.ts \
  src/simulation/verifierRound178AutoRouting.test.ts \
  src/simulation/verifierRound179AutoRouting.test.ts \
  src/simulation/saveFixtures.test.ts src/simulation/saveRecovery.test.ts \
  --reporter=dot
VERIFY_EVIDENCE_DIR=.cache/verification/round-180-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5403 \
  ./scripts/verify --profile=development
```

`./scripts/run` serves deterministic loopback startup. Browser dependencies
and downloads stay under ignored repository-local `.cache/` paths.

## Important architectural decisions

- Routing recovery derives historical switch count/cost only from a valid,
  internally consistent Auto Jobs policy and exact `$0.25` increments. Raw
  malformed routing totals are never copied into the fallback.
- `autoRouting` normalization always returns a coherent disabled rail with
  no approved presets, null active ID, and zero setup. Auto Jobs accounting is
  normalized independently, so valid history survives routing corruption.
- A malformed switching total is an invalid optional Auto Jobs rail and is
  reset to the safe disabled policy; the surrounding simulation remains
  recoverable. This prevents a forged total from becoming a future charge.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Independent Verifier review and publication/deployment remain pending.
- The production bundle retains the existing Vite chunk-size warning.

## Checks not run

- Full-release verification, WebKit, native accessibility, physical-device
  performance, hosted deployment, and publication were not run by this role.

## Focused evidence

- Targeted unit/persistence suite: 78 tests passed before the final gate.
- New Auto Routing coverage includes six stale/malformed/missing variants,
  legacy D-106 migration, forged totals, active auto work, manual progress,
  idempotent restore, and reapproval.
- Format, lint, typecheck, and diff checks passed.

## Final evidence

- `./scripts/verify --profile=development` completed successfully:
  catalog/setup, format, lint, typecheck, 107 unit files / 592 tests, all
  balance lanes, build, production audit, 451 Chromium/PWA tests, and 2 Pages
  tests. Development reports the parked M7B commercial gate as blocked under
  D-044, as expected for this profile.

## Candidate commit

- Exact SHA returned separately after the clean-status check.

# Candidate handoff — Round 179 Auto Routing manual-priority repair

Implementation base: `60572bcc505153b82b4d8324dbaa915989d16a23`. Development
candidate only; no independent Verifier verdict, publication, or deployment.

## Implemented behavior summary

- Fixed the enabled-routing / Auto Jobs-off worker branch so paid setup holds
  only automatic processing when manual work is absent. Active manual work
  progresses and queued manual work starts through the ordinary queue path.
- Preserved global pause semantics: active/waiting manual work and paid setup
  remain frozen while paused, then resume without setup countdown, extra fee,
  or route mutation.
- Added a four-combination lifecycle regression matrix covering routing and
  Auto Jobs enabled/disabled states, active plus waiting manual work, pause,
  save/restore, resumed progress, and unchanged switching cost/setup.

## Plan requirements covered

- V-178-001 manual-priority boundary: Auto Jobs off cannot stall active or
  queued manual contracts during paid Auto Routing setup.
- Worker-only setup/cost accounting, pause/resume, persistence, and prior
  Auto Routing presentation/lifecycle boundaries remain covered.
- No `plan.md` or immutable verifier report edits; no publication.

## Verifier findings resolved

- V-178-001: manual work now bypasses the setup hold in the Auto Jobs-off
  branch; only global pause keeps the worker from progressing it. Retained
  unit and browser probes pass.

## Setup, startup, and verification commands

```sh
./scripts/setup
npm ci --cache .cache/npm --prefer-offline
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npx vitest run --coverage=false src/simulation/autoRouting.test.ts \
  src/simulation/verifierRound178AutoRouting.test.ts --reporter=dot
E2E_PORT=5398 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- \
  tests/e2e/verifier-round-178-auto-routing.spec.ts \
  tests/e2e/round-177-auto-routing.spec.ts \
  tests/e2e/verifier-round-177-auto-routing-boundaries.spec.ts \
  tests/e2e/verifier-round-177-auto-routing-lifecycle.spec.ts --reporter=line
VERIFY_EVIDENCE_DIR=.cache/verification/round-179-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5399 \
  ./scripts/verify --profile=development
```

`./scripts/run` serves deterministic loopback startup. Browser dependencies
and downloads stay under ignored repository-local `.cache/` paths.

## Important architectural decisions

- `maybeApplyAutoRouting` computes manual-work presence before policy gates.
  Auto Jobs disabled and routing disabled both allow the normal manual queue
  path; the explicit `jobs.paused` branch remains the global freeze boundary.
- A paid route setup remains at its exact remaining seconds while manual work
  runs. Setup is neither consumed by manual processing nor recharged after
  reload/resume.
- The regression matrix uses real Worker commands and two queued manual tasks,
  rather than directly forging active-task state.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Independent Verifier review and publication/deployment remain pending.
- The production bundle retains the existing Vite chunk-size warning.

## Checks not run

- Full-release verification, WebKit, native accessibility, physical-device
  performance, hosted deployment, and publication were not run by this role.

## Focused evidence

- Unit: 15/15 Auto Routing and retained Round 178 probes passed.
- E2E: 7/7 retained Auto Routing probes passed at 320px, 393px, and large
  text, including the formerly failing Auto Jobs-off manual lifecycle.
- Format, lint, typecheck, and diff checks passed.

## Final evidence

- `./scripts/verify --profile=development` completed successfully:
  catalog/setup, format, lint, typecheck, 106 unit files / 585 tests, all
  balance lanes, build, production audit, 451 Chromium/PWA tests, and 2 Pages
  tests. Development reports the parked M7B commercial gate as blocked under
  D-044, as expected for this profile.

## Candidate commit

- Exact SHA returned separately after the clean-status check.

# Candidate handoff — Round 178 Auto Routing repair

Implementation base: `c64cc12282e796e403c27fc227473ebc94c0dda5`. Development
candidate only; no independent Verifier verdict, publication, or deployment.

## Implemented behavior summary

- Preserved the active approved configuration and paid setup across both
  `SET_AUTO_ROUTING` command shapes. Stopping and re-enabling during setup does
  not refund, reset, or charge a second time.
- Paid setup remains an automatic-processing barrier while routing is stopped;
  manual active or queued work still starts and retains priority. Removing or
  changing the active preset clears stale active/setup state without changing
  historical switching-cost totals. Restore keeps only valid matching route
  state.
- Compact Jobs policy disclosures now share one closed row and hide unrelated
  content while a disclosure is open. Six approved presets, route actions, and
  44px targets stay above the fixed rail at 320px and 393px, including large
  text. Info copy is concise and clamped on narrow portraits.

## Plan requirements covered

- V-177-001 lifecycle boundary: UI-shaped/direct stop, paid setup barrier,
  pause/stop/resume, manual priority, no repeated fee.
- V-177-002 six-preset 320px presentation boundary.
- V-177-003 retained closed Auto Jobs geometry at 320px/393px.
- No `plan.md` or immutable verifier report edits; no publication.

## Verifier findings resolved

- V-177-001: active setup survives both command paths; disabled routing cannot
  accept automatic work during paid setup; re-enable resumes without a fee.
- V-177-002: six-preset controls and actions remain above the fixed navigation
  rail with no horizontal overflow.
- V-177-003: Rules and Auto Routing disclosures share a compact closed row;
  existing Auto Jobs panel geometry remains bounded.

## Setup, startup, and verification commands

```sh
./scripts/setup
npm ci --cache .cache/npm --prefer-offline
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run format:check
npx tsc --noEmit
npx vitest run --coverage=false src/simulation/autoRouting.test.ts \
  src/simulation/verifierRound177AutoRouting.test.ts --reporter=verbose
E2E_PORT=5385 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- \
  tests/e2e/verifier-round-177-auto-routing-boundaries.spec.ts \
  tests/e2e/verifier-round-177-auto-routing-lifecycle.spec.ts \
  tests/e2e/round-175-auto-jobs.spec.ts \
  tests/e2e/round-177-auto-routing.spec.ts --reporter=line
VERIFY_EVIDENCE_DIR=.cache/verification/round-178-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5386 \
  ./scripts/verify --profile=development
```

`./scripts/run` serves deterministic loopback startup. Browser dependencies
and downloads stay under ignored repository-local `.cache/` paths.

## Important architectural decisions

- Setup is preserved only when the current active preset still exists with the
  same owned full configuration. Preset deletion or configuration mutation
  fails closed by clearing active/setup state; no stale configuration applies.
- A disabled route with paid setup blocks only automatic processing. Manual
  work bypasses that worker barrier through the ordinary queue path; no UI or
  offline timer can advance setup.
- The disclosure wrapper is layout-only: existing command, preview, report,
  and Info behavior remains unchanged. Open route controls hide unrelated
  compact content to reserve the fixed navigation rail.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Full-release verification and independent Verifier review remain pending.
- The canonical development gate stopped at formatting before its later lanes;
  it was not rerun after the formatting repair under the one-gate role rule.
- The production bundle retains the existing Vite chunk-size warning.

## Checks not run

- Canonical lanes after the format repair were not rerun in this role turn;
  the independent Verifier should run the exact canonical command.
- Independent Verifier, publication, and deployment were not run by this role.

## Focused evidence

- Auto Routing + independent Round 177 probes: 16/16 passed.
- `npx tsc --noEmit`, `npm run format:check`, and `git diff --check` passed.
- Scoped browser regression: 9/9 passed across 320px, 393px, large text,
  six-preset bounds, paid-setup Stop, and retained Auto Jobs.
- Screenshots: `output/playwright/round-177/auto-routing-320-configured.png`,
  `output/playwright/round-177/auto-routing-393-large-text.png`, and the
  retained `output/playwright/round-175/` captures.

## Final evidence

- Canonical command attempted once with
  `VERIFY_EVIDENCE_DIR=.cache/verification/round-178-final` and `E2E_PORT=5386`.
- Result: verification catalog and setup passed; `format:check` stopped on
  `src/ui/App.tsx`. The file was formatted afterward and repository-wide
  `npm run format:check` passed. No acceptance verdict is issued by this role;
  later canonical lanes remain for independent verification.

## Candidate commit

- Exact SHA returned separately after the clean-status check.

# Candidate handoff — Round 177 Auto Routing

Implementation base: `6c34368281873e1e5774e5f29114b16aab4d08c5`. Development
candidate only; no independent Verifier verdict, publication, or deployment.

## Implemented behavior summary

- Added explicit Worker-owned Auto Routing for Auto Jobs. The player approves
  existing saved presets (up to six), chooses net/hour, reliability, or least
  operating-cost ranking, and sees the selected route, reason, real switch
  cost, setup delay, and projected net before enabling it.
- Before each automatic contract, the Worker validates owned hardware/modules,
  full slot topology, workload/expansion unlocks, quote safety, reserve, and
  margin. Preferred workload is honored only when it is safe; a safe fallback
  is explicit. Current unsaved rigs are scored as incumbents and do not incur
  a switch charge when they win.
- Switching applies the approved configuration directly, deducts the real
  `$0.25` cost once, records a `2.0s` Worker setup delay and provenance ledger
  event, and includes that cost in Auto Jobs net, preview margin/hour, and
  realized settlement accounting. Setup freezes on pause, manual priority, or
  routing disable; no unrelated Auto Job falls through while a route is
  blocked or setting up.
- Manual rig commands detach the active route without silently equipping or
  unlocking anything. Restore/migration rejects malformed, duplicate, stale,
  forged, unowned, or topology-invalid presets and resets route state safely;
  old Auto Jobs saves without switching-cost history retain their valid policy.
- Added compact Jobs controls and minimal route preview. Preset labels are
  whole 44px touch targets with an independent checkbox column; closed
  disclosure content is removed from layout. Portrait 320/393 and large-text
  layouts keep visible controls above the fixed navigation rail.

## Plan requirements covered

- User-approved Auto Routing slice for Auto Jobs: explicit opt-in, three
  selectable strategies, three-or-more preset management, deterministic ties,
  paid switching/setup, workload preference/fallback, demand/quote/margin/
  reserve/safety, manual priority, pause/stop/failure, provenance, restore,
  and responsive Jobs UI.
- Rule-of-Three tests cover normal strategy ranking, malformed/stale/forged
  route recovery, and lifecycle pause/disable/manual/reload boundaries.
- No `plan.md` or immutable verifier report edits; no publication.

## Verifier findings resolved

- No new immutable verifier finding was assigned at this base. Interim review
  seams are covered: unsaved incumbent identity, preferred-workload same-route
  stay, exact winning preset with two-candidate head-to-head tests, exact
  accepted workload after setup, closed disclosure layout, and checkbox/name
  overlap.

## Setup, startup, and verification commands

```sh
./scripts/setup
npm ci --cache .cache/npm --prefer-offline
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run format:check
npm run typecheck
npm run lint
npx vitest run --coverage=false src/simulation/autoJobs.test.ts \
  src/simulation/autoRouting.test.ts --reporter=verbose
E2E_PORT=5375 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-177-auto-routing.spec.ts --reporter=line
VERIFY_EVIDENCE_DIR=.cache/verification/round-177-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5376 \
  ./scripts/verify --profile=development
```

`./scripts/run` serves deterministic loopback startup. Browser dependencies
and downloads stay under ignored repository-local `.cache/` paths.

## Important architectural decisions

- Auto Routing is an optional schema-7 rail; the existing Auto Jobs rail keeps
  switching-cost totals so the realized net ledger remains authoritative.
- The Worker is the only route authority. UI dispatches strict
  `SET_AUTO_ROUTING` commands containing copied, validated preset snapshots;
  route setup never runs through offline policy or a UI timer.
- Ranking uses estimated route net/hour, reliability, or operating cost proxy
  after real setup cost/time. Preferred workload narrows the pool only when
  the incumbent does not already serve that workload better. Deterministic
  ties favor the incumbent, then stable preset ID.
- A pseudo-candidate `__current__` represents a valid unsaved incumbent; it is
  never persisted as an active preset and never causes a free or repeated
  switch charge.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Full-release verification and independent Verifier review remain pending.
- Setup delay is a fixed two real Worker seconds; resource-use strategy ranks
  the existing operating-cost metric as its resource proxy.
- The production bundle retains the existing Vite chunk-size warning.

## Checks not run

- The canonical development gate was run once with
  `VERIFY_EVIDENCE_DIR=.cache/verification/round-177-final` and stopped at
  lint on an unused `PRESET_KEY` constant in the new E2E file. The constant was
  removed immediately afterward; per the role protocol, the canonical gate was
  not looped after that executable repair. The focused replacement checks below
  are current; the independent Verifier should rerun the canonical gate.
- Independent Verifier, publication, and deployment are not run by this role.

## Focused evidence

- Auto Jobs + Auto Routing simulation suite: 22/22 tests passed.
- `npm run lint`, `npm run typecheck`, and focused formatting passed after the
  lint repair.
- Auto Routing browser journey: 3/3 passed at 320px, 393px, and enlarged
  text with reduced motion. Screenshots are in
  `output/playwright/round-177/`.

## Final evidence

- Canonical command attempted once:

  ```sh
  VERIFY_EVIDENCE_DIR=.cache/verification/round-177-final \
    npm_config_cache="$PWD/.cache/npm" \
    PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5376 \
    ./scripts/verify --profile=development
  ```

- Result: catalog and setup passed; format passed; lint stopped on the unused
  `PRESET_KEY` constant. The dead constant was removed, then full lint,
  typecheck, 22 focused tests, and 3/3 Auto Routing browser tests passed. No
  acceptance verdict is issued by this role; the canonical gate remains for
  independent verification because it was not rerun after the repair.

## Candidate commit

- Exact SHA returned separately after the final development gate and
  clean-status check.

# Candidate handoff — Round 175 Auto Jobs

Implementation base: `07e5b85764ea1e1769e0c019aaa87c0e704cd4a9`. Development
candidate only; no independent Verifier verdict, publication, or deployment.

## Implemented behavior summary

- Added an optional, permanently unlocked Auto Jobs policy after three
  successful manual Jobs and 0.10 reputation. It is explicit opt-in/off, has a
  minimum estimated net-margin rule, cash reserve, selected-workload priority,
  safe fallback preview, and compact settled accepted/completed/failed/net
  reporting.
- Auto acceptance and execution run only inside the deterministic online
  Worker tick. Manual active/waiting work has priority. Quotes lock at
  acceptance; current demand/rig metrics are re-evaluated. Negative,
  break-even, unavailable, unsafe, unaffordable, and below-rule offers are
  rejected. No upgrade spending and no offline-policy/UI-timer duplication.
- Automatic tasks carry `source: "auto"`; settlement ledger entries carry
  `automationSource: "auto-jobs"`. Actual paid operating costs, including
  failure costs, feed Auto Jobs realized net. A failure safely disables the
  policy and requires explicit re-enable; clearing waiting auto tasks also
  stops restart.
- Save restore validates the optional `autoJobs` rail and task provenance,
  defaults malformed/missing policy state safely, and adds a schema-7
  migration marker. The unlock remains usable if reputation later falls.
- Integrated the panel into the existing Jobs pager's explicitly named
  Resource policy page. The manual queue remains separate. On narrow portrait
  layouts, the existing rig controls remain one tap away through the labelled
  `Open rig controls` shortcut, which opens the existing comparison surface at
  its rig page. Navy/gold styling, Info disclosure, 44px controls, live preview,
  and responsive compact rules cover 320px, 393px, and enlarged text.

## Plan requirements covered

- User-approved Round 175 scope: Auto Jobs gameplay loop, unlock gate, explicit
  policy controls, worker authority, ordinary costs, reserve protection,
  manual priority, pause/off/clear safety, live idle reason, failure stop,
  attribution, persistence, migration, and responsive Jobs integration.
- Existing no-new-navigation, no-hidden-spend, offline-policy boundary,
  integrity sealing, and reset/ended-run behavior remain unchanged. No
  `plan.md` or immutable verifier report edits.

## Verifier findings resolved

- No unresolved verifier finding was present at the assigned base. Added
  focused Auto Jobs tests for lock/preview, online acceptance, manual priority,
  quote lock, margin/reserve boundaries, no-eligible recovery, pause/disable,
  clear/restart, failure accounting, persistence/malformed restore, permanent
  unlock, and offline equivalence.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run typecheck
npm run lint
npx vitest run --coverage=false src/simulation/autoJobs.test.ts \
  src/simulation/engine.test.ts src/simulation/saveFixtures.test.ts \
  src/simulation/saveRecovery.test.ts
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-175-auto-jobs.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-175-final-2 \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5329 \
  ./scripts/verify --profile=development
```

## Important architectural decisions

- Auto Jobs is represented by an optional schema-7 rail so existing sealed
  saves remain compatible. The unlock bit is durable after the manual gate;
  malformed policy state resets to the disabled default rather than being
  coerced into an active policy.
- `maybeAcceptAutoJob` is called from `advanceTickQuantum` before normal queue
  start/settlement. It never runs in `applyOfflinePolicy`; manual tasks block
  acceptance, and the active task executes through the ordinary settlement
  path.
- Auto preview prioritizes an explicit workload rule, then the currently
  selected workload, then the highest expected-net safe candidate. A fallback
  is marked in the preview. The quote is copied into the queued task and all
  stats are updated only when a task is actually attributed as automatic.
- The panel uses the existing Jobs pager policy page and leaves the queue page
  focused on manual/accepted work. When automation is on or has failed, Jobs
  keeps the policy page selected across worker state updates. Its rig shortcut
  reuses the already-tested comparison overlay instead of adding a scroll rail.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Full-release verification and independent Verifier review remain pending.
- The production bundle retains the existing Vite chunk-size warning.

## Checks not run

- Independent Verifier, publication, and deployment were not run by this role.
- The M7B commercial lane remains intentionally parked under D-044; the
  development profile reports it as blocked without weakening the development
  gate.

## Focused evidence

- `npm run format:check`, `npm run typecheck`, and focused simulation tests:
  102 tests passed across Auto Jobs, engine, save fixtures, and save recovery.
- Existing Jobs browser regressions: compact surfaces, Jobs portrait margin,
  and settlement density: 25/25 passed.
- Auto Jobs browser journey: 3/3 passed at 320px, 393px, and enlarged text,
  including screenshots in `output/playwright/round-175/` and decimal reserve /
  preferred-workload reset persistence.

## Final evidence

- Canonical command:

  ```sh
  VERIFY_EVIDENCE_DIR=.cache/verification/round-175-final-2 \
    npm_config_cache="$PWD/.cache/npm" \
    PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5329 \
    ./scripts/verify --profile=development
  ```

- Result: `verification=development-candidate`; catalog, setup, format, lint,
  typecheck, unit (101 files / 558 tests), balance, build, production audit,
  root PWA browser (444/444), and Pages offline (2/2) passed. The expected M7B
  commercial lane remained parked under D-044.
- Auto Jobs browser evidence: 3/3 focused journeys at 320px, 393px, and
  enlarged text, with screenshots in `output/playwright/round-175/`.

## Candidate commit

- Exact SHA returned separately after the final development gate and
  clean-status check.

---

# Candidate handoff — Round 174 relationship-led long projects

Implementation base: `571abeec0853e6407a6681b0d41a6fa084086686`. Development
candidate only; no independent Verifier verdict, publication, or deployment.

## Implemented behavior summary

- Added four relationship-led Career projects: Launch Day with Sana, The
  Invitational with Oren, Research Breakthrough with Ivo, and Enterprise Deal
  with Mara. Each has a real relationship/gameplay prerequisite, an upfront
  cost, three route-specific evenings, a consequential mid-course choice, an
  explicit finish, and a permanent functional reward.
- Project progress is Worker-authoritative and credits only a successful
  `RUN_EVENING` whose submitted route allocation satisfies that project's
  current night. Preview, reload, idle, rejected runs, duplicate commands,
  stale choices, malformed payloads, and reset/ended states do not advance or
  spend. Starting, choosing, and finishing are explicit commands.
- Rewards are distinct from the paid catalogue: six project-only modules
  unlock new pipeline behavior, Enterprise Deal can award a fourth concurrent
  Lab pipeline, and the alternative Enterprise reward adds a dedicated
  Enterprise Node machine. Rewards are installed/used deliberately after
  award; no reward auto-queues or auto-equips.
- Added a compact Plan / Long projects switch inside the existing Career
  overlay. Projects have portrait/icon cards, clear LOCKED / READY / ACTIVE /
  COMPLETE states, visible next conditions, Info copy, and a safe “Load next
  night” draft action. Existing Plan preview/outcome remains intact. The
  overlay and active-project selection restore without a new tab or scroll
  surface at 320px, 393px, and 200% text.
- Paid module inventory remains the established 17-item catalogue. An earned
  project reward appears in Build/Upgrades only after award, never as a paid
  purchase option. Laboratory capacity and machine validation preserve reward
  provenance across save/restore and old saves.

## Plan requirements covered

- Round-174 user scope: relationship-tied long-term projects, multi-evening
  choices and costs, permanent functional rewards, two genuinely concurrent
  Lab pipelines, existing Career surface integration, minimal copy, portrait
  accessibility, and explicit discoverability.
- Existing Worker-authority, save/restoration, economy, offline safety,
  no-silent-spend, no-auto-run, and no-new-navigation boundaries remain
  unchanged. No `plan.md` or immutable verifier report edits.

## Verifier findings resolved

- No unresolved verifier finding was present at the assigned base. The
  implementation includes adversarial validation for exact project records,
  active/last pointers, night/choice/cost/tick ordering, prerequisite
  provenance, duplicate payouts, reward-only shop commands, old saves, and
  capacity/machine equivalence.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run typecheck
npm run lint
npx vitest run --coverage=false src/simulation/longProjects.test.ts \
  src/ui/moduleInventory.test.ts
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npx playwright test tests/e2e/round-174-long-projects.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-174-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5320 \
  ./scripts/verify --profile=development
```

## Important architectural decisions

- `longProjects` is optional for schema-compatible old saves. Restore defaults
  to an empty rail, while schema-v7 structural validation rejects malformed
  project records and inconsistent earned assets. Project reward modules and
  the fourth Lab capacity are provenance-checked against a completed record.
- The project rail stores the credited Career evening and validates it against
  completed evenings. Route requirements are evaluated against the submitted
  schedule before project progress is credited, so an ordinary evening can
  complete without advancing the project.
- Enterprise Deal’s capacity reward raises the existing Lab cap from three to
  four and requires the existing Lab gate; its continuity pipeline is still an
  explicit Lab purchase/action after the capacity reward. This adds concurrent
  work without bypassing the Lab prerequisite or double-granting prior
  capability.
- Long projects share the existing Career Plan overlay rather than adding a
  navigation destination. The switch preserves the original Plan preview and
  outcome DOM, while a project tab is the compact visual progression surface.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Full-release verification and independent Verifier review remain pending.
- The production bundle retains the existing Vite chunk-size warning.

## Checks not run

- No independent Verifier, publication, or deployment was run by this role.
- Full-release/WebKit/native/performance lanes remain outside this development
  candidate because they are parked under D-044.

## Focused evidence

- `npm run format:check`, `npm run typecheck`, and `npm run lint` passed.
- Long-project and module-inventory focused suites: 10/10 passed.
- Focused legacy browser regressions: 32 tests, 30 passed before the catalogue
  visibility repair; after repair the two every-item tests passed, and the
  repaired switch/legacy paths passed in the full browser lane.
- Long-project browser journey: 3/3 passed with screenshots in
  `output/playwright/round-174/` for 320px, 393px, and 200% text.

## Final evidence

- Permissioned `./scripts/verify --profile=development` passed: verification
  catalog, setup, format, lint, typecheck, 99 unit files/545 tests, all balance
  lanes, production build, production audit, 441 root Playwright tests, and 2
  Pages/offline Playwright tests. The explicit M7B commercial lane remains
  blocked by D-044 as designed for a development candidate.
- Evidence directory: `.cache/verification/round-174-final`.

## Candidate commit

- Candidate commit SHA is returned separately after the clean-status check.

---

# Candidate handoff — Round 173 clock-bound retainer ledger

Implementation base: `cd33d3c504abd74175e505d1ce44f4209a255860`. Development
candidate only; no independent Verifier verdict, publication, or deployment.

## Implemented behavior summary

- Retainer credit now derives duration from actual millisecond tick movement,
  with elapsed input accepted only within nearest-millisecond rounding slack.
  Same-tick, backward, zero, and positive-but-excessive/mismatched calls do not
  mint or mutate income.
- Standard and exclusive elapsed windows are bounded independently by the
  durable acceptance, switch, and last-credit ticks. Forged seconds, totals,
  remainders, and cross-switch segment balances fail validation before income.
- Bounded offline policy now advances the global millisecond clock after the
  normal Hype/Fear pass, so a legitimate offline retainer cursor survives
  sealing, reload, and the next online quantum without resolving unrelated
  narrative deadlines as an offline side effect.
- Historical tests that used abstract labels as ticks were normalized to legal
  millisecond timestamps while retaining their income/rate assertions. Added
  same-tick, excessive, cross-switch, offline, and save/restore coverage.

## Plan requirements covered

- D-102 economy/save boundary: Worker-authoritative simulated-second income,
  bounded canonical elapsed time, carried sub-cent remainder, no duplicate
  payout, and valid online/offline schema-7 saves.
- D-103 integrity closure: exact Mara provenance and per-rate clock windows
  remain required before passive income.
- Existing Hype/Fear offline boundary, opportunity rail, PWA, portrait, and
  no-new-navigation boundaries remain unchanged. No `plan.md` or immutable
  verifier report edits.

## Verifier findings resolved

- `V-172-001`: credited seconds can no longer exceed the canonical elapsed
  window; ledger totals/remainders are still deterministic projections.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run typecheck
npm run lint
npx vitest run --coverage=false src/simulation/relationships.test.ts \
  src/simulation/verifier-round-169-relationships.test.ts \
  src/simulation/verifier-round-170-relationships.test.ts \
  src/simulation/verifier-round-171-relationships.test.ts \
  src/simulation/verifier-round-172-relationships.test.ts --reporter=dot
VERIFY_EVIDENCE_DIR=.cache/verification/round-173-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5319 \
  ./scripts/verify --profile=development
```

## Important architectural decisions

- `tick` is an engine millisecond clock. Crediting uses tick deltas, while the
  supplied elapsed seconds are a consistency check; it never converts a tick
  label as if it were seconds.
- Segment caps derive from `startedAtTick`, `exclusiveStartedAtTick`, and
  `lastCreditedTick`; the finite rate-split ledger remains the source for cash
  and remainder projections.
- Offline clock advancement is applied after `advanceHypeFear` in the command
  boundary. This preserves the existing safe-offline no-narrative-resolution
  behavior while making the saved retainer clock globally coherent.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Relationship contracts from earlier Round-171/172 candidates lack the new
  clock-bound fields and reset to the safe zeroed relationship rail on restore,
  consistent with malformed-state fail-closed recovery.
- No publication, deployment, or independent Verifier verdict was run by this
  role.

## Checks not run

- Final development D-044 gate and independent Verifier are pending.
- Full-release/WebKit/native/performance lanes remain outside this development
  candidate because they are parked under D-044.

## Focused evidence

- Focused relationship suite: 5 files, 30/30 passed.
- Full unit suite: 97 files, 537/537 passed.
- Format, lint, and typecheck passed.

## Final evidence

- Permissioned `./scripts/verify --profile=development` passed: verification
  catalog, setup, format, lint, typecheck, 97 unit files/537 tests, all balance
  lanes, production build, production audit, 438 root Playwright tests, and 2
  Pages/offline Playwright tests. The explicit M7B commercial lane remains
  blocked by D-044 as designed for a development candidate.
- Evidence directory:
  `.cache/verification/round-173-final-escalated`.

## Candidate commit

- Exact SHA returned separately after the final development gate and clean
  status check.

---

# Candidate handoff — Round 172 retainer ledger repair

Implementation base: `57f83f2e024b14d37154a2dc975c9a361519d149`. Development
candidate only; no independent Verifier verdict, publication, or deployment.

## Implemented behavior summary

- Mara's retainer now persists an independent acceptance tick on the Mara
  record and keeps `startedAtTick` unchanged through the exclusive fork.
- The contract stores the last credited engine tick, standard-rate elapsed
  seconds, exclusive-rate elapsed seconds, and exclusive acceptance tick.
  `totalEarned` and the sub-cent remainder are derived from that canonical
  ledger and cross-validated before any passive income is applied.
- Same/backward ticks, invalid elapsed values, rate/provenance mismatches, and
  forged totals fail closed; duplicate calls preserve the valid contract.
  Standard and exclusive credits remain separate across online quanta, offline
  bounded hours, save/restore, fractions, and the rate switch.
- Added focused normal, duplicate-tick, rate-switch, restore-compatible, and
  forged-ledger tests while retaining all prior five-contact/one-shot tests.

## Plan requirements covered

- D-102 economy/save boundary: Worker-authoritative simulated-second income,
  carried sub-cent remainder, no duplicate resolution payout, and schema-7
  fail-closed validation.
- D-103 integrity closure: exact Mara retainer provenance and canonical
  standard/exclusive state remain required before passive income.
- Existing opportunity rail, PWA/offline, portrait accessibility, and
  no-new-navigation boundaries remain unchanged. No `plan.md` or immutable
  verifier report edits.

## Verifier findings resolved

- `V-171-001`: start provenance is tied to the durable Mara acceptance tick;
  earnings/remainder must reproduce from the stored rate-split elapsed ledger,
  so forged balances cannot be preserved or minted.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run typecheck
npm run lint
npx vitest run --coverage=false src/simulation/relationships.test.ts \
  src/simulation/opportunities.test.ts \
  src/simulation/verifier-round-169-relationships.test.ts \
  src/simulation/verifier-round-170-relationships.test.ts \
  src/simulation/verifier-round-171-relationships.test.ts --reporter=dot
VERIFY_EVIDENCE_DIR=.cache/verification/round-172-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5317 \
  ./scripts/verify --profile=development
```

Permissioned final run used the same command with
`VERIFY_EVIDENCE_DIR=.cache/verification/round-172-final-escalated` and
`E2E_PORT=5318` because the sandbox blocked the repository `tsx` IPC pipe.

## Important architectural decisions

- State ticks are ordering/provenance in milliseconds; the engine's supplied
  canonical elapsed seconds are the only duration credited to the ledger.
- A finite ledger split by rate is the accounting trust boundary. Total cash
  and remainder are deterministic projections, not independent mutable input.
- The exact acceptance tick is duplicated on the Mara record so a later
  exclusive tuple cannot overwrite the original retainer provenance.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Relationship contracts from earlier Round-171 candidate saves lack the new
  accounting fields and therefore reset to the safe zeroed relationship rail
  at restore, consistent with malformed-state fail-closed recovery.
- No publication, deployment, or independent Verifier verdict was run by this
  role.

## Checks not run

- No independent Verifier, publication, or deployment was run by this role.
- Full-release/WebKit/native/performance lanes remain outside this development
  candidate because they are parked under D-044.

## Focused evidence

- Focused relationship suite: 4 files, 25/25 passed after the ledger repair.
- Format, lint, and typecheck passed after retaining compatibility with
  verifier-owned malformed contract fixtures.

## Final evidence

- Final permissioned `./scripts/verify --profile=development` passed: catalog,
  setup, format, lint, typecheck, unit 532/532, balance, build, production
  audit, root browser/PWA 438/438, and Pages/offline 2/2. Evidence:
  `.cache/verification/round-172-final-escalated`.

## Candidate commit

- Exact SHA returned separately after the final development gate and clean
  status check.

---

# Candidate handoff — Round 171 relationship state-machine repair

Implementation base: `cbc07a91c04daf8d4e81a72bc470e32a69547df2`. Development
candidate only; no independent Verifier verdict, publication, or deployment.

## Implemented behavior summary

- Replaced stage-only relationship validation with a finite legal tuple table
  for all five contacts and every authored choice. Affinity, encounter count,
  stage, first branch, last choice/opportunity, and timestamp ordering must
  match an actually reachable path.
- Contract existence is now cross-validated against the Mara retainer or
  exclusive tuple. Title, `$0.90`/`$1.50` rate, exact Deskflow/creator lock set,
  remainder, start tick, and update receipt are validated before income.
- Direct relationship replays and stale follow-ups are idempotent no-ops.
  Malformed state cannot mint income or apply a new choice. Base opportunity
  selectors now consult durable relationship eligibility for all five contacts,
  even after recent-history eviction.
- Added candidate tests covering every Mara branch, both choices for Oren/Ivo/
  Sana/Celia, forged tuples, direct replay, restore-safe validation, and all
  five base one-shot cases after eviction.
- Shortened the exclusive fork to `Exclusive` / `Independent`; stakes render as
  `+0.12 rep`, `+2 locked lanes`, and `+$1.50/h` without duplicate labels.
  Info keeps the exact `Deskflow popularity` and `creator review` lock names.
- Refreshed `output/playwright/round-170/` screenshots at 320px/200% and
  normal 393px; both choices, Info, Hold, and the fixed navigation remain
  visible without a nested scroll surface.

## Plan requirements covered

- D-102/D-103 relationship branching, durable one-shot pacing, exact Mara
  contract consequences, canonical passive income, and integrity-closed saves.
- Existing schema-7 restore, Worker-authoritative economy, opportunity rail,
  PWA/offline, portrait accessibility, and no-new-navigation boundaries remain
  unchanged. No `plan.md` or immutable verifier report edits.

## Verifier findings resolved

- `V-170-001`: forged Mara retainer provenance now fails the complete canonical
  tuple and cannot earn passive income.
- `V-170-002`: all five base encounters and all follow-ups are durable one-shot
  choices; bounded recent history cannot reopen them.
- Earlier `V-169-001` and `V-169-002` protections remain covered.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run typecheck
npm run lint
npx vitest run --coverage=false src/simulation/relationships.test.ts \
  src/simulation/opportunities.test.ts \
  src/simulation/verifier-round-169-relationships.test.ts \
  src/simulation/verifier-round-170-relationships.test.ts --reporter=dot
E2E_PORT=5315 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-168-relationships.spec.ts --reporter=line
VERIFY_EVIDENCE_DIR=.cache/verification/round-171-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" \
  E2E_PORT=5316 ./scripts/verify --profile=development
```

## Important architectural decisions

- The finite tuple table is the relationship trust boundary; recent-opportunity
  history is presentation throttling only and never proves provenance.
- `lastUpdate` must match the latest legal record mutation and its authored
  outcome. Relationship helper calls clamp a lower supplied tick to the latest
  durable relationship tick, preserving monotonic records for direct callers.
- Passive income remains simulated-second based with the existing sub-cent
  remainder; only a fully canonical contract can advance it.
- The existing opportunity rail remains the sole relationship surface. Compact
  CSS and concise Info copy keep choices/receipt above fixed navigation at
  320px/200% without adding document or nested scrolling.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- The exclusive fork locks exactly two authored public IDs; future content must
  preserve the canonical lock set or update the explicit table/decision.
- No publication, deployment, or independent Verifier verdict was run by this
  role.

## Checks not run

- Full-release/WebKit/native/performance lanes remain outside this development
  candidate because they are parked under D-044. No independent Verifier or
  publication/deployment was run by this role.

## Focused evidence

- Format, typecheck, lint: passed.
- Focused relationships/opportunities/verifier tests: 4 files, 65/65 passed.
- Relationship browser suite: 3/3 passed at 393px, 320px, 200% text,
  reload, Info disclosure, Hold, exact lock names, rate stakes, alternative
  fork, and no document overflow. Captures:
  `output/playwright/round-170/mara-retainer-open-393.png`,
  `output/playwright/round-170/mara-retainer-393.png`, and
  `output/playwright/round-170/mara-exclusive-320-large.png`.

## Final evidence

- `./scripts/verify --profile=development` passed with evidence in
  `.cache/verification/round-171-final`: catalog, setup, format, lint,
  typecheck, unit `527/527`, all balance lanes, build, production audit, root
  browser/PWA `438/438`, and Pages/offline `2/2`.
- The gate recorded `m7b-commercial-gate=blocked (parked under D-044)` and
  exited successfully. This is development-candidate evidence, not release or
  independent-verifier acceptance.

## Candidate commit

- Exact SHA returned separately after the final development gate and clean
  status check.

---

# Candidate handoff — Round 167 durable-save/update lifecycle

Implementation base: `5468ba90b468c6b288177ac8d315c87daccd15e0`. Development
candidate only; no independent Verifier verdict, publication, or deployment.

## Implemented behavior summary

- A player-triggered update click now waits for a transient in-flight save to
  publish durable storage instead of dropping the click. A failed/timeout save
  keeps the current shell protected and exposes a retryable failure.
- The selected waiting Worker is captured at click time. Late registration
  readiness cannot replace the selected target, and late `ready` diagnostics
  cannot overwrite an `update-available`, `activating`, or `failed` notice.
- Service-worker activation reports whether the root client was claimed. The
  single reload path requires a validated controller when claimed, while live
  nested Pages ownership retains its no-claim isolation; all reloads still
  require strict active Worker/build/scope/cache and durable-save validation.
- Added a browser integration probe for a held simulation command, deferred
  update click, and eventual durable release. Kept the Quick Start reachable
  when a startup return report arrives during first render, removing the
  Round-141 tutorial actionability race without weakening the test.
- Initial no-controller registration no longer advertises the current
  `APP_VERSION` as an update; a real controller may still present the newly
  deployed shell for the player to choose.

## Plan requirements covered

- User-approved D-099 explicit player-triggered update behavior, refined by
  D-100 and D-101 for durable saves, late readiness, claim timing, and scope.
- D-047 / M7D PWA update, reload, offline, save-stability, and root/Pages
  isolation contract. No `plan.md` or immutable verification report edits.

## Verifier findings resolved

- `V-166-001`: explicit update no longer loses a normal pending save or
  reloads an unvalidated controller/build after activation.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npx vitest run --coverage=false src/ui/verifierRound022.test.ts
E2E_PORT=5266 npm run test:e2e -- \
  tests/e2e/pwa-update.spec.ts tests/e2e/verifier-round-027.spec.ts \
  tests/e2e/verifier-round-028.spec.ts tests/e2e/verifier-round-029.spec.ts \
  tests/e2e/verifier-round-129-pwa-boundary.spec.ts --reporter=line
E2E_PORT=5268 npm run test:e2e -- \
  tests/e2e/verifier-round-141-adversarial.spec.ts \
  -g 'shows the initial offline recap after its durable Worker publication' \
  --repeat-each=10 --reporter=line
E2E_PORT=5279 npm run test:e2e -- \
  tests/e2e/pwa-update.spec.ts \
  -g 'waits for a transient save before applying a manually requested update' \
  --repeat-each=10 --reporter=line
E2E_PORT=5280 npm run test:e2e -- tests/e2e/verifier-round-029.spec.ts \
  -g 'repairs root A-query/B-body' --repeat-each=10 --reporter=line
E2E_PORT=5281 npm run test:e2e -- tests/e2e/pwa-update.spec.ts \
  -g 'repairs a stale root worker URL identity' --repeat-each=10 --reporter=line
E2E_PORT=5276 npm run test:e2e -- \
  tests/e2e/verifier-round-129-pwa-boundary.spec.ts --reporter=line
VERIFY_EVIDENCE_DIR=.cache/verification/round-167-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5269 \
  ./scripts/verify --profile=development
```

Focused evidence: format/typecheck/lint passed; durable-readiness unit tests
passed 5/5; transient-save/manual-update passed 10/10; root stale identity
passed 10/10; nested-scope Round-029 passed 10/10; Round-129 passed 1/1; the
retained PWA/scope matrix passed 32/32; and Round-141 tutorial/readiness passed
10/10 after the layering fix.

## Important architectural decisions

- `src/main.tsx` remains the sole PWA registration/update owner. There is one
  validated reload path; `controllerchange` only refreshes readiness.
- `src/ui/offlineReadiness.ts` publishes a local durable-readiness event. The
  update path waits on that event with a bounded timeout and never treats a
  failed acknowledgement as saved.
- `src/pwa/service-worker.template.js` claims root clients only when no live
  nested Pages owner requires isolation, and reports claim status explicitly.
- Quick Start keeps its pointer layer above the startup return report so the
  first-run dismissal action remains reachable while offline-return state is
  arriving.
- `inspectWorker` ignores only a same-build waiting worker with no controller;
  once a controller exists, the deployed build remains a valid explicit offer.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Browser service-worker ordering remains the lifecycle risk boundary; the
  independent verifier must exercise this exact committed SHA and retain the
  archived offline/save/multi-tab/scope probes.
- No publish/deployment performed by this role.

## Checks not run

- No independent Verifier round or release/deployment lane was run by this
  role. The one D-044 development gate was run before the final narrow
  `inspectWorker` adjustment and stopped at root-browser: 411 passed, 3
  failures, 21 not run. Its failures were the stale A/B root identity probe
  (PWA update and Round-028) and Round-129 late-candidate cleanup. The focused
  checks above pass after the adjustment; no second canonical gate was run
  under the one-final-gate protocol. Independent verification must run the
  full suite on the committed SHA.

## Final evidence

- Candidate-wide D-044 result: stopped at root-browser with 411 passed, 3
  failures, and 21 not run; post-gate focused repairs/checks are listed above.

# Candidate handoff — Round 166 validated explicit PWA reload

Implementation base: `74dafc98d3ca3201a5daac875c59b3f2f7dcb18e`. Development
candidate only; no independent verifier verdict, publication, or deployment.

## Implemented behavior summary

- Removed the early `controllerchange` navigation. The only reload is reached
  after a fresh scoped registration read, active-worker identity/path/cache
  validation, post-activation cache-retirement diagnostic, and durable-save
  watermark check.
- A save with an in-flight or failed persistence acknowledgement blocks the
  update without changing the current shell; the notice remains retryable.
  Another tab that already activated the validated build can use the same
  guarded reload path.
- Compact update controls visibly say `Update`, `Updating…`, or `Retry` and
  carry a truthful tooltip. Save-pending failures explain that the save is
  still being written. The notice remains outside the scroll region.
- Scoped cache validation requires exactly one cache for the active scope while
  preserving independent nested Pages caches.

## Plan requirements covered

- User-approved D-099 explicit player-triggered update behavior, refined by
  D-100 for validated completion and durable-save gating.
- D-047 / M7D PWA update, reload, offline, save-stability, and root/Pages
  scope-isolation contract.
- Strict embedded Worker identity/cache validation and no unsolicited reload;
  no `plan.md` or immutable verification report edits.

## Verifier findings resolved

- `V-165-001`: removed the early controllerchange reload race and added an
  event-driven activation-completion boundary before the single validated
  reload. Root/Pages stale-URL identity now passes repeated Round-028/029
  probes.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npx vitest run --coverage=false src/ui/verifierRound022.test.ts
E2E_PORT=5240 npm run test:e2e -- tests/e2e/pwa-update.spec.ts \
  -g 'repairs a stale root worker URL identity' --repeat-each=5 --reporter=line
E2E_PORT=5246 npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts \
  --repeat-each=5 --reporter=line
E2E_PORT=5245 npm run test:e2e -- tests/e2e/verifier-round-029.spec.ts \
  --repeat-each=5 --reporter=line
VERIFY_EVIDENCE_DIR=.cache/verification/round-166-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5247 \
  ./scripts/verify --profile=development
```

## Important architectural decisions

- `src/main.tsx` owns one registration observer and one explicit activation
  handler. `controllerchange` only updates shell readiness. The selected
  install's existing `activated` diagnostic is the completion signal for cache
  retirement; no second reload fallback, global API patch, or background retry
  was added.
- `src/ui/offlineReadiness.ts` exposes the durable-save watermark separately
  from shell readiness so the update path checks actual persistence state rather
  than trusting a document dataset alone.
- The update notice keeps its compact shell-level placement, but uses visible
  text labels and title/ARIA state for available, progress, save-pending, and
  failure states.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Browser service-worker ordering remains the lifecycle risk boundary; the
  independent verifier must exercise this exact committed SHA and retain the
  archived offline/save/multi-tab/scope probes.
- No publish/deployment performed by this role.

## Checks not run

- No independent Verifier round or release/deployment lane was run by this
  role. The one D-044 development gate was run before the final compact-header
  CSS repair and therefore is stale for the final candidate: it stopped at the
  root-browser lane with 430 passed and 4 failures because the new visible
  Update label covered contextual Info at 393px/32px in a live update state.
  The failure was repaired; protocol prohibits looping the canonical gate in
  this role after that executable delta.

## Final evidence

- Focused static/readiness checks passed; stale root URL stress passed 5/5,
  Round-028 passed 10/10, and Round-029 passed 5/5 after the lifecycle
  changes. The final D-044 attempt passed catalog/setup/format/lint/typecheck,
  unit 488/488, balance, build, production audit, and 430 root-browser checks;
  it exposed four compact-header hit-testing failures at 393px/32px. The
  post-gate repair moves the large-text notice to a non-overlapping header slot;
  the exact regression set (Round-030, 126, 128, 133) passed 8/8, with a direct
  320/393 geometry probe confirming no overlap or horizontal overflow. A fresh
  independent verifier must rerun the canonical gate on this committed SHA.

# Candidate handoff — Round 165 explicit PWA update action

Implementation base: `1c95f9f13f574f61e0a258faa44f2727ca94606d`. Development
candidate only; no independent verifier verdict, publication, or deployment.

## Implemented behavior summary

- Replaced the previous PWA repair/reconciliation machinery with one
  deterministic lifecycle: a verified installed candidate stays waiting, the
  UI shows a compact `Update available` notice, and only the player's click
  sends `GOLDILOCKS_PWA_ACTIVATE` and requests one reload after activation.
- Background registration, controller changes, and update discovery never
  navigate or interrupt gameplay. A stale notice cannot fall back to an
  unverified reload when another tab has already consumed the waiting Worker;
  it becomes a retryable failure state instead.
- The notice state is persisted in the document dataset as well as dispatched
  as an event, so a very fast Worker install cannot publish the offer before
  React mounts. Existing installed clients, multi-tab update discovery, and
  root/Pages scope isolation continue to use validated embedded Worker build
  and cache identities.
- The notice is rendered as a compact 44px shell-level action aligned with the
  header controls; it is outside the scroll region, adds no layout height, and
  never sits as a pointer-blocking overlay over gameplay controls at narrow
  widths or enlarged root text.
- While the large-text Help/Motion disclosure is open, the compact action
  yields that temporary hit surface and reappears when the disclosure closes.
- The active shell remains offline-ready only when its validated Worker cache
  exists. Save/offline state is not changed by update discovery or deferral;
  failed/incomplete candidates leave the prior usable shell in control.

## Plan requirements covered

- User-approved D-099 explicit player-triggered update behavior, superseding
  automatic activation/reload expectations only for this PWA seam.
- D-047 / M7D PWA update, reload, offline, save-stability, and root/Pages
  scope-isolation contract.
- Strict embedded Worker identity/cache validation and no unsolicited reload;
  no `plan.md` or immutable verification report edits.

## Verifier findings resolved

- `V-164-001`: removed the automatic reload race and the competing repair
  lifecycle. Updates remain visibly available until the player chooses them;
  activation and navigation are explicit, bounded, and target-validated.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
E2E_PORT=5226 npm run test:e2e -- \
  tests/e2e/pwa-update.spec.ts \
  tests/e2e/verifier-round-026.spec.ts \
  tests/e2e/verifier-round-027.spec.ts \
  tests/e2e/verifier-round-028.spec.ts \
  tests/e2e/verifier-round-029.spec.ts \
  tests/e2e/verifier-round-129-pwa-boundary.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-165-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5225 \
  ./scripts/verify --profile=development
```

Focused evidence before the final gate: typecheck, lint, format, and diff
checks passed; the career narrow-layout and PWA lifecycle set passed 43/43,
then the compact-header regression checks passed 4/4 (320px career, 320/393px
no-scroll, explicit waiting update). The complete PWA/update/scope lane passed
31/31 (`pwa-update`, adapted Round-027, Round-028, Round-029, and Round-129).
The independent Round-028 root A→B stress passed 3/3 after the activation wait
began rereading the scoped registration, including exact scope, `sw.js` path,
retained versioned URL query, and controller/active equality. The 320px/32px
hit-testing probe passed after moving the shell-level action outside the app
scroll region; the retained scaled-header Round-026 pair also passed after the
action yields to the open settings disclosure.

## Important architectural decisions

- `src/main.tsx` owns one registration observer and one explicit activation
  handler. It does not patch browser registration APIs, create repair aliases,
  poll, retry, or reload on background lifecycle events. After the player's
  click, activation confirmation rereads the registration for the exact scope
  and accepts only the validated target build across a bounded six-turn event
  loop; an old active slot becomes a retryable failure, never an unverified
  reload.
- The service Worker intentionally omits `skipWaiting()` during install. Only
  the explicit `GOLDILOCKS_PWA_ACTIVATE` message can activate a validated
  waiting candidate.
- App startup reads the update dataset before installing the React event
  listener, closing the pre-mount notification gap. The UI action is compact,
  accessible, and non-modal so it cannot obstruct the run.
- Archived identity probes read controller and `registration.active` through
  separate Worker messages and assert both URL paths, scopes, URL build query,
  and object equality; the embedded build remains the authoritative byte
  identity when a static host retains an older query.
- Round-027's retained root/Pages probe now clicks the explicit update action
  before asserting root B, preserving its independent nested-shell assertion
  without assuming automatic activation.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Browser service-worker ordering remains the lifecycle risk boundary; the
  independent verifier must exercise this exact committed SHA and retain the
  archived offline/save/multi-tab/scope probes.
- No publish/deployment performed by this role.

## Checks not run

- No independent Verifier round or release/deployment lane was run by this
  role. The M7B commercial/native/performance lane remains intentionally
  parked under D-044; no publish/deployment was attempted.

## Final evidence

- Focused PWA lifecycle/regression suite: 31/31 passed (`pwa-update`, adapted
  Round 027, Round 028, Round 029, and Round 129 boundary).
- Final D-044 development gate: completed as `verification=development-candidate`;
  catalog/setup/format/lint/typecheck/unit (487/487), balance, build,
  production audit, root browser PWA (434/434), and Pages offline (2/2) passed.
  The expected parked `m7b-commercial-gate=blocked` status remained unchanged.
- Candidate commit: returned separately after clean-status verification.

# Candidate handoff — Round 160 PWA lifecycle race repair

Implementation base: `bd2d6817cf3d376cb66485cd0c871bc657310bee`. Development
candidate only; no independent verifier verdict, publication, or deployment.

## Implemented behavior summary

- Resolved `V-159-001` while retaining `V-158-001` and `V-157-001`: stale
  worker identity repair is now one serialized canonical transaction. New
  build-specific repair aliases are not generated; legacy aliases remain
  recognizable only so a later canonical repair can retire them.
- Same-scope updates are serialized across open documents. The per-scope Web
  Lock covers app repair, and a startup `ServiceWorkerRegistration.prototype.update`
  wrapper covers external update callers until an event-driven lifecycle
  settle barrier observes no installing/waiting Worker and an activated active
  Worker. The bounded 15-second release is failed-update recovery, not retry or
  polling.
- Removed the immediate duplicate `registration.update()` after `register()`;
  the browser's registration update is the sole update job for that URL. Repair
  uses the existing scope without an unregister/re-register gap, and a matching
  active legacy alias cannot skip the canonical-path check.
- Kept strict URL, embedded build, cache, complete-shell, controller,
  reload-marker, save, and offline checks. Canonical activation and restoration
  remain bounded and event-driven; no retry/poll/sleep or relaxed identity
  assertion was added.

## Plan requirements covered

- D-047 / M7D PWA update, reload, offline, save-stability, and root/Pages
  scope-isolation contract.
- D-090–D-094 strict identity/cache validation and serialized static-host URL
  repair. No `plan.md` or immutable verification report edits.
- Existing M7C/M7A navigation and M7B parked commercial boundary retained.

## Verifier findings resolved

- `V-159-001`: removes the competing lifecycle repair and waiting-slot race
  that produced mixed app/controller/worker/cache identities after A→B by
  serializing both app-owned and external update jobs.
- `V-158-001` and `V-157-001`: retained static-host identity repair,
  canonical restoration, and nested Pages isolation remain covered by the same
  barrier; legacy alias recognition is retained for already-installed workers.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint -- --no-warn-ignored
npm run typecheck -- --pretty false
E2E_PORT=5196 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/verifier-round-028.spec.ts --grep "already-open (root|pages) client" \
  --repeat-each=10 --reporter=line
E2E_PORT=5195 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/verifier-round-029.spec.ts --repeat-each=20 --reporter=line
E2E_PORT=5197 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/pwa-update.spec.ts --grep \
  "installs and atomically|repairs a stale|root B activation|activates a verified waiting" \
  --repeat-each=3 --reporter=line
VERIFY_EVIDENCE_DIR=.cache/verification/round-160-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5167 \
  ./scripts/verify --profile=development
```

Focused evidence: stale root/Pages 20/20; nested A→B→C/save/offline 20/20;
typecheck, lint, format, and `git diff --check` passed. The final D-044
development gate below was run before the last canonical-only/update-lock edits;
it is retained as stale evidence and is not an acceptance result.

## Important architectural decisions

- `repairInFlight` is the sole lifecycle transaction owner. Registration,
  controller, and update-found reconciliation callbacks return while it is
  active; the completion hook performs one fresh reconciliation after the
  canonical URL is restored.
- Repair registration is canonical-only (`sw.js?build=<id>`). The identity
  parser recognizes an older `sw-<id>.js` repair alias so the next canonical
  repair can retire it, but no new alias is generated and no alias is required
  for steady state.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Browser service-worker update ordering remains the risk boundary; the
  independent verifier must exercise the committed SHA and a fresh canonical
  gate. The retained failed-manifest observation can be timing-sensitive when
  the verifier reads its request list immediately after the response begins;
  no retry or test weakening was added.
- No publish/deployment performed by this role.

## Checks not run

- No independent Verifier round or release/deployment lane was run by this
  role.

## Final evidence

- Focused stale-worker stress: 20/20 passed (`verifier-round-028`, root and
  Pages already-open clients).
- Nested-scope A→B→C/save/offline fixture: 20/20 passed
  (`verifier-round-029`).
- Focused PWA atomic/stale/cross-scope/waiting lane: 18/18 passed
  (`pwa-update.spec.ts`, repeat-each=3).
- Prior D-044 development gate: `.cache/verification/round-160-final`; setup,
  catalog, formatting, lint, typecheck, unit, balance, build, and audit phases
  passed; browser phase stopped at 408/433 with three pre-final-edit failures
  and 22 not run. This gate predates the final canonical-only/update-lock
  edits and must be rerun independently.
- Candidate commit: returned separately after clean-status verification.

# Candidate handoff — Round 159 PWA activation race repair

Implementation base: `f9111d4282084322d4fb1bd039474ccb24c147a7`. Development
candidate only; no independent verifier verdict, publication, or deployment.

## Implemented behavior summary

- Implemented the Round 159 repair for `V-158-001` and retained `V-157-001`:
  static-host identity repair uses a byte-distinct `sw-{build}.js` alias when
  an incumbent `sw.js?build=A` URL serves B bytes, drains a matching incumbent
  waiting worker, and restores canonical `sw.js` after alias activation so a
  later deployment does not depend on the old alias being hosted.
- The waiting-worker activation barrier accepts the concrete Worker received by
  the `installed` state event. This closes the browser ordering gap where
  `registration.waiting` was still null and a one-shot activation request was
  lost. Strict URL, embedded build, cache, complete-shell, controller, and
  reload-marker checks remain in force.
- The repair barrier is attached before its explicit update check. Waiting
  activation is filtered by target script path, with one event-driven follow-up
  after an incumbent transition and one bounded next-task handoff. At most
  three activation posts are issued per Worker; reconciliation/reload is held
  while the repair transaction remains in flight. No unbounded polling or
  fixed-delay retry is used.
- Normal steady-state registration remains `sw.js?build=<current>`. The alias
  is generated by Vite and is used only for forced static-host identity repair.

## Plan requirements covered

- D-047 / M7D PWA update, reload, offline, and save-stability lifecycle
  contract, with root and nested Pages scopes isolated.
- D-090–D-092 strict identity/cache validation and fail-closed incomplete-shell
  handling. No `plan.md` or immutable verification report edits.
- Existing M7C/M7A navigation and M7B parked commercial boundary retained.

## Verifier findings targeted

- `V-158-001`: added bounded installed-worker activation, path filtering, and
  canonical restoration for the intermittent activated/waiting and mixed
  URL/Worker/cache convergence race under root load; independent verification
  remains required because the latest retained fixture is intermittent.
- `V-157-001`: retained Pages stale-worker identity uses the same deterministic
  barrier and A→B→C alias-removal fixture; independent verification remains
  required.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint -- --no-warn-ignored
npm run typecheck -- --pretty false
node scripts/validate-verification-catalog.mjs
E2E_PORT=5028 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/verifier-round-028.spec.ts --grep "already-open root client" \
  --repeat-each=20 --reporter=line
E2E_PORT=5029 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/verifier-round-027.spec.ts tests/e2e/verifier-round-028.spec.ts \
  tests/e2e/verifier-round-029.spec.ts --repeat-each=3 --reporter=line
E2E_PORT=5030 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/pwa-update.spec.ts --reporter=line
VERIFY_EVIDENCE_DIR=.cache/verification/round-159-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5031 \
  ./scripts/verify --profile=development
```

Focused evidence before the final gate: historical root stale-worker stress
20/20, retained PWA rounds 027–029 18/18, full PWA update/recovery suite 23/23,
format/typecheck, and `git diff --check` passed. The focused Round-029 fixture
now also exercises A→B→C, with the B repair alias absent from the C deployment;
the latest repeat was 3/5, with two intermittent mixed-controller failures.

## Important architectural decisions

- The repair alias is byte-distinct only to defeat the browser's
  byte-identical update short-circuit. It uses the same validated Worker body,
  scope, cache namespace, and shell manifest as `sw.js`.
- The installed Worker object is an event payload, not a polling target. It is
  accepted only while installed, with the expected script URL and embedded
  build/cache response. The existing serialized promise remains the sole
  reconciliation transaction; the only follow-up is bounded to the incumbent
  Worker's `activated` event or the one registration-slot ordering handoff.

## Known limitations and risks

- The final canonical development gate was run before the last lifecycle
  barrier/alias delta and is stale for this candidate; it reached root
  browser-PWA `420/433` before failing the then-existing Pages activation race.
  The fresh independent verifier must rerun the canonical gate. M7B
  WebKit/native/performance evidence remains explicitly parked under D-044.
- No publish/deployment was performed.

## Checks not run

- No independent Verifier round or release/deployment lane was performed by
  this role.

## Final evidence

- Root stale-worker stress 20/20 (historical pre-delta evidence).
- Retained PWA lifecycle 18/18 and PWA update/recovery 23/23 (historical
  pre-delta evidence).
- Round-029 nested-scope A→B→C repair, with B alias absent on C, latest repeat
  3/5; two intermittent failures remain for independent diagnosis.
- Candidate commit returned after clean-status verification.

# Candidate handoff — Round 157 opportunity/PWA repair

Implementation base: `f6d65c5ae319ec90a2c630b50c15c1cd3ec7a1c3`. Candidate SHA
is returned separately after commit. Development candidate only; no independent
verifier verdict, publication, or deployment claim.

## Implemented behavior summary

- Repaired `V-156-001`: schema-7 saves missing or carrying a malformed
  opportunity rail receive a persisted progress baseline derived from the
  migrated run. Recognition-only Hype/Fear unlock is anticipated for the
  baseline without mutating narrative state, so the first passive quantum
  cannot create an offer from old progress.
- Repaired `V-156-002`: authored opportunities no longer directly mutate
  private-evaluation coverage outside its coherent evidence invariant. All
  twenty visible choices (ten templates × primary/alternative) now resolve
  through the Worker, apply at least one stated consequence except the
  intentional safe no-change power alternative, clear the offer, append a
  resolution, and expose the actual warning/knowledge labels where applicable.
- Repaired retained PWA identity failures in rounds 027/028: static-host
  A-query/B-body transitions explicitly re-run the matching versioned worker
  update after identity re-registration. The strict worker build/cache checks
  remain unchanged; nested Pages isolation still passes round 029. The final
  post-repair retained matrix is deterministic across 18/18 repeated tests.

## Plan requirements covered

- Resolves `V-156-001` and `V-156-002` under `M7D-OPPORTUNITIES-001` / D-089,
  preserving authoritative Worker resolution, durable receipts, offline
  exclusion, portrait UI, and bounded migration behavior.
- Retains the M7D save-stability and M7C/M7A regression boundaries and repairs
  the retained PWA identity lane without editing `plan.md` or immutable
  verifier reports. D-090 records the migration/evidence/PWA decisions.

## Verifier findings resolved

- `V-156-001`: migration baseline now blocks an idle first tick from spawning
  an offer; normal, malformed, and reload/offline lifecycle probes cover it.
- `V-156-002`: all-ten/all-twenty matrix test proves every visible choice has
  a durable resolution and applied consequence; evaluation warnings and
  research knowledge use coherent existing state fields.
- Retained PWA identity failures: focused rounds 027/028/029 pass 18/18 with
  `--repeat-each=3`, after the final repair simplification.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
node scripts/validate-verification-catalog.mjs
npx vitest run --coverage=false src/simulation/opportunities.test.ts src/simulation/verifier-round-156-opportunities.test.ts
E2E_PORT=4988 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/verifier-round-027.spec.ts tests/e2e/verifier-round-028.spec.ts \
  tests/e2e/verifier-round-029.spec.ts --repeat-each=3 --reporter=line
E2E_PORT=4990 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/round-156-opportunities.spec.ts \
  tests/e2e/verifier-round-156-opportunities-adversarial.spec.ts --reporter=line
VERIFY_EVIDENCE_DIR=.cache/verification/round-157-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4986 \
  ./scripts/verify --profile=development
```

Focused evidence: authored opportunity/verifier unit lane 32/32; focused
opportunity browser lane 5/5; retained PWA rounds 027–029 18/18 over three
repetitions; format/lint/typecheck and `git diff --check` passed. Final
screenshots from the prior opportunity slice remain under
`output/playwright/round-156/`.

## Important architectural decisions

- Migration baselining is a restore-boundary operation only. It does not
  advance time, resolve narratives, or alter the saved Hype/Fear state.
- Opportunity choices retain canonical offer validation and existing
  `isEvaluationStateValid` semantics. Evidence-changing prose was replaced by
  coherent warning/knowledge/reputation/resource consequences rather than
  weakening the private-evaluation invariant.
- PWA identity repair remains event-driven and fail-closed. It explicitly
  updates the matching versioned registration before controller reconciliation;
  incomplete shells are still rejected by the service worker.

## Known limitations and risks

- The D-044 development gate ran before the final PWA repair simplification:
  catalog/setup/format/lint/typecheck, 90 files/486 unit tests, balance lanes,
  build, and production audit passed; root-browser reached 432/433. The one
  failure was retained Round-028 Pages identity convergence. The focused
  post-gate matrix above covers the executable delta; an independent verifier
  must run the full gate on the committed candidate. M7B WebKit/native/
  performance evidence remains parked under D-044.
- The safe `power-window` alternative deliberately records a receipt without a
  resource delta; it is the explicit no-commitment route.
- No publish/deployment was performed.

## Checks not run

- The final canonical gate is stale after the post-gate PWA repair
  simplification and was not rerun in this implementer turn (one final-gate
  limit). Evidence is retained in
  `.cache/verification/round-157-final/{summary.txt,root-browser-pwa.log}`;
  the independent verifier must rerun it from the committed candidate.
- No independent Verifier round or release/deployment lane was performed.

## Final evidence

- `output/playwright/round-156/offer-used-gpu-open-320.png`
- `output/playwright/round-156/offer-used-gpu-receipt-393.png`
- Candidate commit: returned separately after clean-status verification.

# Candidate handoff — Round 158 PWA identity lifecycle repair

Implementation base: `19057d846a289475eac358365ecc6ec06d133bae`. Development
candidate only; no independent verifier verdict, publication, or deployment.

## Implemented behavior summary

- Serialized stale-worker identity repair by build ID. Concurrent reconciliation
  joins one promise instead of launching overlapping registration/update jobs.
- Added an event-driven active-worker barrier. The repair observes registration,
  worker state, and controller transitions; it resolves only after the active
  Worker URL, embedded build ID, and cache identity all agree.
- Verified waiting-worker activation uses the expected repair build, then runs
  one explicit follow-up `registration.update()` before the lifecycle barrier.
  Failure/timeout remains fail-closed; no mixed identity reload occurs.
- Added a retained Round-028 fixture lifecycle barrier so deployment B starts
  only after the initial A controller is activated, identity-verified, and
  network-idle. Final A-to-B assertions remain unchanged.

## Plan requirements covered

- D-047 / M7D stale-worker URL, Worker response, cache identity, reload-marker,
  and offline lifecycle contract.
- D-008 and D-090 strict identity/cache validation and no reload from a partial
  or mixed shell.
- D-044 retained root browser/PWA and Pages/offline lanes.

## Verifier findings resolved

- `V-157-001`: removed the intermittent Pages stale-worker identity timeout in
  the repaired candidate's canonical development gate; the final root browser
  lane completed 433/433 and Pages/offline completed 2/2.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint -- --no-warn-ignored
npm run typecheck -- --pretty false
E2E_PORT=5007 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/verifier-round-027.spec.ts \
  tests/e2e/verifier-round-028.spec.ts tests/e2e/verifier-round-029.spec.ts \
  --repeat-each=3 --reporter=line
E2E_PORT=5006 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts \
  --grep "already-open pages client" --repeat-each=60 --reporter=line
E2E_PORT=4995 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/verifier-round-029.spec.ts \
  --repeat-each=20 --reporter=line
VERIFY_EVIDENCE_DIR=.cache/verification/round-158-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5008 \
  ./scripts/verify --profile=development
```

## Important architectural decisions

- Reconciliation remains event-driven; no sleeps, polling loops, retries, or
  relaxed identity assertions were introduced.
- Existing complete-shell validation, session reload marker, Worker authority,
  and offline behavior remain the gates for navigation.
- The Round-028 stabilization is test fixture ordering only; it does not weaken
  the final A/B identity checks.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044 and
  were not run by this development profile.
- The browser runtime and static-host service-worker semantics remain a risk
  boundary; future changes must preserve the serialized barrier contract.
- No publish/deployment performed by this role.

## Checks not run

- Independent Verifier round and release publication/deployment are not run by
  this role.
- Full-release M7B profile was not run because it is explicitly parked under
  D-044.

## Final evidence

- Focused format, lint, typecheck: passed.
- Focused retained PWA matrix: 18/18 passed.
- Pages stale-worker stress: 60/60 passed.
- Nested-scope stale-URL stress: 20/20 passed.
- Final D-044 development gate: catalog/setup/format/lint/typecheck passed;
  unit 90 files / 486 tests passed; all balance sweeps passed; build passed;
  production audit reported 0 vulnerabilities; root browser-PWA 433/433;
  Pages/offline 2/2; M7B reported `blocked (parked under D-044)` as expected.
- Canonical evidence directory: `.cache/verification/round-158-final`.
- Candidate commit: returned separately after clean-status verification.

# Candidate handoff — Round 150 Career strategy outcome board

Implementation base: `031bc4005434c9c497b7a456ee43856c7f58db01`. Candidate SHA
is returned separately after commit. Development candidate only; no independent
verifier verdict or release/deployment claim.

## Implemented behavior summary

- Repaired V-149-001's strategy Info disclosure target; Info, choices, Load
  tonight, and Close remain at least 44 CSS pixels at supported portraits.
- Reworked the existing strategy overlay into an outcome board: larger cash and
  configured-cost values, a catalog-backed cash/Cup/Deskflow/service meter
  against the relevant milestone, concise route-choice outcome hints, and
  per-night cumulative cash/cost rows.
- Removed the repeated inner strategy title. Route tradeoffs and lifecycle
  prose now live in the existing Info disclosure. Goal runway remains visible
  in the overlay with its target and projected funding state.
- At 200% text, essential choice names, allocation, outcome, and goal values
  wrap vertically instead of ellipsizing or overflowing right. Night rows
  stack to preserve all values; the overlay and body retain no inner scroll.
- Added Round-150 browser coverage for 320/393 large text, Cup branch bars,
  goal and Info coverage, no-overflow geometry, Load-to-editor handoff, and a
  real manual evening followed by recomputed live-state planning.

## Plan requirements covered

- Resolves `V-149-001` against plan §20.2/§20.4, D-082, and D-083. The
  immutable Round-149 report remains unchanged; `catalog.json` now routes the
  finding and keeps it active pending independent PASS evidence.
- Preserves D-010/D-019/D-021: projection-only preview, explicit Load tonight,
  Run scheduled evening as the sole Worker transaction, no save/route/purchase/
  release side effect, and no new page/tab/scroll surface.
- Preserves D-081 personal-goal preference and the existing Career pager,
  schedule draft, reload/offline, navigation, and exact route accounting.

## Verifier findings resolved

- `V-149-001`: production repair implemented; focused verifier and Round-150
  probes pass. Independent verifier must evaluate the committed candidate.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
node scripts/validate-verification-catalog.mjs
npx vitest run --coverage=false src/ui/careerStrategies.test.ts src/ui/careerView.test.tsx
E2E_PORT=4919 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-149-career-strategies.spec.ts \
  tests/e2e/verifier-round-149-adversarial.spec.ts \
  tests/e2e/round-150-career-strategies.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-150-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4920 \
  ./scripts/verify --profile=development
```

Focused evidence after the final label alignment: 12/12 unit/UI, 8/8 Career
browser/verifier tests, typecheck/lint/format, catalog validation, and
`git diff --check` passed. Captures are under
`output/playwright/round-150/` (320/393 large text, Cup, goal, and Info).

## Important architectural decisions

- No engine or Worker behavior changed in Round 150. Bars consume the existing
  `projectCareerStrategy` clone projection and current Career milestone values.
- The large-text layout is scoped to the existing strategy panel/overlay. It
  uses wrapping/stacked rows and short labels, not a second scroll rail or a
  hidden action. Info remains the prose disclosure and its visible summary is
  a 44px target.
- Loading still invokes only the established four-route App-session draft
  callback. The lifecycle test executes the loaded schedule manually, then
  reopens the overlay to prove the next projection reads live progress.

## Known limitations and risks

- Projections remain expected-value guidance and can diverge after later
  purchases, evaluation, release, or route outcomes. Preference remains
  browser-local and advisory.
- One final development gate was run at
  `.cache/verification/round-150-final`: catalog/setup/format/lint/typecheck,
  86 unit files/442 tests, all balance lanes, build, and audit passed; root
  browser reached 414/416. The two failures were the historical V-029 PWA
  nested-shell identity race and a now-repaired verifier text expectation for
  `Configured cost`; focused 8/8 Career probes pass after that alignment.
  Canonical evidence is therefore not an acceptance claim; independent
  verification should rerun it on the final commit.
- Full-release M7B WebKit/native/performance lanes and deployment were not run.

## Checks not run

- No second canonical `./scripts/verify` run after the final one-line
  `Configured cost` label alignment, per the one-final-gate protocol. The
  focused Career regression and verifier probes were rerun successfully.
- No publish/deployment performed.

## Final evidence

- Ignored captures: `output/playwright/round-150/strategy-320-large.png`,
  `strategy-393-large.png`, `strategy-320-cup-large.png`,
  `strategy-393-cup-large.png`, `strategy-320-goal-info.png`, and
  `strategy-393-goal-info.png`.
- Canonical evidence: `.cache/verification/round-150-final` (development
  lane, root-browser result described above; not independent acceptance).
- Candidate commit: returned separately after clean-status verification.

# Candidate handoff — Round 156 dynamic opportunities

Implementation base: `fc8e13f9690320604d5acdc09c0e465853048371`. Candidate SHA
is returned separately after commit. Development candidate only; no independent
verifier verdict, publication, or deployment claim.

## Implemented behavior summary

- Added ten authored, playable dynamic opportunities: urgent client, rival Cup,
  Deskflow popularity/support, discounted used GPU, research lead, creator
  review, reliability audit, power window, maintainer request, and benchmark
  anomaly. Each has two contrasting choices, numeric stakes, contextual Info,
  and a safe Hold for later action.
- Offers are one optional header dock in the normal shell. The dock has local
  cel-shaded navy/gold SVG scene art per opportunity, no modal/new tab/external
  notification, 44px controls, an immediate receipt, and the existing ledger
  record. It remains usable at 320/393px with no horizontal overflow.
- The Worker/engine owns eligibility, selection, validation, consequences,
  ledger, persistence, and reset. Opportunities survive absence/reload/defer,
  never expire or resolve offline, and resolve only with explicit player
  choice. Hardware deals record ownership only; equip/install is still explicit.
- Content variants differ for genuinely new browser runs while remaining
  persisted/restorable. The variant never touches `rngState`, so existing job
  settlement RNG remains unchanged. Meaningful-progress markers, recent IDs,
  and cooldown prevent idle/pass farming and immediate repeats.

## Plan requirements covered

- Owner-approved dynamic opportunity slice; plan §§6, 7, 18, 19, 20, 22, 23,
  24, 27, and 34: observe/modify/run/interpret decisions, Career/reputation
  shaping, authored visual hierarchy, authoritative Worker state, deterministic
  replay, offline safety, and bounded meaningful consequences.
- D-044 development gate remains the canonical independent verification lane;
  no `plan.md` or immutable report was edited. D-089 records the product and
  compatibility contract for this slice.

## Verifier findings resolved

- No unresolved FAIL finding was present at the supplied Round-155 PASS base.
  Independent verification must evaluate this exact candidate SHA.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npx vitest run --coverage=false src/simulation/opportunities.test.ts
E2E_PORT=4175 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-156-opportunities.spec.ts
```

Focused evidence: typecheck passed; dynamic opportunity unit suite 9/9 passed;
Round-156 browser suite 3/3 passed at 393/320px, including organic Jobs
discovery, offer choice, receipt, reload/resume, local persistence, local
illustration, and horizontal overflow checks. The existing portrait pipeline
also passed 11/11 after the final dock-label alignment. Final captures are in
`output/playwright/round-156/`; the receipt capture shows the selected choice
and stakes in a readable compact banner rather than an icon-only status.

## Important architectural decisions

- `SimulationState.opportunities` is a schema-7 field with bounded structural
  validation and migration defaults; schema 3–6 migrations inherit an empty
  rail. The browser supplies a random content variant only when no save exists;
  the engine keeps the simulation RNG rail deterministic.
- `RESOLVE_OPPORTUNITY` validates offer ID, canonical authored content,
  affordability, ownership, and current state before mutation. Failed/stale,
  unaffordable, malformed, duplicate, or ended-run choices do not spend or
  award resources. Deferred offers remain pending and are never touched by
  offline automation.
- Repeated-event gating uses a persisted meaningful-progress hash plus recent
  opportunity IDs and a cooldown. The offer itself cannot change that marker
  into a second idle offer after resolution.

## Known limitations and risks

- Offer content and local art are authored for the current content version;
  future content edits need to preserve the canonical ID/options contract or
  intentionally migrate existing pending offers.
- The header drawer intentionally overlays the current deck when open to keep
  the no-new-scroll contract. Its closed state is now a 44px beacon and its
  primary action uses navy text on gold; independent browser review should
  still check hit-testing alongside existing Build/Jobs controls at 200% text.
- Full-release M7B/WebKit/native/performance lanes and publication are not run
  by this role.

## Checks not run

- The final development gate was run before the last closed-dock/contrast/aria
  delta with
  `VERIFY_EVIDENCE_DIR=.cache/verification/round-156-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4978 ./scripts/verify --profile=development`.
  Setup, formatting, lint, typecheck, unit (89 files/463 tests), balance,
  build, and audit passed. The root browser lane reached 416/431 before
  stopping on 15 failures, chiefly full-width opportunity-dock hit-testing
  plus existing race probes; it did not reach Pages/offline. That result is
  stale because the dock/contrast/label fixes landed afterward, so the
  canonical gate was not rerun under the one-gate role constraint.
- No independent Verifier round, publication, or deployment was performed.

## Final evidence

- `output/playwright/round-156/offer-used-gpu-393.png`
- `output/playwright/round-156/offer-used-gpu-receipt-393.png`
- `output/playwright/round-156/offer-used-gpu-open-320.png`
- Candidate commit: returned separately after clean-status verification.

# Candidate handoff — Round 155 status-fixture race repair

Implementation base: `d099cab5b2f4d9e8803157c76e9665163fac76c4`. Candidate SHA
is returned separately after commit. Development candidate only; no independent
verifier verdict, push, publication, or deployment claim.

## Implemented behavior summary

- Isolated the queued, running, and paused Round-137 status fixtures in their
  own Playwright browser contexts. Each context has an independent localStorage
  and Worker lifecycle; auxiliary contexts are closed in `finally` blocks.
- Kept every existing queued/running/paused phase, meter-label, paused-copy,
  and paused-attribute assertion unchanged. Production runtime, passive ticking,
  persistence, save format, and status rendering are untouched.

## Plan requirements covered

- V-154-001 / D-044: the aggregate browser lane no longer lets one seeded
  fixture's periodic Worker persistence overwrite a later fixture's save.
- D-073 and the retained M7C lifecycle boundary: queued, active, and paused
  status remain truthful; mapped reload/pause/reduced-motion probes stay intact.
- Repository browser testability: deterministic loopback/base URL, pinned
  browser cache, and cleanup remain explicit in the focused command.

## Verifier findings resolved

- `V-154-001`: hosted run `50352655602`, job `155333715725`, failed at
  `tests/e2e/round-137-status.spec.ts:54` because the paused fixture restored as
  `queued`. Root cause was shared BrowserContext/localStorage: the first queued
  page's 500ms Worker tick continued persisting while the later paused page was
  being seeded. Separate contexts remove that race without changing runtime.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint -- --no-warn-ignored
npm run typecheck -- --pretty false
E2E_PORT=4972 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-137-status.spec.ts \
  --repeat-each=20 --reporter=line
E2E_PORT=4973 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-137-status.spec.ts \
  tests/e2e/verifier-round-137-adversarial.spec.ts \
  tests/e2e/verifier-round-136-independent.spec.ts --reporter=line
VERIFY_EVIDENCE_DIR=.cache/verification/round-155-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4974 \
  ./scripts/verify --profile=development
```

Focused evidence: repeated Round-137 status 20/20; mapped status/expanded
lifecycle 6/6; lint and typecheck passed. The D-044 development gate reached
unit 88 files/454 tests, all balance lanes, build, and production audit; its
root browser lane reached 426/427 before an unrelated existing
`verifier-round-145-adversarial.spec.ts:74` return-briefing reload race stopped
the gate. Pages was not reached by that failed canonical invocation. This
failure is retained as stale canonical evidence, not silently waived.

## Important architectural decisions

- Test harness isolation only; no production Worker, engine, save, persistence,
  clock, command, status, or UI implementation change.
- Separate contexts are the least-surprising lifecycle boundary for independent
  seeded saves; sharing a context would intentionally couple durable storage.

## Known limitations and risks

- The candidate's own Round-137 seam is focused-verified and passed in the
  aggregate hosted reproduction shape, but the development gate still has the
  separate Round-145 aggregate failure described above.
- Full-release M7B WebKit/native/performance lanes and publication are not run
  by this role.

## Checks not run

- Fresh independent Verifier round, deployment/publication, and full-release M7B
  lanes are not run by this role.
- Canonical Pages/offline step was not reached because root browser stopped at
  the unrelated Round-145 failure; no Pages result is claimed for this SHA.

## Final evidence

- Candidate source change: `tests/e2e/round-137-status.spec.ts`; decisions and
  this handoff document updated. No unrelated production changes.
- Focused status evidence: 20/20 repeated plus 6/6 mapped lifecycle checks.
- Canonical development evidence: FAIL at 426/427 root browser tests because
  of Round-145; no acceptance claim.
- Candidate commit: returned separately after clean-status verification.

# Candidate handoff — Round 152 Career specialization presentation repair

Implementation base: 74357af2f913b27ecaf5436cc3c9462cb6ca7bc0. Candidate SHA
is returned separately after the final commit. Development candidate only; no
independent verifier verdict or release/deployment claim.

## Implemented behavior summary

- Kept the Career specialization chooser inside its existing fixed surface and
  removed the repeated inner heading.
- Replaced narrow-width full route names with short visual labels (`Client`,
  `Cup`, `Studio`) plus the existing route glyphs. Full names/effects remain in
  titles and visually-hidden accessible text; compact labels keep the
  quantitative comparison legible without mid-word wrapping.
- Restored the Info disclosure at 320px and 393px, both at normal and 200%
  text. The open copy, confirmation, cancel, and Info hit targets stay inside
  the viewport without an inner scroll surface. Narrow confirmation/cancel
  actions share a row while retaining 44px targets.
- Added an explicit `Permanent this run` cue before commit, while cancel keeps
  the neutral generalist boundary. No engine, save, command, or balance
  semantics changed in this presentation repair.
- Added responsive regression coverage and captures:
  `tests/e2e/round-152-specialization.spec.ts` and
  `output/playwright/round-152/selected-393.png`,
  `output/playwright/round-152/info-320-large.png`.

## Plan requirements covered

- Resolved V-151-001: Info is visible, openable, and non-overlapping at
  supported 320/393 portrait widths and 200% text.
- Preserved the Round-151 optional permanent specialization behavior,
  quantitative comparison, neutral cancel path, existing accessibility
  metadata, and fixed-deck/no-scroll boundary.
- Kept existing navy/gold styling and meaningful route glyphs; no new tab,
  scroll rail, or automatic specialization choice.

## Verifier findings resolved

- V-151-001 from `.agent/verification/round-151.md`: large-text CSS no longer
  hides `.career-specialization-info`; added layout, viewport, hit-testing,
  and no-inner-scroll regression assertions.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npx prettier --write src/simulation/careerSpecializations.ts src/ui/App.tsx src/ui/styles.css
npm run format:check
npm run lint
npm run typecheck
npx vitest run --coverage=false src/simulation/careerSpecializations.test.ts \
  src/simulation/verifierRound151.test.ts
E2E_PORT=4956 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-152-specialization.spec.ts \
  tests/e2e/verifier-round-151-adversarial.spec.ts \
  tests/e2e/round-151-specialization.spec.ts \
  tests/e2e/round-150-career-strategies.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-152-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4956 \
  ./scripts/verify --profile=development
E2E_PORT=4957 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/pwa-update.spec.ts \
  tests/e2e/verifier-round-028.spec.ts
```

Focused executable checks passed: typecheck, lint, focused unit 12/12,
Round-152 2/2, Round-151 verifier 2/2, Round-151 2/2, and Round-150 2/2.
The two PWA suites isolated after the canonical attempt passed 25/25.

## Important architectural decisions

- D-085 keeps the chooser visual and open: short names and compact deltas are
  presentation-only, while full route/effect prose remains available through
  title and hidden accessible text.
- Info remains a native disclosure in the existing overlay. Its short forecast
  copy preserves the actionable surface at 200% without hiding the disclosure.
- The permanent cue is rendered in the selected preview before the existing
  guarded commit command; cancel and all engine/save behavior remain unchanged.

## Known limitations and risks

- The single final development gate reached root-browser-pwa after 408 passed,
  then two unrelated PWA update/worker-identity tests timed out and 12 later
  tests did not run. Evidence: `.cache/verification/round-152-final`.
- Those two PWA tests passed in isolation immediately afterward (25/25), which
  indicates a service-worker timing race rather than a specialization failure;
  the canonical gate remains recorded as non-zero and is not being relabeled.
- Full-release M7B WebKit/native/performance lanes and deployment are not run.

## Checks not run

- No independent Verifier round or deployment was performed by this role.
- The development-only M7B commercial gate and Pages offline tail did not run
  because the canonical command stopped at root-browser-pwa after its two
  timeouts; the isolated PWA rerun did not replace that canonical result.

## Final evidence

- `output/playwright/round-152/selected-393.png`
- `output/playwright/round-152/info-320-large.png`
- Canonical development evidence: `.cache/verification/round-152-final`.
- Candidate commit: returned separately after clean-status verification.

# Candidate handoff — Round 149 three-night Career strategy arc

Implementation base: `a12ac0edd435e31174664aee30e133e44b1810c5`. Candidate SHA
is returned separately after commit. Development candidate only; no independent
verifier verdict or release/deployment claim.

## Implemented behavior summary

- Added three compact Career strategy presets: Cash sprint, Cup push, and
  Deskflow build. Each has a distinct three-evening allocation and measurable
  cash/progress tradeoff. Deskflow switches to 1h freelance + 2h product + 1h
  maintenance after release so revenue and service debt remain visible.
- Added `projectCareerPlan`, a pure engine projection that applies each manual
  evening to a cloned prior state. It carries cumulative configured cost, cash,
  unpaid cost, Cup progress, Deskflow build/revenue, maintenance debt, and
  constraints without Worker commands, ledger writes, schedule changes, or
  replayed progress.
- Added a compact contextual overlay opened from the existing Career funding
  header with visual preset comparison, three-night rows, cumulative results,
  milestone/blocked reason, and the selected personal-goal savings link. The
  overlay is explicit and dismissible; the underlying Submit Cup / Release
  Deskflow controls remain reachable and unclipped when it is closed. Choice
  is persisted only as `goldilocks-career-strategy-v1`; Load tonight is the
  explicit replacement boundary for the App-session editable draft. Run
  scheduled evening remains unchanged.
- Added portrait/text-scale CSS and Playwright coverage. The panel stays within
  the existing Career pager, uses existing SVG glyphs/nav, and adds no tab,
  command, save field, route, or inner scroll surface.

## Plan requirements covered

- Existing Career route accounting and D-010/D-019/D-021 presentation-only
  strategy boundary; no new simulation mechanic or automatic action.
- Three-night manual planning with sequential engine projections, cumulative
  costs/cash/progress, explicit constraints, post-release support tradeoff,
  personal-goal connection, explicit draft load, and reload/offline safety.
- Fixed Career navigation and hit areas at 320px, 393px, desktop, and 200%
  text. Existing Career schedule, save, Worker, offline, submission, release,
  and purchase behavior remains authoritative. `plan.md` and immutable reports
  untouched.

## Verifier findings resolved

- No unresolved verifier finding was present at the supplied Round 148 PASS
  base. Independent verification must evaluate this exact candidate SHA.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npx vitest run --coverage=false src/ui/careerStrategies.test.ts src/ui/careerView.test.tsx
E2E_PORT=4919 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-149-career-strategies.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-149-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4920 \
  ./scripts/verify --profile=development
```

Focused unit/UI evidence: 12/12 passed. Focused Playwright evidence: 2/2
passed, including 393px branch/reload/draft persistence, 320px controls,
200% text, no horizontal overflow, and screenshots under
`output/playwright/round-149/`. The post-fix fixed-deck probes also passed
10/10 (4 surface-sweep cases and 4 retained 32px Career deck cases, alongside
the 2/2 Round-149 suite).

## Important architectural decisions

- `projectCareerPlan` reuses the existing private `projectCareerRouteFromState`
  accounting through a private evening-with-state helper. Projection clones
  carry forward route state only inside the returned value; the source state is
  never mutated and no command is emitted.
- Strategy choice is a UI preference, not simulation state. Replanning changes
  only the selected preview. Explicit Load tonight writes the existing draft
  through the established route-hour callback; reload restores the Worker
  schedule and does not restore an unsent draft.
- The strategy card opens from the existing Career progress disclosure in a
  fixed contextual overlay; pager count/navigation and the closed funding page
  remain unchanged. Full explanation is behind the compact Info disclosure;
  normal, portrait, and 200% layouts use scoped navy/gold rules.

## Known limitations and risks

- Projections are configuration-derived expected outcomes. Later manual
  evenings can differ after purchases, model changes, evaluation, release, or
  real route outcomes; the card intentionally labels them Preview.
- A selected strategy preference is browser-local and advisory; clearing site
  storage resets it to Cash and does not touch the simulation save.
- Full-release commercial, WebKit/native, physical-performance, memory,
  battery, and thermal lanes remain parked under D-044. No publish/deployment
  performed by this candidate.

## Checks not run

- The one canonical D-044 development attempt was run at
  `.cache/verification/round-149-final` before the overlay repair. Setup,
  format, lint, typecheck, 86 Vitest files / 442 tests, all balance lanes,
  build, and production audit passed; root-browser-PWA reached 403 passed but
  stopped with seven failures: one Hype/Fear lifecycle failure and six Career
  fixed-deck failures caused by the pre-fix strategy card pushing Submit/Release
  below the nav. The overlay repair was then checked by the focused 2/2
  Round-149 suite and 10/10 fixed-deck probes. Do not treat the pre-fix
  canonical result as acceptance; the independent verifier should run the
  canonical gate on this exact candidate.
- Full-release profile and deployment are intentionally not run. Parent asked
  not to rerun the canonical gate in this role turn after the focused repair.

## Final evidence

- Ignored captures: `output/playwright/round-149/strategy-cup-393.png`,
  `strategy-320.png`, `strategy-320-text-200.png`, plus the live 393 capture.
- Canonical evidence directory: `.cache/verification/round-149-final` (pre-fix
  run; not a final acceptance result).
- Candidate commit: returned separately after the final gate and clean-status
  check.

# Candidate handoff — Round 148 compact goal/focus deck repair

Implementation base: `aa2b8e5c23cac7239066d6ec94147a727b06d5b6`. Candidate SHA
is returned separately after commit. Development candidate only; no independent
verifier verdict or release/deployment claim.

## Implemented behavior summary

- Repaired V-147-001: the D-050 investment-focus surface now uses a compact
  header with the native personal-goal selector and bounded summary. Cards use
  short status, price, change, funding, tradeoff, and next-action metrics;
  long catalog explanations remain available as title details/info surfaces.
- Kept the established Upgrades deck at exactly five pager positions and kept
  all D-050 actions, the selected goal, and the fixed navigation above the
  navigation boundary at 320px, 393px, and enlarged text. The selected goal is
  visible without a stacked duplicate title/status block.
- Applied the same bounded header treatment to the early onboarding
  recommendation. Redundant empty helper copy is hidden only in that compact
  onboarding layout so Compare/Buy actions remain reachable above fixed nav.
- Preserved UI-only goal selection/change/clear, catalog projections, real
  task/speed ETA, locked prices, offline preview, no-spend behavior, and
  Build/Jobs/return target reuse. No plan, economy, save-schema, or pager
  changes.

## Plan requirements covered

- D-050 investment-focus visibility/usability, fixed five-position Upgrades
  deck, preserved initial focus, 44px controls, and no hidden/clipped actions.
- D-081 personal-goal selection/change/clear, compact benefit/tradeoff,
  active ETA and persistence contracts inherited from the prior route.
- 320/393 portrait, desktop, 200% text, malformed-storage recovery, reload,
  offline return, and selected-goal deck coverage.
- `plan.md` and immutable verifier reports remain untouched. The verification
  catalog now maps V-147-001 to this candidate's focused regression evidence.

## Verifier findings resolved

- V-147-001: compacted the D-050 focus/header and onboarding surfaces so every
  goal and investment action remains usable above fixed navigation. Finding
  remains active pending a fresh independent verifier report.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npx vitest run --coverage=false src/ui/personalGoals.test.ts src/ui/investmentFocus.test.ts src/ui/firstSessionPresentation.test.ts
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/round-146-personal-goals.spec.ts \
  tests/e2e/verifier-round-147-personal-goal-boundaries.spec.ts \
  tests/e2e/verifier-round-133-independent.spec.ts \
  tests/e2e/round-148-upgrades-focus-deck.spec.ts \
  tests/e2e/investment-focus.spec.ts
node scripts/validate-verification-catalog.mjs
VERIFY_EVIDENCE_DIR=.cache/verification/round-148-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" \
  ./scripts/verify --profile=development
```

Focused browser evidence after the final layout repair: 14/14 selected-goal,
route, malformed-storage, reload/clear, offline, ETA, and D-050 tests passed;
the onboarding compact-surface regression passed 12/12 separately. Focused
static formatting passed after the final repair. The new deck test captures
ignored 320/393 normal and large-text screenshots under
`output/playwright/round-148/`.

The one permitted final development gate was run before the last onboarding
empty-helper CSS/prop repair. Catalog, setup, format, lint, typecheck, 85
Vitest files/438 tests, balance lanes, build, and production audit passed; the
root browser lane reached 407/408 with one `compact-surfaces.spec.ts` failure
at 320px. The repair was then checked by the focused 12/12 suite. Because an
executable change followed the final gate, the canonical gate is stale and the
independent verifier must rerun the exact command from this clean candidate.

## Important architectural decisions

- `PersonalGoalPanel` remains a presentation-only projection over the existing
  `personalGoals.ts` catalog. Compact header mode changes density and labels;
  existing UI preference persistence and selection callbacks remain unchanged.
- D-050 remains the owner of the goal selector after onboarding, while the
  existing recommendation owns it during onboarding. No new tab or nested pager
  was introduced; the native select is the bounded compact control.
- Compact metrics are derived from the same catalog/engine values as the full
  projections. `etaMinutes` remains engine simulation time and wall ETA still
  uses selected UI speed. No Worker command, economy event, save field, or
  schema changed.

## Known limitations and risks

- Forecasts remain expected-value projections; real RNG outcomes and later
  queue/rig changes can differ. Full explanations remain behind existing info
  surfaces/title details.
- Full-release commercial, WebKit/native, physical-performance, memory,
  battery, and thermal lanes remain parked under D-044.
- No deployment or publish performed by this candidate. Independent verifier
  must repeat the canonical gate because the last executable repair followed
  the development gate.

## Checks not run

- The final canonical gate was not rerun after the onboarding-only CSS/prop
  repair, by the one-final-gate-per-role rule. Its pre-repair 407/408 browser
  result is retained in `.cache/verification/round-148-final`.
- Full-release profile, deployment, and publish were not run; all remain out of
  scope.

## Final evidence

- Focused browser captures: ignored `output/playwright/round-146/`,
  `output/playwright/round-147/`, and `output/playwright/round-148/`.
- Canonical evidence directory: `.cache/verification/round-148-final` (ignored;
  pre-repair development gate, one browser failure documented above).
- Candidate commit: returned separately with the committed handoff.

# Candidate handoff — Round 143 deterministic PWA waiting-worker activation

Implementation base: `411d88a8f06a7e0ab62e4a69327e094d4c1599cf`. Candidate SHA
is returned after commit. Development candidate only; no independent verifier
verdict or release/deployment claim.

## Implemented behavior summary

- A complete candidate worker whose versioned URL names the current app build
  is verified through its embedded build/cache identity, then receives an
  explicit activation request if it remains `waiting` after installation.
- The service worker handles the activation request with `skipWaiting()`;
  activation remains event-driven, deduplicated per worker, and does not alter
  cache contents, save data, nested Pages ownership, or controller reload
  rules.
- Workers with stale/mismatched URL identity stay on the existing identity
  repair path. The current-build check prevents explicit activation from
  bypassing stale-host URL repair.
- Added a deterministic browser regression that suppresses the install-time
  `skipWaiting()` for a complete B shell and proves the verified waiting
  candidate still converges. Retained stale-URL, root/Pages isolation, offline
  shell, and failure/recovery coverage.

## Plan requirements covered

- Existing PWA atomic install/update, complete-shell validation, versioned
  identity, stale-host repair, nested Pages isolation, offline resume, and
  cache cleanup contracts remain covered.
- Worker/save/cache isolation and all simulation, accounting, navigation,
  presentation, and schema boundaries remain unchanged. `plan.md` and
  immutable verifier reports remain untouched.

## Verifier findings resolved

- Hosted run `50091642158` intermittently left a complete B worker in
  `registration.waiting` under Linux, causing timeouts at
  `pwa-update.spec.ts:580`, `pwa-update.spec.ts:839`,
  `verifier-round-028.spec.ts:217`, and `verifier-round-029.spec.ts:274`.
  The explicit, identity-checked activation path addresses that lifecycle
  seam without retries or relaxed assertions.
- No immutable unresolved FAIL was present at the Round 143 base; independent
  verification must evaluate this exact candidate SHA.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/pwa-update.spec.ts \
  tests/e2e/verifier-round-028.spec.ts \
  tests/e2e/verifier-round-029.spec.ts --reporter=line
VERIFY_EVIDENCE_DIR=.cache/verification/round-143-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" \
  ./scripts/verify --profile=development
```

Focused PWA evidence passed 26/26, including the deterministic held-waiting
candidate regression, stale-URL repair, nested Pages isolation, offline
resume, and candidate failure/recovery paths.

## Important architectural decisions

- Only a waiting worker with both a current versioned script URL and matching
  embedded build/cache identity may receive the explicit activation message.
- Stale URL workers are never explicitly activated by this repair; existing
  active-worker identity reconciliation remains authoritative and preserves
  nested-client `clients.claim()` behavior.
- Activation requests are sent once per worker object and are presentation/
  lifecycle-only; no save or simulation state is read or written.

## Known limitations and risks

- Full-release commercial, WebKit, native, physical-performance, memory,
  battery, and thermal lanes remain parked under D-044.
- Hosted Linux evidence must independently re-run the exact candidate because
  the triggering race was intermittent. No deployment or push performed.

## Checks not run

- Full-release profile not run; it remains parked under D-044.
- No deployment or push performed by this candidate.

The first in-sandbox development-gate attempt stopped at `balance` because
`tsx` could not create its local IPC pipe (`EPERM`). The exact gate was rerun
with the required local execution permission and completed successfully.

## Final evidence

- Focused artifacts: Playwright output under `test-results/` from the exact
  PWA/update family command above.
- Canonical evidence directory: `.cache/verification/round-143-final/`.
- `./scripts/verify --profile=development` exited 0: catalog valid (142
  immutable reports, 148 findings, 13 active requirements); setup, format,
  lint, typecheck; 83 Vitest files / 429 tests; all balance lanes; build;
  production audit (0 vulnerabilities); 383/383 root browser-PWA tests;
  and 2/2 Pages-offline tests. The parked D-044 commercial gate was recorded
  as blocked by the development profile, as designed.

# Candidate handoff — Round 142 durable offline recap acknowledgement

Implementation base: `ca22274a434d2f1a0d8d1d2133605fc9413775ba`. Candidate SHA
`bc14e0d406be105cc59b95d2f2eb200515c3dc79`. Development candidate only. No
independent verifier verdict or release/deployment claim.

## Round 142 change

- Repaired V-141-001. Unmatched offline-boundary recaps remain in a
  session-local pending map until their Worker request ID is covered by the
  successful durable acknowledgement watermark.
- A failed startup `localStorage` write keeps the in-memory result hidden. A
  later persisted Worker publication reveals it exactly once.
- Retained the Round 141 report-change and positive-hour guards, the normal
  registered transaction path, and all prior payout, upgrade, save, and
  offline behavior.

## Round 141 change

- Repaired the offline Career recap seam exposed by hosted verification. When
  Worker responses are delivered in one React batch, a completed offline
  evening can have a durable state boundary even if its transient UI registry
  entry was missed. The UI now recovers that recap from the exact boundary.
- The fallback requires a completed-evening increment, a positive applied-hour
  report, and a report change relative to the boundary's prior state. Reloads,
  unchanged reports, zero-hour applies, and scheduled evenings do not create a
  false offline recap.
- Retained the existing request-keyed transaction path and all existing
  persistence, accounting, Worker, and save behavior.

## Hosted finding addressed

- The hosted exact-candidate development run repeatedly failed
  `tests/e2e/verifier-round-058.spec.ts` while the durable save had
  `completedEvenings: 1` and `appliedHours: 0` after a later bounded apply.
  The visible `Latest evening result` recap was absent. The repair preserves
  the earlier four-hour recap across that later zero-hour response.
- The independent Round 141 verifier then found V-141-001 at startup when the
  save write failed. This candidate keeps that unmatched recap pending until
  persistence recovers.

## Implemented behavior summary

- Preserved the inherited art-first workshop, compact Build chrome, and
  tangible payout/upgrade feedback from the accepted Round 140 candidate.
- Repaired the Career offline recap seam. A Worker boundary that increments
  completed evenings and publishes a new positive-hour report can recover its
  recap even when the transient request registry missed the matching command.
- Kept the existing request-keyed transaction path for normal completions and
  retained exact route projection, evening number, and next decision data.
- Added a report-change guard so reloads, unchanged reports, zero-hour applies,
  and later scheduled evenings cannot manufacture an offline recap.
- Unmatched feedback now waits for `lastDurableRequestId` before becoming
  visible, matching the registered transaction acknowledgement boundary.

## Plan requirements covered

- D-072/D-073 art-first workshop presentation and compact live status remain
  covered by the inherited accepted candidate.
- D-074/D-075 payout, funding, placement, paid-cost, and compact settlement
  feedback remain covered by the inherited accepted candidate.
- D-076/D-077 durable Worker-boundary recovery and acknowledgement for offline
  Career recaps.
- M7C fixed-deck/no-scroll presentation at 320/393 and 200% text remains
  covered. M7D save, restore, Worker, offline, navigation, and simulation
  behavior remain unchanged. `plan.md` and immutable verifier reports remain
  untouched.

## Verifier findings resolved

- Round 139 findings V-139-001 and V-139-002 were already resolved by the
  accepted Round 140 candidate.
- V-141-001 is repaired by the durable pending-map acknowledgement boundary.
  Independent verification must evaluate this exact candidate SHA.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npx vitest run src/ui/careerFeedbackTransactions.test.ts \
  src/ui/progressFeedback.test.ts --coverage=false
E2E_PORT=4915 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/verifier-round-058.spec.ts \
  tests/e2e/verifier-round-059.spec.ts \
  tests/e2e/verifier-round-141-adversarial.spec.ts --reporter=line
VERIFY_EVIDENCE_DIR=.cache/verification/round-142-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4916 \
  ./scripts/verify --profile=development
```

Focused transition tests passed 7/7. The retained and independent offline recap
matrix passed 5/5, including failed startup persistence, retry, batched policy
change, zero-hour lifecycle, and durable recovery. The final development gate
passed catalog, setup, format, lint, typecheck, 83 unit files and 429 tests, all
balance lanes, build, production audit, 381/381 root browser-PWA tests, and
2/2 Pages-offline tests. Exit code 0.

## Important architectural decisions

- The offline fallback is presentation-only and consumes the exact Worker
  boundary already retained by `useSimulation`; it does not persist UI state.
- Unmatched feedback is pending until `lastDurableRequestId`, so the durable
  acknowledgement rule is shared by automatic and player-triggered actions.
- `offlineCareerCompletionProjection` rejects an unchanged report before
  projecting route economics. This prevents a scheduled evening after an old
  report from being mislabeled as offline work.
- The inherited local WebP workshop scenes, compact pictograms, settlement
  accounting, and explicit upgrade placement feedback remain unchanged.

## Known limitations and risks

- Full-release commercial, WebKit, native, and performance lanes remain parked
  under D-044.
- The hosted pre-repair run had historical PWA races plus the deterministic
  Round 058 recap failure. Round 141 also found the pre-acknowledgement startup
  leak. Round 142's canonical run is the acceptance gate for both.
- Full-release commercial, WebKit/native, physical-performance, memory,
  battery, and thermal lanes remain parked under D-044.

## Checks not run

- Full-release profile not run. It remains parked under D-044.
- No deployment or push performed by this candidate.

## Final evidence

- The accepted inherited visual captures remain under
  `output/playwright/round-140/`.
- Round 142's focused evidence is the retained five-test offline recap matrix
  and `.cache/verification/round-142-final/`.

# Candidate handoff — Round 137 truthful runtime + compact expanded Build

Implementation base: `a2e4b142a359f0361c017d7282af471d734a486a`. Candidate SHA
is returned after commit. Development candidate only; no independent verifier
verdict or release/deployment claim.

## Implemented behavior summary

- Expanded active work now takes phase precedence over the expansion label:
  active task `RUNNING`, queued-only work `QUEUED`, active paused work
  `PAUSED`; `RUN`/`QUEUE` meter labels remain truthful. Added a paused state
  data hook for independent inspection.
- Expanded Build feedback is a fixed 44px portrait status chip at 320/393 and
  200% text. Full result remains in status text, `aria-description`, and title;
  stable `Latest upgrade action` accessible label retained.
- Narrow pipeline cards present catalog short names (`BUFFER`, `CLEAN`, `Q4`,
  etc.) as the visual item label. Full module names remain in the button
  accessible name, title, and Details surface; no `Request...`/`Basic...`
  truncation in the first-read rail.
- Added visual/detail assertions and a Round 137 runtime-state regression
  covering queued, running, and paused states.

## Plan requirements covered

- D-072/D-073 art-first Build presentation: visual state first, compact
  telemetry, contextual full explanation; no simulation or save model changes.
- M7C fixed-deck/no-scroll boundary at 320/393 and 200% text, including the
  expanded eight-stage rail and upgrade-feedback path.
- M7D save/offline behavior unchanged. `plan.md` and immutable verifier reports
  untouched.

## Verifier findings resolved

- `V-121-003` — expanded Build overflow at 200%: compact upgrade feedback
  reclaims the oversized notice row; retained independent 320/393 probe passes.
- `V-136-001` — active expanded task incorrectly reported `EXPANDED`:
  active/queued/paused precedence now drives the hero status and meter.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npm run test:e2e -- tests/e2e/verifier-round-136-independent.spec.ts \
  tests/e2e/verifier-round-121-compact.spec.ts \
  tests/e2e/round-136-visual-art.spec.ts \
  tests/e2e/round-137-status.spec.ts \
  tests/e2e/round-012-upgrades.spec.ts \
  tests/e2e/round-124-global-notices.spec.ts \
  tests/e2e/verifier-round-012.spec.ts
./scripts/verify --profile development
```

Focused evidence: retained V-121/V-136 probes, visual atlas, upgrade/recovery
compatibility, status regression, and module readability all passed (23/23
latest focused matrix). Final elevated development gate passed catalog/setup,
format, lint, typecheck, 81 Vitest files/419 tests, all balance lanes, build,
production audit, 353 root browser/PWA tests, and 2 Pages-offline tests.

## Important architectural decisions

- `WorkstationHero` keeps phase precedence state-derived; expansion remains a
  visual capacity class, never an active-run status.
- Pipeline `ModuleCard` receives `compactTitle` only from the installed rail;
  drawer/store cards retain full visible names. CSS hides the duplicate full
  rail title only at compact portrait sizes; semantic names stay unchanged.
- Build upgrade feedback is presentation-only compression. The original
  message remains available to assistive technology and native title/details
  routes.

## Known limitations and risks

- Short catalog labels are intentionally terse; full names require the existing
  Details action or accessible name/title.
- M7B commercial/WebKit/native/performance lanes remain parked under D-044.
- No independent Verifier verdict exists yet; verifier must inspect this exact
  candidate SHA and immutable round-136 findings.

## Checks not run

- Full-release commercial profile not run: explicitly parked under D-044.
- No deployment or push performed.

## Final evidence

- Ignored captures refreshed under `output/playwright/round-136/`: Build idle/
  running at 320/393, large reduced-motion Build, Jobs, Upgrades, and tutorial.

# Candidate handoff — Round 136 art-first runtime refinement

Implementation base: `f453fe58cfa2a4ef73374d1b6cb3410b09ed889b`. Candidate SHA
is returned after the handoff amend. Development candidate only; no independent
verifier verdict or release/deployment claim.

## Implemented behavior summary

- Added the original local `src/assets/night-workshop-anime.webp` centerpiece:
  a wide clean cel-shaded night workshop with an adult engineer, workstation,
  warm lamp, tools, and blue skyline. Vite `?inline` keeps the optimized WebP
  embedded in the application bundle so the offline shell has no late art
  network dependency.
- Integrated the scene as the full Build room backdrop and Quick Start welcome,
  retaining live phase, stage-count, progress-meter, telemetry, workstation
  inspection, and existing tutorial mechanics as overlays/controls.
- Replaced visible emoji glyph rendering with a hand-crafted, semantic inline
  SVG vocabulary for resources, pipeline stages, statuses, navigation, career
  routes, equipment, and workloads. Registry tokens remain stable for logic and
  accessible labels; no platform-dependent emoji is rendered by the deck.
- Added Round 136 visual-art browser coverage for 320×693, 393×742, Quick
  Start, all eight destinations, 200% text, reduced motion, no-scroll, local
  asset loading, SVG nav coverage, and ignored captures in
  `output/playwright/round-136/`.
- Removed duplicate hero/monitor prose from the art and kept telemetry as
  compact edge chips. The hero now distinguishes an active `RUNNING` task from
  queued work (`QUEUED`) and labels its meter `RUN`, `QUEUE`, or `PATH`; only
  active work fills it with live task progress.
- Added directional pipeline chevrons, an always-visible bottleneck marker,
  and colored filled SVG silhouettes for modules. The same item pictograms now
  appear in installed cards, the module drawer, and Upgrades; Jobs workload
  tiles and Upgrades cards use item-sized artwork rather than tiny outlines.
- Reflowed narrow Build module cards into one bounded icon/title/status row so
  `EQUIPPED` stays inside the measured slot at 320/393px. Scoped workload-card
  styling so Career's unrelated choice cards retain their original layout.

## Plan requirements covered

- Owner's current clean-anime visual direction, recorded in D-072/D-073 of
  `.agent/DECISIONS.md`; D-063–D-065's historical emoji/external-art boundary
  is explicitly superseded only for presentation assets.
- D-045 presentation-only information boundary retained: short live labels,
  numbers, safety/status cues, contextual `ⓘ`, Details, accounting, and Quick
  Start remain the explanation routes.
- `plan.md` and immutable verifier reports were not edited. Simulation, Worker,
  commands, economy, ledger, schema, PWA update/recovery, save/offline state,
  nav order, reduced motion, and fixed-deck/no-scroll behavior remain outside
  the art change.

## Verifier findings resolved

- No unresolved verifier finding was assigned to Round 136. Round 135's PASS
  report remains immutable; the independent Verifier must evaluate this exact
  candidate SHA and the retained finding catalog.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run typecheck
npm run lint
npx vitest run --coverage=false src/ui/commandDeck.test.tsx src/ui/editorial.test.ts
E2E_PORT=4818 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/compact-surfaces.spec.ts tests/e2e/round-136-visual-art.spec.ts \
  --reporter=line
E2E_PORT=4816 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/round-012-upgrades.spec.ts tests/e2e/verifier-round-020.spec.ts \
  tests/e2e/verifier-round-021.spec.ts --reporter=line
npm run build
VERIFY_EVIDENCE_DIR=.cache/verification/round-136-final-3 \
  npm_config_cache=.cache/npm PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  E2E_PORT=4820 ./scripts/verify --profile=development
```

Focused evidence for this continuation:

- Prettier, typecheck, lint, and focused UI unit lane passed (7/7).
- Round 136 + Round 130/133 visual atlas passed 11/11 after image-load waits;
  the post-review atlas plus compact-surface regression passed 18/18.
- Upgrade journey and retained module-reflow checks passed 8/8
  (`round-012-upgrades`, `verifier-round-020`, `verifier-round-021`).
- Retained queue/offline/game/large-text matrix passed 30/30
  (`game`, `verifier-round-002`, `verifier-round-003`, `verifier-round-046`,
  `verifier-round-047`, `verifier-round-122-adversarial`).
- The generated image is local and inlined in the hashed JS bundle; no separate
  runtime asset request is required for offline startup.

The first canonical development attempt reached format/lint/typecheck, 81
Vitest files/419 tests, deterministic balance lanes, build, and production
audit, but the un-escalated run stopped at the `tsx` IPC pipe with sandbox
`listen EPERM`. The escalated `.cache/verification/round-136-final-3` run
reached root-browser: 329 passed, 9 failed, and 11 were not run. Eight failures
were the now-repaired bottleneck-label/large-text horizontal-rail regressions;
the remaining PWA update failure was an infrastructure timing race. After that
gate the label compatibility and explicit nested-rail overflow fixes were made;
the focused retained matrix passed 30/30 and the final art atlas passed 6/6.
The canonical report is therefore stale relative to this final delta; the
independent verifier should rerun the exact command below before acceptance.

## Important architectural decisions

- `src/ui/glyphs.tsx` keeps stable semantic token names but renders all tokens
  through one local SVG switch. `DecorativeGlyph` remains decorative and
  `aria-hidden`; visible button/heading labels and existing accessible names
  are unchanged.
- `WorkstationHero` keeps its existing inspection button and CSS fallback
  anatomy in the DOM, while the generated art is a pointer-inert full-room
  layer. State-derived phase/count/progress overlays stay inside the clickable
  workstation region.
- The hero's `PATH` meter measures installed process slots, `QUEUE` is a
  dispatch waiting cue, and `RUN` is the only live task meter. The dispatch
  strip remains the authoritative source for workload/progress details.
- `?inline` is intentional: the service-worker asset manifest only needs the
  app chunks because the artwork cannot become an un-cached runtime request.

## Known limitations and risks

- The hero art is a single generated scene reused in Build and Quick Start;
  stage-specific semantics remain in live overlay text and the existing
  pipeline cards rather than being baked into pixels.
- The final independent Verifier should inspect the screenshot atlas for
  contrast, crop quality, SVG legibility, and portrait/200% hit geometry.
- M7B WebKit/native/performance evidence remains parked under D-044.

## Checks not run

- Full-release commercial/WebKit/native/performance lanes remain intentionally
  unrun for this development candidate because D-044 parks those infrastructure
  gates; the development-profile parked status is recorded above.
- Final canonical development verification must be rerun after the continuation
  fixes using repository-local caches; the interrupted escalated root-browser
  attempt is not evidence for this candidate.
- No independent Verifier verdict exists yet; the Verifier must inspect this
  exact committed candidate and the retained finding catalog.

## Final evidence

- Ignored Round 136 captures: `output/playwright/round-136/build-idle-320.png`,
  `build-idle-393.png`, `build-running-320.png`, `build-running-393.png`,
  `build-320-large-reduced.png`, `jobs-320.png`, `jobs-393.png`,
  `upgrades-320.png`, `upgrades-393.png`, `tutorial-320.png`,
  `tutorial-393.png`, and `quick-start.png`.

# Candidate handoff — Round 135 structural onboarding Jobs budget

Implementation base: `717af9db8e80ea5380ccd7c9e02187cfac2f0b16`. Candidate SHA
is returned after commit. Development candidate only; no independent verifier
verdict or release/deployment claim.

## Implemented behavior summary

- Repaired the onboarding Jobs layout structurally: the app scroll region now
  budgets header/content rows, and the direct workload panel uses explicit
  measured rows for the selected workload, Cost/Net/Delivery strip, settlement,
  comparison, and the complete Queue/Pause/Clear rail.
- Covered both normal and 200% text at 320×693 and 393×742. Every visible
  action/disclosure remains inside the app region and above bottom navigation;
  large-text settlement copy retains the bounded inner fallback.
- Kept the run-total line as one compact live-number row inside the settlement
  budget, removing its previous overlap while preserving the native accounting
  disclosure and full comparison route. Simulation, saves, quotes, settlement
  accounting, and player-controlled actions are unchanged.
- Added the Round 135 capture test and refreshed ignored Build/Jobs/Info/
  Upgrades/outcome screenshots under `output/playwright/round-135/`.

## Plan requirements covered

- Round 135 structural continuation of `docs/revival-roadmap.md`: no-scroll
  portrait command surface, compact visible facts, discoverable exact details,
  and truthful success/failure/recovery handoffs.
- D-071 in `.agent/DECISIONS.md`; `plan.md` and immutable verifier reports
  were not edited.
- Existing D-044 parked commercial boundary retained.

## Verifier findings resolved

- `V-134-001` from immutable `.agent/verification/round-134.md`: after first
  settlement, the onboarding action rail overflowed or was covered at 320/393
  and normal/200% text. The independent four-case repair probe passes.
- `V-133-001` remains covered by the retained Round 133 independent probe and
  the focused combined matrix; no older verifier report was rewritten.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run typecheck
npm run lint
E2E_PORT=4782 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/jobs-portrait-margin.spec.ts \
  tests/e2e/jobs-settlement-density.spec.ts \
  tests/e2e/round-009-usability.spec.ts \
  tests/e2e/verifier-round-133-independent.spec.ts \
  tests/e2e/verifier-round-134-independent.spec.ts \
  tests/e2e/round-135-fixed-deck.spec.ts --reporter=line
VERIFY_EVIDENCE_DIR=/Users/fabian/git/goldlocks-engine/.cache/verification/round-135-final-2 \
  npm_config_cache=/Users/fabian/git/goldlocks-engine/.cache/npm \
  PLAYWRIGHT_BROWSERS_PATH=/Users/fabian/git/goldlocks-engine/.cache/ms-playwright \
  E2E_PORT=4783 ./scripts/verify --profile=development
```

Focused results: format/typecheck/lint passed; the combined quote-reflow,
run-total, settlement, retained Round 133, independent Round 134, and Round
135 capture matrix passed 26/26. The final development gate passed catalog,
setup, format, lint, typecheck, 81 files/419 unit tests, balance, build, audit,
343 root browser/PWA tests, and 2 Pages-offline tests. Its explicit parked M7B
commercial gate remains blocked under D-044.

## Important architectural decisions

- D-071 scopes the fixed CSS-pixel budget to the onboarding Jobs variant via
  `.jobs-content:has(> .workload-panel)`, leaving the established Jobs pager
  and all other destinations on their existing layouts.
- Native details, the contextual header info action, and the comparison
  overlay remain the explanation routes; no simulation state is inferred or
  mutated by layout rules.

## Known limitations and risks

- The primary first-session settlement card intentionally shows a compact
  outcome and accounting summary; longer exact recovery/accounting copy is
  reached through the native disclosure or comparison surface, with large text
  using the bounded inner scroll fallback.
- M7B WebKit/native/performance evidence remains parked under D-044.
- No independent Verifier verdict exists yet; this handoff does not issue one.

## Checks not run

- Full-release commercial/WebKit/native lanes were not run because D-044 keeps
  them parked and this is a development candidate.
- The first development-gate attempt stopped at root browser with three
  correctable retained regressions (200% quote-track count and run-total
  visibility). Those were repaired; the final gate was rerun from fresh
  repository-local caches and passed as recorded above.

## Final evidence

- Ignored Round 135 screenshots: `output/playwright/round-135/build.png`,
  `jobs.png`, `info.png`, `upgrades.png`, and `outcome.png`.

# Candidate handoff — Round 134 fixed-deck boundary repair

Implementation base: `52277a086842def30c77324dd6a741fdf7aed5e3`. Candidate SHA
is returned after commit. Development candidate only; no independent verifier
verdict or release/deployment claim.

## Implemented behavior summary

- Repaired the 200% short-portrait Jobs deck: selected workload, Cost/Net/
  Delivery strip, and Queue/Pause/Clear controls now fit the fixed app region;
  actions remain enlarged and horizontally reachable without vertical page
  scroll.
- Kept Upgrades' native comparison summary and purchase/equip action as
  separate 44px hit areas at enlarged text. Persistent recovery notices park
  below the compact header; closed settings content is explicitly removed from
  the hit-test surface.
- Removed the low-contrast duplicate `Step 1` badge from the gold Jobs CTA and
  reduced the cross-tab guide to one visible `Queue starter` direction. Added
  reproducible 393px Build/Jobs/Info/Upgrades/outcome captures and assertions.
- At default text after the first starter settles, the accounting disclosure
  ends before the comparison action; Queue/Pause/Clear remain 44px targets,
  fully above the fixed navigation, with center-point hit-test evidence.

## Plan requirements covered

- Round 134 repair slice of `docs/revival-roadmap.md`: compact contextual
  guidance, no duplicated onboarding direction, no-scroll fixed-deck behavior,
  and visible 393px evidence.
- D-069 and D-070 in `.agent/DECISIONS.md`; `plan.md` and immutable verifier
  reports were not edited. Simulation, saves, offline recovery, navigation,
  accounting, schema, and Night Workshop palette remain unchanged.

## Verifier findings resolved

- `V-133-001` from immutable `.agent/verification/round-133.md`: 200% Jobs
  actions clipped below bottom navigation. Independent 320/393 fixed-deck
  checks pass, and retained surface/hit-testing/recovery suites pass.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck -- --pretty false
npm run lint -- --no-warn-ignored
npm run format:check
E2E_PORT=4746 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm exec --yes playwright test \
  tests/e2e/verifier-round-133-independent.spec.ts \
  tests/e2e/round-133-minimal-info.spec.ts --reporter=line
E2E_PORT=4746 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm exec --yes playwright test \
  tests/e2e/round-123-surface-sweep.spec.ts \
  tests/e2e/verifier-round-126-hit-testing.spec.ts \
  tests/e2e/verifier-round-128-independent.spec.ts \
  tests/e2e/save-stability.spec.ts --reporter=line
E2E_PORT=4746 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm exec --yes playwright test \
  tests/e2e/verifier-round-129-pwa-boundary.spec.ts --reporter=line
E2E_PORT=4754 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test \
  tests/e2e/jobs-settlement-density.spec.ts \
  tests/e2e/round-133-minimal-info.spec.ts --reporter=line
VERIFY_EVIDENCE_DIR=/Users/fabian/git/goldlocks-engine/.cache/verification/round-134-final-2 \
  npm_config_cache=/Users/fabian/git/goldlocks-engine/.cache/npm \
  PLAYWRIGHT_BROWSERS_PATH=/Users/fabian/git/goldlocks-engine/.cache/ms-playwright \
  E2E_PORT=4753 ./scripts/verify --profile=development
```

Focused results: typecheck, lint, format, and unit tests passed (81 files,
419 tests); contextual-info/atlas and independent boundary passed 6/6;
retained surface, header-scale, settings, save/reload/offline, and PWA suites
passed 45/45; the post-scope settlement-density plus atlas follow-up passed
13/13. The 393px atlas refreshed all five captures under
`output/playwright/round-134/`.

## Important architectural decisions

- Large-text Jobs geometry uses an end-of-cascade, viewport-pixel budget so
  root font scaling changes copy readability without multiplying shell chrome.
  The action rail remains horizontally scrollable, not vertically scrollable.
- Recovery notice placement and closed-settings guard are shell presentation
  safeguards; no save or simulation state is changed.

## Known limitations and risks

- The 393px outcome keeps the existing compact post-settlement action rail;
  accounting remains native/discoverable and simulation-owned.
- M7B WebKit/native/performance evidence remains parked under D-044.
- No independent Verifier verdict exists yet; this handoff does not issue one.

## Checks not run

- The final development gate reached root-browser/PWA with 336/338 tests
  passing. Its two failures were the retained partial-payment large-text
  overflow assertion at 320px and 393px; the default-scale override was then
  narrowed to exclude large text, and the focused 13/13 follow-up passed. A
  second canonical gate was not rerun after that narrow CSS scoping change;
  this stale-gate delta is explicit for independent verification.
- Full-release commercial/WebKit/native lanes were not run because D-044 keeps
  them parked and this is a development candidate.

## Final evidence

- Ignored Round 134 screenshots: `output/playwright/round-134/build.png`,
  `jobs.png`, `info.png`, `upgrades.png`, and `outcome.png`.

# Candidate handoff — Round 133 contextual info and minimal Jobs surface

Implementation base: `30ea342ec8a502a35df57821b5f8340454592c4d`. Candidate SHA
is returned after commit. Development candidate only; no independent verifier
verdict or release/deployment claim.

## Implemented behavior summary

- Added one header contextual ⓘ action for all eight destinations. It opens a
  bounded, state-derived info surface with concise live facts, risks/outcomes,
  one next choice, Close/Escape handling, focus restoration, and no simulation
  mutation. The accessible action name is stable (`Open contextual info`), with
  the current destination in its title and dialog heading.
- Reduced visible onboarding, Jobs, Career, Upgrades, Research, Laboratory,
  and World prose while retaining durable copy behind info/details and keeping
  values, blockers, risks, outcomes, and explicit actions visible. Existing
  save/simulation/Worker behavior is untouched.
- Jobs now uses a readable three-value Cost / Net / Delivery strip. When the
  first-session route is already on Jobs, the guide becomes DOM/accessibility
  context only and the CTA carries a small `Step 1` cue; cross-tab guidance
  remains directional. Explicit dispatch completion is recognized from exact
  session-local settlement events and reports the truthful net/next choice.
- Replaced visible Help text in the header with a quiet ⚙ settings disclosure;
  its accessible name remains `Help and motion settings`. Critical evaluation
  distinction and bounded-world risk copy stay visible in their secondary
  surfaces.
- Added focused Round 133 browser coverage and refreshed ignored screenshots:
  `output/playwright/round-133/build.png`, `jobs.png`, `info.png`,
  `upgrades.png`, and `outcome.png`. Upgrades visible prose measured 286 → 111
  characters at 320×693 (61% reduction) before/after minimal-copy compaction.

## Plan requirements covered

- Round 133 slice of `docs/revival-roadmap.md`: contextual explanations,
  compact Jobs/Career idle handoffs, truthful explicit dispatch recognition,
  no fake plan grouping after reload, and no-scroll portrait/accessibility
  coverage.
- Owner direction supersedes older always-visible verbosity through D-067 and
  D-068 in `.agent/DECISIONS.md`; `plan.md` was not edited.
- Night Workshop palette, 44px targets, 200% text behavior, reduced motion,
  fixed-deck/no-page-scroll behavior, persistence, offline policy, Worker,
  commands, economy, ledger, and schema boundaries remain intact.

## Verifier findings resolved

- No new immutable verifier finding was assigned after Round 132 PASS. The
  existing Round 132 report and verifier artifacts were not edited.
- Adapted affected tests rather than weakening coverage: Jobs now asserts the
  Cost/Net/Delivery strip; first-session assertions retain durable guide
  semantics; evaluation and World tests retain critical visible evidence.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck -- --pretty false
npm run lint -- --no-warn-ignored
npm run format:check
npm test
npm run build
npm run balance
npm_config_cache=/Users/fabian/git/goldlocks-engine/.cache/npm npm audit --omit=dev --audit-level=high
E2E_PORT=4733 npm run test:e2e -- \
  tests/e2e/round-133-minimal-info.spec.ts \
  tests/e2e/first-session.spec.ts \
  tests/e2e/command-deck.spec.ts --reporter=line
E2E_PORT=4733 npm run test:e2e -- \
  tests/e2e/evaluation-replay.spec.ts \
  tests/e2e/game.spec.ts \
  tests/e2e/hype-fear.spec.ts --reporter=line
VERIFY_EVIDENCE_DIR=/Users/fabian/git/goldlocks-engine/.cache/verification/round-133-final \
  npm_config_cache=/Users/fabian/git/goldlocks-engine/.cache/npm \
  PLAYWRIGHT_BROWSERS_PATH=/Users/fabian/git/goldlocks-engine/.cache/ms-playwright \
  E2E_PORT=4732 ./scripts/verify --profile=development
```

Focused results: typecheck/lint/format passed; unit 81 files/419 tests passed;
Round 133 3/3; onboarding/command-deck 25/25; evaluation/game 15/15;
World 3/3; build passed; balance passed when run outside the sandbox temp-pipe
restriction; dependency audit found 0 vulnerabilities.

The canonical development gate was run from the repository-local caches. Its
first attempt exposed two stale visible-copy assertions, which were adapted.
The repaired attempt passed catalog/setup/format/lint/typecheck/unit, then
stopped at balance because sandboxed `tsx` could not create its temporary IPC
pipe (`EPERM`). The same `npm run balance` lane passed with escalation. The
full root browser lane was started before the owner's final D-068 density
direction and intentionally stopped at 70/335 tests so it would not validate
stale UI; the affected suites above pass after the final changes. A fresh
Verifier should run the exact candidate through the canonical gate.

## Important architectural decisions

- D-067 establishes one contextual info surface and moves repeated editorial
  prose behind it while keeping engine-owned facts visible.
- D-068 makes Jobs' visible contract Cost / Net / Delivery and collapses
  in-tab first-session guidance to an accessible hidden context plus CTA step;
  cross-tab handoff remains visible.
- Dispatch recognition is session-local and derived from exact ledger settlement
  events. Reloads do not invent a plan identity absent from the save schema.
- Existing `DetailsSurface` close/focus/Escape contract is reused; info is
  presentation-only and destination changes close it.

## Known limitations and risks

- The info surface is bounded with an internal details-body scroll fallback at
  200% text; representative 320/393 and large-text checks pass, but a fresh
  independent visual review should still inspect device font metrics.
- The explicit dispatch completion card is intentionally not persisted as a
  plan grouping. After reload, task-level settlement remains authoritative.
- M7B WebKit/native/performance evidence remains parked under D-044.
- No independent Verifier verdict exists yet; this handoff does not issue one.

## Checks not run

- No successful final `./scripts/verify --profile=development` exists for the
  final D-068 delta: the canonical attempt stopped at the sandbox IPC error,
  and the full root browser lane was intentionally interrupted before the
  final density edits. Focused affected suites and all post-delta unit/build
  checks are recorded above.
- Full-release commercial/WebKit/native lanes were not run because D-044 keeps
  them parked and this is a development candidate.

## Final evidence

- Ignored Round 133 screenshots: `output/playwright/round-133/build.png`,
  `jobs.png`, `info.png`, `upgrades.png`, and `outcome.png`.

---

# Candidate handoff — Round 132 source palette repair

Implementation base: `1a7f494a8f9051a8044c973046eede9f44304064`. Candidate SHA
is returned after commit. Development candidate only; no independent verifier
verdict or commercial-release claim.

## Implemented behavior summary

- Replaced the retired forest/acid literals at their original declarations in
  `src/ui/styles.css`, including alpha hex, RGB values, gradients, shadows,
  pseudo-state fills, workstation art, resource strip, stage badges, Jobs
  comparison, and Upgrades cards. No additional palette override layer was
  added.
- Kept the Round 131 night-workshop hierarchy: deep ink/navy shell,
  charcoal/slate surfaces, warm ivory copy, honey primary actions, powder-blue
  selection/info, warm warnings, and coral failures. Removed residual green
  casts and the legacy lime-glow identifier; purple remains absent.
- Preserved controls, semantics, state classes, no-scroll geometry, PWA shell,
  and existing simulation/persistence behavior.

## Plan requirements covered

- Explicit owner direction supersedes the historical green/purple presentation
  choice without editing `plan.md`; D-065 and D-066 record the decision.
- Presentation-only source CSS repair; no simulation, Worker, command, save
  schema, navigation, persistence, or accessibility contract changes.
- Normal, boundary, and lifecycle/cross-feature seams covered by the focused
  theme probe, compact 320/393 suites, and canonical development gate.

## Verifier findings resolved

- `V-131-001`: removed every retired neon-green source value from
  `src/ui/styles.css`, including the Build monitor/Configure shadow path that
  remained visible through computed styles.
- Immutable verifier reports were not edited; this handoff does not issue an
  independent-verifier verdict.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck -- --pretty false
npm run lint -- --no-warn-ignored
npm run format:check
npm run build
E2E_PORT=4731 npm run test:e2e -- \
  tests/e2e/verifier-round-131-theme.spec.ts \
  tests/e2e/round-130-visual.spec.ts \
  tests/e2e/navigation-affordance.spec.ts \
  tests/e2e/compact-surfaces.spec.ts --config=playwright.config.ts --reporter=line
VERIFY_EVIDENCE_DIR=/Users/fabian/git/goldlocks-engine/.cache/verification/round-132-final \
  npm_config_cache=/Users/fabian/git/goldlocks-engine/.cache/npm \
  PLAYWRIGHT_BROWSERS_PATH=/Users/fabian/git/goldlocks-engine/.cache/ms-playwright \
  E2E_PORT=4732 ./scripts/verify --profile=development
```

Focused matrix: 22 passed. Final development gate: verification catalog valid
(131 immutable reports, 142 findings), 81 unit files/419 tests passed, all
balance lanes passed, build passed, production audit reported 0 vulnerabilities,
330 root browser/PWA tests passed, and 2 Pages/offline tests passed. The M7B
commercial gate remains blocked/parked under D-044 by profile design.

## Important architectural decisions

- D-066 records source-level replacement of retired palette values rather than
  another cascade guard/blanket override. Shared variables and component
  selectors continue to own meaning and state.
- Decorative CSS art remains local and pointer-inert; semantic controls and
  existing hit areas remain unchanged.

## Known limitations and risks

- CSS/emoji pixel art remains intentionally local and stylized; screenshots
  are representative evidence, not a substitute for independent visual review.
- M7B WebKit/native/performance evidence remains blocked/parked under D-044;
  the development gate reports that lane as blocked by scope.

## Checks not run

- Full-release commercial/WebKit/native lanes were not run because D-044 keeps
  them parked and the requested candidate is development-only.
- No independent Verifier verdict exists yet; the fresh Verifier must evaluate
  this exact committed SHA.

## Final evidence

- Ignored Round 132 previews: `output/playwright/round-132/build.png`,
  `tutorial.png`, `jobs.png`, and `upgrades.png`.

---

# Candidate handoff — Round 131 night workshop theme

Implementation base: `a4547fde5e545c67b9289737cfba1e4a9968fb85`. Candidate SHA
is returned after commit. Development candidate only; no independent verifier
verdict or commercial-release claim.

## Implemented behavior summary

- Reworked the presentation palette at the source CSS level in
  `src/ui/styles.css`: deep ink/navy shell, charcoal/slate surfaces, warm
  ivory copy, restrained honey primary actions, powder-blue selection/evidence,
  amber warnings, and coral failure states.
- Updated workstation art, monitor telemetry, desk, CPU case, fan, keyboard,
  bedroom scene, pipeline badges, Jobs workload art, Upgrades module art,
  comparison cards, decision summaries, drawers, tutorial, Help, tabs, and
  analytical destinations. Removed green/purple visual casts and kept
  telemetry text unobscured.
- Made insufficient-funds purchase controls visibly disabled while preserving
  their existing labels and semantics. Kept all controls, hit areas,
  accessible names, navigation order, save behavior, and no-scroll geometry.
- Updated the PWA shell theme metadata and icon to match the night workshop
  palette: `index.html`, `public/manifest.webmanifest`, `public/icon.svg`.
- Captured final representative previews under ignored
  `output/playwright/round-131/` for mobile (320/393), desktop (1440), Build,
  Jobs, Upgrades, drawer, comparison, tutorial, Help, and other destinations.

## Plan requirements covered

- Explicit owner direction supersedes the historical green/purple presentation
  choice without editing `plan.md`; D-065 records the decision.
- Presentation-only change. Existing simulation, Worker, command, save schema,
  persistence, offline, accessible semantics, and fixed-deck/no-scroll
  contracts remain unchanged.
- Source-level component selectors cover all tabs/popovers and retain warning,
  failure, disabled, selected, and primary-action hierarchy.

## Verifier findings resolved

- No unresolved verifier finding was present after Round 130 PASS. Round 131
  resolves the explicit visual direction and the review seams found during
  implementation: green Observe/resource/badge/comparison surfaces, green
  drawer/decision cards, overbroad monitor/telemetry bars, cyan desk base,
  tutorial/Help green states, and indistinct disabled purchase styling.
- Immutable verifier reports were not edited; this handoff does not issue an
  independent-verifier verdict.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck -- --pretty false
npm run lint -- --no-warn-ignored
npm run format:check
npm run build
E2E_PORT=4719 npm run test:e2e -- \
  tests/e2e/round-130-visual.spec.ts \
  tests/e2e/navigation-affordance.spec.ts \
  tests/e2e/compact-surfaces.spec.ts --config=playwright.config.ts --reporter=line
VERIFY_EVIDENCE_DIR=/Users/fabian/git/goldlocks-engine/.cache/verification/round-131-final \
  npm_config_cache=/Users/fabian/git/goldlocks-engine/.cache/npm \
  PLAYWRIGHT_BROWSERS_PATH=/Users/fabian/git/goldlocks-engine/.cache/ms-playwright \
  E2E_PORT=4723 ./scripts/verify --profile=development
```

Focused matrix: 20 passed. Final development gate: 328 root browser/PWA
tests passed, 2 Pages/offline tests passed, 419 unit tests passed, all balance
lanes passed, build passed, format/lint/typecheck passed, production audit
reported 0 vulnerabilities. Browser and npm caches stayed repository-local
and ignored.

## Important architectural decisions

- D-065 records the night workshop palette, the explicit exclusion of purple
  and neon green, and the presentation-only compatibility boundary.
- The palette lives in the existing source stylesheet rather than a separate
  blanket override file. Component-specific selectors preserve the established
  layout and state classes while resolving higher-specificity legacy art rules.
- PWA shell metadata and icon use the same ink/slate/ivory/honey identity; no
  external or network art was introduced.

## Known limitations and risks

- CSS/emoji pixel art remains intentionally local and stylized; screenshots
  are representative evidence, not a substitute for independent visual review.
- Historical rules remain in the stylesheet for existing layout/state coverage;
  the final source section owns the current palette and was checked at mobile
  and desktop representative widths.
- M7B WebKit/native/performance evidence remains blocked/parked under D-044;
  the final development gate reports that lane as blocked by scope.

## Checks not run

- Full-release commercial/WebKit/native lanes were not run because D-044 keeps
  them parked and the requested candidate is development-only.
- No independent Verifier verdict exists yet; the fresh Verifier must evaluate
  this exact committed SHA.

## Final evidence

- Mobile: `output/playwright/round-131/build-final-source.png`,
  `compact-320-build.png`, `tab-build-final2.png`, `tab-jobs-final2.png`,
  `tab-upgrades-final2.png`, `tutorial-final.png`, and
  `help-popover-final.png`.
- Desktop: `desktop-build.png`, `desktop-jobs.png`, and
  `desktop-upgrades.png`.
- Secondary surfaces: `build-drawer-fresh2.png`,
  `jobs-comparison-final4.png`, `inspect-fresh2.png`, plus the Research/Lab/
  World and Career final tab captures.

---

# Candidate handoff — Round 130 visual redesign

Implementation base: `b1d247cc5bfee05cdc6697144322f3d162e20722`. Candidate SHA
is returned after commit. Development candidate only; no independent verifier
verdict or commercial-release claim.

## Implemented behavior summary

- Rebuilt the Build first view as a full-width state-derived bedroom/workbench
  scene: night window/stars/skyline, shelf, lamp glow, plant, desk surface,
  pixel shadows, screen, stand, CPU tower, LEDs, vents, fan, keyboard, cables,
  telemetry, and live tuning/running/stressed variants.
- Removed the competing header machine thumbnail from other destinations. Jobs
  now has workload signal/grid art; Upgrades has module core/bar art; Quick
  Start has a dimmed backdrop and a focused workstation welcome.
- Joined guide/objective visually, shortened duplicated onboarding copy, kept
  semantic regions and primary actions, and made Configure the filled lime
  action with quieter secondary controls.
- Added short visible rail labels (`Career`, `Upg`, `Info`, `R&D`) while
  retaining full accessible names and stable navigation order.
- Added compact fixed-deck budgets for Build/Jobs/Career/Upgrades/Inspect/
  Research at 320×693 and 393×742, including large text, fractional speed-row
  clearance, details hit-testing, and no document vertical scroll.
- Surfaced the existing module drawer action in the desktop pipeline heading;
  hid its below-fold duplicate so all five starter slots and module access fit
  together without clipping.
- Added `tests/e2e/round-130-visual.spec.ts` coverage for scene anatomy/state,
  compact labels, Quick Start welcome, desktop rail fit, and mobile no-scroll.

## Plan requirements covered

- Plan §20.5 palette and CSS/text/emoji-only visual boundary preserved; no
  external art, network asset, simulation, Worker, command, save schema, or
  ledger changes.
- Build remains the command-deck focal destination with a meaningful primary
  stage/action and readable pipeline cards; Jobs, Upgrades, and other tabs now
  have distinct but coherent compositions and accessible behavior.
- No-scroll/fixed portrait contract retained for 320×693 and 393×742,
  including horizontal pipeline/nav rails, 44px targets, reduced motion,
  large text, drawer/overlay recovery, and reload/persistence behavior.

## Verifier findings resolved

- Round 130 visual review findings: duplicate header machine removed; focal
  bedroom scene enlarged and detailed; title/resources/CTA hierarchy rebuilt;
  empty onboarding progress line removed; pipeline cards remain inside the
  compact panel; tutorial becomes a focused layer; Jobs/Upgrades receive
  artwork; visible nav labels shortened without changing aria names; desktop
  five-slot rail and module access are visible together.
- No immutable verifier report was edited and this handoff does not issue an
  independent-verifier verdict.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npm run lint
npm run build
npx prettier --check src/ui/App.tsx src/ui/editorial.ts src/ui/firstSessionPresentation.ts src/ui/styles.css tests/e2e/round-130-visual.spec.ts
E2E_PORT=4307 PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" npm run test:e2e -- \
  tests/e2e/round-130-visual.spec.ts \
  tests/e2e/first-session.spec.ts \
  tests/e2e/compact-surfaces.spec.ts \
  tests/e2e/verifier-round-126-hit-testing.spec.ts --reporter=dot
E2E_PORT=4301 PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" npm run test:e2e -- \
  tests/e2e/compact-surfaces.spec.ts \
  tests/e2e/round-123-surface-sweep.spec.ts \
  tests/e2e/verifier-round-122-adversarial.spec.ts --reporter=dot
E2E_PORT=4292 PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" npm run test:e2e -- \
  tests/e2e/round-025-header-scale.spec.ts --reporter=dot
VERIFY_EVIDENCE_DIR=.cache/verification/round-130-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" \
  E2E_PORT=4194 ./scripts/verify --profile=development
```

Review captures (ignored):
`output/playwright/round-130/tutorial-scene-final.png`,
`output/playwright/round-130/build-scene-final.png`,
`output/playwright/round-130/jobs-scene-final.png`,
`output/playwright/round-130/upgrades-scene-final.png`,
`output/playwright/round-130/build-desktop-scene-final.png`.

## Important architectural decisions

- D-063 records the physical workstation scene, semantic onboarding-bay
  composition, short visible/full accessible nav labels, and compact overlay
  stacking boundary. D-064 records this room-scale composition, analytical
  deck budgets, module-card hit boundary, and surfaced desktop drawer action.
- `WorkstationHero` reads only existing `SimulationState`; no new persisted
  state or command is introduced. Header and Build variants share one visual
  vocabulary while keeping the Build scene as the sole focal machine.
- CSS is intentionally layered after the legacy surface rules so existing
  large-text and destination-specific contracts remain authoritative. New
  visual descendants are pointer-inert when decorative; only semantic controls
  retain hit ownership.

## Known limitations and risks

- The workstation and tab art are intentionally CSS pixel art rather than
  external art; detail is strongest in Build and compact elsewhere by design.
- Very narrow nav rails still use the existing intentional horizontal swipe
  affordance; visible labels are short, while full names remain in aria.
- M7B WebKit/native/performance evidence remains blocked by the infrastructure
  and operator artifacts documented under D-044.

## Checks not run

- The canonical `./scripts/verify --profile=development` was run once before
  the last CSS-only pointer/reflow fixes. It reached the root browser/PWA lane:
  320 passed, 4 failed, 1 not run. The two correctable findings (Jobs 200%
  reflow and Quick Start queue hit interception) pass the focused regression
  run below. The remaining `verifier-round-028` failure was an
  `EADDRINUSE`/server-start collision on 127.0.0.1:4183; no canonical rerun was
  started after the final executable edits. Native VoiceOver/TalkBack,
  physical battery/thermal, and strict WebKit commercial lanes remain skipped
  for the documented D-044 reasons.

## Final evidence

- `round-025-header-scale.spec.ts`: 9 passed, including 393×850 at 200%
  text after the fractional nav clearance.
- Final visual/onboarding focus: 16 passed (`round-130-visual`,
  `first-session`). Final Jobs/recovery focus: 5 passed
  (`jobs-portrait-margin`, `verifier-round-043`).
- Earlier compact/hit-testing matrix: 32 passed (`round-130-visual`,
  `first-session`, `compact-surfaces`, `verifier-round-126-hit-testing`).
- Compact/adversarial matrix: 29 passed (`compact-surfaces`,
  `round-123-surface-sweep`, `verifier-round-122-adversarial`).
- Review capture probe: 1 passed; tutorial, Build, Jobs, Upgrades, and
  1440×900 Build captures written to ignored output. Desktop probe confirmed
  five slots plus the visible Modules drawer action.
- Candidate commit SHA is returned with this handoff; the independent verifier
  remains responsible for acceptance.

---

# Candidate handoff — Round 128 hosted fallback-font repair

Implementation base: `e372ad4e94869ba227d61cb59aae59d33ee77c0d`. Candidate SHA
is recorded after commit. Development candidate only; no independent-verifier
verdict or commercial-release claim.

## Implemented behavior summary

- Added fallback-font slack to the narrow Build action band and Upgrades
  investment-focus cards. Full copy stays in flow; spacing alone absorbs the
  hosted Ubuntu metrics without shrinking the 44px action.
- Kept the existing large-text Build/Career/Upgrades hit-target repair intact.
- Raised only the verifier probe's bounded timeout to 120s for the hosted
  eight-destination/pager sweep; assertions and per-control trial limits are
  unchanged.
- No simulation, command, Worker, save schema, ledger, navigation, or
  persistence behavior changed.

## Plan requirements covered

- Preserves the fixed portrait deck and no-page-scroll contract at 320×693 and
  393×742 across normal, pre-observer 32px, and observed large-text paths.
- Retains full investment-card copy and 44px interactive targets; only gaps and
  padding are tightened in the fallback-font seam.
- Keeps the existing horizontal rails and large-text card rows unchanged after
  the text-scale observer promotes the document.

## Verifier findings resolved

- Hosted Verify run `49264456700`: Ubuntu 320px Upgrades section-2 overflow
  and compact 1px rounding are addressed; Round-126 hit-test timeout is given
  a bounded hosted-runtime budget without changing its assertions.
- Existing V-126-001/002/003 repairs remain covered and immutable reports were
  not edited; this handoff does not issue an independent-verifier verdict.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npm run lint
npm run format:check
E2E_PORT=4542 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- \
  tests/e2e/compact-surfaces.spec.ts \
  tests/e2e/round-123-surface-sweep.spec.ts \
  tests/e2e/verifier-round-121-normal.spec.ts \
  tests/e2e/verifier-round-122-adversarial.spec.ts \
  tests/e2e/round-124-global-notices.spec.ts \
  tests/e2e/verifier-round-126-hit-testing.spec.ts --reporter=line
VERIFY_EVIDENCE_DIR=.cache/verification/round-128-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" \
  E2E_PORT=4543 ./scripts/verify --profile=development
```

Evidence: fallback-font geometry reproduction reports zero Upgrades overflow
at 320×693 for normal and pre-observer 32px paths, Build action clearance is
0.8px above navigation, and the affected browser matrix passes 41/41. The
final canonical development gate passes 307/307 root browser/PWA tests, 2/2
Pages/offline tests, 419 unit tests, all balance lanes, build, format, lint,
typecheck, and production audit (0 vulnerabilities). Hosted artifacts are
retained only in ignored `.cache/hosted-round-128/root`; the screenshot/trace
confirms the 9px page overrun is intrinsic investment-card spacing, not a
clipped target. Canonical logs are in ignored
`.cache/verification/round-128-final`.

## Important architectural decisions

- D-059 remains the compact-deck presentation boundary. D-061 reserves
  fallback-font spacing before the text-scale observer while retaining the
  existing large-text rows and gameplay state.

## Known limitations and risks

- Linux fallback fonts may consume the reserved spacing; the narrow seam now
  has explicit slack and remains subject to independent hosted verification.
- M7B WebKit/native/performance evidence remains blocked by the infrastructure
  and operator artifacts documented under D-044.

## Checks not run

- Native VoiceOver/TalkBack, physical battery/thermal, and strict WebKit
  commercial lanes remain skipped for the documented D-044 reasons.

---

# Candidate handoff — Round 122 portrait command-surface repair

Implementation base: `88d8edcd00e86da74120be18ba37f19791b1cc6b`. The complete
current implementation summary, requirement matrix, commands, risks, and
pending canonical-gate record are in the detailed Round 122 section at the end
of this file. This is a development candidate only; it makes no independent
verifier verdict or commercial-release claim.

---

## Round 125 detailed handoff — bounded persisted recovery copy

Implementation base: 30af5ac17611f1e0a515e45dfdb343ce41cc7d38. Candidate SHA
is returned with this handoff. This is a development candidate only; it makes
no independent-verifier verdict or commercial-release claim.

## Implemented behavior summary

- Added a recovery-status presentation boundary for persisted localStorage
  input. Reason, preserved/reset entries, and next-action copy now collapse
  pathological whitespace/newlines and receive explicit character/item bounds.
- Preserved meaningful recovery semantics: disposition, backup flag, generated
  recovery copy, raw backup behavior, simulation reset/migration, and dismissal
  storage remain unchanged. Excess detail is represented by a visible omission
  marker rather than silently making the status disappear.
- Applied the same normalization on recovery-status persistence and reload, so
  later sessions cannot reintroduce unbounded copy.
- Left adjacent latest-upgrade feedback and Quick Start lifecycle unchanged;
  existing shell-level notice layering remains non-modal and dismissible.
- Added unit coverage for newline-heavy and overlong fields, detail-count
  bounds, persisted reload normalization, and the independent adversarial
  portrait probe for 320×693 and 393×742.

## Plan requirements covered

- V-124-001: structurally valid but tampered recovery status cannot grow the
  shell notice beyond the viewport or place its dismiss action below fixed
  navigation.
- D-057/M7C density: bounded recovery copy remains readable without a nested
  vertical notice scroller or gameplay-region overflow.
- D-047/M7D recovery: genuine reset/migration/recovery status, bounded raw
  backup, reload, dismissal, offline, and adjacent upgrade behavior remain
  intact.
- Accessibility: whitespace/newline normalization prevents pathological
  wrapping while the existing 44px dismissal contract remains unchanged.

## Verifier findings resolved

- V-124-001 is addressed in `src/simulation/saveRecovery.ts`; the immutable
  verifier report was not edited and no independent-verifier verdict is
  issued here.

## Setup, startup, and verification commands

./scripts/setup
./scripts/run
npm run typecheck
npm run lint -- --quiet
npm run build
npm run test:save-stability
E2E_PORT=4475 npm run test:e2e -- \
 tests/e2e/verifier-round-124-status-boundary.spec.ts --reporter=line
E2E_PORT=4476 npm run test:e2e -- \
 tests/e2e/round-124-global-notices.spec.ts \
 tests/e2e/save-stability.spec.ts \
 tests/e2e/round-012-upgrades.spec.ts \
 tests/e2e/verifier-round-123-independent.spec.ts --reporter=line
VERIFY_EVIDENCE_DIR=.cache/verification/round-125-final \
 npm_config_cache="$PWD/.cache/npm" \
 PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4477 \
 ./scripts/verify --profile=development

The browser lanes use the pinned Playwright package and ignored
.cache/ms-playwright browser cache. `playwright.config.ts` starts
`./scripts/run-e2e` on the deterministic E2E_PORT loopback address and cleans
up the preview process after each run.

Focused evidence: save-stability unit lane 39/39; adversarial status boundary
2/2; generated recovery, upgrade, reload/offline, and portrait lifecycle suite
19/19. The canonical development gate then passed 81 unit files / 419 tests,
all balance lanes, build, production audit (0 vulnerabilities), 303/303 root
browser/PWA tests, and 2/2 Pages/offline tests.

## Important architectural decisions

- D-058 records normalization at the recovery status trust boundary, including
  whitespace collapse, copy/item bounds, omission markers, and compatibility
  guarantees.
- `normalizeSaveRecoveryStatus` is presentation/status-copy only; it does not
  reinterpret simulation state or alter raw recovery backup contents.
- `UpgradeFeedback`, `useSimulation` dismissal, Worker commands, save schema,
  and bottom navigation remain unchanged.

## Known limitations and risks

- Independent Verifier review remains required; this handoff does not issue
  PASS or release acceptance.
- Bounds are intentionally tuned to the frozen compact portrait shell and may
  need a new decision if future recovery copy requires a larger information
  budget.
- M7B WebKit/native/performance evidence remains blocked by the infrastructure
  and operator artifacts documented under D-044.

## Checks not run

- Native VoiceOver/TalkBack, physical battery/thermal, and strict WebKit
  commercial lanes remain skipped for the documented D-044 reasons; the
  development profile records the parked M7B commercial gate as blocked.

## Round 124 detailed handoff — shell-level recovery notice repair

Implementation base: 9c9f265ee86ef0bea20a7e452da69a787f2f1323. Candidate SHA
is returned with this handoff. This is a development candidate only; it makes
no independent-verifier verdict or commercial-release claim.

## Implemented behavior summary

- Moved durable save-recovery status into an absolute shell-level notice
  layer. Persistent recovery status no longer adds to the fixed gameplay
  region's scroll height or clips the active destination after reload.
- Kept latest upgrade feedback in its established in-flow destination context;
  first-session placement context and retained scroll behavior remain intact.
- Kept recovery semantics unchanged while making the notice compact and
  readable: reset/backup summary and preserved/reset/next-action copy remain
  visible, and the labeled dismiss action remains reachable.
- Kept the notice non-modal so underlying gameplay controls remain reachable.
  When first-run Quick Start is open, the recovery card parks in the clear
  band above bottom navigation and its explicit dismiss action takes priority;
  dismissing either surface leaves the other reachable.
- Corrected previously unresolved notice tokens (--warning,
  --surface-raised, and --text) to the project's existing palette, giving
  the card an opaque, legible surface instead of text painted over gameplay.
- Added normal and 32px-root Playwright coverage for both portrait widths,
  every named destination, adjacent recovery/upgrade notices, reload and
  dismissal lifecycle, Quick Start layering, target geometry, and no
  gameplay-region overflow.

## Plan requirements covered

- V-123-001: malformed recovery status remains truthful and reachable while
  the reloaded Research deck and every other fixed destination remain inside
  the viewport above bottom navigation at 320×693 and 393×742.
- D-053/D-054/D-055/D-056: persistent recovery feedback no longer participates
  in the fixed command-deck flow; named pages, horizontal rails, commands,
  bottom-navigation routing, and upgrade placement context remain unchanged.
- D-047/M7D recovery: save status persistence, bounded backup, restore
  disposition, dismissal storage, and Worker/save boundaries are unchanged.
- Large-text accessibility: the notice dismiss control remains at least 44 CSS
  pixels and the card remains inside the viewport.

## Verifier findings resolved

- V-123-001 is addressed in src/ui/App.tsx and src/ui/styles.css. The
  immutable report was not edited and no independent-verifier verdict is
  issued here.

## Setup, startup, and verification commands

./scripts/setup
./scripts/run
npm run typecheck
npm run lint -- --quiet
npm run test:save-stability
E2E_PORT=4472 npm run test:e2e -- \
 tests/e2e/save-stability.spec.ts \
 tests/e2e/round-012-upgrades.spec.ts \
 tests/e2e/verifier-round-033.spec.ts \
 tests/e2e/round-124-global-notices.spec.ts --reporter=line
NOTICE_VISUAL_PROBE=1 E2E_PORT=4471 npm run test:e2e -- \
 tests/e2e/verifier-round-123-independent.spec.ts \
 tests/e2e/save-stability.spec.ts \
 tests/e2e/round-124-global-notices.spec.ts --reporter=line
VERIFY_EVIDENCE_DIR=.cache/verification/round-124-final \
 npm_config_cache="$PWD/.cache/npm" \
 PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4467 \
 ./scripts/verify --profile=development

The browser lanes use the pinned Playwright package and ignored
.cache/ms-playwright browser cache. playwright.config.ts starts
./scripts/run-e2e on the deterministic E2E_PORT loopback address and cleans
up the preview process after each run.

Focused evidence after the final implementation delta: the recovery/upgrade/
malformed-history/notice suite passed 15/15; the independent all-page,
save-stability, and portrait visual suite passed 12/13 before one fixed
Quick Start stacking adjustment, and the final recovery/upgrade/notice rerun
passed 15/15. The visual probe captured the 320px and 393px shell screenshots
under .cache/verification/.

## Important architectural decisions

- D-057 records the recovery notice boundary, non-modal always-visible copy,
  Quick Start layering, and presentation-only compatibility contract.
- SaveRecoveryNotice remains a pure presentation of the existing
  SaveRecoveryStatus; dismissing it still only clears the status key.
- UpgradeFeedback remains in its existing destination context; no
  lastUpgradeNotice, engine command, Worker state, save schema, or ledger
  behavior changed.

## Known limitations and risks

- Independent Verifier review remains required; this handoff does not issue
  PASS or release acceptance.
- The shell notice placement is tuned to the frozen 320×693 and 393×742
  portrait contracts; a materially different viewport/font combination should
  extend the geometry probe before changing budgets.
- M7B WebKit/native/performance evidence remains blocked by the infrastructure
  and operator artifacts documented under D-044.

## Checks not run

- The canonical gate was run once before the final stacking delta. It completed
  catalog/setup/format/lint/typecheck/unit/balance/build/production-audit and
  reached 292/299 root browser tests, with seven legacy Quick Start/nav
  interception failures caused by that now-repaired stacking delta. Per role
  protocol it was not looped after the repair; focused reruns below cover the
  delta and the independent Verifier must rerun the canonical gate on the
  committed candidate.
- Native VoiceOver/TalkBack, physical battery/thermal, and strict WebKit
  commercial lanes remain skipped for the documented D-044 reasons.

# Retained Round 121 handoff — fixed command surfaces (superseded)

Implementation base: `d412d9b72dfe42b2fa8289e3bb688348c222d7f2`. Candidate SHA
is recorded after commit. This is a development candidate only; it makes no
independent-verifier verdict or commercial-release claim.

## Implemented behavior summary

- Converted Build, Career, Upgrades, Inspect, Research, Laboratory, and World
  secondary surfaces to explicit fixed-height numbered pages. Inspect metrics,
  presets, and ledger remain complete routes rather than hidden overflow.
- Kept Jobs' settlement and failure/recovery record inline during onboarding;
  its complete workload, queue, dispatch-plan, policy, and rig context is now
  reachable through the labeled Workload comparison overlay pages.
- Moved the Build module catalogue to a fixed drawer above primary navigation.
  Inventory groups are horizontal touch lanes with a fixed drawer close action;
  normal text has no nested vertical catalogue scroll. Module placement closes
  the drawer, preserves the pending handoff through an explicit Build tab
  switch, and Cancel restores the prior drawer/module focus.
- Made Quick Start a fixed four-step dialog with explicit step navigation and
  no hidden inactive step in the accessibility tree. Reduced-motion and
  large-text paths retain readable controls; the Jobs policy page has a bounded
  vertical fallback only when scaled controls exceed its contextual overlay.
- Preserved existing simulation commands, Worker authority, save schema,
  queue/quote/accounting behavior, offline recovery, drag placement, and
  player-authored preferences. Details-close handlers prevent contextual
  surfaces from intercepting the action they explain.
- Added compact-surface geometry/interaction coverage and migrated affected
  navigation tests to explicit drawer/pager/overlay controls.

## Plan requirements covered

- D-053/D-054 fixed command surfaces: no normal-text gameplay page scroll at
  320×693 or 393×742; all top-level destinations and contextual Jobs/Build
  surfaces are explicit, labeled, and reachable.
- First-session handoff remains queue → observe → earn → buy → explicit
  placement. Build selection preserves the pending placement; leaving to a
  different destination cancels it, matching the existing transient boundary.
- Existing horizontal stage/card rails retain stage identity, touch behavior,
  44px actions, and all catalogue entries. No command, economy, schema, or
  Worker behavior changed.
- Large-text/reduced-motion, reload/persistence, drawer close/reopen,
  settlement failure/recovery, and late-game ending routes remain covered by
  focused browser checks.

## Verifier findings resolved

- Resolved the current D-053 implementation gap: later destinations are no
  longer deferred, Jobs secondary content is not hidden behind an onboarding
  token mode, the Build drawer no longer clips below navigation, and the
  explicit detail/close/placement seams preserve reachable actions.
- No verifier report was edited and no acceptance verdict is issued here.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck -- --pretty false
npm run build
npm run lint -- --no-warn-ignored
npm run format:check
npm run test
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npx playwright install chromium
E2E_PORT=4357 npm run test:e2e -- \
  tests/e2e/compact-surfaces.spec.ts --workers=1
E2E_PORT=4355 npm run test:e2e -- \
  tests/e2e/verifier-round-004.spec.ts tests/e2e/phase-3-density.spec.ts \
  tests/e2e/compact-surfaces.spec.ts --workers=1
./scripts/verify --profile=development
```

Playwright uses the ignored repository-local `.cache/ms-playwright` browser
cache. `playwright.config.ts` starts `./scripts/run-e2e` on the deterministic
`E2E_PORT` loopback address and cleans its preview process after each run.

Focused impacted matrix before the gate: `E2E_PORT=4449 npm run test:e2e --
[96 impacted specs] --workers=1` reached 95/96 after the command-surface
migration; the one stale Accepted Queue locator was corrected, then
`E2E_PORT=4451 npm run test:e2e -- tests/e2e/verifier-round-015.spec.ts
--workers=1` completed 2/2. The final canonical run used
`E2E_PORT=4452 ./scripts/verify --profile=development` and recorded
`verification-catalog`, setup, format, lint, typecheck, unit (81 files/417
tests), balance, build, production audit, root browser PWA (268 tests), and
Pages/offline (2 tests) as passed in `.cache/verification/local/summary.txt`.
The development profile intentionally records the M7B commercial gate as
blocked/parked under D-044.

## Important architectural decisions

- `SurfacePager` is presentation-only; only the active page mounts, so hidden
  controls cannot steal focus while numbered tabs preserve route coverage.
- Build's fixed drawer owns only catalogue presentation. Opening, closing,
  swiping, and detail comparison do not dispatch simulation commands.
- Jobs comparison is a fixed `DetailsSurface` with three explicit pages. The
  policy page is the sole contextual large-text vertical fallback; normal text
  remains fit without nested vertical overflow.
- `switchTab` preserves a pending placement only when the target is Build;
  other destinations use the existing transient cancellation boundary.

## Known limitations and risks

- Commercial M7B WebKit/native/performance evidence remains blocked by the
  infrastructure and operator artifacts documented under D-044/Round 118.
- Native VoiceOver/TalkBack speech and physical battery/thermal measurements
  were not rerun by this development candidate.
- The large-text Jobs policy fallback is intentionally a bounded contextual
  scroll; it is not the gameplay viewport and does not change simulation
  state.

## Checks not run

- Native VoiceOver/TalkBack, physical battery/thermal, and strict WebKit
  commercial lanes remain skipped for the documented D-044
  infrastructure/operator reasons.

---

# Retained Round 120 handoff — fresh-loop and dynamic-plan follow-up

Implementation base: `b7f5e0c40cb0bd4e3ff4a73cdad20338cc325321`. Candidate SHA
is recorded after commit. This handoff contains the approved development
revival slice and retains earlier evidence handoffs below for history. It makes
no independent-verifier verdict or commercial-release claim.

## Implemented behavior summary

- Added two explicit Jobs dispatch plans after onboarding. Cash sprint queues
  three tasks from the strongest current expected-net route. Market rotation
  alternates that route with the best distinct unlocked route.
- Kept both plans on the existing `SET_WORKLOAD` plus `QUEUE_JOBS` command path.
  Every accepted task retains its workload identity and quote, and the player
  can pause, inspect, or clear the resulting queue.
- Added deterministic repeat-versus-rotation balance evidence. Across the seven
  declared seeds, both routes remain cash-positive, rotation finishes the same
  twelve-task scenario faster, and rotation preserves value in at least one
  market after saturation.
- Added compact portrait UI cards with immediate expected-net, locked-gross,
  quote-range, tradeoff, and next-action feedback. Unsafe configurations keep
  the plan visible with a reconfigure action and no automatic queueing.
- Added a no-seed browser journey covering guided starter, ordinary earnings to
  the first $4, Precision Cleaner purchase and placement, GPU investment focus,
  a real three-task Market rotation, deliberate Full Precision Model / Long
  Document failure, Quantized Model plus Interactive Chat recovery, and reload.
- Added dynamic measurement that calls the same `dispatchPlanById` selector as
  Jobs over four alternating three-task rounds, verifies actual queued quotes,
  and settles the real command batches. On seven seeds, final money was
  `$9.571–$18.522`, reputation `0.02–0.42`, and simulated time
  `2.712–2.975` hours versus `3.15` hours for static repeated Batch
  Classification. Forecast windows were positive; stochastic failures can make
  an individual actual window negative while every measured run ended
  cash-positive.
- Kept simulation state, schema 7, Worker protocol, ledger accounting,
  purchases, equipment, offline behavior, and the earlier investment-focus
  preference unchanged.
- Added a dated playtest record and updated the revival roadmap, D-051, and
  D-052.

## Plan requirements covered

- Plan §6's observe/modify/run/interpret rhythm is advanced through existing
  quote-locking and demand mechanics without adding a currency, destination,
  command, or save field.
- Plan §20.6 early decision cadence now has a visible post-onboarding route
  choice. The two plans retain exact accounting and explicit player control.
- The fresh route proves the intended play loop from no saved payload through
  first ownership, a capital goal, real dispatch payoff, a visible failure, a
  recovery action, and persisted return state.
- Portrait-first density and accessibility remain covered at 320×693 and
  393×742. Dispatch cards retain 44px controls and no document overflow.
- D-050 remains the investment-focus boundary. D-051 records the dispatch-plan
  choice and D-052 records the fresh-loop and dynamic-measurement contract.

## Verifier findings resolved

- No unresolved FAIL findings were present. Round 118 remains an immutable
  infrastructure BLOCKED report under D-044 and was not relabeled.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck -- --pretty false
npm run lint -- --no-warn-ignored
npx prettier --check src/ui/dispatchPlans.test.ts \
  src/ui/dispatchPlanDynamicBalance.ts tests/e2e/revival-loop.spec.ts \
  docs/revival-roadmap.md .agent/DECISIONS.md .agent/HANDOFF.md \
  .agent/playtests/2026-12-13-dispatch-plans.md
npx vitest run --coverage=false src/ui/dispatchPlans.test.ts \
  src/simulation/dispatchPlanBalance.test.ts \
  src/simulation/progressionBalance.test.ts
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/revival-loop.spec.ts tests/e2e/dispatch-plans.spec.ts --workers=1
./scripts/verify --profile=development
```

Pinned browser and local server launch required scoped host permission on this
macOS environment. The focused E2E lane passed: fresh no-seed journey at
393×742, plan cards at 320×693 and 393×742, and both GPU/Expansion follow-up
paths.

## Important architectural decisions

- `goldilocks-investment-focus-v1` remains an independent UI preference.
- `dispatchPlanOptions` is a pure projection over current unlocked workloads,
  pipeline metrics, demand, and queue reservations. It does not persist or
  mutate the simulation.
- Plan activation submits normal existing commands in one explicit batch. No
  auto-buy, auto-equip, hidden reward, or background policy is introduced.
- The plan balance harness uses the established scenario fixture and does not
  add a production command that skips onboarding.
- The dynamic harness uses the UI selector and command batch directly; it does
  not invent a second economy or rewrite the save.

## Known limitations and risks

- Dispatch plans are deliberately limited to the currently unlocked workload
  catalogue. They do not yet add a contract expiry, bonus currency, or capital
  purchase effect.
- Dynamic route outcomes remain stochastic: an expected-positive window can
  settle below zero after random failures. The measured four-window runs stay
  cash-positive overall, but this is not a guaranteed-profit promise.
- The fresh browser journey covers GPU focus; the seeded browser lane covers
  actual GPU and Workstation Expansion purchase/equipment follow-through.
- Commercial M7B WebKit/native/performance evidence remains blocked by the
  infrastructure and operator artifacts documented in Round 118.

## Checks not run

- `./scripts/verify --profile=development` was not rerun after this follow-up.
  A prior candidate attempt stopped at progression balance for seed `-17` on a
  strict-equality tie; that criterion was repaired and the focused progression
  balance plus impacted unit/E2E checks passed, but the canonical gate remains
  for the independent verifier after these new executable measurement/tests.
- Native VoiceOver/TalkBack, physical battery/thermal, and strict WebKit
  commercial lanes were not rerun because this is a development candidate and
  remain parked under D-044.
- Focused typecheck, lint, formatting, dynamic/ static balance unit tests, and
  the fresh plus seeded portrait E2E lane passed locally.
- The first fresh E2E attempt caught a test-only reload assertion that expected
  a historical success panel to render after reload; the corrected rerun
  verifies the persisted `lastSettlement` record instead and passed.

---

## Retained Round 118 evidence handoff

Implementation base: `2b85b60ac98802228b388179b8f3f343b9a746aa` (Round-118
verifier commit). This candidate adds only the reversible Android operator
session protocol; its exact post-commit SHA is returned with this handoff.
This document makes no independent-verifier verdict or commercial-release
claim.

## Round 119 Android TalkBack operator-session protocol

This section is a pre-capture protocol. The candidate is frozen by the commit
containing this section; before capture, record `git rev-parse HEAD`, require a
clean tree, and do not modify tracked files afterward. Capture only into the
new ignored directory `.cache/m7b/native/round-119-android-operator`.
The generated `operator-submission.json` must retain the exact candidate SHA
and build ID from that capture. Operator edits belong only in that ignored
evidence directory; no evidence is copied into Git.

The first small Android batch is four USB Pixel 6a / Chrome + TalkBack rows,
all for the Build destination:

1. `393×742`, 100% text, normal motion: focus Build and report the exact
   TalkBack utterance including its selected/page state.
2. `393×742`, 200% text, reduced motion: focus the navigation strip, reveal
   the hidden destinations, and report the exact utterances for the reveal
   instruction and first actionable Build control.
3. `320×693`, 100% text, normal motion: repeat the Build focus/selected-state
   check and report the exact utterance.
4. `320×693`, 200% text, reduced motion: repeat the horizontal reveal and
   first-action check and report the exact utterances.

For each row, report the observed spoken words verbatim (including pauses or
repeated labels when audible), the measured `window.innerWidth ×
window.innerHeight` CSS viewport, and the retained screenshot path. Do not
infer a CSS viewport from physical pixels, `adb wm size`, UIAutomator, or the
performance lane; do not paraphrase speech and do not mark a row `PASS` when
the announcement was not heard. The remaining Android rows and all iOS rows
stay `UNVERIFIED` until their own operator sessions.

The reversible machine setup is:

```sh
git status --short --branch
git rev-parse HEAD
M7B_NATIVE_ALLOW_BLOCKED=1 \
M7B_NATIVE_EVIDENCE_DIR=.cache/m7b/native/round-119-android-operator \
M7B_NATIVE_PORT=43180 \
npm run test:native-a11y
```

This capture records Android `settingsBefore`, device/build identity, Chrome
launch, screenshot, hierarchy, logcat, and artifact checksums. It does not
enable TalkBack or mutate animation settings. After confirming the retained
before-settings artifact and exact candidate, start the same deterministic
preview, create `adb reverse`, and open Chrome for the human session; enable
only the recorded TalkBack/reduced-motion settings. Restore every setting,
remove `adb reverse`, and stop the preview at the end. Never enable TalkBack
before the before-settings snapshot exists. The validator is intentionally
deferred: it still requires the iOS half and the complete 64-row submission,
so this first Android batch must be retained as partial evidence rather than
relabeled `PASS`.

## Round 118 M7B evidence summary

- No production game behavior changed. The candidate repairs two evidence
  harness defects exposed by real runs: physical CDP cleanup now closes the
  browser instead of calling the unsupported `disconnect()` method, and iOS
  simulator settings cleanup restores/deletes absent domains deterministically.
  A static tooling regression test covers the browser-close contract.
- Exact focused candidate under test:
  `99d085fc2102b2ad6a05ccbe2bca23dca2c4c884`; build-info version
  `5d8bf540af7a57f7034f`, scope `/`, cache
  `goldilocks-shell:/:5d8bf540af7a57f7034f`.
- Native collector: `BLOCKED`, but device infrastructure completed. Summary:
  `.cache/m7b/native/round-118-99d-native/summary.json`. iOS simulator
  `FE9DEDCB-B1AF-4084-BD56-D267BF75E1A4` (iOS 26.5) and Android Pixel 6a
  `25121JEGR11385` (bluejay, Android 17) were reached; Android was unlocked
  and interactive. Deterministic iOS Safari and Android Chrome captures,
  settings before/after, and checksummed supporting artifacts were retained;
  `settingsRestored:true` for both devices. The native checklist has 64
  `UNVERIFIED` rows. No VoiceOver/TalkBack speech or actual CSS viewport is
  claimed. D-044 blockers are only the required human speech/transcript and
  actual viewport submission.
- Mobile-performance collector: `BLOCKED`. Summary:
  `.cache/m7b/performance/round-118-99d-performance/summary.json`. Chromium,
  WebKit, and physical Android Chrome each ran five runs. Chromium 320×693
  p95 LCP/INP/CLS was `512/88/0`; 393×742 was `224/56/0`. WebKit 320×693
  and 393×742 each retained five samples but each has five correlated
  `WebKit encountered an internal error` offline-navigation errors; both
  cells remain blocked under D-044. Android Chrome on the exact Pixel reports
  actual CSS viewport `411×784`, five samples, p95 LCP/INP/CLS `248/104/0`,
  zero page errors, and physical gate `OBSERVED`. Battery, thermal, memory,
  and window-policy artifacts are checksummed supporting observations, not
  fabricated physical acceptance claims.
- Same-device frozen accepted-build baseline remains `BLOCKED`: the captured
  accepted child did not close its own WebKit gates, so no ratio or baseline
  provenance is inferred. A current or caller-supplied baseline is never
  promoted.
- Retained adversarial probe sources for rounds 102–107 were syntax-checked;
  the round-102 probe returned `findings: []`. No new retained-probe verdict
  is promoted by this handoff; prior immutable reports remain the evidence
  authority.

### Rule-of-Three evidence map

- Normal: five-run Chromium cells at 320×693 and 393×742, plus five-run
  Android Chrome on the unlocked Pixel at actual 411×784; numeric budgets and
  Android page-error checks passed. Native names/speech remain unverified.
- Boundary/recovery: Chromium/WebKit 320×693 and WebKit 393×742 exercised
  offline recovery; WebKit retains the correlated internal error. Physical
  Android resource/window evidence is observed, while native 200% text,
  reduced-motion, and speech still require an operator submission.
- Lifecycle/cross-feature: Android offline/reload and Worker 1×/64× samples,
  browser resource snapshots, and the same-device baseline path ran. WebKit
  offline and baseline gates remain blocked; no broader substitute is promoted.

The single final full-release command attempted for this role turn was:

```sh
VERIFY_EVIDENCE_DIR=.cache/verification/round-118-99d-final \
M7B_PERFORMANCE_DEVICE_ID=25121JEGR11385 \
M7B_PERFORMANCE_ANDROID_CDP_PORT=9282 \
M7B_PERFORMANCE_RUNS=5 \
npm_config_cache="$PWD/.cache/npm" \
PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" \
./scripts/verify --profile=full-release
```

Recorded canonical output: catalog/setup/format/lint/typecheck, unit (`77`
files / `401` tests), balance, build, production audit (`0` vulnerabilities),
and root browser/PWA (`244` tests) passed; WebKit was strictly `BLOCKED` by
the correlated offline-reload internal error at both required widths, and
native was strictly `BLOCKED` by the two operator gates below. The bounded
role turn ended at the canonical mobile-performance step after those results;
the focused exact-candidate performance summary above is the retained
performance evidence. No canonical PASS or release claim is made. Machine
evidence is in `.cache/verification/round-118-99d-final/`; ignored caches are
not committed.

## Implemented behavior summary

- `restoreSimulationState` now gates every supported schema/content record on
  its original deterministic integrity seal before reading migration fields.
  Exact audited schema 3–7 generations migrate through the existing single
  boundary; current/content upgrades reseal deterministically.
- Removed the closed-world unsealed progression reconstruction and mutable
  ledger-corroboration paths. No ownership, topology, ending/meta state,
  evaluation/causal counters, Research/Hype/Lab state, task/quote/accounting
  state, Career progress, RNG, or history is salvaged from absent, stale,
  malformed, tampered, or otherwise invalid integrity.
- Invalid or missing integrity first follows the existing bounded raw recovery
  backup transaction, then resets to a fresh safe run. Recovery status names
  the invalid-integrity reason, what was reset, backup availability, and the
  next action. Unsupported/future/malformed records remain fail-closed and are
  never partially interpreted. Independent UI preferences remain outside this
  simulation reset boundary.
- Raw recovery remains one versioned, bounded, checksummed record. The Worker,
  economy/accounting, navigation, PWA/offline lifecycle, M7C editorial copy,
  and parked M7B contract remain unchanged.
- Regenerated the provenance-bearing golden corpus for every supported public
  generation and malformed/stale/unsealed/tampered/unsupported/future
  boundary. Schema 3–6 fixtures carry documented deterministic seals over
  audited reconstructed historical payloads; the repository does not claim
  unavailable old deployment artifacts contained those seals.
- Made `scripts/generate-save-fixtures.ts` authoritative for fixture payload,
  provenance strings, and JSON formatting by using the pinned Prettier
  dependency during generation. The committed corpus now reproduces
  byte-for-byte on clean and repeated runs; generated JSON is not hand-edited.
- Recorded the completed exact-SHA M7D release-owner receipt in
  `.agent/release-receipts/round-116.md`: hosted Verify `32582068882`, Pages
  deploy `32582472823`, remote `main` at
  `caa334945f5b0a89bc1452609e9b118ba042df01`, live build
  `45330c2e3a0014a55b93`, and the 320×693 smoke result. The receipt does not
  claim M7B/commercial completion.
- Extended `scripts/agent-status` to validate committed exact deployment
  receipts and expose their candidate/build identity separately from live
  verification state. A later receipt/documentation commit remains
  unverified until a fresh Verifier assesses its exact SHA; the status script
  does not silently advance the next gate.
- Added D-048 plus stable routing/acceptance references for the receipt and
  recorded the current M7B infrastructure preflight. No production behavior,
  save semantics, schema, or commercial gate was changed.

## Plan requirements covered

- D-046 audited support catalogue and D-047 sealed-only trust/recovery policy;
  `plan.md` remains unchanged.
- Single-boundary deterministic migration, serialize/restore idempotence,
  legitimate progress/seed/RNG/task/quote/topology/accounting/Career/
  Research/Hype/Lab/history retention for valid sealed fixtures, unique event
  IDs, and no duplicate commands/tasks/deductions/rewards/money/events.
- Transactional invalid-integrity backup-before-reset and concise truthful
  user-visible recovery status.
- Rule of Three: valid sealed migration; malformed/stale/unsealed/tampered
  reset with no progression salvage; reload/offline/PWA A/B lifecycle at 320
  and 393 while retaining the existing engine and presentation contracts.
- M7A release/deployment record: the exact accepted M7D candidate receipt is
  durable, machine-validated, and explicitly separated from M7B commercial
  evidence.
- M7B evidence honesty: native/performance infrastructure remains explicitly
  `BLOCKED`; no Chromium, AX-tree, simulator-only, or locked-device substitute
  is promoted to `PASS`.

## Verifier findings resolved by this candidate

- D-047 supersedes the stale/unsealed salvage assumptions in `V-111-*`,
  `V-112-*`, and `V-113-*`; the implementation removes those trust paths.
- `V-114-001` through `V-114-004` are addressed by the pre-migration seal
  gate, no-salvage reset transaction, bounded recovery status/backup, and
  sealed schema 3–7 fixture coverage.
- `V-115-001` is addressed: the generator's two D-047 provenance strings and
  formatter output now match the committed corpus, and repeated generation is
  idempotent.
- Immutable reports `.agent/verification/round-111.md` through
  `.agent/verification/round-115.md`, their regression tests, and the catalog
  remain untouched. Their regression cases remain present and are aligned to
  the explicitly authorized D-047 semantics; an independent Verifier must
  issue the next report.
- No product verifier finding is claimed resolved in Rounds 117–118. The
  receipt, status, routing, and evidence-handoff changes are
  documentation/verification tooling only and require independent review at
  the exact candidate SHA.

## Setup, startup, and verification commands

Use repository-local ignored caches:

```sh
export npm_config_cache="$PWD/.cache/npm"
export PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright"
./scripts/setup
./scripts/run
```

`./scripts/run` serves Vite on `127.0.0.1:4173`. The pinned Playwright
dependency is in `package.json`; `npm run test:e2e` invokes the managed server,
waits for loopback readiness, and cleans up. Browser binaries and npm data stay
in ignored repository-local caches.

Focused checks completed:

```sh
npm run typecheck -- --pretty false
npm run lint -- --no-warn-ignored
npm run format:check
npm run validate:verification-catalog
npm run generate:save-fixtures
npm run test:save-stability
npx vitest run --coverage=false src/test/agentStatus.test.ts --reporter=dot
sh -n scripts/agent-status
./scripts/agent-status --json
curl -fsSL https://fabian20ro.github.io/goldilocks-engine/build-info.json
git ls-remote origin refs/heads/main
gh run view 32582068882 --repo fabian20ro/goldilocks-engine --json status,conclusion,headSha,headBranch,url,jobs
gh run view 32582472823 --repo fabian20ro/goldilocks-engine --json status,conclusion,headSha,headBranch,url,jobs
M7B_NATIVE_ALLOW_BLOCKED=1 \
M7B_NATIVE_EVIDENCE_DIR=.cache/m7b/native/round-117-preflight \
M7B_NATIVE_PORT=43120 npm run test:native-a11y
npx vitest run --coverage=false src/simulation/saveFixtures.test.ts src/simulation/saveRecovery.test.ts --reporter=dot
E2E_PORT=4174 npm run test:e2e -- tests/e2e/save-stability.spec.ts --reporter=line
E2E_PORT=4174 npm run test:e2e -- \
  tests/e2e/jobs-settlement-provenance.spec.ts \
  tests/e2e/round-012-upgrades.spec.ts \
  tests/e2e/verifier-round-034.spec.ts \
  tests/e2e/verifier-round-035.spec.ts \
  tests/e2e/verifier-round-042.spec.ts \
  tests/e2e/verifier-round-050.spec.ts --reporter=line
E2E_PORT=4174 npm run test:e2e -- \
  tests/e2e/jobs-settlement-provenance.spec.ts \
  --grep "stale future ledger" --reporter=line
E2E_PORT=4174 npm run test:e2e -- \
  tests/e2e/verifier-round-050.spec.ts \
  --grep "one-shot preboot expansion" --reporter=line
```

Results: typecheck, lint, format, catalog, generator execution, save-stability
(`37` tests), and the focused Round-115 fixture/recovery unit lane (`6` tests)
passed. After the generator formatter was made authoritative, its clean output
changed only the two stale provenance strings named by `V-115-001`; a second
run produced the identical working-tree diff. After commit, two clean
`npm run generate:save-fixtures` runs both left the worktree clean.

The retained Round-115 canonical development evidence covered production
behavior and the root/Pages browser lanes (`244/244` root tests, `2/2` Pages
tests). This repair changes only the fixture generator, generated JSON, and
documentation, so the broad canonical gate was not rerun.

One attempted `npm run test:save-stability -- --runInBand` probe was rejected
by Vitest's CLI; the corrected command above was used. Chromium required the
approved host-elevated launch because the default sandbox denied MachPort
bootstrap; the repository-local browser/cache contract was retained.

The prior Round-115 canonical command was:

```sh
VERIFY_EVIDENCE_DIR=.cache/verification/round-115-development-final \
npm_config_cache="$PWD/.cache/npm" \
PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" \
./scripts/verify --profile=development
```

completed setup, format, lint, typecheck, unit (`77` files / `400` tests),
balance, build, production audit, root browser/PWA, and Pages/offline lanes;
the immutable Round-115 report records that evidence. No executable
production save semantics changed in Round 116, so that prior gate was
intentionally skipped for that round.

Round 117's one final canonical candidate gate was:

```sh
VERIFY_EVIDENCE_DIR=.cache/verification/round-117-development-final \
npm_config_cache="$PWD/.cache/npm" \
PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" \
./scripts/verify --profile=development
```

It passed: catalog/setup/format/lint/typecheck, unit (`77` files / `401`
tests), all balance lanes, build, production audit (`0` vulnerabilities),
root browser/PWA (`244/244`), and Pages/offline (`2/2`). The summary recorded
`m7b-commercial-gate=blocked (parked under D-044)` and
`verification=development-candidate`. Browser/cache processes were cleaned up
by the canonical harness.

Round 118's focused native and performance commands were:

```sh
M7B_NATIVE_ALLOW_BLOCKED=1 \
M7B_NATIVE_ENABLE_SETTINGS=1 \
M7B_NATIVE_EVIDENCE_DIR=.cache/m7b/native/round-118-99d-native \
M7B_NATIVE_PORT=43160 \
M7B_NATIVE_BROWSER_SETTLE_MS=6000 \
npm run test:native-a11y

M7B_PERFORMANCE_ALLOW_BLOCKED=1 \
M7B_PERFORMANCE_BROWSERS=chromium,webkit \
M7B_PERFORMANCE_RUNS=5 \
M7B_PERFORMANCE_DEVICE_ID=25121JEGR11385 \
M7B_PERFORMANCE_EVIDENCE_DIR=.cache/m7b/performance/round-118-99d-performance \
M7B_PERFORMANCE_PORT=43166 \
M7B_PERFORMANCE_ANDROID_CDP_PORT=9278 \
npm run collect:mobile-performance
```

Both focused runs returned strict `BLOCKED` for the exact reasons recorded at
the top; the physical Android performance lane itself is `OBSERVED` with
actual CSS viewport `411×784` and five runs. The native validator was not run
because no operator submission exists.

## Important architectural decisions

- `saveSupport.ts` remains the sole D-046 audited policy/provenance table;
  there is no guessed generation list in the engine.
- `hasValidSaveRecordIntegrity` validates the source record's digest over its
  exact pre-migration JSON shape. `sealSimulationState`/migration reseal only
  after structural validation and never repairs an untrusted source.
- Schema 3–6 fixture seals are reproducible derivations from audited source
  and migration history, explicitly labeled as such; no schema bump or
  alternate import path was added.
- The generator serializes with indented JSON then applies the repository's
  pinned Prettier formatter. Generator source, not an independently edited
  fixture, owns provenance and checksum inputs.
- Recovery preserves at most one bounded raw payload with source metadata and
  checksum before replacing the simulation with `createInitialState`.

## Known limitations and risks

- Independent Verifier review remains required; this handoff does not issue
  PASS or release acceptance.
- The receipt records deployment of the exact Round-116 candidate. This
  Round-117 receipt reconciliation and Round-118 evidence candidate are not
  themselves deployed until independent verification and an exact-SHA release
  action complete.
- Parked M7B commercial/native/WebKit/device-performance gates remain open;
  the receipt does not relabel them or substitute Chromium/AX-tree evidence.
- Schema 3–6 fixtures are audited reconstructions rather than surviving byte
  captures; provenance and derivation metadata are committed.
- Recovery backup is best-effort under storage quota/unavailability; status
  truthfully reports when no backup could be preserved.

## Checks not run

- `npm run test:native-a11y:validate`: not run; it requires the human-filled
  submission at
  `.cache/verification/round-118-99d-final/m7b-native-87556/operator-submission.json`.
- Native VoiceOver and TalkBack transcripts remain missing. For each of the
  iOS Simulator and Pixel 6a sessions, the operator must run the 64 generated
  checklist cases at 320×693 and 393×742, 100% and 200% text, reduced motion
  for the 200% cases; enter the exact observed speech in the two transcript
  files; attach per-row `observed`, `speechEvidence`, and `screenshot`; set
  `settingsRestored:true`; and record actual CSS viewport values under both
  `actualCssViewports["320"]` and `["393"]`. Values must be observed, not
  inferred from the device window or replaced with AX/UIAutomator output.
- After that submission is complete, run:

  ```sh
  M7B_NATIVE_EVIDENCE_DIR=.cache/verification/round-118-99d-final/m7b-native-87556 \
  npm run test:native-a11y:validate
  ```

- The focused performance evidence also remains blocked by WebKit's
  correlated offline-reload internal error at both widths and by the frozen
  accepted-build baseline child failing its own WebKit gate. No authenticated
  baseline ratio is available; rerun that lane only after the WebKit
  infrastructure issue and operator evidence are resolved.

## Round 122 detailed handoff — portrait command-surface repair

Implementation base: `88d8edcd00e86da74120be18ba37f19791b1cc6b`. Candidate SHA
is recorded after commit. This is a development candidate only; it makes no
independent-verifier verdict or commercial-release claim.

## Implemented behavior summary

- Repaired established Jobs by splitting the complete post-onboarding route
  into six named pages: selected offer/actions, settlement/recovery, dispatch
  plans, workload choices, accepted queue, and resource policy/current rig.
  The selected page remounts from live active/queued/settlement state without
  changing simulation commands or save data.
- Kept all later destinations complete through explicit page tabs and made
  pager tabs visibly name their semantic section while preserving existing
  accessibility/test labels. Horizontal tab rails remain touch-reachable.
- Repaired Upgrades' second investment goal with the existing focus route on a
  bounded page; both goal buttons remain reachable at 320×693 and 393×742.
- Repaired 200% Build/onboarding layout with fixed readable structural bands,
  an overflow-free horizontal pipeline rail, 44px stage/module/drawer actions,
  and a complete fixed module-drawer interaction. The large-text root keeps
  the command deck vertically scroll-free; only contextual detail surfaces may
  use bounded fallback scrolling.
- Migrated dispatch, reload/offline, recovery, and fresh-loop E2E selectors to
  semantic Jobs pages. Added onboarding large-text drawer reachability and
  contextual policy horizontal/no-vertical-overflow assertions.
- Preserved existing engine commands, Worker authority, save schema, queue and
  quote accounting, offline behavior, placement, and preferences.

## Plan requirements covered

- V-121-001: complete established Jobs context is reachable without page or
  nested vertical scrolling; named pages preserve queue, dispatch, workload,
  settlement, policy, and current-rig actions.
- V-121-002: both post-module investment goals are reachable from the Upgrades
  command surface at the required portrait widths.
- V-121-003: Build and onboarding retain the active pipeline and first module
  action at 200% text with no internal vertical rail scroll or clipped target.
- D-053/D-054/M7C fixed-surface contract remains intact for all eight
  destinations, contextual Jobs comparison, Build drawer, onboarding, reduced
  motion, reload/offline, and late-loop recovery paths.

## Verifier findings resolved

- V-121-001, V-121-002, and V-121-003 are addressed in production layout and
  regression coverage. No immutable verifier report was edited and no
  independent-verifier verdict is issued here.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck -- --pretty false
npm run lint -- --no-warn-ignored
npx prettier --check src/ui/App.tsx src/ui/commandDeck.tsx src/ui/styles.css \
  tests/e2e/first-session.spec.ts tests/e2e/compact-surfaces.spec.ts \
  tests/e2e/helpers.ts tests/e2e/dispatch-plans.spec.ts \
  tests/e2e/revival-loop.spec.ts tests/e2e/verifier-round-120-dispatch.spec.ts \
  .agent/DECISIONS.md .agent/HANDOFF.md
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npx playwright install chromium
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright E2E_PORT=4529 \
  npm run test:e2e -- tests/e2e/verifier-round-121-normal.spec.ts \
  tests/e2e/verifier-round-121-compact.spec.ts \
  tests/e2e/compact-surfaces.spec.ts --workers=1
E2E_PORT=<alternate> ./scripts/verify --profile=development
```

Playwright uses the ignored repository-local `.cache/ms-playwright` browser
cache. `playwright.config.ts` starts `./scripts/run-e2e` on the deterministic
`E2E_PORT` loopback address and cleans its preview process after each run.

Focused evidence: the final portrait/overlay/navigation/persistence matrix
passed 36/36, including both seeded blocking probes, all eight destinations at
320×693 and 393×742, 200% onboarding/drawer reachability, Jobs policy
horizontal/no-vertical overflow, offline reload, and fresh recovery. The
retained Career accessibility follow-up passed 2/2 command-deck tests plus
7/7 verifier-round-037/038/055 tests after restoring 44px large-text tokens,
inputs, and route-detail controls.

Canonical development attempt: the first invocation stopped at format because
the pre-existing Round-121 routing catalog had two non-Prettier-wrapped arrays;
the formatting-only catalog repair preserved its machine-checked content.
The rerun reached the full browser lane: 268/274 passed, with six retained
Career 200% control-size failures. Those controls are repaired and the mapped
focused suites above pass. Per the implementer loop rule, the canonical result
is stale after that executable repair and is handed to the independent
verifier for a fresh exact-SHA run; no canonical PASS is claimed here.

## Important architectural decisions

- Jobs' `SurfacePager` is presentation-only and keyed to live queue/settlement
  context. The existing onboarding deck remains primary until the finite
  handoff completes; no page action dispatches merely by opening or returning.
- Pager tabs expose visible semantic labels from each page's `aria-label`,
  `aria-labelledby`, or component title, while retaining the established
  `${label} section N` accessible name for compatibility with existing
  navigation coverage and adding a semantic description.
- Large-text Build keeps fixed pixel bands and forces module cards back to a
  compact flex layout so the pipeline rail itself has no vertical scroll. The
  policy overlay uses a horizontal two-panel rail rather than a vertical trap.

## Known limitations and risks

- Commercial M7B WebKit/native/performance evidence remains blocked by the
  infrastructure and operator artifacts documented under D-044/Round 118.
- Native VoiceOver/TalkBack speech and physical battery/thermal measurements
  were not rerun by this development candidate.
- Contextual detail/catalogue surfaces may still use their explicitly bounded
  own scroll region; the gameplay deck and normal-text destinations do not.

## Checks not run

- A fresh canonical `./scripts/verify --profile=development` after the Career
  control repair was not looped in this role turn; the documented rerun above
  is stale by protocol and the independent verifier must rerun it on the exact
  committed candidate.
- Native VoiceOver/TalkBack, physical battery/thermal, and strict WebKit
  commercial lanes remain skipped for the documented D-044 reasons.

---

## Round 123 detailed handoff — systematic compact-deck overflow repair

Implementation base: `a05788e4c31136e46236890e8deff68c63ef3da9`. The candidate
SHA is returned with this handoff. This is a development candidate only; it
makes no independent-verifier verdict or commercial-release claim.

## Implemented behavior summary

- Replaced the remaining rem-scaled compact budgets with viewport-pixel page
  budgets for the normal-scale Jobs Dispatch, Upgrades Module Store, and
  Research Frontier/Team surfaces. All eight destinations keep their named
  pager route and fixed gameplay region at 320×693 and 393×742.
- Kept repeated choices in horizontal rails with explicit horizontal overflow
  and hidden vertical overflow. Dispatch plans retain both primary dispatch
  buttons; module comparison summaries, research controls, and Career's
  offline toggle remain visible and reachable.
- Preserved enlarged text instead of changing the requested root size. The
  actual large-text path now removes the remaining 4px settlement nested
  fallback, restores 44px Jobs range inputs, 44px upgrade detail summaries,
  and 44px Research compute controls.
- Kept lower-priority duplicate/editorial copy out of the tightest compact
  decks so the named action surface remains readable; no simulation command,
  save, ledger, or catalogue behavior changed.

## Plan requirements covered

- V-122-001: Jobs Dispatch page stays inside the fixed region and keeps both
  dispatch actions reachable at 320×693 and 393×742.
- V-122-002: Upgrades Module Store page stays inside the fixed region with
  module comparison and placement actions reachable.
- V-122-003/V-122-004: Research Frontier and Research Team pages stay inside
  the fixed region with horizontal range/researcher rails and compute/action
  controls reachable.
- V-122-005: Career Safe freelance-only automation label is at least 44px high.
- D-053/D-054/D-055/D-056: no vertical gameplay scroll, no overflowing nested
  vertical rail, stable named page route, 44px visible controls, and no
  changes to gameplay commands or persistence.

## Verifier findings resolved

- V-122-001, V-122-002, V-122-003, V-122-004, and V-122-005 are addressed in
  production layout and regression coverage. Immutable reports were not
  edited; no independent-verifier verdict is issued here.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck -- --pretty false
npm run lint -- --no-warn-ignored
npx prettier --check src/ui/styles.css \
  tests/e2e/round-123-surface-sweep.spec.ts \
  .agent/DECISIONS.md .agent/HANDOFF.md
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npx playwright install chromium
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright E2E_PORT=4561 \
  npx playwright test tests/e2e/round-123-surface-sweep.spec.ts --reporter=line
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright E2E_PORT=4562 \
  npx playwright test tests/e2e/verifier-round-122-adversarial.spec.ts --reporter=line
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright E2E_PORT=4563 \
  npx playwright test tests/e2e/verifier-round-121-normal.spec.ts \
  tests/e2e/verifier-round-121-compact.spec.ts --reporter=line
./scripts/verify --profile=development
```

Playwright uses the ignored repository-local `.cache/ms-playwright` browser
cache. `playwright.config.ts` starts `./scripts/run-e2e` on the deterministic
`E2E_PORT` loopback address and cleans its preview process after each run.

Focused evidence: `round-123-surface-sweep.spec.ts` passed 7/7, including all
eight destinations and every semantic pager tab at both widths with normal and
real post-load 32px root text, visible-control geometry, nested-scroll checks,
horizontal dispatch reachability, and Career toggle geometry. The retained
Round-122 adversarial suite passed 10/10. Prior normal/compact Round-121 suites
passed 4/4.

## Important architectural decisions

- D-056 records the viewport-pixel budget and 44px physical control contract.
  The change is presentation-only; the named `SurfacePager` pages remain the
  route and the horizontal rails remain native touch/pointer surfaces.
- Large text retains the requested font size. The compact deck gives space to
  primary actions by removing only lower-priority duplicated/editorial copy;
  no old destination is hidden behind a scale token or made reachable by page
  scrolling.

## Known limitations and risks

- Independent Verifier review remains required; this handoff does not issue
  PASS or release acceptance.
- The compact budgets are tuned to the frozen 320×693 and 393×742 portrait
  contracts. A new copy catalogue or third portrait height should extend the
  geometry sweep before changing the budgets.
- Commercial M7B WebKit/native/performance evidence remains blocked by the
  infrastructure and operator artifacts documented under D-044/Round 118.

## Checks not run

- Canonical `E2E_PORT=4566 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright
./scripts/verify --profile=development` reached verification-catalog,
  setup, format, lint, typecheck, and unit successfully (81 files / 417
  tests), then stopped at balance because the sandbox denied the tsx IPC pipe:
  `listen EPERM .../tsx-501/26831.pipe`. Browser and focused checks above are
  independently green; the canonical balance/e2e/package tail remains
  unavailable infrastructure evidence for the Verifier to rerun outside this
  restriction.
- Native VoiceOver/TalkBack, physical battery/thermal, and strict WebKit
  commercial lanes remain skipped for the documented D-044 reasons.

---

## Round 129 RCA repair

Candidate SHA: pending commit

### Implemented behavior summary

- Career response-buffer helpers now hold every Worker message, including
  startup and periodic ticks, until the targeted command-response count is
  reached and then release the original message order. The exact batched
  Career regression now inserts real 500ms-tick gaps before and between
  commands.
- Required PWA shell response bodies, cache writes, and cache validation use a
  15-second per-operation install bound. A stalled candidate rejects, removes
  only its incomplete build-specific cache, reports a bounded diagnostic
  stage/detail through the page, and leaves the active shell and local save
  usable offline.
- PWA diagnostics expose only `data-pwa-stage`, bounded `data-pwa-detail`, and
  the build ID. Lifecycle stages include registering, installing, installed,
  activating, activated, ready, update-rejected, and registration-failed.
- Root and Pages update fixtures now cover delayed candidate response-body
  failure, delayed cache put/match, healthy subsequent convergence, and
  offline recovery. Fixture builds reuse an ignored content-stamped cache when
  the source/toolchain fingerprint is unchanged and rebuild when artifacts are
  missing or malformed.

### Plan requirements covered

- Preserves D-020–D-025 exact Career response attribution and Worker ordering.
- Preserves atomic PWA cache replacement, scoped cache isolation, offline shell
  recovery, save persistence, and no retry-loop policy.
- Adds Rule-of-Three evidence for normal update, malformed/partial or stalled
  candidate recovery, and reload/offline lifecycle on both root and Pages.

### Verifier findings resolved

- No unresolved verifier findings existed at the start of Round 129. This
  candidate addresses the user-approved RCA from hosted runs 49290901142 and 49295304100.

### Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck -- --pretty false
npx prettier --check src/main.tsx src/pwa/service-worker.template.js \
  scripts/build-pwa-update-fixtures.mjs tests/e2e/career.spec.ts \
  tests/e2e/pwa-update.spec.ts
E2E_PORT=4521 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npx playwright test tests/e2e/career.spec.ts --grep 'batched policy change' \
  --config=playwright.config.ts --reporter=line
E2E_PORT=4527 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npx playwright test tests/e2e/pwa-update.spec.ts \
  --config=playwright.config.ts --reporter=line
node scripts/build-pwa-update-fixtures.mjs
```

Focused results: Career `17 passed`; PWA update `22 passed`; the immediate
fixture-builder rerun reported `PWA update fixtures are current, reusing cached
builds.` Canonical `./scripts/verify --profile=development` completed catalog,
setup, format, lint, typecheck, `419 passed` unit tests, all balance lanes,
build, production audit (`0 vulnerabilities`), root browser (`319 passed`),
and Pages offline (`2 passed`). The first canonical attempt stopped at format
because these newly edited handoff/decision sections had not yet been
Prettier-formatted; formatting was repaired before the successful rerun.

### Important architectural decisions

- The update deadline is per required response body/cache operation, so a
  valid slow asset does not consume an unbounded install and no global retry
  loop is added.
- Diagnostics are best effort and bounded. A diagnostic failure cannot change
  install or save semantics.
- The fixture cache fingerprint includes HEAD, working-tree status, binary diff
  from HEAD, Node/Vite runtime inputs, and complete output validation. It is
  ignored build output and is invalidated by source/toolchain changes or
  missing/corrupt artifacts.

### Known limitations and risks

- The 15-second deadline is a conservative browser-shell bound and should be
  revisited only with production deployment timing evidence.
- Native/WebKit/device M7B evidence remains parked under D-044.

### Checks not run

- Full-release `./scripts/verify --profile=full-release` remains intentionally
  unrun; its WebKit/native/device lanes are parked under D-044.
- Full hosted verification and deployment are intentionally left to the
  Orchestrator and fresh independent Verifier.

# Candidate handoff — Round 139 satisfying progress feedback

Implementation base: `5acc8a394402085738bed427dcd060aa01643d28`. Candidate SHA
is returned after commit. Development candidate only; no independent verifier
verdict or release/deployment claim.

## Implemented behavior summary

- Added pure `progressFeedback` boundary selectors. New Worker-published
  settlement transitions use the exact structured ledger settlement fields and
  aggregate fast/batched completions; gross payout, paid operating cost, net,
  success/failure counts, and workload remain truthful. The first state is a
  reload baseline, so a durable `lastSettlement` never replays as fresh.
- Added a transient header-anchored payout/upgrade toast. It stays below the
  info/settings actions, uses a solid bounded surface, and expires without
  mutating simulation state. Upgrade phases are explicit: `OWNED`, `INSTALLED`,
  `ONLINE`, `EQUIPPED`, `BYPASSED`, or `UPDATED`; metric chips are calculated
  from before/after pipeline metrics and topology.
- Added a compact next-target rail to Jobs: semantic module pictogram, current
  purchase price, live money-funded percentage, and a 5px meter. It shows
  `owned · place it` / `active now` only from actual ownership/topology and
  keeps target controls player-controlled. Existing exact accounting remains
  in the disclosure/Inspect routes.
- Added live activity state to the workstation and pipeline. Sheen, pulse, fan,
  screen, and connector motion require `activeTask !== null && !paused`;
  queued, paused, idle, and `prefers-reduced-motion` states remain static.
- Reworked the normal compact onboarding Jobs settlement into fixed outcome,
  funding, and totals rows. Payout, target art/meter, run totals, comparison,
  and Queue/Pause/Clear remain readable at 320×640 and 393×742 without page
  scroll. Captures are ignored under `output/playwright/round-139/`.

## Plan requirements covered

- `plan.md` §§20.1/20.5–20.7 and the restrained reward/progress requirements
  (§§20.6, 20.6 “Restrained reward and progress feedback”): exact settlement
  accounting, short localized payout/failure feedback, next-affordable progress,
  honest purchase-versus-placement consequence, reduced-motion equivalence,
  progressive disclosure, 320/393 and 200% fixed-deck boundaries.
- Existing engine, quote locking, ledger, Worker, save schema, persistence,
  offline shell, navigation, economy, and bottom-tab-only routing unchanged.
- D-044 development gate remains the canonical local verification profile;
  parked commercial M7B evidence remains out of scope.

## Verifier findings resolved

- No unresolved verifier finding was assigned to Round 139 at scope start
  (Round 138 was PASS). Independent verification must evaluate this exact
  candidate SHA.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npm run build
npx vitest run src/ui/progressFeedback.test.ts src/ui/settlementProvenance.test.tsx src/ui/verifierRound079.test.tsx --coverage=false
E2E_PORT=4865 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-139-progress-feedback.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-139-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4862 \
  ./scripts/verify --profile=development
```

Focused checks before the canonical gate: typecheck PASS; build PASS; 11
retained/focused UI tests PASS; Round 139 Playwright 6/6 PASS. The first
un-escalated canonical attempt stopped at the sandbox `tsx` IPC `listen EPERM`;
the escalated final run completed all applicable development lanes.

## Important architectural decisions

- Transition selection is pure and compares published state plus newly appended
  structured ledger events. It does not infer a new payout from milestone
  recognition, DOM text, wall-clock time, or durable notice presence.
- Toast placement is absolute inside the existing header, below its natural
  height, so it never covers contextual info/settings or changes the fixed
  Jobs deck budget. It is not a second navigation surface.
- The funding target reuses the onboarding recommended module or the player's
  selected useful target; it never creates a new goal or economy value. The
  pictogram is the existing SVG pipeline glyph registry.
- Motion classes are derived from the same live active/paused state already
  exposed by the engine. CSS remains a visual projection; reduced motion uses
  the existing shell-wide animation cancellation.

## Known limitations and risks

- Toasts are session-local visual feedback and intentionally disappear after
  4.2s; the durable settlement/upgrade result remains available in Jobs,
  Upgrades, Details, and Inspect. No notification queue or new persistence
  field was added.
- At 320px, compact settlement overview text is deliberately ellipsized after
  the short outcome; the complete workload, gross/cost/net values remain in the
  toast and existing accounting disclosure.
- Full-release commercial, WebKit/native, and performance lanes remain parked
  under D-044 and were not claimed here.
- No push or deployment performed; independent verifier must inspect and issue
  its own verdict.

## Checks not run

- Full-release profile not run: explicitly parked under D-044.
- Full-release commercial/WebKit/native/performance lanes remain parked under
  D-044.
- No deployment or push performed.

## Final canonical result

- `./scripts/verify --profile=development` passed with repository-local npm and
  Playwright caches: catalog, setup, format, lint, typecheck, 83 unit files /
  428 tests, all balance lanes, build, production audit (0 vulnerabilities),
  371 root browser-PWA tests, and 2 Pages-offline tests. Exit code 0.
- The run reported `m7b-commercial-gate=blocked` as the intentional D-044
  parked status; this is not part of the development candidate gate.

## Final evidence

- Ignored captures: `output/playwright/round-139/funding-progress-393.png`,
  `settlement-payout-393.png`, `settlement-payout-393-subsequent.png`,
  `settlement-payout-320.png`, `settlement-payout-320-subsequent.png`,
  `pipeline-processing-393.png`, and `upgrade-owned-393.png`.

# Candidate handoff — Round 140 settlement accounting repair

Implementation base: `b8637be989a7af28050fca2906f395872efaa1bd`. Candidate SHA
is returned after commit. Development candidate only; no independent verifier
verdict or release/deployment claim.

## Implemented behavior summary

- Repaired `V-139-001`: compact settlement feedback now uses a two-row layout
  at 320px so the workload, signed net, gross, and paid-cost values remain
  visible; failure cause wraps separately instead of truncating the net.
- Repaired `V-139-002`: `selectSettlementTransition` carries the exact paid
  operating-cost total from structured settlement ledger events. The toast
  displays that value, including zero and partial cash-floor payments, while
  configured cost remains in the existing accounting disclosure.
- Added independent Round 140 browser coverage for normal 320/393 settlement,
  reload no-replay, partial paid-cost failure, batched settlement, 200% text,
  and explicit placement metric impact. Captures are ignored under
  `output/playwright/round-140/`.

## Plan requirements covered

- `plan.md` §20.6 restrained progress feedback: complete gross/paid-cost/net
  failure/success pulse, compact portrait readability, and truthful recovery.
- D-074/D-075 event-bound progress feedback, no replay after reload, and
  purchase-versus-installation metric honesty.
- Existing engine, quote locking, ledger, Worker, save schema, persistence,
  offline shell, navigation, economy, and fixed-deck/no-scroll behavior remain
  unchanged.

## Verifier findings resolved

- `V-139-001` — 320px settlement toast no longer clips the required net amount;
  retained independent probe passes.
- `V-139-002` — failure toast now reports `settlementOperatingCostPaid`, not
  configured cost; retained zero-cash probe and new partial-cost probe pass.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npm run build
npx vitest run src/ui/progressFeedback.test.ts src/ui/settlementProvenance.test.tsx src/ui/verifierRound079.test.tsx --coverage=false
E2E_PORT=4903 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- \
  tests/e2e/round-139-progress-feedback.spec.ts \
  tests/e2e/verifier-round-139-adversarial.spec.ts \
  tests/e2e/round-140-progress-repair.spec.ts --reporter=line
VERIFY_EVIDENCE_DIR=.cache/verification/round-140-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4904 \
  ./scripts/verify --profile=development
```

Focused evidence before the final gate: typecheck PASS; focused Vitest 12/12;
retained Round 139 independent probes 4/4; candidate Round 139 plus Round 140
portrait/partial/batch/reload/upgrade matrix 14/14. Final canonical results
are recorded below after the one final development run.

## Important architectural decisions

- The helper preserves both configured and paid operating-cost concepts. New
  current-engine ledger events always provide the paid field; the presentation
  fallback only serves older event history that predates that field.
- The compact settlement toast expands horizontally within its existing header
  anchor by moving the ledger row below the copy. It remains pointer-transparent
  and does not change the fixed Jobs deck budget or cover info/settings.
- Upgrade impact is still derived only from the explicit placement event and
  before/after metrics; purchase remains `OWNED` with no live metric delta.

## Known limitations and risks

- Toasts remain session-local visual feedback and disappear after 4.2s; durable
  settlement/accounting and upgrade details remain in Jobs, Details, Inspect,
  and the ledger.
- Full-release commercial, WebKit/native, and performance lanes remain parked
  under D-044.
- No push or deployment performed; independent verifier must inspect and issue
  its own verdict.

## Checks not run

- Full-release profile not run: explicitly parked under D-044.
- No deployment or push performed.

## Final canonical result

- `./scripts/verify --profile=development` passed with repository-local npm and
  Playwright caches: catalog, setup, format, lint, typecheck, 83 unit files /
  429 tests, all balance lanes, build, production audit (0 vulnerabilities),
  379 root browser-PWA tests, and 2 Pages-offline tests. Exit code 0.
- The run reported `m7b-commercial-gate=blocked` as the intentional D-044
  parked status; this is not part of the development candidate gate.

## Final evidence

- Ignored captures: `output/playwright/round-140/settlement-corrected-320.png`,
  `settlement-corrected-393.png`, `settlement-partial-393.png`,
  `settlement-batch-393-large.png`, `upgrade-owned-393.png`, and
  `upgrade-impact-393.png`.

# Candidate handoff — Round 145 return briefing

Implementation base: `e758864ba9e99f63afc39e7722ef69103fc5cf50`. Candidate SHA
will be returned after the final commit. Development candidate only; no
independent verifier verdict or release/deployment claim.

## Implemented behavior summary

- Startup offline completion now produces a compact `While you were away`
  return briefing after the exact Worker boundary is durably acknowledged.
- The card shows real freelance hours, gross, configured costs, current cash,
  newly affordable modules, durable Career progress, and a single next action.
  The action opens Upgrades when a module became affordable, otherwise Career.
- Exact hours, gross, costs, and the engine constraint remain available behind
  one closed accounting disclosure. Dismissal is session-only and clears the
  transient return recap without touching the saved simulation.
- A separate compact cue appears when the player was away with safe freelance
  automation disabled. It links to the existing Career policy surface and
  never enables or edits policy automatically.
- The visual result uses the current workshop's real anime scene as a banner
  when the portrait/desktop card has room. The 200% short portrait keeps the
  decision card single-screen and hides only that optional banner.
- Sub-minute elapsed windows are ignored, so ordinary reloads do not open a
  blocking return surface. Manual navigation dismisses the card. The Career
  setup action selects section 7 and opens the existing editable policy form.
- The opportunity cue is mutually exclusive: a fully funded target shows
  `READY` and any other newly ready count; only a still-funding target shows
  `Funding in progress`.
- Startup context is exposed as presentation-only values from `useSimulation`.
  No save field, command, currency, route, Worker protocol, or offline policy
  semantics changed. Existing durable acknowledgement and failed-save gating
  remain authoritative.

## Plan requirements covered

- D-044/D-045 compact, minimal-copy, portrait presentation with exact details
  behind contextual disclosure.
- Offline return continuity with truthful results, recovery, reload, and
  explicit player-directed next action. No automatic purchase or scheduling.
- 44px actions, 320/393px portraits, 200% text, desktop, reduced motion,
  accessibility, and no nested horizontal overflow.
- `plan.md` and immutable verifier reports untouched. D-080 records the
  return-briefing decision.

## Verifier findings resolved

- No unresolved verifier finding was present at the supplied Round 144 base.
  Independent verification must evaluate this exact candidate SHA.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npx vitest run --coverage=false src/ui/careerFeedbackTransactions.test.ts
E2E_PORT=4894 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-145-return-briefing.spec.ts
E2E_PORT=4909 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-145-return-briefing.spec.ts
E2E_PORT=4911 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-145-return-briefing.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-145-final2 \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" \
  ./scripts/verify --profile=development
```

Focused return evidence passed 4/4 on the final focused run, including funded
and still-funding opportunity states. Career/offline
and fixed-shell regression evidence passed 38/38. Unit evidence passed 2/2;
typecheck and lint passed. Captures under `output/playwright/round-145/` cover
return and next-choice states at 393px, 320px, 320px/200% text, and desktop,
plus disabled-policy setup at 320px/200% text.

## Important architectural decisions

- An unmatched startup offline boundary is marked `offline-return` in the
  session-only feedback object. Registered scheduled/manual actions retain
  their existing `career-action` behavior and do not open the shell briefing.
- Newly affordable modules are computed from the current unowned catalogue and
  the cash delta from the exact projection. They are presented as opportunities
  only; buying remains an explicit Upgrades action.
- The concise opportunity cue contains only real ready-item counts, measured
  progress, or a short funding state; the generic savings sentence is omitted
  to avoid clipped copy at compact widths. The funding state is suppressed
  when the target is already READY.

## Known limitations and risks

- The return briefing uses the existing Career projection and cash delta. It
  reports expected Career progress and configured costs, while exact causal
  details remain in Career's existing report and ledger.
- Full-release commercial, WebKit/native, physical-performance, memory,
  battery, and thermal lanes remain parked under D-044.
- No deployment or push performed by this candidate.

## Checks not run

- An earlier stale canonical attempt in `.cache/verification/round-145-final`
  reached 344 passed, 5 failed, and 1 interrupted before it was stopped. The
  failures were the Round 124 fixed-notice reload pair, Round 138 workshop
  persistence, and Round 139/140 progress reload probes; the focused
  replacement regression now passes 38/38 after the return-card threshold and
  navigation dismissal fixes.
- One canonical development attempt was started at
  `VERIFY_EVIDENCE_DIR=.cache/verification/round-145-final2` before the final
  banner/copy delta. It reached root-browser-pwa with 177 passed, then was
  interrupted at Round 133 dispatch-recognition; 1 test was interrupted and
  212 did not run. The focused replacement checks above pass. A fresh
  canonical gate was not rerun in this role turn after the executable delta,
  per the one-gate-per-turn handoff rule; the verifier should run it on this
  exact candidate SHA.
- Full-release profile and deployment are intentionally not run.

## Final evidence

- Focused unit: `src/ui/careerFeedbackTransactions.test.ts` (2/2).
- Focused browser: `tests/e2e/round-145-return-briefing.spec.ts` (4/4).
- Career/offline regression: Career + fixed-shell + Round 138–142 suites
  (38/38).
- Ignored captures: `output/playwright/round-145/`, including
  `return-not-funded-393.png`.

# Candidate handoff — Round 151 optional Career specialization

Implementation base: ecfe70cba284c70126d10eaf63fc8918a7a0b520. Candidate SHA
is returned separately after the final commit. Development candidate only; no
independent verifier verdict or release/deployment claim.

## Implemented behavior summary

- Added three optional, permanent-for-this-run Career paths after three
  completed evenings: Client craft, Cup contender, and Product studio.
- Kept a neutral generalist viable. The choice is not automatic and closes
  safely without changing the save. One guarded Worker command commits the
  explicit selection; premature, invalid, repeat, and ended-run attempts are
  rejected.
- Routed specialization effects through authoritative Career route execution,
  evening projections, three-night strategy projections, offline gross/safety
  checks, and personal-goal route forecasts with existing rounding.
- Added real comparison cards using the same three-night mixed route plan,
  visible cash/Cup/Deskflow deltas, selected-path confirmation, Info prose,
  existing route glyphs, and Plan 3 nights path/effect context.
- Preserved schema 7. Current schema-7 saves missing the new nullable field
  restore as neutral and reseal with a migration step. Sealed impossible
  premature specializations fail closed. New runs reset to neutral.
- Added focused engine balance, command-boundary, offline, save-compatibility,
  and responsive Worker-backed Playwright coverage. Captures are under
  output/playwright/round-151/.

## Plan requirements covered

- User-approved long-term strategy differentiation with meaningful
  route-specific tradeoffs and no dominant universal upgrade.
- Career route/evening behavior, strategy projections, offline safety, goal
  projections, save/reload lifecycle, neutral compatibility, and explicit
  irreversible confirmation.
- Existing Career fixed surfaces only. No new tab or scroll rail. Controls
  remain covered at 320px, 393px, desktop, and 200% text.

## Verifier findings resolved

- No unresolved verifier finding was present at the supplied Round-150 PASS
  base.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npm test
npx vitest run --coverage=false src/simulation/careerSpecializations.test.ts \
  src/ui/careerStrategies.test.ts src/ui/careerView.test.tsx
E2E_PORT=4922 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-150-career-strategies.spec.ts \
  tests/e2e/round-151-specialization.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-151-final-2 \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4925 \
  ./scripts/verify --profile=development
```

Focused checks: format, lint, typecheck, 87 unit files / 450 tests, Round-150
Career 2/2, Round-151 specialization 2/2, fixed-deck/hit-testing 10/10, and
`git diff --check` passed. Captures are under `output/playwright/round-151/`.

Final canonical development gate: exit 0. Evidence is in
`.cache/verification/round-151-final-2`: catalog valid; format, lint,
typecheck, 450 unit tests, all balance lanes, build, and production audit
passed; root browser 418/418 and Pages offline 2/2 passed. The expected
development-only `m7b-commercial-gate=blocked` remains parked under D-044;
full-release lanes were not requested or run.

## Important architectural decisions

- CareerState.specialization stays inside schema 7 and accepts missing legacy
  values only as neutral during structural validation. Restore adds null,
  records a migration note, and reseals the complete current state.
- Route modifiers are deterministic multipliers applied at the same point as
  existing route formulas. The Cup path's ongoing product downside is lower
  released revenue; no hidden debt multiplier remains.
- Preview candidates are cloned states only. The Worker/save boundary changes
  only after the explicit command and durable response.
- The chooser uses existing navy/gold styling and SVG route glyphs. Large text
  hides secondary prose, preserves short path names and colored deltas, and
  keeps confirmation/cancel reachable without an inner scroll surface.

## Known limitations and risks

- Forecasts are expected-value projections and can diverge after later rig,
  evaluation, release, or economy changes. The UI labels the shared three-night
  comparison as a forecast.
- Specialization remains local to one run. It does not add meta-progression,
  cloud sync, accounts, or a new navigation destination.
- Full-release M7B WebKit/native/performance lanes and deployment are not run.
- An earlier pre-fix gate is retained at `.cache/verification/round-151-final`;
  it exposed the clipped Path trigger and was superseded by the passing
  post-fix `round-151-final-2` evidence above.

## Checks not run

- No independent Verifier round or deployment was performed by this role.
- The exploratory npm test -- --runInBand variant was not applicable because
  Vitest rejects that Jest-only option; canonical npm test passed instead.

## Final evidence

- output/playwright/round-151/chooser-320-large.png
- output/playwright/round-151/confirmed-393.png
- Final canonical evidence: `.cache/verification/round-151-final-2`.
- Candidate commit: returned separately after clean-status verification.

# Candidate handoff — Round 153 hosted-geometry and clock-isolation repair

Implementation base: `b5b6591c13c6b52f5d99f32bf4470b8fd4e67d49`. Candidate SHA
is returned separately after commit. Development candidate only; no independent
verifier verdict or release/deployment claim.

## Implemented behavior summary

- Fixed Career overlay intrinsic sizing with explicit `min-width: 0`,
  `max-width: 100%`, and bounded heading width so Linux/fallback metrics at
  320px and 200% text cannot push the heading outside the fixed deck.
- Round-149 strategy probes isolate periodic ticks at the Worker boundary,
  retaining every sealed-save byte equality assertion through reload/offline
  lifecycle cases without changing passive play or persistence.
- Round-058's three-response harness now buffers all Worker messages,
  including ticks, until the declared command boundary, preserving the offline
  recap assertion under hosted scheduling.

## Plan requirements covered

- D-082/D-083: presentation-only strategy overlay remains projection-only,
  explicit Load tonight remains the only draft handoff, no inner scroll, and
  44px actions remain covered by the existing focused browser matrix.
- D-084/D-085: specialization chooser remains fixed, visual, no-scroll, and
  accessible at 320/393px and 200% text.
- D-062/D-020: ordered Worker evidence retains command/tick ordering and
  durable offline recap attribution without changing engine or save semantics.

## Verifier findings resolved

- Hosted Linux geometry overflow (`DIV.details-heading`) at round-151 320px /
  large text and round-149 strategy geometry: fixed overlay min/intrinsic width
  boundary; existing geometry assertions retained.
- Round-149 strategy byte equality failures (`tick: 0` → `tick: 500`):
  deterministic probe clock isolation; production passive ticking remains
  unchanged.
- Historic round-058 missing `Latest evening result`: ordered harness now
  buffers periodic ticks with the three command responses; recap assertions
  unchanged.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npx vitest run --coverage=false src/ui/useSimulation.test.tsx \
  src/ui/careerView.test.tsx src/ui/careerFeedbackTransactions.test.ts
E2E_PORT=4956 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-151-specialization.spec.ts \
  tests/e2e/verifier-round-149-adversarial.spec.ts \
  tests/e2e/verifier-round-058.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-153-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4956 \
  ./scripts/verify --profile=development
```

Post-delta focused checks passed: typecheck, lint, format, diff check, the
18-test focused unit set, and 7/7 hosted-failure regression browser probes.
The interrupted canonical development gate reached 402/424 root browser tests
before stopping with unrelated historical failures in verifier rounds
030/141/144, so it is stale evidence for this final delta.

## Important architectural decisions

- Production Worker clock and persistence semantics remain unchanged. The
  verifier clock isolation is test-only; the test still compares complete
  serialized sealed saves byte-for-byte and exercises reload/offline paths.
- The fixed-width CSS guard is scoped to the existing Career Details surface;
  no new navigation, scroll rail, or hidden action was introduced.

## Known limitations and risks

- Strategy preview probes intentionally isolate the Worker clock in test setup;
  real players retain passive simulation and persistence while browsing plans.
- Hosted Linux/browser and Pages lanes depend on the repository-local
  Playwright cache and may still expose unrelated PWA timing failures; those
  are not changed by this candidate.
- No publish/deployment performed by this role.

## Checks not run

- Independent Verifier round and deployment/publication are not run by this
  role.
- Full-release M7B WebKit/native/performance lanes are not run unless covered
  by the final development gate profile.

## Final evidence

- Focused post-delta evidence: 7/7 passed across 320/393 and 200% text seams,
  strategy byte equality, offline recap, and specialization geometry; 18/18
  focused unit tests also passed.
- Canonical evidence: `.cache/verification/round-153-final`; it reached 402/424
  root-browser tests before interruption, with unrelated historical failures
  in verifier rounds 030/141/144. This evidence is stale after the final
  production-clock removal and is not an acceptance claim.
- Candidate commit: returned separately after clean-status verification.

# Candidate handoff — Round 154 Linux large-text and unit-gate repair

Implementation base: `2228b3c6cf4feb52fd1d9da8d8405cf1f092ef13`. Candidate SHA
is returned separately after commit. Development candidate only; no independent
verifier verdict, push, or release/deployment claim.

## Implemented behavior summary

- Repaired the canonical covered unit lane with scoped 20-second budgets on the
  seven-seed dispatch-plan and six-seed progression computational sweeps. All
  assertions remain unchanged; the default timeout no longer stops coverage
  instrumentation before the full matrix completes.
- Made the fixed Career overlay resilient to Linux/fallback font metrics at
  320/393px and 200% text: overlay-only margin/padding inflation is removed,
  confirmation/comparison text is explicitly compacted, numeric rows remain
  breakable, and Info/actions retain their visible/no-scroll contract.
- Added committed wide-fallback-font probes to the affected strategy and
  specialization geometry tests, preserving every existing assertion.

## Plan requirements covered

- V-153-001 / repository testability: the exact development gate's covered
  unit command can complete its full deterministic dispatch sweep without
  weakening assertions or changing production behavior.
- D-082/D-083: strategy outcomes, goal, Info, Load tonight, and fixed-deck
  geometry remain projection-only and reachable at 320/393px and 200% text.
- D-084/D-085: specialization tradeoffs, confirmation, Info, cancel, and
  44px actions remain visible, hit-testable, and inside the fixed surface.
- D-087: fallback font metrics are an explicit regression boundary; no inner
  vertical scroll or hidden required action was introduced.

## Verifier findings resolved

- `V-153-001`: scoped the single computational `dispatchPlans` lifecycle test
  to 20 seconds; the complete 88-file/454-test covered unit suite passes.
- The first Round154 canonical attempt exposed the same coverage-sensitive
  timeout in `progressionBalance.test.ts` for seeds `-10000` and `10000`; the
  six-seed test now has its own 20-second scope, with assertions unchanged.
- Hosted run `50340180747`, job `155290364760`, three Linux large-text failures:
  the strategy panel reported expected `<=571`, received `586`; the
  specialization Info hit test reported `P:true/true/false`; and the
  independent specialization panel reported `panelOverflow: true`. The
  overlay-specific sizing and explicit large-text confirmation rules address
  the shared fallback-metric growth seam.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
npm run validate:verification-catalog
npm test
E2E_PORT=4970 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-150-career-strategies.spec.ts \
  tests/e2e/round-152-specialization.spec.ts \
  tests/e2e/verifier-round-152-lifecycle.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-154-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4960 \
  ./scripts/verify --profile=development
```

Focused evidence after the timeout repair: format, lint, typecheck, catalog,
`npm test` 88/88 files and 454/454 tests, and the nine retained-plus-additive
geometry/lifecycle E2E tests passed. The retained tests run first against the
default production font stack; additive probes then inject the wide `Courier
New` fallback metric stack and retain the same geometry assertions.

## Important architectural decisions

- Production simulation, Worker, save, and persistence semantics are untouched;
  V-153-001 and the progression timeout are resolved at test boundaries only.
- The CSS repair is scoped to the existing large-text Career overlay. It uses
  explicit pixel typography for secondary confirmation data where doubled rem
  inheritance was the source of intrinsic growth, while preserving visible
  numeric tradeoffs and breakable long values.

## Known limitations and risks

- The wide fallback-font probe is a deterministic browser approximation of
  hosted Linux metrics; the independent hosted verifier remains the acceptance
  authority.
- Full-release M7B WebKit/native/performance lanes and publication are not run
  by this role.

## Checks not run

- Independent Verifier round and deployment/publication are not run by this
  role.

## Final evidence

- Focused E2E after the additive probe split: 9/9 passed across strategy,
  specialization, lifecycle, 320/393px portraits, default and 200% text,
  wide fallback metrics, Info hit testing, and no-inner-scroll checks.
- Focused unit: 88 files / 454 tests passed with coverage; both scoped balance
  sweeps completed under their 20-second budgets.
- First canonical attempt stopped at the unit lane on the progression balance
  seeds `-10000` and `10000`; the scoped test budget fixed that coverage-only
  timeout without changing assertions. The final development gate then exited
  0: catalog/setup/format/lint/typecheck passed, unit 88 files/454 tests,
  root browser-PWA 424/424, Pages/offline 2/2, balance/build/production audit
  passed, and M7B remained explicitly parked under D-044.
- Canonical evidence directory: `.cache/verification/round-154-final`.
  The additive test split was focused-verified after this gate; no second
  canonical gate was run because executable production changes were complete
  and the repository protocol allows one final gate per role turn.
- Candidate commit: returned separately after clean-status verification.

# Candidate handoff — Round 161 PWA lifecycle handoff repair

Implementation base: `d32ba7c818b092dec4c5bc9b31f99e5875db9cfc`. Development
candidate only; no independent verifier verdict, publication, or deployment.

## Implemented behavior summary

- Resolved `V-160-001` while retaining `V-159-001`, `V-158-001`, and
  `V-157-001`: startup registration begins before the per-scope lock, so a
  failed manifest request is observable without a lock-induced delay.
- Removed the global `ServiceWorkerRegistration.prototype.update` mutation.
  App-owned repair calls use a local, event-driven settle barrier; external
  native `registration.update()` callers retain the browser API and timing.
- Repair uses the byte-distinct alias first, falls back to canonical `sw.js`
  when the host does not publish aliases, and rejects redundant candidates
  immediately. Later observed builds queue behind the current repair.
- A sibling document that finds the target worker already active/activating
  waits for that lifecycle instead of starting another install. A stale page
  no longer repairs a valid active future deployment backward to its own app
  build; controller reconciliation performs the normal update reload.
- Strict embedded build, URL, cache, complete-shell, controller, save, and
  offline assertions remain unchanged. No retry loop, polling, sleep, or
  weakened assertion was added.

## Plan requirements covered

- D-044 / D-047 / M7D: PWA update, reload, offline, save stability, and
  root/Pages scope isolation.
- D-090–D-095: strict identity and cache validation, bounded alias repair,
  native external-update contract, and cross-document lifecycle handoff.
- No `plan.md` or immutable verification report edits.

## Verifier findings resolved

- `V-160-001`: failed-manifest observation is no longer deferred by the lock;
  duplicate same-target installs no longer strand the registration in
  `installing` during A→B refresh.
- Prior `V-159-001`, `V-158-001`, and `V-157-001` behavior retained.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
E2E_PORT=5232 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/pwa-update.spec.ts \
  --grep "installs and atomically refreshes" --repeat-each=10
E2E_PORT=5233 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/verifier-round-029.spec.ts --repeat-each=10
E2E_PORT=5234 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts --repeat-each=10
E2E_PORT=5235 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/pwa-update.spec.ts \
  --grep "keeps (root|pages) version A usable when version B cannot complete its cache" \
  --repeat-each=10
E2E_PORT=5236 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/verifier-round-141-adversarial.spec.ts \
  --repeat-each=5
VERIFY_EVIDENCE_DIR=.cache/verification/round-161-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5225 \
  ./scripts/verify --profile=development
```

Focused post-fix evidence: format/lint/typecheck passed; atomic A→B 20/20;
Round 029 native external-update A→B→C 10/10; Round 028 stale-URL 20/20;
failed-install/offline recovery 20/20; and Round 141 readiness 10/10.

The one canonical development gate was run before the final handoff guard and
failed one root A→B browser test after 410 passes (the failing state had both
caches and a target `installing` worker); no second canonical gate was run
after the executable repair because the role protocol permits one final gate
per turn. The verifier should rerun the canonical command on this candidate.

## Important architectural decisions

- `ServiceWorkerRegistration.prototype` is untouched. Only the app's repair
  transaction waits for update lifecycle completion.
- Alias repair is bounded and event-driven. Canonical fallback supports hosts
  that omit generated alias files. A target active worker is a handoff, not a
  trigger for another update job.
- A valid active future deployment is allowed to win across stale documents;
  stale documents reload through controller reconciliation instead of
  fighting it with a backward repair.

## Known limitations and risks

- The canonical D-044 gate result above is pre-fix and therefore stale; it is
  explicitly not an acceptance claim.
- Independent verifier, release verification, publication, and deployment are
  not run by this role.
- M7B remains parked under D-044.

## Checks not run

- No independent Verifier round or publication/deployment.
- No second `./scripts/verify` invocation after the final executable delta;
  rerun it in the independent verification turn.

## Final evidence

- Focused post-fix lifecycle matrix: 80/80 focused browser test cases passed across
  atomic refresh, nested stale-URL repair, native external updates, failed
  install/offline recovery, and readiness persistence.
- Candidate commit: returned separately after clean-status verification.

# Candidate handoff — Round 162 nested PWA ownership repair

Implementation base: `fe85634b1ea6abb05c27644ddddaf39261c27019`. Development
candidate only; no independent verifier verdict, publication, or deployment.

## Implemented behavior summary

- Resolved `V-161-001` while retaining `V-160-001`, `V-159-001`,
  `V-158-001`, and `V-157-001`: root service-worker activation no longer
  unconditionally calls `clients.claim()` for a repair alias. A root claim is
  skipped whenever a live same-origin window is inside a more-specific path,
  so the nested Pages registration keeps ownership.
- Nested ownership detection no longer depends solely on cache names. It
  checks live client URLs against the active registration scope before the
  nested worker has populated its first shell cache, while retaining the
  existing populated-cache scope signal.
- Root controller convergence remains lifecycle-driven: the root page
  observes its verified active worker and reloads/navigation acquires it; the
  root fetch handler does not become a fallback controller for the nested
  Pages client. Strict URL, embedded build, cache, complete-shell, controller,
  save, and offline assertions remain unchanged.

## Plan requirements covered

- D-044 / D-047 / M7D: PWA update, reload, offline, save stability, and
  root/Pages scope isolation.
- D-090–D-096: strict identity/cache validation, bounded alias repair,
  native external-update contract, cross-document lifecycle handoff, and
  URL-based fresh-registration ownership.
- No `plan.md` or immutable verification report edits. M7B remains parked.

## Verifier findings resolved

- `V-161-001`: removes the origin-wide alias claim that could replace a live
  Pages A client with the root B application/controller/cache. Fresh nested
  registrations are protected even before their cache name is observable;
  root A→B→C, save retention, and offline Pages A reload assertions remain
  active.
- Prior `V-160-001`, `V-159-001`, `V-158-001`, and `V-157-001` behavior is
  retained; no global `ServiceWorkerRegistration.prototype` patch was added.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint -- --no-warn-ignored
npm run typecheck -- --pretty false
E2E_PORT=5239 npm run test:e2e -- tests/e2e/verifier-round-029.spec.ts \
  --repeat-each=5 --reporter=line
E2E_PORT=5240 npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts \
  --repeat-each=10 --reporter=line
E2E_PORT=5241 npm run test:e2e -- tests/e2e/pwa-update.spec.ts --grep \
  "installs and atomically|repairs a stale|root B activation|cannot complete its cache|activates a verified waiting" \
  --repeat-each=2 --reporter=line
E2E_PORT=5242 npm run test:e2e -- tests/e2e/verifier-round-029.spec.ts \
  --repeat-each=20 --reporter=line
VERIFY_EVIDENCE_DIR=.cache/verification/round-162-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5243 \
  ./scripts/verify --profile=development
```

## Important architectural decisions

- `clients.claim()` is origin-wide for a root registration and therefore is
  not a valid selective handoff mechanism. The root alias is allowed to
  activate without claiming any client when live nested ownership is present;
  the app's existing verified lifecycle reconciliation handles the root page.
- Cache inventory is retained as historical nested-scope evidence, but live
  URL inspection is authoritative for the fresh-registration gap. The code
  does not alter the browser's native `registration.update()` API.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- The live URL guard conservatively protects any non-root window beneath a
  root scope because a service worker cannot enumerate sibling registrations;
  this favors nested ownership over immediate claim and normal navigation still
  acquires the root worker. Independent verification should retain the
  malformed/sibling-path and fresh-registration probes.
- No independent Verifier round, publication, or deployment was run by this
  role.

## Checks not run

- Full-release/WebKit/native/performance lanes were not run because they are
  parked under D-044; this is a development candidate, not commercial-release
  evidence.
- No independent Verifier or release/deployment lane.

## Focused evidence

- Round-029 nested A→B→C/save/offline stress: 20/20.
- Round-028 neighboring root/Pages lifecycle stress: 20/20.
- Focused atomic/stale-URL/failed-install/offline/nested-cache/waiting-worker
  lane: 16/16.
- Final development gate: `.cache/verification/round-162-final`; catalog,
  setup, format, lint, typecheck, unit 487/487, balances, build, production
  audit, root browser/PWA 433/433, and Pages/offline 2/2 passed. The gate
  recorded `m7b-commercial-gate=blocked (parked under D-044)` and exited 0.
- Candidate commit: returned separately after clean-status verification.

# Candidate handoff — Round 163 controllerchange wakeup repair

Implementation base: `930487ebab93f2d6d1e2786e7eef92d8de48c8a3`. Development
candidate only; no independent verifier verdict, publication, or deployment.

## Implemented behavior summary

- Resolved `V-162-001` while retaining `V-161-001` and all prior PWA findings:
  a `controllerchange` delivered during identity repair now waits for that
  existing repair transaction instead of returning behind `repairInFlight`.
- Repair completion no longer fans out waiting, registration, and controller
  reconciliation concurrently. It replays them in order, then performs one
  controller read, preventing sequence guards from cancelling the only reload
  wakeup.
- A Pages document that is still app A while its verified controller/Worker is
  B reaches the existing one-shot reload-marker path. Nested root/Pages
  ownership, strict identity/cache checks, save retention, offline reload, and
  native external-update behavior remain unchanged.

## Plan requirements covered

- D-044 / D-047 / M7D: PWA update, reload, offline, save stability, and
  root/Pages scope isolation.
- D-090–D-097: strict identity/cache validation, bounded alias repair,
  native external-update contract, nested ownership, and deferred controller
  lifecycle reconciliation.
- No `plan.md` or immutable verification report edits. M7B remains parked.

## Verifier findings resolved

- `V-162-001`: closes the lost wakeup where Pages app A remained visible after
  controller/Worker B became active without the reload marker. The repair
  completion path is ordered and controllerchange is deferred to the existing
  lifecycle transaction; no retry or timeout masking was added.
- `V-161-001` and prior findings retained, including nested scope isolation and
  the native `ServiceWorkerRegistration.prototype.update` contract.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint -- --no-warn-ignored
npm run typecheck -- --pretty false
E2E_PORT=5311 npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts \
  --repeat-each=20 --reporter=line
E2E_PORT=5312 npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts \
  --repeat-each=50 --reporter=line
E2E_PORT=5313 npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts \
  --repeat-each=50 --reporter=line
E2E_PORT=5314 npm run test:e2e -- tests/e2e/verifier-round-029.spec.ts \
  --repeat-each=20 --reporter=line
E2E_PORT=5315 npm run test:e2e -- tests/e2e/pwa-update.spec.ts --reporter=line
VERIFY_EVIDENCE_DIR=.cache/verification/round-163-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5316 \
  ./scripts/verify --profile=development
```

## Important architectural decisions

- The repair promise is the lifecycle ownership boundary. A controllerchange
  arriving inside it awaits that promise; it does not start a competing update
  or silently disappear.
- Completion replay is explicitly ordered: waiting identity, registration
  state, controller identity/reload. This is a one-shot event handoff, not a
  polling or retry loop, and queued later repairs retain their own completion
  replay.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Browser scheduling remains the platform boundary; independent verification
  should retain the repeated Pages A→B identity assertion and nested
  root/Pages/offline checks.
- No independent Verifier round, publication, or deployment was run by this
  role.

## Checks not run

- Full-release/WebKit/native/performance lanes were not run because they are
  parked under D-044; this is a development candidate, not commercial-release
  evidence.
- No independent Verifier or release/deployment lane.

## Focused evidence

- Pre-patch trace comparison: unpatched Round 028 40/40 and widened 100/100
  clean runs; immutable Round 162 records the intermittent A-document/B-
  controller failure tuple.
- Post-patch Round 028 root/Pages stress: 100/100.
- Post-patch Round 029 nested A→B→C/save/offline stress: 20/20.
- Full atomic PWA install/repair/failure/recovery/waiting/nested-cache lane:
  23/23.
- Final development gate: `.cache/verification/round-163-final`; catalog,
  setup, format, lint, typecheck, unit 487/487, balances, build, production
  audit, root browser/PWA 433/433, and Pages/offline 2/2 passed. The gate
  recorded `m7b-commercial-gate=blocked (parked under D-044)` and exited 0.
- Candidate commit: returned separately after final gate and clean-status
  verification.

## Round 164 — native PWA lifecycle handoff candidate

### Implemented behavior summary

- Repaired the V-163-001 A-document/B-controller race by validating concrete
  native worker candidates, explicitly draining a valid stale-URL candidate,
  awaiting activation and one registration-slot handoff, then performing one
  scoped native update check before alias fallback.
- Completion can reload the root document from a verified active registration
  when nested Pages ownership prevents an origin-wide root `clients.claim()`;
  nested scope ownership remains isolated.
- Removed all temporary lifecycle trace instrumentation before handoff.

### Plan requirements covered

- D-044 / D-047 / M7D PWA update, reload, offline, save, and scope isolation.
- D-090–D-098 strict identity/cache/path guards, native update behavior, bounded
  repair, nested ownership, and ordered lifecycle completion.

### Verifier findings resolved

- V-163-001: resolves the mixed A-document/B-controller state by reloading only
  after verified target activation and completion reconciliation.

### Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run typecheck -- --pretty false
E2E_PORT=5337 VERIFY_EVIDENCE_DIR=.cache/verification/round-164-round029-final-clean \
  npm run test:e2e -- tests/e2e/verifier-round-029.spec.ts \
  --repeat-each=5 --workers=1 --reporter=line
VERIFY_EVIDENCE_DIR=.cache/verification/round-164-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5332 \
  ./scripts/verify --profile=development
```

Focused results before the final gate: format and typecheck passed; clean
Round-029 passed 5/5. A temporary in-memory trace comparison passed 20/20 and
was deleted before this handoff.

### Important architectural decisions

- Repair uses scoped helpers and leaves the native registration API untouched.
- Worker readiness is event-driven and strict: one explicit activation request,
  one registration-slot task handoff, and one scoped update check; no polling or
  retry masking.
- Root completion may use a verified navigation handoff when a nested owner
  makes `clients.claim()` unsafe.

### Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Browser scheduling remains the platform boundary. The prior clean high-repeat
  probe was 18/20 before the final completion-reload delta; independent
  verification should repeat Round-029 and neighboring root/Pages checks.
- No publication or deployment was performed.

### Checks not run

- No independent Verifier round or release/WebKit/native/commercial lane; those
  require the Orchestrator/Verifier and remain outside this development handoff.
- Final development gate passed: `./scripts/verify --profile=development`
  completed verification-catalog validation, format, lint, typecheck, unit
  519/519, all balance lanes, build, production audit, root browser/PWA
  438/438, and Pages/offline 2/2. It recorded
  `m7b-commercial-gate=blocked (parked under D-044)` and exited 0.

# Candidate handoff — Round 174 relationship-led long projects

Implementation base: `571abeec0853e6407a6681b0d41a6fa084086686`. Development
candidate only; no independent Verifier verdict, publication, or deployment.
Candidate SHA is assigned by the final semantic commit and returned separately.

## Implemented behavior summary

- Added four optional Career commitments tied to Sana, Oren, Ivo, and Mara.
  Prerequisites are relationship/gameplay based; each commitment has a visible
  three-evening route plan, immediate upfront cost, explicit mid-course fork,
  explicit finish, and a distinct permanent functional unlock.
- Progress is Worker-authoritative: only a successful `RUN_EVENING` with the
  required route hours credits one night. Reload, idle, preview, stale command,
  duplicate finish, reset, and ended-run paths do not progress or spend.
- Added six reward-only modules that are not sold in Upgrades. Enterprise's
  branch rewards unlock either a fourth Lab pipeline capacity or a dedicated
  Enterprise Node machine. A fourth `continuity` lane requires the capacity
  reward plus a separately assigned machine, and all four lanes can run
  concurrently only after deliberate purchases/assignments.
- Integrated the rail into the existing Career → Plan 3 nights overlay with a
  Plan / Long projects switch, portraits, compact night cards, locked/ready/
  choice/finish states, Info, and explicit `Load next night` draft filling.
  Responsive evidence covers 320×693, 393×742, and enlarged text without
  document overflow or fixed-nav overlap.

## Plan requirements covered

- Relationship-led long-term goals with discoverable prerequisites and
  multi-plan route-specific progress.
- Deliberate costs, honest branch stakes, permanent functional rewards, and no
  silent spending/release/submission/queueing/auto-run.
- Real parallel Lab capability building on existing D-040: fourth capacity,
  usable equipment, explicit assignment, and four concurrent bounded lanes.
- Existing surfaces, bottom navigation, Worker authority, save/restoration,
  economy, offline safety, and compact visual/editorial boundaries retained.
  No `plan.md` or immutable verifier report edits.

## Verifier findings resolved

- No Round-174 verifier findings existed at implementation start. The
  candidate closes the requested in-thread validation seam for malformed long
  project records, active/last pointers, reward provenance, project-only shop
  paths, stale credited evenings, duplicate payouts, and fourth-lane gating.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run typecheck
npm run lint
npx vitest run --coverage=false src/simulation/longProjects.test.ts \
  src/simulation/laboratory.test.ts src/ui/careerView.test.tsx \
  src/ui/moduleInventory.test.ts src/ui/researchView.test.tsx \
  src/simulation/saveRecovery.test.ts src/simulation/saveFixtures.test.ts \
  src/simulation/closedWorldRecovery.test.ts src/simulation/workerProtocol.test.ts
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npx playwright test tests/e2e/round-174-long-projects.spec.ts \
  --config=playwright.config.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-174-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5321 \
  ./scripts/verify --profile=development
```

Browser install uses the ignored repository-local `.cache/ms-playwright`
directory. `playwright.config.ts` starts `./scripts/run-e2e` on loopback and
cleans the server after the run. The permissioned browser invocation may need
the same escalation used by the final canonical gate because loopback binding
is blocked by the sandbox.

## Important architectural decisions

- `longProjects` is optional schema-7 state; old saves receive the four
  available records through the existing restore/migration boundary without a
  schema bump or new destination.
- A project record stores exact status, night count, choice/reward, upfront and
  fork costs, started/completed ticks, and `lastCreditedEvening`. Structural
  validation checks the active/last pointers, state prerequisites, reward
  ownership, Lab capacity, Enterprise Node provenance, and credited evening
  against Career history before publication.
- Reward-only modules and the Enterprise Node are explicitly blocked from
  normal purchase commands/UI. Finish grants only ownership/capability; the
  player must install, activate, assign, and queue normally.
- The Plan / Long projects switch prevents the existing three-night outcome
  preview and the new commitment cards from competing for the same narrow
  height budget. `Load next night` edits the existing draft only; Run evening
  remains the sole transaction.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- The new reward modules intentionally remain unavailable to old saves until a
  project is completed; they are not backfilled as purchases.
- No publication, deployment, or independent Verifier verdict was run by this
  role.

## Checks not run

- Independent Verifier and full-release commercial lanes are pending.
- The final development D-044 gate is pending at the time of this handoff
  draft; its exact result will be recorded here before commit completion.

## Focused evidence

- Focused regression suite: 9 files, 87/87 passed before the final branch-path
  additions; the long-project unit file now covers 5/5 tests including all
  four project branches and malformed pointer/provenance boundaries.
- `npm run typecheck` and `npm run lint` passed after the final production/UI
  edits.
- Round-174 Playwright journey: 3/3 passed at 320px, 393px, and enlarged
  text; screenshots saved under `output/playwright/round-174/`.

## Final evidence

- Pending final `./scripts/verify --profile=development`; record the exact
  evidence directory and summary after the command completes.

## Candidate commit

- Exact SHA returned separately after the final development gate and clean
  status check.

## Superseded Round 189 draft setup (see corrected handoff below)

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
./node_modules/.bin/vitest run --coverage=false src/simulation/breakthroughs.test.ts src/simulation/engine.test.ts src/simulation/autoJobs.test.ts src/ui/researchView.test.tsx src/ui/commandDeck.test.tsx
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/research.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-189-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415 \
  ./scripts/verify --profile=development
```

`./scripts/setup` uses ignored repository-local npm and Playwright caches;
`./scripts/run` serves deterministic loopback startup. The focused browser
suite passed with host permission after the sandbox could not bind 127.0.0.1.
The final canonical development gate is run once after all executable edits;
its exact result is recorded below before commit.

## Important architectural decisions

- D-110 is the product boundary for this slice. Breakthroughs are an optional
  schema-7 rail, not a schema bump or a new navigation destination.
- The second Jobs lane uses the existing `QueuedTask` identity, worker quantum,
  settlement ledger, and queue accounting. It is promoted only at a primary
  settlement boundary, avoiding duplicate same-quantum ledger events while
  preserving deterministic progress across restore/resume.
- Predictive Routing records forecast data on the ephemeral workload quote and
  renders it in Jobs; no separate demand state or UI timer is introduced.

## Known limitations and risks

- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- The initial inline Breakthroughs rail was replaced by the fixed TECH drawer;
  see the corrected Round 189 handoff below for the actual final layout.
- Independent Verifier review and publication remain pending; this is not an
  acceptance verdict.

## Checks not run (superseded)

- Full-release commercial verification and hosted deployment are out of scope.
- The first focused browser invocation could not bind loopback under sandbox
  permissions; the same pinned suite passed with host permission.
- This draft is superseded by the corrected Round 189 handoff immediately
  below. See its final evidence and known-risks sections.

## Focused evidence

- `npm run typecheck` — passed.
- `npm run lint -- --quiet` — passed.
- Focused Vitest — 79 tests passed across Breakthrough, engine, Auto Jobs,
  Research, and Command Deck suites.
- `npm run test:e2e -- tests/e2e/research.spec.ts` — 3/3 browser tests passed
  with pinned Chromium, repository-local cache, deterministic loopback, and
  host permission.

## Final evidence (superseded)

- See the corrected Round 189 handoff below. Its canonical gate and focused
  evidence sections are authoritative for this candidate.

# Candidate handoff — Round 189 Breakthrough specializations

Implementation base: `3c94b0ef01c3a9fe9b0a6317d2f5236da028f7e5`. Development
candidate only; independent Verifier review and publication remain pending.

## Implemented behavior summary

- Added five deterministic, reversible Breakthroughs: Parallel Processing,
  Adaptive Cooling, Self-Optimization, Predictive Routing, and Experimental
  Overclocking. Each has a distinct evidence gate, visible progress/next target,
  bounded effect, and a real strategic tradeoff.
- Parallel Processing is a same-rig secondary Jobs lane. It respects lab
  boundaries, manual priority, Auto Jobs/Auto Routing provenance, queue counts,
  settlement accounting, reload, and malformed-state recovery.
- Adaptive Cooling, Self-Optimization, Predictive Routing, and Overclocking
  affect throughput/cost/thermal/reliability/quote calculations. Predictive
  Routing exposes a visible demand trend and forecast quote on Jobs, not only an
  invisible payout modifier.
- Breakthrough state is optional and backward-compatible. Discoveries are
  auto-revealed only when their condition is met; up to three can be engaged,
  shelved, and persisted. Research uses a compact TECH trigger and fixed drawer
  so the rail never changes the fixed deck height or adds a scroll trap.
- Jobs, Workstation, Queue, Auto Jobs, first-session presentation, personal
  goals, and editorial summaries expose the parallel lane and forecast without
  duplicating dense prose. Details remain available through Info.

## Plan requirements covered

- Covers the user-approved roadmap Step 1: Breakthroughs only; no `plan.md`
  edit and no immutable verifier report edit.
- Preserves Research, manual priority, automation, accounting, D-109 local
  consistency boundaries, deterministic simulation, and old-save recovery.
- Adds normal, adversarial/recovery, and lifecycle/cross-feature coverage for
  secondary-lane settlement, worker priorities, cost/effect tradeoffs,
  switching, persistence, reload, and UI boundaries.

## Verifier findings resolved

- No unresolved verifier finding was assigned for this round. The prior base is
  the Round 188 accepted candidate; this handoff adds the authorized content
  slice for independent verification.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint
npm run typecheck
./node_modules/.bin/vitest run --coverage=false \
  src/simulation/breakthroughs.test.ts \
  src/simulation/engine.test.ts \
  src/simulation/autoJobs.test.ts \
  src/simulation/autoRouting.test.ts \
  src/ui/researchView.test.tsx \
  src/ui/commandDeck.test.tsx \
  src/ui/personalGoals.test.ts
npm run test:e2e -- \
  tests/e2e/verifier-round-126-hit-testing.spec.ts \
  tests/e2e/verifier-round-128-independent.spec.ts \
  tests/e2e/verifier-round-133-independent.spec.ts \
  tests/e2e/research.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-189-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415 \
  ./scripts/verify --profile=development
```

`./scripts/setup` uses ignored repository-local npm and Playwright caches;
`./scripts/run` serves deterministic loopback startup. Browser checks use the
repository-managed Chromium through the pinned `PLAYWRIGHT_BROWSERS_PATH`.

## Important architectural decisions

- D-110 records the optional schema-7 Breakthrough rail and its bounded
  specializations. Parallel Processing has two ordinary Jobs lanes on the same
  rig at 78% per-lane speed; it does not create another rig, pipeline, or Local
  Laboratory capacity. Three active discoveries are the reversible cap.
- Discovery gates combine progress with a different strategic condition:
  expansion ownership, heat exposure, repeated workload, completed Auto Jobs,
  or reputation. This avoids a flat completed-count unlock ladder.
- The Research trigger is placed in `SurfacePager` header chrome and opens the
  existing `ItemDetailsDisclosure` fixed drawer. It is intentionally not an
  inline rail: archived fixed-deck hit-testing requires the bottom navigation
  boundary to remain unchanged at 320/393px and 200% text.
- Predictive Routing computes a demand trend from the workload demand rail and
  shows current-versus-forecast gross quote on Jobs. Overclocking and cooling
  remain visible as thermal/reliability/cost tradeoffs in Info.

## Known limitations and risks

- The canonical development gate was run once before the final drawer
  correction. It reached 634 unit tests across 117 files, balances, build, and
  production audit, then failed the root browser lane: 429/455 browser tests
  passed and 26 archived fixed-deck/hit-testing cases failed because the first
  inline Breakthroughs rail extended below the bottom navigation. The trigger
  was moved into the fixed drawer afterward; the canonical gate was not rerun
  in this Implementer turn under the one-gate protocol. Independent verification
  must rerun it on the frozen candidate.
- Parallel Processing deliberately slows each lane to 78%; two lanes increase
  throughput but can increase operating cost/thermal exposure and share one
  rig's limits. The overclock stress value is bounded and persisted; no random
  failure roll was introduced.
- Full-release commercial verification and hosted publication remain out of
  scope. This is not an acceptance verdict.

## Checks not run

- No canonical verification rerun after the fixed-drawer and deterministic
  fixture corrections; the recorded canonical result above is stale by design
  and must not be interpreted as a pass.
- Full-release commercial verification, hosted deployment, and publication were
  not run.

## Focused evidence

- `npm run format:check` — passed.
- `npm run typecheck` — passed.
- `npm run lint -- --quiet` — passed.
- Targeted Vitest command above — 102 tests passed across 7 files.
- Focused Playwright command above — 15 tests passed, including the new
  Breakthroughs scanability/forecast/reversible-choice flow, fixed-deck
  hit-testing at 320/393px and 16/32px text, reduced-motion/reload/offline
  research flow, and contextual-info boundaries.

## Final evidence

- The final focused evidence is listed above. The single canonical development
  run is recorded as a pre-correction failure in the known-risks section;
  independent verification owns the fresh canonical run and verdict.

# Candidate handoff — Round 190 Breakthrough restore-boundary repairs

Implementation base: `5884243828e815d743c942e5d2a83ef18014a83e`. Development
candidate only; independent Verifier review and publication remain pending.

## Implemented behavior summary

- Restored Breakthrough rails now corroborate discovered evidence before
  keeping a discovery active. A missing rail receives a restore-time evidence
  baseline and remains undiscovered; restore never auto-reveals historical
  eligibility from a legacy save.
- Discovery proofs preserve legitimately earned discoveries across transient
  reputation or automation-gate drops while keeping choices reversible.
  Progress signals are delta-based, bounded, and workload-catalog-backed.
- Malformed optional data is sanitized rail-only. Unknown optimization keys,
  duplicate/invalid active IDs, incompatible evidence, and invalid proof data
  cannot activate locked content. A partial secondary Jobs lane is collapsed
  back into the ordinary queue with its identity and progress preserved.
- Waiting-task validation now permits that recovery-only partial progress;
  normal queue creation remains zero-progress. Existing task settlement,
  manual priority, automation, accounting, reload, and old-save behavior stay
  deterministic.

## Plan requirements covered

- Repairs V-189-001, V-189-002, V-189-003, and V-189-004 under D-110, D-111,
  and the M7D save-stability boundary.
- Covers normal discovery, locked/sealed claims, legacy no-rail restore,
  transient gate changes, malformed rail recovery with a second job, bounded
  progress, valid queued-work preservation, and lifecycle reload/resume.
- No `plan.md` edit and no immutable verifier report edit. No schema bump,
  destination, command, or cloud/account boundary added.

## Verifier findings resolved

- V-189-001: restored discoveries are retained only when current evidence or a
  durable discovery proof satisfies their gate; locked sealed claims are
  removed from active and discovered sets.
- V-189-002: absent Breakthrough rails use a current evidence baseline and
  `discoverEligible: false` during every restore/migration path.
- V-189-003: optimization progress accepts only current catalog workload IDs;
  unknown keys are removed without resetting the surrounding simulation.
- V-189-004: this handoff is formatted with Prettier so the canonical format
  lane can proceed.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint -- --quiet
npm run typecheck
./node_modules/.bin/vitest run --coverage=false \
  src/simulation/engine.test.ts \
  src/simulation/verifierRound189Breakthroughs.test.ts \
  src/simulation/breakthroughs.test.ts
./node_modules/.bin/vitest run --coverage=false \
  src/simulation/autoJobs.test.ts \
  src/simulation/autoRouting.test.ts \
  src/simulation/saveRecovery.test.ts \
  src/simulation/saveFixtures.test.ts
E2E_PORT=5420 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/verifier-round-126-hit-testing.spec.ts \
  tests/e2e/verifier-round-128-independent.spec.ts \
  tests/e2e/verifier-round-133-independent.spec.ts \
  tests/e2e/research.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-190-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5421 \
  ./scripts/verify --profile=development
```

Setup uses ignored repository-local npm and Playwright caches. The browser
suite uses pinned Chromium, deterministic loopback startup, and cleans up its
server. The final development command is the one canonical gate for this
candidate.

## Important architectural decisions

- D-110 remains the gameplay boundary: five optional discoveries, three active
  specializations, same-rig parallel work, visible forecast/effects, and no new
  destination. D-111 adds restore-time evidence corroboration without a schema
  bump.
- Evidence baselines are monotone snapshots. Missing rails baseline at current
  counters; existing rails keep corroborated progress. Discovery proofs retain
  gate evidence needed after transient reputation/automation changes.
- Sanitization is rail-only. A malformed parallel lane is moved to the waiting
  rail rather than dropped, preserving task identity/progress and queue
  accounting. It cannot run as a second lane until Parallel is active again.

## Known limitations and risks

- The local threat model still permits a deliberate coherent rewrite of every
  offline field and its integrity seal; that approved boundary is unchanged.
- M7B WebKit, native, physical performance, and commercial evidence remains
  parked under D-044. Hosted publication is out of scope for this turn.
- Independent Verifier review and publication remain pending; this handoff is
  not an acceptance verdict.

## Checks not run

- Full-release commercial verification and hosted deployment are out of scope.
- M7B WebKit, native, physical performance, and commercial lanes were not run;
  the development profile records that gate as blocked/parked under D-044.

## Focused evidence

- `vitest` focused Breakthrough/engine suite — 66 tests passed.
- `vitest` adjacent automation/save suite — 69 tests passed.
- `npm run typecheck`, `npm run lint -- --quiet`, `npm run format:check`, and
  `git diff --check` — passed.
- Focused pinned Playwright suite — 15 tests passed at 320/393px, 16/32px
  text, reduced motion, reload/offline, hit-testing, and Research flows.

## Final evidence

- `VERIFY_EVIDENCE_DIR=.cache/verification/round-190-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5421 ./scripts/verify --profile=development` — exited 0.
- Canonical summary: verification catalog, setup, format, lint, typecheck, unit
  (640 tests), balance, build, production audit, root browser/PWA (455 tests),
  and Pages/offline (2 tests) passed. The M7B commercial gate remains
  explicitly blocked/parked under D-044; this is not an acceptance verdict.

# Candidate handoff — Round 191 Secondary-lane recovery hardening

Implementation base: `0966d8553a10e41c5ecfd83e0f43ecd1ced8c241`. Development
candidate only; independent Verifier review and publication remain pending.

## Implemented behavior summary

- V-190-001 is repaired at the restore boundary. A malformed secondary task is
  sanitized before structural validation, so an out-of-range progress value no
  longer resets the established simulation to a fresh run.
- Recoverable tasks retain their identity and known workload. Progress is
  clamped below settlement, quotes are bounded to the workload reward, ticks
  are bounded to the current timeline, and invalid source markers are removed.
- Duplicate task IDs and unrecoverable workloads/identities are dropped from
  the secondary slot. The primary/waiting rail, queue count, resources,
  accounting, and completion history remain intact; no duplicate task is
  introduced. A valid Parallel rail may promote the recovered waiting task on
  a later tick.

## Plan requirements covered

- Resolves V-190-001 under D-111, D-112, and the M7D save-stability boundary.
- Rule-of-Three coverage: valid two-lane operation; malformed numeric,
  duplicate-ID, and unknown-workload recovery; reload restore followed by a
  later tick with queue identity uniqueness.
- No `plan.md` edit, immutable report edit, schema bump, new command, or new
  navigation destination.

## Verifier findings resolved

- V-190-001: malformed secondary tasks are recovered or safely dropped before
  structural validation, preserving the surrounding run and recoverable task
  identity/progress without duplicate IDs.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run format:check
npm run lint -- --quiet
npm run typecheck
./node_modules/.bin/vitest run --coverage=false \
  src/simulation/autoJobs.test.ts \
  src/simulation/autoRouting.test.ts \
  src/simulation/saveRecovery.test.ts \
  src/simulation/saveFixtures.test.ts \
  src/simulation/verifierRound190Breakthroughs.test.ts \
  src/simulation/breakthroughs.test.ts \
  src/simulation/engine.test.ts
E2E_PORT=5425 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/research.spec.ts \
  tests/e2e/verifier-round-126-hit-testing.spec.ts \
  tests/e2e/verifier-round-128-independent.spec.ts \
  tests/e2e/verifier-round-133-independent.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-191-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5426 \
  ./scripts/verify --profile=development
```

Setup uses ignored repository-local npm and Playwright caches. Browser checks
use pinned Chromium, deterministic loopback startup, and automatic cleanup.
The final development command is the one canonical gate for this candidate.

## Important architectural decisions

- D-112 keeps malformed optional task recovery rail-local. It does not rewrite
  primary jobs, waiting-task order, resources, ledger, or completion totals.
- Identity is preserved only when workload and ID are catalog/shape-valid and
  unique. Numeric fields are bounded, while unknown workloads and duplicates
  are discarded rather than guessed.
- Recovery occurs before `isStateStructurallyValid`; this prevents an optional
  secondary corruption from triggering the global safe-run fallback.

## Known limitations and risks

- The local threat model still permits a deliberate coherent rewrite of every
  offline field and its integrity seal; that approved boundary is unchanged.
- M7B WebKit, native, physical performance, and commercial evidence remains
  parked under D-044. Hosted publication is out of scope.
- Independent Verifier review and publication remain pending; this handoff is
  not an acceptance verdict.

## Checks not run

- Full-release commercial verification and hosted deployment are out of scope.
- M7B WebKit, native, physical performance, and commercial lanes were not run;
  the development profile records that gate as blocked/parked under D-044.

## Focused evidence

- V-190-001 plus Breakthrough/engine and adjacent automation/save suites — 137
  tests passed across 7 files.
- `npm run typecheck`, `npm run lint -- --quiet`, `npm run format:check`, and
  `git diff --check` — passed.
- Focused pinned Playwright suite — 15 tests passed at 320/393px, 16/32px
  text, reduced motion, reload/offline, hit-testing, and Research flows.

## Final evidence

- `VERIFY_EVIDENCE_DIR=.cache/verification/round-191-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5426 ./scripts/verify --profile=development` — exited 0.
- Canonical summary: verification catalog, setup, format, lint, typecheck, unit
  (645 tests), balance, build, production audit, root browser/PWA (455 tests),
  and Pages/offline (2 tests) passed. The M7B commercial gate remains
  explicitly blocked/parked under D-044; this is not an acceptance verdict.

# Candidate handoff — Round 193 Offline Automation report validation repair

Implementation base: `e1a2638962e9236553b755793d25f3201eefbc76`. Development
candidate only; independent verification and publication remain pending.

## Implemented behavior summary

- Repaired Offline Automation save/restore validation so a present optional
  report fails closed when its requested/applied interval, durable tick range,
  spend components, cumulative totals, or current rail accounting disagree.
- Enforced the global eight-hour/request and per-return spend envelopes while
  keeping the report's tick interval exact to the scaled simulation clock.
  Future report end ticks are rejected against the restored state tick.
- Recovery remains rail-local: malformed reports disable only Offline
  Automation and preserve the established run, counters, ledger, clock, and
  other automation rails.
- Historical valid reports survive long-absence clamping and later policy
  edits; validation does not reinterpret an old report through newly edited
  max-hours, cap, retry, risk, coverage, or reserve values.

## Plan requirements covered

- Plan §19: bounded offline envelope, deterministic return accounting, safe
  escalation, and no run-destroying malformed optional data.
- Plan §24.5–§24.6: durable event/tick provenance, save-compatible optional
  rail recovery, and no duplicate credit/spend on restore.
- D-114 records the report invariants and historical-policy boundary. No
  `plan.md` or immutable verifier report was edited.

## Verifier findings resolved

- V-192-001: forged requested hours and future end ticks now fail closed.
- Allied coverage: timing mismatch, applied-over-request, spend-total mismatch,
  global spend cap, cumulative-total mismatch, and report deltas beyond durable
  job/routing/upgrade counters.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npx vitest run --coverage=false src/simulation/offlineAutomation.test.ts \
  src/simulation/autoJobs.test.ts src/simulation/autoRouting.test.ts \
  src/simulation/autoUpgrades.test.ts \
  src/simulation/verifierRound192OfflineAutomation.test.ts \
  src/ui/useSimulation.test.tsx
npm run format:check -- --ignore-unknown
npm run lint
npm run typecheck
VERIFY_EVIDENCE_DIR=.cache/verification/round-193-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5437 \
  ./scripts/verify --profile=development
```

Focused simulation/UI tests passed 60/60. Format, lint, and typecheck passed.
The canonical development gate is run once after this handoff is assembled;
its exact result is recorded in Final evidence below.

## Important architectural decisions

- Validation is state-aware only at the restore/structural boundary: report
  ticks are checked against the owning state, while a valid historical report
  is not compared to subsequently edited policy controls.
- Spend is validated both internally (`operating + switching + upgrade`) and
  against durable current rail counters. Current Auto Jobs/Auto Routing
  switching counters are corroborated together, preserving their existing
  consistency rule.
- `normalizeAutomationState` normalizes the three existing rails before
  validating Offline Automation, so optional report accounting sees the same
  recovered counters used by the rest of the save.

## Known limitations and risks

- A report cannot prove which historical editable cap produced it because the
  pre-existing schema stores no policy revision; the global per-return cap and
  durable counter checks remain the conservative boundary.
- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Independent Verifier review and publication remain pending; this is not an
  acceptance verdict.

## Checks not run

- Full-release commercial verification and hosted deployment remain out of
  scope under D-044.
- The canonical development run stopped at the format step because this
  handoff section was not yet Prettier-formatted. The section was formatted
  immediately afterward and the focused repository-wide format check passed.
  Per the one-canonical-run limit, the canonical command was not rerun; its
  remaining lanes are explicitly left for the independent Verifier.

## Focused evidence

- `npx vitest run --coverage=false src/simulation/offlineAutomation.test.ts src/simulation/autoJobs.test.ts src/simulation/autoRouting.test.ts src/simulation/autoUpgrades.test.ts src/simulation/verifierRound192OfflineAutomation.test.ts src/ui/useSimulation.test.tsx` — 6 files, 60 tests passed.
- `npm run format:check -- --ignore-unknown` — passed.
- `npm run lint` — passed.
- `npm run typecheck` — passed.
- After the canonical early stop, the final accounting hardening was checked
  with the same 60-test focused suite plus format/lint/typecheck; all passed.

## Final evidence

- `VERIFY_EVIDENCE_DIR=.cache/verification/round-193-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5437 ./scripts/verify --profile=development` — stopped at `format` after the catalog and setup passed; it reported `.agent/HANDOFF.md` as the only formatting failure.
- `npx prettier --write .agent/HANDOFF.md` followed by `npm run format:check -- --ignore-unknown` — passed after the repair. No second canonical gate was run; unit, lint, typecheck, and browser lanes after the early stop remain unverified here and are handed to the independent Verifier.

# Candidate handoff — Round 194 Offline Automation lifecycle closure

Implementation base: `e6270d30bb6ae3c778874dfcadd2f65e6fb87869`. Development
candidate only; independent verification and publication remain pending.

## Implemented behavior summary

- Offline Automation cumulative spend now stays below the durable Auto Jobs,
  Auto Routing, and Auto Upgrades counters; cumulative applied hours stay
  below the restored simulation clock. V-193-001 and V-193-002 therefore fail
  closed at the optional rail boundary while preserving the run.
- The Career Offline Automation action is now a non-mutating preview. It no
  longer submits a fabricated eight-hour live command, so repeated clicks
  cannot award time, jobs, spend, or clock progress.
- Restored sessions still consume the actual saved-at interval once. A real
  hidden-to-visible return pauses normal hidden ticks, waits for queued Worker
  messages to drain, and sends at most one ordered offline command. The
  persisted save timestamp then prevents duplicate visibility/reload credit.
- Paused processing remains protected: an offline return produces the existing
  zero-hour paused report and keeps queued work unchanged.

## Plan requirements covered

- Plan §19: bounded offline progression, truthful return accounting, safe
  pause/resume behavior, and no arbitrary live awards.
- Plan §24.5–§24.6 and M7D-SAVE-002: cumulative provenance remains tied to
  durable counters/clock; restore and visibility lifecycle remain sealed and
  idempotent.
- D-114 and D-115 record the cumulative accounting and elapsed-return policy.
  No `plan.md` or immutable verifier report was edited.

## Verifier findings resolved

- V-193-001: impossible cumulative spend disables only Offline Automation.
- V-193-002: impossible cumulative applied hours disable only Offline
  Automation.
- Added Rule-of-Three coverage for normal cumulative restore, malformed
  cumulative recovery, and hidden/visible/reload lifecycle; added pause and
  repeated preview boundaries.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npx vitest run --coverage=false \
  src/simulation/verifierRound193OfflineAutomation.test.ts \
  src/simulation/offlineAutomation.test.ts src/simulation/autoJobs.test.ts \
  src/simulation/autoRouting.test.ts src/simulation/autoUpgrades.test.ts \
  src/ui/useSimulation.test.tsx
E2E_PORT=5439 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-192-offline-automation.spec.ts
npm run format:check -- --ignore-unknown
npm run lint
npm run typecheck
VERIFY_EVIDENCE_DIR=.cache/verification/round-194-final \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5440 \
  ./scripts/verify --profile=development
```

All browser dependencies use ignored repository-local caches; `scripts/run` and
the pinned Playwright server use deterministic loopback startup. The canonical
development gate is run once after this handoff is assembled; its exact result
is recorded below.

## Important architectural decisions

- Cumulative validation uses only conservative upper bounds: Offline Automation
  spend cannot exceed durable counters that also include online spend, and
  offline hours cannot exceed the simulation clock. Valid historical reports
  remain independent of later editable policy caps.
- Visibility return commands share the existing Worker queue. Hidden intervals
  do not schedule normal ticks; a pending request counter prevents an offline
  command from overtaking already queued work, while an in-session request set
  prevents duplicate command responses from clearing the guard incorrectly.
- The manual Career control is deliberately presentation-only. Only startup
  saved-at recovery and a genuine visibility return can submit offline work.

## Known limitations and risks

- Visibility handling depends on the browser delivering the standard
  `visibilitychange` lifecycle event; reload recovery remains the durable
  fallback through the saved-at marker.
- Existing intentional manual `Apply safe offline policy now` remains the
  legacy Career policy action; the new configured Offline Automation control
  no longer has a live apply action.
- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Independent Verifier review and publication remain pending; this is not an
  acceptance verdict.

## Checks not run

- Full-release commercial verification and hosted deployment remain out of
  scope under D-044.
- M7B WebKit/native/performance/commercial lanes were not run; the development
  profile records them explicitly as parked/blocked under D-044.

## Focused evidence

- `npx vitest run --coverage=false src/simulation/verifierRound193OfflineAutomation.test.ts src/simulation/offlineAutomation.test.ts src/simulation/autoJobs.test.ts src/simulation/autoRouting.test.ts src/simulation/autoUpgrades.test.ts src/ui/useSimulation.test.tsx` — 6 files, 63 tests passed.
- `E2E_PORT=5439 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-192-offline-automation.spec.ts` — 5/5 passed, including 320/393 portrait preview, enlarged text, saved-at reload, and real visibility return.
- `npm run format:check -- --ignore-unknown`, `npm run lint`, and
  `npm run typecheck` — passed.

## Final evidence

- `VERIFY_EVIDENCE_DIR=.cache/verification/round-194-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5440 ./scripts/verify --profile=development` — exited 0.
- Canonical summary: verification catalog (193 reports, 198 findings, 14
  active requirements), setup, format, lint, typecheck, unit (665 tests), all
  balance lanes, build, production audit, root Chromium/PWA (460 tests), and
  Pages/offline (2 tests) passed. The M7B commercial gate remains explicitly
  blocked/parked under D-044; this is not an acceptance verdict.

# Candidate handoff — Round 214 progressive disclosure, visual progression, and economy

Implementation base: `0871b03cd52f476167e890dbae96bd6e074d6701`. Development
candidate only; independent verification and publication remain pending.

## Implemented behavior summary

- Added a pure `selectProgressionDisclosure` selector with real durable gates
  for starter work, first module, expansion, Research, World, Laboratory,
  Auto Jobs/Auto Upgrades, and Prestige. It distinguishes owned from installed
  modules, carries recovery-safe progress labels, and returns no `NEXT` after
  every milestone is complete.
- Simplified the Build hero to one compact `NEXT`/`ONLINE` discovery control.
  The optional Unlock map previews locked systems without adding navigation or
  duplicate commands. The physical rail shows the current plus nearest room
  milestone; farther milestones stay in the map.
- Research and World now use compact locked previews. Research keeps the exact
  disabled evidence action reachable; the large frontier/team controls appear
  only after recognition. World keeps the single safe-runtime preview until
  recognition.
- Earned room layers are visible over the original anime art: a paid module
  adds a circuit card, expansion adds rack/cable detail, Research adds a lab
  unit, and Laboratory enlarges the lab rig. Portrait telemetry moved away
  from the discovery control and art status.
- Added progression balance reporting and assertions covering first module,
  first rig, expansion, full catalogue, route net margins, batch quote
  recovery, idle-money safety, rotation tradeoffs, and valid state recovery.

## Plan requirements covered

- Progressive disclosure of initially locked features with real gates and
  reachable previews.
- Visual progression that materially changes the room as modules, expansion,
  Research, and Laboratory milestones are earned.
- Economy balancing with reproducible 41-seed bounds and preserved strategic
  tradeoffs. D-132 records the product decisions; no `plan.md` or immutable
  verifier report was edited.

## Verifier findings resolved

- No unresolved verifier finding IDs were present at the supplied accepted
  round-213 base. This candidate adds focused regression coverage for the new
  disclosure, ownership/installation, completion, portrait layout, reload, and
  visual-layer seams.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck -- --pretty false
npx vitest run src/ui/progressionDisclosure.test.ts \
  src/ui/researchView.test.tsx src/ui/worldView.test.tsx \
  src/simulation/progressionBalance.test.ts --coverage=false
npm run balance:progression
E2E_PORT=4174 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/progression-disclosure.spec.ts
VERIFY_EVIDENCE_DIR=.cache/verification/round-214-final-pass \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5443 \
  ./scripts/verify --profile=development
```

Browser dependencies use the ignored repository-local Playwright cache;
`scripts/run` and Playwright use deterministic loopback startup. The final
canonical command is run once after all executable edits; its exact result is
recorded below.

## Important architectural decisions

- Disclosure is derived from simulation state, not from a cosmetic badge or
  client-only visit counter. Durable job, cash, reputation, research, lab,
  automation, and prestige selectors remain compatible with old saves.
- Locked surfaces preserve existing legitimate help, preview, and disabled
  actions. Commands are not duplicated in the map, and completed milestones
  cannot keep a stale next prompt.
- Expansion I stays at `$45` for capital-ledger compatibility. Batch delivery
  reliability is tuned from `0.80` to `0.82` and recovery to `0.12/h` after a
  measured sweep. The first module and rig costs/gates stay unchanged;
  long-document is intentionally negative at fresh demand, so rotation remains
  a choice.
- Room layers use independent DOM art layers keyed to earned state; the base
  anime scene remains intact and no emoji or neon-green/purple treatment was
  added.
- Starter navigation preserves all eight stable destinations and their exact
  aria labels for existing browsing contracts. Locked Research/Lab/World tabs
  become muted icon-only previews during onboarding; titles still identify the
  locked destination. After the durable gate opens, their normal labels return.
- Locked Research keeps its native decision summary for browsing/tests but
  compresses it to four short evidence cells; the goal/frontier/team controls
  stay available on their own pager tabs and remain disabled until recognition.

## Known limitations and risks

- The optional map is intentionally dense when opened; default Build remains
  compact. Its locked rows are preview-only and longer explanations remain in
  the target surface Info disclosures.
- The room art is an original layered composition over the supplied anime art,
  not a new raster asset per milestone. At 320px, distant rail labels are
  reduced to the current and nearest milestone to avoid horizontal overflow.
- M7B WebKit/native/performance/commercial lanes remain parked under D-044.
- Independent Verifier review and publication remain pending; this is not an
  acceptance verdict.

## Checks not run

- Full-release commercial verification and hosted deployment remain out of
  scope under D-044.
- The full canonical gate is recorded below. No separate `npm run balance`
  rerun outside that gate is needed; the focused progression lane passed. The
  repaired canonical gate was not rerun after the final compact-nav copy pass;
  the independent Verifier must exercise the exact committed SHA.

## Focused evidence

- `npm run typecheck -- --pretty false` — passed.
- `npx vitest run src/ui/progressionDisclosure.test.ts src/ui/researchView.test.tsx src/ui/worldView.test.tsx src/simulation/progressionBalance.test.ts --coverage=false` — 4 files, 18 tests passed.
- `npm run balance:progression` — 41 seeds, 0 failures; first module $4 at
  3 jobs / 0.79–1.84h; first rig at 15 jobs / 3.68–7.09h; expansion
  11.16–14.77h; full catalogue 29.12–35.59h; starter/batch/long net
  `$1.239 / $1.463 / -$0.065`; batch quote 1.901→2.00 after one hour.
- Economy comparison: pre-change progression was 11.07–15.26h to Expansion I,
  29.83–35.34h to the full catalogue, with batch recovery `0.09/h`. Final
  progression is 11.16–14.77h and 29.12–35.59h; batch recovery is `0.12/h`
  plus delivery reliability `0.80→0.82`, while the $45 ledger price, $4 module,
  and $14 rig contracts remain unchanged.
- `E2E_PORT=4174 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/progression-disclosure.spec.ts --grep "fresh run"` — passed; inspected `output/playwright/round-214/progression-fresh-393.png` and `progression-lock-map-393.png`.
- `E2E_PORT=4174 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/progression-disclosure.spec.ts --grep "first paid module"` — passed; inspected `progression-first-module-393.png`.
- `E2E_PORT=4174 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/progression-disclosure.spec.ts --grep "earned expansion"` — passed at 320px with reload/text-scale checks; inspected `progression-advanced-320.png`.
- `E2E_PORT=5446 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/progression-disclosure.spec.ts` — 3/3 passed after the compact starter nav and Research copy pass.
- `E2E_PORT=5448 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/command-deck.spec.ts --grep "command deck geometry"` — 2/2 portrait geometry tests passed after restoring the compact locked decision summary.
- `npx vitest run src/ui/editorial.test.ts --coverage=false` — 3 tests passed.

## Final evidence

- `.cache/verification/round-214-final` — preliminary canonical attempt. Catalog,
  setup, format, lint, and typecheck passed; unit stopped with 6 failures
  because the temporary `$40` expansion experiment conflicted with fixed `$45`
  capital-ledger/investment assertions. Those assertions were preserved and
  the product was repaired to keep `$45` while tuning batch reliability.
- `.cache/verification/round-214-final-pass` — repaired canonical attempt.
  Catalog, setup, format, lint, typecheck, unit (139 files / 994 tests), all
  balance lanes, build, and production audit passed. Root Chromium/PWA started
  its 502-test lane, but the output channel was abandoned while it was running;
  the process tree was explicitly cleaned. Its log contains two early
  `command-deck` failures from the pre-fix hidden Research summary; the focused
  320/393 geometry rerun above passed after that repair. No second canonical
  gate was run after the final compact-nav/editorial edits. Independent
  verification remains required; this is not an acceptance verdict.

# Candidate handoff — Round 225 earned world identity

Implementation base: `c4f5eee0402805f6d51b3504be8a5b0054272f3a`. Development
candidate; candidate SHA is assigned at commit. Independent Verifier review and
publication remain pending.

## Implemented behavior summary

- Replaces the four workshop panoramas with original locally bundled artwork.
  Bedroom stays intimate, GPU Bench becomes hands-on and expanded, Research
  Studio adds professional analysis space, and Local Laboratory opens into a
  larger staffed lab with server banks, instruments, and a robotic station.
- Keeps the same protagonist and distinctive original computer visible as the
  world grows. The durable `selectWorkshopStage` result remains the sole stage
  selector, so a save cannot show a room it has not earned.
- Adds stage-specific navy, amber, muted teal, charcoal, and cream material
  accents to the shell, resource strip, navigation active state, and hero
  treatment. Existing copy and bottom-tab routing stay unchanged.
- Remounts the hero artwork when the stage changes for a short arrival
  transition. A restrained ambient light sweep makes the room feel alive while
  preserving the existing worker and pipeline presentation. Reduced motion
  removes both animations while retaining every state and label.
- Keeps each panorama as an inline Vite asset. The visual scene works after
  reload and offline shell startup without a late network image request.

## Plan requirements covered

- Plan §§20–22 for art direction, emotional continuity, animated flows, and
  portrait visual hierarchy.
- D-040/D-045 presentation boundaries and D-143 earned room identity,
  material accents, reduced motion, and offline asset boundaries.
- Rule of Three coverage includes fresh Bedroom, each earned stage, and the
  large-text/reduced-motion plus reload/offline lifecycle.

## Verifier findings resolved

- No unresolved verifier findings existed at the supplied accepted Round-224
  base. This candidate adds stage-art, stage-shell, and lifecycle coverage.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npm run lint -- --max-warnings 0
npx prettier --check src/ui/App.tsx src/ui/styles.css tests/e2e/round-225-world-identity.spec.ts .agent/DECISIONS.md .agent/HANDOFF.md
npx vitest run --coverage=false src/ui/workshopStage.test.ts
E2E_PORT=4280 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-225-world-identity.spec.ts --config=playwright.config.ts --reporter=line
E2E_PORT=4281 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-138-workshop-stages.spec.ts tests/e2e/round-136-visual-art.spec.ts tests/e2e/progression-disclosure.spec.ts --config=playwright.config.ts --reporter=line
git diff --check
```

Browser dependencies use the ignored repository-local Playwright cache and
deterministic loopback startup from the pinned project configuration. The
sandboxed server bind required local-process escalation during focused runs.
Canonical development verification remains deferred to the fresh Verifier.

## Important architectural decisions

- The four generated panoramas replace the previous same-family assets at the
  same import paths and dimensions. `?inline` imports keep them in the PWA
  bundle and avoid a new runtime fetch or cache contract.
- `key={workshopStage.id}` on the existing hero image remounts only when the
  durable stage changes. The worker, save schema, commands, economy, and stage
  selectors remain untouched.
- `.app-shell.world-stage-*` supplies stage identity through CSS variables. It
  is presentation-only and does not change destination behavior or accounting.

## Known limitations and risks

- Browser screenshots cover the bundled local asset and portrait layouts. The
  parked WebKit/native/performance M7B gate remains outside the development
  profile under D-044.
- The four panoramas are generated raster assets and add approximately 736 KB
  compressed to the source bundle. The existing Vite chunk advisory remains
  non-blocking.

## Checks not run

- `./scripts/verify --profile=development` was intentionally deferred for the
  independent Verifier under the sequential protocol.
- Full-release commercial verification and hosted deployment remain out of
  scope under D-044.

## Focused evidence

- `npm run typecheck` — passed.
- `npm run lint -- --max-warnings 0` — passed.
- `npx vitest run --coverage=false src/ui/workshopStage.test.ts` — 5 tests
  passed.
- New world-identity Playwright lane — 3/3 passed at 393px, 320px with 200%
  text and reduced motion, plus reload/offline bundled-art coverage.
- Retained stage/progression/art lanes — 13/13 passed across 320/393px,
  reduced motion, reload, and all four durable stages.
- Screenshots visually inspected under `output/playwright/round-225/` for
  Bedroom, GPU Bench, Research Studio, Local Laboratory, and large portrait.

# Current candidate handoff — Round 225 earned world identity

Candidate base `c4f5eee0402805f6d51b3504be8a5b0054272f3a`. This candidate
replaces the four local workshop panoramas with original Bedroom, GPU Bench,
Research Studio, and Local Laboratory art, adds stage-specific shell accents,
and remounts the hero art for a reduced-motion-aware stage arrival transition.
The durable `selectWorkshopStage` selector, save schema, Worker, economy,
navigation, and offline behavior remain unchanged.

Commands and evidence are recorded in the full Round 225 handoff below.

```sh
./scripts/setup
./scripts/run
npm run typecheck
npm run lint -- --max-warnings 0
npx prettier --check src/ui/App.tsx src/ui/styles.css tests/e2e/round-225-world-identity.spec.ts .agent/DECISIONS.md .agent/HANDOFF.md
npx vitest run --coverage=false src/ui/workshopStage.test.ts
E2E_PORT=4280 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-225-world-identity.spec.ts --config=playwright.config.ts --reporter=line
E2E_PORT=4281 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-138-workshop-stages.spec.ts tests/e2e/round-136-visual-art.spec.ts tests/e2e/progression-disclosure.spec.ts --config=playwright.config.ts --reporter=line
git diff --check
```

# Candidate handoff — Round 226 cast and active rivals

Implementation base: `705ceb2ff598ec1e41655255bd5139e0cd8020f8`. Development
candidate; candidate SHA is assigned at commit. Independent Verifier review and
publication remain pending.

## Implemented behavior summary

- Adds a compact Career disclosure for the five existing relationship
  characters. Each member has a locally bundled original anime portrait,
  remembered trust stage, branch-sensitive reaction, and an optional detail
  disclosure explaining the durable choice memory.
- Adds two active comparison lanes using existing state only. Oren's
  Bedroom Benchmark Cup lane compares current Cup progress against a
  deterministic engine-clock projection. Sana's Deskflow launch lane compares
  current product readiness against the same kind of projection. Each lane
  names who leads, the next player-directed move, and the consequence of the
  remembered public/private branch.
- Locked early saves show the two lanes as waiting previews. No submission,
  release, queue, purchase, reward, rival save state, new command, or schema
  field was added. Existing competition, product, opportunity, and
  relationship mechanics remain authoritative.
- Research collaborators with durable stage-two trust appear as compact
  non-interactive presence markers on earned Studio/Lab scenes. The cast board
  and collaborator markers work after reload and from the bundled offline
  asset graph. Reduced motion keeps the same labels and values.

## Plan requirements covered

- Plan §§5.6, 6, 7.3, 21, 22, and 34 for agents with memory, recurring rivals,
  emotional continuity, visual identity, and decisions with consequences.
- D-145 cast memory, deterministic rival projections, local art, collaborator
  presence, reduced motion, accessibility, and lifecycle boundaries.
- Rule of Three coverage includes a fresh locked cast, a remembered primary or
  alternative relationship branch with both comparison lanes, and a reload /
  320px / 200% text browser lifecycle with an earned collaborator.

## Verifier findings resolved

- No unresolved verifier findings existed at the supplied accepted Round-225
  base. This candidate adds focused regression coverage for portraits, cast
  branch memory, active rival comparison, collaborator presence, reload, and
  large-text portrait layout.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npm run lint -- --max-warnings 0
npx prettier --check src/ui/App.tsx src/ui/styles.css src/ui/relationshipIllustrations.tsx src/ui/castRivalry.ts src/ui/castRivalry.test.ts src/ui/CastRivalryPanel.tsx tests/e2e/round-226-cast-rivals.spec.ts .agent/DECISIONS.md .agent/HANDOFF.md
npx vitest run --coverage=false src/ui/castRivalry.test.ts src/ui/workshopStage.test.ts src/simulation/relationships.test.ts
E2E_PORT=4291 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-226-cast-rivals.spec.ts --config=playwright.config.ts --reporter=line
npm run build:pages
git diff --check
```

Browser dependencies use the ignored repository-local Playwright cache and
the pinned deterministic loopback startup. The canonical development gate is
deferred to the independent Verifier.

## Important architectural decisions

- `selectCastRivalryBoard` is a pure presenter. It reads only durable
  relationship records, existing Career competition/product fields, and the
  engine clock. It does not create a new simulation actor or mutate state.
- Branch-specific reactions use `relationshipBranch` and `lastUpdate`, which
  means the same person can respond differently after the player's choice.
- Oren and Sana are comparison projections with visible labels and no hidden
  payoff. Their values do not become submissions, releases, or ledger events.
- Existing `RelationshipPortrait` callers retain their accessible names and
  compact dimensions while loading the generated local portrait artwork.

## Art provenance and evidence

- Original generated contact-sheet art was cropped into five local JPEG
  portraits at `src/assets/portraits/`. No external or recognizable character
  reference was used.
- Browser evidence is in `output/playwright/round-226/`.
  `cast-rival-board-393.png` covers the readable branch detail and active
  comparison lanes. `cast-rival-board-320-large.png` covers portrait density,
  large text, and fixed navigation clearance.

## Known limitations and risks

- Rival values are explicitly labeled comparisons derived from existing
  progress and deterministic engine time. They do not simulate a hidden rival
  save or alter competition/product outcomes.
- WebKit, native VoiceOver/TalkBack, physical performance, and the parked
  full-release M7B gate remain outside the development profile under D-044.
- The existing large Vite chunk advisory remains non-blocking.

## Checks not run

- `./scripts/verify --profile=development` was intentionally deferred for the
  independent Verifier under the sequential protocol.
- Full-release commercial verification and hosted deployment remain out of
  scope under D-044.

# Candidate handoff — Round 252 Rival Duels

## Implemented behavior summary

- Added Career Rival Duels for Oren (speed, first to 20 interactive-chat jobs)
  and Sana (efficiency, higher net from the same 20 batch-classification jobs).
- Added five deterministic levels per rival, real current Build Lab snapshot
  benchmarking, fixed workloads/quotes, animated two-lane progress, explicit
  win/tie/loss margin and bottleneck, Rematch, and Next level.
- Added versioned independent duel memory with trophies, first-clear Rivalry
  Insight, durable result history, malformed-save fail-closed loading,
  locked/out-of-order guards, and idempotent first-clear rewards. Insight
  softens future rival targets by one percentage point per point, capped at ten.
- Duels never queue work, spend cash, write simulation ledger/settlement/
  challenge records, or dispatch commands. Active attempts retain their
  immutable build snapshot across reload/offline.
- Added compact portraits, Career discovery, 320/393px fixed-deck styling,
  reduced-motion meter behavior, keyboard/touch-sized controls, and 200% root
  text reachability without a nested duel scroll surface.

## Plan requirements covered

- Round-252 Rival Duels slice: Oren/Sana, five levels each, equitable
  deterministic workloads, real owned Build Lab configuration, visible
  race/result states, rematch/next level, persistent trophies, and meaningful
  permanent reward.
- Preserves accepted D-145/146 and D-161–175 cast, visual identity, fixed-deck,
  text-density, challenge, and navigation boundaries.
- Rule of Three: valid race; malformed/locked recovery; lifecycle/reload and
  non-mutating simulation. Unit evidence proves all ten levels can start and
  loss -> better owned build -> win.

## Verifier findings resolved

- No unresolved findings existed at the supplied Round-251 PASS candidate.
  This candidate adds focused Rival Duels regression coverage.

## Setup, startup, and verification commands

```sh
./scripts/setup
./scripts/run
npm run typecheck
npm run lint
npx prettier --check src/ui/App.tsx src/ui/RivalDuelsPanel.tsx src/ui/rivalDuels.ts src/ui/rivalDuels.test.ts src/ui/styles.css tests/e2e/round-252-rival-duels.spec.ts .agent/DECISIONS.md .agent/HANDOFF.md
npx vitest run --coverage=false src/ui/rivalDuels.test.ts
npm run build
E2E_PORT=5699 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-252-rival-duels.spec.ts
git diff --check
```

Playwright uses pinned `@playwright/test` and ignored `.cache/ms-playwright`;
`scripts/run-e2e` starts deterministic loopback and Playwright cleans it up.
Final screenshots: entry/race/result at 393px and reduced-motion result at
320px under `playwright-report/data/`.

## Checks and exact results

- typecheck — passed.
- lint — passed.
- focused Prettier — passed.
- focused Vitest — 5 tests passed.
- build — passed; existing Vite chunk-size advisory remains.
- final Rival Duels E2E — 6 tests passed: 393px entry/race/result,
  rematch/reload persistence, malformed memory, active reload/offline resume,
  320px reduced-motion keyboard/clipping, and 200% root-text reachability.

## Important architectural decisions

- `src/ui/rivalDuels.ts` is pure projection/record logic. `benchmarkBuild`
  receives the fixed duel workload and snapshots the current owned build;
  `startDuel` never dispatches a simulation command.
- Rival targets are stored on attempts at start, so reload/offline cannot
  recalculate a different opponent or workload.
- First-clear rewards are bounded and keyed by rival/level; duplicate finishes
  cannot create additional trophies, points, or result records.
- The panel is an explicit Career page/disclosure, not a new bottom-nav tab.

## Known limitations and risks

- Rival targets are deterministic design values, not a hidden rival save; later
  balancing may tune the five target arrays.
- The Worker continues ordinary idle ticks while a duel is open; duel code does
  not spend resources or create queue/record effects.
- WebKit, native VoiceOver/TalkBack, physical performance, and parked
  full-release M7B remain outside this development candidate.

## Checks not run

- `./scripts/verify --profile=development` — deferred to the independent
  Verifier under the sequential protocol.
- Full-release commercial verification and publication — not run.
