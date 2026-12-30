# Round 271 — UX Foundation independent verification

Candidate SHA: `57343eb6ae1d506230b58e9c53d077343dece39d`

VERDICT: FAIL

## Scope and authority

- Authority read: `AGENTS.md`, `.codex/agents/verifier.toml`, `plan.md`
  §§20.2, 20.4, and 20.5, D-202 in `.agent/DECISIONS.md`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, and immutable
  Rounds 269 and 270.
- Candidate scope: the D-202 UX foundation, including shared portrait
  guardrails, true modal behavior, focus isolation/restoration, compact Career
  and Automation surfaces, and retained navigation, placement, accounting,
  persistence, and PWA behavior.
- Before any verifier file was changed, `git rev-parse HEAD` returned the
  candidate SHA supplied by the Orchestrator. The initial worktree was clean.

## Environment and setup

- macOS arm64; Node `v26.8.1`; npm `11.19.0`.
- Vitest `4.1.12`; repository-pinned Playwright `1.61.1`.
- `./scripts/agent-status --json` succeeded before verification.
- `./scripts/setup` succeeded. The first unprivileged loopback launch was
  denied with `EPERM`; the same pinned Playwright commands were rerun with
  scoped loopback permission. Web servers exited after each completed run.
- Browser probes used fresh contexts at 320×693 and 393×742 CSS pixels.

## Commands executed and results

| Command | Result |
| --- | --- |
| `./scripts/setup` | PASS |
| `npm run format:check` | PASS |
| `npm run lint` | PASS |
| `npm run typecheck` | PASS |
| `npm run test:canonical-unit` | PASS — 168 files / 1,187 tests |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/ux-foundation.spec.ts tests/e2e/verifier-round-269-ux.spec.ts tests/e2e/verifier-round-270-ux.spec.ts tests/e2e/command-deck.spec.ts tests/e2e/first-session.spec.ts tests/e2e/navigation-affordance.spec.ts tests/e2e/phase-4-currency.spec.ts tests/e2e/verifier-round-069.spec.ts --workers=1 --reporter=line` | PASS — 50/50 |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-271-ux.spec.ts --workers=1 --reporter=line` | FAIL — all four focus-containment cases failed at 320/393px |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-271-ux.spec.ts --grep "closes|closes and restores" --workers=1 --reporter=line` | FAIL — module drawer Escape failed at 320/393px; personal-records Escape/focus-return passed at 320/393px |
| `./scripts/verify --profile=development` | FAIL — the root browser/PWA lane captured six Round-271 failures; setup, format, lint, typecheck, canonical unit, balance, build, and production-audit lanes completed successfully. Two additional archived browser failures visible during the long aggregate run passed in an immediate scoped 2/2 rerun and are treated as non-reproducible runner noise, not candidate findings. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-205-machine-specialization.spec.ts tests/e2e/verifier-round-145-adversarial.spec.ts --grep "enlarged text keeps the proposed preview and Apply hit-testable|return briefing is session-local" --workers=1 --reporter=line` | PASS — 2/2; retained failures from the aggregate were not reproducible |

The verifier-owned probe is `tests/e2e/verifier-round-271-ux.spec.ts`. It
exercises modal forward-tab containment and Escape/focus restoration for the
Build module drawer and Personal records surface at both required portrait
widths. The independent probe intentionally treats `role="dialog"
aria-modal="true"` as a modal contract: focus must remain inside until close,
Escape must close, and the originating control must regain focus.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Plan §§20.2/20.4 shared portrait shell, 44px targets, scalable text, and responsive density | Candidate UX suite, retained Round-269/270 suites, 50-test focused regression lane | PASS for exercised seams |
| Plan §20.5 details: live details, replacement, close/Escape, focus restoration, and equivalent keyboard path | Retained `command-deck`, `first-session`, and focused UX suites | PASS for previously repaired details/placement seams; modal surfaces below fail |
| Plan §20.5 true modal exception: a correctly labeled modal may trap focus and must expose equivalent keyboard close/recovery | Independent Round-271 probe at 320/393px; source inspection of all `aria-modal="true"` surfaces | FAIL — Build module drawer and Personal records claim modal semantics but do not isolate focus; Build drawer also ignores Escape |
| D-202 shared target/safe-area/overscroll rules | Candidate geometry, portrait, unit, balance, and focused browser lanes | PASS for exercised target seams |
| D-202 Quick Start true dialog: pointer barrier, Escape, opener restoration, and keyboard isolation | `ux-foundation.spec.ts`, Round-269/270 retained probes, focused 50/50 lane | PASS |
| D-202 compact Career rows and dedicated details | Round-269 focused suite and retained portrait coverage | PASS |
| D-202 Automation Forecast vs Policy/Custom review and compact preview | Round-269/270 focused suites and retained UX coverage | PASS |
| M7A narrow navigation, placement handoff/recovery, and exact settlement accounting | `navigation-affordance.spec.ts`, `first-session.spec.ts`, `phase-4-currency.spec.ts`, `verifier-round-069.spec.ts` in focused lane | PASS |
| Startup, build, unit, deterministic balance, production audit, and retained root/PWA regression behavior | Development canonical gate; focused two-test rerun for aggregate-only archived failures | PASS for completed non-browser lanes; root browser gate remains failed by Round-271 probes |
| Parked M7B WebKit/native/performance gate | INDEX/D-044 route | Unverified; parked and not a blocker for this development-scope finding report |

## Findings

### V-271-001 — Major — Build module drawer is not a functioning modal

- Related requirement: Plan §20.5 modal/details keyboard contract and D-202
  overlay boundary.
- Expected: A surface rendered as `role="dialog" aria-modal="true"` keeps
  Tab and Shift+Tab inside the dialog, closes on Escape, and returns focus to
  the control that opened it. If the drawer is intended as a non-modal details
  disclosure, it must not claim modal semantics and must retain the native
  details lifecycle instead.
- Actual: The Build module drawer declares `role="dialog" aria-modal="true"`
  but has no shared focus scope or Escape listener. At both 320×693 and
  393×742, forward Tab leaves the drawer and reaches background controls. At
  both widths, Escape leaves the drawer visible and does not restore focus to
  `Open module drawer`.
- Reproduction:
  1. Run
     `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-271-ux.spec.ts --grep "module drawer" --workers=1 --reporter=line`.
  2. At either 320×693 or 393×742, open Build and click `Open module drawer`.
  3. Press Tab repeatedly. Observe focus reaches `Toggle shadow evaluation`,
     stage selectors, and other background controls outside the dialog.
  4. Press Escape. Observe the `Build module drawer` remains visible and the
     opener is not restored.
- Concrete evidence: The independent probe failed all four module-drawer
  cases (focus containment and Escape) across both widths. Captured Playwright
  focus labels include `Toggle shadow evaluation`, `Select Input stage`, and
  each background stage selector; Escape assertions report the dialog still
  visible.
- Blocks acceptance: yes. This violates modal keyboard isolation and leaves a
  keyboard user inside an overlay that cannot be dismissed with the required
  keyboard affordance.

### V-271-002 — Major — Personal records modal leaks focus to the app shell

- Related requirement: Plan §20.5 modal/details keyboard contract and D-202
  overlay boundary.
- Expected: The `Personal records` surface must either be a correctly labeled
  modal with trapped Tab/Shift+Tab focus, Escape close, and opener restoration,
  or a non-modal details disclosure with matching non-modal semantics. A
  `role="dialog" aria-modal="true"` surface cannot expose background controls
  in its keyboard cycle.
- Actual: The Personal records popover declares `role="dialog"
  aria-modal="true"` and does close on Escape with opener restoration, but it
  has no focus trap. At both required widths, forward Tab exits the popover and
  reaches `Info`, `Open workload comparison`, bottom tabs, the skip link, and
  the contextual-info/help controls.
- Reproduction:
  1. Run
     `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-271-ux.spec.ts --grep "personal records popover" --workers=1 --reporter=line`.
  2. At either 320×693 or 393×742, open Jobs, activate the Personal records
     control, and press Tab repeatedly.
  3. Observe focus moves outside `data-testid="performance-popover"` to the
     app shell and navigation controls.
  4. Press Escape. The popover closes and the opener is restored; this passing
     recovery path does not repair the focus-leak failure.
- Concrete evidence: The independent probe failed both focus-containment cases
  with outside labels including `Info`, `Open workload comparison`, `Pause`,
  `Build`, `Jobs`, `Career`, `Upgrades`, `Inspect`, `Research`, `Lab`, `World`,
  `Skip to controls`, `Open contextual info`, and `Help and motion settings`.
  The separate Escape probe passed both width cases, isolating the defect to
  keyboard containment rather than close/return behavior.
- Blocks acceptance: yes. `aria-modal="true"` falsely promises background
  isolation to assistive technology while keyboard users can activate unrelated
  app controls.

## Unverified areas

- Native VoiceOver/TalkBack, physical-device touch, and WebKit behavior were
  unavailable in this repository lane. They remain the parked D-044/M7B
  commercial gate and were not substituted with Chromium evidence.
- Manual visual/contrast review and device performance, battery, and thermal
  measurements were not release gates for this development-scope round.
- Full-release hosted/deployment evidence was not run because the development
  candidate already fails correctable browser behavior.

## Residual risks

- Two other `aria-modal="true"` surfaces were covered by the retained modal
  probe and passed; the uncovered Build and Personal records surfaces show the
  shared focus contract is not yet applied consistently across the shell.
- If either surface is intentionally non-modal, simply adding a focus trap
  would be the wrong UX contract; its ARIA semantics, Escape lifecycle, and
  opener return must be made coherent as one decision.
- The aggregate root browser run also exposed two archived failures that passed
  in a direct 2/2 rerun; these are recorded as runner noise rather than hidden,
  unresolved candidate findings.
