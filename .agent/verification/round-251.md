# Verification Round 251 — Jobs action geometry repair

Candidate SHA: `55129cc9d94e06ac5021554e97d0c5c2ff2beae6`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly, and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the relevant Round 248–250 reports,
  decisions D-170–D-175, the candidate handoff, and the changed CSS and test.
- The checklist covered Queue/Pause-or-Resume/Clear reachability, pinned and
  unpinned tracking, active/paused/reload states, 320/393px portraits, 100/200%
  text, horizontal overflow, fixed-navigation clearance, onboarding isolation,
  retained challenge/layout behavior, PWA/offline behavior, and startup.

## Environment and setup

- macOS workspace with the repository Node/npm environment.
- Repository-pinned Playwright Chromium under `.cache/ms-playwright`.
- `./scripts/agent-status` parsed cleanly and identified this SHA as the
  unverified descendant of accepted Round 247.
- The first focused browser launch hit the documented loopback `EPERM`
  restriction. The identical command was rerun with the scoped loopback
  allowance. All verifier-started servers exited after their runs.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | Exact candidate matched, initial worktree clean, status parsed successfully. |
| `E2E_PORT=5650 ... npm run test:e2e -- tests/e2e/round-251-jobs-action-geometry.spec.ts tests/e2e/verifier-round-250-adversarial.spec.ts --workers=1` | **18/18 passed**. Exact V-250-001 probe passed at 320/393px and 200% root text. |
| Retained portrait/fixed-deck lane covering Round 123, 130, 138, 148, 224, 225, 234, verifier rounds 121–138, and 219/223 | **82/82 passed** across 320/393px, normal/large text, reload, reduced motion, and hit-testing. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-251-final ./scripts/verify --profile=development` | Catalog, setup, format, lint, typecheck, **1,110/1,110 unit tests**, all balance lanes, build, production audit passed. Root browser recorded **642/643**. The sole retained Laboratory timing probe failed in aggregate before its initial save was found. |
| `E2E_PORT=5651 ... npm run test:e2e -- tests/e2e/laboratory.spec.ts --workers=1` | The retained Laboratory probe passed isolated on a fresh port, **1/1**. |
| `E2E_PORT=5652 ... npm run test:e2e:pages` | Pages/offline PWA lane **2/2 passed**. |
| `git diff --check`; worktree status | Passed; verifier report was the only subsequent file change. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Queue, Pause/Resume, and Clear waiting tasks stay visible and hit-testable | Round 251 geometry matrix and independent V-250-001 probe, 18/18 | Met at 320/393px and 100/200% text. |
| Pinned and unpinned Jobs states preserve action geometry | Round 251 matrix covers unpinned, active, paused, and reload states at both portraits/scales | Met. |
| Pinned tracking remains compatible with existing fixed-deck surfaces | Retained 82-test lane, including Upgrades, Build, simultaneous goals, onboarding, and reload boundaries | Met. |
| No document-level horizontal overflow or controls beneath fixed navigation | Geometry assertions check each action rectangle, center hit, navigation clearance, and document scroll width | Met. |
| Onboarding funding composition remains isolated | Round 223 retained tests passed at 320/393px and 100/200% text | Met. |
| Build/Jobs/Upgrades challenge tracking and recommendation behavior remain intact | Existing Round 248 tracking, Round 245 challenge, Round 243 Build Lab, pipeline, economy, and compact-surface suites passed within the retained lanes | Met for exercised states. |
| Save/reload/offline PWA lifecycle remains intact | Reload mode in Round 251, retained lifecycle probes, Laboratory isolated rerun, Pages/offline 2/2 | Met for exercised states. |
| Parked M7B WebKit/native/physical-performance/commercial gate | D-044 development profile | Unverified by design, outside this candidate gate. |

## Rule-of-Three evidence

1. **Normal valid state:** pinned and unpinned Jobs action rows pass at both
   portraits and text scales, with active and paused controls retaining their
   hit targets.
2. **Closest boundary:** the previously failing pinned save at 320/393px with
   200% root text now uses the bounded two-row grid, and the exact adversarial
   probe passes all rectangle and center-hit assertions.
3. **Lifecycle neighbor:** reload/resume, unpinned state, onboarding funding,
   retained challenge/layout surfaces, reduced motion, and Pages/offline resume
   all pass.

## Findings

No unresolved candidate defects.

The aggregate root-browser Laboratory failure is a retained order-sensitive
save-initialization timing race. It passed in the isolated fresh-port rerun and
does not touch the Jobs CSS or action geometry seam.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, and the parked M7B commercial gate remain
  outside the development profile under D-044.

## Residual risks

- The retained Laboratory save-initialization probe can race in aggregate
  browser order. Its isolated behavior passed after the canonical run.
- Vite emits the existing large-chunk advisory. Production audit reported no
  dependency vulnerabilities.
