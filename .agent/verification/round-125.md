# Verification Round 125 — bounded persisted recovery copy

Candidate SHA: `47f15f0b6aa670911a95930798c700597eae89ef`

VERDICT: PASS

## Scope and authority

- Evaluated exactly the supplied candidate. `git rev-parse HEAD` matched the
  supplied SHA before any verifier edit and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status --json`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, and `catalog.json`.
- Took the full UI/save-stability route through `plan.md` §§20.4–20.5 and
  24.6, `.agent/DECISIONS.md` D-053–D-058, `.agent/RELEASE_ACCEPTANCE.md`,
  and immutable Rounds 120–124. The active checklist covered fixed command
  surfaces at both portrait widths, 200% text, 44px targets, no nested
  vertical scroll, malformed-save recovery, status persistence, reload,
  dismissal, adjacent notices, and the Round-124 tampered-status boundary.
- The candidate changes only bound persisted recovery presentation copy. The
  existing simulation, save schema, Worker, navigation, accounting, and PWA
  contracts remained under regression coverage.

## Environment and setup

- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, repository Playwright
  `1.61.1`, pinned Chromium from `.cache/ms-playwright`, and repository-local
  npm/browser caches.
- The focused browser lane and canonical development gate required scoped host
  permission for loopback/browser and `tsx` IPC launches. Those exact commands
  were rerun with the required host permission. No verification process remained
  after completion.
- Native VoiceOver/TalkBack, physical battery/thermal, and strict WebKit
  offline top-level reload remain the explicitly parked D-044 commercial gate.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status --json` | Candidate matched; initial tree clean; status parsed successfully; Round 124 was the unresolved prior FAIL. |
| `npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" npx vitest run --coverage=false src/simulation/saveRecovery.test.ts` | PASS: 4 tests. |
| `E2E_PORT=4491 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-124-status-boundary.spec.ts tests/e2e/round-124-global-notices.spec.ts tests/e2e/save-stability.spec.ts --config=playwright.config.ts --reporter=line` | PASS: 12/12 focused tests at 320×693 and 393×742. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-125-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4492 ./scripts/verify --profile=development` | PASS: catalog, setup, format, lint, typecheck, 81 unit files/419 tests, all balance lanes, build, production audit with 0 vulnerabilities, 303 root browser/PWA tests, and 2 Pages/offline tests. Summary retained `m7b-commercial-gate=blocked` under D-044. |
| `git diff --check` | Pass. |
| `npm run validate:verification-catalog` | Pass after recording this resolution report. |

The setup install emitted the existing development-dependency audit warnings.
The production-only audit in the canonical gate reported zero vulnerabilities.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| M7A stable eight-destination routing and retained PWA behavior | Canonical 303 root browser/PWA tests and 2 Pages/offline tests | Met for the exercised development lane |
| D-053–D-056 fixed command surfaces at 320×693 and 393×742, including 200% text and 44px controls | Canonical browser suite, retained Round-121/122/123 adversarial matrices, and Round-124 notice suite | Met |
| D-057 durable recovery notice stays inside the shell above bottom navigation | Normal notice suite, malformed-save reload suite, and independent Round-124 tampered-status probe now passing on both portrait widths | Met |
| D-058 persisted recovery copy is bounded at the trust boundary | `normalizeSaveRecoveryStatus` unit coverage, bounded write/read test, and 2/2 long-text browser boundary checks | Met |
| M7D malformed-save recovery, dismissal, persistence, and reload lifecycle | Canonical save-stability suite plus Round-124 global notices and Round-123 recovery lifecycle probes | Met |
| Existing engine, save schema, accounting, balance, and offline contracts | 419 unit tests, all deterministic balance lanes, build, production audit, root browser/PWA, and Pages/offline lanes | Met |
| M7B native/WebKit/performance gate | D-044 | Parked commercial infrastructure/operator gate, not a candidate defect |

## Rule-of-Three evidence

1. **Normal** — Generated recovery status remains truthful, dismissible, and
   inside the shell. The focused normal notice and save-stability suites pass.
2. **Boundary** — A structurally valid persisted status with repeated long
   reason, detail, and next-action strings is normalized, capped, and kept
   above navigation at 320×693 and 393×742. The pre-repair Round-124 probe
   passes without weakening its assertions.
3. **Lifecycle** — The bounded status survives reload and adjacent upgrade/
   Quick Start notice sequencing, while malformed-save recovery, offline
   resume, and Pages worker checks remain green.

## Findings

No correctable candidate defect found. Round-124 finding `V-124-001` is
resolved by the candidate's normalization at both persistence boundaries and
the passing adversarial browser probe. The immutable Round-124 report remains
unchanged.

## Unverified areas and residual risks

- Native VoiceOver/TalkBack speech, physical-device battery/thermal baselines,
  and strict WebKit offline top-level reload remain unavailable and explicitly
  parked under D-044. They are outside this development-candidate verdict.
- Development dependency audit warnings remain separate from the passing
  production audit.
- The bounded copy limits are a deliberate presentation contract. Future
  recovery dispositions that need more detail require a new product decision,
  not unbounded persisted text.

Verifier-authored evidence from Round 124 and this immutable report are
committed separately from production implementation changes.
