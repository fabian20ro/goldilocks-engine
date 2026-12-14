# Verification Round 124 — shell-level recovery notice boundary

Candidate SHA: `78793be64f22da16a94a86d2ba41107c8c817a60`

VERDICT: FAIL

## Scope and authority

- Evaluated exactly the supplied candidate. `git rev-parse HEAD` matched the
  supplied SHA before any verifier edit and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, and `catalog.json`.
- Took the broad UI/full-read route through `plan.md`, `.agent/DECISIONS.md`,
  `.agent/RELEASE_ACCEPTANCE.md`, the active M7C density contract, and the
  immutable Rounds 120–123 reports.
- Independent checklist covered D-053–D-057 fixed command surfaces, all eight
  destinations, 320×693 and 393×742, 200% text, 44px targets, no nested
  vertical scroll, malformed-save recovery, reload, dismissal, adjacent
  upgrade feedback, and a tampered persisted recovery-status boundary.

## Environment and setup

- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, repository Playwright
  `1.61.1`, pinned Chromium from `.cache/ms-playwright`, and repository-local
  npm/browser caches.
- The first unprivileged canonical launch stopped at the known `tsx` IPC
  `EPERM`; the exact scoped command was rerun with the required host
  permission. The canonical browser and balance lanes then completed.
- No production implementation files were changed. The verifier added one
  independent browser probe, this immutable report, and its catalog entry.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | Candidate matched; initial tree clean; status parsed successfully. Round 123 remained the latest FAIL before this report. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-124-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4467 ./scripts/verify --profile=development` | Reached balance, then stopped at sandbox `tsx` IPC `EPERM`. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-124-final-escalated npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4467 ./scripts/verify --profile=development` | PASS: catalog/setup/format/lint/typecheck, 81 unit files and 417 tests, all balance lanes, build, production audit with 0 vulnerabilities, 301 root browser/PWA tests, and 2 Pages/offline tests. Development summary retained the parked M7B gate. |
| `E2E_PORT=4472 npm run test:e2e -- tests/e2e/round-124-global-notices.spec.ts --reporter=line` | Unprivileged launch stopped at loopback `EPERM`; this is an environment permission failure only. |
| `E2E_PORT=4472 npm run test:e2e -- tests/e2e/round-124-global-notices.spec.ts --reporter=line` with required host permission | PASS: 6/6 normal recovery/upgrade/Quick Start notice tests. |
| `E2E_PORT=4473 npm run test:e2e -- tests/e2e/verifier-round-124-status-boundary.spec.ts --reporter=line` | Unprivileged launch stopped at loopback `EPERM`; this is an environment permission failure only. |
| `E2E_PORT=4473 npm run test:e2e -- tests/e2e/verifier-round-124-status-boundary.spec.ts --reporter=line` with required host permission | FAIL: 2/2 independent tampered recovery-status boundary tests. The recovery card measured `61266.53125px` at 320×693 and `43673.59375px` at 393×742. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| M7A stable eight-destination routing and retained PWA behavior | Canonical 301 root browser/PWA tests and 2 Pages/offline tests | Met for the exercised lane |
| D-053–D-056 fixed command surfaces at 320×693 and 393×742 with normal and 200% text | Canonical browser suite, retained Round 122/123 adversarial matrices, and the 6/6 Round 124 normal notice suite | Met for valid generated recovery states |
| D-057 durable recovery notice stays inside the shell above bottom navigation | Independent tampered-status probe with a structurally valid persisted status | Not met, V-124-001 |
| M7D malformed-save recovery, dismissal, persistence, and reload lifecycle | Canonical save-stability and Round 124 notice suites | Met for generated malformed/tampered save paths |
| 44px notice dismissal action and no document horizontal overflow | Canonical and Round 124 normal/large-text notice suites | Met for generated status paths |
| M7B native/WebKit/performance gate | D-044 parked infrastructure/operator gate | Parked, not attributed to this candidate defect |

## Findings

### V-124-001 — Tampered recovery status can grow the shell notice beyond the viewport

- **Severity:** High
- **Related requirement:** D-057, M7C-DENSITY-001, `plan.md` §§20.4–20.5,
  and the M7D recovery lifecycle contract.
- **Expected behavior:** A durable recovery notice must keep its truthful copy
  and dismiss action inside the shell above bottom navigation at 320×693 and
  393×742. Persisted recovery status is local input and must not create a
  gameplay-page overflow or an off-screen notice.
- **Actual behavior:** `isSaveRecoveryStatus` accepts arbitrarily long strings
  and arrays. When a structurally valid persisted status contains 900 repeated
  detail phrases, the absolute shell notice becomes `61266.53125px` tall at
  320×693 and `43673.59375px` tall at 393×742. Its bottom is below the bottom
  navigation and most of the copy is unreachable. The gameplay region itself
  remains bounded, so the defect is in the supposedly bounded notice layer.
- **Reproduction:**
  1. Run `E2E_PORT=4473 npm run test:e2e -- tests/e2e/verifier-round-124-status-boundary.spec.ts --reporter=line`
     with the pinned browser cache and required loopback host permission.
  2. At each portrait width, seed a sealed established simulation save and a
     valid-format `goldilocks-simulation-save-recovery-status-v1` value whose
     reason, preserved/reset entries, and nextAction are long strings.
  3. Open the app and measure `.global-notice-layer .save-recovery-notice`.
     The probe reports the dimensions above and fails the requirement that the
     notice bottom remain above the navigation.
- **Concrete evidence:** `tests/e2e/verifier-round-124-status-boundary.spec.ts`,
  Playwright screenshots/traces under `test-results/`, and the focused output.
- **Blocks PASS:** Yes. This is a correctable user-visible notice-boundary
  defect on the repeated fixed-surface seam.

## Unverified areas and residual risks

- Native VoiceOver/TalkBack speech, physical battery/thermal measurements, and
  strict WebKit offline top-level reload remain unavailable under the parked
  D-044 infrastructure/operator gate. They do not excuse this candidate defect.
- Generated malformed, invalid-integrity, and migrated statuses remain within
  the viewport and pass their canonical and focused suites. The unresolved
  risk is persisted status text that passes shape validation but is excessively
  long or contains many entries.
- Rule-of-Three coverage is present: normal generated status passes, the
  tampered persisted status is the malformed/adversarial boundary, and reload
  plus adjacent upgrade/Quick Start notices cover lifecycle neighbors.
