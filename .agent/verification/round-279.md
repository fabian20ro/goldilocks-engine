# Verification Round 279 — Career and Upgrades visual simplification

Candidate SHA: `ebc97e38870ff03c3497b41cf394c836975ad8cf`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly, and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the verification
  catalog, the complete `plan.md`, the complete decisions log, and the
  relevant immutable presentation reports through Round 278.
- Independent checklist: D-209 Career and Upgrades visual, decision-strip,
  disclosure, responsive, compact-closure, and Rig Store budget contracts;
  plan §§20.2–20.5 and Phase 2/3 visual-density gates; 320/393 portrait
  behavior; 44px actions; 200% text; reduced motion; keyboard/pointer;
  draft lifecycle; reload/offline/PWA; startup/build and cross-screen
  regression boundaries.
- Candidate production diff was limited to the authorized Career/Upgrades
  presentation seam in `src/ui/App.tsx` and `src/ui/styles.css`; no engine,
  Worker, accounting, quote, navigation, schema, or other destination
  implementation change was present.

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`; macOS arm64.
- Node `v26.8.1`; npm `11.19.0`; Vitest `4.1.12`; Playwright `1.61.1`.
- `./scripts/setup` ran as part of the canonical gate and used the ignored
  repository-local `.cache/ms-playwright` browser cache.
- An unprivileged Playwright launch hit the host loopback `EPERM` policy before
  startup. The same pinned commands were rerun with the scoped loopback
  approval path; the server, browser contexts, and preview processes cleaned
  up after each completed lane.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short`; `./scripts/agent-status --json` | Candidate SHA matched the supplied SHA; worktree was clean before verifier edits; live status parsed successfully. |
| `npm run typecheck`; `npm run lint -- --no-warn-ignored`; `npx prettier --check src/ui/App.tsx src/ui/styles.css tests/e2e/verifier-round-279-career-upgrades.spec.ts`; focused Vitest (`commandDeck`, `careerView`, `uxGuardrails`) | Typecheck, lint, formatting, and **17/17** focused unit tests passed. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-279-career-upgrades-visual.spec.ts --workers=1 --reporter=line` | Candidate-authored screenshot/geometry lane **2/2 passed** at 320/393 and normal/200% text, including progressed Career and goal context. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-279-career-upgrades.spec.ts --workers=1 --reporter=line` | Independent verifier lane **2/2 passed**. It covered Career draft retention across tab changes, Details Escape/focus return, topmost Details hit-testing, disabled purchase truth, decision-strip fields, 44px geometry, fixed-nav clearance, no nested vertical scroll owner, and no document horizontal overflow at 320/393 and 200% text. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-238-breakpoints.spec.ts tests/e2e/round-148-upgrades-focus-deck.spec.ts tests/e2e/career-hierarchy.spec.ts tests/e2e/verifier-round-278-build-jobs.spec.ts tests/e2e/ux-modal-contract.spec.ts tests/e2e/navigation-affordance.spec.ts --workers=1 --reporter=line` | Retained Career, Upgrades, Rig Store, Build/Jobs, modal, and navigation seam **21/21 passed**. |
| `npm run test:save-stability`; `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/save-stability.spec.ts tests/e2e/pwa-update.spec.ts --workers=1 --reporter=line` | Save fixtures/recovery **39/39** and PWA/save browser lifecycle **29/29** passed. |
| `./scripts/verify --profile=development` | **Passed** catalog/setup/format/lint/typecheck; canonical unit **1,187/1,187**; all deterministic balance lanes; production build; production audit; root browser/PWA **789/789**; Pages/offline **11/11**. Development explicitly recorded `m7b-commercial-gate=blocked (parked under D-044)`. |
| `git diff --check` | Passed. |

## Requirement matrix

| Plan/decision requirement | Evidence | Result |
| --- | --- | --- |
| D-209 / Career visual boundary: distinct route glyph accents, visible finite 4.00h budget, scheduled hours, and singular Run action; descriptions remain disclosed | Candidate visual lane; independent verifier lane; retained Career hierarchy and canonical root browser | Met |
| D-209 / Career compact closure: closed Details stays compact, opened Details returns complete route/economic/evidence information, Escape restores origin focus | Independent verifier lane at 320/393; retained Career Details and Round 273 focus probes; canonical root browser | Met |
| D-209 / Upgrade decision boundary: every card exposes exact price, current cash, funded/owned/deficit state, primary impact delta, and ROI status without changing commands or costs | Candidate visual lane; independent verifier strip assertions; retained Upgrade comparison, breakpoint, purchase, and focus-deck suites; canonical root browser | Met |
| D-209 / Disclosure boundary: visually shortened pager names retain full accessible labels and Details/Info routes; 200% comparison remains first read and complete impact remains disclosed | Candidate visual lane; independent Details open/Escape recovery; retained command-deck and Upgrade suites; Pages/offline lane | Met |
| D-209 / Responsive and Rig Store budgets: bounded cards at 320/393, 44px actions, no horizontal document overflow, Rig Store threshold glance retained at 320px and full explanation in Details | Independent geometry lane; Round 238 breakpoints; Round 148 focus deck; canonical root browser and Pages | Met |
| Plan §§20.2–20.5 and Phase 2/3: primary actions remain reachable, progressive disclosure preserves exact live values, no nested vertical scroll trap, keyboard/pointer paths remain equivalent | Independent geometry/focus lane; retained UX, density, Career, Build/Jobs, and navigation lanes; canonical root browser **789/789** | Met |
| Lifecycle/regression boundaries: session draft, reload/offline, save recovery, PWA startup/update, reduced motion, build, deterministic economy, and installation | Independent session-draft lane; save/PWA suites; canonical setup, build, balances, root/PWA, and Pages/offline lanes | Met |

## Findings

No unresolved implementation findings.

## Unverified areas

WebKit, native VoiceOver/TalkBack, physical-device touch/performance,
battery/thermal measurements, and the parked M7B commercial gate remain
outside the development profile under D-044. Manual visual/contrast review
was not used as a substitute for reproducible browser evidence.

## Residual risks

- The production bundle retains the existing Vite large-chunk advisory.
- This report closes the Career/Upgrades presentation seam evaluated here;
  unrelated historical active groups remain cataloged and were not relabeled.
- The final canonical gate ran before this immutable report was written. No
  production or executable verifier change occurred after that gate; the report
  records its exact result rather than rerunning it.
