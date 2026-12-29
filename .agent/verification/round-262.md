# Verification Round 262 — Rival Championship repair

Candidate SHA: `074198f7622b3f1e611f83e698d4b4012d291ced`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the complete `plan.md`, the complete
  decisions log, the verification archive, `.agent/RELEASE_ACCEPTANCE.md`,
  Round 261, the candidate implementation, and retained Rival Duel evidence.
- Independent checklist covered D-196 four real stages, two-change policy,
  seasonal progression, archive rewards, and campaign isolation. D-197 fair
  standings, tie ranks, permanent crests, full-season lifecycle, and portrait
  interaction targets were checked. D-198 malformed archive recovery, first
  stage metadata, and large-text fixed-deck geometry were checked. D-176–D-195
  remained regression boundaries.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Vitest `4.1.12`, and Playwright `1.61.1`.
- `./scripts/setup` succeeded. Pinned Chromium and npm dependencies used the
  ignored repository-local `.cache` paths.
- The unprivileged loopback launcher returned `EPERM`. Scoped loopback reruns
  with the documented elevated launch succeeded. Verifier-started preview and
  browser processes exited after each run.
- No verifier-owned production changes were made. This report is the only new
  verifier artifact in this round.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | Exact candidate matched, status parsed cleanly, and the initial worktree was clean. |
| `./scripts/setup`; `npm run format:check`; `npm run lint`; `npm run typecheck` | Passed. |
| `npx vitest run --coverage=false src/ui/rivalChampionship.test.ts src/ui/rivalDuels.test.ts src/ui/maraDuels.test.ts src/ui/rivalDuels.round258.verifier.test.ts src/ui/rivalDuels.round259.verifier.test.ts` | **40/40 passed**. |
| `E2E_PORT=5850 ... npm run test:e2e -- tests/e2e/verifier-round-261-championship.spec.ts --workers=1` | **7/7 passed**. Malformed state, missing archive, reload/isolation, 44px controls, first-stage metadata, and both large-text rail boundaries passed. |
| `E2E_PORT=5851 ... npm run test:e2e -- tests/e2e/round-261-rival-championship.spec.ts --workers=1` | **7/7 passed**. Four real stages, two rig changes, disabled third change, reload, medal/crest persistence, Season 2, and 320/393 normal/large layout passed. |
| `E2E_PORT=5852 ... npm run test:e2e -- tests/e2e/round-175-auto-jobs.spec.ts tests/e2e/verifier-round-019.spec.ts tests/e2e/verifier-round-034.spec.ts --workers=1` | **7/7 passed**. The three retained historical probes that stopped the aggregate browser lane passed in isolation. |
| `./scripts/verify --profile=development` | Catalog, setup, format, lint, typecheck, canonical unit **1,159/1,159**, all balance lanes, build, and production audit passed. Root browser recorded **689/692** before stopping on three retained historical probes outside the championship seam. |
| `E2E_PORT=5853 ... npm run test:e2e:pages -- --workers=1` | **2/2 passed**. Pages package and offline worker behavior passed. |
| `git diff --check`; final status check | Passed. Worktree clean before report creation. |

The three aggregate browser failures were `round-175-auto-jobs`,
`verifier-round-019`, and `verifier-round-034`. Each passed in the isolated
7-test rerun above. Their implementation areas are unchanged by this
candidate, and none failed in the independent Championship lanes.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-196 fixed order Oren → Sana → Ivo → Mara using real duel lanes | 7/7 real-season browser flow, source inspection, and canonical browser coverage | Met. |
| D-196 two rig-signature changes and third-change lock | Real-season flow consumes both changes and confirms the third option is disabled | Met. |
| D-196 3/1/0 scoring, seasonal levels, medals, bounded archive, and crest persistence | 40 focused unit tests, real-season reload, Season 2, and malformed-state probes | Met. |
| D-196 isolation from campaign cash, queue, automation, and relationships | Active-stage reload probe keeps the campaign save byte-identical | Met. |
| D-197 fair parallel standings, honest tie ranks, and 12-point ceilings | Focused unit coverage and full-season table updates | Met. |
| D-197 permanent crests and season rollover | Completed-season reload retains the earned crest and starts harder Season 2 | Met. |
| D-197 complete real-season browser flow at both portraits and large text | 7/7 author flow plus independent fixed-rail and target probes | Met. |
| D-198 completed memory requires a matching archive | Missing-archive probe resets to a fresh Season 1 | Met. |
| D-198 first stage has truthful change metadata | First-stage probe records zero changes and `changedBuild: false` | Met. |
| D-198 large-text deck stays above the fixed rail with reachable controls | Independent 320/393 geometry probe and 44px selector probe | Met. |
| D-176–D-195 Rival Duel, replay, persistence, offline, and fixed Career deck regressions | Focused retained suites, canonical unit/browser lanes, and Pages/offline 2/2 | Met for the changed surface. |

## Rule-of-Three evidence

1. **Normal valid state** — A real four-stage season settles in order, updates
   standings, consumes exactly two changes, awards a crest, and rolls to the
   next season.
2. **Closest malformed or recovery boundary** — Malformed memory and a valid
   four-stage list without its archive both fail closed to a fresh season.
   First-stage metadata also rejects a phantom configuration change.
3. **Lifecycle neighbor** — An active stage resumes after reload without
   changing the campaign save. Pages/offline, 320/393 portraits, large text,
   and fixed-rail geometry remain usable.

## Findings

No unresolved candidate defects. Round 261 findings V-261-001 through
V-261-004 are resolved and independently reproduced as passing behavior.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked M7B
  commercial gate remain outside the development profile under D-044.

## Residual risks

- The aggregate root browser lane retains three order-sensitive historical
  probes that can fail under the full suite. All three passed in the isolated
  rerun, and none intersects the Championship implementation.
- Vite emits the existing large-chunk advisory. Production audit found zero
  vulnerabilities.
