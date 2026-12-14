# Verification Round 129 — Worker ordering and PWA update recovery

Candidate SHA: `e5463a9a8152a9513f677fcfc60c0adc9026b8a0`

VERDICT: PASS

## Scope and authority

- Evaluated exactly the supplied candidate. `git rev-parse HEAD` matched the
  supplied SHA before any verifier edit and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, and `catalog.json`.
- Read the active plan authorities in `plan.md` §§20, 23, 24.6, and 27,
  `.agent/DECISIONS.md` D-043–D-062, `.agent/RELEASE_ACCEPTANCE.md`, the
  Round-128 report, and the M7D save/PWA evidence routes.
- Checklist covered Career Worker-response ordering, exact-once attribution,
  PWA installation/startup, complete candidate-cache validation, stalled body
  and cache operations, malformed/partial update recovery, root and Pages
  scopes, offline shell continuity, save preservation, portrait browser
  regression boundaries, and fixture reproducibility.

## Environment and setup

- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, repository Playwright
  `1.61.1`, pinned Chromium from `.cache/ms-playwright`, and repository-local
  npm/browser caches.
- The first unprivileged Playwright launch was blocked by the local loopback
  policy. The same focused command was rerun with scoped host permission and
  passed. The canonical development gate was run with scoped host permission.
- No verification process remained after the canonical gate. Native
  VoiceOver/TalkBack, physical battery/thermal, and strict WebKit commercial
  lanes remain parked under D-044.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | Candidate matched; initial tree clean; status parsed successfully with Round 128 as the prior accepted report. |
| `npm run test:save-stability` | PASS: 2 files, 39 tests. |
| `npm run typecheck -- --pretty false` | PASS. |
| `npx prettier --check src/main.tsx src/pwa/service-worker.template.js scripts/build-pwa-update-fixtures.mjs tests/e2e/career.spec.ts tests/e2e/pwa-update.spec.ts` | PASS. |
| `E2E_PORT=4611 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/career.spec.ts tests/e2e/pwa-update.spec.ts --config=playwright.config.ts --reporter=line` | PASS after the scoped host-permission rerun: 39/39 tests. Both root and Pages update paths, Career interleaving, malformed metadata, stalled assets, delayed cache operations, offline recovery, and scoped-cache isolation passed. |
| `E2E_PORT=4628 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-129-pwa-boundary.spec.ts --config=playwright.config.ts --reporter=line` | PASS: 1/1 independent probe. A 5-second candidate cache-write delay against a 50ms install deadline did not resurrect the rejected candidate cache after 6 seconds, and the A shell remained usable offline. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-129-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4631 ./scripts/verify --profile=development` | PASS: catalog, setup, format, lint, typecheck, 81 unit files/419 tests, all deterministic balances, build, production audit with 0 vulnerabilities, 320 root browser/PWA tests, and 2 Pages/offline tests. |
| `npx prettier --check tests/e2e/verifier-round-129-pwa-boundary.spec.ts`; `npm run validate:verification-catalog`; `git diff --check` | PASS. |

The focused command initially failed only to bind its loopback preview server
under the unprivileged sandbox. Its exact rerun with host permission passed.
The canonical setup emitted existing development-dependency audit warnings;
the production-only audit passed with zero vulnerabilities.

## Independent probe

`tests/e2e/verifier-round-129-pwa-boundary.spec.ts` starts an isolated root
fixture server and modifies only the candidate B worker response. It delays
every candidate `cache.put` for five seconds while the worker's install bound
is 50ms. The probe checks the install diagnostic, active A controller, exact
scoped cache set after the delayed operation has had time to finish, and an
offline reload. This covers the closest late-operation recovery boundary
independently of the implementation-authored 200ms cache-fault tests.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Career responses retain exact command order when periodic Worker ticks interleave | Canonical `career.spec.ts` tests with startup and 500ms interleaving waits, including concurrent Run/offline responses and batched zero-hour recovery | Met |
| PWA install rejects stalled response bodies and exposes bounded diagnostics while retaining the active shell | Focused `pwa-update.spec.ts` root/Pages stalled-asset tests, diagnostic stage/detail assertions, and offline reload | Met |
| Candidate cache writes and validation are bounded and incomplete candidate state cannot replace the active shell | Focused delayed `cache.put`/`cache.match` root/Pages tests plus independent five-second late-write probe | Met |
| Normal root and Pages A→B updates, stale worker identity repair, malformed metadata, and scoped-cache isolation | Canonical 320 root browser/PWA tests, focused PWA suite, and Pages/offline lane | Met |
| Save remains unchanged through update failure, healthy recovery, and offline resume | Focused PWA tests compare the persisted simulation projection before/after failed and healthy updates; canonical save-stability and Pages/offline tests pass | Met |
| Fixture setup remains reproducible and invalidates incomplete or stale output | Canonical setup and PWA fixture tests; fixture fingerprint includes Git state, binary diff, Node/Vite inputs, and complete-output validation | Met |
| Existing engine, save schema, accounting, balance, and portrait UI boundaries | 419 unit tests, deterministic balance lanes, 320 root browser/PWA tests, 2 Pages/offline tests, build, lint, typecheck, and production audit | Met for development lane |
| M7B native/WebKit/physical-performance commercial gate | D-044 | Parked infrastructure/operator gate, outside this development verdict |

## Rule-of-Three evidence

1. **Normal** — Root and Pages install and update from A to B with complete
   caches, stale worker URL repair, and preserved save projection.
2. **Boundary** — Stalled asset bodies, malformed manifests, delayed cache
   writes/reads, and rejected candidate installs retain A, expose bounded
   diagnostics, and recover offline without candidate-cache resurrection.
3. **Lifecycle** — Career survives interleaved Worker ticks and batched
   commands; PWA state survives reload, offline resume, a subsequent healthy
   update, and root/Pages scope isolation.

## Findings

No unresolved candidate defect found. The verifier-authored independent PWA
probe is committed with this report. No production implementation was changed.

## Unverified areas and residual risks

- No hosted exact-SHA Verify run was requested for this candidate, and no
  deployment was performed. The development verdict is local and reproducible.
- Native VoiceOver/TalkBack speech, physical battery/thermal baselines, and
  strict WebKit offline top-level reload remain unavailable and explicitly
  parked under D-044.
- The install deadline is fixed at 15 seconds per operation. A production
  deployment with a genuinely slower required response would be rejected and
  retain the previous shell. This is the documented D-062 tradeoff.
- The late cache-operation probe passed in Chromium. Other browser engines
  remain part of the parked WebKit/native commercial lane.
