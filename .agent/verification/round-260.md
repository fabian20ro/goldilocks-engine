# Verification Round 260 — Mara Reliability Duels retained-analysis repair

Candidate SHA: `0cb2a1a08db0d8d8e1368d9c704bf940d7e03383`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the complete `plan.md`, the complete
  decisions log, Round 252–259 reports, the candidate handoff, the Mara
  implementation, and the retained rival-duel probes.
- Independent checklist covered D-191 fixed Mara protocol and policy tradeoffs,
  D-192 objective-first lane truth, D-193 failure replay, D-194 fixed-deck
  recovery actions, D-195 Mara-only compaction ownership, and D-176–D-190
  Oren/Sana/Ivo regressions.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Vitest `4.1.12`, and Playwright `1.61.1`.
- `./scripts/setup` succeeded. Pinned Chromium and npm dependencies used
  ignored repository-local `.cache` paths.
- Initial unprivileged loopback launches returned `EPERM`. The documented
  scoped loopback reruns succeeded with the same pinned browser. All
  verifier-started preview and browser processes exited after each run.
- Verifier-owned changes are limited to this immutable report and the
  verification catalog resolution entries. No production code was changed.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | Exact candidate matched, status parsed cleanly, and the initial worktree was clean. |
| `./scripts/setup` | Passed. |
| `npm run format:check`; `npm run lint`; `npm run typecheck` | Passed. |
| `npx vitest run --coverage=false src/ui/maraDuels.test.ts src/ui/rivalDuels.test.ts src/ui/rivalDuels.round259.verifier.test.ts` | **30/30 passed**. |
| `E2E_PORT=5824 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-259-adversarial.spec.ts --workers=1 --reporter=line` | **1/1 passed**. Mara replay actions measured `[44, 44, 44]` at normal text. |
| `E2E_PORT=5821 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-255-duel-analysis.spec.ts --workers=1 --reporter=line` | **3/3 passed**. Retained Oren/Sana visible replay labels and keyboard activation passed. |
| `E2E_PORT=5820 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-259-reliability-duels.spec.ts tests/e2e/round-252-rival-duels.spec.ts tests/e2e/round-255-duel-analysis.spec.ts tests/e2e/round-257-budget-duels.spec.ts --workers=1 --reporter=line` | **31/31 passed** across Mara, Oren, Sana, and Ivo. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-260-final PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./scripts/verify --profile=development` | **Passed**. Catalog, setup, format, lint, typecheck, unit **1,153/1,153**, all balance lanes, build, production audit, root browser **678/678**, and Pages/offline **2/2** passed. The profile recorded the parked M7B gate as blocked under D-044. |
| Visual inspection of `output/playwright/round-259-reliability-duels/mara-entry-393.png`, `mara-actions-320-data-large.png`, and `output/playwright/round-255-duel-analysis-replay-393.png` | Mara policy/race controls, 44px replay actions, and retained non-Mara replay labels remained legible and inside the fixed Career deck. |
| `git diff --check`; `npm run validate:verification-catalog` | Passed after the verifier-only report/catalog updates. |

The canonical development gate ran after all executable candidate changes and
before the final verifier-only report/catalog edits. Those edits do not affect
the shipped application or test execution.

Canonical evidence is retained at `.cache/verification/round-260-final/`.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-191 five Mara rules, deterministic conditions, independent rival lane, policy selection, risk/ETA/deadline preview, exact persistence, isolated progression | Mara unit/browser suites, independent persistence probes, retained offline flow, and canonical development profile | Met. |
| D-192 sequential retry accounting, streak semantics, deadline and quality causes, objective-first outcomes, and shared What If lane simulation | Mara unit coverage, policy and loss/revenge browser flows, and canonical unit lane | Met. |
| D-193 decisive failure selection, complete failure event fields, reachable navigation, and replay jump | Mara failure-navigation browser flow, focused Mara unit tests, and inspected replay screenshots | Met. |
| D-194 Policy/Build paging, fixed-deck reachability at 320/393 and normal/large/root-200 text, and 44px recovery actions | Six Mara browser flows, independent 44px probe, screenshots, and canonical root browser 678/678 | Met. |
| D-195 Mara-only compact action/history/What If rules while Oren/Sana/Ivo retain their visible analysis contract | Source inspection, retained Round-255 3/3, combined 31/31, and canonical retained suites | Met. |
| D-176–D-190 deterministic Oren/Sana/Ivo lanes, replay, What If/Revenge, persistence, rewards, and portrait regressions | Combined 31/31 suite, canonical root browser 678/678, and Pages/offline 2/2 | Met. |
| M7C fixed portrait, bottom navigation, persistence, offline, reduced-motion, and target-size boundaries applicable to this surface | Canonical development profile, Mara 320/393 and large-text flows, and retained browser matrix | Met for this candidate surface. |
| Parked M7B WebKit/native/performance/commercial gate under D-044 | Development profile policy and status output | Unverified by design. |

## Rule-of-Three evidence

1. **Normal valid state** — Mara entry, race, all five sequential trials,
   What If policy/build pages, failure navigation, Revenge, and retained
   Oren/Sana/Ivo analysis flows passed.
2. **Closest malformed or adversarial boundary** — Independent unit probes
   rejected canonical Mara condition/policy mismatches and forged failure
   evidence. The independent browser probe measured all normal-text Mara
   replay actions against the 44px boundary.
3. **Lifecycle neighbor** — Mara analysis survived offline reload at 320px
   with root text at 200%, while retained Oren/Sana/Ivo keyboard replay,
   reload, and fixed-deck suites passed in isolation and in the canonical
   aggregate.

## Findings

No unresolved candidate defects.

- **V-259-001 resolved** — Non-Mara replay controls again visibly render the
  full `Decisive · <time>s`, `Play replay`, `Pause replay`, and `Resume replay`
  labels. Round-255's keyboard replay assertion passed in isolation and in the
  combined suite.
- **V-259-002 resolved** — Mara Decisive, Jump failure, and Play/Pause actions
  measure 44px at normal text. The large-text and stylesheet-root-200 paths
  remain covered by the retained Mara suite and canonical browser lane.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked M7B
  commercial gate remain outside the development profile under D-044.

## Residual risks

- Vite emits the existing large-chunk advisory. Production audit reports zero
  vulnerabilities.
- This report closes the Mara implementation candidate for the development
  profile. It does not close the separately parked M7B commercial-release
  matrix or authorize publication.
