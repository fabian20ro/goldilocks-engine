# Verification Round 281 — Career fixed-deck geometry repair

Candidate SHA: `8793c97f7abb040e9b3714bc233678bf50a977e8`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before any verifier-owned change. It matched
  the supplied candidate SHA exactly; the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status
  --json`, `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the
  verification catalog, plan §§20.2–20.5 and 20.7 Phases 2–4, D-209–D-211,
  the Round 279 and Round 280 immutable reports, and the candidate handoff.
- Independent checklist: all ten Career pager pages inside the fixed portrait
  deck; CAST/header separation from section tabs; route-art containment;
  visible 4.00h budget and singular Run action; Ivo/Mara/Rival actions;
  44px targets; normal and 200% text at 320×693 and 393×742; reduced motion;
  keyboard/pointer/touch-equivalent paths; tab retention and reload reset;
  no document or nested vertical overflow; malformed recovery; offline/PWA;
  startup, build, unit, balance, and cross-screen regression boundaries.
- Candidate implementation diff is limited to the authorized Career Rival
  presentation seam in `src/ui/styles.css`, its candidate-owned geometry test,
  and round documentation/decision records. No engine, Worker, accounting,
  navigation, schema, or Upgrades behavior changed.

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`; macOS arm64.
- Node `v26.8.1`; npm `11.19.0`; Vitest `4.1.12`; Playwright `1.61.1`.
- Pinned Chromium and npm dependencies used from the ignored repository-local
  `.cache` paths. The unprivileged loopback launch returned `EPERM`; the same
  pinned commands were rerun with the scoped loopback approval. Each
  Playwright-managed server, browser, and preview process exited after its
  lane.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status --json` | Candidate SHA matched; clean initial worktree; live status parsed successfully. |
| `npm run typecheck`; `npm run lint -- --no-warn-ignored`; `npx prettier --check src/ui/styles.css tests/e2e/round-281-career-geometry.spec.ts`; `git diff --check` | Passed. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-281-career-geometry.spec.ts --workers=1 --reporter=line` | Candidate lane **2/2 passed** at 320/393 normal and explicit 32px text, all ten pages, CAST/tab non-intersection, fixed-deck bounds, and route SVG containment. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-280-career-upgrades.spec.ts --workers=1 --reporter=line` | Independent Round 280 repair probe **4/4 passed**, including normal/large-text interactions, Career → Upgrades → Career retention, reload reset, and all ten-page overflow reproduction. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-123-surface-sweep.spec.ts tests/e2e/verifier-round-123-independent.spec.ts tests/e2e/round-255-duel-analysis.spec.ts tests/e2e/round-257-budget-duels.spec.ts tests/e2e/round-259-reliability-duels.spec.ts tests/e2e/verifier-round-259-adversarial.spec.ts --workers=1 --reporter=line` | Retained Career/Rival, normal/large-text, malformed-save, recovery, touch-equivalent, and lifecycle lane **31/31 passed**. |
| `npm run test:save-stability` | Save fixture/recovery unit lane **39/39 passed**. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/save-stability.spec.ts tests/e2e/pwa-update.spec.ts --workers=1 --reporter=line` | Save/PWA/offline lifecycle lane **29/29 passed**. |
| `./scripts/verify --profile=development` | Catalog, setup, format, lint, typecheck, canonical unit **1,187/1,187**, all balance lanes, build, and production audit passed. Root browser reached **797/798** and stopped on one retained Round 030 order-sensitive timeout; all Round 281 and Round 280 probes passed. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-030.spec.ts --grep "restored offline policy performs one bounded freelance-only recovery" --workers=1 --reporter=line` | Historical aggregate failure passed in isolation **1/1**; no candidate-surface failure reproduced. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages -- --workers=1 --reporter=line` | Pages/offline lane **11/11 passed**. |
| `node scripts/validate-verification-catalog.mjs` | Passed before report commit; no new finding ID introduced. |

The canonical root-browser timeout is the same known order-sensitive Round 030
recovery probe recorded by prior accepted reports. Its exact focused rerun
passed 1/1, and it does not touch the Round 281 CSS seam. It is retained here
as aggregate evidence rather than relabeled as an aggregate pass.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-211 Rival Duels fixed-deck budget: CAST, section tabs, disclosure, and panel end before bottom navigation at 320×693 and 393×742 without nested gameplay scroll | Candidate 2/2; independent Round 280 4/4; retained Round 123, 255, 257, 259 lanes | Met |
| D-211 normal/large-text Ivo and Mara spacing preserves all editor, What If, replay, revenge, and policy actions with 44px targets | Candidate lane; retained Round 255/257/259 lanes; canonical root lane tests 795–798 passed | Met |
| D-210 CAST header remains a distinct 44px band; `2 / 10` remains complete at large text; route SVGs remain inside their tiles | Candidate lane 2/2; independent Round 280 4/4 | Met |
| D-209 Career visual simplification preserves finite budget, route decisions, details disclosure, singular Run, and full accessible semantics | Independent Round 280 4/4; retained 31/31; canonical root browser | Met |
| Phase 2/3 fixed portrait deck: no document/nested vertical overflow and primary actions remain reachable at 320/393 and large text | All-pages candidate and independent geometry probes; retained surface sweep and malformed recovery 31/31; Pages 11/11 | Met |
| Rule-of-Three normal/boundary/lifecycle: valid pages, large-text/adversarial boundaries, reload/offline/recovery | Candidate + independent normal and large-text page sweeps; save/PWA 29/29; malformed/reload/offline retained probes | Met |
| Startup/build/unit/balance/economy and existing cross-screen regressions remain intact | Canonical setup/format/lint/typecheck/unit/balance/build/audit passed; root lane 797/798; Pages 11/11 | Met; one unrelated historical aggregate timeout is recorded above |

## Findings

No unresolved implementation findings. Round 280 finding `V-280-001` is
resolved: the previously observed 18px Career page-10 overflow is absent in
the independent all-page probe at both representative portrait widths and
both text scales.

## Unverified areas

WebKit, native VoiceOver/TalkBack, physical-device touch/performance,
battery/thermal measurements, hosted deployment, and the parked M7B
commercial gate remain outside the development profile under D-044. Manual
visual/contrast review was not substituted for reproducible browser evidence.

## Residual risks

- The canonical root aggregate retains the known Round 030 order-sensitive
  offline recovery timeout; its isolated rerun passed and no candidate defect
  was found. The aggregate result is recorded transparently.
- The production bundle retains the existing Vite large-chunk advisory.
- This report closes only the Round 281 Career fixed-deck repair; unrelated
  historical active groups remain cataloged and were not relabeled.
