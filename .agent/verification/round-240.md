# Verification Round 240 — discrete breakpoints and unlock anticipation

Candidate SHA: `aef35badc8a9edc35f97877340daf135cf6f7f1b`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the verification
  catalog, the full `plan.md`, complete `.agent/DECISIONS.md`, `.agent/HANDOFF.md`,
  D-132, D-133, D-135, D-153, D-154, D-160, and immutable rounds 233–239.
- Independent checklist: real-engine Long Document memory breakpoint, capability
  unlock preview, ownership versus activation, exact prerequisites, preview
  purity, purchase/equip/queue/downgrade/reload, ROI placement, fixed-deck
  geometry, 320/393 portraits, 200% text, reduced motion, keyboard/touch,
  save/reload/offline, browser errors, startup, and process cleanup.
- No production implementation file was modified by this verifier. The only
  verifier-owned file is this immutable report.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Vitest `4.1.12`, Playwright `1.61.1`.
- Pinned Chromium and npm cache used from repository-local `.cache` paths.
- Loopback browser commands required the documented scoped local-process
  permission. Verifier-started browser and preview processes were cleaned up.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | Exact candidate matched; status parsed successfully; initial worktree clean. |
| `E2E_PORT=5420 ... npm run test:e2e -- tests/e2e/verifier-round-121-compact.spec.ts --workers=1` | Initial unprivileged launch hit the documented loopback `EPERM`; scoped rerun passed 2/2 at 320/393 with stylesheet-driven 200% text. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-240-final ... ./scripts/verify --profile=development` | Catalog, setup, format, lint, typecheck, 1,042 unit tests, all balance lanes, build, and production audit passed. Root browser recorded 600/605 with five retained stateful probe failures and stopped before Pages. |
| `E2E_PORT=5431 ... hype-fear.spec.ts laboratory.spec.ts verifier-round-035.spec.ts verifier-round-050.spec.ts` | 8/10 passed. Hype/Fear locked-recognition and Round 035 stale-checkpoint probes reproduced the known order-sensitive save race. Laboratory and Round 050 probes passed. |
| `E2E_PORT=5433 ... npm run test:e2e -- --config=playwright.config.ts --workers=1` | 580 passed, two known retained probes failed, and 23 serial follow-on tests were not run. |
| `E2E_PORT=5434 ... pwa-update.spec.ts verifier-round-030.spec.ts -g ...` | Both remaining aggregate failures passed 2/2 in isolation. |
| `E2E_PORT=5435 ... npm run test:e2e -- --config=playwright.config.ts --workers=1` | 603/605 passed. Only the known Round 035 stale-checkpoint probe and one intermittent Laboratory probe failed. |
| `E2E_PORT=5436 ... laboratory.spec.ts verifier-round-035.spec.ts -g ...` | Laboratory passed. Round 035 alone failed because it reads the raw forged record before the Worker persists the safe fallback. |
| `E2E_PORT=5437 ... verifier-round-035.spec.ts -g ... --retries=2` | The retained Round 035 probe passed 1/1 on retry, confirming nondeterminism. |
| `E2E_PORT=5438 ... npm run test:e2e:pages -- --workers=1` | Pages/offline lane passed 2/2. |
| `E2E_PORT=5435` complete browser output | All eight new breakpoint tests and both Round 239 repair tests passed, including 320/393, 200% text, purchase/equip/queue/downgrade/reload, ROI ordering, hit testing, and no-scroll checks. |
| `npm run validate:verification-catalog` | Passed before report registration. |

The five failures in the first aggregate development run are retained
state-order probes unrelated to this candidate's changed files. The candidate
changes `src/ui/App.tsx`, `src/ui/breakpointPreview.ts`,
`src/ui/pipelineExperience.ts`, and `src/ui/styles.css`. The isolated reruns,
retry probe, complete fresh browser lanes, and focused breakpoint lifecycle
checks provide candidate-specific evidence. The stale Round 035 test reads
localStorage before the Worker durability response, which explains the
forged seed in its failure diff. This is recorded as a residual baseline risk,
not a breakpoint defect.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-160 real Long Document memory gate, current/projected gap, missing-model guard, and no false profitability claim | Candidate source inspection, breakpoint unit suite, Round 238 E2E 6/6 in the complete fresh lane | Met. |
| D-160 capability unlock preview uses `workloadUnlockProgress` and separates ownership from activation | Candidate source inspection and Round 238 expansion lifecycle tests | Met. |
| D-160 preview purity and explicit purchase/equip/queue/downgrade/reload lifecycle | Round 238 E2E lifecycle test and focused unit tests | Met. |
| D-153/D-154 ROI remains above the purchase action | Round 233 economy layout 8/8, Round 239 repair lane 2/2, full fresh root lane | Met. |
| Fixed-deck/no-scroll behavior at 320/393 and 200% text | Round 121 2/2, Round 238 6/6, Round 239 2/2, retained economy and hit-testing lanes, Pages 2/2 | Met for the changed surface. |
| Reduced motion, keyboard/touch, save/reload/offline, startup, and cleanup | Full fresh root lanes, Pages 2/2, focused lifecycle checks, process cleanup | Met for the changed surface. |
| Existing engine, economy, save, navigation, and accounting contracts | 1,042 unit tests, all balance lanes, build, production audit, and 603/605 fresh root rerun | Met for exercised candidate behavior. |
| Canonical development profile | All pre-browser lanes passed. The root aggregate has known order-sensitive retained save probes documented above. | Residual baseline risk. |
| Parked M7B WebKit/native/performance/commercial gate | D-044 development profile | Unverified by design, not a candidate defect. |

## Rule-of-Three evidence

1. **Normal valid state:** near and crossed memory previews render in the
   existing Upgrade cards, and expansion ownership previews show the next
   workload capability without activation. Normal 320/393 lanes pass.
2. **Closest boundary:** the 320px stylesheet-root 200% compact audit passes,
   including the Pipeline Store expansion action that failed in round 239.
   Missing-model and guaranteed-failure states retain their distinct labels.
3. **Lifecycle neighbor:** explicit purchase, equip, queue, downgrade, reload,
   reduced-motion, touch, keyboard, and Pages/offline probes pass. The retained
   Round 035 raw-save timing probe remains intermittently order-sensitive.

## Findings

No unresolved candidate defects. The Round 035 stale-checkpoint assertion is a
known retained baseline race. It passed on retry and does not touch the changed
breakpoint surface.

## Unverified areas

- WebKit parity, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked M7B
  commercial gate remain outside the development profile.
- The canonical development root lane is not fully deterministic because of the
  retained Round 035 localStorage timing probe. Pages/offline was run
  independently and passed.

## Residual risks

- The retained Round 035 test should eventually wait for the durable Worker
  publication before asserting the reset localStorage payload. This risk
  predates the candidate and is unrelated to discrete breakpoint rendering.
- Vite emits the existing large-chunk advisory. Production audit reports no
  dependency vulnerabilities.
