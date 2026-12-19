# Round 162 independent verification

Candidate SHA: `cb37084689ee46d427191061d1f37babd5f4c44d`

VERDICT: FAIL

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`
- Branch: `agent/implementation`
- Node `v26.8.1`, npm `11.19.0`
- Pinned Playwright browsers from `.cache/ms-playwright`
- Candidate was captured before any verifier file changes and matched the
  supplied SHA exactly.
- `./scripts/agent-status` parsed successfully. The worktree was clean before
  the verifier added this report and its catalog entry.

## Commands executed and results

Focused checks:

- `npm run format:check` — passed
- `npm run lint -- --no-warn-ignored` — passed
- `npm run typecheck -- --pretty false` — passed
- `E2E_PORT=5301 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-029.spec.ts --repeat-each=10 --reporter=line` — 10/10 passed
- `E2E_PORT=5302 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts --repeat-each=10 --reporter=line` — 19/20 passed, one Pages failure
- `E2E_PORT=5303 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/pwa-update.spec.ts --reporter=line` — 23/23 passed

Canonical development gate:

- `VERIFY_EVIDENCE_DIR=.cache/verification/round-162-final-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5304 ./scripts/verify --profile=development` — exited 0
- Catalog, setup, format, lint, typecheck, unit `487/487`, balance, build,
  production audit, root browser/PWA `433/433`, and Pages/offline `2/2` passed.
- The development gate recorded the parked M7B commercial gate as blocked under
  D-044. Its browser evidence is retained in
  `.cache/verification/round-162-final-verifier/`.

## Requirement matrix

| Applicable requirement | Evidence | Result |
| --- | --- | --- |
| PWA update/reload preserves one verified app, controller, Worker, and cache identity | Round-028 repeated stress, round-029 repeated stress, full PWA contract, canonical root browser lane | FAIL under repeated Pages A-to-B lifecycle, detailed below |
| Root and nested GitHub Pages scopes remain isolated through A-to-B-to-C, save, and offline reload | Round-029 `10/10`; full PWA contract `23/23`; canonical Pages/offline `2/2` | Focused lanes pass, but repeated round-028 exposes an unresolved Pages identity race |
| Failed install and partial-shell recovery retain the previous usable shell | Full `pwa-update.spec.ts` `23/23`; canonical browser lane | PASS in exercised lanes |
| Save stability, malformed recovery, and existing simulation behavior | Canonical unit `487/487`, save-stability coverage in root browser lane | PASS in exercised lanes |
| Portrait browser behavior, fixed navigation, accessibility and existing UI regression boundaries | Canonical root browser `433/433` | PASS in exercised lanes |

## Findings

### V-162-001 — Pages A-to-B repair can leave mixed document/controller identity

- Severity: high
- Related requirement: M7D-SAVE-002, PWA update/reload and root/Pages scope
  isolation
- Expected behavior: after a Pages client updates from deployment A to B, the
  document, active controller, Worker identity, cache, and reload marker settle
  on the same B build before the test or user observes the page.
- Actual behavior: one run of the independent 10-repeat round-028 stress left
  the Pages document on app version A while its controller and Worker reported
  build B. The expected B reload marker was absent. The observed identity was
  equivalent to:

  ```text
  appVersion:       9c5f258c597340167175 (A)
  controllerBuild:  783ea327c51d09444ac7 (B)
  workerBuild:      783ea327c51d09444ac7 (B)
  cacheNames:       goldilocks-shell:/goldilocks-engine/:783ea327c51d09444ac7
  reloadMarker:     null
  ```

- Reproduction:

  ```sh
  E2E_PORT=5302 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
    npm run test:e2e -- tests/e2e/verifier-round-028.spec.ts \
    --repeat-each=10 --reporter=line
  ```

  The Pages case failed on repeat 5 while waiting for the exact B identity.
  The command completed with `19 passed` and `1 failed`. Repeating round 029
  separately passed `10/10`, and the full PWA contract passed `23/23`, showing
  that the defect is intermittent and specific to a retained Pages lifecycle
  boundary rather than a universal startup failure.
- Concrete evidence: the failed assertion expected B app/controller/Worker,
  cache, and reload marker `1`, but received A app content with B controller
  and Worker and reload marker `null`. The assertion timed out after 20 seconds
  in `tests/e2e/verifier-round-028.spec.ts:194`.
- Blocking status: blocks acceptance. A document/controller mismatch violates
  the strict PWA identity and offline continuity contract even though the
  single canonical aggregate happened to pass.

## Unverified areas

- The parked M7B WebKit, native VoiceOver/TalkBack, physical mobile
  performance, battery, thermal, and hosted deployment lanes remain outside
  this development verification under D-044.
- The canonical gate was run before this immutable report and catalog entry
  were added. Production code was unchanged afterward. The focused catalog
  validation for this report is required before handoff.

## Residual risks

- `clients.claim()` is now conditional on live nested ownership, but the
  Pages document can still observe a newly active B controller before the
  app-level reload handoff records the B marker. Future repair must preserve
  strict identity checks and investigate this controllerchange/reconciliation
  ordering without weakening assertions or masking the race with retries.
