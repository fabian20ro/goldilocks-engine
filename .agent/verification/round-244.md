# Verification Round 244 — Build Lab trust-boundary repair

Candidate SHA: `9fa547ba430095b1405112d382a136100ecd89f8`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the verification
  catalog, the cited `plan.md` sections, D-160–D-165, the candidate handoff,
  and Round 243.
- Independent checklist: immutable build attribution, read-only bounded
  benchmarking, fail-closed unknown and malformed content, metric-specific
  direction, atomic restore, queued-work and Auto Routing guards, persistence
  and offline recovery, and fixed-deck 320/393 geometry with large text.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Vitest `4.1.12`, Playwright `1.61.1`.
- Repository-local npm and Chromium caches under `.cache`.
- Loopback browser launches used the documented scoped local-process permission.
  Verifier-started preview processes were cleaned up.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | Exact candidate matched; status parsed successfully; initial worktree clean. |
| `npx vitest run --coverage=false src/simulation/buildComparison.test.ts src/simulation/verifier-round-243-adversarial.test.ts src/simulation/performanceHistory.test.ts src/simulation/performanceHistory.round241.adversarial.test.ts src/simulation/engine.test.ts` | 73/73 passed. |
| `E2E_PORT=5561 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-243-build-optimization.spec.ts --workers=1` | 4/4 passed. Covers valid compare, click-time pure benchmark, explicit restore, queue rejection, record capture/reload, 320/393 geometry, and large text. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-244-final ./scripts/verify --profile=development` | Catalog, setup, format, lint, typecheck, 1,061 unit tests, all balance lanes, build, and production audit passed. Root browser recorded 611/613 and stopped on two retained order-sensitive timing probes. |
| `E2E_PORT=5562 ... tests/e2e/verifier-round-035.spec.ts --grep 'resets a stale matching saturated checkpoint'` | 1/1 passed in isolation. |
| `E2E_PORT=5563 ... tests/e2e/verifier-round-050.spec.ts --grep 'forged completion fails closed'` | 1/1 passed in isolation. |
| `E2E_PORT=5564 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages` | Pages/offline 2/2 passed. |
| `E2E_PORT=5565 ... npm run test:e2e -- tests/e2e/pwa-update.spec.ts tests/e2e/save-stability.spec.ts --workers=1` | 29/29 passed, including reload, offline, malformed, tampered, unsealed, and 320/393 save recovery. |

The two aggregate root-browser failures are retained Round 035 and Round 050
timing probes. Both passed in isolated fresh-port reruns. No Build Lab or
candidate-owned test failed.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Personal records retain complete build attribution and do not assign a mixed rolling window to the last rig | Canonical unit suite, performance-history tests, source inspection, and Build Lab E2E | Met. |
| Benchmark uses a bounded common workload/horizon and never mutates live state | Build Lab E2E and focused unit lane | Met for valid builds. |
| Unknown workload/model/specialization and malformed or duplicate topology fail closed | Round 243 adversarial probes, 73-test focused lane, and source inspection | Met. Unavailable projections remain null. |
| Comparison lists concrete rig, pipeline, workload, model, settings, and expansion differences | Build Lab E2E, source inspection, and rendered Details capture | Met. |
| Metric direction treats higher ROI/rate/success as better and lower power/pressure as better | Build Lab E2E and source inspection | Met. Ties are neutral. |
| Restore is owned, unlocked, topology-compatible, specialization-compatible, duplicate-free, atomic, and blocked by queued work | Focused unit/E2E lanes and canonical unit suite | Met. Unknown content rejects before recalculation. |
| Successful restore preserves resources and detaches Auto Routing only after success | Build Lab E2E and engine tests | Met. |
| Build Lab stays bounded and usable at 320/393 and large text | Build Lab 4/4, full root browser, rendered captures, and save/PWA suites | Met. Metrics and Details split the result without a nested scroll owner. |
| Reload, persistence, offline startup, malformed-state recovery, and page errors | PWA/save-stability 29/29 and Pages/offline 2/2 | Met. |
| Parked M7B WebKit/native/performance/commercial gate | D-044 development profile | Unverified by design, outside this candidate gate. |

## Rule-of-Three evidence

1. **Normal valid state:** current and saved builds compare against one quote,
   show metric-specific winners, and restore atomically.
2. **Closest malformed/adversarial boundary:** unknown workload restore, unknown
   model restore, and shape-valid duplicate/wrong-order topology benchmark all
   reject without throwing or projecting financial/metric values.
3. **Lifecycle neighbor:** record capture/reload, queued-work rejection, Auto
   Routing behavior, malformed-save recovery, offline resume, 320/393 portraits,
   and large-text geometry pass.

## Findings

No unresolved candidate defects.

Round 243 findings V-243-001 and V-243-002 are resolved by the catalog and
topology validation in this candidate. The two aggregate browser failures are
known order-sensitive retained timing probes and passed isolated reruns.

## Unverified areas

- WebKit/native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked M7B
  commercial gate remain outside the development profile.

## Residual risks

- Retained Round 035 and Round 050 save-reset probes can race when run in the
  full aggregate browser order. Their isolated behavior passed and the issue
  is unrelated to Build Lab files.
- Vite emits the existing large-chunk advisory. Production audit reports no
  dependency vulnerabilities.
