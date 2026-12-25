# Verification Round 231 — Live Economy Dashboard + Upgrade ROI

Candidate SHA: `9dd33233146758622cf5f25a57ca71dca69fa099`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly; the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status
  --json`, `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the
  verification catalog, the complete `plan.md`, `.agent/DECISIONS.md`, and the
  applicable immutable rounds through Round 230.
- The checklist covers D-153/D-154 settlement filtering and accounting, the
  half-open 1× elapsed interval, switchable Net/hour/Deliveries/minute/
  Success-rate metrics, sparkline source, quote-bounded ROI/payback, invalid
  and guaranteed-failure safeguards, 320/393 portrait fixed-deck geometry,
  200% text, reload/offline lifecycle, and existing Jobs action reachability.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Playwright `1.61.1`.
- Repository-local Playwright browsers at `.cache/ms-playwright`.
- Loopback and TypeScript IPC permissions required escalation; all focused
  browser processes exited cleanly.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status --json` | Candidate matched exactly; status parsed successfully; initial worktree clean. |
| `npx vitest run --coverage=false src/ui/economyDashboard.test.ts` | 5/5 implementation tests passed before verifier additions; 6/6 after the independent adversarial test was added. |
| `npm run typecheck -- --pretty false` | Passed. |
| `npm run lint -- --max-warnings 0` | Passed after the verifier test's type-import correction. |
| `E2E_PORT=4173 ... npm run test:e2e -- tests/e2e/round-231-economy.spec.ts` | 10/10 passed at 320/393px and 100%/200% text. |
| `E2E_PORT=4175 ... npx playwright test tests/e2e/verifier-round-231-adversarial.spec.ts` | 1/1 passed; Info accounting stayed in viewport, exact fields remained visible, no horizontal/document overflow or browser errors, and ROI details/actions stayed reachable at 320px/200%. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-231-final ./scripts/verify --profile=development` | Stopped at lint because the newly added verifier test used a forbidden inline `import()` type annotation. The verifier test was corrected; no candidate production file changed. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-231-final-2 ./scripts/verify --profile=development` | Catalog/setup/format/lint/typecheck passed; 1,025 unit tests passed; all balance lanes passed including 20,001 upgrade seeds; build and production audit passed with 0 vulnerabilities; root browser/PWA lane failed 42 of 570 tests (528 passed). |
| `E2E_PORT=4176 ... npx playwright test tests/e2e/jobs-portrait-margin.spec.ts tests/e2e/verifier-round-134-independent.spec.ts` | Reproduced the candidate defect in isolation: 2/8 portrait-margin tests passed, 6/8 fixed-deck tests failed at 320/393px and 100%/200% text. |
| `git diff --check`; `npm run validate:verification-catalog` | Passed after report/catalog authoring. |

## Requirement matrix

| Applicable requirement | Evidence | Result |
| --- | --- | --- |
| Dashboard reads only structured success/failure settlements and separates full configured cost, paid cost, economic net, and cash change | Unit tests, source inspection, focused Round 231 E2E, verifier-owned malformed/capital/routing/nonfinite/negative probe | Met. |
| Rates use the D-154 half-open interval with one-times elapsed hours; single/same-tick history has no rate | Unit tests cover baseline exclusion, one result, same-tick results, and equal elapsed-hour ROI math | Met. |
| Dashboard offers switchable Net/hour, Deliveries/minute, Success-rate values, sparkline, Info disclosure, and persistence/reload | Round 231 E2E 10/10 at 320/393 and normal/200%; verifier-owned Info lifecycle probe | Met on changed surface. |
| ROI uses active/queued locked quote or current queue quote and engine offer math; payback is withheld for invalid, loss-making, no-uplift, and guaranteed-failure projections | Unit tests and Round 231 Compare/ROI E2E; locked quote and failure boundaries exercised | Met on changed surface. |
| Jobs fixed command deck retains Queue/Pause/Clear reachability above the bottom navigation at 320/393px and 200% text | Canonical root browser 42 failures; isolated retained probes measured Queue/Pause/Clear below or behind nav. | **Not met; V-231-001 blocks acceptance.** |
| Existing compact portrait, reload/offline, reduced-motion, and no-overflow regression boundary remains intact | Canonical root browser retained suites fail across fixed-deck and Jobs portrait lanes; focused new dashboard probe alone cannot substitute for them. | **Not met for the candidate.** |

## Rule-of-Three evidence

1. **Normal valid state:** Round 231's changed-surface browser lane renders the
   dashboard and ROI at both supported portrait widths, switches metrics, opens
   Info, reloads, and keeps positive pre-affordability ROI visible.
2. **Closest adversarial boundary:** The verifier-owned 320px/200% probe keeps
   exact accounting and ROI actions inside the viewport with no overflow or
   console errors; the retained fixed-deck probe independently finds the
   neighboring Queue/Pause/Clear actions outside the navigation budget.
3. **Lifecycle/cross-feature neighbor:** After reload and post-settlement
   state, the retained Round 134 probe reproduces Queue/Pause/Clear failures at
   320/393px and both text scales, confirming a persistent deck-budget
   regression rather than a one-time dashboard interaction issue.

## Findings

### V-231-001 — Major — Jobs dashboard breaks the fixed command-deck budget

- **Related plan requirement:** Portrait UI, progressive disclosure, 44px
  action reachability, and no-scroll/fixed-deck requirements in `plan.md`
  §§20, 20.2, 20.4, 20.6, and 27; D-153/D-154 compatibility boundary;
  M7C-DENSITY-001.
- **Expected behavior:** Adding the live economy dashboard must preserve the
  existing Jobs Queue/Pause/Clear composition and navigation reserve at 320px
  and 393px, at normal and 200% text, after normal settlement and reload.
- **Actual behavior:** The candidate's `.jobs-metric-strip` occupies a new
  fixed 48px band (64px at large text) while the existing Jobs action deck is
  not re-budgeted. The retained portrait probe reports queue clearance `-45.06`
  px at 320px/200% and `3.94` px at 393px/200% where at least 8px is required.
  The independent post-settlement probe reports Queue/Pause/Clear bottom edges
  outside or behind the bottom navigation: at 320px/16px Queue 1 and Queue 10
  end at `664.28` against nav top `619.22`, while Pause/Clear end at `710.28`;
  the same pattern occurs at 320px/32px and 393px at both text scales.
- **Reproduction:**
  `E2E_PORT=4176 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright
  test tests/e2e/jobs-portrait-margin.spec.ts
  tests/e2e/verifier-round-134-independent.spec.ts --config=playwright.config.ts
  --reporter=line`.
- **Concrete evidence:** The command reports 6/8 failures. The canonical
  development gate independently reports 42/570 root-browser failures,
  including `command-deck.spec.ts`, `compact-surfaces.spec.ts`,
  `jobs-portrait-margin.spec.ts`, `round-123-surface-sweep.spec.ts`,
  `round-133-minimal-info.spec.ts`, `verifier-round-122-adversarial.spec.ts`,
  `verifier-round-123-independent.spec.ts`, `verifier-round-126-hit-testing.spec.ts`,
  `verifier-round-128-independent.spec.ts`, `verifier-round-134-independent.spec.ts`,
  `verifier-round-217-adversarial.spec.ts`, `verifier-round-222-adversarial.spec.ts`,
  and `verifier-round-223-adversarial.spec.ts`. The failures are the existing
  fixed-deck/nav assertions, not a missing dashboard selector.
- **Blocks acceptance:** Yes.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, and the parked full-release M7B gate remain
  outside the development profile under D-044.
- The candidate's new dashboard/ROI focused lane passes, but the complete
  browser acceptance lane cannot be considered complete while the fixed-deck
  regression remains.

## Residual risks

- A production layout repair must preserve the dashboard's visible metrics and
  Info disclosure while reclaiming the previous Jobs deck budget; hiding Queue,
  Pause, or Clear would not resolve the requirement.
- The existing Vite chunk-size advisory remains non-blocking.
