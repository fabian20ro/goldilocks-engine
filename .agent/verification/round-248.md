# Verification Round 248 — Challenge Tracking & Smart Recommendations

Candidate SHA: `f249dde4760648a74bfd96078a6cdc5f9187c5d2`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly: `f249dde4760648a74bfd96078a6cdc5f9187c5d2`.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status
  --json`, `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the relevant `plan.md` presentation
  boundaries, D-166–D-171, the accepted Round 247 report, the candidate
  handoff, and the changed implementation.
- Independent checklist: separate tracking preference; deterministic
  recommendations for all ten challenges; read-only upgrade projections;
  observed-versus-modeled Speed Demon evidence; fixed-deck/no-scroll behavior;
  Info disclosure and keyboard dismissal; explicit pin/unpin/next-goal actions;
  malformed preference recovery; save/reload/offline lifecycle; and retained
  regression boundaries.

## Environment and setup

- macOS workspace; repository Node/npm environment.
- Repository-pinned Playwright browser under `.cache/ms-playwright`.
- `./scripts/agent-status --json` parsed cleanly and identified the candidate
  as the unverified descendant of accepted Round 247.
- Loopback browser launch required the documented scoped escalation. Focused
  and canonical servers were Playwright-managed and cleaned up.

## Commands executed and results

| Command | Result |
| --- | --- |
| `npm run typecheck`; `npm run lint`; `npm run format:check` | Passed. |
| `npx vitest run --coverage=false src/ui/challengeTracking.test.ts` | 46/46 passed. |
| `E2E_PORT=5531 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-248-challenge-tracking.spec.ts tests/e2e/round-245-optimization-challenges.spec.ts tests/e2e/round-243-build-optimization.spec.ts tests/e2e/round-217-pipeline-impact.spec.ts tests/e2e/round-232-economy-layout.spec.ts tests/e2e/compact-surfaces.spec.ts --workers=1` | 39/39 passed at the focused portrait/layout lane. |
| `npx vitest run --coverage=false src/ui/challengeTracking.round248.adversarial.test.ts` | 3/3 failed; exposed V-248-001 and V-248-002. |
| `E2E_PORT=5600 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-248-adversarial.spec.ts --workers=1` | 1/1 failed; exposed V-248-003. |
| `E2E_PORT=5603 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-218-fixed-deck.spec.ts --workers=1 --reporter=line` | 4/5 failed; the isolated fixed-deck boundary reproduced V-248-004. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-248-final ./scripts/verify --profile=development` | Catalog, setup, format, lint, typecheck, 1,107/1,107 unit tests, balance lanes, build, and production audit passed. Root browser stopped with 549 passed, 59 failed, and 17 not run out of 625; summary recorded `root-browser-pwa=failed (1)`. |

The canonical root-browser failures included fixed-deck clipping/overflow at
320/393px and 200% text (`round-123`, `round-148`, `round-218`, `round-224`,
`round-234`, and retained verifier rounds), in addition to retained Hype/Fear
and PWA-update failures. The relevant fixed-deck failures were independently
reproduced rather than treated as a canonical-only timeout.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Tracking preference is separate, versioned, and safe on reload/invalid values | Candidate unit suite and the 39-test focused browser lane, including pin/reload and toggle paths | Met for exercised states. |
| All ten goals have deterministic current-build guidance; guidance never spends or queues automatically | Focused recommendation/browser coverage; impossible-workload adversarial probe | **V-248-002 fails**: several recommendations call a guaranteed-failure offer profitable and route to Jobs. |
| Shopping projections preserve same-workload before/after facts, availability, ownership, activation, and price | Candidate unit suite and focused upgrade-impact/200% browser paths | Met in exercised projection paths. |
| Speed Demon separates observed successes, attempts, and modeled rate; first successful delivery anchors the interval | Candidate tests plus adversarial three-settlement window | **V-248-001 fails**: a failure before the first success changes the observed window and rate. |
| Build/Jobs compact tracker remains fixed, bounded, and usable at 320/393 and large text | Focused lane passed, but canonical lane and isolated Round 218 boundary failed | **V-248-004 fails**: retained deck geometry is clipped/overflowing on the candidate. |
| Info opens complete fixed guidance with provenance and no ancestor clipping | Focused guidance geometry and content assertions passed | Partial: **V-248-003** shows keyboard dismissal is missing. |
| Track next, unpin, recommendation toggle, and no silent pin replacement | Focused browser lane | Met. |
| Malformed preference and save/reload lifecycle remain safe | Unit suite, focused reload path, canonical units/build | No new storage mutation defect found; canonical browser gate remains non-clean. |

## Findings

### V-248-001 — Speed evidence anchors the wrong event

- Severity: Major; blocks acceptance.
- Related requirement: D-167 Speed boundary; D-171 evidence boundary.
- Expected: within the latest three run-local settlements, the first
  successful delivery anchors elapsed time; failures before it do not depress
  the observed successful-delivery rate. With failure at tick 0, successes at
  60,000 and 64,000, elapsed time is `4/60` minutes and observed rate is
  `15/m`.
- Actual: `speedObservation` uses `entries[0]` as the anchor. The independent
  probe reports an elapsed window of `1.0667` minutes and approximately
  `0.9375/m` instead of `0.0667` and `15/m`.
- Reproduction: `npx vitest run --coverage=false src/ui/challengeTracking.round248.adversarial.test.ts`;
  test `anchors the observed successful rate at the first successful delivery`.
- Evidence: `src/ui/challengeTracking.ts` and
  `src/ui/challengeTracking.round248.adversarial.test.ts`.

### V-248-002 — Impossible Long Document work is advertised as profitable

- Severity: Major; blocks acceptance.
- Related requirement: D-170 guidance/projection boundaries; D-171 observed,
  reversible guidance.
- Expected: every challenge recommendation must use the current offer's
  `guaranteedFailure`/expected-net facts. A guaranteed-failure workload must
  expose the capacity blocker and route to Build/Upgrades; it must not claim
  profitable work or send the player to Jobs.
- Actual: with the default bedroom rig, `workloadId=long-document`, and a live
  offer whose `guaranteedFailure` is true and expected net is negative,
  `budget-genius` says `Keep profitable work on the budget rig` and routes to
  Jobs. The same impossible state makes `minimalist` and `heavy-lifter` say to
  settle/repeat profitable Long Document work and also route to Jobs.
- Reproduction: the second and third tests in
  `src/ui/challengeTracking.round248.adversarial.test.ts`, via
  `npx vitest run --coverage=false src/ui/challengeTracking.round248.adversarial.test.ts`.
- Evidence: `src/ui/challengeTracking.ts` and the adversarial test's direct
  `estimateWorkloadOffer` assertion.

### V-248-003 — Escape does not close keyboard-opened guidance

- Severity: Moderate; blocks acceptance.
- Related requirement: D-171 guidance boundary and keyboard/reversible UI
  contract.
- Expected: after focusing the 44px Info target and opening the fixed guidance
  disclosure with Enter, Escape closes it and returns the user to the tracker.
- Actual: the dialog remains mounted and visible after Escape. The component
  has only the Info toggle and visible Close-button handlers; no Escape handler
  is attached.
- Reproduction: `E2E_PORT=5600 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright
  npx playwright test tests/e2e/verifier-round-248-adversarial.spec.ts
  --workers=1`.
- Evidence: `tests/e2e/verifier-round-248-adversarial.spec.ts` and
  `src/ui/App.tsx` (`ChallengeTracker`).

### V-248-004 — Challenge-tracking candidate breaks retained fixed-deck geometry

- Severity: Major; blocks acceptance.
- Related requirement: D-170 presentation boundary; D-171 metric-first/no-scroll
  amendment; retained M7C portrait contract.
- Expected: Build/Jobs/Upgrades remain fixed, non-scrolling, horizontally
  bounded, and action-complete at 320px and 393px, including 200% root text.
- Actual: the canonical browser lane reports clipped actions and overflow in
  multiple retained fixed-deck suites. The isolated Round 218 probe fails 4/5
  cases: `.upgrade-impact` right edge is `490.9375px` at 320px/16px,
  `479.1875px` at 320px/32px, `611.734375px` at 393px/16px, and
  `599.96875px` at 393px/32px. The focused challenge lane does not cover this
  retained catalogue boundary and therefore cannot clear it.
- Reproduction: `E2E_PORT=5603 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright
  npx playwright test tests/e2e/round-218-fixed-deck.spec.ts --workers=1`;
  canonical reproduction is recorded in
  `.cache/verification/round-248-final/root-browser-pwa.log`.
- Evidence: `tests/e2e/round-218-fixed-deck.spec.ts`, the canonical log, and
  the retained `round-123`, `round-148`, and `round-234` failures.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance/battery/
  thermal measurements, and the parked M7B commercial gate remain unverified
  under D-044.
- Full-release verification was not run; the development profile was the
  applicable local candidate gate.

## Residual risks

- The canonical PWA-update and Hype/Fear failures need separate isolation after
  the challenge defects are repaired; this report does not silently relabel
  them as passed.
- Vite still emits the existing large-chunk advisory; production audit found
  no dependency vulnerabilities.
- The focused 39-test lane passing does not override the retained full-suite
  fixed-deck failures or the three independent challenge defects above.
