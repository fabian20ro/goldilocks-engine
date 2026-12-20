# Round 168 independent verification

Candidate SHA: `a1064508dd496f55d7024816a0edc73bd395f7a5`

VERDICT: FAIL

## Environment and setup

- macOS workspace, Node/npm from the repository environment.
- Repository-pinned Playwright browsers from `.cache/ms-playwright`.
- Candidate was captured before verifier changes with `git rev-parse HEAD` and
  matched the supplied SHA. The candidate worktree was clean.
- The verifier added only
  `src/simulation/verifier-round-168-relationships.test.ts`.

## Commands and results

- `./scripts/agent-status --json` — parsed successfully.
- `npm run format:check` — passed.
- `npm run typecheck` — passed.
- `npx vitest run --coverage=false src/simulation/relationships.test.ts src/simulation/opportunities.test.ts` — 52/52 passed.
- `E2E_PORT=5293 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-168-relationships.spec.ts --reporter=line` — 3/3 passed.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-168-final-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5298 ./scripts/verify --profile=development` — catalog, setup, format, lint, typecheck, unit 512/512, balance, build, audit, root browser 438/438, and Pages/offline 2/2 passed. The parked M7B commercial lane remained explicitly blocked under D-044.
- Direct engine probe for a malformed exclusive contract — accepted the malformed state and returned both locked opportunities as eligible.
- `npx vitest run --coverage=false src/simulation/verifier-round-168-relationships.test.ts` — 2/2 failed, reproducing the blocking defect below.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Five durable contacts with branching Mara contract/retainer path | Relationship unit tests, Round-168 browser 3/3 | Pass |
| Retainer sub-tick accounting and save/reload persistence | Relationship unit tests, canonical unit 512/512 | Pass |
| Other authored arcs apply distinct state effects | Independent direct engine probe, canonical unit suite | Pass |
| 320/393 portrait and large-text opportunity surface | Round-168 browser 3/3, canonical root browser 438/438 | Pass |
| Malformed/tampered relationship state fails closed and exclusive consequences remain enforced | Verifier regression 2/2 failed | **Fail** |
| Existing navigation, save, offline, PWA, and Pages boundaries | Canonical root browser 438/438, Pages/offline 2/2, save lanes in canonical gate | Pass |

## Findings

### V-168-001 — malformed exclusive retainer state reopens locked opportunities

- Severity: high; blocks acceptance.
- Related requirements: D-102 relationship integrity boundary, D-047
  fail-closed persistence boundary, and `plan.md` §§17, 24.6, and 34.
- Expected behavior: an exclusive Mara retainer always has the two authored
  lock IDs (`deskflow-popularity` and `creator-review`). A malformed or
  tampered relationship state must fail closed, and those public opportunities
  must remain ineligible.
- Actual behavior: `isRelationshipStateShapeValid` accepts an exclusive
  contract with `lockedOpportunityIds: []`. With that accepted state,
  `getEligibleOpportunityIds` returns both `deskflow-popularity` and
  `creator-review` when the product and creator prerequisites are met.
- Exact reproduction:

  1. Create a valid established state.
  2. Replace `relationships.contract` with a Mara retainer having
     `exclusive: true` and an empty `lockedOpportunityIds` array.
  3. Call `isRelationshipStateShapeValid(state.relationships, state.tick)`.
  4. Prepare a released product and unlocked Hype/Fear state, then call
     `getEligibleOpportunityIds(state)`.

- Concrete evidence: the direct probe returned
  `{"exclusiveEmptyValid":true}` and
  `['deskflow-popularity','creator-review']`. The committed verifier test
  fails at both assertions in
  `src/simulation/verifier-round-168-relationships.test.ts`.
- Blocking status: blocks PASS because the exclusive choice's visible
  consequence can be bypassed by an accepted malformed durable state.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical mobile performance, battery and
  thermal evidence remain parked under D-044.
- The final canonical gate predates the verifier-only failing regression file,
  so that file was run separately and the production gate result is still the
  candidate's 512-unit/438-browser/2-Pages evidence above.

## Residual risks

- After repairing the contract-shape invariant, rerun the focused relationship
  probes and a fresh independent verifier. The rest of the relationship and
  PWA regression matrix was green in this round.
