# Verification Round 282 — Stats and Research visual simplification

Candidate SHA: `8f23c5b90eceed5abdd8b0a24bf1cfd8941a97d0`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate SHA exactly; the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status
  --json`, `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the
  verification catalog, the applicable `plan.md` portrait/density sections,
  D-045, D-212, D-213, the Round 280 and Round 281 immutable reports, and the
  candidate handoff. The current Stats/Research change is presentation-only,
  but its shared Inspect pager header crosses the retained fixed-deck
  regression boundary.
- Independent checklist: one live Stats quality board with common 0–100 scale,
  signed observed-minus-predicted delta, explicit baseline/no-data state, and
  compact priority facts; one locked/open Research frontier first read with
  state-derived team/progress/cost/blocker/action; contextual Info/disclosure
  access and focus; exact existing pager routes; 44px controls; 320×693 and
  393×742 at normal and 200% text; reduced-motion/keyboard/touch; reload,
  malformed recovery, offline/PWA, startup, build, unit, balance, and
  cross-screen fixed-deck regressions.
- No production implementation was modified by the Verifier. The verifier
  added only `tests/e2e/verifier-round-282-stats-research.spec.ts`, this report,
  and its catalog routing entries.

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`; macOS arm64.
- Node `v26.8.1`; npm `11.19.0`; Vitest `4.1.12`; Playwright `1.61.1`.
- Repository-pinned Chromium and npm dependencies used from the ignored local
  `.cache` paths. The first unprivileged browser launch received loopback
  `EPERM`; the same scoped commands were rerun with the required loopback
  approval. Playwright-managed servers and browser processes exited after each
  lane.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status --json` | Candidate SHA matched; clean initial worktree; status parsed successfully. |
| `npm run typecheck`; `npm run lint -- --no-warn-ignored`; `npx prettier --check src/ui/App.tsx src/ui/ResearchView.tsx src/ui/styles.css tests/e2e/round-282-stats-research.spec.ts scripts/audit-ux.mjs`; `git diff --check` | Passed before verifier artifacts. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-282-stats-research.spec.ts --workers=1 --reporter=line` | Candidate-authored lane **2/2 passed**. It covers Stats board, no baseline, Info focus restoration, Capture/reload persistence, locked Research, active Research, cost/blocker, 320px, 200% text, and overflow. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-282-stats-research.spec.ts --workers=1 --reporter=line` | Independent verifier lane **3/3 passed**. It covers normal/large 320/393, all active Research pager pages, malformed locked recovery, reload, touch-target/clip checks, and page/console errors. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/research.spec.ts tests/e2e/command-deck.spec.ts tests/e2e/round-123-surface-sweep.spec.ts --workers=1 --reporter=line` | **17/21 passed; 4 failed**. The four failures are the same `Open instrument gauges` clipping on Inspect Metrics at 320/393 and 16/32px text. Research and command-deck cases passed. |
| `npm run test:save-stability` | **39/39 passed**. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/save-stability.spec.ts tests/e2e/pwa-update.spec.ts --workers=1 --reporter=line` | **29/29 passed** for save recovery, reload, offline shell, and PWA update lifecycle. |
| `./scripts/verify --profile=development` | Catalog/setup/format/lint/typecheck, canonical unit **1,187/1,187**, all balance lanes, build, and production audit passed. Root browser ran 803 tests: **779 passed, 24 failed**, then stopped at `root-browser-pwa`. The 22 fixed-deck failures identify `Open instrument gauges`; the remaining Build Lab and order-sensitive Hype/Fear failures were isolated below. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages -- --workers=1 --reporter=line` | Pages/offline lane **11/11 passed**. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-243-build-optimization.spec.ts --grep='personal record' --workers=1 --reporter=line` | **Failed in isolation**: existing Build Lab benchmark result rows `Thermal pressure` and `Net / window` are clipped after the Inspect header rail is added. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/hype-fear.spec.ts --grep='locked recognition keeps tool switching disabled' --workers=1 --reporter=line` | **1/1 passed in isolation**; its one canonical aggregate failure is order-sensitive and unrelated to this candidate. |

The canonical gate was run once, after executable verifier artifacts were
ready. It stopped before its own Pages step; the Pages lane was rerun
independently and passed. No production changes occurred after that gate.

## Requirement matrix

| Plan/decision requirement | Evidence | Result |
| --- | --- | --- |
| D-212 Stats first read: predicted/observed board, signed divergence, baseline/no-data, constraint/evidence/latest-cause facts | Candidate 2/2; independent 3/3; retained command-deck cases | Met for the first Stats page. |
| D-213 common `0–100 pts` scale and signed `Observed − predicted` delta without fabricated zero | Candidate 2/2; independent board assertions and screenshots | Met. |
| D-212/D-213 Research locked/open first read: one unlock card; project-led snapshot with visual team, progress, committed cost, blocker, and next action | Candidate 2/2; independent active/locked states at both portraits and large text; retained Research 3/3 | Met on the Research console. |
| D-212/D-213 Info/disclosure, exact values, existing pager routes, and focus/reload behavior | Candidate Info focus and Capture/reload; retained Research, command-deck, save/PWA lanes | Met except the inaccessible instrument disclosure below. |
| D-213/D-045 320/393 portrait fixed-deck boundary, 200% text, 44px controls, no clipping or gameplay scroll | Independent first-read lane passes; retained Round 123, 126, 128 and canonical root lane report clipped controls | **Not met; V-282-001 blocks acceptance.** |
| D-212/D-213 preserve exact Metrics, Build Lab, ledger, Details, and existing Inspect pager routes | Isolated Round 243 1/1 fails after header rail insertion; see V-282-002 | **Not met; V-282-002 blocks acceptance.** |
| Rule of Three: valid state, malformed/recovery boundary, reload/offline lifecycle | Independent 3/3; save unit 39/39; save/PWA 29/29; Pages 11/11 | Met for evaluated states, subject to the fixed-deck findings. |
| Startup, formatting, lint, typecheck, unit, deterministic balance, production build/audit | Canonical development gate passed all pre-browser steps; unit 1,187/1,187 | Met. |

## Findings

### V-282-001 — Instrument-gauge disclosure is clipped and not hit-testable

- Severity: High; blocks acceptance.
- Related requirements: D-213 technical gauges must remain available through an
  explicit Details disclosure; D-045 fixed portrait deck, no clipped controls,
  and 44px interaction boundary; `plan.md` §§20.2, 20.5, and 20.7.
- Expected: `Open instrument gauges` remains visible and pointer/keyboard
  reachable on Inspect → Metrics at 320×693 and 393×742, at normal and 200%
  text, while the gauge contents stay behind that disclosure.
- Actual: `src/ui/App.tsx` adds the disclosure after the Metrics comparison, but
  the fixed deck clips its summary below the bottom navigation. Retained
  geometry reports list `"Open instrument gauges"` in `clipped` for all four
  portrait/text combinations. Round 126 hit-testing reports the summary
  outside the deck and `elementFromPoint` resolves to the bottom nav or the
  app region instead of the summary.
- Exact reproduction:
  1. Start the repository with the pinned Playwright setup.
  2. Seed any sealed established save and dismiss Quick Start.
  3. Set viewport to `320×693` or `393×742`.
  4. Open `Inspect`, then the `Metrics` pager tab.
  5. Evaluate visible controls against `.bottom-nav` or run
     `tests/e2e/round-123-surface-sweep.spec.ts` and
     `tests/e2e/verifier-round-126-hit-testing.spec.ts`.
  6. Observe `Open instrument gauges` below/covered by the fixed navigation;
     repeat with `document.documentElement.style.fontSize = "32px"`.
- Concrete evidence: retained Round 123 **4/4 failures**, retained Round 126
  **4/4 failures**, retained Round 128 **4/4 failures**, and the canonical root
  lane's matching 22 failures. The screenshot
  `test-results/round-123-surface-sweep-su-84874-eep-320px-at-16px-root-text/test-failed-1.png`
  shows the Metrics table continuing to the fixed rail while the disclosure is
  absent below it.
- Blocks acceptance: yes.

### V-282-002 — Inspect priority rail clips existing Build Lab result rows

- Severity: High; blocks acceptance.
- Related requirements: D-212/D-213 exact existing pager routes and Details
  remain intact; D-045 fixed-deck/no-clipping contract; `plan.md` §§20.2,
  20.5, and 20.7.
- Expected: the persistent Stats priority rail can be added without pushing
  existing Inspect pager content below the fixed deck. Build Lab benchmark
  result rows, including `Thermal pressure` and `Net / window`, remain visible
  and hit-testable at 393×742.
- Actual: `InspectView` passes `InspectPriority` as the `SurfacePager`
  `headerAction`. The added header consumes the fixed deck budget. After a
  Build Lab benchmark is run and switched to Details, the result table rows
  `Thermal pressure` and `Net / window` extend below the clipping boundary and
  cannot be reached.
- Exact reproduction:
  1. Start the pinned Playwright app and use the sealed `buildState(243_101)`
     fixture from `tests/e2e/round-243-build-optimization.spec.ts`.
  2. Set viewport to `393×742`, open Inspect, and select the `Build Lab` page.
  3. Open `Compare builds and run a benchmark`, click `Rerun benchmark`, then
     select `DETAILS`.
  4. Run `tests/e2e/round-243-build-optimization.spec.ts --grep='personal record'`.
  5. Observe the reachability assertion fail with clipped `Thermal pressure`
     and `Net / window` rows.
- Concrete evidence: isolated Round 243 test fails with six clipped row labels
  (three repeated `Thermal pressure` and three repeated `Net / window` entries),
  and the canonical development lane reports the same failure. The candidate
  diff introduces `headerAction={<InspectPriority state={state} />}` in
  `InspectView`.
- Blocks acceptance: yes.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device touch/performance,
  battery/thermal measurements, hosted deployment, and the parked M7B
  commercial gate remain unavailable/outside the development profile under
  D-044.
- The candidate's claimed `audit:ux` screenshot atlas was not independently
  rerun; the independent Playwright probes and retained canonical geometry
  lanes were used instead.

## Residual risks

- The canonical root aggregate also recorded an order-sensitive Hype/Fear
  failure; its isolated rerun passed and it is not assigned to this candidate.
- The Vite bundle-size advisory remains informational.
- The two Stats/Research fixed-deck findings require production repair and a
  fresh independent Verifier round; this report is immutable and no production
  repair was attempted.
