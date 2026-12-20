# Round 173 independent verification

Candidate SHA: `55a1399536e334e42a8bb54c172c618653cce9b0`

VERDICT: PASS

## Environment and setup

- macOS workspace, repository-pinned Node/npm, Vitest, and Playwright.
- Playwright browsers and npm cache used from ignored repository-local caches.
- `git rev-parse HEAD` was captured before verifier changes and matched the
  supplied candidate SHA exactly.
- The candidate worktree was clean at capture time. The verifier added only
  `src/simulation/verifier-round-173-relationships.test.ts` and this report.
- `./scripts/agent-status --json` parsed successfully before testing.
- The first canonical invocation was stopped at the balance lane because the
  sandbox denied the temporary `tsx` IPC socket. The identical command was
  rerun with approved host permission and completed successfully.

## Commands executed and results

- `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status --json` —
  exact SHA matched, status parsed, and the candidate tree was clean.
- `npm run format:check` — passed.
- `npm run lint -- --no-warn-ignored` — passed.
- `npm run typecheck -- --pretty false` — passed.
- `npx vitest run --coverage=false src/simulation/relationships.test.ts src/simulation/verifier-round-170-relationships.test.ts src/simulation/verifier-round-171-relationships.test.ts src/simulation/verifier-round-172-relationships.test.ts src/simulation/verifier-round-173-relationships.test.ts` — 28/28 passed.
- Independent ledger probes in
  `src/simulation/verifier-round-173-relationships.test.ts` — 5/5 passed,
  covering canonical credit, duplicate tick idempotence, excessive credited
  seconds with matching fabricated money, and a forged credit cursor.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-173-final-escalated npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5351 ./scripts/verify --profile=development` — passed. Catalog/setup/format/lint/typecheck, 537/537 unit tests, all balance lanes, build, production audit, 438/438 root browser tests, and 2/2 Pages/offline tests passed. The M7B commercial gate remained explicitly parked under D-044.
- `npx prettier --check src/simulation/verifier-round-173-relationships.test.ts` and `npx eslint src/simulation/verifier-round-173-relationships.test.ts --max-warnings 0` — passed after the verifier-only test addition.
- `git diff --check` — passed.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Canonical retainer provenance and standard/exclusive rates | Relationship unit suite, 28/28 focused unit tests, and the full canonical unit lane | Pass |
| Passive income follows canonical millisecond engine time with sub-cent remainder and no duplicate credit | Independent 173 ledger probes, existing save/restore and offline tests, balance lanes | Pass |
| Forged, excessive, same-tick, backward, cross-switch, or mismatched ledger state fails closed | Independent 173 probes plus rounds 170–172 adversarial tests | Pass |
| Five relationship arcs, one-shot base/follow-up choices, and branch persistence | Relationship tests, Round 168 browser coverage, full root browser 438/438 | Pass |
| Mara retainer fork and exact public-lane locks | Relationship tests and full root browser/PWA lane | Pass |
| Save migration, restore, offline continuation, and no duplicate rewards | 537 unit tests, save-stability coverage, Pages/offline 2/2 | Pass |
| Portrait UI, 320/393 widths, 200% text, fixed navigation, and accessibility regressions | Root browser 438/438, including Round 168 relationship UI coverage | Pass |
| Existing PWA, navigation, and gameplay boundaries | Root browser/PWA 438/438 and Pages/offline 2/2 | Pass |
| M7B WebKit/native/performance/commercial evidence | D-044 | Explicitly parked outside the development profile |

## Findings

No unresolved implementation findings. The earlier retainer provenance and
ledger findings V-171-001 and V-172-001 were independently re-probed against
the candidate and rejected by the corrected cross-field time bounds. Normal,
malformed, and duplicate-tick cases all passed.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical mobile performance,
  battery/thermal, and hosted deployment remain parked or unavailable under
  D-044.
- The canonical development gate was run before the verifier-only test file was
  added. That test file was separately formatted, linted, typechecked by its
  Vitest run, and passed its independent probes.

## Residual risks

- Browser behavior outside the Chromium development lane remains covered by the
  parked M7B gate. The candidate has complete local development evidence for
  relationship state, ledger accounting, save/offline behavior, and UI paths.
