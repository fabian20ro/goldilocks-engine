# Verification Round 127 — large-text portrait hit-target repair

Candidate SHA: `585b1d3d58c4217c8dde416997355244fb48dda0`

VERDICT: PASS

## Scope and authority

- Evaluated exactly the supplied candidate. `git rev-parse HEAD` matched the
  supplied SHA before any verifier edit and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, and `catalog.json`.
- Read the exact compact-surface authorities in `plan.md` §§20.4–20.6 and
  24.6, `.agent/DECISIONS.md` D-053–D-060, `.agent/RELEASE_ACCEPTANCE.md`,
  and immutable Rounds 121–126. The checklist covered fixed command surfaces,
  primary-control reachability, 44px targets, 320×693 and 393×742, 200% text,
  malformed-save recovery, reload, offline Pages behavior, and console errors.
- The candidate changes presentation CSS only. Simulation, Worker commands,
  save schema, navigation state, accounting, and PWA behavior remained under
  regression coverage.

## Environment and setup

- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, repository Playwright
  `1.61.1`, pinned Chromium from `.cache/ms-playwright`, and repository-local
  npm/browser caches.
- The first unprivileged canonical attempt stopped at the known macOS `tsx`
  IPC `EPERM`; the exact command was rerun with scoped host permission. The
  focused browser lane likewise required host permission to bind its loopback
  preview server. No verification process remained after completion.
- Native VoiceOver/TalkBack, physical battery/thermal, and strict WebKit
  offline top-level reload remain the explicitly parked D-044 commercial gate.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | Candidate matched; initial tree clean; status parsed successfully; Round 126 was the unresolved prior FAIL. |
| `E2E_PORT=4534 VERIFY_EVIDENCE_DIR=.cache/verification/round-127-final ... ./scripts/verify --profile=development` | Stopped at the known unprivileged `tsx` IPC `EPERM` during balance after format, lint, typecheck, and 419 unit tests passed. |
| `E2E_PORT=4534 VERIFY_EVIDENCE_DIR=.cache/verification/round-127-final-escalated ... ./scripts/verify --profile=development` | PASS: catalog, setup, format, lint, typecheck, 81 unit files/419 tests, all deterministic balance lanes, build, production audit with 0 vulnerabilities, 307 root browser/PWA tests, and 2 Pages/offline tests. Development summary retained `m7b-commercial-gate=blocked` under D-044. |
| `E2E_PORT=4535 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-126-hit-testing.spec.ts tests/e2e/verifier-round-124-status-boundary.spec.ts tests/e2e/verifier-round-123-independent.spec.ts --config=playwright.config.ts --reporter=line` | First unprivileged launch stopped at loopback `EPERM`; exact command rerun with host permission and passed 10/10. |
| `git diff --check 585b1d3d58c4217c8dde416997355244fb48dda0 HEAD` | PASS. |

The setup install emitted existing development-dependency audit warnings. The
production-only audit in the canonical gate reported zero vulnerabilities.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| M7A stable eight-destination routing and retained PWA behavior | Canonical 307 root browser/PWA tests and 2 Pages/offline tests | Met for the exercised development lane |
| D-053–D-060 fixed command surfaces at 320×693 and 393×742, normal and 200% text, no clipped targets | Canonical browser lane, retained Round-121/122/123/124 matrices, and independent Round-126 hit-testing probe | Met |
| Build module card, Career hours input, and Upgrades details disclosure remain independently actionable at large text | `verifier-round-126-hit-testing.spec.ts`, 4/4 at 320/393 and 16/32px roots | Met; Round-126 findings V-126-001 through V-126-003 resolved |
| M7C summaries and primary actions remain reachable | Canonical browser lane and independent all-page surface audit | Met |
| M7D malformed-save recovery, dismissal, persistence, reload, and offline lifecycle | Round-123 recovery probes, Round-124 status boundary, canonical save-stability and Pages/offline lanes | Met for exercised recovery paths |
| Existing engine, save schema, accounting, balance, and production audit | 419 unit tests, all deterministic balance lanes, build, and production audit with zero vulnerabilities | Met |
| M7B native/WebKit/performance gate | D-044 | Parked commercial infrastructure/operator gate, not a candidate defect |

## Rule-of-Three evidence

1. **Normal** — At 16px root text, all eight destinations and their paged
   surfaces remain fixed, non-scrolling, and center-hit-testable at 320×693 and
   393×742.
2. **Boundary** — At 32px root text, the repaired Build module/action row,
   Career evening-hours input/Run action, and Upgrades details/action row remain
   distinct and actionable. Long/tampered recovery copy remains bounded above
   navigation at both widths.
3. **Lifecycle** — Malformed-save recovery survives reload, dismissal and
   offline/Pages resume. The complete canonical suite retains onboarding,
   queueing, placement, navigation, and reduced-motion behavior.

## Findings

Round-126 findings `V-126-001`, `V-126-002`, and `V-126-003` are resolved by
the candidate's bounded large-text rows and separation of adjacent controls.
The independent center hit-testing probe passes all four portrait/scale cases.
Immutable Round-126 remains unchanged.

## Unverified areas and residual risks

- Native VoiceOver/TalkBack speech, physical-device battery/thermal baselines,
  and strict WebKit offline top-level reload remain unavailable and explicitly
  parked under D-044. They are outside this development-candidate verdict.
- Development dependency audit warnings remain separate from the passing
  production audit.
- Large-text card compaction intentionally shortens lower-priority duplicate
  copy. The existing Details surfaces retain the complete route information.

Verifier-authored evidence from Round 126 and this immutable report are
committed separately from production implementation changes.
