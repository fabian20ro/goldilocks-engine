# Verification Round 223 — opening funding shortcut fixed-deck boundary

Candidate SHA: `339d4c55e2ff468e9daa81b6285cf715b072cfe5`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before adding verifier-owned evidence. It
  matched the supplied candidate exactly and the candidate worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the verification
  catalog, the full `plan.md`, complete `.agent/DECISIONS.md`, the accepted
  Round 221 report, and the Round 222 immutable FAIL report.
- The checklist covers the repaired Round 222 fixed comparison row, the new
  post-onboarding funding path, fixed Jobs action geometry, 320/393 portraits,
  200% text, reload-safe state loading, explicit queue agency, and retained
  bottom-navigation reachability.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Playwright `1.61.1`.
- Playwright used the repository-local `.cache/ms-playwright` browsers and
  deterministic loopback ports. Local-process permission was required for
  browser servers and the canonical development lane. Processes were cleaned
  up after each lane.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | Candidate matched exactly; initial worktree clean; status parsed successfully. |
| `E2E_PORT=5733 ... verifier-round-134-independent.spec.ts round-133-minimal-info.spec.ts verifier-round-222-adversarial.spec.ts round-222-opening-run.spec.ts first-session.spec.ts` | 25/25 passed. The previous Round 222 post-settlement fixed-deck failures remain repaired. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-223-final ./scripts/verify --profile=development` | Catalog, setup, format, lint, typecheck, 1,011 unit tests, all deterministic balances, build, production audit, root Chromium/PWA 535/535, and Pages/offline 2/2 passed. The canonical run completed before this verifier-owned adversarial test was added. |
| `E2E_PORT=5745 ... verifier-round-223-adversarial.spec.ts` | 4/4 failed with the same post-onboarding fixed-deck defect at 320/393px and normal/200% text. |
| `npm run typecheck` after adding the verifier probe | Passed. |
| `git diff --check` | Passed. |

## Requirement matrix

| Applicable requirement | Evidence | Result |
| --- | --- | --- |
| Round 222 repair keeps the first-session funding shortcut in the existing comparison footprint | 25-test focused lane, including retained Round 133/134 probes | Met for the active onboarding settlement surface. |
| Funding shortcut remains explicit, forecasted, bounded, and player-triggered | Candidate implementation inspection and Round 222 adversarial lane | Met. |
| Jobs, Queue 10, Pause, and Clear remain reachable in every fixed portrait deck | Independent post-onboarding probe at 320/393px and 100/200% text | **Not met. V-223-001 blocks acceptance.** |
| No document or command-deck vertical overflow | Independent post-onboarding probe | **Not met.** |
| Canonical development, save, offline, and retained browser contracts | Canonical development lane and Pages/offline lane | Met outside the new post-onboarding state. |

## Rule-of-Three evidence

1. **Normal:** The candidate's repaired first-settlement surface passes the
   retained 320/393 normal/large fixed-deck probes and the fresh opening lane.
2. **Boundary:** A completed first-session save with three successful jobs,
   Auto Jobs unlocked, and a selected near-term GPU goal exposes the new
   `Queue 4 → GPU` shortcut. All four portrait/text-scale combinations fail
   the fixed-deck geometry assertion.
3. **Lifecycle/cross-feature:** The failing state is a durable post-onboarding
   save loaded before navigating to Jobs. The shortcut is explicit and visible,
   but its interaction with the existing Queue 10, Pause, and Clear actions
   creates the overflow. The retained reload path for the older settlement
   surface passes.

## Findings

### V-223-001 — Major — post-onboarding funding shortcut creates a third Jobs action row

- **Related plan requirement:** `plan.md` §§20.1, 20.2, 20.5, 20.6, and 27.
  D-140 and D-141 require the funding shortcut to use an already-budgeted
  fixed-deck footprint while preserving Queue 1, Queue 10, Pause, Clear, and
  no-scroll portrait behavior.
- **Expected behavior:** When the opening cue remains active after the finite
  onboarding rail, the funding shortcut must fit the existing Jobs action
  deck. Every visible action remains above bottom navigation at 320/393px and
  100/200% text, with zero command-deck overflow.
- **Actual behavior:** With a completed first-session save, three successful
  manual jobs, Auto Jobs unlocked, and the `raise-capacity` investment focus,
  Jobs renders `Queue 4 → GPU` as a child of `.job-actions`. The existing
  Queue 10, Pause, and Clear actions remain alongside it. The fixed grid gains
  a third row and pushes controls below or under the bottom navigation.
- **Reproduction:** Run
  `E2E_PORT=5745 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-223-adversarial.spec.ts --config=playwright.config.ts --reporter=line`.
  The probe creates the durable state through engine commands, loads it via a
  sealed save, selects the near-term GPU focus, visits Jobs, and checks all
  visible controls by geometry and hit testing.
- **Concrete evidence:** At 320px/100% Queue 10 and Pause end at `645.5px`
  against navigation top `619.21875px`, while Clear ends at `691.890625px` and
  is covered. The command deck reports `regionOverflow: 54`. At 320px/200%
  every action ends at `714.125px` against navigation top `621px`, with
  `regionOverflow: 146`. At 393px/100%, Clear ends at `703.90625px` against
  navigation top `668.21875px`, with `regionOverflow: 66`. At 393px/200%, every
  action ends at `714.125px` against navigation top `670px`, with
  `regionOverflow: 97`.
- **Blocks PASS:** Yes. This is a correctable layout defect in the requested
  first-fifteen-minute seam and makes an existing required destructive-action
  recovery control unreachable.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked full-release
  M7B gate remain outside the development profile under D-044.
- The canonical development gate was run before the verifier-owned
  post-onboarding probe was added. Its accepted root lane does not include that
  new probe, so the focused failing evidence is the final evidence for this
  newly exercised state.

## Residual risks

- The existing large Vite chunk advisory remains non-blocking.
- The candidate's repaired first-settlement layout is covered by the retained
  25-test lane. The unresolved defect is limited to the later funding cue
  rendered inside `.job-actions`.
