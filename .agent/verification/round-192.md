# Verification round 192 — Offline Automation

Candidate SHA: `032bf9422e5d79998d171f9b421ba1bc665466a2`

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
- Canonical browser verification used host-authorized loopback startup.

## Commands executed and results

| Command | Result |
| --- | --- |
| `npm exec vitest run --coverage=false src/simulation/offlineAutomation.test.ts src/ui/useSimulation.test.tsx` | 15/15 passed |
| `npm exec vitest run --coverage=false src/simulation/verifierRound192OfflineAutomation.test.ts` | 1/2 passed; one independent malformed-save probe failed as expected against the candidate |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-192-final-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5437 ./scripts/verify --profile=development` | Failed at the independent probe after canonical lanes passed; before the probe, catalog, setup, format, lint, typecheck, unit, balances, build, production audit, root browser, and Pages/offline all passed |

The canonical development profile recorded 656 unit tests, all deterministic
balance lanes, a production build, zero production vulnerabilities, 458/458
Chromium/PWA tests, and 2/2 Pages/offline tests. The candidate's own Offline
Automation browser tests passed at 320px, 393px, and enlarged text. The parked
M7B commercial lane remained explicitly blocked under D-044.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Offline continuation is opt-in and disabled by default | `src/simulation/offlineAutomation.test.ts`; canonical unit lane; browser controls | Pass |
| Delegation bounds maximum hours, spending cap, reserve, retries, risk, and evaluation coverage | Focused Offline Automation suite; canonical unit and browser lanes | Pass |
| Existing Auto Jobs, Auto Routing, and Auto Upgrades rules continue with setup costs and manual priority | Focused lifecycle suite, including routing setup and ownership-only upgrade purchase | Pass |
| Major actions and equipment activation remain deferred | Candidate implementation and focused lifecycle evidence; no automated equip/activate path observed | Pass |
| Return report records jobs, resource/spend classes, deferred decisions, incidents, evidence, actions, rationale, and bounded interval | Focused report assertions and browser return briefing | Pass |
| Reload/restore and split elapsed slices do not double-credit or double-spend | Focused restore and elapsed-partition tests; canonical save/reload browser lanes | Pass |
| Malformed optional automation data preserves the surrounding run and disables only the rail | Candidate malformed-policy test passed; independent malformed-report probe found a defect | Fail |
| Compact Career disclosure remains usable at portrait widths and enlarged text | 3 focused browser checks plus 458/458 root browser tests | Pass |
| Canonical candidate verification is reproducible | Development profile reached all standard lanes before the independent failure | Pass |
| WebKit, native accessibility, physical performance, and commercial hosted evidence | D-044 | Parked, outside development profile |

## Findings

### V-192-001 — Malformed Offline Automation report accepts an impossible request and future end tick

- Severity: High
- Related requirement: D-113 accounting/lifecycle boundary, plan §19, and M7D-SAVE-002
- Expected behavior: Malformed optional Offline Automation evidence fails closed to the disabled default while preserving the surrounding run. A report's requested interval must stay within the eight-hour bounded envelope, and its end tick must not be in the future relative to the restored simulation state.
- Actual behavior: A sealed state with `requestedHours=999`, `appliedHours=1`, `startTick=0`, and `endTick=999999` restores with Offline Automation enabled and the forged report intact.
- Exact reproduction: Run `npm exec vitest run --coverage=false src/simulation/verifierRound192OfflineAutomation.test.ts`. The first test constructs a valid sealed run, inserts the impossible report, restores it, and expects the rail-only disabled fallback. The candidate returns the enabled rail and report.
- Concrete evidence: The assertion receives `enabled=true`, `lastReport.requestedHours=999`, and `lastReport.endTick=999999`. `isOfflineAutomationReportValid` checks finiteness, nonnegative values, `appliedHours <= 8`, and `endTick >= startTick`, but does not check the request bound or relate `endTick` to the current state tick.
- Blocks PASS: Yes. The return briefing can preserve impossible delegated history and the optional save boundary does not meet the stated malformed-data recovery contract.

## Unverified areas

- The canonical development profile completed all standard lanes. Independent
  adversarial coverage is blocked by V-192-001, so no PASS can be issued.
- WebKit parity, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted exact-SHA publication, and commercial
  acceptance remain parked under D-044.

## Residual risks

- Offline Automation's approved local threat boundary allows a deliberate
  coherent rewrite of every saved field and the integrity seal. This finding
  concerns internally malformed optional evidence, which remains in scope for
  safe recovery.
- The production bundle emits Vite's advisory about a large JavaScript chunk.
  The build completed successfully and this is not the blocking defect.
- npm advisory data and browser/runtime versions are time-sensitive.
