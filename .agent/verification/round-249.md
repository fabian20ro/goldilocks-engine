# Verification Round 249 — Challenge Tracking & Smart Recommendations

Candidate SHA: `60719a788ef6e0eb909eda06d5c8de38f59fc587`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly: `60719a788ef6e0eb909eda06d5c8de38f59fc587`.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the complete
  relevant decisions D-166–D-172, the candidate handoff, the current
  implementation, the accepted Round 247 report, and the unresolved Round 248
  report.
- Independent checklist: separate tracking preference; deterministic guidance
  for all ten challenges; read-only projections; observed-versus-modeled Speed
  Demon evidence; fixed-deck/no-scroll behavior; Info disclosure and Escape;
  explicit pin/unpin/next-goal actions; malformed preference recovery;
  save/reload/offline lifecycle; and retained portrait/text-scale boundaries.

## Environment and setup

- macOS workspace; repository Node/npm environment.
- Repository-pinned Playwright Chromium under `.cache/ms-playwright`.
- `./scripts/agent-status` parsed cleanly and identified this SHA as an
  unverified descendant of accepted Round 247 with the Round 248 failure still
  unresolved.
- Loopback browser launches required the documented scoped escalation.
  Playwright-managed application and Pages servers exited after their runs.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | Exact candidate matched; initial worktree was clean; status parsed successfully. |
| `npm run format:check && npm run lint && npm run typecheck && npx vitest run --coverage=false src/ui/challengeTracking.test.ts src/ui/challengeTracking.round248.adversarial.test.ts` | Formatting, lint, and typecheck passed; 33/33 focused unit tests passed. |
| `E2E_PORT=5611 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-248-challenge-tracking.spec.ts tests/e2e/round-245-optimization-challenges.spec.ts tests/e2e/round-243-build-optimization.spec.ts tests/e2e/round-217-pipeline-impact.spec.ts tests/e2e/round-232-economy-layout.spec.ts tests/e2e/compact-surfaces.spec.ts tests/e2e/verifier-round-248-adversarial.spec.ts tests/e2e/round-218-fixed-deck.spec.ts --workers=1` | 45/45 focused tests passed. |
| `npm run build` | Passed. |
| `E2E_PORT=5612 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-123-surface-sweep.spec.ts tests/e2e/round-148-upgrades-focus-deck.spec.ts tests/e2e/round-224-opening-deck.spec.ts tests/e2e/round-234-simultaneous-goals.spec.ts tests/e2e/verifier-round-223-adversarial.spec.ts --workers=1` | 7/21 passed; 14/21 failed. This independent retained-boundary run reproduced the fixed-deck defects below. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-249-final ./scripts/verify --profile=development` | Catalog, setup, format, lint, typecheck, 1,110/1,110 unit tests, balance lanes, build, and production audit passed. Root browser stopped after 586/625 passed with 39 failures at `root-browser-pwa`; later Pages/offline checks were run separately. |
| `E2E_PORT=5613 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages -- --workers=1` | Pages/offline 2/2 passed, including worker-backed offline loading and scoped foreign-cache activation. |
| `git diff --check`; `git status -sb` | No whitespace errors; no verifier-owned changes existed before this report. |

The canonical root-browser failures include the fixed-deck failures reproduced
independently here: `round-123`, `round-148`, `round-224`, `round-234`, and
`verifier-round-223`, plus retained failures in `round-130`, `round-138`,
`round-225`, and older verifier suites. The latter are recorded as residual
risk rather than attributed to this challenge-tracking delta.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Permanent challenge tracking remains separate, deterministic, and safe on reload/invalid preference values | Focused unit suite, challenge browser lane, canonical units/build | Met for exercised states. |
| All ten challenges expose current-build guidance without auto-spending or auto-queueing | Focused challenge/recommendation browser lane and unit tests, including impossible-workload cases | Met for exercised states. |
| Upgrade projections remain read-only and preserve before/after, ownership, activation, availability, and price facts | Focused build/upgrade lane and canonical units | Met for exercised states. |
| Speed Demon uses successful deliveries and anchors the observed interval at the first successful delivery | Focused unit/adversarial tests and challenge browser lane | Met for the candidate's exercised cases. |
| Build, Jobs, and Upgrades remain fixed, bounded, and action-complete at 320/393 CSS px and 100/200% text | Independent retained suite, canonical root browser | **V-249-001, V-249-002, and V-249-003 fail.** |
| Info disclosure is complete, fixed, and dismissible through the visible close action and Escape | Focused guidance browser lane | Met for the exercised keyboard path. |
| Track next, unpin, recommendation toggle, and no silent pin replacement | Focused challenge browser lane | Met. |
| Malformed state, save/reload, startup, and offline recovery remain safe | Canonical unit/build lanes and Pages/offline 2/2 | Met for exercised states; full browser profile remains non-clean. |

## Rule-of-Three evidence

1. **Normal valid state:** focused challenge tests and the 45-test browser lane
   cover live recommendations, pin/unpin, upgrade projections, and guidance
   activation.
2. **Closest malformed/recovery boundary:** impossible Long Document offers,
   malformed pins, 200% text, and fixed-deck hit-testing were exercised; the
   recommendation cases recovered correctly, while the deck geometry did not.
3. **Lifecycle neighbor:** retained reload/funding paths, the Pages worker
   offline path, and the 320/393 portrait boundary were exercised independently.

## Findings

### V-249-001 — Jobs fixed deck clips operational controls

- Severity: Major; blocks acceptance.
- Related requirement: D-170 presentation boundary; D-171 metric-first and
  no-scroll amendment; retained M7C fixed-deck contract.
- Expected: Jobs remains fixed and action-complete at 320px and 393px, at both
  normal and 200% root text, after onboarding, reload, and the funding
  shortcut. Pause, Queue, and Clear waiting tasks must remain reachable.
- Actual: the independent retained run fails the Jobs surface at 320/16,
  320/200%, 393/16, and 393/200%. Hit-test output reports `Pause` and
  `Clear waiting tasks (0)` clipped below the fixed deck; the same controls
  fail the post-onboarding and post-reload retained probes. The canonical root
  browser reproduces those failures.
- Reproduction: run the retained command above and inspect
  `tests/e2e/round-123-surface-sweep.spec.ts` and
  `tests/e2e/verifier-round-223-adversarial.spec.ts`; canonical evidence is in
  `.cache/verification/round-249-final/root-browser-pwa.log`.
- Concrete evidence: the isolated run reports failures in
  `round-123` and `verifier-round-223`; canonical failures include the same
  controls at all tested portrait/text-scale combinations.

### V-249-002 — Upgrade and Build focus actions escape the fixed deck

- Severity: Major; blocks acceptance.
- Related requirement: D-170 read-only actionable guidance; D-171 fixed deck,
  no ancestor clipping, and 200% text contract.
- Expected: every visible `Focus this goal` action and the Build drawer action
  remain inside the viewport and above navigation at 320/393px, including 32px
  root text.
- Actual: `Focus this goal` is outside or covered by navigation in the retained
  Upgrades probes at 320px/16px, 320px/32px, and 393px/32px. The retained
  Build 393px/32px surface also reports overflow. The candidate's focused
  challenge tests do not cover these retained action-hit boundaries.
- Reproduction: run the retained command above; failures are in
  `tests/e2e/round-123-surface-sweep.spec.ts` and
  `tests/e2e/round-148-upgrades-focus-deck.spec.ts`. The canonical details are
  in `.cache/verification/round-249-final/root-browser-pwa.log`.
- Concrete evidence: hit-test output shows two `Focus this goal` buttons with
  the navigation element winning at their expected coordinates; the isolated
  run reproduces both Upgrades cases and the 393px/32px Build overflow.

### V-249-003 — Simultaneous goals overrun the bounded opening deck

- Severity: Major; blocks acceptance.
- Related requirement: D-171 fixed-deck/no-scroll amendment; simultaneous
  goals and progressive-disclosure presentation requirements.
- Expected: the compact goal rail and post-onboarding opening deck remain
  bounded at 320/393px and 200% text; three live goals must fit without page
  or region overflow, and malformed pins must not change that geometry.
- Actual: the retained simultaneous-goals suite reports region overflow for
  three live goals at 320px and 393px and for the malformed-pin 200% case. The
  opening-deck suite reports 58px region overflow at 320px/200% after reload.
- Reproduction: run the retained command above and inspect
  `tests/e2e/round-224-opening-deck.spec.ts` and
  `tests/e2e/round-234-simultaneous-goals.spec.ts`; canonical evidence is in
  `.cache/verification/round-249-final/root-browser-pwa.log`.
- Concrete evidence: the independent run fails all three simultaneous-goals
  cases and both opening-deck overflow cases; the root browser records the
  same 58px overflow.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance/battery/
  thermal measurements, and the parked M7B commercial gate remain outside the
  development profile under D-044.
- The canonical root browser stopped at its failing PWA lane, so its later
  Pages checks were not included in that process; the separate Pages command
  passed 2/2.

## Residual risks

- The candidate's focused feature lane passing does not override the retained
  fixed-deck failures. The implementation needs a layout/action-density repair
  before a fresh verifier can consider the challenge feature accepted.
- Canonical retained failures in `round-130`, `round-138`, `round-225`, and
  older verifier suites need separate isolation after the fixed-deck defects
  are repaired; this report does not silently mark them passed.
- Vite emits the existing large-chunk advisory; production audit reported no
  dependency vulnerabilities.
