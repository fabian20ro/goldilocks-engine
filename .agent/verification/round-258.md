# Verification Round 258 — Ivo Budget Duels persistence repair

Candidate SHA: `4da6ae0404538d1cbc97ec42b222b4e5ea89a2f7`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes; it matched the
  supplied candidate exactly. The initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the verification
  catalog, the full `plan.md`, the complete decisions log, the Round 256/257
  reports, the candidate handoff, the Ivo implementation, and retained browser
  probes.
- Independent checklist: D-187 temporary loaner catalog and five constraints;
  D-188 neutral OOM-safe bench, mixed workload identities, rewards, and editor;
  D-189 fixed-deck paging/context and portrait geometry; D-190 canonical
  persistence/replay validation and mutation-safe cache; D-176–D-186 duel
  regression behavior; and M7C browser/PWA boundaries.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine`; macOS arm64; Node
  `v26.8.1`; npm `11.19.0`; Vitest `4.1.12`; Playwright `1.61.1`.
- `./scripts/setup` succeeded. Pinned Chromium and npm dependencies used from
  ignored repository-local `.cache` paths.
- The first unprivileged loopback Playwright launch returned `EPERM`; rerunning
  with the documented scoped loopback permission succeeded. All verifier-started
  browser/preview processes exited after their runs.
- Added only verifier artifacts: this immutable report, the catalog resolutions,
  and `src/ui/rivalDuels.round258.verifier.test.ts`. No production implementation
  was modified by this verifier.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | Exact candidate matched; status parsed cleanly; initial worktree clean. |
| `./scripts/setup`; `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium` | Passed; repository-local browser available. |
| `npm run format:check`; `npm run lint`; `npm run typecheck` | Passed. |
| `npx vitest run --coverage=false src/ui/rivalDuels.test.ts src/ui/rivalDuels.round255.adversarial.test.ts src/ui/rivalDuels.round258.adversarial.test.ts` | **3 files / 23 tests passed**. |
| `npx vitest run --coverage=false src/ui/rivalDuels.round258.verifier.test.ts` | **4/4 independent verifier probes passed**: valid result-only reload, forged result-only snapshot rejection, inconsistent outcome rejection, and nested mutation cache invalidation. |
| `E2E_PORT=5792 ... npm run test:e2e -- tests/e2e/round-257-budget-duels.spec.ts --workers=1 --reporter=line` | **10/10 passed**: entry/editor, all five legal level wins, loss → tune → Revenge, mixed lock/reload, stale recovery, result/analysis, 320/393, 200%, reduced motion, and clipping/hit checks. |
| `E2E_PORT=5793 ... npm run test:e2e -- tests/e2e/round-255-duel-analysis.spec.ts --workers=1 --reporter=line` | **3/3 passed**: Oren/Sana replay, What If, Revenge, reload, history, and large-text analysis. |
| `E2E_PORT=5794 ... npm run test:e2e -- tests/e2e/round-252-rival-duels.spec.ts tests/e2e/career-hierarchy.spec.ts --workers=1 --reporter=line` | **14/14 passed**: retained Oren/Sana lanes, rewards, malformed/offline recovery, portrait geometry, and Career hierarchy. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-258-final PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./scripts/verify --profile=development` | **Passed**: catalog/setup/format/lint/typecheck; 161 unit files / 1,141 tests; all balance sweeps; build; audit (0 vulnerabilities); root browser **671/671**; Pages/offline **2/2**. Development profile recorded the parked M7B commercial gate as blocked by policy. |
| Screenshot inspection of `output/playwright/round-257-budget-duels/editor-320-200pct.png`, `what-if-320-200pct.png`, and `entry-editor-393.png` | Ivo editor, blocked score, expansion/reset controls, What If comparison, and Revenge remain visible and legible at the required portrait/text-scale boundary. |
| `git diff --check`; `npm run validate:verification-catalog` | Passed after report/catalog updates. |

Canonical evidence is retained at `.cache/verification/round-258-final/`.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-187 temporary independent catalog, five immutable brackets, fair generated rival, separate Ivo trophies, and no campaign mutation | Candidate unit suite; independent unit probes; 10/10 Round-257 browser flow; full 671-test browser aggregate | Met. |
| D-188 fixed bedroom CPU/Lantern-3B/q4 neutral bench, catalog slot-type process count, OOM/capacity rejection, difficulty boundaries, mixed workload identities, paged editor, live estimates, and loaner-only What If | Existing and independent unit probes; 10/10 browser flow at 320/393 and 200%; canonical unit/browser gates | Met. |
| D-189 collapsed context rails, Change access, four-slot paging, result/analysis access, blocked-score honesty, no nested scroll, 320/393 and 200% reachability | 10/10 Round-257 browser flow; retained 14/14 and 3/3 flows; inspected screenshots; canonical root aggregate | Met. |
| D-190 canonical locked conditions/quotes/workloads/rival build/budgets/constraints and both lanes on load, replay, finish, recovery, rematch; fail-closed forged/OOM/timeline/outcome data; fingerprinted cache | Candidate 3-test adversarial suite; independent 4-test verifier suite; retained Round-257 probes; canonical 1,141-test unit gate | Met. V-257-001 and V-257-002 are resolved. |
| D-176–D-186 deterministic Oren/Sana lanes, exact attempt identity, replay, What If/Revenge, rewards, malformed recovery, and fixed Career deck | 23 focused unit tests; 3/3 Round-255 analysis browser; 14/14 Round-252/Career browser; 671-test root aggregate | Met. |
| M7C navigation, persistence, PWA, accounting, accessibility, and fixed-deck regression boundaries applicable to this surface | Canonical development profile, root 671/671, Pages 2/2, and retained focused lanes | Met for this candidate surface. |
| Parked M7B WebKit/native/performance/hosted-commercial gate under D-044 | Development profile policy | Unverified by design; outside this candidate gate. |

## Findings

No unresolved candidate defects.

Round 257 findings V-257-001 (forged Ivo quotes) and V-257-002 (persisted
guaranteed-OOM build) are resolved by canonical reconstruction in
`canonicalIvoAttempt`, neutral-lane re-simulation, and fingerprint-aware
validation. The verifier-owned normal, malformed, and lifecycle probes pass;
the catalog marks both findings resolved by this report.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked M7B
  commercial gate remain outside the development profile under D-044.

## Residual risks

- Vite emits the existing large-chunk advisory; production audit is clean.
- The development gate does not close the separately parked M7B release matrix.
