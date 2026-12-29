# Candidate handoff — Round 265 Championship Strategy Planner interaction repair

Implementation base: `07b549297217cbc07fe5e8102b18f708772922a3`.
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
- `balance:upgrades` retains all 20,001 seeds and assertions and emits a
  lightweight stderr checkpoint every 1,000 seeds, keeping the canonical lane
  observable without changing its JSON result.

## Plan requirements covered

- User-approved Season Preview, Build Forecast, Strategy Comparison, concrete
  Live Championship Odds, and Season Debrief.
- Existing championship stage order, rig-change budget, medals, persistence,
  campaign isolation, and real rival lane behavior remain authoritative.
- D-199 records planner boundaries and deterministic forecast assumptions.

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
npx prettier --check src/ui/RivalDuelsPanel.tsx src/ui/rivalChampionship.ts src/ui/rivalChampionship.test.ts src/ui/styles.css tests/e2e/round-261-rival-championship.spec.ts tests/e2e/round-263-championship-planner.spec.ts .agent/DECISIONS.md .agent/HANDOFF.md
npx vitest run --coverage=false src/ui/rivalChampionship.test.ts src/ui/rivalDuels.test.ts src/ui/maraDuels.test.ts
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
- Focused Vitest — 36 tests passed, including forecast parity with a seasoned
  duel memory, deterministic odds, debrief fallback, and campaign isolation.
- Championship and planner browser suites — 12 tests passed together. Planner
  persistence, the full existing championship flow, 320/393px layouts, and
  200% text targets passed.
- Independent Round-263 planner probe — 6/6 passed after the repair, including
  every visible control above the fixed rail at 320/393px normal and large text
  and concrete Ivo/Mara stage conditions in Preview.
- Independent Round-264 pointer probe — 5/5 passed across all planner tabs,
  apply/select controls, close behavior, malformed fallback, and both widths at
  normal and 200% text.
- `balance:upgrades` — progress checkpoint observed at 1,000/20,001 seeds.
  The full lane is intentionally long-running and retains every seed and
  assertion.
- Production build — passed with the existing Vite large-chunk advisory.
- Canonical development verification — catalog, setup, format, lint, typecheck,
  and 1,162/1,162 canonical unit tests passed. The balance lane was started
  with scoped escalation. The lane now emits stderr checkpoints every 1,000
  seeds while retaining its final JSON output and all assertions. The
  independent Verifier should let the lane finish before judging the canonical
  development gate.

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
- Rival targets and parallel form remain deterministic design values.
- WebKit, native VoiceOver/TalkBack, physical performance, and parked full
  release M7B remain outside this development candidate.

## Checks not run

- `./scripts/verify --profile=development` — deferred to the independent
  Verifier under the sequential protocol after focused and browser checks.
- Full-release commercial verification and publication — not run.
