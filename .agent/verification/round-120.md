# Verification Round 120 — early gameplay revival slice

Candidate SHA: `cbea72686012cb1b9273242c98be0d95cf170ecd`

VERDICT: PASS

## Scope and authority

- Evaluated exactly the supplied candidate. `git rev-parse HEAD` matched the
  supplied SHA before any verifier edit, and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, and `catalog.json`.
- Read the applicable product authorities in `plan.md` §§6, 20, 29, 34, and
  35, decisions D-044 through D-052, the retained M7C/M7D requirements, and
  the preceding immutable Round 119 report.
- Candidate scope is the approved development revival slice. It adds explicit
  Cash sprint and Market rotation dispatch plans, dynamic measurement, and the
  fresh early-loop browser journey while retaining the existing simulation
  commands, save schema, accounting, PWA, navigation, and M7C/M7D boundaries.

## Environment and setup

- macOS Darwin 25.6.0 arm64, Node `v26.8.1`, npm `11.19.0`, repository
  Playwright `1.61.1`, Chromium from `.cache/ms-playwright`, and npm cache in
  `.cache/npm`.
- The first unprivileged canonical attempt reached the unit lane and stopped at
  the deterministic balance lane because macOS denied the temporary `tsx` IPC
  pipe. The exact scoped command was rerun with the required host permission.
  The final canonical run completed successfully. No verification process was
  left running.
- The development profile records the unavailable M7B native/WebKit/device
  evidence as `m7b-commercial-gate=blocked (parked under D-044)`. This report
  evaluates the locally testable development candidate and does not relabel the
  commercial gate.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | Exact candidate matched, initial tree clean, routing/status parsed. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-120-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" ./scripts/verify --profile=development` | PASS. Catalog, setup, format, lint, typecheck, 81 files/417 unit tests, all balance lanes, build, production audit, 256 root browser tests, and 2 Pages/offline tests. Development summary records the parked M7B gate. |
| `E2E_PORT=4174 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-120-dispatch.spec.ts --config=playwright.config.ts --reporter=line` | 3/3 independent browser probes passed. |
| `npx vitest run --coverage=false src/ui/verifierRound120Dispatch.test.ts` | 2/2 independent boundary tests passed. |
| Read-only TypeScript quote probe with an existing accepted queue | Forecast locked quotes matched the actual appended task quotes. |
| `git diff --check` | Pass. |

The setup install emitted npm's existing development-dependency audit warning
count. The production-only audit in the canonical gate reported zero
vulnerabilities.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| `plan.md` §6 observe, modify, run, interpret loop | The Jobs view presents two explicit, reversible dispatch choices. Each uses the existing `SET_WORKLOAD` and `QUEUE_JOBS` commands, keeps task identity and quote locking, and leaves pause, inspect, and clear-waiting behavior available. Fresh-loop E2E exercised dispatch, settlement, failure, reconfiguration, recovery, and reload. | Met |
| `plan.md` §20 portrait Jobs contract | Candidate browser tests passed at 320×693 and 393×742. Independent probes passed at 200% text with no horizontal overflow, no sub-44px visible buttons, and no console/page errors. | Met |
| `plan.md` §20.2 one objective and actionable next step | The existing Build objective follows the selected GPU or expansion focus. Each dispatch card exposes expected net, locked gross, quote range, tradeoff, and a player-directed next action. | Met |
| `plan.md` §20.5 Jobs dispatch cards | Cash sprint repeats the highest current expected-net workload. Market rotation alternates it with the best distinct unlocked workload. Unsafe or non-positive plans remain visible with reconfiguration guidance and cannot dispatch. | Met |
| `plan.md` §20.6 / Milestone 3.5 early management | Existing first-session rail remains intact. Dynamic and deterministic sweeps show multiple forecastable routes, rotation completing the twelve-task comparison faster, no idle-money exploit, and no universally dominant safe batching path. | Met |
| `plan.md` §34 feature acceptance rule | The slice changes pipeline operation through demand reservations, creates a new route choice, reuses the universal command/economy grammar, exposes benefit and saturation risk, explains consequences, and fits the active revival scope. | Met |
| D-050 investment focus regression | Existing Round 119 tests plus the candidate's capital follow-through cover GPU and Workstation Expansion routes. | Met |
| D-051 dispatch-plan contract | Unit, balance, focused E2E, and independent tests cover normal plans, quote identity, unsafe configuration, onboarding boundary, queue capacity, settlement, portrait behavior, and reload setup. | Met |
| D-052 fresh loop and dynamic measurement | Fresh no-seed E2E covers starter queue, first module, GPU focus, real Market rotation, deliberate Long Document failure, Quantized Model recovery, and reload. Seven seeds produce cash-positive dynamic runs with forecast windows checked against locked quotes. | Met |
| M7C presentation and M7D save/PWA regression boundaries | Canonical unit, root browser, save-stability, root offline, and Pages/offline lanes remain green. Independent offline reload retained all three queued tasks. | Met |

## Rule-of-Three evidence

1. **Normal** — A completed first session exposes both plans. Existing queue
   reservations are included in the forecast, and applying the plan locks the
   exact displayed quotes on workload-specific tasks.
2. **Boundary** — Onboarding hides dispatch plans, unsafe configurations show a
   reconfigure action, and a 96-task queue leaves the plan state valid without
   partial dispatch. The existing malformed-save and invalid-focus recovery
   lanes remain green.
3. **Lifecycle** — The real plan survives an offline reload with all three
   waiting tasks, while 320/393 portrait, 200% text, reduced motion, and page
   error probes remain clean.

## Findings

No correctable candidate defect found.

Verifier-authored evidence is committed in
`src/ui/verifierRound120Dispatch.test.ts` and
`tests/e2e/verifier-round-120-dispatch.spec.ts`.

## Unverified areas and residual risks

- Native VoiceOver/TalkBack speech, physical-device battery/thermal baselines,
  and strict WebKit commercial evidence remain unavailable and explicitly
  parked under D-044. They are outside this development-candidate verdict.
- The development-dependency audit warning remains separate from the passing
  production audit.
- Engagement evidence is deterministic balance plus one fresh browser journey
  and remains diagnostic product evidence. A broader human playtest is still
  useful before commercial release.
