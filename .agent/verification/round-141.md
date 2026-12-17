# Verification Round 141 — offline Career recap durability repair

Candidate SHA: `62c26b7173f3bb8c85cac7e48a6b40f7ab770292`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before changing verifier-owned files. It matched
  the supplied candidate SHA and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, `.agent/verification/catalog.json`,
  `plan.md` §§20.6, 20.7, 23, 24.6, and 27, D-020–D-025, D-044–D-047,
  the Round 140 PASS report, and the candidate diff.
- Independent checklist covered normal initial offline completion, exact Worker
  response attribution, durable acknowledgement, storage-failure recovery,
  zero-hour/non-completion neighbors, reload/offline lifecycle, 320/393
  portrait behavior, and retained Career/PWA contracts.

## Environment and setup

- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, repository-pinned
  Playwright `1.61.1`, repository-local npm and browser caches.
- The first unprivileged Playwright launch could not bind loopback (`EPERM`).
  The same pinned commands were rerun with the documented host permission.
- The verifier changed only `tests/e2e/verifier-round-141-adversarial.spec.ts`,
  `.agent/verification/catalog.json`, and this immutable report. Production
  implementation files were not changed.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | PASS: exact candidate matched, initial tree was clean, and live status parsed. |
| `npm run format:check`; `npm run lint -- --no-warn-ignored`; `npm run typecheck -- --pretty false` | PASS. |
| `npx vitest run src/ui/careerFeedbackTransactions.test.ts src/ui/useSimulation.test.tsx --coverage=false` | PASS: 9/9 tests. |
| `E2E_PORT=4911 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-058.spec.ts tests/e2e/verifier-round-059.spec.ts tests/e2e/career-hierarchy.spec.ts tests/e2e/career.spec.ts --reporter=line` | PASS: 22/22 retained Career and offline lifecycle tests. |
| `E2E_PORT=4912 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-141-adversarial.spec.ts --reporter=line` | FAIL: 1/2. Normal durable initial offline recap passed. Storage-failure boundary failed because the recap was visible before persistence recovered. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-141-verifier-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4914 ./scripts/verify --profile=development` | FAIL at root browser/PWA: 380 passed, 1 failed. Catalog, setup, format, lint, typecheck, 429 unit tests, balances, build, production audit, and the preceding browser cases passed. The added independent probe reproduced V-141-001. Pages/offline was not reached after the root failure. |
| `git diff --check`; `node scripts/validate-verification-catalog.mjs` | PASS after verifier artifacts were added. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-020 recap waits for a successful durable Worker acknowledgement | Independent storage-failure probe at 393×742; recap appears while the save write still throws | **Not met.** |
| D-022/D-023 exact Worker response attribution | Retained Round 058/059 and Career suites, 22/22 | Met for registered direct actions and batched responses. |
| D-024 ordered boundaries survive React batching | Retained Career suites and `useSimulation` unit tests | Met. |
| D-025 per-request transaction cleanup and non-completion isolation | Retained Career suites, transaction tests, zero-hour probes | Met for registered UI requests. |
| Normal automatic initial offline completion | Independent durable startup probe | Met. |
| Storage-failure recovery and later persistence | Candidate exposes the recap before the recovery point, so the required pre-recovery boundary is not met | Blocked by V-141-001. |
| 320/393, reload/offline, PWA, and existing Career behavior | Retained 22/22 Career tests and canonical lanes before the new failure | Existing boundaries met; candidate acceptance remains blocked by the durability defect. |
| Parked M7B WebKit/native/physical-performance matrix | D-044 and release matrix | Explicitly unavailable and parked. |

## Findings

### V-141-001 — Initial offline recap bypasses durable acknowledgement

- **Severity:** High. Blocks PASS.
- **Related requirement:** `plan.md` §20.6, D-020, D-022, and
  M7C-EDITORIAL-001.
- **Expected:** A Career completion recap is visible only after the Worker
  response has been included in a successful persistence write. If the save
  fails, the in-memory result may remain available for recovery, while the
  recap stays hidden until a later durable publication acknowledges that
  request.
- **Actual:** The candidate's unmatched-boundary recovery path appends the
  feedback directly to `recoveredFeedback`. That list is displayed without
  checking `lastDurableRequestId`. An automatic initial offline apply has no
  UI transaction, so it takes this path. With `localStorage.setItem` for the
  save key forced to throw, the page shows `Latest evening result` and `4.00h
  used` even though the completed state has not been persisted.
- **Reproduction:** Run
  `E2E_PORT=4912 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-141-adversarial.spec.ts -g "waits for durable persistence" --reporter=line`.
  The fixture seeds a sealed Career save with four elapsed offline hours,
  forces save writes to throw, loads the app at 393×742, opens Career, and
  checks the latest-result status before restoring storage.
- **Evidence:** The probe fails `toHaveCount(0)`, receiving one visible status
  region before the storage failure is released. The paired normal durable
  startup probe passes, isolating the defect to the acknowledgement boundary.
- **Required repair:** Keep an unmatched-boundary recap pending until its
  request ID is covered by `lastDurableRequestId`, or otherwise route it through
  the same durable transaction drain used by registered UI actions. Preserve
  the existing recovery and no-replay behavior.

## Unverified areas

- Pages/offline was not reached in the final canonical run after the root lane
  stopped at V-141-001. The retained focused Pages/Career coverage remains
  available, but this candidate has no fresh complete development PASS.
- Full-release M7B WebKit parity, native VoiceOver/TalkBack, physical mobile
  performance, memory, battery, and thermal evidence remain unavailable and
  parked under D-044.

## Residual risks

- The production candidate is not suitable for exact-SHA publication until the
  unmatched initial-offline recap follows D-020's durable acknowledgement
  boundary and receives a fresh independent PASS.
- No simulation command, schema, ledger, or balance defect was found in this
  round. The defect is limited to transient Career presentation timing.
