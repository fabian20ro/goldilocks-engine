# Verification Round 133 — contextual info and minimal command deck

Candidate SHA: `f17ae2ab23fad02a46c689008559b23e21e0bf25`

VERDICT: FAIL

## Scope and authority

- Evaluated exactly the supplied candidate SHA. `git rev-parse HEAD` matched it
  before verifier edits; the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, `catalog.json`, plan §§20.2–20.7, 23, 27,
  29, and 34, and decisions D-044, D-045, D-067, and D-068.
- Checklist: one contextual info surface across all eight destinations;
  Close/Escape/focus and destination-change lifecycle; minimal visible copy
  without hiding live values, blockers, outcomes, or next actions; Jobs
  Cost/Net/Delivery and dispatch recognition; 44px controls; fixed no-scroll
  decks at 320×693 and 393×742 at normal and 200% text; reduced motion;
  save/reload/offline/recovery; and browser error/startup cleanup.

## Environment and setup

- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, repository Playwright
  `1.61.1`, and the repository-local Chromium/browser and npm caches.
- The verifier changed only `.agent/verification/catalog.json`, this report,
  and `tests/e2e/verifier-round-133-independent.spec.ts`.
- Native VoiceOver/TalkBack, physical battery/thermal measurements, and strict
  WebKit commercial evidence remain parked under D-044 and are not development
  verdict gates.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | PASS: exact candidate matched, initial tree was clean, and status parsed. |
| `E2E_PORT=4743 VERIFY_EVIDENCE_DIR=.cache/verification/round-133-verifier ... ./scripts/verify --profile=development` | The unprivileged run passed catalog/setup/format/lint/typecheck/unit, then stopped at the balance lane because the sandbox denied the `tsx` IPC pipe (`listen EPERM`). |
| Identical development verify with `E2E_PORT=4743`, repository-local caches, and scoped host permission | Catalog, setup, format, lint, typecheck, 81 unit files/419 tests, all deterministic balance lanes, build, and production audit (0 vulnerabilities) passed. Root browser/PWA ran 335 tests: 320 passed and 15 failed. |
| Canonical root browser failures in `.cache/verification/round-133-verifier-escalated/root-browser-pwa.log` | Failures reproduce the 200% fixed-deck boundary: Jobs Queue/Pause/Clear controls below the bottom navigation, plus related retained large-text/hit-testing probes. The candidate-authored Round-133 suite itself passed 3/3. |
| `E2E_PORT=4744 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-133-independent.spec.ts` | The first launch was blocked by sandbox loopback `listen EPERM`; the identical scoped host-permission launch ran both independent portrait tests and failed both at the Jobs 200% boundary. |
| `npx prettier --write tests/e2e/verifier-round-133-independent.spec.ts`; independent Playwright run | PASS for formatting; the independent probe recorded `documentOverflow: 0` and `regionOverflow: 0`, but clipped controls in both viewports. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-067: one contextual ⓘ per destination, concise live facts/next choice, no mutation/navigation | Independent probe traversed Build, Jobs, Career, Upgrades, Inspect, Research, Lab, and World at 320 and 393; one 44px trigger opened the named dialog. | Met on normal text. |
| D-067: Close/Escape restores focus and destination lifecycle remains stable | Independent probe confirmed close focus and Escape focus restoration for every destination at both portraits; candidate suite also passed its lifecycle test. | Met on normal text. |
| D-068: Jobs Cost/Net/Delivery, compact first-session CTA, exact dispatch settlement recognition | Candidate `round-133-minimal-info.spec.ts` passed its Jobs/settlement/dispatch checks (3/3 canonical tests). | Met in exercised normal/settlement flows. |
| M7C-DENSITY-001 / D-067 compatibility: fixed, no-scroll command deck; primary actions above bottom navigation at 320/393 and 200% text | Normal-text independent deck sweep passed. At 32px root text, independent evidence found Queue 10, Pause, and Clear waiting tasks with bottom `693.21875`; nav top was `621` at 320×693 and `670` at 393×742. Canonical retained suites fail the same boundary. | **Not met — V-133-001.** |
| 44px targets, horizontal overflow, reduced motion, keyboard lifecycle | The info trigger measured at least 44×44 and normal-text flows passed; both independent runs recorded no horizontal overflow before the large-text assertion. The final browser-error assertion was not reached after the deterministic clipping failure. | Partial; blocked by V-133-001 for the required large-text matrix. |
| M7D save/reload/offline/malformed recovery and truthful state | Unit/save-stability and canonical normal-portrait recovery/PWA tests passed. Large-text retained recovery/fixed-deck probes failed on the same clipped-control boundary. | Semantic persistence met; full UI lifecycle boundary not met. |
| D-044 parked M7B WebKit/native/performance matrix | Development profile records it as parked; no claim made. | Parked, outside this verdict. |

## Rule-of-Three evidence

1. **Normal** — All eight destinations expose the contextual info action;
   dialog close/Escape focus behavior and normal portrait deck geometry pass.
2. **Boundary** — With `document.documentElement.style.fontSize = "32px"`,
   both 320×693 and 393×742 Jobs decks place Queue, Pause, and Clear waiting
   tasks below the fixed navigation; Queue is also center-hit by navigation at
   320×693. The independent screenshots and canonical traces show the same
   clipped action state.
3. **Lifecycle neighbor** — Save-stability, reload/offline, malformed recovery,
   reduced-motion setup, and dispatch settlement lanes were exercised. The
   required large-text recovery/deck assertions remain exposed to the same
   layout defect, so the candidate cannot be accepted as a fixed-deck release.

## Findings

### V-133-001 — Jobs actions are clipped below the fixed navigation at 200% text

- **Severity:** high; blocks PASS.
- **Related requirement:** `M7C-DENSITY-001`; D-067 compatibility contract;
  D-068 Jobs action surface.
- **Expected:** At 320×693 and 393×742 with 200% text, the fixed command deck
  has no page/nested vertical scroll and every visible player action remains
  above the bottom navigation and hit-testable.
- **Actual:** The Jobs 200% deck renders `Queue 10 · locks $1.40 → $0.02`,
  `Pause`, and `Clear waiting tasks (0)` to `bottom: 693.21875`. The bottom-nav
  top is `621` at 320×693 and `670` at 393×742. The 320 Queue center resolves
  to the Upgrades navigation button. Horizontal and region overflow are zero,
  so the controls are clipped rather than made reachable by scrolling.
- **Reproduction:** From a clean candidate checkout, run the independent
  Playwright command above; both viewport cases fail at `Jobs 200%`. The
  canonical root lane independently reports the same controls in
  `round-123-surface-sweep`, `verifier-round-126-hit-testing`, and
  `verifier-round-128-independent`.
- **Concrete evidence:** `test-results/verifier-round-133-indepen-2426a-o-clipped-controls-at-320px/test-failed-1.png`,
  `test-results/verifier-round-133-indepen-88e15-o-clipped-controls-at-393px/test-failed-1.png`,
  and `.cache/verification/round-133-verifier-escalated/root-browser-pwa.log`.

## Unverified areas and residual risks

- The independent test stops its final assertions after the deterministic
  clipping failure; canonical retained probes cover the remaining large-text
  destinations and show the same fixed-deck regression family.
- Native screen-reader speech quality, physical-device battery/thermal data,
  and strict WebKit commercial evidence remain unavailable and parked under
  D-044.
- No production implementation was changed. The candidate requires an
  implementer repair and a fresh verifier round.

