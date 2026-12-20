# Round 171 independent verification

Candidate SHA: `3c777fb79cd445f44a1adf4251700b181c2d918a`

VERDICT: FAIL

## Environment and setup

- macOS workspace with the repository-pinned Node/npm and Playwright setup.
- Playwright browsers used from `.cache/ms-playwright` and npm cache from
  `.cache/npm`.
- `git rev-parse HEAD` was captured before verifier changes and matched the
  supplied candidate SHA.
- The candidate worktree was clean at capture time. The verifier added only
  `src/simulation/verifier-round-171-relationships.test.ts`, this report, and
  its catalog entry.
- `./scripts/agent-status --json` parsed successfully before testing.

## Commands executed and results

- `git rev-parse HEAD` — matched
  `3c777fb79cd445f44a1adf4251700b181c2d918a`.
- `npx prettier --write src/simulation/verifier-round-171-relationships.test.ts`
  — passed.
- `npm run format:check` — passed.
- `npm run lint` — passed.
- `npm run typecheck` — passed.
- `git diff --check` — passed.
- `npm run validate:verification-catalog` — passed after indexing this immutable
  report and finding (171 reports, 172 findings, 14 active requirements).
- `npx vitest run --coverage=false src/simulation/relationships.test.ts src/simulation/opportunities.test.ts` — 2 files, 59/59 passed.
- `npx vitest run --coverage=false src/simulation/verifier-round-171-relationships.test.ts --reporter=dot` — 1/3 passed and 2/3 failed, reproducing V-171-001.
- `E2E_PORT=5293 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-168-relationships.spec.ts --reporter=line` — 3/3 passed.
- `E2E_PORT=5306 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- --reporter=line` — 438/438 passed, including PWA/save stability, 320/393 portrait, 200% text, and relationship UI checks.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-171-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5307 ./scripts/verify --profile=development` — catalog, setup, format, lint, and typecheck passed. Unit stopped with 528 passed and 2 failed across 96 files because the independent verifier regression failed; later canonical balance, build, audit, and Pages lanes were not run by this command.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Five named contacts persist affinity/stage, expose authored choices, and render inside the existing opportunity rail | Relationship unit suite 59/59; focused relationship browser 3/3; full root browser 438/438 | Pass for reachable authored paths |
| Mara has a branching contract, standard retainer, and optional exclusive path with visible consequences | Candidate relationship tests; focused and full browser suites; portrait and text-size coverage | Pass for canonical path |
| Standard/exclusive retainer income is deterministic, sub-tick accounted, and cannot reset on duplicate resolution | Candidate relationship tests; independent normal-path coverage; full browser suite | Pass for canonical path |
| Malformed or semantically inconsistent relationship state fails closed before passive income | Independent forged retainer provenance probe 0/2 | **Fail — V-171-001** |
| Each base contact encounter is one-shot and only opens its follow-up | Existing round-170 one-shot regression remains covered; independent non-Mara one-shot probe 1/1 | Pass for the tested base-contact paths |
| Resolved follow-ups cannot be replayed for another payout or affinity increase | Candidate relationship tests and full browser suite | Pass for tested follow-up paths |
| Save/reload, offline, PWA, navigation, and portrait boundaries remain intact | Full root browser 438/438; canonical setup and static checks | Pass for tested paths |

## Findings

### V-171-001 — retainer provenance and accumulated earnings are not cross-field validated

- Severity: high; blocks acceptance.
- Related requirements: D-102 economy/save boundary, D-103 integrity closure,
  M7D save-stability boundaries, and `plan.md` §§17, 24.6, and 34.
- Expected behavior: a Mara retainer's `startedAtTick` must be the exact
  effective tick at which the canonical Mara retainer choice was accepted, and
  `totalEarned` must be bounded by the retainer's elapsed canonical simulation
  time and rate. A forged or malformed relationship record must fail validation
  and must not preserve or mint fabricated passive income.
- Actual behavior: `isRelationshipStateShapeValid` accepts a legal standard
  retainer whose `startedAtTick` is earlier than Mara's acceptance tick, because
  it checks only that the value is nonnegative, not in the future, and no later
  than `mara.lastUpdatedTick`. It also accepts an arbitrary nonnegative
  `totalEarned` with no elapsed-time/accounting bound. `applyRetainerIncome`
  subsequently preserves or increases the forged contract value.
- Exact reproduction:

  1. Start with `createInitialRelationshipState()`.
  2. Resolve `urgent-client` primary at tick 10, `client-contract` primary at
     tick 20, and `client-retainer` primary at tick 30 through
     `applyRelationshipChoice` to create a canonical standard retainer.
  3. Clone the contract with `startedAtTick: 10` and call
     `isRelationshipStateShapeValid(forged, 30)`. It returns `true`; applying
     one hour at tick 40 pays the standard `$0.90`.
  4. Separately clone the canonical contract with `totalEarned: 999` and call
     `isRelationshipStateShapeValid(forged, 30)`. It returns `true`; applying
     zero elapsed time at tick 30 preserves `999` instead of rejecting/resetting
     the fabricated balance.
- Concrete evidence: the independent regression at
  `src/simulation/verifier-round-171-relationships.test.ts` fails both
  cross-field assertions. The candidate's own normal-path tests do not exercise
  these forged provenance and accounting boundaries.
- Blocking status: blocks PASS because an untrusted persisted relationship
  state can introduce or retain economy progress without the canonical
  relationship timeline.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical mobile performance, battery, and
  thermal evidence remain parked under D-044/M7B.
- The canonical development lane stopped at unit tests after the independent
  regression. Its browser lane was independently completed at 438/438, but the
  later canonical balance, build, production-audit, and Pages/offline lanes were
  not reached in that command.

## Residual risks

- Enforce exact retainer start provenance against Mara's accepted choice and
  validate `totalEarned` against canonical elapsed seconds/rate (including
  sub-cent remainder), then run a fresh verifier round. Preserve the passing
  authored UI, one-shot arc, save, PWA, and offline lanes.
