# Verification Round 135 — post-settlement Jobs fixed-deck repair

Candidate SHA: `73afecc18cec3a9ea25e5b8bc7e52eaa515fd653`

VERDICT: PASS

## Scope and authority

- Evaluated exactly candidate `73afecc18cec3a9ea25e5b8bc7e52eaa515fd653`.
  `git rev-parse HEAD` matched the supplied SHA before verifier edits; the
  initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, `.agent/verification/catalog.json`, the
  applicable `plan.md` M7C/M7D and fixed-deck sections, decisions D-044–D-071,
  and the unresolved Round-134 report. Independent checklist: contextual-info
  lifecycle; concise live Jobs copy; selected workload/Cost-Net-Delivery/Queue
  1; Queue/Pause/Clear reachability after first settlement; fixed no-scroll
  portrait geometry; 44px targets; reduced motion; save/reload/offline and
  malformed recovery; startup/cleanup; and browser errors.
- Verifier changed only this immutable report. No production implementation,
  tests, or fixtures were changed.

## Environment and setup

- macOS Darwin arm64; Node `v26.8.1`; npm `11.19.0`; repository Playwright
  `1.61.1`; pinned Chromium and npm caches under the repository.
- Development profile used. M7B WebKit/native/performance evidence remains
  parked under D-044 and is not a development-candidate verdict gate.
- The independent post-settlement probe starts from a blank save, dismisses
  Quick Start, queues the real starter workload, waits for settlement at 64×,
  checks 16px and 32px root text at 320×693 and 393×742, verifies the full
  action rail against fixed navigation and hit-testing, reloads, and records
  browser errors.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | PASS: exact candidate matched; initial tree clean; live status parsed successfully and routed the unresolved Round-134 finding to a fresh verifier. |
| `E2E_PORT=4801 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-134-independent.spec.ts tests/e2e/round-135-fixed-deck.spec.ts --config=playwright.config.ts --reporter=line` | PASS: 5/5. The independent probe and candidate fixed-deck coverage pass at both portrait widths, normal/200% text, settlement, hit-testing, reload, and browser-error boundaries. The first unprivileged launch could not bind the loopback port (`EPERM`); the identical scoped command was rerun with the repository's documented escalated launch permission and passed. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-135-verifier-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4802 ./scripts/verify --profile=development` | PASS: verification catalog, setup, format, lint, typecheck, 81 unit files/419 tests, all balance lanes, build, production audit (0 vulnerabilities), 343 root-browser tests, and 2 Pages/offline tests passed. Browser server and Playwright processes cleaned up. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-067: one contextual info action per destination, concise live facts/next choice, no mutation/navigation | Canonical root-browser suite and retained independent contextual-info probes traverse all eight destinations, including focus recovery and large-text boundaries. | Met. |
| D-068: readable Jobs Cost/Net/Delivery strip; no duplicate in-tab onboarding direction; truthful settlement/dispatch | Canonical Jobs portrait/settlement-density/provenance lanes pass; the independent post-settlement probe reaches the real starter settlement and confirms the compact accounting and action flow. | Met. |
| D-069 / `M7C-DENSITY-001`: at 200% text Queue/Pause/Clear remain above fixed navigation with no page/nested vertical scroll | Independent 320×693 and 393×742 probe passes at 32px root text; all controls are visible, hit-testable above navigation, and the gameplay region reports no disallowed overflow. Canonical retained fixed-deck, hit-testing, and all-page large-text lanes pass. | Met. |
| D-070: first-settlement outcome/accounting/comparison/action rail ordered and independently reachable | Fresh starter settlement probe passes the complete ordered outcome, comparison, Queue/Pause/Clear rail at both portraits and after reload. | Met. |
| M7D save/reload/offline/malformed recovery and truthful state | Canonical unit, save-stability, PWA update, offline Pages, settlement reload, malformed recovery, and provenance lanes pass; the focused probe verifies the repaired post-settlement deck after reload. | Met for exercised development-candidate scope. |
| 44px targets, reduced motion, horizontal overflow, startup/cleanup, page/console errors | Canonical root-browser suite and independent probe pass at both portraits; reduced-motion, touch/keyboard, reload/offline, hit-testing, and browser-error assertions pass. Server and browser processes terminate cleanly. | Met. |
| D-044 parked M7B WebKit/native/performance matrix | Development profile explicitly reports the parked commercial gate. | Parked; not claimed. |

## Rule-of-Three evidence

1. **Normal valid state** — Initial and settled Jobs flows pass at 320×693 and
   393×742 with normal text, including the compact accounting and ordered
   action rail.
2. **Closest recovery/adversarial boundary** — The same real settlement passes
   at 200% root text. Queue, Pause, and Clear remain above the fixed navigation,
   hit-test to their own controls, and do not create a hidden nested vertical
   surface.
3. **Lifecycle neighbor** — The settled deck is reloaded and rechecked; the
   canonical save/offline/PWA and malformed-recovery lanes also pass, so the
   repair survives the persistence boundary rather than only the initial DOM
   render.

## Findings

No unresolved findings. Round-134 finding `V-134-001` is resolved by the
independent 5/5 focused probe and the canonical 343-test root-browser lane.

## Unverified areas

- Full-release M7B WebKit, native VoiceOver/TalkBack, and physical mobile
  performance/battery/thermal evidence remain unavailable/parked under D-044.
- No production behavior outside the candidate's development-candidate scope
  was inferred from the passing development profile.

## Residual risks

- The fixed-deck CSS is presentation-sensitive; future changes to onboarding
  copy or settlement disclosures should retain the 320/393 and 32px focused
  boundary probe.
- M7B commercial-release evidence remains a separate gate and is not closed by
  this PASS.
