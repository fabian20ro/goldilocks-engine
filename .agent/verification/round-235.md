# Verification Round 235 — Simultaneous goals, completion reconciliation, and compact rail

Candidate SHA: `144e54e625b41d9b33e07a4d28945438b9ccf65b`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes; it matched the
  supplied candidate exactly. The candidate worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the applicable `plan.md` sections 7, 8,
  20, and 27, decisions D-153–D-157, the current handoff, and immutable rounds
  233–234.
- Independent checklist: D-155 selection/onboarding/pin boundaries; D-156
  engine-aligned active ETA and truthful idle/paused/queued/setup labels;
  D-157 ready-goal reconciliation and glanceable progress/ETA; Info and
  accessible full-detail disclosure; UI-only persistence; 44px controls;
  320/393 portrait geometry; 200% text; reduced motion; malformed storage;
  reload/offline; page/console errors; and clean startup/process teardown.
- No production implementation file was modified by this verifier.

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`, macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Vitest `4.1.12`, Playwright `1.61.1`.
- Playwright used the repository-local `.cache/ms-playwright` browsers and
  deterministic loopback servers. The sandboxed bind was denied once with
  `EPERM`; the scoped escalated reruns used the same pinned setup and passed
  where applicable.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | Candidate matched exactly; status parsed; initial worktree clean. |
| `npx vitest run --config .agent/verification/round-234-vitest.config.ts --coverage=false .agent/verification/round-234-pin-completion.test.ts` | 1/1 passed; the prior completed-personal-pin regression is fixed. |
| `npx vitest run --config .agent/verification/round-235-vitest.config.ts --coverage=false .agent/verification/round-235-goal-boundaries.test.ts` | 2/2 passed; independent all-goal completion reconciliation and active/paused Research ETA checks. |
| `npm run typecheck -- --pretty false`; `npm run lint -- --max-warnings 0`; `npx prettier --check` on verifier artifacts; `git diff --check` | Passed. |
| `E2E_PORT=4320 ... npm run test:e2e -- tests/e2e/round-234-simultaneous-goals.spec.ts --workers=1` | 4/4 passed at 320/393, normal/200% text, reduced motion, keyboard Info/Pin, malformed pin, reload, and completed-pin clearing. |
| `E2E_PORT=4324 ... npx playwright test .agent/verification/round-235-adversarial.spec.ts --config=.agent/verification/round-235-playwright.config.ts --workers=1` | 2/2 passed; valid pinned card at 200% text and stale personal-target pin recovery. |
| `E2E_PORT=4326 ... npm run test:e2e -- tests/e2e/first-session.spec.ts tests/e2e/round-146-personal-goals.spec.ts tests/e2e/verifier-round-146-personal-goal-boundaries.spec.ts --workers=1` | 18/18 passed. |
| `npm run validate:verification-catalog` | Passed before the final gate: 234 immutable reports, 238 findings, 14 active requirements. |
| `npm run validate:verification-catalog` after registering this report and `V-235-001` | Passed: 235 immutable reports, 239 findings, 14 active requirements. The final canonical gate was not rerun after this verifier-only catalog/report registration. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-235-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5449 ./scripts/verify --profile=development` | Catalog/setup/format/lint/typecheck passed; unit 147 files/1,037 tests passed; all balance lanes passed; build and production audit passed; root Chromium/PWA stopped at 584/597 with 13 failures. Pages/offline was not reached because the canonical root lane is fail-fast. |
| `E2E_PORT=4327 ... npm run test:e2e -- tests/e2e/verifier-round-035.spec.ts --workers=1` | 1/2 passed; the retained stale-checkpoint recovery assertion still fails in isolation and is unrelated to this UI-only candidate. |
| `E2E_PORT=4328 ... npm run test:e2e -- tests/e2e/command-deck.spec.ts --grep '320x693' --workers=1` | 1/2 passed; the 320px command-deck geometry test reproduces the candidate regression below. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-155: at most three live goals, hidden during onboarding, stable state-derived selection, no new route/command/save field | Round-234 focused browser lane, source inspection, retained first-session lane, canonical root execution | Met for exercised states. |
| D-155/D-157: malformed, stale, owned, and completed pins reconcile without mutating simulation state | Retained V-234 probe 1/1; independent all-goal unit 2/2; Round-235 adversarial E2E 2/2; completed personal reload 4/4 | Met. |
| D-156: active ETA follows engine progress/speed; Research continues while Jobs pause; funding and blocked states remain qualified | Independent Research unit; retained Round-234 ETA lane and browser Info evidence; canonical unit suite | Met for the goal seam. |
| D-157: compact progress/ETA row, visible PIN, full Info/ARIA disclosure, 44px interaction, 320/393 and 200% text | Round-234 4/4, Round-235 adversarial 2/2, retained first-session/personal 18/18, inspected candidate screenshots | Met in the focused goal states. |
| D-157 and Plan §§20/27: normal 320px fixed deck has no nested pipeline vertical scroll, no command-deck overflow, and controls remain above navigation | Final canonical root lane; `command-deck.spec.ts`, `compact-surfaces.spec.ts`, `phase-3-density.spec.ts`, `round-130*`, `round-136*`, `round-138*`, and `verifier-round-042.spec.ts` fail at 320px | **Not met; candidate defect V-235-001.** |
| Reload/offline/reduced-motion and browser startup/error cleanup | Focused goal reload/reduced-motion and retained first-session/personal lanes pass; canonical root lane fails before Pages/offline | Goal-specific lifecycle passes, but the full lifecycle gate is not accepted. |
| Canonical development verification | `.cache/verification/round-235-final/summary.txt` | **Not met: root browser/PWA failed 13 tests.** |

## Rule-of-Three evidence

1. **Normal valid state:** three distinct goals render at 320/393 with compact
   progress, ETA, Info, pin, reload persistence, reduced motion, and no goal
   card horizontal overflow; focused Round-234 and Round-235 lanes pass.
2. **Closest malformed/recovery boundary:** malformed/raw pins, completed
   personal pins, all measurable completed goal kinds, and a replaced personal
   target reconcile safely; independent probes pass.
3. **Lifecycle/cross-feature neighbor:** first-session and personal-goal
   routes pass 18/18, including reload/offline-related paths, but the normal
   320px fixed-deck lifecycle neighbor fails because the pipeline itself has a
   vertical scroll owner and the app region exceeds its viewport budget.

## Findings

### V-235-001 — 320px fixed command deck regresses into vertical overflow

- Severity: High; blocks acceptance.
- Related requirement: D-157 320px boundary; D-155 geometry boundary; Plan
  §§20.5, 20.6, and 27 mobile/no-scroll requirements.
- Expected behavior: at raw 320×693 normal text, the live-goal row fits inside
  the fixed Build deck while the pipeline remains non-vertically-scrollable,
  the app scroll region stays within the viewport/navigation budget, and no
  actionable content falls below the bottom navigation.
- Actual behavior: the candidate's normal 320px layout has
  `pipeline.scrollHeight !== pipeline.clientHeight` (the canonical failure
  reports 108px versus 100px), and the fixed app region exceeds its budget by
  33px (`scrollHeight` 652 versus the 623px limit in the compact-surface
  assertion). The same seam produces 12 candidate-side failures across the
  canonical 597-test root lane, including command-deck geometry, compact
  surfaces, Phase 3 density, Round 130/136 visual bounds, Round 42, Round 130
  independent, Round 131, and all three 320px Round 138 stage checks.
- Exact reproduction: from the candidate SHA run
  `E2E_PORT=4328 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/command-deck.spec.ts --grep '320x693' --config=playwright.config.ts --workers=1`; the command-deck geometry test fails at `tests/e2e/command-deck.spec.ts:44` because `verticalPipelineScroll` is `true`. The complete canonical reproduction is the `./scripts/verify --profile=development` command above; details are in `.cache/verification/round-235-final/root-browser-pwa.log`.
- Candidate source evidence: the new raw-320 rules in `src/ui/styles.css`
  lines 32350–32407 assign a 207px mission, 168px pipeline panel, 100px
  pipeline, and 92px stage groups, but do not preserve the no-scroll geometry
  contract once the new goal row is present.

## Unverified areas

- Pages/offline was not reached by the fail-fast canonical development command
  after the root browser/PWA failures; the focused goal reload and retained
  lifecycle lanes were still exercised.
- WebKit, native VoiceOver/TalkBack, physical-device performance, and the
  parked M7B commercial gate remain outside the development profile under
  D-044.

## Residual risks

- The retained Round-35 stale-checkpoint assertion fails in isolation with
  unrelated save-state differences; it is recorded here as baseline evidence,
  not as a candidate finding.
- The compact goal rail itself passes its focused normal, malformed, completion,
  persistence, and large-text probes, but it cannot be accepted until the
  surrounding 320px fixed deck is rebalanced without restoring a nested scroll
  owner or clipping existing controls.
