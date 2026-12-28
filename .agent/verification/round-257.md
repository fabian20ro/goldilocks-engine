# Verification Round 257 — Ivo Budget Duels

Candidate SHA: `aaac3ecd57f5f98ae5099dc0e72cfa7cb8b55225`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes; it matched the
  supplied candidate exactly. Initial worktree clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status
  --json`, `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the
  catalog, the full Ivo decisions D-187–D-189, the Rival Duel decisions
  D-176–D-186, Round 255/256, the candidate handoff, implementation, tests,
  and retained browser probes.
- Independent checklist: temporary catalog isolation, five budget constraints,
  neutral fixed loaner, OOM/capacity rejection, real mixed workloads, separate
  Ivo rewards, loss/tune/Revenge, persistence/reload recovery, fixed-deck
  geometry, 320/393 portraits, 200% text, reduced motion, and regression
  coverage for the existing Oren/Sana duel lanes.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine`; macOS arm64; Node
  `v26.8.1`; npm `11.19.0`; Vitest `4.1.12`; Playwright `1.61.1`.
- `./scripts/setup` succeeded. Pinned Chromium and npm dependencies used from
  ignored repository-local `.cache` paths. Loopback browser launches used the
  documented scoped permission; verifier-started processes exited after each
  run.
- Added only verifier-owned regression coverage:
  `src/ui/rivalDuels.round257.adversarial.test.ts`.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status --json` | Exact candidate matched; status parsed cleanly; initial worktree clean. |
| `./scripts/setup` | Passed. |
| `npm run format:check`; `npm run lint`; `npm run typecheck`; `npm run build` | Passed. Build emitted only the existing Vite large-chunk advisory. |
| `npx vitest run --coverage=false --exclude src/ui/rivalDuels.round257.adversarial.test.ts` | Existing candidate suite: **158 files / 1,130 tests passed**. |
| `npx vitest run --coverage=false src/ui/rivalDuels.round257.adversarial.test.ts` | **4 tests: 2 passed, 2 failed**. Normal neutral-demand and level-four process-cap probes passed; both malformed persistence probes reproduced candidate defects below. |
| `E2E_PORT=5800 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-257-budget-duels.spec.ts --workers=1 --reporter=line` | **10/10 passed**: entry/editor, all five legal level wins, loss → tune → Revenge, mixed lock/reload, stale recovery, result/analysis, 320/393, 200%, reduced motion, hit/clip checks. |
| `E2E_PORT=5801 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-252-rival-duels.spec.ts tests/e2e/round-255-duel-analysis.spec.ts tests/e2e/career-hierarchy.spec.ts tests/e2e/round-226-cast-rivals.spec.ts tests/e2e/round-123-surface-sweep.spec.ts tests/e2e/round-148-upgrades-focus-deck.spec.ts tests/e2e/round-224-opening-deck.spec.ts tests/e2e/round-234-simultaneous-goals.spec.ts --workers=1 --reporter=line` | **36/36 passed** retained Oren/Sana duel, analysis, career, fixed-deck, cast, navigation, simultaneous-goals, and geometry regression lanes. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-257-final PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./scripts/verify --profile=development` | Catalog/setup/format/lint/typecheck passed; canonical unit stopped at **1 failed file, 158 passed; 2 failed tests, 1,132 passed**. Later canonical lanes did not run. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-187 temporary loaner catalog, five immutable constraints, independent rival, separate Ivo trophies, and no campaign mutation | Candidate Ivo suite; verifier neutral/lvl-4 probes; 10/10 Round-257 browser flow; 36/36 retained lanes | Core normal behavior met; persistence integrity is not met (V-257-001/V-257-002). |
| D-188 fixed bedroom/Lantern-3B/q4 neutral baseline and campaign-independent quote/condition lanes | Candidate neutral tests; verifier campaign-demand/active-queue probe; normal and mixed browser flows | Normal lifecycle met. Malformed persisted OOM/quote records are accepted, violating the fail-closed/OOM boundary. |
| D-188 catalog slot-type processing count and guaranteed OOM/capacity rejection | Candidate OOM start test; verifier level-four boundary; 4-test focused run | Start-time guard and 3-process cap met; persisted OOM recovery not met (V-257-002). |
| D-188 paged editor, live estimates, What If loaner edit, and no campaign preset access | 10/10 Round-257 E2E; inspected editor/What If screenshots at 393 and 320/200% | Met for normal UI behavior. |
| D-189 context collapse/Change, slot paging, result/analysis access, and no clipping | 10/10 Round-257 E2E at 320/393 and 200%; 36/36 retained geometry lanes | Met for tested user-visible paths. |
| D-176–D-186 existing duel, replay, What If/Revenge, reward, persistence, and fixed-deck regression boundaries | Existing 158-file/1,130-test suite; 36/36 retained browser lanes | Met on candidate normal paths; canonical acceptance remains blocked by the two new malformed-record defects. |
| M7C navigation, PWA, accounting, and fixed-deck regression boundaries applicable to this surface | Focused retained lanes and candidate browser lane | Focused evidence met; canonical downstream aggregate not reached after unit failure. |
| Parked M7B WebKit/native/performance/commercial gate under D-044 | Development profile policy | Unverified by design; outside this candidate gate. |

## Findings

### V-257-001 — Forged Ivo quote sequence survives reload

- Severity: High; blocks acceptance.
- Related requirement: D-188 locked quote/condition sequence and malformed
  persistence recovery; D-186 full immutable contest snapshot.
- Expected: a persisted Ivo attempt/result with an altered per-round quote
  sequence is rejected and discarded. The locked loaner quote sequence must
  remain authoritative after reload.
- Actual: `validAttempt` checks only that `quotes` has twenty finite,
  non-negative numbers. When the altered quotes are copied into both the
  active attempt and `result.attempt`, `validSavedActive` accepts the exact
  forged pair. `loadDuelMemory()` returns the active winning attempt with
  `quotes[7] === 51.4` and retains the result.
- Reproduction: `npx vitest run --coverage=false
  src/ui/rivalDuels.round257.adversarial.test.ts -t "forges the quote
  sequence"`.
- Concrete evidence: the verifier test fails at line 52 because
  `loaded.active` is non-null; the expected discarded record still contains
  the forged quote and a winning timeline.
- Correctable implementation defect; blocks acceptance.

### V-257-002 — Persisted OOM Ivo build can retain a forged win

- Severity: High; blocks acceptance.
- Related requirement: D-188 guaranteed benchmark/capacity failure must never
  be eligible or score a success; D-186 malformed persistence boundary.
- Expected: a persisted Ivo attempt whose build fails the neutral loaner
  benchmark (including OOM) is rejected, with no active race or credited
  result. The normal start guard already rejects this build.
- Actual: replacing a settled attempt's runtime module with `full-model`
  makes `ivoBudgetProjection(state, 1, build)` return
  `Memory/OOM risk · choose a safer rig`, but copying that build into both the
  active attempt and `result.attempt` passes `validAttempt` and
  `validResult`. Reload retains the attempt as a winning result with twenty
  successful timeline points.
- Reproduction: `npx vitest run --coverage=false
  src/ui/rivalDuels.round257.adversarial.test.ts -t "guaranteed OOM"`.
- Concrete evidence: the verifier test fails at line 88 because
  `loaded.active` is non-null; the loaded build contains `runtime:
  full-model`, while the independent projection is ineligible.
- Correctable implementation defect; blocks acceptance.

## Unverified areas

- The canonical development command stopped at the unit gate because the two
  verifier probes correctly fail. Canonical balance, production-audit, root
  browser aggregate, Pages/offline, and packaging lanes were not reached in
  that command; independent build and focused browser/regression lanes passed.
- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked M7B
  commercial gate remain outside the development profile under D-044.

## Residual risks

- Existing retained browser aggregate timing probes have the order-sensitive
  baseline risk documented by Round 256; the focused retained lanes passed.
- Vite continues to emit the existing large-chunk advisory.
- No production implementation was modified by this verifier round.
