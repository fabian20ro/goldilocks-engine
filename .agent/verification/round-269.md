# Round 269 — UX Foundation independent verification

Candidate SHA: `5a7ee2f3cba801dd2c55bb8a962199388ee19924`

VERDICT: FAIL

## Environment and setup

- macOS arm64; Node `v26.8.1`; npm `11.19.0`.
- Vitest `4.1.12`; repository-pinned Playwright `1.61.1`.
- Candidate SHA was captured before verifier changes and matched the SHA supplied by the Orchestrator.
- `./scripts/agent-status` — passed before verification.
- `./scripts/setup` — passed; dependencies installed into the repository-local environment.
- The first loopback launch was denied with sandbox `EPERM`; the same pinned Playwright commands were rerun with scoped loopback permission and completed. Playwright-managed web servers exited with each run.

## Commands executed and results

| Command | Result |
| --- | --- |
| `npm run format:check` | PASS |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm run test:canonical-unit` | PASS — 168 files / 1,187 tests |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/ux-foundation.spec.ts --workers=1 --reporter=line` | PASS — 6/6 |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages -- --workers=1 --reporter=line` | PASS — 8/8 |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-269-ux.spec.ts --workers=1 --reporter=line` | FAIL — 4/6 passed; both modal focus-isolation probes failed |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-030.spec.ts -g 'restored offline policy performs one bounded freelance-only recovery' --workers=1 --reporter=line` | PASS — 1/1 in isolation |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-205-machine-specialization.spec.ts -g '320px enlarged text keeps the proposed preview and Apply hit-testable' --workers=1 --reporter=line` | PASS — 1/1 in isolation |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./scripts/verify --profile=development` | FAIL at `root-browser-pwa`: 742 passed, 4 failed. `setup`, format, lint, typecheck, unit, balance, build, and production audit (0 vulnerabilities) passed. Two historical aggregate failures passed in the focused reruns above; the two Round-269 failures reproduced. |

The verifier-owned probe is `tests/e2e/verifier-round-269-ux.spec.ts`. It covers real pointer hit-testing for all four Career allocations and details buttons at 320px, the same at 200% root text, Quick Start pointer blocking plus Escape/focus return, modal keyboard focus isolation, and Automation Profiles duration/Policy/Custom controls at 200% text.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Plan §20.2/§20.4 shared portrait shell, large targets, scalable text, reduced-motion-safe interaction | `tests/e2e/ux-foundation.spec.ts` 6/6; Pages 8/8; canonical browser lane; independent 320px/200% pointer probes | Partial; normal pointer and large-text controls pass, modal keyboard path fails below |
| Plan §20.5 item details: one surface, complete data, Escape/close and focus restoration; pointer/keyboard equivalence | Existing UX foundation and command-deck suites pass close/Escape/focus return; independent modal Tab probes | FAIL — dialogs do not isolate keyboard focus |
| D-202 layout contract: shared 44px/safe-area/overscroll guardrails | Independent Career and Automation hit-testing at 320px and 200% text; candidate 6/6 UX suite | PASS for exercised target seams |
| D-202 Quick Start overlay boundary: true dialog, pointer barrier, Escape, opener focus return, no state/navigation mutation | Independent pointer barrier and Escape/focus-return probe; candidate UX suite | Partial; pointer barrier, Escape, and return pass; keyboard focus trap fails |
| D-202 Career boundary: four compact rows, editable hours, dedicated details, no duplicated route selector | Independent real pointer activation at 320px and 200% text; all four inputs/details actions pass | PASS |
| D-202 Automation review boundary: Forecast and Policy/Custom visible; 1h/4h/8h persistent; compact preview before Apply | Independent 200% profile probe; retained Round-268 suite 4/4 | PASS for exercised controls |
| M7A navigation and retained mobile/PWA behavior | Canonical lane reached 742 tests; Pages suite 8/8; retained suites through Round 268 passed except two historical aggregate flakes | No new navigation/PWA regression found; release gate remains FAIL because of V-269-001 |

## Findings

### V-269-001 — Major — `aria-modal` overlays allow keyboard focus to escape

- Related requirements: Plan §20.5 item-details accessibility and keyboard equivalence; D-202 Overlay boundary.
- Expected: Quick Start is a true modal dialog. The contextual Build Info surface also renders as `role="dialog" aria-modal="true"`. While either is open, Tab/Shift+Tab must remain within the labeled dialog and keep a reachable close action. Escape must dismiss and restore focus to the opener.
- Actual: Pointer backdrop, Escape, and opener focus restoration work, but Tab leaves both dialogs and reaches fixed navigation/background controls. The background remains keyboard-active despite `aria-modal="true"`.
- Reproduction:
  1. Run `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-269-ux.spec.ts --workers=1 --reporter=line`.
  2. In `UX verifier: Quick Start keeps keyboard focus inside its modal`, open Help / Quick start at 393×742 and press Tab 20 times. The probe records outside-dialog focus: `Build | Jobs | Career | Upgrades | Inspect | Research | Lab | World | This pipeline laboratory requires JavaSc | Skip to controls | Open contextual info | Help and motion settings | Inspect workstation state | Open feature unlock map: First settlement, 0/1 settlement`.
  3. In `UX verifier: contextual Info modal keeps keyboard focus inside`, open Build Info and press Tab 12 times. The probe records outside-dialog focus: `Inspect workstation state | Open feature unlock map: First settlement, 0/1 settlement | Configure current pipeline presentation | Observe current pipeline presentation | Open module drawer | Toggle shadow evaluation | Select Input stage | Request Buffer. EQUIPPED. Reliable intake with a small queue. | Select Prepare stage | Basic Cleaner. EQUIPPED. Rejects malformed input and makes failures legible. | Select Runtime stage | Quantized Model. EQUIPPED. Fits modest hardware; trades some quality for speed.`
- Concrete evidence: both independent tests fail on the candidate; the same two tests fail in the canonical 746-test root browser lane while the other four verifier probes pass.
- Blocks acceptance: yes. A keyboard user can activate navigation and background actions while a declared modal is open, violating the dialog contract and equivalent keyboard path.

The canonical aggregate also reported `tests/e2e/verifier-round-030.spec.ts` and `tests/e2e/verifier-round-205-machine-specialization.spec.ts` failures. Each passed its exact focused test in isolation, matching the retained aggregate-flake history; neither is recorded as a new Round-269 finding. The canonical aggregate failure is nevertheless retained above rather than hidden.

## Unverified areas

- Native VoiceOver/TalkBack and physical-device touch/screen-reader behavior were not available in this repository lane.
- WebKit, native accessibility, and performance lanes remain the D-044 parked commercial gate and were not substituted for Chromium evidence.
- Manual contrast and human visual review were not a release gate; automated geometry and screenshot evidence were retained by the candidate.

## Residual risks

- The focus-isolation defect is shared by Quick Start and contextual Info and may affect other dialog surfaces that rely on `aria-modal` without an explicit focus trap or inert background.
- Background navigation activation while a modal is open can change the user's visible context and undermine one-handed keyboard/switch navigation, even though the modal's Escape path itself restores focus correctly.
- The two historical aggregate browser flakes make the full gate timing-sensitive; focused isolation passed, but the aggregate failure remains evidence and should not be relabeled as a pass.
