# Verification Round 252 — Rival Duels

Candidate SHA: `fb1b362847daa9d8a5ef2370b9bd3e09cbe7b292`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly; the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the relevant full plan sections,
  decisions D-145–D-179, the accepted Round 251 report, the candidate handoff,
  and the Rival Duels implementation and tests.
- Independent checklist covered both rivals and all five levels, fixed
  workload/quote/conditions, independent lanes, owned-build eligibility,
  progression/rewards, rematch persistence, malformed-state recovery,
  reload/offline lifecycle, no live-simulation mutation, equipped-rig identity,
  and 320/393px fixed-deck presentation at normal/200% text.

## Environment and setup

- macOS workspace with the repository Node/npm environment.
- Repository-pinned Playwright Chromium under `.cache/ms-playwright`.
- `./scripts/agent-status` parsed cleanly and identified this SHA as the fresh
  unverified candidate descendant of the accepted Round 251 verifier commit.
- The first focused browser launch hit the documented loopback `EPERM`
  restriction; scoped loopback reruns completed. Verifier-started servers
  exited after each run.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | Exact candidate matched; initial worktree clean; status parsed successfully. |
| `npm run format:check`; `npm run lint`; `npm run typecheck`; `npx vitest run --coverage=false src/ui/rivalDuels.test.ts` | Formatting, lint, and typecheck passed; focused Rival Duels unit suite **7/7 passed**. |
| `E2E_PORT=5682 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-252-rival-duels.spec.ts --workers=1` | Candidate-authored Rival Duels browser suite **11/11 passed** after the scoped loopback rerun. |
| `E2E_PORT=5686 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/career.spec.ts tests/e2e/round-243-build-optimization.spec.ts --workers=1` | Retained Career and Build Lab regression lane **21/21 passed**. |
| `E2E_PORT=5684 ... tests/e2e/verifier-round-252-adversarial.spec.ts --grep 'normalizes|has no page errors'` | Independent malformed-counter/ownership and 320px reduced-motion/page-error probes **2/2 passed**. |
| `E2E_PORT=5687 ... tests/e2e/verifier-round-252-adversarial.spec.ts --grep 'rejects a shape-valid active race'` | Independent malformed-active probe **failed**, reproducing V-252-001: after reload the race locator remained present (`Expected: 0`, `Received: 1`). |
| `git diff --check`; focused Prettier and ESLint on verifier artifacts | Passed. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-252-final ./scripts/verify --profile=development` (before report creation) | Stopped at catalog preflight because the new report path did not yet exist; rerun after this immutable report was created is the final canonical gate. |
| Final `VERIFY_EVIDENCE_DIR=.cache/verification/round-252-final ./scripts/verify --profile=development` | Catalog, setup, format, lint, typecheck, **1,117/1,117 unit tests**, all balance lanes, build, and production audit passed. Root browser recorded **633/657 passed, 22 failed, 2 not run**. It reproduced V-252-001 and retained fixed-deck failures on the new Rival Duels page; the complete log is `.cache/verification/round-252-final/root-browser-pwa.log`. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Oren uses the current owned Build Lab snapshot for 20 interactive-chat jobs; Sana uses 20 batch-classification jobs; duel projection does not mutate live queue/resources/ledger | Focused unit suite, 11-test browser lane, live-save before/after comparison | Met for exercised states. |
| Five deterministic levels per rival unlock only after the prior first clear; both series are reachable with legal builds | Focused unit ten-level sequential-win test and browser level controls | Met for exercised states. |
| First-clear trophies/Insight are idempotent and cap at +5% after ten clears | Focused unit reward/prep tests and cap browser test | Met for exercised states. |
| Separate versioned memory survives reload/offline; malformed active state is discarded; valid unfinished state resumes | Candidate reload/offline E2E, malformed-memory E2E, independent semantic-malformation probe | **Failed by V-252-001 for a malformed but shape-valid active timeline.** |
| Shared 20-condition sequence, signed totals, Oren retries, Sana exactly 20 attempts | Focused unit timeline tests and race browser assertions | Met for exercised states. |
| Rival target lane remains fixed when player build/prep changes | Focused unit fixed-rival/prep test and rematch E2E | Met for exercised states. |
| Invalid/locked/unowned builds cannot start; presets and Build Lab return are usable | Independent unowned-preset probe, candidate Build Lab E2E, retained Build Lab lane | Met for exercised states. |
| Compact Career presentation, portraits, race meters, result actions, reduced motion, touch/keyboard, 320/393px and 200% text | Candidate 11-test lane, independent 320px geometry/page-error probe, retained fixed-deck lane | **Failed by V-252-002: the new Rival Duels page clips the Build Lab action and exposes sub-44px controls at retained portrait/text boundaries.** |
| Rematch reuses rounded quote and exact conditions after changing builds | Candidate rematch E2E and focused unit test | Met for exercised states. |
| Equipped-rig player marker and distinct Oren/Sana cast portraits | Candidate Oren/Sana race E2E | Met for exercised states. |
| Parked WebKit/native/physical-performance commercial gate | D-044 development profile | Unverified by design; outside this candidate gate. |

## Rule-of-Three evidence

1. **Normal valid state:** candidate unit and browser suites cover Oren/Sana
   races, all levels, rewards, rematches, owned builds, portraits, and the
   isolated Rival Duels controls.
2. **Closest presentation boundary:** retained fixed-deck probes open the new
   Rival Duels page at 320/393px and 32px root text; the Build Lab action is
   below navigation and level/build controls are below the 44px target.
3. **Closest malformed boundary:** the independent probe flips one success flag
   on a cumulative-success timeline while preserving all other fields. Reload
   resumes the race instead of discarding it.
4. **Lifecycle neighbor:** reload/offline resume, malformed JSON recovery,
   forged counter normalization, reduced motion, 320px geometry, and retained
   Career/Build Lab flows were exercised.

## Findings

### V-252-001 — Shape-valid malformed active timeline resumes after reload

- Severity: Major; blocks acceptance.
- Related requirement: D-179 save boundary; D-176 lifecycle boundary; retained
  M7C-DENSITY-001 malformed/recovery and reload contract.
- Expected: a saved active attempt is accepted only when its full timeline is
  semantically valid; a malformed active race is discarded, while an
  unfinished valid race may resume.
- Actual: `validTimeline` checks monotonic cumulative successes but does not
  require each `success` flag to agree with the change in `successes`. An
  active Oren attempt with one success-producing point changed to
  `success: false` is retained by `loadDuelMemory`; the UI resumes the race
  after reload.
- Reproduction:
  1. Run
     `E2E_PORT=5687 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-252-adversarial.spec.ts --workers=1 --grep 'rejects a shape-valid active race'`.
  2. The probe seeds an established save, starts Oren level 1, finds a player
     timeline point where cumulative successes increase, and changes only its
     `success` flag to `false` in `goldilocks-rival-duels-v1`.
  3. Reload and reopen Career → Rival duels.
  4. The expected discarded state (`duel-race` count 0) instead remains an
     active race (`Expected: 0`, `Received: 1`).
- Concrete evidence: the independent Playwright run failed at
  `tests/e2e/verifier-round-252-adversarial.spec.ts:75`; the persisted active
  attempt was rendered after reload. The candidate's own malformed JSON and
  orphan-finished tests do not cover this semantic timeline boundary.
- This finding blocks PASS. The production validation must reject timeline
  points whose success flag and cumulative-success delta disagree before
  resuming or finishing a saved attempt.

### V-252-002 — Rival Duels page breaks the retained fixed-deck contract

- Severity: Major; blocks acceptance.
- Related requirement: D-178 portrait budget and race-read boundaries; the
  retained M7C-DENSITY-001 fixed-deck/no-clipped-controls contract.
- Expected: adding Rival Duels to Career keeps the existing pager hierarchy and
  all visible controls inside the fixed deck at 320/393px and normal/200% root
  text. Every actionable control remains at least 44px where the retained
  contract requires it; no action sits below fixed navigation.
- Actual: the new Career section 10 renders the Rival Duels entry deck with the
  `Tune or save a build in Build Lab` action below the bottom navigation at
  320px/32px text. At both 320px and 393px/32px, the five level buttons render
  at 40px high and the `Choose duel build` select at 32px, so retained fixed-
  deck audits report undersized controls. The new section also falls outside
  the old `.career-disclosure` hierarchy expected by the retained Career
  disclosure traversal, timing out when it reaches section 10.
- Reproduction:
  1. Run
     `E2E_PORT=5688 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-122-adversarial.spec.ts --workers=1`.
  2. The retained lane reports **4 failed, 6 passed**. On Career page 10 at
     320px/32px it reports clipped `Tune or save a build in Build Lab`; at
     393px/32px it reports five 40px level buttons and a 32px build select.
  3. The canonical root lane independently reports the same Career page-10
     clipping/undersized failures in `round-123-surface-sweep.spec.ts`,
     `verifier-round-121-compact.spec.ts`, and `verifier-round-122-adversarial.spec.ts`.
- Concrete evidence: the isolated verifier output records
  `Career page 10 320 ... clipped: ["Tune or save a build in Build Lab"]` and
  `Career page 10 393 ... height: 40` for every level control and
  `height: 32` for `Choose duel build`. Canonical root browser records 633
  passed and 22 failed, including these retained fixed-deck failures.
- This finding blocks PASS. The Rival Duels entry composition and pager
  integration need to be compacted or routed so the old Career hierarchy and
  fixed-deck target contract remain intact.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, and the parked M7B commercial gate remain
  outside the development profile under D-044.

## Residual risks

- The independent semantic timeline probe is verifier-authored and intentionally
  fails against this candidate; it should remain as a regression test for the
  repair.
- The canonical aggregate also contains unrelated retained order-sensitive
  failures (PWA update, research timing, and stale Round-035 state). They are
  listed in the canonical log and were not attributed to Rival Duels without an
  isolated reproduction.
- Vite emits the existing large-chunk advisory. Production audit and the
  retained Career/Build Lab lanes otherwise remain clean.
