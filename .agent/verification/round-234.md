# Verification Round 234 — Simultaneous goals, progress, and ETA

Candidate SHA: `c08f24fc4888608a003f1ee388e50889307af013`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly; the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status
  --json`, `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the
  applicable `plan.md` sections, complete decision entries through D-156, the
  verification catalog, Round 233, and the relevant implementation sources.
- Independent checklist: D-155/D-156 selection and pin reconciliation; no
  onboarding spoiler; engine-aligned Research and Job ETA; conditional
  personal funding ETA; truthful idle/paused/queued/setup labels; at most
  three cards; Info disclosure; 44px controls; 320/393 portrait geometry;
  200% text; reduced motion; malformed storage; reload/offline; and browser
  error/process cleanup.

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Vitest `4.1.12`, Playwright `1.61.1`.
- Playwright used the repository-local `.cache/ms-playwright` browsers and
  deterministic loopback ports. The first sandbox browser launch hit the
  documented `EPERM` loopback bind restriction; the escalated rerun passed.
- No production implementation files were modified by this verifier.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status --json` | Candidate matched exactly; status parsed; initial worktree clean. |
| `npm run validate:verification-catalog` | Passed before and after verifier artifacts. |
| `npx vitest run --coverage=false src/ui/simultaneousGoals.test.ts src/ui/personalGoals.test.ts src/ui/firstSessionPresentation.test.ts src/ui/openingRun.test.ts src/ui/progressionDisclosure.test.ts src/ui/economyDashboard.test.ts` | 39/39 passed. Implementation-authored evidence only; independently checked below. |
| `npm run typecheck -- --pretty false`; `npm run lint -- --max-warnings 0`; `npx prettier --check` on the changed seam and verifier artifacts | All passed. |
| `E2E_PORT=4314 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-234-simultaneous-goals.spec.ts --config=playwright.config.ts --workers=1` | 3/3 passed after the escalated loopback rerun: 320/393, reduced motion, keyboard Info/Pin, reload persistence, malformed pin, 200% text, essential-text containment, and no document horizontal overflow. |
| `npx vitest run --config .agent/verification/round-234-vitest.config.ts --coverage=false .agent/verification/round-234-pin-completion.test.ts` | Failed as expected against the candidate: a completed `READY NOW` personal target reconciles to `personal:module:adaptive-context` instead of `null`. |
| Independent `node --import tsx --input-type=module` Research ETA probe | Passed: with Jobs paused, Research rate was `0.0181101667` hours/elapsed second and the 4x goal reported `≈ 6s @4× · 26s sim`, `30% · 0.2 / 0.7h`. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-234-final ./scripts/verify --profile=development` | Catalog/setup/format/lint/typecheck/unit (1,036/1,036), balance, build, and production audit passed. Root browser/PWA lane ran 596 tests: 595 passed and one historical `tests/e2e/verifier-round-035.spec.ts` test failed; the command stopped there. |
| `E2E_PORT=4315 ... npm run test:e2e -- tests/e2e/verifier-round-035.spec.ts --workers=1` | 2/2 passed on isolated rerun, indicating a suite-order/flaky baseline failure rather than a reproduced candidate-specific save defect. |
| `E2E_PORT=4316 ... npm run test:e2e:pages -- --workers=1` | 2/2 Pages/offline tests passed. |
| `git diff --check`; process cleanup check | Passed; no verifier-started Playwright/Vite process remained. |

## Requirement matrix

| Applicable requirement | Evidence | Result |
| --- | --- | --- |
| D-155: Build adds an at-a-glance rail of at most three live goals, hidden during onboarding, with stable candidate order and no new route/command/save field | `src/ui/simultaneousGoals.tsx`; focused Round 234 browser lane; canonical root/first-session regression coverage | Met for normal/onboarding presentation. |
| D-155: malformed, stale, owned, or completed pins are ignored/reconciled; pin is UI-only | Candidate 3/3 browser lane covers malformed/raw pin, valid pin, reload, and reduced motion. Independent verifier test covers the completed boundary and fails. | **Not met: completed personal pin remains live.** |
| D-155/D-156: numeric ETA only for active estimable work; idle/paused/queued/setup/evidence/evening states remain truthful | `src/ui/simultaneousGoals.tsx`; focused unit lane; independent Research probe; Round 234 browser lane | Active ETA and boundary labels observed; completed-pin failure remains unresolved. |
| D-156: Research ETA uses the Worker helper and continues while Jobs are paused; Job ETA uses locked quote, 0.78x parallel factor, setup blocking, and selected speed | `researchProgressHoursForElapsedSeconds` source inspection; independent Research probe; focused unit lane; browser Info disclosure | Met by tested candidate behavior. |
| D-156: personal/investment ETA remains conditional on current queue and never reserves future work | `personalGoals.ts`, focused unit lane, compact Info copy in browser lane | Met by observed copy and source behavior. |
| D-155/D-156 geometry: three cards, short visible titles/full Info names, no essential ellipsis, 44px controls, fixed 320/393 deck at normal and 200% text | Round 234 browser lane 3/3; inspected screenshots; retained canonical geometry lanes | Met for exercised states. |
| Plan §§20 and 27: progressive disclosure, reduced motion, keyboard/touch, save/reload/offline and browser startup/error cleanup | Round 234 browser lane; Pages 2/2; canonical pre-root checks; isolated historical rerun; process check | Met for the candidate lane. The canonical development command still has one unrelated suite-level historical failure. |
| Canonical repository verification | `.cache/verification/round-234-final/summary.txt` | Not green: root browser/PWA stopped at 595/596. |

## Rule-of-Three evidence

1. **Normal valid state:** the independent/focused browser matrix showed three
   distinct goals at 320px and 393px, with compact progress, ETA, Info, pin,
   reload persistence, reduced motion, and no horizontal overflow.
2. **Closest malformed/recovery boundary:** malformed `future-page` and raw
   `personal` pins were ignored and removed by the UI; paused/setup/idle ETA
   labels were covered by the focused unit seam. The completed personal pin
   boundary is the unresolved failure below.
3. **Lifecycle neighbor:** valid pin survives reload; Pages/offline 2/2 pass;
   the full root browser lane exercised retained save/PWA suites, with one
   isolated historical stale-checkpoint test failing in suite order and
   passing when rerun alone.

## Findings

### V-234-001 — Completed personal goal retains its pin

- Severity: High; blocks acceptance.
- Related requirement: D-155 selection/persistence boundary and D-156 pin
  boundary; Plan §§20 and 27 presentation/lifecycle contract.
- Expected behavior: once a personal goal reaches its terminal `READY NOW`
  state, the completed goal is reconciled, its versioned UI pin is cleared,
  and the completed state is not presented as a pinned live objective.
- Actual behavior: with `money = 8` and personal target
  `module:adaptive-context`, `selectSimultaneousGoals` returns a personal
  goal with `complete: true`, `etaLabel: "READY NOW"`, and `pinned: true`;
  `reconcileSimultaneousGoalPin` returns
  `personal:module:adaptive-context` instead of clearing it. App-level
  persistence therefore retains the stale pin across reload.
- Exact reproduction: run
  `npx vitest run --config .agent/verification/round-234-vitest.config.ts --coverage=false .agent/verification/round-234-pin-completion.test.ts`.
  The independent test fails at line 28 with expected `null` and received
  `personal:module:adaptive-context`.
- Concrete source evidence: `personalGoalCard` marks `option.ready` as
  `complete`, while `reconcileSimultaneousGoalPin` only checks whether a
  pinned goal remains in the selected list and never rejects `goal.complete`.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance, and the
  parked full-release M7B commercial gate were not run under the development
  profile.
- The canonical root lane's one historical stale-checkpoint failure was not
  rerun as a full 596-test suite after the isolated 2/2 pass; it remains a
  suite-level evidence risk, although it is independent of the completed-pin
  finding.

## Residual risks

- The completed-pin defect is presentation-only and does not mutate the
  simulation save, but it violates the explicit pin lifecycle contract and can
  keep a finished financial objective foregrounded after reload.
- The root browser suite has an intermittent/order-sensitive Round 35 stale
  recovery assertion; keep its isolated pass and full-suite failure visible
  until the retained lane is stabilized.

