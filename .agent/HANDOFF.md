# Candidate handoff — Round 266 Dynamic Championship Seasons

# Implementation base: `e6e3497d98f74f50b052a20018b951baab2fc647`.

Candidate SHA: assigned by the final semantic commit and returned separately.
Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Added a compact Strategy Planner inside Career → Rival Duels → Championship.
- Season Preview lists all four fixed conditions and objectives.
- Two editable plans compare four real builds across Oren, Sana, Ivo, and Mara.
  Forecasts call the same `startDuel` and `finishDuel` lane engine as a real
  championship entry, including Ivo budget validation and Mara reliability
  resolution. Forecasts are read-only and never spend a change or mutate the
  campaign save.
- Compare shows projected W/T/L stages, points, rank, and configuration-change
  budget. The selected plan can be applied to the next actual stage without
  starting it.
- Odds enumerates concrete remaining W/T/L paths for shared first and outright
  first using deterministic rival parallel form. It makes no probability claim.
- Debrief reports actual points left on the table and searches current eligible
  builds for a same-lane improvement. If none exists it states the Build Lab
  fallback honestly.
- Planner selections persist in an isolated versioned local record. Planner
  content is lazy while closed, preserving the existing Championship DOM and
  avoiding duplicate controls in the compact board.
- Added normal, malformed/recovery, lifecycle, parity, persistence, portrait,
  and 200% root-text browser evidence. Planner controls are 44px and use no
  nested scroll owner.
- Repaired the open planner as a fixed overlay above the Career rail. The
  overlay establishes its own stacking context so real pointer activation works
  at 320/393px with normal and 200% text.
- Season Preview names concrete lane conditions, including Ivo's budget label
  and Mara's rule name.
- Added deterministic Dynamic Seasons after the five intro seasons. The six
  named rules rotate first, then combine in fixed two-rule seasons.
- Energy Crisis changes actual lane costs, Hardware Shortage changes Ivo's
  real budget, Overclock Festival changes speed and reliability, Ironman
  changes the configuration limit, High Stakes doubles the final stage score,
  and Unstable Network adds latency to mixed workloads.
- The current season and next three future seasons appear in a compact
  calendar.
  Completed dynamic rules create permanent mastery records and visible badge
  rewards that survive season rollover and bounded history trimming.
- Legacy high-season records with the original 3/1/0 points, including a
  normal Mara finale, remain loadable. Old Ironman saves that already spent two
  changes clamp the visible remaining budget at zero instead of resetting or
  showing a negative count.
- Seasonal effects are persisted on active attempts and reused by reload,
  replay, What If, and Strategy Planner forecasts. A full real dynamic race,
  high-stakes archive load, legacy archive/partial recovery, permanent mastery,
  and 320/393px normal/200% planner interaction are covered by the new browser
  suite.
- Added Escape and a visible touch-sized Close action for the fixed planner
  overlay so mouse, touch, or keyboard users can close planning before
  starting the next stage.
- `balance:upgrades` retains all 20,001 seeds and assertions and emits a
  lightweight stderr checkpoint every 1,000 seeds, keeping the canonical lane
  observable without changing its JSON result.

## Plan requirements covered

- User-approved Season Preview, Build Forecast, Strategy Comparison, concrete
  Live Championship Odds, and Season Debrief.
- Existing championship stage order, rig-change budget, medals, persistence,
  campaign isolation, and real rival lane behavior remain authoritative.
- D-199 records planner boundaries and deterministic forecast assumptions.
- D-200 records dynamic rule effects, progression, mastery, isolation, and
  compact disclosure boundaries.

## Verifier findings resolved

- No unresolved verifier findings existed at the supplied Round-262 PASS
  candidate. This candidate adds the requested planner slice and focused
  regression coverage.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npm run lint
npx prettier --check src/ui/RivalDuelsPanel.tsx src/ui/rivalChampionship.ts src/ui/rivalChampionship.test.ts src/ui/rivalDuels.ts src/ui/maraDuels.ts src/ui/styles.css tests/e2e/round-261-rival-championship.spec.ts tests/e2e/round-263-championship-planner.spec.ts tests/e2e/round-266-dynamic-seasons.spec.ts .agent/DECISIONS.md .agent/HANDOFF.md
npx vitest run --coverage=false src/ui/rivalChampionship.test.ts src/ui/rivalDuels.test.ts src/ui/maraDuels.test.ts
E2E_PORT=5898 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-266-dynamic-seasons.spec.ts --workers=1 --reporter=line
E2E_PORT=5865 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-261-rival-championship.spec.ts tests/e2e/round-263-championship-planner.spec.ts --workers=1 --reporter=line
E2E_PORT=5877 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-263-championship-planner.spec.ts --workers=1 --reporter=line
E2E_PORT=5889 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-264-planner.spec.ts --workers=1 --reporter=line
npm run balance:upgrades
./scripts/verify --profile=development
git diff --check
```

The pinned Playwright browser uses the ignored repository-local
`.cache/ms-playwright` path. `./scripts/run` and Playwright use deterministic
loopback ports and clean up preview processes. The unprivileged loopback
launcher may require the scoped escalation documented by the verifier.

## Checks and exact results

- `npm run typecheck` — passed.
- `npm run lint` — passed.
- `npm run format:check` — passed.
- Focused Vitest — 40 tests passed, including forecast parity with a seasoned
  duel memory, deterministic odds, debrief fallback, and campaign isolation.
- Dynamic season browser suite — 12 tests passed. It covers real Energy Crisis
  racing, calendar horizon, Ironman and High Stakes copy, High Stakes score-15
  archive loading, legacy high-season partial/completed recovery, old Ironman
  budget recovery, mastery reward visibility, touch close, reload, and
  320/393px normal/200% interaction.
- Championship and planner browser suites — 12 tests passed together. Planner
  persistence, the full existing championship flow, 320/393px layouts, and
  200% text targets passed.
- Independent Round-263 planner probe — 6/6 passed after the repair, including
  every visible control above the fixed rail at 320/393px normal and large text
  and concrete Ivo/Mara stage conditions in Preview.
- Independent Round-264 pointer probe — 5/5 passed across all planner tabs,
  apply/select controls, close behavior, malformed fallback, and both widths at
  normal and 200% text.
- `balance` — all balance modules passed; `balance:upgrades` checked 20,001 /
  20,001 seeds with `failures: 0`.
- Production build — passed with the existing Vite large-chunk advisory.
- `./scripts/verify --profile=development` — passed catalog, setup, format,
  lint, typecheck, 1,169/1,169 canonical unit tests, all balance lanes,
  production audit, build, 720/720 root-browser PWA tests, and 2/2 Pages
  offline tests. The development profile explicitly records the parked M7B
  commercial gate as blocked under D-044.

## Important architectural decisions

- Planner memory is isolated under `goldilocks-rival-championship-planner-v1`.
  Invalid planner records fall back to two current-build plans and never touch
  the campaign or championship result record.
- Forecasts create an in-memory fresh duel memory and call `startDuel` with the
  explicit championship unlock, then settle with the canonical race window.
  No projected result is persisted and no reward, trophy, queue, cash, or
  relationship state is changed.
- Odds enumerates all 3^remaining outcome sequences and evaluates the existing
  championship standings function. The displayed paths are concrete
  deterministic outcomes, never pseudo-probabilities.
- Debrief only recommends a candidate when its real forecast gains points and
  respects the stage's remaining two-change budget. Otherwise it gives a
  truthful Build Lab fallback.
- Planner details render lazily when closed so the standard Rival Championship
  selectors and retained browser selectors remain unchanged.

## Known limitations and risks

- Forecasts use the current campaign state for all candidate builds. A later
  campaign upgrade may change a future forecast, so the planner labels the
  result as a live forecast and actual stage start remains authoritative.
- Seasons 6–11 are single-rule introductions. Later seasons repeat a bounded
  deterministic combination rotation after the supported six-rule set.
- Rival targets and parallel form remain deterministic design values.
- WebKit, native VoiceOver/TalkBack, physical performance, and parked full
  release M7B remain outside this development candidate.

## Checks not run

- An earlier pre-update development gate was intentionally interrupted at
  18,000/20,001 balance seeds after the parent requested calendar, legacy-save,
  and touch-close coverage; the final gate above reran from clean setup after
  those edits.
- Full-release commercial verification and publication — not run.

## Round 267 candidate handoff — Dynamic Seasons lifecycle repair

Implemented behavior summary:

- Persisted championship stage results now carry the season modifier marker;
  legacy unmarked records retain their stored 3/1/0 score semantics.
- Standings and debrief use persisted points for legacy archives and seasonal
  finale scoring for newly stamped/high-stakes records.
- What If, Revenge, and normal rematch carry the championship context and
  season effects through reload-safe duel snapshots.
- Planner forecasts and odds stamp their projected seasonal scoring contract.

Plan requirements covered:

- Dynamic Seasons in Rival Championship: active rule effects remain attached
  to every real, projected, and rematched contest.
- Existing saves: completed legacy Season 10 normal scores remain 12/3/1/0;
  current-season unmarked high-stakes saves without an archive retain seasonal
  behavior; malformed modifier markers fail closed through existing loaders.
- Planner parity: forecast lanes, odds, standings, debrief, What If, Revenge,
  and reload/resume use the same contest context.

Verifier findings resolved:

- V-266-001: What If/Revenge now pass `championship` and `seasonEffects`.
- V-266-002: legacy High Stakes standings use persisted stage points and
  classic rival scoring where no seasonal marker exists.
- V-266-003: debrief loss accounting uses the applicable 3/1/0 or doubled
  finale maximum.

Setup, startup, and verification commands:

- `npm install`
- `./scripts/run`
- `npm run typecheck`
- `./node_modules/.bin/prettier --check src/ui/rivalChampionship.ts src/ui/rivalDuels.ts src/ui/RivalDuelsPanel.tsx src/ui/rivalChampionship.test.ts tests/e2e/round-267-dynamic-season-repairs.spec.ts`
- `./node_modules/.bin/vitest run --coverage=false --maxWorkers=1 src/ui/rivalChampionship.test.ts src/ui/rivalChampionship.round266.verifier.test.ts src/ui/rivalDuels.test.ts`
- `npm run test:e2e -- tests/e2e/verifier-round-266-dynamic-seasons.spec.ts`
- `npm run test:e2e -- tests/e2e/round-267-dynamic-season-repairs.spec.ts`
- Final canonical gate: `./scripts/verify` — intentionally deferred to the
  independent verifier after candidate freeze, per the parent handoff.

Important architectural decisions:

- New stage records are self-describing via `modifierIds`; this avoids
  recomputing a changed season rule against an old result.
- Unmarked completed archives remain compatible with the legacy score table.
  An unmarked active high-stakes season with no archive is treated as the
  pre-marker seasonal contract so an interrupted dynamic run can resume.
- Duel attempts retain an explicit `championship` flag; season effects alone
  remain sufficient for older dynamic attempts.

Known limitations and risks:

- A pre-marker completed high-stakes archive whose only seasonal difference
  would have been a lost finale is inherently indistinguishable from a legacy
  3/1/0 archive; the compatibility rule chooses the explicit legacy behavior.
- No publication or deployment performed in this implementer turn.

Checks not run, with reasons:

- A preliminary `./scripts/verify` stopped at the format gate because the
  seasonal-score helper was unformatted; the helper was repaired and focused
  format/type/unit/E2E checks passed afterward.
- The post-repair canonical `./scripts/verify` is not run in this turn because
  the parent explicitly reserves the full gate for independent verification.

## Round 268 candidate handoff — Automation Profiles + Offline Strategy Forecast

Implementation base: `08c4f5f656160121068c47d9bf07846f90dda149`.

Candidate SHA: assigned by the final semantic commit and returned separately.
Independent Verifier review and publication remain pending.

### Implemented behavior summary

- Added five explicit Automation Profiles: Cash Flow, Growth, Reputation,
  Research, and configurable Custom. Profiles reuse the existing Auto Jobs,
  Auto Routing, Auto Upgrades, and Offline Automation rails; no new hidden
  execution path or automatic project purchase was added.
- Added isolated 1h / 4h / 8h forecasts using cloned full simulation state and
  the real `APPLY_OFFLINE_AUTOMATION` path. Forecasts report applied hours,
  gross, net, all spend components, jobs, reputation, stop/deferred reasons,
  and active Research progress without mutating the source save.
- Added a direct all-five comparison grid at a selected 1h, 4h, or 8h window.
  Every card uses the same source snapshot and selected duration.
- Reputation selects the highest-reputation unlocked workload as the preferred
  Auto Jobs route and reports reputation per completed contract.
- Research keeps project start, recruitment, funding, and outcome
  interpretation manual. On explicit Apply it uses the real research compute
  allocation rail at 100%, with the opportunity-cost tradeoff shown before
  Apply; eligible active projects therefore progress faster through the real
  tick. Forecast copy names the active project and manual boundary, or the
  concrete no-active-project limitation.
- Apply is opt-in and policy-only. The draft lists every prospective rail,
  cap, max 8h offline run, reserve, evidence minimum, retry/risk boundary, and
  Research compute allocation. Relaxations, including retry-limit increases,
  are warned. A pending status waits for durable Worker state before claiming
  Applied, so partial/stale batches do not present false success.
- Forecasts clear any prior isolated `lastReport` before simulation, preventing
  a malformed/failed preview from reusing an old offline result.
- Profiles are in a fixed Career overlay launched from the existing disclosure;
  the Career rail remains non-scrolling. Choices, duration controls, Apply,
  Info, and Close retain 44px targets at 320/393px and 200% text.
- Added unit and browser coverage for policy differences, all-five parity,
  real Research progress/compute-rate behavior, stale-report protection,
  malformed advisory preferences, explicit apply, persistence/reload,
  portrait widths, large text, pointer targets, and read-only previews.

### Plan requirements covered

- User-approved Automation Profiles + Offline Strategy Forecast.
- Existing Auto Jobs, Auto Routing, Auto Upgrades, Offline Automation, and
  Research rails remain authoritative; no plan or schema changes.
- D-201 records policy, forecast isolation, safety, Research compute, and UI
  boundaries.

### Verifier findings resolved

- No unresolved verifier findings existed at the supplied Round-267 PASS base.

### Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npm run lint
npx prettier --check src/ui/automationProfiles.ts src/ui/automationProfiles.test.ts src/ui/App.tsx src/ui/styles.css tests/e2e/round-268-automation-profiles.spec.ts .agent/DECISIONS.md .agent/HANDOFF.md
npx vitest run --coverage=false src/ui/automationProfiles.test.ts src/ui/careerView.test.ts src/simulation/offlineAutomation.test.ts
E2E_PORT=5901 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-268-automation-profiles.spec.ts --workers=1 --reporter=line
./scripts/verify --profile=development
git diff --check
```

The pinned Playwright browser uses the ignored repository-local
`.cache/ms-playwright` path. `./scripts/run` and Playwright use deterministic
loopback ports and clean up preview processes. The unprivileged loopback
launcher may require the scoped escalation documented by the verifier.

### Important architectural decisions

- Profile selection and Custom values persist only as versioned advisory
  localStorage under `goldilocks-automation-profile-v1`; durable simulation
  policy changes require the explicit command batch.
- Forecasts clone the complete save, clear only the clone's previous offline
  report, configure the selected rails, and call the canonical offline apply.
  Source resources, tick, reports, projects, and policy remain unchanged.
- Research's 100% compute allocation is a visible, reversible opportunity-cost
  policy. It never starts a project, recruits a researcher, buys research, or
  interprets an outcome.

### Known limitations and risks

- Research progress is real only when an eligible project and team are already
  active and the existing coverage, reliability, reserve, and stop rules allow
  the offline run. Otherwise the forecast states the exact manual or safety
  limitation.
- Forecasts are live projections of the current campaign state; later manual
  work, unlocks, research decisions, or evidence can change a future result.
- WebKit, native VoiceOver/TalkBack, physical performance, publication, and
  parked full-release commercial M7B remain outside this development candidate.

### Checks and exact results

- `npm run typecheck` — passed after the Research compute update.
- Focused Vitest with `--coverage=false` — 26 tests passed across 3 files.
- Focused Automation Profiles Playwright suite — 6 tests passed at 320/393px,
  normal/200% text, persistence, compare, Apply, and recovery paths.
- Canonical `./scripts/verify --profile=development` on the pre-repair
  candidate — reached production audit and then ran 722/730 root-browser tests;
  8 historical fixed-deck checks failed because the new launcher added a row
  to the Safe freelance-only disclosure. The launcher was then moved to an
  absolute, non-flow position. The canonical result is therefore stale to the
  final CSS repair and is not claimed as a final gate.
- Focused post-repair compact-surfaces check — 2 tests passed.
- Focused post-repair Round-123 surface sweep + Round-122 adversarial checks —
  17 tests passed, including Career page 7 at 320/393px and 32px root text.
- Post-repair typecheck and focused Automation Profiles browser suite — passed;
  6 tests passed at 320/393px, normal/200% text, persistence, compare, Apply,
  and recovery paths.

### Checks not run

- Full-release commercial verification and publication — not run; outside the
  Implementer candidate handoff.
- Fresh full canonical gate after the CSS-only launcher repair — not rerun in
  this role turn because the protocol permits one final gate; independent
  verification should run `./scripts/verify --profile=development` on the
  committed candidate.
