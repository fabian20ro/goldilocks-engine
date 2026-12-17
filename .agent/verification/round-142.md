# Verification Round 142 — durable offline Career recap acknowledgement

Candidate SHA: `07f961587c4eb49ac4fec82eed659d22757b86eb`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before changing verifier-owned files. It
  matched the supplied candidate SHA and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, `.agent/verification/catalog.json`,
  `plan.md` §§20.6, 20.7, 23, 24.6, and 27, D-020–D-025, D-044–D-047,
  D-074–D-077, the Round 140 PASS report, the Round 141 FAIL report, and the
  candidate production diff.
- Independent checklist covered normal initial offline completion, exact Worker
  response attribution, durable acknowledgement, failed-save recovery, later
  persistence, zero-hour/non-completion neighbors, batched responses,
  reload/offline lifecycle, 320/393 portrait behavior, 200% text, and page
  errors.

## Environment and setup

- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, repository-pinned
  Playwright `1.61.1`, repository-local npm and browser caches.
- The first unprivileged loopback launch was rejected with `EPERM`. The same
  pinned commands were rerun with the documented host permission.
- Verifier changed only `tests/e2e/verifier-round-142-adversarial.spec.ts`
  and this immutable report. Production implementation files were not changed.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | PASS: exact candidate matched, initial tree was clean, and live status parsed. |
| `E2E_PORT=4921 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-058.spec.ts tests/e2e/verifier-round-059.spec.ts tests/e2e/verifier-round-141-adversarial.spec.ts --reporter=line` | PASS: 5/5 retained and prior-finding offline tests. |
| `E2E_PORT=4925 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-142-adversarial.spec.ts --reporter=line` | PASS: independent 320×693/200% text probe. Failed persistence kept the recap hidden, retry revealed one recap, reload did not replay it, geometry and page errors were clean. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-142-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4926 ./scripts/verify --profile=development` | PASS: catalog, setup, format, lint, typecheck, 83 unit files/429 tests, all balance lanes, build, production audit, 382/382 root browser-PWA tests, and 2/2 Pages/offline tests. The parked M7B gate was recorded as blocked under D-044. |
| `git diff --check`; `node scripts/validate-verification-catalog.mjs` | PASS after verifier artifacts were added. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-020/D-077 recap waits for a successful durable Worker acknowledgement | Round 141 failure probe plus independent 320/200% retry probe; recap stayed absent while `localStorage` writes failed and appeared after the persistence watermark advanced | Met. |
| D-022/D-023 exact Worker response attribution | Retained Round 058/059 and Round 141 suites, 5/5; batched policy and zero-hour neighbors passed | Met. |
| D-024 ordered boundaries survive React batching | Retained Career suites and full development browser lane, including batched responses | Met. |
| D-025 per-request cleanup and non-completion isolation | Retained Career/offline suites, zero-hour probes, reload probe, and full browser lane | Met. |
| D-076 positive-hour/report-change guard | Retained Round 058/059 tests and full browser lane; unchanged and zero-hour reports did not manufacture a recap | Met. |
| 320/393, 200% text, reload/offline, PWA, and existing Career behavior | Independent 320 probe, retained 393 matrix, 382/382 root browser-PWA, 2/2 Pages/offline | Met. |
| Parked M7B WebKit/native/physical-performance matrix | D-044 and release matrix | Explicitly unavailable and parked. |

## Findings

No unresolved implementation findings.

## Unverified areas

- Full-release M7B WebKit parity, native VoiceOver/TalkBack, physical mobile
  performance, memory, battery, and thermal evidence remain unavailable and
  parked under D-044.
- The implementer handoff records an earlier pre-amend candidate SHA in its
  header. This does not change the production diff or the exact SHA captured in
  this report, but the Orchestrator should use this report's candidate SHA for
  any later handoff or deployment action.

## Residual risks

- The production bundle retains Vite's advisory about a chunk larger than
  500 kB. Production audit passed with zero vulnerabilities.
- The UI-session pending map is intentionally bounded by durable request
  acknowledgement and is cleared on run-ending transitions.
