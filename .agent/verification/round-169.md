# Round 169 independent verification

Candidate SHA: `b0e922be2fe588a8be1c9f6df18d09e86e318d53`

VERDICT: FAIL

## Environment and setup

- macOS workspace; repository Node/npm environment.
- Repository-pinned Playwright browsers from `.cache/ms-playwright`.
- `git rev-parse HEAD` was captured before verifier changes and matched the
  supplied candidate SHA. The candidate worktree was clean at capture time.
- The verifier added only
  `src/simulation/verifier-round-169-relationships.test.ts` and this report.
- `./scripts/agent-status --json` parsed successfully before testing.

## Commands executed and results

- `git rev-parse HEAD` — matched
  `b0e922be2fe588a8be1c9f6df18d09e86e318d53`.
- `npm run format:check` — passed.
- `npm run lint` — passed.
- `npm run typecheck` — passed.
- `npx vitest run --coverage=false src/simulation/relationships.test.ts src/simulation/opportunities.test.ts src/simulation/saveRecovery.test.ts` — 3 files, 58/58 tests passed.
- `E2E_PORT=5293 npm run test:e2e -- tests/e2e/round-168-relationships.spec.ts --reporter=line` — 3/3 passed.
- `E2E_PORT=5294 npm run test:e2e -- tests/e2e/round-168-relationships.spec.ts --repeat-each=5 --reporter=line` — 15/15 passed.
- `npx vitest run --coverage=false src/simulation/verifier-round-169-relationships.test.ts` — 2/2 failed, reproducing both findings below.
- `E2E_PORT=5302 npm run test:e2e -- --reporter=line` — 438/438 passed.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-169-final-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5301 ./scripts/verify --profile=development` — catalog, setup, format, lint, and typecheck passed; unit stopped at 1 failed file, 516/518 tests passed. The two verifier regressions failed, so later canonical lanes were not run by this command.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Five named contacts persist affinity/stage and expose distinct authored choices and portraits inside the opportunity rail | Relationship unit tests; round-168 relationship browser 3/3; full root browser 438/438 | Pass |
| Mara has a branching contract, retainer, and optional exclusive path with visible immediate/later consequences | Focused relationship tests; round-168 browser 3/3; retained round-168 malformed-exclusive regression passed in the candidate unit suite | Pass for authored paths; cross-field integrity fails below |
| Retainer income is Worker-authoritative, sub-tick accounted, and durable across save/reload | Relationship and save-recovery focused tests; canonical unit suite passed all non-verifier tests | Pass for reachable authored state |
| Malformed/ineligible relationship state fails closed and cannot mint retainer income | Independent forged-retainer regression 0/1; direct engine probe accepted the state and accrued income | **Fail — V-169-001** |
| One base encounter opens each follow-up and does not permit affinity farming | Independent eligible-opportunity regression 0/1; `getEligibleOpportunityIds` returned `urgent-client` after the Mara base encounter was recorded | **Fail — V-169-002** |
| A completed relationship branch cannot be replayed for another payout or affinity increase | The same one-shot boundary regression failed; the base opportunity remains eligible after stage/affinity/last-opportunity are recorded | **Fail — V-169-002** |
| Existing navigation, save, offline, PWA, and portrait boundaries remain intact | Full pinned root browser lane 438/438; focused relationship browser 3/3 and 15/15 repeated | Pass for completed lanes |

## Findings

### V-169-001 — semantically forged retainer earns passive income

- Severity: high; blocks acceptance.
- Related requirements: D-102 economy/save boundary, D-103 integrity closure,
  and `plan.md` §§17, 24.6, and 34.
- Expected behavior: a Mara retainer exists only after the Mara relationship
  reaches its retainer stage. A relationship state containing a contract while
  Mara is still at the zeroed initial record is malformed/ineligible; the
  validator and passive-income path must fail closed without increasing
  `totalEarned`.
- Actual behavior: `isRelationshipStateShapeValid` accepts a non-exclusive
  `mara-retainer` contract with valid-looking numeric fields even when all five
  records are fresh stage-0 records. `applyRetainerIncome` then treats it as a
  valid contract and awards money.
- Exact reproduction:

  1. Call `createInitialRelationshipState()`.
  2. Replace `contract` with `{ id: "mara-retainer", cashPerHour: 10,
     totalEarned: 0, cashRemainder: 0, startedAtTick: 0, exclusive: false,
     lockedOpportunityIds: [] }`.
  3. Call `isRelationshipStateShapeValid(forged, 0)`.
  4. Call `applyRetainerIncome(forged, 3600 / 70, 70)`.

- Concrete evidence: the independent probe returned
  `isRelationshipStateShapeValid === true` and then returned a contract with
  `totalEarned === 1.944`. The committed regression fails at lines 27–28 of
  `src/simulation/verifier-round-169-relationships.test.ts`.
- Blocking status: blocks PASS because an accepted malformed durable/in-memory
  relationship can create economy progress without the required relationship
  arc.

### V-169-002 — resolved Mara base brief can re-enter and farm affinity

- Severity: high; blocks acceptance.
- Related requirements: D-102 eligibility/pacing boundary and D-103 one-shot
  branch contract.
- Expected behavior: resolving `urgent-client` records the Mara branch and
  opens only the appropriate follow-up. The base encounter must not become
  eligible again to grant another payout or affinity increase.
- Actual behavior: `eligible()` gates `urgent-client` only on
  `state.jobs.completed >= 1`. Once its ID ages out of the six-entry recent
  list, a state with Mara stage 1, affinity 16, one encounter, and
  `lastOpportunityId: "urgent-client"` still returns `urgent-client` from
  `getEligibleOpportunityIds`. The engine's relationship resolution path does
  not apply a one-shot check to this base opportunity.
- Exact reproduction:

  1. Create an established scenario with one completed job.
  2. Set Mara to stage 1, affinity 16, one encounter, primary branch, and
     `lastOpportunityId: "urgent-client"`.
  3. Clear the pending offer and cooldown, and supply six different recent
     opportunity IDs that do not include `urgent-client`.
  4. Call `getEligibleOpportunityIds(state)`.

- Concrete evidence: the independent regression returned an array containing
  `urgent-client`; it fails at line 69 of
  `src/simulation/verifier-round-169-relationships.test.ts`. The underlying
  effect table grants the urgent-client choice another affinity increment and
  payout.
- Blocking status: blocks PASS because a completed branch can be replayed after
  history eviction, violating the no-affinity-farming and one-shot contract.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical mobile performance, battery, and
  thermal evidence remain parked under D-044/M7B.
- The development gate stopped at unit failure, so its later balance/build/
  audit/Pages lanes were not reached in this round; the independent root
  browser lane completed 438/438.

## Residual risks

- Repair the cross-field relationship invariant and one-shot base-opportunity
  eligibility, then run a fresh verifier round from the repair commit.
- The existing active PWA findings in the catalog remain unresolved and are not
  reclassified by this relationship-focused round.
