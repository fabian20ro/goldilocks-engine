# Verification Round 250 — Challenge Tracking retained-layout verification

Candidate SHA: `86058c8f75999b22db70e5c34eaa7173326ef492`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly, and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the full relevant decisions D-166–D-174,
  the candidate handoff, the accepted Round 247 report, and the unresolved
  Round 249 report.
- Independent checklist covered persistent challenge pinning, live tracking,
  recommendation safety, upgrade projections, explicit next-goal actions,
  malformed preference recovery, reload/offline lifecycle, and fixed-deck
  action completeness at both required portrait widths and text scales.

## Environment and setup

- macOS workspace with the repository Node/npm environment.
- Repository-pinned Playwright Chromium under `.cache/ms-playwright`.
- `./scripts/agent-status` parsed cleanly and identified this SHA as an
  unverified descendant of accepted Round 247.
- The first retained browser launch hit the documented loopback `EPERM` sandbox
  restriction. The scoped rerun completed with the repository's loopback
  allowance. All verifier-started servers exited after their runs.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | Exact candidate matched; initial worktree clean; status parsed successfully. |
| Retained 15-spec lane with `E2E_PORT=5632 ... npm run test:e2e` | **61/61 passed** at 320/393px across normal and 200% text. |
| Challenge/layout lane with `E2E_PORT=5633 ... npm run test:e2e` | **45/45 passed**, including Round 248 tracking, upgrade impact, Build Lab, challenge medals, and fixed-deck probes. |
| `BASE_URL=http://127.0.0.1:4173 ... node --import tsx scripts/round-250-pinned-matrix.mjs` | **12/12 cases completed**. Tracker stayed above navigation, Info center hit-testing passed, and document overflow was false. The matrix exposed an existing internal Upgrades catalogue height difference but no document-level overflow. |
| `E2E_PORT=5637 ... npm run test:e2e -- tests/e2e/verifier-round-250-adversarial.spec.ts` | **2/2 failed**, reproducing V-250-001 at 320/393px with 200% text. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-250-final-rerun ./scripts/verify --profile=development` | Catalog, setup, format, lint, typecheck, **1,110/1,110 unit tests**, balances, build, and production audit passed. Root browser recorded **624/626** with the candidate adversarial failure below and one known retained Round 035 timing probe. |
| `E2E_PORT=5636 ... npm run test:e2e:pages -- --workers=1` | Pages/offline **2/2 passed**. |
| `npx prettier --check tests/e2e/verifier-round-250-adversarial.spec.ts`; `git diff --check` | Passed after formatting the verifier-owned probe. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Pin/change/unpin and recommendation preference persist safely | Focused challenge browser lane, units, reload and malformed preference paths | Met for exercised states. |
| Live progress and next-medal tracking in Build, Jobs, and Upgrades | Focused challenge lane and 12-case pinned matrix | Met for exercised states. |
| Recommendations remain read-only and distinguish observed from projected state | Focused recommendation and upgrade-impact tests, adversarial impossible-work guard | Met for exercised states. |
| Upgrade impact retains before/after, threshold, availability, ownership, activation, and price facts | Focused Build Lab and upgrade lanes, 200% details test | Met for exercised states. |
| Explicit next-goal acceptance, independent unpin, recommendation toggle, Gold/all-complete state | Focused challenge browser lane | Met. |
| Existing fixed-deck surfaces remain action-complete at 320/393px and 100/200% text | Retained lane, matrix, and canonical root browser | **Failed by V-250-001 in a pinned, queued Jobs boundary.** |
| Save/reload/offline and malformed preference recovery | Canonical units, focused browser lifecycle checks, Pages/offline 2/2 | Met for exercised states. |
| Parked M7B WebKit/native/physical-performance/commercial gate | D-044 development profile | Unverified by design, outside this candidate gate. |

## Rule-of-Three evidence

1. **Normal valid state:** unpinned and pinned Build, Jobs, and Upgrades lanes
   pass the retained fixed-deck suites and the 12-case matrix.
2. **Closest boundary:** a valid pinned preference with an established save,
   10-task batch controls, 320/393px portrait, and 200% root text exposes the
   clipped operational controls below.
3. **Lifecycle neighbor:** reload, malformed preference recovery, challenge
   settlement progress, 200% layout, and Pages/offline resume were exercised.

## Findings

### V-250-001 — Pinned Jobs batch controls overflow at 200% text

- Severity: Major; blocks acceptance.
- Related requirement: D-170 presentation boundary, D-171 fixed-deck action
  completeness, and the retained M7C no-clipped-controls contract.
- Expected: with a valid pinned challenge, the Queue 10, Pause/Resume, and
  Clear waiting tasks controls remain entirely inside the 320px and 393px
  Jobs deck at 200% text. Each visible control must have a hit-testable center.
- Actual: with the established save and `green-computing` pinned, the Jobs
  action row remains laid out at its large-text intrinsic width. At 320px/200%,
  Pause ends at x=361.30 and Clear begins at x=365.30, beyond the 320px
  viewport. At 393px/200%, Clear ends at x=566.11, beyond the viewport. The
  Pause center at 320px lands on unrelated simulation content. The screenshot
  visibly shows only a clipped `Pa...` control beside Queue 10.
- Reproduction:
  1. Run `E2E_PORT=5637 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-250-adversarial.spec.ts --workers=1 --reporter=line`.
  2. Open `test-results/verifier-round-250-adversa-b98b6-side-the-320px-deck-at-200-/test-failed-1.png`.
  3. The probe seeds `createEstablishedScenarioState(250)`, pins
     `green-computing`, sets root text to 32px, opens Jobs, and asserts each
     action rectangle and center hit.
- Concrete evidence: the 320px case reports `Received: 361.296875` for the
  Pause right edge against `Expected: <= 321`. The 393px case reports
  `Received: 566.109375` for the Clear right edge against `Expected: <= 394`.
- This finding blocks PASS. The separate retained Round 035 aggregate timing
  probe failed in the same canonical run but remains the known order-sensitive
  save-reset probe and is unrelated to this candidate seam.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, and the parked M7B commercial gate remain
  outside the development profile under D-044.

## Residual risks

- The candidate's focused tracking lane and matrix do not cover the queued
  Jobs action row at 200% text. The independent probe and canonical root lane
  reproduce the same clipping.
- Vite emits the existing large-chunk advisory. Production audit reported no
  dependency vulnerabilities.
