# Verification Round 215 — progressive disclosure, visual progression, and economy

Candidate SHA: `5c83953a6f21ba6a57b88e8544981b3aa96f76be`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier edits; it matched the supplied
  candidate exactly and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live agent status,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the catalog, the
  full `plan.md`, complete `.agent/DECISIONS.md`, and the applicable immutable
  archive route through Round 214 and the accepted Round 213 boundary.
- The checklist covers D-132 progressive disclosure, real durable gates,
  earned room layers, visual telemetry/discovery composition, economy pacing
  and viable-route guardrails, M7C editorial/fixed-deck/no-scroll behavior,
  and retained M7D save/PWA/navigation boundaries.

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`; npm `11.19.0`; Playwright `1.61.1` with repository-local
  `.cache/ms-playwright` browser storage.
- Pinned Vite/Playwright loopback servers required scoped host access in this
  sandbox; all launched servers and browser workers exited after each lane.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status --json` | Candidate matched exactly; initial worktree clean; status parsed successfully. |
| `npm exec vitest run --coverage=false src/ui/progressionDisclosure.test.ts src/ui/researchView.test.tsx src/simulation/progressionBalance.test.ts --reporter=dot` | Passed: 3 files, 16 tests. |
| `npm run balance:progression` | Passed: 41 seeds, zero failures; module `$4` by 3 jobs, rig `$14` by 15 jobs, expansion 11.161–14.768h, full catalogue 29.118–35.593h, strategy nets `$1.239` / `$1.463` / `-$0.065`. |
| `E2E_PORT=5714 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/progression-disclosure.spec.ts --config=playwright.config.ts` | Passed: 4/4 candidate progression tests at 320/393 and the late Lab layer. |
| `E2E_PORT=5718 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-214-progression.spec.ts --config=playwright.config.ts` | Passed: 2/2 alternate recognition and fresh 320px map/reload independent probes. |
| `E2E_PORT=5722 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-123-surface-sweep.spec.ts tests/e2e/verifier-round-121-compact.spec.ts tests/e2e/verifier-round-123-independent.spec.ts tests/e2e/verifier-round-205-machine-specialization.spec.ts tests/e2e/command-deck.spec.ts --config=playwright.config.ts` | Failed 3/25: Upgrades at 393/32 reported 3px overflow in all three retained fixed-deck probes; other 22 passed, including 320/32 and Machine Specialization. |
| `E2E_PORT=5724 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- --config=playwright.config.ts` | Full root browser lane: 498 passed, 7 failed. Three failures are the same Upgrades 393/32 overflow; three recovery-boundary failures report the covered NEXT/Earn control at 320/393; one Auto Jobs 320 timeout was not reproducible in three focused repeats. |
| `E2E_PORT=5732 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-128-independent.spec.ts --config=playwright.config.ts` | Reproduced deterministically: 3/6 passed, with Upgrades 393/32 overflow and recovery control coverage failures at both 320 and 393. |
| `E2E_PORT=5734 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-175-auto-jobs.spec.ts --grep "320px" --repeat-each=3 --config=playwright.config.ts` | Passed 3/3 focused repeats; the full-lane Auto Jobs timeout is recorded as host/timing noise, not a candidate finding. |
| `npm run format:check && npm run typecheck -- --pretty false && npm run lint -- --max-warnings 0` | Passed. |

## Requirement matrix

| Applicable requirement | Evidence | Result |
| --- | --- | --- |
| D-132 disclosure: one actionable starter route, optional discovery map, real Research/World/Automation/Prestige gates, and no misleading completed route | Candidate unit/E2E plus independent alternate-recognition probes passed. | Met on exercised normal/gate paths. |
| D-132 visual progression: earned room layers, current/nearest milestone, and telemetry/discovery separation | Candidate progression tests and visual inspection of fresh/module/expansion/Lab captures passed; the compact discovery summary is present and telemetry is lower-left. | Met on normal paths; recovery layering fails V-215-002. |
| D-132 navigation: stable eight destinations, muted locked previews, labels return at durable gate | Independent competition/product recognition probe passed; retained navigation and full root browser checks passed. | Met on exercised paths. |
| D-132 economy guardrails and plan §20.6 viable first-session routes | Progression unit tests and deterministic 41-seed balance output passed with declared bounds and zero failures. | Met on exercised deterministic paths. |
| M7C-DENSITY-001 / plan §20 fixed-deck, no-scroll, 44px, text-scale, lifecycle | Retained surfaces pass at 320/32 and normal 393, but Upgrades 393/32 overflows by 3px and recovery leaves NEXT/Earn covered. | **Fail — V-215-001, V-215-002** |
| D-057 recovery notice remains non-modal and unrelated shell controls remain reachable | Round-128 independent recovery probe reports `covered: true` for the visible `NEXT/Earn 0/1 settlement` control at both portraits. | **Fail — V-215-002** |
| M7D save/recovery/PWA and root/Pages lifecycle regression boundary | Full root browser suite reached save/PWA cases; retained save, PWA, and Pages tests passed during the lane. | Met on exercised paths; candidate presentation failures block overall acceptance. |
| Reproducible setup, static checks, balance, and browser startup/cleanup | Setup via pinned Playwright, format, typecheck, lint, focused unit, balance, root browser, and process cleanup completed. | Met. |
| Parked M7B WebKit/native/performance commercial gate | Development profile remains the named local candidate lane under D-044. | Unverified by design; not a candidate defect. |

## Rule-of-Three evidence

1. **Normal:** Fresh 320/393 progression, alternate recognition, room-layer
   screenshots, deterministic economy sweep, focused unit tests, and normal
   command-deck browser checks passed.
2. **Boundary:** At the closest portrait/text boundary, the 393×742/200%
   Upgrades deck exceeds its region by 3px. The malformed/recovery boundary
   also shows the new NEXT/Earn control physically covered by the recovery
   notice at both 320 and 393.
3. **Lifecycle/cross-feature:** Reload/recovery probes, save/PWA/Pages lanes,
   reduced-motion/keyboard/touch retained suites, and full root-browser
   regression coverage ran. Recovery retains the notice but fails the required
   unrelated-control reachability due to the new discovery control.

## Findings

### V-215-001 — Major — locked Auto Upgrades preview adds 3px overflow at 393px/200% text

- Related requirement: D-132 disclosure/visual boundary; M7C-DENSITY-001;
  plan §§20.2, 20.4, 20.5, 20.7.
- Expected: every fixed command surface remains bounded with no document or
  gameplay-region vertical overflow at representative portraits and 200%
  text. A locked Auto Upgrades preview may name its gate, but cannot push the
  Upgrades page outside its fixed deck.
- Actual: at 393×742 with the root text set to 32px, the Upgrades region
  reports `scrollHeight=673` against a `clientHeight=670`, i.e. `overflow=3`.
  The 320×693/32px special-case remains contained, so this is a width-specific
  candidate regression from the new locked header preview.
- Reproduction: run
  `E2E_PORT=5732 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e
  -- tests/e2e/verifier-round-128-independent.spec.ts --config=playwright.config.ts`.
  The 393/32 case fails at `tests/e2e/verifier-round-128-independent.spec.ts:96`.
  The same value is independently reported by
  `round-123-surface-sweep.spec.ts`, `verifier-round-121-compact.spec.ts`, and
  `verifier-round-123-independent.spec.ts`.
- Concrete evidence: `src/ui/App.tsx` renders `progression-header-preview`
  when Auto Upgrades is locked; the candidate CSS supplies a narrow 320px
  height compensation but no equivalent 393px compensation. The retained
  probes consistently report `regionOverflow=3`, with no horizontal overflow.
- Blocks PASS: yes.

### V-215-002 — Major — NEXT discovery control is covered by recovery notice

- Related requirement: D-132 disclosure/visual boundary; D-057 recovery
  notice boundary; M7C-DENSITY-001; plan §§20.2, 20.4, 20.5.
- Expected: the durable recovery notice is non-modal: only its dismiss button
  captures input, while unrelated shell controls remain visible and reachable.
  The optional NEXT discovery control must not be hidden beneath the notice.
- Actual: at both 320×693 and 393×742, the independent recovery probe reports
  the visible `NEXTEarn0/1 settlement` control as `covered: true`; its bottom
  is 189.390625px while the navigation tops are 619.21875px and 668.21875px.
  The notice visually covers the workstation's upper-right discovery summary,
  so the player cannot open/dismiss that optional map until dismissing the
  recovery card.
- Reproduction: run the same Round-128 command above and inspect the two
  `recovery copy boundary survives reload` failures at lines 148/182. The
  independent hit-test result is emitted by
  `tests/e2e/verifier-round-128-independent.spec.ts`; the new control is
  mounted by `ProgressionDiscoveryMap` in `WorkstationHero` while the durable
  notice is rendered in the shell notice layer.
- Concrete evidence: the captured recovery screenshot shows the persisted
  tampered-copy card occupying the full upper deck while the hit-test probe
  names the covered control. This violates the D-057 non-modal reachability
  contract even though the notice's own Dismiss action remains reachable.
- Blocks PASS: yes.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked full-release
  M7B gate remain outside the development profile under D-044.
- The complete `./scripts/verify --profile=development` canonical gate has not
  yet run; it is the one final gate to run after this immutable report and
  catalog update are prepared. No verifier-authored production code has been
  changed.

## Residual risks

- The new locked header cue is sensitive to the 393px/200% fixed-deck budget;
  future gate-copy changes could reopen nearby portrait overflow seams.
- Recovery notices can mask optional discovery UI until dismissed; the same
  layering pattern should be checked for any future shell-level briefing.
- The full root lane had one Auto Jobs 320 timeout under suite load, but three
  isolated repeats passed; retain the focused journey as a timing-sensitive
  regression signal rather than treating it as a new deterministic defect.
- The existing large Vite chunk advisory remains non-blocking; no production
  dependency vulnerability was assessed in this round before the canonical
  gate.
