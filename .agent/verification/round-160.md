# Round 160 independent verification

Candidate SHA: `f4eee067e3d6d4eb092fb37f3fcacf32b323cb52`
VERDICT: FAIL

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`
- Branch: `agent/implementation`
- Node `v26.8.1`, npm `11.19.0`, Playwright `1.61.1`
- Candidate SHA was captured before any verifier file changed and matched the
  SHA supplied by the Orchestrator.
- Worktree was clean before verification. Browser dependencies used the
  repository-local `.cache/ms-playwright` path. Loopback browser servers needed
  elevated local binding because the default sandbox rejected `127.0.0.1` with
  `EPERM`.

## Commands executed and results

- `./scripts/agent-status` — passed and parsed the immutable report state.
- `npm run format:check` — passed.
- `npm run lint -- --no-warn-ignored` — passed.
- `npm run typecheck -- --pretty false` — passed.
- `git diff --check` — passed.
- `E2E_PORT=5196 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts --grep "already-open (root|pages) client" --repeat-each=10 --reporter=line` — 20/20 passed.
- `E2E_PORT=5195 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-029.spec.ts --repeat-each=20 --reporter=line` — 20/20 passed.
- `E2E_PORT=5197 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/pwa-update.spec.ts --grep "installs and atomically|repairs a stale|root B activation|activates a verified waiting" --repeat-each=3 --reporter=line` — 18/18 passed.
- `E2E_PORT=5203 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/pwa-update.spec.ts --reporter=line` — 23/23 passed in an isolated full PWA run.
- `E2E_PORT=5204 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/save-stability.spec.ts --reporter=line` — 4/4 passed, including 320px, 393px, reload, and offline recovery.
- `E2E_PORT=5205 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/navigation-affordance.spec.ts --reporter=line` — 3/3 passed.
- `E2E_PORT=5202 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-141-adversarial.spec.ts --grep "shows the initial offline recap after its durable Worker publication" --repeat-each=5 --reporter=line` — 5/5 passed.
- `E2E_PORT=5201 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/pwa-update.spec.ts --grep "keeps pages version A usable when version B cannot complete its cache" --repeat-each=10 --reporter=line` — 7/10 passed, 3/10 failed on the failed-manifest observation described below.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-160-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5167 ./scripts/verify --profile=development` — catalog, setup, format, lint, typecheck, unit 487/487, balances, build, and production audit passed. The root browser lane stopped at 421/433 with 2 failures and 10 tests not run.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-094 / M7D-SAVE-002 canonical PWA identity and serialized A→B lifecycle | Round-028 20/20, Round-029 20/20, focused PWA 18/18, isolated full PWA 23/23 | Focused evidence passes. Canonical lane remains failed by V-160-001. |
| D-062 / D-078 failure recovery and verified waiting-worker activation | Full PWA update contract 23/23, including malformed metadata, partial shell, stalled asset, delayed cache, waiting activation, and offline shell cases | Pass in isolated contract run. |
| D-047 lifecycle save stability through reload/offline PWA behavior | Unit lane 487/487 and save-stability browser 4/4 at 320/393px | Pass. |
| M7A navigation regression at portrait widths | Navigation-affordance 3/3 and 421 completed root-browser checks | Pass in completed checks. |
| Canonical development acceptance | `.cache/verification/round-160-final/summary.txt` and `root-browser-pwa.log` | Fail. The required canonical lane did not complete green. |

## Findings

### V-160-001 — failed candidate-manifest recovery path is nondeterministic

- Severity: high
- Related requirement: M7D-SAVE-002, D-062, D-094, and the PWA update/recovery contract.
- Expected behavior: when deployment B cannot fetch its asset manifest, the
  browser must exercise the failed candidate install, retain the complete A
  shell, expose the failed-install state, and remain usable offline. The
  failure path must be observable deterministically by the acceptance harness.
- Actual behavior: the canonical development gate failed
  `tests/e2e/pwa-update.spec.ts:688` because `failedManifestRequests` was zero
  after the page retained the A shell. The canonical result was 421 passed,
  2 failed, and 10 not run. The same test failed 3 of 10 isolated repeats.
  A diagnostic repeat showed the inconsistent state directly. The page had
  app version B, `pwaStage=install-failed`, controller/cache A, and
  `offlineReady=false`, while the server-side failed-manifest counter was zero
  in the failing repetitions. Other repetitions recorded the request and
  passed. The shell-preservation half is safe, but the update/failure
  transaction is not deterministic under repeated or aggregate load.
- Reproduction: run the exact `E2E_PORT=5201 ... --repeat-each=10` command above,
  or run the canonical development command. The canonical evidence is in
  `.cache/verification/round-160-final/root-browser-pwa.log`.
- Blocking status: blocks PASS because the canonical browser/PWA acceptance
  lane is not green and the failed-update recovery path remains timing
  sensitive after the candidate's lifecycle repair.

## Unverified areas

- The canonical root browser lane stopped before its Pages/offline step because
  of V-160-001. The isolated full PWA contract and save-stability lane passed.
- The same canonical run also had a timeout in
  `verifier-round-141-adversarial.spec.ts` while dismissing the tutorial. Its
  isolated five-run repeat passed 5/5, so no separate product finding is
  assigned, but the aggregate lane remains non-green.
- M7B WebKit, native VoiceOver/TalkBack, physical mobile performance,
  battery/thermal, and hosted exact-SHA deployment remain parked or
  unavailable under D-044.

## Residual risks

- Focused stale-worker identity stress is green, but the complete canonical
  browser lane still exposes a race around a failed candidate manifest.
- The candidate's own handoff records this manifest observation as timing
  sensitive. It must be resolved or made demonstrably deterministic before a
  release acceptance claim.
