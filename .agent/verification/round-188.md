# Verification Round 188 — Auto Upgrades local accounting boundary

Candidate SHA: `8ff3211da88050323083b0e10c59f7840b85887e`

VERDICT: PASS

## Scope and authority

- Evaluated exactly candidate `8ff3211da88050323083b0e10c59f7840b85887e`.
  `git rev-parse HEAD` matched before verifier files changed, and the candidate
  worktree was clean at capture.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live agent status,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the verification
  catalog, the full plan/decisions route, D-105–D-109, and immutable rounds
  182–187.
- Independent checklist covered the Auto Upgrades unlock gate, online opt-in
  Worker policy, positive realized settlement funding, reserve and purchase
  accounting, explicit ownership handoff, schema-7 restore, malformed optional
  rail recovery, ledger rollover, and compact Upgrades presentation.
- D-109 is the approved local trust boundary. A deliberately coherent rewrite
  of every offline field and its integrity seal is outside the threat model.
  Inconsistent optional automation evidence must still disable only Auto
  Upgrades and preserve the surrounding run.
- Verifier changes are limited to the independent Round 188 simulation probe
  and this immutable report.

## Environment and setup

- macOS arm64; Node `v26.8.0`; npm `11.19.0`; repository-pinned Vitest and
  Playwright `1.61.1` with ignored repository-local npm/browser caches.
- `./scripts/agent-status --json` parsed successfully before and after the
  verification work.
- The initial sandboxed browser server could not bind loopback (`EPERM`). The
  scoped host-authorized rerun started and cleaned up normally.

## Commands executed and results

- `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status --json` —
  exact SHA matched and the candidate was clean at capture.
- Focused existing automation and archived probes for Auto Upgrades, Auto Jobs,
  Auto Routing, and rounds 183–187 — 24/24 passed.
- Independent Round 188 probes
  `./node_modules/.bin/vitest run --coverage=false
  src/simulation/verifierRound188AutoUpgrades.test.ts` — 5/5 passed. The
  matrix covers valid funded purchase restore, rewritten settlement amount,
  future settlement identity, missing funding on a copied marker, and a later
  losing job after valid prior funding.
- `npm run lint -- --no-warn-ignored`; `npm run typecheck`; Prettier formatting
  — passed.
- `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./node_modules/.bin/playwright
  test tests/e2e/round-183-auto-upgrades.spec.ts --config=playwright.config.ts`
  — 3/3 passed at 320px, 393px, and enlarged text after the host-authorized
  rerun.
- A first exploratory Round 188 probe treated a deliberately coherent,
  fully-rewritten manual purchase snapshot as a defect. D-109 explicitly places
  that case outside the local threat model. The final independent probe instead
  verifies that copied-marker records without durable funding evidence fail
  closed, and it passed.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-188-canonical
  npm_config_cache="$PWD/.cache/npm"
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5415
  ./scripts/verify --profile=development` — passed catalog validation, clean
  setup, formatting, lint, typecheck, 116 files/628 unit tests, all balance
  lanes, build, production audit (0 vulnerabilities), root Chromium/PWA
  454/454, and Pages/offline 2/2. The development profile explicitly records
  the M7B commercial gate as parked under D-044.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-108 unlock gate, Auto Jobs prerequisite, opt-in policy, strategies, preview, reserve, and explicit ownership handoff | Existing Auto Upgrades suite, archived rounds 183–187, focused portrait journey, and canonical 628-unit lane | Pass |
| Positive realized settlement net feeds the pool once and remains durable through later losses | Candidate tests, independent prior-funding/later-loss probe, and canonical unit lane | Pass |
| Persisted purchase totals, count, identity, ownership, cost, event ordering, funding, and future boundaries remain consistent | Archived rounds 183–187 plus independent rewritten-funding, future-ID, and copied-marker-without-funding probes | Pass |
| Malformed optional Auto Upgrades state fails closed without changing unrelated run progress | Candidate and archived recovery probes, independent malformed evidence checks, and canonical unit lane | Pass |
| Ledger rollover and legacy reconstruction retain only bounded, corroborated automation evidence | Candidate rollover tests, archived rounds 184–186, and canonical unit/browser lanes | Pass |
| Compact Upgrades disclosure remains usable at 320px, 393px, and enlarged text | Focused Playwright 3/3 and canonical root browser 454/454 | Pass |
| Existing Worker, save/reload/offline, PWA, navigation, build, audit, and balance boundaries | Canonical development gate and Pages/offline 2/2 | Pass |
| Deliberately coherent full local snapshot rewrite protection | D-109 | Explicitly outside the approved local threat model |
| M7B WebKit/native/performance/commercial evidence | D-044 and development profile | Explicitly parked; outside this development verification profile |

## Findings

No unresolved candidate defects within the approved D-109 boundary. The prior
rounds' Auto Upgrades findings are covered by the candidate's new settlement
funding evidence, bounded identity checks, purchase-history invariants, and
rail-only recovery. Copied-marker records with missing or ambiguous funding
continue to fail closed. A coherent rewrite of all local fields and the seal
can still be accepted by design under D-109.

## Unverified areas

- WebKit parity, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted exact-SHA publication, and commercial
  acceptance remain explicitly parked under D-044.

## Residual risks

- A user or tool with authority to rewrite every saved field and recompute the
  local integrity seal can create a coherent alternate snapshot. D-109 records
  this as an accepted limitation for the offline single-player model.
- The npm advisory database and browser/runtime versions are time-sensitive and
  should be rerun after future dependency changes.
