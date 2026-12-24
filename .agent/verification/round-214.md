# Verification Round 214 — progressive disclosure, visual progression, and economy

Candidate SHA: `530e508d408c44d7ab3f2a5856ba50788762a6ef`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier edits; it matched the supplied
  candidate exactly and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live agent status,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the catalog, and
  the full applicable plan/decision/archive route. The checklist covers D-132
  progressive disclosure, earned room layers, real unlock gates, portrait
  density, economy guardrails, M7C editorial/no-scroll behavior, and the
  retained M7D/PWA/save and navigation regression boundaries.
- The candidate changes production UI/simulation code plus candidate-authored
  tests. The Verifier changed only the catalog, verifier tests, and this report;
  no production implementation was modified.

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`; npm `11.19.0`; Playwright `1.61.1`.
- Repository-local npm and Playwright caches were used. The pinned Chromium
  server and Pages server started with scoped loopback access and were cleaned
  up by the runners.
- Browser lanes exercised 320×693 and 393×742 portraits, 200% text,
  reduced-motion/keyboard/touch-compatible retained paths, reload/offline
  persistence, malformed recovery, and page/console error capture where the
  relevant probes provide it.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short`; `./scripts/agent-status --json` | Candidate matched exactly; initial worktree clean; status parsed successfully. |
| `npm exec vitest run --coverage=false src/ui/progressionDisclosure.test.ts src/simulation/progressionBalance.test.ts --reporter=dot` | Passed: 2 files, 11 tests. |
| `npm run typecheck`; `npm run lint -- --max-warnings 0`; targeted `prettier --check` | Passed. |
| `E2E_PORT=5614 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/progression-disclosure.spec.ts --config=playwright.config.ts` | Passed: 3/3 candidate progression tests at 320/393 and reload. |
| `npm run balance:first-session && npm run balance:progression` | Passed: 41 first-session seeds and 41 progression seeds; reported module $4 by 3 jobs, rig $14 by 15 jobs, expansion 11.161–14.768h, full catalogue 29.118–35.593h, and zero failed seeds. |
| `E2E_PORT=5618 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-214-progression.spec.ts --config=playwright.config.ts` | Failed as intended by the independent gate-parity probe: competition/product recognition retained `data-nav-preview="true"` and the selector returned `locked` where the engine gate was open. |
| `E2E_PORT=5620 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-214-progression.spec.ts --grep "fresh starter map" --config=playwright.config.ts` | Passed: 1/1; fresh 320px large-text map, no document overflow, 44px summary, page errors empty, reload retained containment. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-214-independent npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright E2E_PORT=5621 ./scripts/verify --profile=development` | **Failed at the unit lane** after catalog/setup/format/lint/typecheck passed: 139 files, 994 passed and 2 independent gate-parity tests failed. The canonical runner stopped before its balance/build/root-browser/Pages steps. |
| `E2E_PORT=5622 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- --grep-invert 'alternate recognition restores labels' --config=playwright.config.ts` | Independent full root browser lane: 490 passed, 13 failed of 503. Six Research locked-preview clipping failures, six Build discovery-overlay/hit-testing failures, and one retained Machine Specialization 320px large-text failure. |
| `npm run balance` | Passed all numeric, first-session, upgrade (20,001 seeds), progression, Career, evaluation, research, Hype/Fear, and Laboratory lanes; no balance failures. |
| `npm run build`; `npm audit --omit=dev --audit-level=high` | Passed build; 0 high-level audit vulnerabilities. Existing large-chunk advisory only. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages` | Passed: 2/2 Pages/offline tests. |
| `npm run validate:verification-catalog`; `git diff --check` | Passed after verifier artifacts were prepared. |

The canonical gate was intentionally run once. Its executable result is
unchanged by the later immutable report/catalog write; no looped rerun was
performed.

## Requirement matrix

| Applicable requirement | Evidence | Result |
| --- | --- | --- |
| D-132 disclosure boundary: one actionable `NEXT` route, optional map, and real durable gates for Research/World/Automation/Prestige | Candidate unit/E2E smoke passes fresh and normal milestone cases, but independent competition/product gate parity fails in `src/ui/verifierRound214Progression.test.ts` and `tests/e2e/verifier-round-214-progression.spec.ts` | **Fail — V-214-001** |
| D-132 navigation boundary: locked onboarding destinations are muted previews and labels return after the real gate opens | Seeded competition recognition keeps the Research tab icon-only and marked locked despite `researchRecognition` accepting the submission | **Fail — V-214-001** |
| D-132 visual boundary: earned room layers and telemetry/discovery composition do not collide with art or controls | Candidate progression screenshots show room layers; independent large-text hit testing finds the NEXT summary covering the workstation status/inspect control | **Fail — V-214-002** |
| D-132 economy guardrails and plan §20.6 viable first-session routes | Full `npm run balance`, first-session, and progression sweeps pass with zero failures and the declared pacing/net bounds | Met on exercised deterministic paths |
| M7C-DENSITY-001 / plan §20 portrait fixed-deck, no-scroll, 44px, text-scale, and lifecycle contract | Candidate 320px map/reload probe passes, but retained 200% surface/hit-testing probes find a clipped Research action and intercepted Build controls; Machine Specialization also regresses | **Fail — V-214-002, V-214-003, V-214-004** |
| M7C editorial locked-state contract: requirement/progress/player-directed action remains reachable | Locked Research preview names the requirement and progress, but its disabled evidence action is visible below the fixed navigation at both portraits with 200% text | **Fail — V-214-003** |
| M7D save/recovery/PWA and root/Pages lifecycle regression boundary | Full independent Chromium lane reached save/PWA cases; Pages/offline 2/2 passed; no new save-specific failure was observed before the presentation failures | Partially met; canonical gate did not reach its own Pages step |
| Reproducible setup, static checks, balance, build, and security audit | Setup, format, lint, typecheck, all balance lanes, build, and audit passed | Met |
| Parked M7B WebKit/native/performance commercial gate | Development profile keeps this gate parked under D-044 | Unverified by design; not a candidate defect |

## Rule-of-Three evidence

1. **Normal:** Fresh 393px disclosure, paid-module room layer, expanded-room
   reload, economy seed sweeps, candidate unit tests, and the normal portrait
   retained browser lanes passed.
2. **Boundary:** At the closest malformed/recovery/presentation boundary,
   competition/product-only recognition exposes the real-gate mismatch;
   320/393px with 200% text exposes the NEXT overlay interception and the
   clipped locked Research action; the exact 320px/32px Machine Specialization
   Apply clearance fails by less than one CSS pixel.
3. **Lifecycle/cross-feature:** The fresh map survives reload and offline-safe
   shell checks, while the independent full Chromium run covers all retained
   destination, save, PWA, touch/keyboard, and reduced-motion neighbors. Pages
   offline lifecycle passes 2/2.

## Findings

### V-214-001 — Major — progression map disagrees with alternate First Recognition gates

- Related requirement: D-132 disclosure/navigation boundary; plan §§7, 20.6;
  M7C-DENSITY-001.
- Expected: presentation gates mirror the existing durable engine gates. A
  competition submission opens Research recognition; product release opens
  Research and Hype/Fear recognition. During onboarding, labels return when
  the corresponding durable gate is open.
- Actual: `selectProgressionDisclosure` defines `recognised` as only
  `jobs.completed >= 1 || reputation >= 0.15`. The engine's
  `researchRecognition` also accepts `competitionSubmissions >= 1` and
  `productReleased`; Hype/Fear accepts product release. Seeded competition
  state therefore shows both Research and World locked in the map, and seeded
  competition UI keeps the Research tab `data-nav-preview="true"`. Product
  recognition leaves Research/World locked as well.
- Reproduction: run
  `npm exec vitest run --coverage=false
  src/ui/verifierRound214Progression.test.ts --reporter=dot`; both alternate
  gate cases fail with expected `available` versus actual `locked`. The browser
  reproduction is
  `E2E_PORT=5618 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e
  -- tests/e2e/verifier-round-214-progression.spec.ts --config=playwright.config.ts`;
  it receives `data-nav-preview="true"` where the probe expects the label to
  return.
- Concrete evidence: engine gates are in `src/simulation/research.ts` and
  `src/simulation/hypeFear.ts`; the mismatching selector is
  `src/ui/progressionDisclosure.ts`.
- Blocks PASS: yes.

### V-214-002 — Major — NEXT discovery control overlays and intercepts Build controls at large text

- Related requirement: D-132 visual boundary; plan §§20.2, 20.4, 20.5;
  M7C-DENSITY-001.
- Expected: the optional discovery control and its summary remain a compact
  non-blocking surface. Workstation status, inspect, tuning, and primary Build
  controls stay visible, hit-testable, and uncovered at 320px and 393px,
  including 200% text.
- Actual: the new progression summary is positioned over the workstation art
  and status. Retained hit testing reports Build pointer trials timing out
  because the `progression-discovery` subtree intercepts the
  `workstation-visual-button`; the fixed-deck probe reports `TUNING3/3` covered
  by the summary at both 320/32 and 393/32. This directly violates D-132's
  requirement that telemetry/discovery not collide with the art status.
- Reproduction: the full independent root command above reports failures in
  `tests/e2e/verifier-round-126-hit-testing.spec.ts` (320/32 and 393/32) and
  `tests/e2e/verifier-round-128-independent.spec.ts` (Build 320/32, Build
  393/32, and recovery variants). The captured 320px failure image is
  `test-results/verifier-round-128-indepen-bb49d--fixed-deck-boundary-320-32/test-failed-1.png`.
- Concrete evidence: the image visibly places `NEXT / EARN / 0/1 settlement`
  across the workstation status plate; the Playwright error names the summary
  child as the pointer-event interceptor.
- Blocks PASS: yes.

### V-214-003 — Major — locked Research evidence action clips below navigation at 200% text

- Related requirement: M7C-DENSITY-001 and the D-132 locked-preview/editorial
  boundary; plan §§20.2, 20.4, 20.5.
- Expected: locked Research remains a compact, truthful preview. Every visible
  action/control remains within the fixed deck and above navigation at 320px
  and 393px with enlarged text; secondary detail may be omitted from the
  primary surface but cannot be rendered as an unreachable control.
- Actual: `ResearchView` renders a disabled `Inspect evidence for Context
  Reconstruction` action inside the locked preview. At both representative
  widths with 200% text, its bottom is below the fixed navigation. The retained
  surface and hit-testing suites classify it as clipped/outside.
- Reproduction: the full independent root command reports six failures:
  `tests/e2e/round-123-surface-sweep.spec.ts` (320/32 and 393/32),
  `tests/e2e/verifier-round-121-compact.spec.ts` (320 and 393), and
  `tests/e2e/verifier-round-123-independent.spec.ts` (320 and 393). The
  representative 320px capture is
  `test-results/round-123-surface-sweep-su-ba339-eep-320px-at-32px-root-text/test-failed-1.png`.
- Concrete evidence: the failing control is named exactly
  `Inspect evidence for Context Reconstruction`; it is visible in the locked
  Research DOM but its bounding box is outside the fixed portrait deck.
- Blocks PASS: yes.

### V-214-004 — Major — Machine Specialization Apply clearance regresses at 320px/200% text

- Related requirement: retained M7C-DENSITY-001 portrait/no-scroll contract;
  prior D-126 resolution and Round-213 accepted boundary.
- Expected: the previously accepted 320×693/32px Machine Specialization
  proposed preview and explicit 44px Apply action remain above fixed
  navigation with the retained one-pixel clearance assertion.
- Actual: the retained independent probe reports
  `button.bottom = 620.984375` against the allowed `navTop + 1 = 620.21875`,
  a 0.765625px regression below the fixed navigation clearance.
- Reproduction: the full independent root command reports the failure in
  `tests/e2e/verifier-round-205-machine-specialization.spec.ts:140`; the
  captured image is
  `test-results/verifier-round-205-machine-4cac1-view-and-Apply-hit-testable/test-failed-1.png`.
- Concrete evidence: Round 213's PASS accepted this same 320px/32px seam;
  the current candidate fails it while adjacent normal/393 variants pass.
- Blocks PASS: yes.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked full-release
  M7B gate remain outside the development profile under D-044.
- Because the canonical profile stopped at the independent verifier unit
  failures, its own balance/build/root-browser/Pages steps were not reached;
  those were run independently as listed above. The final report/catalog write
  occurred after the one canonical attempt; it was not rerun.

## Residual risks

- The progression map can mislead players who earn recognition through the
  competition or product route, leaving an already-open Research/World path
  visually locked and hiding navigation labels during onboarding.
- At enlarged text, the optional NEXT surface can block the workstation's
  inspect/tuning interaction, while the locked Research preview exposes an
  unreachable disabled action.
- The Machine Specialization clearance is again sensitive at the exact 320px
  large-text seam, so a player may lose or partially overlap the Apply action
  beneath fixed navigation.
- The development balance and economy evidence is green, but it does not
  compensate for these correctable user-visible presentation defects.
