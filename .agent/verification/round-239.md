# Verification Round 239 — breakpoint repair candidate

Candidate SHA: `eebbba39b34c69ad9df7cf64d550aff72164e70b`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly, and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the verification
  catalog, the full `plan.md`, complete `.agent/DECISIONS.md`, `.agent/HANDOFF.md`,
  D-132, D-133, D-135, D-153, D-154, D-160, and immutable rounds 233–238.
- Checklist: D-160 real-engine breakpoint previews, preview purity, ownership
  versus activation, exact prerequisites, purchase/equip/queue/downgrade/reload,
  D-153/D-154 ROI containment, fixed-deck/no-scroll behavior at 320/393 and
  200% text, reduced motion, keyboard/touch, browser errors, startup, and
  cleanup.
- No production implementation file was modified by this verifier. The only
  verifier-owned changes are this immutable report and catalog registration.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Vitest `4.1.12`, Playwright `1.61.1`.
- Pinned Chromium and npm cache used from the repository-local `.cache` paths.
- Loopback browser commands required scoped local-process permission because an
  unprivileged launch returned `EPERM`; the same commands then ran normally.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | Exact candidate matched; status parsed successfully; initial worktree clean. |
| `E2E_PORT=5399 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-239-breakpoint-repair.spec.ts --workers=1 --reporter=line` | 2/2 passed. Covers 320×693 root-font 200% expansion geometry/hit testing and 393×742 module ROI/action ordering. |
| `E2E_PORT=5401 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-233-economy-layout.spec.ts --workers=1 --reporter=line` | 8/8 passed at 320/393 and normal/root-font 200%. |
| `E2E_PORT=5402 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-126-hit-testing.spec.ts --config=playwright.config.ts --workers=1 --reporter=line` | 4/4 passed. |
| `E2E_PORT=5400 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-238-breakpoints.spec.ts --workers=1 --reporter=line` | 6/6 passed. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-239-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5410 ./scripts/verify --profile=development` | Catalog, setup, format, lint, typecheck, 1,042 unit tests, all balance lanes, build, and production audit passed. Root Chromium/PWA stopped at **604/605** with one candidate layout failure. |
| `npm run validate:verification-catalog` | Passed before report registration. |
| Process cleanup check | No verifier-started browser, preview, or verification process remained. |

Canonical evidence is in `.cache/verification/round-239-final`. The balance
lane completed all 20,001 upgrade seeds with zero failures. The canonical root
browser failure is reproducible and is the finding below.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-160 real Long Document memory breakpoint, current/projected gap, no false profitable claim, and missing-model guard | Candidate inspection, focused Round 238 lane 6/6, canonical unit suite | Met in exercised states. |
| D-160 capability unlock preview uses `workloadUnlockProgress` and separates ownership from activation | Focused Round 238 lane and source inspection | Met in exercised states. |
| D-160 lifecycle purity and explicit purchase/equip/queue/downgrade/reload | Focused Round 238 lane 6/6 | Met in exercised state. |
| D-153/D-154 ROI remains above the purchase action | Round 233 lane 8/8 and canonical root lane through 604 tests | Met in exercised states. |
| M7C-DENSITY-001 and D-160 fixed deck at 320/393 and 200% text | Canonical retained compact surface audit fails on Pipeline Store page 3 at 320px with 200% root text | **Not met.** |
| Canonical development profile | All lanes before root browser passed. Root browser 604/605 | **Not met.** |
| Existing engine, economy, save, navigation, and accounting contracts | 1,042 unit tests, all balance lanes, build, and 604 root browser tests passed | Partially evidenced, not accepted. |

## Rule-of-Three evidence

1. **Normal valid state:** Round 239 repair lane passes expansion and module
   geometry, including the 393px ROI path.
2. **Closest boundary:** the retained compact audit at 320×693 with a 200%
   `:root` font-size stylesheet leaves the Pipeline Store purchase action below
   the fixed navigation band.
3. **Lifecycle neighbor:** Round 238 purchase/equip/queue/downgrade/reload and
   Round 233/126 geometry lanes pass, while the independent all-surface audit
   exposes the alternate large-text stimulus path.

## Findings

### V-239-001 — Pipeline Store purchase action remains clipped for the retained 200% text path

- Severity: High; blocks PASS.
- Related requirements: D-160 density/lifecycle boundary and
  M7C-DENSITY-001 fixed-deck/no-scroll contract.
- Expected behavior: At 320×693 with 200% text, Pipeline Store keeps Compare
  and Buy/Equip above the bottom navigation, with a hit-testable 44px action and
  no document or nested overflow.
- Actual behavior: `verifier-round-121-compact.spec.ts` injects
  `:root { font-size: 200% !important; }`. On Upgrades page 3, the expansion
  card's `Buy Workstation Expansion I for $45.00` action is below the fixed
  navigation band and is clipped. The screenshot
  `test-results/verifier-round-121-compact-eb074-pact-surface-audit-at-320px/test-failed-1.png`
  shows the card ending above navigation with no visible Buy target. The
  candidate's repair selector matches `html[style*="font-size"]`, so it does
  not apply to this equivalent stylesheet-driven root-font path.
- Exact reproduction:

  ```sh
  VERIFY_EVIDENCE_DIR=.cache/verification/round-239-final \
  PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright E2E_PORT=5410 \
  ./scripts/verify --profile=development
  ```

  The root lane reports `tests/e2e/verifier-round-121-compact.spec.ts` at
  `Upgrades page 3 clipped action`, after 604 passing tests. The direct retained
  probe is `tests/e2e/verifier-round-121-compact.spec.ts:24`.
- Concrete evidence: the failure snapshot shows `Pipeline Store`, the
  threshold preview, and the card clipped before the Buy action. The focused
  Round 239 test passes only because it mutates the HTML style attribute with
  `document.documentElement.style.fontSize = "32px"`.
- Blocking status: yes.

## Unverified areas

- WebKit parity, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked M7B
  commercial gate remain outside the development profile.
- Pages/offline lane was not reached because the canonical root browser lane is
  fail-fast.

## Residual risks

- The repair may be correct for the implementation-authored root-style stimulus
  while remaining incomplete for the retained stylesheet-driven 200% stimulus.
- Vite emitted the existing large-chunk advisory. Setup reported no dependency
  vulnerabilities.
- The report commit contains verifier evidence only. Production behavior is
  unchanged by the verifier.
