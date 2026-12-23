# Verification Round 205 — Machine Specialization deck repair

Candidate SHA: `73ed2219750f7e52c9bad64ba436358db1385fad`

VERDICT: PASS

## Scope and authority

- Evaluated exactly candidate `73ed2219750f7e52c9bad64ba436358db1385fad`;
  `git rev-parse HEAD` matched before verifier edits and the initial worktree
  was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, and the complete cross-milestone
  plan/decision/archive route.
- Authoritative requirements: `plan.md` §7.4, D-040, D-122, D-125, and D-126.
  The checklist covers role normalization and purpose-bound factors, visible
  current/proposed preview with explicit Apply, free reversible changes,
  active/queued locks, paid reservation/outcome snapshots, infrastructure
  recovery, and fixed Lab-room portrait presentation.
- Node `v26.8.1`; npm `11.19.0`; Playwright `1.61.1`; pinned browsers and npm
  cache under `.cache/`.

## Environment and setup

- The first focused browser launch required scoped host permission because the
  sandbox denied loopback binding with `EPERM`; the exact pinned command was
  rerun with that permission and no process remained afterward.
- `./scripts/agent-status` parsed successfully before verification. Candidate
  capture matched the supplied SHA; no production implementation was changed
  by this Verifier.
- The canonical development profile explicitly records the parked D-044 M7B
  commercial gate as blocked. This PASS evaluates the Machine Specialization
  candidate and all locally testable regression boundaries.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git diff --check 73ed2219750f7e52c9bad64ba436358db1385fad HEAD` | Candidate SHA matched; no whitespace errors. |
| `npx vitest run --coverage=false src/simulation/verifierRound205MachineSpecialization.test.ts src/simulation/laboratory.test.ts src/simulation/saveFixtures.test.ts src/simulation/verifierRound204MachineSpecialization.test.ts` | 4 files, 65 tests passed. |
| `E2E_PORT=5505 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-205-machine-specialization.spec.ts tests/e2e/verifier-round-204-machine-specialization.spec.ts --config=playwright.config.ts` | 10 tests passed after scoped loopback permission. |
| `E2E_PORT=5515 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-205-machine-specialization.spec.ts --config=playwright.config.ts` | Independent 320px/large-text preview probe passed. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-205-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright E2E_PORT=5516 ./scripts/verify --profile=development` | Passed catalog/setup/format/lint/typecheck, 132 unit files / 716 tests, all balance lanes, build, production audit (0 vulnerabilities), 489 root Chromium/PWA tests, and 2 Pages/offline tests. Summary retained `m7b-commercial-gate=blocked` under D-044. |

An earlier narrowed `npm test -- --run ...` invocation exited on the global
coverage threshold despite its selected tests passing; the direct
`vitest --coverage=false` command above is the focused result. The final
canonical gate passed with coverage enabled. The immutable report and catalog
resolution metadata were written after that gate; only verifier artifacts
changed afterward. Post-gate catalog validation, Prettier, and `git diff
--check` passed, and the production tree did not change, so the canonical gate
is otherwise recorded as the single final run rather than being looped.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Every owned machine has an explicit supported role; missing/invalid legacy role normalizes to Generalist | `laboratory.test.ts`, independent forged-save/unit probe, `saveFixtures.test.ts` independent legacy expectation, canonical unit lane | Met |
| Role factors apply only to the preferred pipeline; Generalist is neutral; power/thermal load remains visible for every role | Independent all-five-role factor/load probe; canonical Laboratory tests and balance | Met |
| Inspector shows current role, proposed preview, and explicit Apply; role changes are free and reversible | Round-205 idle/assignment/proposed preview flow; independent 320px large-text Apply hit test; canonical root browser | Met |
| Active or queued work blocks reconfiguration without changing the paid work | Round-205 queued/active UI flow; independent blocked-command and canonical Laboratory lifecycle tests | Met |
| Queued reservations capture duration/cost/role snapshots; active outcome is captured; later assignment cannot reprice paid work | Independent queue → later assignment → serialize/restore → start probe; canonical Laboratory lifecycle tests | Met |
| Infrastructure overload retains work and recovery paths remain available | Canonical Laboratory tests, balance lanes, and retained Infrastructure regression E2E | Met |
| Preview separates duration, cost, power/heat load, and reliability in the existing Info surface | Source inspection plus current→proposed browser preview and canonical Lab/Info checks | Met |
| Five 44px role controls fit the existing Lab room at 320/393 portrait widths without a new scroll surface | Round-205 and independent Round-204 probes at normal/enlarged text; canonical root browser | Met |
| Full-rack capacity constraints retain visible recovery guidance beside the disabled floor-space action | Round-205 full-rack E2E and canonical `round-201-infrastructure.spec.ts` regression | Met |
| Legacy fixture expectations independently add only the absent Generalist role default | `src/simulation/saveFixtures.test.ts` helper retains present values verbatim and does not call production normalization; focused and canonical unit lanes | Met |
| Existing navigation, persistence, startup, offline Pages shell, build, balance, and production audit remain reproducible | Final canonical development profile | Met for the exercised local/development lane |

## Rule-of-Three evidence

1. **Normal** — Idle and assigned machines expose all five role controls;
   current→proposed preview and Apply remain visible at 393px.
2. **Boundary** — Queued/active locks, malformed role command, forged legacy
   role, full-rack recovery, 320px normal/large text, 44px hit targets, and no
   document overflow all pass.
3. **Lifecycle** — A paid reservation retains its duration, cost, and role
   snapshot through later assignment, save serialization/restore, and active
   start; canonical reload/offline/PWA and Pages lanes pass.

## Findings

Round-204 findings `V-204-001`, `V-204-002`, and `V-204-003` are resolved:
fixed-pixel role controls and the compact preview stay above navigation at the
required portrait sizes, and the full-rack explanation remains visible while
owned-machine prose may be compacted. No new correctable defect was observed.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance, and the
  parked M7B commercial release gate remain outside the development profile
  under D-044. They are not Machine Specialization candidate requirements.

## Residual risks

- Vite continues to emit its existing large-chunk advisory during builds.
- The offline single-player threat boundary recorded by D-109 remains in
  force; no cloud/account surface is introduced by this candidate.
