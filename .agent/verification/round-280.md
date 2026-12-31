# Verification Round 280 — Career/Upgrades portrait seam repair

Candidate SHA: `afda63d69c59835c0bf27c5e81d58fe64b09076d`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes; it matched the
  supplied candidate exactly. The initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the verification
  catalog, the relevant full plan sections (§§20.2–20.5 and 20.7 Phase 2/3),
  D-209/D-210, the Round 279/278 immutable reports, and the candidate handoff.
- Independent checklist: Career CAST/header and pager geometry; route glyph
  containment; visible four-hour budget and singular Run action; Upgrade
  Next Buy price/funding/delta/ROI hierarchy; 44px actions; 320/393 portrait;
  200% text; reduced motion; keyboard/pointer; Details focus recovery; tab
  retention/reload; no document or fixed-deck overflow; save/PWA/startup and
  cross-screen regressions.
- Candidate production diff is limited to the authorized `src/ui/styles.css`
  presentation seam. Verifier-owned evidence is this report and
  `tests/e2e/verifier-round-280-career-upgrades.spec.ts`.

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`; macOS arm64.
- Node `v26.8.0`; npm `11.19.0`; Vitest `4.1.12`; Playwright `1.61.1`.
- Pinned Chromium used from ignored repository-local `.cache/ms-playwright`.
- Unprivileged loopback preview startup returned `EPERM`; the same pinned
  commands were rerun with scoped loopback approval. Preview, fixture-server,
  browser, and Pages processes cleaned up after each lane.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short`; `./scripts/agent-status --json` | Candidate SHA matched; clean before verifier edits; live status parsed successfully and identified Round 280 as the fresh gate. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-280-career-upgrades-visual.spec.ts --workers=1 --reporter=line` | Candidate-authored visual lane **3/3 passed**. It covers 320/393 normal + 200%, CAST/tab non-intersection, route SVG containment, page count, Career status clearance, Next Buy action clearance, and progressed screenshots. |
| `npx prettier --write tests/e2e/verifier-round-280-career-upgrades.spec.ts`; `npm run typecheck` | Verifier probe formatted; typecheck passed. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-280-career-upgrades.spec.ts --workers=1 --reporter=line` | Independent probe **3/3 passed**. It covers real CAST open/close, route allocation, Career → Upgrades → Career retention, disabled purchase truth, Compare Escape/focus recovery, 200% text, reduced motion, page errors, overflow, and reload reset. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-279-career-upgrades-visual.spec.ts tests/e2e/round-238-breakpoints.spec.ts tests/e2e/round-148-upgrades-focus-deck.spec.ts tests/e2e/career-hierarchy.spec.ts tests/e2e/verifier-round-278-build-jobs.spec.ts tests/e2e/ux-modal-contract.spec.ts tests/e2e/navigation-affordance.spec.ts --workers=1 --reporter=line` | Retained Career/Upgrades, Build/Jobs, modal, breakpoint, and navigation seam **23/23 passed**. |
| `npm run test:save-stability` | Save fixtures/recovery **39/39 passed**. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/save-stability.spec.ts tests/e2e/pwa-update.spec.ts --workers=1 --reporter=line` | Save/PWA browser lifecycle **29/29 passed**, including malformed/tampered recovery and offline reload. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages -- --workers=1 --reporter=line` | Pages/fallback/offline lane **11/11 passed**. |
| `./scripts/verify --profile=development` | Catalog/setup/format/lint/typecheck passed; canonical unit **1,187/1,187**; all deterministic balance lanes passed (including 20,001/20,001 upgrade seeds); build and production audit passed. Root browser/PWA ran **795 tests: 786 passed, 9 failed** and stopped before the profile's Pages step. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-280-career-upgrades.spec.ts --grep "header repair" --workers=1 --reporter=line` | Independent all-Career-pages reproduction failed at 320px page 10 (`Rival duels`) with `overflow: 18`, `overflowY: hidden`. Canonical retained Round 123 and Round 122 failures reproduce the same 18px overflow at both 320px and 393px, including large-text retained checks. |
| `git diff --check` | Passed before report/catalog finalization. |

## Requirement matrix

| Plan/decision requirement | Evidence | Result |
| --- | --- | --- |
| D-210 Career header: CAST owns a 44px band without intersecting section tabs; large-text `2 / 10` remains complete | Candidate 3/3 and independent 3/3 geometry lane | Met for the tested Evening page; not globally met because the same header adds fixed-deck overflow on later Career pages. |
| D-210 Career art: four route glyphs/SVGs remain contained at 200% text at 320/393 | Candidate and independent route containment assertions passed | Met. |
| D-210 Next Buy: card spacing, exact price/funding/delta/ROI copy, and 44px Compare/Buy clearance | Candidate 3/3, independent 3/3, retained 23/23 | Met in tested fresh/progressed states. |
| D-209/§§20.2–20.5 and 20.7 Phase 2/3: fixed portrait deck, no document overflow, primary actions reachable across all retained Career pages | Independent all-pages probe fails at Career page 10 with 18px overflow; canonical Round 123/122 fail at both portraits; Round 257/259 controls are clipped in the same Career seam | **Not met; V-280-001 blocks acceptance.** |
| D-209 disclosure/decision behavior: full labels and Details remain available, disabled purchase truth, Escape/focus recovery, tab lifecycle | Independent 3/3; retained 23/23; root canonical Career/Upgrades cases pass | Met for evaluated states. |
| Lifecycle/regression: save recovery, reload/offline PWA, Pages fallback, deterministic engine/economy, startup/build | Save 39/39; save/PWA 29/29; Pages 11/11; unit 1,187/1,187; balance/build/audit passed | Met for executed lanes, subject to the blocking portrait regression. |

## Findings

### V-280-001 — Career 44px header causes later pager-page overflow

- Severity: High; blocks acceptance.
- Related requirements: `plan.md` §§20.2, 20.5, and 20.7 Phase 2/3; D-209
  responsive/fixed-deck boundary; D-210 Career header boundary.
- Expected: CAST and the section-tab rail have separate 44px hit regions, while
  every Career pager page remains inside the fixed portrait deck at 320×693 and
  393×742, with no document overflow or clipped actions.
- Actual: the new normal-scale rule in `src/ui/styles.css` gives the Career
  pager heading `min-height: 44px` at both representative portrait widths. On
  Career page 10 (`Rival duels`), `.app-scroll-region.scrollHeight -
  clientHeight` is **18px** while `overflowY` is `hidden`. The same 18px
  overflow is reported by the retained Round 123 surface sweep at normal text
  for 320px and 393px, and by retained Round 122 large-text checks. Related
  Rival Duel retained cases also report bottom controls outside their clipper.
- Exact reproduction:
  1. Start the repository with the pinned Playwright setup.
  2. Seed a sealed established state, viewport `320×693` (or `393×742`), and
     dismiss Quick Start.
  3. Open `Career`.
  4. Click each Career pager tab through index 10 (`Rival duels`).
  5. Evaluate `.app-scroll-region.scrollHeight - clientHeight`.
  6. Observe `18` and `overflowY: "hidden"`.
  7. Reproduce with `tests/e2e/verifier-round-280-career-upgrades.spec.ts --grep
     "header repair"`, `tests/e2e/round-123-surface-sweep.spec.ts`, or the
     canonical development profile.
- Concrete evidence: verifier-owned probe fails with
  `Career 320px page 10 {"page":"Rival duels","overflow":18,"overflowY":"hidden"}`;
  canonical root lane fails Round 123 at both normal portraits and Round 122
  at both large-text portraits. The candidate-authored Round 280 lane does not
  visit later pager pages, so its 3/3 result does not cover this boundary.
- Blocks acceptance: yes.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device touch/performance,
  battery/thermal measurements, and the parked M7B commercial gate remain
  outside the development profile under D-044.
- The canonical development command stopped at the red root browser lane; its
  separate Pages step was rerun independently and passed 11/11.
- No production repair was attempted by the Verifier.

## Residual risks

- The header fix is correct for the Evening geometry seam but currently
  regresses the shared fixed-deck budget for later Career pages, especially
  Rival Duels. A repair must preserve the CAST/tab separation without pushing
  those pages below the bottom rail.
- The Vite bundle-size advisory remains informational.
- The final canonical gate ran before this immutable report, catalog route, and
  verifier all-pages reproduction were written. No production implementation
  changed afterward; per protocol, the canonical result is recorded as stale
  after verifier-artifact changes rather than rerunning `./scripts/verify`.
