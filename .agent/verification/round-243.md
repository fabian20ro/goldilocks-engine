# Verification Round 243 — Build Comparison & Optimization

Candidate SHA: `024165cab321df3a3146b4fdfe26eb8063bbda06`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly; the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the verification
  catalog, the cited `plan.md` sections, D-162, D-163, D-164, the candidate
  handoff, and the retained verification reports required by the routing map.
- Independent checklist: immutable build snapshots; attribution of workload,
  rig, topology, modules, expansion, allocation/reserve, model, quantization,
  and specialization; read-only bounded benchmarking; fail-closed malformed or
  unknown content; metric direction and concrete differences; atomic restore;
  queued-work and Auto Routing guards; persistence/reload/offline recovery;
  fixed-deck 320/393 geometry, text scaling, touch, and page errors.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Vitest `4.1.12`, Playwright `1.61.1`.
- Repository-pinned Chromium and npm/browser caches under `.cache`.
- Loopback preview launches used the documented scoped local-process
  permission. Verifier-started preview processes were cleaned up.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | Exact candidate matched; status parsed successfully; initial worktree clean. |
| `npx vitest run --coverage=false src/simulation/buildComparison.test.ts src/simulation/buildComparison.ts src/simulation/performanceHistory.test.ts src/simulation/performanceHistory.round241.adversarial.test.ts` | 3 files, 16 tests passed. |
| `E2E_PORT=5551 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-243-build-optimization.spec.ts --workers=1` | 4/4 passed. Covers the Build Lab UI, metrics/details, click-time benchmark, restore, and portrait/large-text geometry. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-243-final ./scripts/verify --profile=development` | Catalog/setup/format/lint/typecheck, 1,058 unit tests, balance lanes, build, and production audit passed. Root browser recorded 611/613; two retained order-sensitive timing probes failed in aggregate. |
| `E2E_PORT=5552 ... npm run test:e2e -- tests/e2e/verifier-round-035.spec.ts --workers=1 --grep 'resets a stale matching saturated checkpoint'` | 1/1 passed in isolation. |
| `E2E_PORT=5553 ... npm run test:e2e -- tests/e2e/verifier-round-050.spec.ts --workers=1 --grep 'forged completion fails closed'` | 1/1 passed in isolation. |
| `E2E_PORT=5554 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/pwa-update.spec.ts tests/e2e/save-stability.spec.ts --workers=1` | 29/29 passed, including PWA, reload/resume, malformed/tampered/unsealed save recovery, 320/393 portraits, and offline paths. |
| `npx vitest run --coverage=false src/simulation/verifier-round-243-adversarial.test.ts` | 1/3 passed; the two independent trust-boundary probes below reproduce candidate defects. |

The final canonical gate predates the verifier-owned adversarial test and report,
so it is not rerun after those artifacts. Its candidate production evidence is
reported above; the aggregate browser failures are retained timing-sensitive
probes and both pass when isolated.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Personal records capture complete build attribution and rolling records do not mix incompatible workloads | Candidate performance-history tests, focused unit lane, source inspection, and Build Lab E2E | Met for normal, uniform, mixed, legacy, and reload cases. |
| Benchmark uses a click-time, read-only snapshot and a bounded common workload/horizon | 4/4 Build Lab E2E, focused build-comparison tests, and source inspection | Met for valid builds. |
| Unknown or malformed build/workload/model content fails closed with unavailable values | Candidate unknown hardware/workload unit coverage plus verifier adversarial probes | **Not met; V-243-001 and V-243-002.** |
| Comparison shows real rig/topology/module/workload/model/setting/expansion differences and applies metric-specific winner direction | 4/4 Build Lab E2E, focused tests, source inspection, 320/393 screenshots | Met for eligible valid builds. |
| Restore is owned, unlocked, topology-compatible, specialization-compatible, duplicate-free, atomic, preserves resources, blocks queued work, and detaches Auto Routing only on success | Candidate unit/E2E coverage and source inspection | Met for valid and known invalid paths; hostile unknown-workload boundary fails V-243-001. |
| Compact Build Lab has explicit Metrics/Details, four key metrics, reasons/details, no scroll, portrait and large-text support | Candidate E2E, screenshots, and 29 save/PWA lifecycle tests | Met at 320px and 393px in the exercised flows. |
| Reload, persistence, offline startup, malformed-state recovery, and page/console error behavior | PWA/save-stability E2E 29/29; canonical startup/build/audit | Met in the exercised development profile. |
| Parked M7B WebKit/native/performance/commercial evidence | D-044 development profile | Unverified by design; not part of this candidate gate. |

## Rule-of-Three evidence

1. **Normal valid state:** eligible current and saved builds benchmarked and
   compared; metrics/details and atomic restore rendered and exercised.
2. **Closest malformed/adversarial boundary:** unknown workload restore and a
   shape-valid duplicate/topology-malformed benchmark were probed; both expose
   fail-closed defects described below.
3. **Lifecycle neighbor:** reload, offline/malformed save recovery, queued-work
   restore guard, Auto Routing detachment, 320/393 layout, large text, and
   isolated retained timing probes were exercised.

## Findings

### V-243-001 — unknown workload restore throws at the trust boundary

- Severity: High; blocks acceptance.
- Related requirements: D-162 restore eligibility/atomicity; D-163 unknown
  content must fail closed with no silent projection or mutation.
- Expected behavior: an unrecognized workload in a build snapshot is rejected
  with an authoritative warning and no exception, configuration mutation, or
  resource/ledger mutation.
- Actual behavior: if a hostile in-memory state includes the unknown workload
  ID in `unlockedWorkloadIds`, `applyCommand(... RESTORE_BUILD ...)` passes the
  membership check and `recalculate` throws `Error: Unknown workload:
  future-workload`. The command does not return a rejected state.
- Reproduction:
  1. Run `npx vitest run --coverage=false src/simulation/verifier-round-243-adversarial.test.ts`.
  2. Select `rejects an unknown workload build without throwing or changing the rig`.
  3. The test creates `createEstablishedScenarioState(243_901)`, changes the
     snapshot workload to `future-workload`, appends that ID to the hostile
     state's unlocked list, and calls `applyCommand` with `RESTORE_BUILD`.
- Concrete evidence: `src/simulation/verifier-round-243-adversarial.test.ts:6-27`,
  `src/simulation/engine.ts:5218-5275`, and the Vitest failure
  `Unknown workload: future-workload`.
- Blocks acceptance: yes.

### V-243-002 — shape-valid malformed topology is still projected by benchmark

- Severity: High; blocks acceptance.
- Related requirements: D-163 malformed benchmark fail-closed; D-164 unavailable
  metric/details values and clear eligibility reason.
- Expected behavior: a shape-valid snapshot with duplicate or wrongly ordered
  slot IDs is ineligible and returns `projectionAvailable: false` with null
  metrics and financial projections.
- Actual behavior: `buildEligibility` correctly reports the topology as
  ineligible, but `benchmarkBuild` uses the weaker `canProjectBuild` predicate.
  That predicate checks only slot/module existence and compatibility, so the
  duplicate `runtime` slot is projected and produces non-null metrics despite
  `eligibility.eligible === false`.
- Reproduction:
  1. Run `npx vitest run --coverage=false src/simulation/verifier-round-243-adversarial.test.ts`.
  2. Select `fails closed for a shape-valid but topologically malformed benchmark`.
  3. The test creates `createEstablishedScenarioState(243_903)`, replaces the
     final slot ID with `runtime`, and calls `benchmarkBuild`.
- Concrete evidence: `src/simulation/verifier-round-243-adversarial.test.ts:59-76`,
  `src/simulation/buildComparison.ts:152-180, 235-319, 340-389`, and the
  Vitest failure where `projectionAvailable` is `true`.
- Blocks acceptance: yes.

## Unverified areas

- WebKit/native VoiceOver/TalkBack, physical-device performance/battery/thermal
  measurements, hosted deployment, and the parked M7B commercial gate remain
  outside the development profile.
- No fresh canonical run was made after adding verifier-owned artifacts, per the
  one-gate protocol.

## Residual risks

- The retained Round 035 and Round 050 aggregate browser failures are
  order-sensitive timing races; their isolated reruns passed.
- Vite reports the existing large-chunk advisory. Production audit reported no
  dependency vulnerabilities.
