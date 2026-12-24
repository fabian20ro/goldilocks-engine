# Verification Round 217 — animated pipeline and upgrade impact

Candidate SHA: `720bc54f2f3af7f8ea1ee2788101b18bac378e6f`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-authored changes. It matched the
  supplied candidate and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status
  --json`, `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the full `plan.md`, complete
  `.agent/DECISIONS.md`, `.agent/verification/round-216.md`, and the candidate
  handoff.
- The applicable checklist covers D-133 flow motion, truthful same-workload
  projections, purchase-versus-install separation, reduced-motion equivalence,
  portrait density, and the retained M7C fixed-deck contract.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Playwright `1.61.1`.
- Playwright used the repository-local `.cache/ms-playwright` browsers and
  deterministic loopback ports. Focused servers were cleaned up by Playwright.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status --json` | Candidate matched exactly, initial worktree clean, status parsed successfully. |
| `npm run typecheck` | Passed. |
| `npm run lint -- --max-warnings 0` | Passed before verifier probes were added. |
| `npx prettier --check ...` on candidate files | Passed. |
| `npx vitest run --coverage=false src/ui/pipelineExperience.test.ts src/ui/progressFeedback.test.ts` | 8 tests passed. |
| `E2E_PORT=4178 ... npx playwright test tests/e2e/round-217-pipeline-impact.spec.ts` | 2 tests passed. |
| `E2E_PORT=4181 ... npx playwright test tests/e2e/verifier-round-217-adversarial.spec.ts` | 2 tests passed and 1 deterministic layout assertion failed. The failure measured the impact card right edge at `511.09375px` in a `320px` viewport with 32px root text. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-217-final ./scripts/verify --profile=development` | Stopped at lint because the newly added verifier probe had an unused callback parameter. The probe was corrected in verifier commit `d0ffea4`. No candidate code changed after this stop. |
| `E2E_PORT=4182 ... npm run test:e2e -- --grep-invert "round 217 independent" --reporter=line` | 467 passed, 39 failed, 2 did not run. The failures are concentrated in retained Build/Upgrades fixed-deck and hit-testing checks. |
| `E2E_PORT=4183 ... npx playwright test tests/e2e/verifier-round-145-adversarial.spec.ts -g "return briefing is session-local"` | 1 passed. The earlier full-lane return-briefing failure was intermittent. |
| `E2E_PORT=4184 ... npx playwright test tests/e2e/compact-surfaces.spec.ts -g "all destinations keep vertical scrolling"` | Failed reproducibly at both 320px and 393px. Existing Build module buttons ended below the fixed navigation. |
| `git diff --check`; `git status --short --branch` | Passed. Worktree clean after verifier commits. |

The candidate's focused implementation checks cover the intended normal flow
and purchase-to-placement transition. The independent probes add paused,
reduced-motion, large-text, reload, malformed-layout, and real failure-origin
coverage. The full browser lane also exercised the retained persistence,
offline, touch, keyboard, reduced-motion, text-scale, and PWA paths. The
reproducible failures below block acceptance.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-133 flow track follows real active progress and stage order | Focused `round-217-pipeline-impact.spec.ts` passed the active-task flow test. | Met in isolation. |
| D-133 pause, failure origin, queued/constraint state, and reduced-motion labels remain truthful | Independent verifier probe passed paused packet containment and failure-origin text. Existing dispatch/pipeline checks ran in the root lane. | Met in isolated behavior, with fixed-deck regression. |
| D-133 impact uses the same workload and exposes before → projected signed deltas | 8 focused unit tests and the candidate 2-test browser lane passed. | Met in isolation. |
| D-133 purchase remains ownership-only until placement/equip | Candidate browser lane passed purchase-to-placement transition. Independent probe was blocked before the purchase click by the clipped Upgrades card. | Partially verified. |
| D-133 portrait boundary at 320/393 keeps impact signs and controls visible | Independent probe measured the impact card at `right=511.09375` for a 320px viewport with 32px text. Root lane recorded clipped purchase/details controls at 320/393 and both normal/large text. | Failed. |
| Plan §20 fixed command deck, no clipped controls, and no nested vertical scroll trap | `compact-surfaces`, `round-123`, `verifier-round-121`, `verifier-round-126`, `verifier-round-128`, `verifier-round-133`, `verifier-round-136`, and `verifier-round-138` reported clipped Build controls. | Failed. |
| Existing simulation, save, offline, navigation, and PWA boundaries | 467 existing browser tests passed, including save/PWA suites that ran before the retained layout failures. The canonical development command stopped before its later unit/balance/browser stages because of the verifier probe lint issue. | Incomplete due candidate failures and stale canonical gate. |
| Parked M7B WebKit/native/performance gate | Development profile keeps this gate parked under D-044. | Unverified by design. |

## Findings

### V-217-001 — Major — animated flow pushes Build controls below fixed navigation

- Related requirement: D-133 flow boundary and M7C-DENSITY-001 / plan §20.
- Expected behavior: Adding the presentation-only flow must preserve the fixed
  command deck. Every visible module control remains above the bottom navigation
  at 320px and 393px, with no clipped target.
- Actual behavior: The new `PipelineFlow` is inserted before the ordered rail,
  while the existing compact Build panel retains its fixed height. In the
  reproducible 320px run, the three visible module buttons end at
  `bottom=630.046875` while navigation begins at `619.21875`. At 393px they
  end at `683.15625` while navigation begins at `668.21875`. The full retained
  lane reports the same clipped module cards at normal and 200% text and at
  both portrait widths.
- Reproduction: run
  `E2E_PORT=4184 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/compact-surfaces.spec.ts -g "all destinations keep vertical scrolling" --config=playwright.config.ts --reporter=line`.
- Evidence: `tests/e2e/compact-surfaces.spec.ts`,
  `tests/e2e/round-123-surface-sweep.spec.ts`,
  `tests/e2e/verifier-round-121-compact.spec.ts`,
  `tests/e2e/verifier-round-126-hit-testing.spec.ts`, and the candidate diff
  adding `PipelineFlow` in `src/ui/App.tsx`.
- Blocks acceptance: yes.

### V-217-002 — Major — upgrade impact cards clip the new comparison and actions

- Related requirement: D-133 impact and portrait boundaries, M7C-DENSITY-001.
- Expected behavior: The impact summary remains compact at 320/393px, keeps
  before/after values and signs visible, and leaves purchase, details, and
  placement actions reachable at normal and 200% text.
- Actual behavior: At 320px with 32px root text, the first impact preview has
  `right=511.09375px` against a `320px` viewport. Retained hit-testing probes
  also report clipped `More signals` summaries and purchase controls at 393px
  normal text and at 320/393px large text. The fixed Upgrades surface clips
  the card content while hiding document-level overflow, so the missing content
  is not discoverable from the visible card.
- Reproduction: run
  `E2E_PORT=4181 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-217-adversarial.spec.ts --config=playwright.config.ts --reporter=line` and inspect the failing large-text projection assertion. The retained root lane additionally reports failures in `verifier-round-126-hit-testing.spec.ts` and `round-123-surface-sweep.spec.ts` on Upgrades.
- Evidence: `tests/e2e/verifier-round-217-adversarial.spec.ts`,
  `tests/e2e/verifier-round-126-hit-testing.spec.ts`,
  `tests/e2e/round-123-surface-sweep.spec.ts`, and the candidate CSS rules for
  `.upgrade-impact-row` and its fixed-deck media queries.
- Blocks acceptance: yes.

## Unverified areas

- A fresh canonical development run after the verifier probe lint correction
  was not repeated. The protocol's one-gate limit leaves the earlier canonical
  result stale after the verifier-only test correction.
- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked full-release
  M7B gate remain outside the development profile.

## Residual risks

- The full existing root browser lane also reported one EADDRINUSE failure in a
  PWA fixture and one return-briefing failure. The return-briefing test passed
  in an isolated fresh-port rerun. These are retained harness/lifecycle noise,
  separate from the reproducible Build and Upgrades defects.
- The existing large Vite chunk advisory remains non-blocking.
