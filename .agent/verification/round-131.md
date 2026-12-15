# Verification Round 131 — night workshop theme

Candidate SHA: `3dcf36717854ee50e025d49520cfdb3db0f339b8`

VERDICT: FAIL

## Scope and authority

- Evaluated exactly the supplied candidate. `git rev-parse HEAD` matched the
  supplied SHA before any verifier edit; the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, the verification catalog, plan §§20.4–20.7,
  22, 27, 34, and 35, decisions D-063–D-065, and the cited Round 130 PASS
  report.
- Independent checklist: D-065 palette exclusion, source-level visual
  hierarchy, Build workstation scene, Jobs/Upgrades visual surfaces, compact
  navigation and no-scroll geometry, responsive portraits, accessible controls,
  reduced motion and text scaling, reload/offline/save continuity, and PWA
  shell metadata.

## Environment and setup

- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, repository Playwright
  `1.61.1`, pinned Chromium from `.cache/ms-playwright`, and repository-local
  npm/browser caches.
- The verifier changed only `tests/e2e/verifier-round-131-theme.spec.ts` and
  this report. No production implementation file was changed.
- Native VoiceOver/TalkBack, physical battery/thermal measurements, and strict
  WebKit commercial evidence remain parked under D-044.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | PASS: candidate matched the supplied SHA; initial tree clean; live status parsed successfully. |
| `npm run validate:verification-catalog` | PASS: catalog valid; 130 immutable reports, 141 findings, 13 active requirements. |
| `npx prettier --check tests/e2e/verifier-round-131-theme.spec.ts`; `git diff --check` | PASS. |
| Focused candidate visual suite from the handoff (`round-130-visual.spec.ts`, compact surfaces, first-session and hit-testing) | PASS: 5/5 focused visual checks; Build scene, Jobs/Upgrades surfaces, tutorial, desktop rail, and portrait geometry remained actionable. |
| Independent palette probe: `E2E_PORT=4727 npm run test:e2e -- tests/e2e/verifier-round-131-theme.spec.ts --reporter=line` | FAIL: 1/2. The portrait usability/no-scroll test passed; the eight-destination visible-palette test found retired green sources on Build. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-131-verifier-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4732 ./scripts/verify --profile=development` | FAIL at the root browser/PWA lane only because the verifier palette probe failed. Catalog, setup, format, lint, typecheck, 81 unit files/419 tests, all balance lanes, build, and production audit passed; root browser recorded 329 passed and 1 failed. Evidence: `.cache/verification/round-131-verifier-final/`. |
| `npx prettier --check tests/e2e/verifier-round-131-theme.spec.ts`; `git status --short` before report commit | PASS: verifier artifact formatted; only intended verifier test was uncommitted. |

The canonical failure is reproducible and is not an infrastructure failure: the
test reaches the application and reports exact computed styles. The failing
test output included `Build: visible retired green sources` and
`Build: neon-green rgba(183, 243, 107, 0) 0px 0px 0.0953852px 0px` (the focused
probe also observed a nonzero green shadow on the Configure control).

## Requirement matrix

| Plan/decision requirement | Evidence | Result |
| --- | --- | --- |
| D-065 / plan §20.5: night-workshop presentation uses deep ink/navy, graphite/slate, ivory, honey, powder blue, amber, and coral; purple and neon green are excluded | Independent probe traverses all eight destinations and inspects computed visible colors, borders, shadows, and text shadows. Build still exposes `rgb(183, 243, 107)`-derived shadow/source values. | Not met |
| D-063/D-064 workstation scene and distinct Jobs/Upgrades visual compositions remain present without changing simulation behavior | Focused visual suite passes; candidate source and build retain the workstation, Jobs signal art, Upgrades art, and existing semantics. | Met |
| Compact command deck, eight destinations, 320px/393px portraits, and no document/nested vertical scroll | Existing full browser matrix plus the independent 320×693 and 393×742 probe pass; `.app-scroll-region` has no positive overflow in both portraits. | Met |
| Accessible names, hit areas, keyboard/touch paths, reduced motion, large text, persistence, offline, malformed-save and recovery behavior remain intact | Canonical development checks pass through unit/balance/build and root browser; 329 browser tests pass, including the existing accessibility, lifecycle, save, offline, and PWA suites. | Met |
| PWA shell metadata and icon follow the revised identity | Candidate source updates `index.html`, `public/manifest.webmanifest`, and `public/icon.svg`; production build and PWA lanes reach the browser stage. | Met |
| M7B WebKit/native/performance commercial gate | D-044 explicitly parks this lane. | Parked; outside this development verdict |

## Rule-of-Three evidence

1. **Normal** — Focused visual checks and the full browser suite render the
   workstation, Jobs, Upgrades, tutorial, primary controls, and all eight
   destinations.
2. **Boundary** — The independent probe checks all visible palette values at
   393px and the compact fixed-deck/no-scroll behavior at both 320px and
   393px. The palette boundary fails on Build; geometry passes.
3. **Lifecycle** — Canonical reload/offline/save-recovery/PWA, reduced-motion,
   large-text, keyboard, touch, and failure/recovery suites pass around the
   presentation-only change.

## Findings

### V-131-001 — Residual neon-green visual tokens remain visible on Build

- **Severity:** High; blocks PASS.
- **Related requirement:** D-065 and plan §20.5 presentation palette.
- **Expected:** No visible surface, state effect, border, shadow, or telemetry
  accent uses the explicitly retired neon-green palette.
- **Actual:** On the Build destination, visible elements still expose the old
  `#b7f36b`/`rgb(183, 243, 107)` token through computed shadow/source values.
  The independent probe reports `Build: visible retired green sources` and a
  neon-green shadow. The affected visible seam includes the Configure control
  and the live status/scene styling; source-level legacy rules remain in
  `src/ui/styles.css` (for example the Build scene and running desk shadow).
- **Reproduction:**
  1. Start the repository app through the Playwright test command.
  2. Run `E2E_PORT=4727 npm run test:e2e -- tests/e2e/verifier-round-131-theme.spec.ts --reporter=line`.
  3. In the first test, select Build and inspect `*:visible` computed
     `boxShadow`, `color`, `backgroundColor`, borders, and text shadows.
  4. Observe the reported old green source and
     `rgba(183, 243, 107, ...)` shadow.
- **Concrete evidence:** Focused probe 1/2 and canonical root-browser result
  329 passed/1 failed; failure is at
  `tests/e2e/verifier-round-131-theme.spec.ts:87`.
- **Blocks PASS:** Yes. This directly contradicts the owner’s explicit D-065
  exclusion and the candidate handoff claim that green/purple casts were
  removed.

## Unverified areas and residual risks

- No hosted exact-SHA verification or deployment was requested; this is a local
  development verdict.
- Native screen-reader speech quality, physical-device battery/thermal data,
  and strict WebKit commercial evidence remain unavailable and parked under
  D-044.
- The visual defect is narrow and presentation-only, but it is user-visible on
  the focal Build screen and should be corrected before another verifier round.

