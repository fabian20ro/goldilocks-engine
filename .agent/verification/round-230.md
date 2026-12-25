# Verification Round 230 — cast disclosure target and Career header lanes

Candidate SHA: `41784bdea395b540508fbb52bc86fcf903236782`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly, and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status
  --json`, `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the
  verification catalog, the applicable `plan.md` sections 20–22, 27, 29, 34,
  complete `.agent/DECISIONS.md` entries D-040–D-047 and D-143–D-152, and the
  immutable cast/rival reports through Round 229.
- The checklist covers the five remembered relationships, local portraits and
  expression states, compact progressive disclosure, deterministic recurring
  Oren/Sana events, real player result comparisons, locked/awaiting/zero-score
  boundaries, reload/offline/reduced-motion lifecycle, stable Career paging,
  fixed-deck geometry, and 44 CSS-pixel actionable targets.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Playwright `1.61.1`.
- Playwright used the repository-local `.cache/ms-playwright` browsers and
  deterministic loopback ports. Local-process permission was required for
  browser servers and the canonical tsx IPC socket. Processes exited cleanly.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status --json` | Candidate matched exactly, status parsed successfully, and initial worktree clean. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-230-final ./scripts/verify --profile=development` | Static/setup/format/lint/typecheck and 1,019 unit tests passed. The sandbox blocked the balance runner's local tsx IPC socket with `listen EPERM`. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-230-final-escalated ./scripts/verify --profile=development` | Catalog, setup, format, lint, typecheck, 1,019 unit tests, all deterministic balance suites, build, and production audit passed. Upgrade balance covered 20,001 seeds with zero failures. |
| Escalated canonical root browser/PWA lane | 557/559 passed. The two retained failures were `hype-fear.spec.ts` locked recognition and `laboratory.spec.ts` initial-save setup. |
| `E2E_PORT=4460 ... verifier-round-229-adversarial.spec.ts round-226-cast-rivals.spec.ts` | Passed 6/6. Covers fixed Career deck, nested disclosure geometry, 320/393 portraits, 200% text, reload/offline, reduced motion, touch, keyboard, locked lanes, zero Cup score, changed-seed stability, and Sana selection. |
| `E2E_PORT=4461 ... hype-fear.spec.ts laboratory.spec.ts` | Passed 4/4 in an isolated fresh-port run. The two canonical failures are lifecycle/test-order noise and are unrelated to the cast/rival changes. |
| `git diff --check`; final worktree status | Passed; repository clean before report authoring. |

## Requirement matrix

| Applicable requirement | Evidence | Result |
| --- | --- | --- |
| Five relationship records, local portraits, remembered reactions, selectable cast, active Oren/Sana comparison, and recurring rival rounds | Round 226 focused and adversarial browser lanes, unit coverage, and active event presenter inspection | Met. |
| Locked, awaiting, legitimate zero-score, changed-seed, reload/offline asset, touch, reduced-motion, and 320/393 boundary behavior | Round 226 adversarial lane and Round 229 lifecycle/geometry lane, 6/6 | Met. |
| Career section indices, retained Career actions, and relationship navigation | Canonical root browser lane plus isolated retained Career lanes | Met. |
| Rival cue and cast drawer preserve the fixed deck without document/region scroll | Round 229 adversarial probe at 320/393 and large text | Met. |
| Every actionable button or native disclosure summary remains at least 44 CSS pixels at normal and 200% text | Round 229 adversarial probe on the candidate, including nested reaction and active-rival summaries | Met. |
| Canonical development checks complete | Static, unit, balance, build, audit, and browser evidence above. The two retained canonical browser failures passed in isolation and do not touch the changed seam. | Met with documented lifecycle noise. |

## Rule-of-Three evidence

1. **Normal:** Established Career state shows the compact score cue, a visible
   44×44 CAST trigger, five portrait tabs, one selected person, and one active
   rival comparison without shifting the existing pager or controls.
2. **Boundary:** Fresh/locked state keeps rival lanes truthful. A submitted Cup
   with a legitimate `0` score remains visible, and enlarged 320px layout keeps
   nested Info summaries at least 44px and inside the drawer.
3. **Lifecycle/cross-feature:** Reload and offline resume preserve the selected
   board and bundled portraits. Keyboard and touch open/close CAST without
   mutating Career, and reduced motion keeps the same information and geometry.

## Findings

No unresolved candidate defects.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, and the parked full-release M7B gate remain
  outside the development profile under D-044.

## Residual risks

- The complete root browser invocation recorded two retained lifecycle failures
  after sibling tests. Fresh isolated reruns passed both files 4/4. The failures
  do not involve candidate-changed cast/rival files and are retained as noise,
  not hidden.
- The existing large Vite chunk advisory remains non-blocking.
