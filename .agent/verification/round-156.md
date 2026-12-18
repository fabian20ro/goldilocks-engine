# Verification Round 156 — dynamic opportunities

Candidate SHA: `b7b766ad8502fbced6e34d4e730d82c4068f4375`

VERDICT: FAIL

## Environment and setup

- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, repository-local npm
  and Playwright caches, pinned Playwright `1.61.1` and Chromium.
- Captured `git rev-parse HEAD` before any verifier artifact change. It matched
  the supplied candidate SHA exactly, and the candidate tree was clean at
  capture.
- `./scripts/agent-status` parsed successfully. The candidate was a descendant
  of the Round-155 PASS and had unverified later changes.
- Verifier-owned probes are limited to
  `src/simulation/verifier-round-156-opportunities.test.ts`,
  `tests/e2e/verifier-round-156-opportunities-adversarial.spec.ts`, this report,
  and the catalog route entry. No production implementation was changed.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | PASS at capture; exact SHA matched and status parsed. |
| `npm run format:check`; `npm run lint -- --no-warn-ignored`; `npm run typecheck -- --pretty false` | PASS on the candidate before verifier probes. |
| `npx vitest run --coverage=false src/simulation/opportunities.test.ts` | PASS; 1 file, 9 tests. |
| `E2E_PORT=4979 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-156-opportunities.spec.ts --reporter=line` | First loopback bind was denied with `EPERM`; the same pinned command with the scoped host permission passed 3/3. |
| `E2E_PORT=4983 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-156-opportunities-adversarial.spec.ts --reporter=line` | PASS; 2/2. Forged content failed closed, the deferred offer survived reload, large text at 320px had no horizontal overflow, and there were no page errors. |
| `npm run test:save-stability` | PASS; 2 files, 39 tests. |
| `npm run validate:verification-catalog` | PASS before adding the Round-156 route entries. |
| Independent all-template choice matrix through `npx tsx` | FAIL; 6 of 20 visible choices returned the original state with no warning or receipt. The inert choices were urgent-client alternative, rival-cup alternative, research-lead primary, creator-review alternative, reliability-audit primary, and benchmark-anomaly primary. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-156-final-candidate npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4984 ./scripts/verify --profile=development` | Candidate gate reached unit 463/463, all balance lanes, build, and production audit with 0 shipped vulnerabilities. Root browser/PWA stopped at 428 passed and 3 retained PWA identity failures in `verifier-round-027/028`. Evidence is in `.cache/verification/round-156-final-candidate/summary.txt` and `root-browser-pwa.log`. |
| `E2E_PORT=4985 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-027.spec.ts tests/e2e/verifier-round-028.spec.ts --reporter=line` | 4/5 passed on an independent rerun. One Pages stale-worker identity case still failed, so the retained PWA lane remains incomplete and is recorded as a residual risk rather than attributed to the opportunity seam. |
| `npx vitest run --coverage=false src/simulation/verifier-round-156-opportunities.test.ts` | FAIL as expected for the two verifier-owned regressions, giving direct reproductions for V-156-001 and V-156-002. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-089 authored rail has ten distinct opportunities, two contrasting choices, optional hold, local illustrations, compact dock, and no new page/scroll surface | Candidate source inspection; Round-156 3/3 browser suite; adversarial 2/2 at 320/393 and large text | Presentation/content shape met. Choice semantics remain blocked by V-156-002. |
| D-089 eligibility and pacing require meaningful active progress and prevent idle farming | Verifier migration boundary test; `tick(restored, 0.5)` produced `creator-review` from a progressed schema-7 save whose new rail marker was zero | FAIL, V-156-001. |
| D-089 specialization/reputation weighting and fixed-seed RNG isolation | Candidate unit suite 9/9; source inspection of `chooseOpportunityId`, `opportunityWeight`, and unchanged `rngState` path | Met for tested paths. |
| D-089 authoritative resolution, stale/forged/unaordable/double-choice safety, hardware ownership-only behavior, and durable receipt | Candidate 9/9; adversarial browser 2/2; forged outcome remained at $20 with no GPU ownership and showed a warning | Met for tested paths. |
| D-089 every visible choice applies its truthful stakes and produces an immediate ledger/receipt | Independent all-template matrix and research-lead regression test | FAIL, V-156-002. Six choices silently no-op on a normal state. |
| D-089 persistence, reload/defer, migration, and offline exclusion | Candidate migration/unit coverage, save-stability 39/39, adversarial deferred reload 1/1 | Reload/defer and offline exclusion met. Migration pacing fails V-156-001. |
| Portrait accessibility contract at 320/393, 44px actions, large text, reduced motion, and no horizontal overflow | Candidate focused browser 3/3 plus adversarial browser 2/2 | Met for the exercised opportunity surfaces. |
| Existing M7D save-stability and M7C/M7A regression boundaries | Save-stability 39/39, candidate unit 463/463, root browser 428 passed before retained PWA failures | Local lanes met. The final aggregate browser/PWA gate is incomplete because of the retained PWA identity failures. |
| Parked M7B WebKit/native/performance evidence | D-044 | Explicitly unverified and parked. |

## Findings

### V-156-001 — migrated progressed save can spawn from the first idle tick

- Severity: medium; blocks PASS.
- Related requirement: `M7D-OPPORTUNITIES-001`, D-089 eligibility and pacing.
- Expected behavior: adding the nullable opportunity rail to an existing
  progressed save must establish a progress baseline. A passive clock tick
  cannot create an offer until a new delivery, evening, milestone, evaluation
  change, or other meaningful active progress occurs.
- Actual behavior: schema-7 restore fills a missing `opportunities` field with
  `progressMarker: 0`. With two completed jobs, the first `tick(..., 0.5)`
  computes a nonzero marker and immediately creates an offer. For seed
  `156901`, the created offer is `creator-review` at tick 500.
- Reproduction: run
  `npx vitest run --coverage=false src/simulation/verifier-round-156-opportunities.test.ts`.
  The first test constructs a sealed save with two completed jobs, deletes the
  nullable rail, restores it, advances one idle half-second, and asserts that
  `pending` remains null. The candidate returns a populated offer instead.
- Concrete evidence: the failing assertion received an authored
  `creator-review` object with `createdAtTick: 500` instead of `null`.
- Blocking status: blocks PASS because the idle-clock and migration contract is
  explicit in D-089 and the offer can then be resolved for a real consequence.

### V-156-002 — six evidence-changing choices silently no-op

- Severity: high; blocks PASS.
- Related requirement: `M7D-OPPORTUNITIES-001`, D-089 authoritative choices,
  truthful stakes, and immediate receipt.
- Expected behavior: every visible primary or alternative choice must validate,
  apply its stated consequences through the engine, append the resolution
  receipt, and clear the pending offer exactly once.
- Actual behavior: choices carrying `evaluationCoverageDelta` directly mutate
  `career.evaluation.coverage`. On a normal state with zero private evaluations,
  that violates `hasCoherentPrivateEvaluationEvidence`. The final structural
  guard returns the original state. The UI closes the drawer immediately, so no
  warning or receipt explains the rejected choice.
- Reproduction: run the same verifier-owned Vitest file. Its second test
  creates a normal run with a `research-lead` offer, selects `primary`, and
  expects the offer to clear and institutional knowledge to become `0.25`.
  The candidate returns the original pending offer unchanged. An independent
  all-template matrix reproduced the same no-op for six choices
  `urgent-client/alternative`, `rival-cup/alternative`,
  `research-lead/primary`, `creator-review/alternative`,
  `reliability-audit/primary`, and `benchmark-anomaly/primary`.
- Concrete evidence: the candidate leaves `eventSequence` and ledger length
  unchanged, `lastUpgradeNotice` null, and the pending offer present for each
  listed choice. The focused authored suite does not cover these evidence
  branches, while the independent regression test fails at the pending-offer
  assertion.
- Blocking status: blocks PASS because the visible stakes promise meaningful
  decisions and the engine silently discards them.

## Unverified areas

- The final candidate development gate did not reach Pages/offline after the
  retained root PWA identity failures. A focused rerun passed 4/5 and left one
  stale Pages worker identity case, so this lane needs a fresh clean rerun after
  the implementation repairs.
- M7B WebKit, native VoiceOver/TalkBack, physical mobile performance,
  battery, and thermal evidence remain explicitly parked under D-044.
- No hosted exact-SHA publication or deployment was performed.

## Residual risks

- The authored opportunity matrix needs a complete consequence-level test for
  all ten templates after repair. Existing candidate tests cover only a subset
  of option outcomes.
- The existing PWA fixture identity failure is retained without being folded
  into the opportunity findings. It may be an environment or fixture cleanup
  race, but the canonical gate cannot be called green while it remains.

