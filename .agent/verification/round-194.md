# Verification round 194 — Offline Automation lifecycle and accounting

Candidate SHA: `14802e82d03615e516397edb60c6a9eec2b92089`

VERDICT: PASS

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`
- Branch: `agent/implementation`
- Node and npm versions supplied by the repository environment
- Locked setup used repository-local npm and Playwright caches through
  `./scripts/setup`
- Browser server launch required host loopback permission. The initial focused
  launch was denied by sandbox `EPERM`; the same pinned focused suite passed on
  the scoped host rerun. The final canonical run started with host permission.
- Worktree was clean before verification. It is clean except for the verifier
  artifacts committed with this report.

## Commands and results

Focused independent and regression evidence:

```text
npm exec vitest run --coverage=false \
  src/simulation/offlineAutomation.test.ts \
  src/simulation/verifierRound193OfflineAutomation.test.ts \
  src/simulation/verifierRound194OfflineAutomation.test.ts \
  src/ui/useSimulation.test.tsx
25 tests passed

E2E_PORT=5444 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-192-offline-automation.spec.ts
5 tests passed at 320px, 393px, and enlarged text

npm run lint
npm run typecheck
npm run validate:verification-catalog
passed
```

Canonical development verification:

```text
VERIFY_EVIDENCE_DIR=.cache/verification/round-194-final-verifier \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5445 \
  ./scripts/verify --profile=development
```

Passed all locally testable lanes:

- setup, format, lint, typecheck
- 668 unit tests
- all balance lanes
- production build
- production audit with 0 vulnerabilities
- 460 Chromium/PWA tests
- 2 Pages/offline tests
- catalog validation
- M7B commercial lane explicitly remains blocked and parked under D-044

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Offline continuation is opt-in and disabled by default | Focused simulation and browser controls, including presentation-only Preview | Pass |
| Configured Jobs, Routing, and Upgrades continue within bounded policy | `src/simulation/offlineAutomation.test.ts`, including routing setup, switching cost, and eligible ownership purchase | Pass |
| Spending cap, cash reserve, retries, risk, and evaluation coverage remain enforced | Focused policy-boundary tests and canonical unit/balance lanes | Pass |
| Manual work and pause retain priority | Focused manual-priority and paused-processing tests | Pass |
| Return report records jobs, resource changes, spend classes, deferred decisions, incidents, evidence, and policy actions | Focused report assertions and canonical unit lane | Pass |
| Reports and cumulative counters fail closed when malformed or impossible | Round 193 and Round 194 independent probes, including cumulative spend and elapsed-hour bounds | Pass |
| Reload and visibility return consume one elapsed interval | `useSimulation` lifecycle tests and Round 192 browser lifecycle tests | Pass |
| Preview does not mutate time, jobs, spend, or saved policy | Round 192 browser tests at both portrait widths | Pass |
| Malformed optional automation preserves the surrounding run | Focused rail-local recovery tests and canonical save/recovery lanes | Pass |
| Career presentation stays compact and usable | Round 192 browser tests at 320px, 393px, and enlarged text, plus 460-test root browser lane | Pass |
| Existing PWA and offline behavior remains intact | Pages/offline lane 2/2 | Pass |

## Independent probes

`src/simulation/verifierRound194OfflineAutomation.test.ts` covers the Rule of
Three for this seam:

1. A valid bounded report survives a sealed restore unchanged.
2. A malformed negative report start tick resets only Offline Automation while
   preserving jobs, resources, and the surrounding run.
3. A zero-hour command after a completed return does not consume another tick,
   spend, or return interval.

All three probes passed. Round 193 cumulative provenance probes also passed.

## Findings

No unresolved implementation findings.

## Unverified areas

- WebKit parity, native accessibility, physical-device performance, battery and
  thermal measurements, hosted exact-SHA publication, and commercial acceptance
  remain parked under D-044. The development profile records that gate as
  blocked by design.

## Residual risks

- A user or tool with authority to rewrite every saved field and recompute the
  local integrity seal can create a coherent alternate offline snapshot. D-109
  records this accepted limitation for the offline single-player model.
- The production bundle emits Vite's existing large JavaScript chunk advisory.
- npm advisory data and browser/runtime versions are time-sensitive.

