# Round 170 independent verification

Candidate SHA: `376bbe771f6789d0eb9436f17e8f1b44c024249e`

VERDICT: FAIL

## Environment and setup

- macOS workspace with the repository-pinned Node/npm and Playwright setup.
- Playwright browsers used from `.cache/ms-playwright`.
- `git rev-parse HEAD` was captured before verifier changes and matched the
  supplied candidate SHA.
- The candidate worktree was clean at capture time. The verifier added only
  `src/simulation/verifier-round-170-relationships.test.ts`, this report, and
  its catalog entries.
- `./scripts/agent-status --json` parsed successfully before testing.

## Commands executed and results

- `git rev-parse HEAD` — matched
  `376bbe771f6789d0eb9436f17e8f1b44c024249e`.
- `npm run format:check` — passed after formatting the verifier test.
- `npm run lint` — passed.
- `npm run typecheck` — passed.
- `git diff --check` — passed.
- `npx vitest run --coverage=false src/simulation/relationships.test.ts src/simulation/opportunities.test.ts src/simulation/verifier-round-168-relationships.test.ts src/simulation/verifier-round-169-relationships.test.ts` — 4 files, 59/59 passed.
- `E2E_PORT=5293 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-168-relationships.spec.ts --reporter=line` — 3/3 passed.
- `E2E_PORT=5304 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-168-relationships.spec.ts --repeat-each=5 --reporter=line` — 15/15 passed.
- `E2E_PORT=5305 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- --reporter=line` — 438/438 passed, including PWA, save stability, 320/393 portrait, 200% text, and round-168 relationship UI checks.
- `npx vitest run --coverage=false src/simulation/verifier-round-170-relationships.test.ts --reporter=dot` — 2/4 passed and 2/4 failed, reproducing V-170-001 and V-170-002.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-170-final-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5300 ./scripts/verify --profile=development` — catalog, setup, format, lint, and typecheck passed. Unit stopped with 521 passed and 2 failed across 95 files because the two independent verifier regressions failed. Later canonical lanes were not run by this command.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Five named contacts persist affinity/stage, expose authored choices, and render inside the existing opportunity rail | Relationship unit suite 59/59 excluding the independent failures; round-168 browser 3/3 and repeat 15/15; full root browser 438/438 | Pass for reachable authored paths |
| Mara has a branching contract, standard retainer, and optional exclusive path with visible consequences | Round-168 browser 3/3; standard and exclusive rates and lock stakes visible at 320px/200% | Pass for reachable authored paths |
| Standard/exclusive retainer income is deterministic and sub-tick accounted | Relationship unit tests; independent normal-path probe | Pass for canonical path |
| Malformed or semantically inconsistent relationship state fails closed before passive income | Independent forged-provenance probe 0/1 | **Fail — V-170-001** |
| Each base contact encounter is one-shot and only opens its follow-up | Independent four-arc eligibility probe 0/1 | **Fail — V-170-002** |
| Resolved follow-ups cannot be replayed for another payout or affinity increase | Existing candidate tests pass for follow-ups; base-arc probe shows base encounters can recur | **Fail — V-170-002** |
| Save/reload, offline, PWA, navigation, and portrait boundaries remain intact | Full root browser 438/438; focused relationship repeat 15/15; existing round-168 migration and hold checks | Pass for tested paths |

## Findings

### V-170-001 — semantically inconsistent Mara retainer earns passive income

- Severity: high; blocks acceptance.
- Related requirements: D-102 economy/save boundary, D-103 integrity closure,
  and `plan.md` §§17, 24.6, and 34.
- Expected behavior: a Mara retainer must be backed by the complete durable Mara
  progression. A malformed record that claims retainer stage while its encounter
  count and history do not contain the required urgent brief, larger contract,
  and retainer decisions must fail validation and cannot mint income.
- Actual behavior: `isRelationshipStateShapeValid` accepts a non-exclusive
  retainer when the Mara record has `stage: 3`,
  `lastOpportunityId: "client-retainer"`, and `lastChoiceId: "primary"` but only
  one encounter. `maraContractProgressIsCanonical` checks stage and the last
  opportunity but does not enforce the complete progression or encounter count.
  `applyRetainerIncome` then awards the standard retainer amount.
- Exact reproduction:

  1. Start with `createInitialRelationshipState()`.
  2. Set the Mara record to stage 3, one encounter, last opportunity
     `client-retainer`, and primary choice.
  3. Add a standard `mara-retainer` contract with zero total earned and empty
     locks.
  4. Call `isRelationshipStateShapeValid(forged, 30)` and
     `applyRetainerIncome(forged, 3600 / 70, 100)`.

- Concrete evidence: the independent regression at
  `src/simulation/verifier-round-170-relationships.test.ts` returned
  `isRelationshipStateShapeValid === true` and a contract with `totalEarned ===
  0.9`. The assertion fails at line 93 of the committed probe.
- Blocking status: blocks PASS because an accepted malformed relationship state
  can create economy progress without the required relationship arc.

### V-170-002 — four base relationship encounters can re-enter after history eviction

- Severity: high; blocks acceptance.
- Related requirements: D-102 eligibility/pacing boundary, D-103 one-shot branch
  contract, and `plan.md` §§6, 18, 24.3, and 34.
- Expected behavior: resolving each base encounter opens its corresponding
  follow-up once. The base encounter must remain closed after resolution even
  when the bounded recent-opportunity list later evicts its ID.
- Actual behavior: `relationshipEligible` has a one-shot branch only for
  `urgent-client`. `rival-cup`, `research-lead`, `creator-review`, and
  `maintainer-request` fall through to `default: true`. After applying a base
  choice, the first independent arc probe already reports `rival-cup` eligible
  again. The same defect applies to the other three base arcs.
- Exact reproduction:

  1. Start with `createInitialRelationshipState()`.
  2. Resolve `rival-cup` once through `applyRelationshipChoice`.
  3. Call `relationshipEligible(state, "rival-cup")`.
  4. Repeat for research-lead, creator-review, and maintainer-request.
  5. Optionally evict the base IDs from `recentOpportunityIds` and call
     `getEligibleOpportunityIds` on an established state.

- Concrete evidence: the independent regression at
  `src/simulation/verifier-round-170-relationships.test.ts` fails at line 112
  because `relationshipEligible` returns true immediately after the first
  `rival-cup` resolution. This allows the base authored outcome to be selected
  again after recent-history eviction.
- Blocking status: blocks PASS because a completed relationship branch can be
  replayed for additional progress/affinity and the intended authored arc is no
  longer one-shot.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical mobile performance, battery, and
  thermal evidence remain parked under D-044/M7B.
- The canonical development lane stopped at unit tests after the two verifier
  regressions. Its browser lane was independently completed at 438/438, but
  the later balance/build/audit/Pages lanes were not reached in that command.

## Residual risks

- Repair the cross-field Mara progression invariant and add one-shot eligibility
  for all four non-Mara base encounters. Preserve the already passing authored
  UI, save, PWA, and offline lanes, then run a fresh verifier round.
