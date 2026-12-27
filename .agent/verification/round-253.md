# Verification Round 253 — Rival Duels semantic repair

Candidate SHA: `9c0303d35898885b2522aa6ef081d79ffd94ed3c`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly; the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the cited
  verification archive and plan sections, decisions D-176–D-180, the previous
  Round 252 report, and the candidate implementation and tests.
- Independent checklist covered both deterministic rival lanes, five-level
  progression, fixed workload/quote/conditions, owned-build eligibility,
  rewards and cap, rematch persistence, malformed-state recovery, reload and
  offline lifecycle, no live-simulation mutation, equipped-rig identity,
  portraits, compact Career hierarchy, and 320/393px fixed-deck presentation
  at normal and 200% text.

## Environment and setup

- macOS workspace; repository Node/npm environment.
- Repository-pinned Playwright Chromium from `.cache/ms-playwright`.
- `./scripts/agent-status --json` parsed cleanly and identified this SHA as the
  fresh unverified candidate descendant of the accepted Round 251 verifier
  commit.
- The first scoped browser launch hit the documented loopback `EPERM`
  restriction. Scoped reruns with explicit loopback ports completed. Each
  verifier-started server exited after its run.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status --json` | Exact candidate matched; initial worktree clean; live status parsed successfully. |
| `npm run format:check && npm run lint && npm run typecheck && npx vitest run --coverage=false src/ui/rivalDuels.test.ts` | Formatting, lint, typecheck, and focused Rival Duels unit suite passed; **8/8 tests passed**. |
| `E2E_PORT=5712 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-252-rival-duels.spec.ts tests/e2e/verifier-round-252-adversarial.spec.ts tests/e2e/career-hierarchy.spec.ts tests/e2e/round-123-surface-sweep.spec.ts tests/e2e/verifier-round-121-compact.spec.ts tests/e2e/verifier-round-122-adversarial.spec.ts tests/e2e/round-218-fixed-deck.spec.ts --workers=1 --reporter=line` | Focused Rival Duels, malformed/recovery, Career hierarchy, fixed-deck, and retained adversarial browser lanes passed; **40/40 tests passed**. |
| Visual captures from the focused browser run at 393px | Entry, Oren race, Sana race, result, and large-text captures were inspected; portraits, equipped-rig marker, race meters, actions, and bounded fixed-deck layout were visible. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-253-final ./scripts/verify --profile=development` | Catalog, setup, format, lint, typecheck, canonical unit (**1,118/1,118**), all balance lanes, build, and production audit passed. Root browser recorded **656/657 passed**; one unrelated retained Hype/Fear test failed only in the aggregate run. |
| `E2E_PORT=5713 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/hype-fear.spec.ts --grep "locked recognition keeps tool switching disabled" --workers=1 --reporter=line` | The single aggregate Hype/Fear failure passed in isolation (**1/1**), confirming it is order-sensitive and unrelated to Rival Duels. |
| `E2E_PORT=5714 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages -- --workers=1 --reporter=line` | Pages/offline lane passed (**2/2 tests**). |
| `git diff --check` | Passed; no whitespace errors. |

The aggregate browser log is retained at
`.cache/verification/round-253-final/root-browser-pwa.log`. The single
order-sensitive Hype/Fear failure was isolated immediately and passed without
candidate changes; no Rival Duels test failed.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Oren uses the current owned Build Lab snapshot for 20 interactive-chat jobs; Sana uses 20 batch-classification jobs; duel projection does not mutate live queue/resources/ledger | Focused unit suite; full Rival Duels journey; before/after save-state checks in the focused browser lane | Met. |
| Five deterministic levels per rival unlock only after the prior first clear; both series are reachable with legal builds | Focused Rival Duels tests and full Oren/Sana level journey | Met. |
| First-clear trophies/Insight are idempotent and cap at +5% after ten clears | Focused reward/cap tests and browser progression assertions | Met. |
| Separate versioned memory survives reload/offline; malformed active state is discarded; valid unfinished state resumes | Independent malformed semantic timeline probe, malformed JSON/ownership probes, reload/offline journey, and repaired `validTimeline`/`validAttempt` checks | Met. |
| Shared 20-condition sequence, signed totals, Oren retries until 20 successes, Sana exactly 20 attempts | Focused timeline tests, Oren/Sana race assertions, meters and result assertions | Met. |
| Rival target lane remains fixed when player build/prep changes | Fixed-deck and rematch assertions; inspected rival-target validation | Met. |
| Invalid, locked, or unowned builds cannot start; presets and Build Lab return are usable | Independent ownership/malformed probe; focused browser journey and retained Build Lab lane | Met. |
| Compact Career presentation, portraits, race meters, result actions, reduced motion, touch/keyboard, 320/393px, and 200% text | Focused 40-test browser matrix, inspected captures, retained fixed-deck and Career hierarchy lanes | Met. |
| Rematch reuses rounded quote and exact conditions after changing builds | Full Rival Duels journey and focused rematch assertions | Met. |
| Equipped-rig player marker and distinct Oren/Sana cast portraits | Oren and Sana race browser assertions plus inspected captures | Met. |
| Parked WebKit/native VoiceOver/TalkBack/physical-performance commercial gate | D-044 development profile | Unverified by design; outside this development gate. |

## Findings

No unresolved candidate defect found. Round 252 findings V-252-001 and
V-252-002 are addressed by semantic timeline validation and the fixed-deck
Career/rival-duel layout repair. The independent malformed-timeline probe and
retained fixed-deck lanes pass against this candidate.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, and the parked commercial gate remain outside
  the development profile under D-044.

## Residual risks

- The development canonical browser aggregate includes one existing
  order-sensitive Hype/Fear test failure; it passed in an immediate isolated
  rerun and does not touch Rival Duels. The aggregate log is retained for
  follow-up rather than hidden.
- Vite emits the existing large-chunk advisory. Production audit is clean.
