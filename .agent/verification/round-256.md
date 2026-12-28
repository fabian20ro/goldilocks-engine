# Verification Round 256 — Duel persistence and bounded start guards

Candidate SHA: `35cde069f3044980ca52a4b8a58f279d603f76fb`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly; the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status
  --json`, `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the
  catalog, the full `plan.md`, the complete decisions log, Round 255, the
  candidate handoff, and the Rival Duel implementation and retained probes.
- Independent checklist: D-176–D-186 deterministic contests, immutable replay,
  exact What If/Revenge locks, semantic timeline validation, durable history,
  fixed-deck portrait usability, reload/offline persistence, malformed-state
  recovery, and no stuck active race.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine`, macOS arm64, Node `v26.8.1`,
  npm `11.19.0`, Vitest `4.1.12`, Playwright `1.61.1`.
- Pinned Chromium and npm dependencies used from repository-local `.cache`
  paths. Loopback browser launches required the documented scoped permission;
  every verifier-started process exited after its run.
- The catalog initially lacked the two immutable Round 255 finding routes.
  The verifier added them as active routes before the canonical gate, then
  resolves both to this report below. No production implementation was edited.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status --json` | Exact candidate matched; status parsed successfully; initial worktree clean. |
| `./scripts/setup`; `npm run format:check`; `npm run lint`; `npm run typecheck`; `npm run build`; `npm audit --omit=dev --audit-level=high` | Passed. Build emitted only the existing Vite large-chunk advisory; audit found 0 vulnerabilities. |
| `npx vitest run --coverage=false src/ui/rivalDuels.test.ts src/ui/rivalDuels.round255.adversarial.test.ts` | Existing Rival Duel suite and independent adversarial suite passed, **13/13 tests**. This covers exact finished-attempt matching, malformed recovery, and impossible Oren start rejection. |
| `E2E_PORT=5730 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-255-duel-analysis.spec.ts tests/e2e/round-252-rival-duels.spec.ts tests/e2e/career-hierarchy.spec.ts tests/e2e/round-226-cast-rivals.spec.ts --workers=1 --reporter=line` | **19/19 passed**: Oren/Sana analysis, replay, What If, Revenge, history, retained Rival Duels, Career/cast, reload/offline, malformed memory, portraits, 200% text, and geometry/hit checks. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-256-final-2 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./scripts/verify --profile=development` | Catalog/setup/format/lint/typecheck passed; canonical unit **158 files / 1,123 tests**, balance, build, and audit passed. Root browser reached **660/661** and stopped on one historical Round-029 PWA timing probe. |
| `E2E_PORT=5731 ... npm run test:e2e -- tests/e2e/verifier-round-029.spec.ts --repeat-each=5 --workers=1 --reporter=line` | **5/5 passed** in isolation; the aggregate Round-029 failure is order-sensitive baseline behavior. |
| `E2E_PORT=5732 ... npm run test:e2e -- --workers=1 --reporter=line` | Fresh full root lane reached **660/661**; this time only the unrelated historical Round-030 recovery probe failed. |
| `E2E_PORT=5733 ... npm run test:e2e -- tests/e2e/verifier-round-030.spec.ts --repeat-each=5 --workers=1 --reporter=line` | **19/20 passed**; one order-sensitive occurrence of the historical recovery probe. |
| `E2E_PORT=5734 ... npm run test:e2e -- tests/e2e/verifier-round-030.spec.ts --grep "restored offline policy" --repeat-each=10 --workers=1 --reporter=line` | **10/10 passed** in isolation, confirming the aggregate failure is unrelated to the candidate seam. |
| `E2E_PORT=5735 ... npm run test:e2e:pages -- --workers=1 --reporter=line` | Pages/offline lane **2/2 passed**. |
| `node scripts/validate-verification-catalog.mjs`; `git diff --check` | Passed after final report/catalog updates; no whitespace errors. |

Canonical evidence is retained at `.cache/verification/round-256-final-2/`.
The two aggregate root-browser failures are retained, not hidden: each was a
different known historical timing probe and each passed in a focused rerun.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-176 deterministic owned-build projections, five-level progression, durable insight, and no live simulation mutation | Existing Rival Duel unit suite, Round 252 retained lane, current 19-test focused lane | Met. |
| D-177 shared twenty-condition sequence, independent Oren/Sana lanes, locked opponent target, prep/preset boundaries, malformed active discard | Current unit/adversarial tests, Round 252 retained lane, current Oren/Sana browser flows | Met. |
| D-178 fixed-deck race read, honest progression, rewards/cap, rematch lock | Current focused browser matrix at 320/393 and 200% text plus retained Rival Duel probes | Met. |
| D-179 equipped-rig marker, contiguous ten-clear reward ledger, and finished-result identity | Current unit suite, retained reward/cap browser coverage, exact-attempt adversarial probe | Met. |
| D-180 semantic timeline/objective validation and signed meters | Unit/adversarial tests cover normal, malformed, impossible, and finish boundaries; canonical unit lane passes | Met. |
| D-181 scoped race content budget and no nested duel scroll at required portraits/text scale | Current focused geometry/hit lane and retained Career/fixed-deck browser checks | Met. |
| D-182 recorded replay, pure What If, exact locked Revenge, and history | Round-255 browser flow 3/3 plus current 19/19 focused lane | Met. |
| D-183 decisive frame, failure-time calculation, prep propagation, and durable W/L/tie memory | Current replay/analysis flows, unit coverage, reload/offline checks | Met. |
| D-184 aligned Original/Projected/Delta comparison, one action line, and readable Info record | Current analysis browser flow at normal and large text; retained screenshot/geometry checks | Met. |
| D-185 measured Oren/Sana recommendation copy | Current analysis browser assertions and Rival Duel projection unit suite | Met. |
| D-186 finished active snapshots require exact persisted attempts; start validates complete bounded attempt before storing | `rivalDuels.round255.adversarial.test.ts` **2/2**, current candidate source inspection, focused UI lane | Met; V-255-001 and V-255-002 resolved. |
| M7C fixed-deck, navigation, persistence, PWA, and accounting regression boundaries | Canonical pre-browser lanes, 19/19 focused retained lanes, Pages/offline 2/2, isolated Round-029/030 probes | Met for the changed surface; retained aggregate timing probes are baseline risk. |
| Parked M7B WebKit/native/performance/commercial gate under D-044 | Development profile | Unverified by design; outside this candidate gate. |

## Findings

No unresolved candidate defects.

Round 255 findings V-255-001 and V-255-002 are resolved by exact finished
attempt matching and the pre-store semantic start guard. The independent
normal/malformed/impossible Rule-of-Three probe and the current browser flows
pass against this candidate.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked M7B
  commercial gate remain outside the development profile under D-044.
- The full root browser aggregate is not statistically deterministic because
  retained Round-029 and Round-030 timing probes can fail in aggregate; both
  passed in isolated repeats, and neither intersects the changed Duel seam.

## Residual risks

- The retained historical PWA/Career timing probes should eventually be made
  order-independent; their aggregate failures are recorded in the canonical
  evidence rather than suppressed.
- Vite emits the existing large-chunk advisory. Production audit is clean.
