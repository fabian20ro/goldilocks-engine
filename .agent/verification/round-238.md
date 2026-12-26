# Verification Round 238 — discrete breakpoint previews and unlock anticipation

Candidate SHA: `1a1b4268b44001cb2033c55bc58a45e3d765b205`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly, and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the verification
  catalog, the full `plan.md`, complete `.agent/DECISIONS.md`, `.agent/HANDOFF.md`,
  D-132, D-133, D-135, D-153, D-154, and D-160, plus immutable rounds 233–237.
- Independent checklist: D-160 real-engine memory and capability thresholds,
  before-purchase preview purity, ownership versus activation, exact
  prerequisites, downgrade/reload behavior, D-153/D-154 ROI containment,
  fixed-deck/no-scroll behavior at 320/393 and 200% text, reduced motion,
  keyboard/touch, browser errors, startup, and process cleanup.
- No production implementation file was modified by this verifier. The only
  verifier-owned changes are this immutable report and catalog entries.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Vitest `4.1.12`, Playwright `1.61.1`.
- Playwright used the repository-local `.cache/ms-playwright` browser. The
  first unprivileged loopback launch was denied with `EPERM`, then the same
  pinned commands were rerun with scoped local-process permission.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | Exact candidate matched; status parsed successfully; initial worktree clean. |
| `npm run typecheck -- --pretty false`; `npm run lint -- --max-warnings 0` | Passed. |
| `npx vitest run --coverage=false src/ui/breakpointPreview.test.ts src/ui/pipelineExperience.test.ts src/ui/economyDashboard.test.ts` | 3 files, 14/14 passed. |
| `E2E_PORT=4179 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-238-breakpoints.spec.ts --workers=1` | 6/6 passed. Covers near and exact memory thresholds, expansion unlock preview, Compare details, purchase/equip/queue/downgrade/reload, 320/393 portraits, and 200% text. |
| `npm run test:canonical-unit` | 148 files, 1,042/1,042 tests passed. |
| `npm run build` | Passed. Vite emitted the existing large-chunk advisory. |
| `npm run balance` | Started with the numeric prototype and first-session balance passing. The command was interrupted during `balance:upgrades` after prolonged silent execution. No balance result is claimed. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-238-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5390 ./scripts/verify --profile=development` | **Stopped at format**. Catalog and setup passed. `prettier --check .` failed on `.agent/HANDOFF.md`, so canonical browser and remaining lanes were not reached. |
| `E2E_PORT=5394 npm run test:e2e -- --config=playwright.config.ts --workers=1 --reporter=line` | 592/603 passed. Six reproducible candidate-layout failures and five unrelated retained failures are recorded below. |
| `E2E_PORT=5395 npm run test:e2e -- tests/e2e/round-233-economy-layout.spec.ts --workers=1 --reporter=line` | 7/8 passed. The 393/16 ROI geometry test reproduced V-238-002 in isolation. |
| `npm run validate:verification-catalog`; `npx prettier --check .agent/verification/catalog.json .agent/verification/round-238.md` | Catalog valid after report registration; verifier artifacts formatted. |

The complete root browser run's six candidate failures are the two distinct
layout defects below, repeated by the retained adversarial geometry probes. The
other five failures were the retained Hype/Fear, relationship, research-team,
stale-checkpoint, and Career-specialization tests. They do not exercise files
changed by this candidate and are listed as residual baseline noise rather than
new findings.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-160: real Long Document memory breakpoint, current/projected gap, no false profitable claim, and missing-model guard | Candidate source inspection; focused unit 5/5 within 14/14; focused browser 6/6; source uses existing `estimateWorkloadOffer` and memory gate | Met in the exercised preview states. |
| D-160: capability unlock preview uses `workloadUnlockProgress`, keeps numeric requirements visible, and separates ownership from activation | Focused unit and browser expansion scenarios, including missing numeric gates and explicit purchase/equip semantics | Met in the exercised state. |
| D-160 lifecycle: preview purity, explicit purchase/equip/queue, downgrade, reload, and no phantom unlock | Focused browser test 4, 6/6 suite | Met for the exercised scenario. |
| D-153/D-154 ROI and upgrade comparison remain inside existing fixed cards with purchase action reachable | Isolated Round 233 lane 7/8; V-238-002 | **Not met.** |
| M7C-DENSITY-001 and D-160 portrait/text-scale fixed deck at 320/393 and 200% | Focused breakpoint lane passes, but retained surface, hit-test, and fixed-deck probes reproduce V-238-001 | **Not met.** |
| Canonical development profile is reproducible and clean | Catalog/setup pass; format stops at `.agent/HANDOFF.md` | **Not met.** |
| Existing engine, save, economy, navigation, and accounting behavior | 1,042 unit tests and build pass. Complete root browser lane has five unrelated retained failures and was not a clean canonical gate. | Partially evidenced, not accepted. |

## Rule-of-Three evidence

1. **Normal valid state:** near and exact memory previews, expansion unlock
   preview, explicit actions, and the 393/320 focused scenarios pass.
2. **Closest boundary:** the expansion card at 320×693 with 200% text puts its
   Buy action below the bottom navigation. The module card at 393×742 normal
   text puts ROI below the purchase action and outside its clipping ancestor.
3. **Lifecycle neighbor:** purchase/equip/queue/downgrade/reload passes in the
   focused scenario, while the retained fixed-deck and ROI lifecycle probes
   expose the layout regressions.

## Findings

### V-238-001 — Expansion purchase action is clipped at 320px and 200% text

- Severity: High; blocks PASS.
- Related requirements: D-160 density/lifecycle boundary and
  M7C-DENSITY-001 fixed-deck/no-scroll contract.
- Expected behavior: the Pipeline Store expansion card keeps Compare and its
  Buy/Equip action above bottom navigation at 320px and 200% text, with no
  implicit grid row or clipped hit target.
- Actual behavior: on Upgrades page 3 (`Pipeline Store`) at 320×693 with the
  root font set to 32px, `Buy Workstation Expansion I for $45.00` is below the
  navigation band and is not hit-testable. The retained probes report the
  action text as clipped at the same state. The rig-specific large-text grid
  rules place `.upgrade-breakpoint-list` in row 3 and actions in row 4, but the
  expansion card keeps the generic grid and lets the action fall into an
  implicit row outside the fixed card.
- Exact reproduction: `E2E_PORT=5394 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright
  npm run test:e2e -- --config=playwright.config.ts --workers=1 --reporter=line`,
  then inspect the failures in `round-123-surface-sweep.spec.ts`,
  `verifier-round-121-compact.spec.ts`, `verifier-round-123-independent.spec.ts`,
  `verifier-round-126-hit-testing.spec.ts`, and
  `verifier-round-128-independent.spec.ts`. The representative geometry reports
  text bottom `649.515625` with bottom-nav top `621` and `covered: true`.
- Concrete evidence: the focused breakpoint tests do not assert expansion
  action geometry at large text, while the retained independent probes catch
  the missing Pipeline Store row assignment.
- Blocking status: yes.

### V-238-002 — Breakpoint row displaces module ROI below the purchase action

- Severity: High; blocks PASS.
- Related requirements: D-153/D-154 ROI comparison, D-160 density boundary,
  and M7C-DENSITY-001 fixed upgrade cards.
- Expected behavior: adding a presentation-only preview keeps the existing
  before/after impact and ROI line inside `.upgrade-impact`, above the purchase
  action, at 393px normal text.
- Actual behavior: the first available module card at 393×742 shows the ROI
  line `No payback−$2.94/h` below the action. Its text range is outside the
  clipped `.upgrade-impact` ancestor. The test reports action top `502.9375`,
  bottom `546.9375`, and all ROI text spans below that action.
- Exact reproduction: `E2E_PORT=5395 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright
  npm run test:e2e -- tests/e2e/round-233-economy-layout.spec.ts --workers=1
  --reporter=line`, which fails only the 393/16 module-and-rig ROI case at
  `tests/e2e/round-233-economy-layout.spec.ts:169`.
- Concrete source evidence: `BreakpointPreviewList` is inserted after the
  impact block in both rig and module cards, but the fixed card layout receives
  no corresponding normal-scale height/row budget for that additional child.
- Blocking status: yes.

### V-238-003 — Candidate handoff fails the canonical formatter

- Severity: Medium; blocks the canonical development gate.
- Related requirement: repository testability and M7C-PROFILES-001.
- Expected behavior: the committed handoff and repository pass
  `npm run format:check` so the canonical profile can proceed to its executable
  lanes.
- Actual behavior: `prettier --check .` reports `.agent/HANDOFF.md` as
  unformatted. The development verifier stops at `format=failed (1)` before
  lint, typecheck, unit, build, and browser sublanes in that canonical command.
- Exact reproduction: `VERIFY_EVIDENCE_DIR=.cache/verification/round-238-final
  npm_config_cache="$PWD/.cache/npm"
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5390
  ./scripts/verify --profile=development`.
- Blocking status: yes.

## Unverified areas

- Canonical development gate after a formatting fix and after the two layout
  fixes.
- Full deterministic balance completion because the long `balance:upgrades`
  step was interrupted.
- WebKit parity, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked full-release
  M7B commercial gate remain outside this development candidate.

## Residual risks

- Five retained root-browser tests failed in the complete 603-test run in
  unrelated Hype/Fear, relationship, research-team, save-checkpoint, and
  Career-specialization paths. They need a fresh rerun after implementation
  repair rather than being silently ignored.
- Vite emitted the existing large-chunk advisory. No dependency vulnerability
  was reported by setup.
- The report commit contains verifier evidence only. Production behavior is
  unchanged by the verifier.
