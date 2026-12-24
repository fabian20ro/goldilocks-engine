# Verification Round 218 — fixed-deck compaction for animated pipeline and upgrade impact

Candidate SHA: `9bc18dbb048173012f4758813ef8dbdb861d4134`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier changes. It matched the supplied
  candidate and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status
  --json`, `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the
  catalog, the full `plan.md`, complete `.agent/DECISIONS.md`, the accepted
  Round 216 report, and the unresolved Round 217 report.
- The checklist covers D-133 animated flow, truthful same-workload upgrade
  impact, purchase-versus-install separation, D-134 fixed-deck compaction,
  44px controls, portrait text scaling, reload/reduced-motion lifecycle, and
  the retained M7C density contract.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Playwright `1.61.1`.
- Playwright used the repository-local `.cache/ms-playwright` browsers and
  deterministic loopback ports. Browser servers were cleaned up by Playwright.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status --json` | Candidate matched exactly, initial worktree clean, status parsed successfully. |
| `npm run typecheck` | Passed. |
| `npm run lint -- --max-warnings 0` | Passed. |
| `npx prettier --check src/ui/styles.css tests/e2e/round-218-fixed-deck.spec.ts` | Passed. |
| `npx vitest run --coverage=false src/ui/pipelineExperience.test.ts src/ui/progressFeedback.test.ts` | 8 tests passed. |
| `E2E_PORT=4210 ... npx playwright test tests/e2e/round-217-pipeline-impact.spec.ts tests/e2e/verifier-round-217-adversarial.spec.ts tests/e2e/round-218-fixed-deck.spec.ts` | 9 tests passed. |
| `E2E_PORT=4211 ... npx playwright test tests/e2e/compact-surfaces.spec.ts tests/e2e/verifier-round-126-hit-testing.spec.ts tests/e2e/round-123-surface-sweep.spec.ts` | 20 passed, 3 failed. The failures were reproducible undersized `More signals` summaries at Upgrades 393px normal/large text and one hit-test timeout. |
| `E2E_PORT=4212 ... npm run test:e2e:pages -- --reporter=line` | Pages/offline 2/2 passed. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-218-final ./scripts/verify --profile=development` | Static, unit, balance, build, and audit passed. Root browser/PWA stopped with 504 passed and 11 failed, so the development gate failed before its Pages sublane. |

The independent candidate lane proves the new flow and impact behavior in the
focused scenarios. The retained root browser lane exposes failures outside the
focused seed and viewport combinations. These failures are deterministic and
violate the existing fixed-deck contract.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-133 flow follows active progress, ordered stages, pause, failure origin, and reduced motion | Focused Round 217 pipeline probes passed 5 relevant cases, including paused and failed states. | Met in focused cases. |
| D-133 impact uses the same workload and shows truthful before/after metrics | Focused unit and browser tests passed, including purchase-versus-install separation. | Met in focused cases. |
| D-134 impact controls remain readable and actionable at 320/393px and 200% text | Round 123, Round 122, and Round 123 independent probes found 28px `More signals` summaries at 393px normal and large text. | Failed. |
| D-134 flow and module rail stay inside the fixed command deck across portrait, large-text, reload, and desktop lifecycle | Round 130 desktop Build, Round 136 reduced-motion, Round 137 reload/pause, and Round 138 stage probes failed with clipped controls or 9px vertical overflow. | Failed. |
| Purchase remains ownership-only until placement/equip | Focused purchase-to-placement test passed. | Met in focused case, with broader fixed-deck actionability blocked by the failures below. |
| Existing navigation, save, offline, and PWA boundaries | Pages/offline 2/2 passed. The root lane reached retained save/navigation/PWA checks but stopped after 11 fixed-deck failures. | Partially verified. |
| Reproducible setup and canonical checks | Catalog, setup, format, lint, typecheck, 1001 unit tests, all balance lanes, build, and production audit passed. | Met, with browser gate failure. |
| Parked M7B WebKit/native/performance gate | Development profile keeps this gate parked under D-044. | Unverified by design. |

## Findings

### V-218-001 — Major — `More signals` disclosure is an undersized interactive target

- Related requirement: D-134 text boundary, M7C-DENSITY-001, and plan §§20.4,
  20.6, and 27.
- Expected behavior: Every visible interactive control remains at least 44 CSS
  pixels in the fixed command deck at normal and 200% text. Secondary impact
  details may be compact in content, while their disclosure target remains a
  full hit area.
- Actual behavior: On Upgrades page 4 at 393px, the two visible `More signals`
  summaries measure 28px high at both 16px and 32px root text. The candidate
  CSS explicitly applies a 20px minimum and compact line-height to
  `.upgrade-impact-details summary`, and the retained probes report both
  summaries in their undersized-control lists.
- Reproduction: run
  `E2E_PORT=4211 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-123-surface-sweep.spec.ts --config=playwright.config.ts --reporter=line`.
  The canonical reproductions are `tests/e2e/verifier-round-122-adversarial.spec.ts`
  and `tests/e2e/verifier-round-123-independent.spec.ts` at 393px.
- Evidence: `.cache/verification/round-218-final/root-browser-pwa.log`,
  `test-results/round-123-surface-sweep-su-7e41e-eep-393px-at-16px-root-text/`,
  `test-results/verifier-round-122-adversa-d1451-ble-at-32px-root-text-393px/`,
  and `src/ui/styles.css` around the Round 218 `.upgrade-impact-details`
  summary rules.
- Blocks acceptance: yes.

### V-218-002 — Major — animated flow still breaks the fixed Build deck in retained states

- Related requirement: D-133 flow boundary, D-134 Build boundary,
  M7C-DENSITY-001, and plan §§20, 20.4, and 27.
- Expected behavior: Adding the presentation-only flow preserves the complete
  Build rail and every visible module or stage target above fixed navigation at
  both portrait widths, 200% text, reduced motion, reload/resume, and the
  existing desktop Build presentation.
- Actual behavior: The retained desktop Build probe measures a maximum module
  bottom of `908.671875px` against navigation top `826.21875px`. At 320px and
  393px reduced-motion large-text states, module cards and bypass-stage
  controls are clipped under navigation. The stage expansion recovery probe
  reports `overflowY=9` at 320px after reload. The candidate reserves
  `13.5rem` for the whole panel only in a narrow media block. At 32px root text
  that budget itself scales to 432px, and the desktop layout has no equivalent
  budget for the new flow band.
- Reproduction: run the canonical development gate and inspect the failed
  `round-130-visual.spec.ts`, `verifier-round-136-independent.spec.ts`,
  `verifier-round-137-adversarial.spec.ts`, and
  `verifier-round-138-adversarial.spec.ts` cases. The root evidence is in
  `.cache/verification/round-218-final/root-browser-pwa.log`.
- Evidence: `tests/e2e/round-130-visual.spec.ts`,
  `tests/e2e/verifier-round-136-independent.spec.ts`,
  `tests/e2e/verifier-round-137-adversarial.spec.ts`,
  `tests/e2e/verifier-round-138-adversarial.spec.ts`, and the candidate
  `PipelineFlow` insertion in `src/ui/App.tsx` plus fixed-deck rules in
  `src/ui/styles.css`.
- Blocks acceptance: yes.

## Rule-of-Three evidence

1. **Normal:** Focused active flow, impact preview, purchase transition, and
   compact fixed-deck cases passed at 320/393px.
2. **Boundary:** 200% text and 44px target probes found the `More signals`
   summaries at 28px and exposed the rem-scaled panel budget.
3. **Lifecycle/cross-feature:** Reduced-motion, reload/pause, expanded stage,
   and desktop Build probes found controls below navigation or a non-zero
   vertical overflow.

## Unverified areas

- The canonical root lane stopped before its integrated Pages/offline step due
  to the 11 browser failures. The same Pages/offline suite was run separately
  and passed 2/2.
- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked full-release
  M7B gate remain outside the development profile under D-044.

## Residual risks

- One focused hit-test invocation had a timeout while trying a Jobs section tab
  during a long all-control trial. The complete root lane passed its retained
  hit-testing cases, so this is not reported as a separate candidate finding.
- The existing large Vite chunk advisory remains non-blocking. No production
  dependency vulnerability was reported by the canonical audit.
