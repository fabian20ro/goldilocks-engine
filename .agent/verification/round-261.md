# Verification Round 261 — Rival Championship

Candidate SHA: `01b51256c31cd50815bd3f506b096b42cdef6fde`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the complete `plan.md`, the complete
  decisions log, the verification archive, `.agent/RELEASE_ACCEPTANCE.md`,
  the candidate implementation, and the retained Rival Duel evidence.
- Independent checklist covered D-196's four real stages, two-change policy,
  seasonal progression, archive rewards, and campaign isolation. D-197's fair
  parallel standings, tie ranks, permanent crests, full-season lifecycle, and
  portrait contract were also checked. D-176–D-195 remained regression
  boundaries.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Vitest `4.1.12`, and Playwright `1.61.1`.
- `./scripts/setup` succeeded. Pinned Chromium and npm dependencies used the
  ignored repository-local `.cache` paths.
- The unprivileged canonical launcher first hit the known tsx temporary IPC
  `EPERM`. The final canonical rerun used the documented scoped execution and
  reached the browser lane. Verifier-started preview processes were cleaned up.
- Verifier-owned changes are limited to
  `tests/e2e/verifier-round-261-championship.spec.ts`, the verification catalog,
  and this immutable report.
  No production implementation was changed.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | Exact candidate matched. Status parsed cleanly and the initial worktree was clean. |
| `./scripts/setup` | Passed. |
| `npm run format:check`; `npm run lint`; `npm run typecheck` | Passed. |
| `npx vitest run --coverage=false src/ui/rivalChampionship.test.ts src/ui/rivalDuels.test.ts src/ui/maraDuels.test.ts` | **33/33 passed**. |
| `E2E_PORT=5831 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-261-rival-championship.spec.ts --workers=1 --reporter=line` | **7/7 passed**. Four real stages, two changes, reload, next season, 320/393, and large-text author flow passed. |
| `E2E_PORT=5835 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-261-championship.spec.ts --workers=1 --reporter=line` | **2/4 passed** before the additional probes. The valid malformed-state and reload/isolation paths passed. Fixed-rail geometry failed at both widths. |
| Independent probes in `tests/e2e/verifier-round-261-championship.spec.ts` | Complete archive omission, shared touch target, first-stage change metadata, and both large-text rail boundaries reproduced as candidate defects. |
| `./scripts/verify --profile=development` with scoped execution | Catalog, setup, format, lint, typecheck, unit **1,159/1,159**, balance, build, and production audit passed. Root browser ran **692 tests**, with **686 passed and 6 failed**. Five failures are the independent championship findings below. One historical Round-035 probe also failed with a baseline-metrics mismatch unrelated to this candidate's changed files. |
| `git diff --check`; `npx prettier --check tests/e2e/verifier-round-261-championship.spec.ts` | Passed. |
| `npm run validate:verification-catalog`; `npx prettier --check .agent/verification/catalog.json .agent/verification/round-261.md` | Passed. |

The final canonical gate ran after all verifier probes were added. Its browser
failure output is retained at `.cache/verification/local/root-browser-pwa.log`.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-196 fixed order Oren → Sana → Ivo → Mara using real duel lanes | Author flow 7/7, source inspection, and full-season browser settlement | Met for normal execution. |
| D-196 two rig-signature changes and third-change lock | Author flow 7/7 and pure championship unit tests | Met for normal execution. |
| D-196 3/1/0 scoring, seasonal levels, medals, bounded archive, and crest persistence | 33 unit tests, author full-season flow, and malformed-state probes | Partially met. Archive validation has a material malformed-state hole. |
| D-196 isolation from campaign cash, queue, automation, and relationships | Independent reload/isolation probe passed. Campaign save stayed byte-identical while a stage was active. | Met. |
| D-197 fair parallel standings, honest tie ranks, and 12-point ceilings | Unit tests passed, including sacrificed-stage and tie cases. | Met for valid memory. |
| D-197 permanent crests and season rollover | Author flow passed reload and Season 2 rollover. | Met for valid memory. |
| D-197 complete real-season browser flow at both portraits and large text | Author flow passed. Independent rail probe failed at 320 and 393 with 200% text. | Not met. |
| D-176–D-195 Rival Duel and fixed Career deck regression boundary | Canonical unit/browser lanes passed except the historical Round-035 probe. | Met for retained Rival Duel behavior. |
| Portrait accessibility contract with reachable actions and 44px targets | Independent selector probe measured a 36px championship select. | Not met. |

## Rule-of-Three evidence

1. **Normal valid state** — The authored flow settled all four real stages,
   consumed two changes, disabled the third change, preserved a medal after
   reload, and started Season 2. The independent active-stage reload and
   campaign-isolation probe also passed.
2. **Closest malformed or adversarial boundary** — A malformed memory with an
   invalid stage shape reset safely. A shape-valid completed stage list without
   its required archive record was accepted as complete, exposing V-261-002.
3. **Lifecycle neighbor** — Active stage reload resumed the race and settled
   one stage without mutating the campaign save. Large-text resize geometry
   exposed the fixed-rail clipping described by V-261-001.

## Findings

### V-261-001 — Major — Championship board is clipped under the fixed bottom rail

- Related requirement: D-197, D-178 portrait fixed-deck contract.
- Expected behavior: The open board and its controls remain within the fixed
  Career page and above bottom navigation at 320px and 393px with 200% text,
  with no inaccessible overflow surface.
- Actual behavior: At 320px the board rectangle ends at `944.234px` while the
  bottom rail begins at `671px`. At 393px it ends at `926.234px` while the rail
  still begins at `671px`. The screenshot shows the standings and preparation
  controls hidden beneath navigation.
- Reproduction: Run
  `E2E_PORT=5835 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-261-championship.spec.ts -g 'fixed rail' --workers=1 --reporter=line`.
- Evidence: The two test failures at lines 191–211 and
  `test-results/verifier-round-261-champio-f6bbd-ed-rail-at-320px-large-text/test-failed-1.png`.
- Blocks PASS: Yes.

### V-261-002 — Major — Completed stage list without an archive record is accepted

- Related requirement: D-196 bounded archive and malformed local-memory
  boundary.
- Expected behavior: A completed current season must have a valid archive
  record with medal and reward. A shape-valid stage list missing that record
  must fail closed to a fresh safe season.
- Actual behavior: A memory with four valid won stages, `status: "complete"`,
  and `seasons: []` loads as `MEDAL`, displays `Season complete · no medal`,
  shows `best 12 pts`, and offers `Start Season 2`.
- Reproduction: Run
  `E2E_PORT=5836 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-261-championship.spec.ts -g 'complete stage list' --workers=1 --reporter=line`.
- Evidence: The failed assertion in
  `tests/e2e/verifier-round-261-championship.spec.ts` line 112 and the captured
  UI text in the Playwright error output.
- Blocks PASS: Yes.

### V-261-003 — Major — Championship rig selector is below the 44px target minimum

- Related requirement: D-197 portrait accessibility and D-178 44px controls.
- Expected behavior: Every visible championship action, select, and disclosure
  is at least 44 CSS pixels high at normal text.
- Actual behavior: The championship control probe measured a minimum height of
  `36px`, belonging to the rig `<select>` whose stylesheet contract is 36px.
- Reproduction: Run
  `E2E_PORT=5837 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-261-championship.spec.ts -g 'touch target' --workers=1 --reporter=line`.
- Evidence: The failed assertion at line 170 records `Expected >= 44`,
  `Received: 36`.
- Blocks PASS: Yes.

### V-261-004 — Moderate — First stage records a configuration change that was not used

- Related requirement: D-196 two changes between stages.
- Expected behavior: The first stage starts with zero prior signature, consumes
  zero changes, and records `changedBuild: false`.
- Actual behavior: The persisted first stage has `configChangesUsed: 0` but
  `changedBuild: true`, because the UI compares the first signature with an
  absent previous stage signature.
- Reproduction: Run
  `E2E_PORT=5838 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-261-championship.spec.ts -g 'first stage' --workers=1 --reporter=line`.
- Evidence: The failed assertion at line 187 shows `Expected: false`,
  `Received: true`.
- Blocks PASS: Yes, because the persisted contest metadata is false.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked M7B
  commercial gate remain outside the development profile under D-044.
- The historical Round-035 aggregate failure was not independently attributed
  to this candidate. It concerns a stale saturated-save baseline metrics
  mismatch and occurs outside the candidate's championship implementation.

## Residual risks

- Vite emits the existing large-chunk advisory. Production audit reports zero
  vulnerabilities.
- The valid championship path works, but the four findings above prevent
  acceptance and publication. A fresh verifier round is required after the
  implementer repairs the exact findings.
