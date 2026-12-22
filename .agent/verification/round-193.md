# Verification round 193 — Offline Automation cumulative provenance

Candidate SHA: `867406a9ef2052fc3df78385aa554e8a40cbfe70`

VERDICT: FAIL

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`
- Branch: `agent/implementation`
- Node: `v26.8.1`
- npm: `11.19.0`
- Pinned Vitest: `4.1.12`
- Pinned Playwright: `1.61.1`
- Candidate SHA matched `git rev-parse HEAD` before verifier files changed.
- Initial candidate worktree was clean.
- `./scripts/agent-status` parsed successfully.
- Repository-local npm and Playwright caches were used.
- Browser lanes used host-authorized loopback startup.

## Commands executed and results

| Command | Result |
| --- | --- |
| `npm exec vitest run --coverage=false src/simulation/verifierRound192OfflineAutomation.test.ts src/simulation/offlineAutomation.test.ts` | 11/11 passed |
| `npm exec vitest run --coverage=false src/simulation/verifierRound193OfflineAutomation.test.ts` | 1/3 passed; two cumulative-accounting probes reproduced defects |
| `npm run test:e2e -- tests/e2e/round-192-offline-automation.spec.ts` | 3/3 passed at 320px, 393px, and enlarged text |
| `npm run test:e2e` | 458/458 passed |
| `npm run test:e2e:pages` | 2/2 passed |
| `npm run build:pages` | passed, with the existing large JavaScript chunk advisory |
| `npm audit --omit=dev --audit-level=high` | 0 vulnerabilities |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-193-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5438 ./scripts/verify --profile=development` | stopped at unit after 661 passed and the two independent failures |

The canonical development profile passed catalog validation, setup, format,
lint, typecheck, and 661 unit tests before stopping at the independent
accounting probes. The full Chromium/PWA and Pages/offline lanes were then run
independently and passed. The parked M7B commercial lane remains explicitly
blocked under D-044.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Offline continuation is opt-in and disabled by default | Existing Offline Automation suite and focused browser controls | Pass |
| Hours, spending cap, reserve, retries, risk, and coverage remain bounded | Existing lifecycle tests, focused browser lane, and canonical setup | Pass |
| Existing Auto Jobs, Auto Routing, and Auto Upgrades continue with manual priority and setup costs | Existing lifecycle tests including routing setup and ownership-only upgrade purchase | Pass |
| Major actions and equipment activation remain deferred | Candidate behavior and focused lifecycle assertions | Pass |
| Return report records job/resource/spend classes, decisions, incidents, evidence, actions, rationale, and interval | Existing report assertions and Career return briefing | Pass |
| Reload, restore, split elapsed slices, and PWA lifecycle avoid double credit | Existing lifecycle tests, full Chromium/PWA suite, and Pages/offline suite | Pass |
| Malformed optional automation data preserves the run and disables only the rail | Round-192 malformed report boundary passes; cumulative malformed accounting probes fail | Fail |
| Career disclosure remains usable at portrait widths and enlarged text | Focused 3/3 and full 458/458 browser tests | Pass |
| Canonical candidate verification is reproducible | Development profile reaches unit and records the independent failures | Fail |
| WebKit, native accessibility, physical performance, and commercial hosted evidence | D-044 | Parked, outside development profile |

## Findings

### V-193-001 — Cumulative offline spend is not backed by durable counters

- Severity: High
- Related requirement: D-114 accounting boundary, plan §19, and M7D-SAVE-002
- Expected behavior: A present Offline Automation rail must fail closed when
  its cumulative spend exceeds the durable job, routing, and upgrade counters
  that back the report history. A malformed optional rail must disable only
  itself while preserving the surrounding run.
- Actual behavior: A valid one-hour return report with zero spend was resealed
  with `career.offlineAutomation.totalSpend = 99`. Restore accepted the rail as
  enabled and retained the impossible cumulative total.
- Exact reproduction: Run
  `npm exec vitest run --coverage=false src/simulation/verifierRound193OfflineAutomation.test.ts`.
  The first probe creates a valid configured return, mutates only the
  cumulative spend, reseals it, and restores it.
- Concrete evidence: The assertion expects the disabled rail with zero totals
  and receives `enabled=true`, `totalSpend=99`, and the original report. The
  validator checks the latest report against current counters but never bounds
  the cumulative `policy.totalSpend` against those counters.
- Blocks PASS: Yes. The return briefing can preserve delegated spending that
  no durable accounting rail recorded.

### V-193-002 — Cumulative offline hours are not backed by the restored clock

- Severity: High
- Related requirement: D-114 bounded provenance, plan §19, and M7D-SAVE-002
- Expected behavior: Cumulative Offline Automation hours must be consistent
  with the durable simulation clock and retained report intervals. An optional
  rail claiming more elapsed offline time than the run's clock must reset
  locally.
- Actual behavior: A valid one-hour return report was resealed with
  `career.offlineAutomation.totalAppliedHours = 99`. Restore accepted the rail
  as enabled and retained the impossible total.
- Exact reproduction: Run the same independent Vitest command. The second
  probe mutates only the cumulative applied-hours total before resealing and
  restoring.
- Concrete evidence: The assertion expects the disabled rail and receives
  `enabled=true`, `totalAppliedHours=99`, and the valid report. The validator
  requires the cumulative value to include the latest report but does not
  compare it to the restored simulation clock or retained intervals.
- Blocks PASS: Yes. The saved return history can claim hours that never elapsed
  in the simulation.

## Unverified areas

- The canonical development profile cannot reach its later lanes while the
  independent unit probes fail. Full Chromium/PWA, Pages/offline, build, and
  production audit were run independently and passed.
- WebKit parity, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted exact-SHA publication, and commercial
  acceptance remain parked under D-044.

## Residual risks

- A user or tool with authority to rewrite every saved field and recompute the
  local integrity seal can create a coherent alternate snapshot. D-109 records
  that offline limitation. These findings concern internally inconsistent
  optional accounting that should still fail closed.
- The production bundle emits Vite's existing large JavaScript chunk advisory.
- npm advisory data and browser/runtime versions are time-sensitive.
