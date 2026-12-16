# Verification Round 138 — earned workshop scenes and compact Build chrome

Candidate SHA: `bf953f359e8b5852e6a01f5d265f4520940adcca`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before adding verifier artifacts. It matched
  the supplied candidate SHA and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, the complete verification catalog,
  `plan.md` portrait and fixed-deck requirements, decisions D-044–D-045 and
  D-069–D-073, `.agent/RELEASE_ACCEPTANCE.md`, Round 137, and the candidate
  handoff.
- Independent checklist covered four durable artwork milestones, local/offline
  asset delivery, semantic pictograms, compact identity and Details access,
  truthful runtime status, 44px controls, 320/393 portrait geometry, reduced
  motion, reload persistence, page errors, nested/document overflow, and
  retained save/PWA/simulation contracts.
- Added only the verifier-owned adversarial browser probe and this immutable
  report. Production implementation was unchanged.

## Environment and setup

- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, repository-pinned
  Playwright `1.61.1`, Chromium and npm caches under the repository.
- The first unprivileged Playwright launch hit the local loopback `EPERM`
  policy. The identical pinned command was rerun with the documented host
  permission and passed.
- `./scripts/verify --profile=development` is the applicable candidate gate.
  The M7B WebKit/native/physical-performance commercial matrix remains parked
  under D-044 and is not claimed here.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | PASS: exact SHA matched, initial tree clean, status parsed and routed the fresh candidate. |
| `npm run format:check`; `npm run lint -- --no-warn-ignored`; `npm run typecheck -- --pretty false`; `npx vitest run src/ui/workshopStage.test.ts --coverage=false` | PASS: formatting, lint, typecheck, and 5/5 focused stage tests. |
| `E2E_PORT=4871 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-138-workshop-stages.spec.ts --reporter=line` | BLOCKED by local loopback `EPERM`; no application test executed. |
| Same pinned Round 138 command with host permission | PASS: 2/2 candidate-authored stage tests. |
| `E2E_PORT=4872 ... npm run test:e2e -- tests/e2e/round-136-visual-art.spec.ts tests/e2e/verifier-round-136-independent.spec.ts tests/e2e/verifier-round-137-status.spec.ts tests/e2e/verifier-round-137-adversarial.spec.ts --reporter=line` | PASS: 11/11 retained visual, runtime-state, 320/393, reduced-motion, reload, and pause checks. |
| `E2E_PORT=4873 ... npm run test:e2e -- tests/e2e/compact-surfaces.spec.ts tests/e2e/phase-3-density.spec.ts tests/e2e/round-130-visual.spec.ts --reporter=line` | PASS: 24/24 drawer, placement, density, 200% text, touch, and visual checks. |
| Initial verifier-owned Round 138 probe | Four cases failed because the probe's own research fixture omitted durable prerequisites and laboratory fixture used a future `unlockedAtTick`. This was a verifier test-fixture error, corrected before the final run. No production code changed. |
| `E2E_PORT=4877 ... npm run test:e2e -- tests/e2e/verifier-round-138-adversarial.spec.ts --reporter=line` | PASS: 8/8 independent stage cases at 320/393 with reduced motion, reload, console/page-error capture, fixed-deck geometry, no nested vertical scrollers, visible 44px drawer glyph, and hidden duplicate drawer action. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-138-verifier-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4878 ./scripts/verify --profile=development` | PASS: catalog, setup, format, lint, typecheck, 82 unit files/424 tests, all balance lanes, production build, production audit with 0 vulnerabilities, 365/365 root browser/PWA tests, and 2/2 Pages/offline tests. The parked M7B gate was recorded as blocked under D-044. |
| Original-resolution inspection of the three new WebP scenes and Round 138 captures | PASS: distinct bedroom-adjacent GPU, research, and laboratory compositions, coherent navy/warm-lamp palette, no purple/neon-green treatment, no visible branding or literal UI copy in the artwork. |

The setup step emitted npm's existing development dependency advisory count
(19 vulnerabilities in the freshly installed development tree). The final
production audit passed with 0 vulnerabilities, as required by the candidate
profile.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-072 local anime workshop art, local/offline packaging, semantic SVG vocabulary, and non-neon/non-purple presentation | Round 138 stage suite, retained Round 136 visual suite, original-resolution asset inspection, production build, root/PWA and Pages/offline lanes | Met. |
| D-073 truthful `RUNNING`/`QUEUED`/`PAUSED` status and live meter semantics | Retained Round 137 status and adversarial suites, canonical root lane | Met. |
| D-073 compact item pictograms retain full identity, accessible names, and Details | Retained Round 136/137 suites, compact-surfaces and phase-3 suites, 365-test root lane | Met. |
| M7C-DENSITY-001 fixed portrait deck at 320×693 and 393×742, starter/expanded, normal/200% text, no document or nested vertical scroll | Verifier-owned 8/8 probe, retained compact/phase-3/visual suites, canonical root lane | Met. |
| 44px controls, touch/keyboard reachability, reduced motion, and drawer placement above fixed navigation | Verifier-owned geometry probe, retained hit-testing/placement suites, canonical root lane | Met. |
| D-045 compact summaries with contextual Details/info routes | Retained command-deck, compact-surfaces, visual-art, and global-notice suites | Met. |
| Save/reload/offline/PWA lifecycle and malformed recovery remain intact | Canonical save/PWA suites in the 365-test root lane, Pages/offline 2/2, stage reload probe | Met for development-candidate scope. |
| Existing engine, Worker, economy, accounting, and balances remain intact | 82 unit files/424 tests, all deterministic balance lanes, production build/audit | Met for development-candidate scope. |
| D-044 commercial WebKit/native/performance evidence | Development profile output and release policy | Parked; not claimed. |

## Rule-of-Three evidence

1. **Normal valid state** — Each durable milestone renders a distinct local
   scene with semantic module pictograms and compact status. The candidate,
   retained, and canonical browser suites pass.
2. **Closest boundary** — 320px and 393px reduced-motion decks at large text
   retain visible drawer controls, 44px targets, no clipped controls, no
   document overflow, and no nested vertical scroll trap. Invalid fixture
   construction was corrected before the final independent run.
3. **Lifecycle neighbor** — Every stage survives a reload with its stage
   identity and local art. Existing running/paused reload, malformed-save,
   offline, PWA-update, and Pages/offline suites pass in the canonical lane.

## Findings

No unresolved candidate defect found. The only failed execution was the first
draft of the verifier-owned probe with invalid test fixtures. Its corrected
8/8 run and the canonical 365/365 root lane provide the acceptance evidence.

## Unverified areas

- Full-release M7B WebKit offline parity, native VoiceOver/TalkBack speech,
  physical mobile performance, memory, battery, and thermal evidence remain
  unavailable and parked under D-044.
- Hosted exact-SHA aggregation, deployment, and post-deploy smoke were not
  requested or run for this development candidate.

## Residual risks

- The narrow Build pipeline remains intentionally horizontally scrollable as
  its only compact overflow surface. Future changes should retain the
  verifier-owned fixed-deck and compact-label probes.
- The new scenes are inline WebP assets and increase the production JS bundle.
  The production build and offline packaging passed, while full-release mobile
  performance measurement remains parked under D-044.
