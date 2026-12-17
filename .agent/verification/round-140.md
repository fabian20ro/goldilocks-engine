# Verification Round 140 — compact settlement accounting repair

Candidate SHA: `699f01cea41d37f6b51f276e611be588c16173c6`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before changing verifier-owned files. It matched
  the supplied candidate SHA and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, the verification catalog, `plan.md`
  §§20.6, 23, 24.6, and 27, D-044–D-045, D-074–D-075, the Round 139 FAIL
  report, and the candidate diff.
- Independent checklist covered the two unresolved Round 139 findings,
  event-bound settlement identity, exact gross/paid-cost/net accounting,
  partial and zero-cost failures, batched settlement, 320/393 portrait
  geometry, 200% text, reduced motion, reload no-replay, active pipeline
  state, and purchase versus explicit placement impact.

## Environment and setup

- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, repository-pinned
  Playwright `1.61.1`, repository-local npm and browser caches.
- The first unprivileged Playwright launch hit local loopback `EPERM`. The same
  pinned commands were rerun with the documented host permission.
- No production implementation was changed by the verifier. This report is the
  only verifier-owned artifact for Round 140.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | PASS: exact SHA matched, initial tree clean, live status parsed, and Round 139 findings were the active unresolved boundary. |
| `npm run format:check`; `npm run lint -- --no-warn-ignored`; `npm run typecheck -- --pretty false`; `npx vitest run src/ui/progressFeedback.test.ts --coverage=false` | PASS: formatting, lint, typecheck, and 5/5 transition tests. |
| `E2E_PORT=4891 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-139-progress-feedback.spec.ts tests/e2e/round-140-progress-repair.spec.ts tests/e2e/verifier-round-139-adversarial.spec.ts --reporter=line` | PASS: 14/14 focused implementation and retained independent probes. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-140-verifier-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4894 ./scripts/verify --profile=development` | Static, unit, balance, build, production-audit, and setup lanes passed. The root lane reached 376/379 before two historical PWA cache/controller races stopped the aggregate. |
| `E2E_PORT=4897 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/pwa-update.spec.ts -g "root B activation never evicts the independently installed Pages A shell" --reporter=line`; same Round 028 root probe at port 4898 | PASS: each historical PWA failure passed in isolation. |
| `E2E_PORT=4895 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- --reporter=line` | PASS: full root browser/PWA lane, 379/379. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright E2E_PORT=4896 npm run test:e2e:pages -- --reporter=line` | PASS: Pages/offline lane, 2/2. |
| `git diff --check` | PASS. |

The two failures in the first aggregate root invocation were the existing
cross-scope PWA update probes from `pwa-update.spec.ts` and
`verifier-round-028.spec.ts`. Both passed in isolated reruns, and the complete
root lane passed immediately afterward. They produced no candidate-specific
finding.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-074 fresh settlement pulse and no replay after reload/offline restore | Focused 14/14 suite and retained no-replay probe | Met. |
| D-075 exact paid operating cost, including zero and partial floor payment | Round 140 partial-cost and retained zero-cost probes; transition unit coverage; corrected 393 capture | Met. |
| Round 139 V-139-001 compact toast net visibility | 320px geometry probe confirms `scrollWidth <= clientWidth`; corrected 320 capture | Resolved. |
| Round 139 V-139-002 configured versus paid cost distinction | Zero-cost and partial-cost toast probes read the structured paid ledger field | Resolved. |
| Gross, net, failure cause, and batch accounting remain truthful | 14/14 focused suite, 200% batch probe, visual captures | Met. |
| Live target and semantic module pictogram remain visible | Funding and upgrade-impact probes at 320/393; corrected captures | Met. |
| Active-only motion and reduced-motion equivalent | Active, paused, reduced-motion focused and independent probes | Met. |
| Purchase versus explicit placement/activation impact | Ownership toast contains no metric delta; installation toast contains observed deltas only after Snap action | Met. |
| Fixed-deck, 44px, no document overflow, reload/offline, PWA packaging | Full root 379/379, Pages/offline 2/2, focused 320/393/200% probes | Met for development scope. |
| Parked M7B WebKit/native/physical-performance matrix | D-044 and release matrix | Explicitly unavailable and parked. |

## Findings

No unresolved implementation findings.

## Unverified areas

- Full-release M7B WebKit parity, native VoiceOver/TalkBack, physical mobile
  performance, memory, battery, and thermal evidence remain unavailable and
  parked under D-044.
- The first aggregate `./scripts/verify --profile=development` invocation had
  two transient historical PWA races. The exact failed tests passed in
  isolation and the subsequent complete root lane passed 379/379.

## Residual risks

- The production bundle still emits Vite's advisory about a chunk larger than
  500 kB. Production audit itself passed with zero vulnerabilities.
- Legacy settlement records without `settlementOperatingCostPaid` use the
  configured-cost fallback documented by D-075. Current engine events include
  the paid field.
