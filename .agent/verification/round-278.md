# Verification Round 278 — Build and Jobs visual simplification closure

Candidate SHA: `745c08744f5b10b75a67dbf1c7dccd3af09c114b`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes; it matched the
  supplied candidate exactly and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the verification
  catalog, the complete `plan.md`, the complete decisions log, the candidate
  handoff, and the relevant immutable Build/Jobs reports through Round 277.
- Independent checklist: D-204 economy/action/build boundaries; D-205 fixed
  Details and restored records; D-206 containment and Jobs comparison; D-207
  rail, hit-testing, and 200% workload identity; D-208 portrait budgets,
  normal/large layout modes, startup guidance, and compact labels; 320/393
  portrait behavior; 44px controls; reload/offline; engine/economy/build/PWA
  regression; startup and cleanup.
- Candidate source diff was limited to the expected Build/Jobs presentation
  seam (`src/ui/App.tsx`, `src/ui/styles.css`) plus decision, handoff, UX
  evidence, and E2E evidence files. No engine, Worker, accounting, schema, or
  navigation implementation change was present.

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`; macOS arm64.
- Node `v26.8.1`; npm `11.19.0`; Vitest `4.1.12`; Playwright `1.61.1`.
- `./scripts/setup` passed and used the repository-local ignored browser cache.
- Unprivileged loopback launch returned `EPERM`; the documented scoped
  loopback reruns used the pinned Chromium cache. Verifier-started servers and
  browser contexts exited after each lane.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short`; `./scripts/agent-status` | Candidate SHA matched; clean before verifier edits; status parsed successfully and identified Round 277 as the latest unresolved FAIL. |
| `./scripts/setup`; `npm run typecheck`; `npm run lint`; `npx prettier --check tests/e2e/verifier-round-278-build-jobs.spec.ts` | Setup, typecheck, lint, and final formatting passed. The verifier probe was formatted before the final gate. |
| `E2E_PORT=5963 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/command-deck.spec.ts tests/e2e/first-session.spec.ts tests/e2e/phase-3-density.spec.ts tests/e2e/round-015-expansion.spec.ts tests/e2e/round-136-visual-art.spec.ts --grep 'stage details replace\\|first-session rail remains usable\\|Phase 3 density stays reachable\\|Phase 3 placement tray remains cancellable\\|Phase 3 explicit placement\\|round 015 task market and workstation expansion\\|Build uses the local workshop illustration' --workers=1 --reporter=line` | **15/15 passed**. Retained Build pointer, placement, portrait, and visual-art reproduction lane. |
| `E2E_PORT=5966 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-278-build-jobs.spec.ts --workers=1 --reporter=line` | **3/3 passed**. Independent probes covered startup Quick Start hit-testing, normal 393 flex presentation, compact 320/393 large-text rail containment, full workload identity, exact `$0.065/job`, and `Clear (0)`. An earlier verifier-only run had one invalid expectation for an onboarding-only Compare control in an established seed; the assertion was removed and the final probe passed without a production change. |
| `./scripts/verify --profile=development` | **Passed**: catalog/setup/format/lint/typecheck; canonical unit **1,187/1,187**; all deterministic balance lanes; production build; `npm audit --omit=dev --audit-level=high`; root browser/PWA **785/785**; Pages/offline **11/11**. The development profile explicitly records the parked M7B commercial gate as blocked under D-044. |

## Requirement matrix

| Plan/decision requirement | Evidence | Result |
| --- | --- | --- |
| D-204 / §§20.2, 20.5: compact Build objective/bottleneck, ordered rail, selected Jobs workload, exact baseline cost, and Queue 1 primary action | Retained 15-test reproduction; candidate Round 277 evidence 3/3 in the canonical lane; Round 275 fresh Jobs assertions; independent Round 278 probe; root browser | Met |
| D-204: Queue 10 remains secondary; Pause/Resume/Clear preserve commands and 44px action geometry | Jobs portrait, settlement-density, action-geometry, and compact-surface suites; canonical root browser | Met |
| D-205: Build Details is a fixed contextual surface with reachable Remove/Place actions; restored performance records remain visible | Retained pointer lane 15/15; Round 241 history tests; Round 275/276 repair lanes; canonical root browser | Met |
| D-206: rail containment, pinned actions, and visual Compare disclosure retain full accessible labels | Retained command-deck/Phase 3/expansion/visual-art lane; compact-surfaces and Jobs comparison lanes; canonical root browser | Met |
| D-207: one horizontal Build rail, no nested vertical owner, full `Interactive Chat` DOM identity, visual `Chat` at 200% | Round 277 evidence 3/3; Round 278 3/3; canonical round-138, round-217, round-232, and round-250 probes | Met |
| D-208: 320px 105px rail, normal 393px flex cards, large-text compact fallback, non-modal startup guide, and exact compact Jobs labels | Independent Round 278 3/3; canonical round-234, verifier-round-021, verifier-round-069, verifier-round-138, and UX modal suites | Met |
| Portrait/lifecycle contract: 320 and 393 CSS pixels, normal and 200% text, touch/keyboard, reload/offline, fixed-nav clearance, and no document/nested vertical scroll | Round 278 probe; retained 15-test seam lane; canonical root browser **785/785** and Pages/offline **11/11** | Met |
| Engine, Worker, accounting, deterministic balance, persistence, installation/startup, build, and PWA regression boundaries remain intact | Unit **1,187/1,187**; all balance lanes; build; production audit; setup; root PWA and Pages/offline suites | Met |

## Findings

No unresolved implementation findings. The previously active Build/Jobs groups
V-274-001..V-274-005, V-276-001..V-276-003, and V-277-001..V-277-004 were
retested through their retained probes and the independent Round 278 seam
checks; the canonical lane passed every applicable case. They are routed as
resolved by this report.

## Unverified areas

WebKit, native VoiceOver/TalkBack, physical-device touch/performance, battery/
thermal measurements, and the parked M7B commercial gate remain outside the
development profile under D-044. Manual visual/contrast review was not used as
a substitute for reproducible browser evidence.

## Residual risks

- The production bundle retains the existing large-chunk advisory from Vite.
- This report closes the Build/Jobs groups evaluated here; unrelated historical
  active groups outside this seam remain cataloged and were not relabeled.
- The final canonical gate ran before this immutable report and routing update
  were written. No production or executable verifier change occurred after
  that gate; the report records the exact gate result rather than rerunning it.
