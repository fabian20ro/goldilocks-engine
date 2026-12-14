# Verification Round 123 — malformed recovery fixed-surface lifecycle

Candidate SHA: `0a254fc64ebe94d052980b7d442ccbf484d565b2`

VERDICT: FAIL

## Scope and authority

- Evaluated exactly the supplied candidate. `git rev-parse HEAD` matched the
  supplied SHA before any verifier edit and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, and `catalog.json`.
- Took the broad UI/full-read route through `plan.md`, `.agent/DECISIONS.md`,
  `.agent/RELEASE_ACCEPTANCE.md`, the active M7C density contract, and the
  immutable Round 120–122 reports.
- Independent checklist covered D-053–D-055 fixed command surfaces, all eight
  destinations, 320×693 and 393×742, 200% text, 44px targets, no nested
  vertical scroll, malformed-save recovery, reload, and retained canonical
  engine/save/PWA behavior.

## Environment and setup

- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, repository Playwright
  `1.61.1`, pinned Chromium from `.cache/ms-playwright`, and repository-local
  npm/browser caches.
- The first unprivileged canonical launch stopped at the known `tsx` IPC
  `EPERM`; the same exact candidate command was rerun with the required host
  permission. The browser and balance lanes then completed.
- No production implementation files were changed. The verifier added one
  independent browser probe and this immutable report.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | Candidate matched, initial tree clean, status parsed successfully. Round 122 remains the latest FAIL before this report; Round 120 remains the last accepted PASS. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-123-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4453 ./scripts/verify --profile=development` | Reached balance, then stopped at sandbox `tsx` IPC `EPERM`. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-123-final-escalated npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4453 ./scripts/verify --profile=development` | PASS for catalog/setup/format/lint/typecheck, 81 unit files and 417 tests, all balance lanes, build, production audit with 0 vulnerabilities, 291 root browser/PWA tests, and 2 Pages/offline tests. Development summary retained the parked M7B gate. |
| `E2E_PORT=4454 npm run test:e2e -- tests/e2e/verifier-round-123-independent.spec.ts --reporter=line` | 2/4 passed. Both all-destination 200% text audits passed at 320×693 and 393×742. Both malformed-recovery reload cases reproduced the fixed-surface overflow in V-123-001. |
| `npm run validate:verification-catalog`; `npx prettier --check tests/e2e/verifier-round-123-independent.spec.ts .agent/verification/catalog.json .agent/verification/round-123.md`; `git diff --check` | PASS. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| M7A stable eight-destination routing and retained PWA behavior | Canonical 291 root browser/PWA tests and 2 Pages/offline tests | Met for the exercised lane |
| D-053–D-055 fixed command surfaces at 320×693 and 393×742 with normal and 200% text | Independent all-destination/page audit, plus canonical compact and adversarial suites | Met for valid sealed established state; recovery boundary fails below |
| 44px controls and no nested vertical scroll | Independent all-destination/page audit and canonical 291 browser tests | Met for the audited valid state |
| Malformed-save recovery status and reload lifecycle | Independent malformed recovery probe at both portraits | Not met, V-123-001 |
| Existing engine, save, accounting, balance, and offline contracts | 417 unit tests, all balance lanes, build, canonical browser/PWA, and Pages/offline | Met for this candidate lane |
| M7B native/WebKit/performance gate | D-044 parked infrastructure/operator gate | Parked, not attributed to this candidate defect |

## Findings

### V-123-001 — Recovery status expands the fixed gameplay viewport

- **Severity:** High
- **Related requirement:** D-053–D-055, M7C-DENSITY-001, `plan.md` §§20.4–20.5,
  and the M7D recovery lifecycle contract.
- **Expected behavior:** A malformed save must show truthful preserved/reset/
  next-action recovery status while the active destination remains a fixed
  command surface. At 320×693 and 393×742, no gameplay continuation or action
  may be hidden below the fixed bottom navigation or require page scroll after
  reload.
- **Actual behavior:** A malformed save writes the persistent recovery status.
  After dismissing the note, selecting Research, and reloading, the recovery
  notice is restored above the Research deck. The `.app-scroll-region` remains
  `overflow-y: hidden` but its scroll height exceeds its viewport by `176px`
  at 320×693 (`795` vs `619`) and by `112px` at 393×742 (`780` vs `668`).
  The Research command surface is therefore clipped below the bottom
  navigation while the recovery notice is visible.
- **Reproduction:**
  1. Run `E2E_PORT=4454 npm run test:e2e -- tests/e2e/verifier-round-123-independent.spec.ts --reporter=line`.
  2. In either malformed-recovery case, seed `goldilocks-simulation-save-v4`
     with `{malformed`, keep the Quick Start dismissed, and open the app at
     the specified viewport.
  3. Observe `Save recovery • malformed save`, dismiss the recovery note,
     select Research, reload, and select Research again.
  4. Measure `.app-scroll-region`. The test reports overflow `176px` at
     320×693 and `112px` at 393×742 while `overflow-y` is `hidden`.
- **Concrete evidence:** `tests/e2e/verifier-round-123-independent.spec.ts`,
  Playwright traces/screenshots under `test-results/`, and the focused output
  above. The same probe's all-destination 200% matrix passed, isolating the
  defect to the persistent recovery lifecycle.
- **Blocks PASS:** Yes. This is a correctable user-visible fixed-surface and
  recovery defect.

## Unverified areas and residual risks

- Native VoiceOver/TalkBack speech, physical battery/thermal measurements, and
  strict WebKit offline top-level reload remain unavailable under the parked
  D-044 infrastructure/operator gate. They do not excuse the recovery defect.
- The independent normal/200% matrix covered all named pager pages and found no
  additional overflow or undersized control in the valid established state.
- Rule-of-Three coverage for the repeated fixed-surface seam is present.
  Normal valid established state passes, malformed recovery is the boundary
  failure, and reload after recovery reproduces the same lifecycle defect.

