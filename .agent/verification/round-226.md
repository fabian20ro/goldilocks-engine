# Verification Round 226 — cast memory and active rivals

Candidate SHA: `357711ac97c9c9d14111e6b585a2c7e126694231`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly, and the initial candidate worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status
  --json`, `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the
  verification catalog, the full applicable `plan.md` sections 20–22, 27, 29,
  34, complete `.agent/DECISIONS.md` entries D-040–D-047 and D-143–D-148, and
  the accepted Round 225 report.
- The checklist covers the five remembered relationships, local portraits and
  expression states, compact progressive disclosure, durable collaborator
  presence, deterministic recurring Oren/Sana events, real player result
  comparisons, locked/awaiting/zero-score boundaries, branch consequences,
  reload/offline/reduced-motion lifecycle, 320/393 geometry, and retained
  navigation/save/economy contracts.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Playwright `1.61.1`.
- Playwright used the repository-local `.cache/ms-playwright` browsers and
  deterministic loopback ports. Local-process permission was required for
  browser servers. Focused servers exited cleanly after each lane.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status --json` | Candidate matched exactly, status parsed successfully, and initial worktree was clean. |
| `npm run typecheck`; `npm run lint -- --max-warnings 0`; focused Prettier; `npx vitest run --coverage=false src/ui/castRivalry.test.ts` | Passed. TypeScript, lint, formatting of the changed cast files, and 8 focused unit tests passed. |
| `E2E_PORT=4326 ... tests/e2e/round-226-cast-rivals.spec.ts` | Initial sandbox launch was blocked by loopback `EPERM`; escalated rerun passed 2/2. |
| `E2E_PORT=4335 ... tests/e2e/verifier-round-226-adversarial.spec.ts` | Passed 3/3 after the verifier probe was lint-corrected. Covers locked lanes, bundled portrait URLs, legitimate zero Cup score, changed-seed stability, reload, Sana selection, touch, reduced motion, 320px/200% geometry, and no horizontal overflow. |
| `E2E_PORT=4333 ... round-168-relationships.spec.ts round-226-cast-rivals.spec.ts verifier-round-226-adversarial.spec.ts` | 7/8 passed. One retained relationship test had a timing-sensitive `totalEarned` assertion. |
| `E2E_PORT=4334 ... round-168-relationships.spec.ts` | Isolated rerun passed 3/3. The retained failure is a cross-test timing seam and does not touch the cast/rival implementation. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-226-final ./scripts/verify --profile=development` | **Failed at the repository-wide format gate.** Setup completed, then `prettier --check .` reported `src/ui/App.tsx`. The canonical suite therefore did not reach its lint, unit, balance, build, audit, or root browser stages in this invocation. |
| `npx prettier --check src/ui/App.tsx` | Reproduced the candidate defect with exit code 1. `npx prettier src/ui/App.tsx | diff -u src/ui/App.tsx -` shows a large unformatted `CareerView` block. |
| `npx eslint tests/e2e/verifier-round-226-adversarial.spec.ts --max-warnings 0`; `npx prettier --check tests/e2e/verifier-round-226-adversarial.spec.ts`; `git diff --check` | Passed after removing one unused verifier-only import. The canonical gate was not rerun after this verifier artifact-only correction, per the one-gate protocol. |

The focused behavior lanes provide evidence for the changed cast/rival seam, but
the required canonical development gate is blocked by the production formatting
failure below.

## Requirement matrix

| Applicable requirement | Evidence | Result |
| --- | --- | --- |
| Five relationship records remain visible with remembered branch reaction, trust, and selectable local portraits | Focused cast lane 2/2, independent 320/393 browser probes, unit presenter coverage | Met in focused evidence. |
| Oren Cup and Sana launch events are deterministic, recurring, and compare actual player results | `castRivalry.test.ts`, independent zero-score and changed-seed probe, active event presenter inspection | Met in focused evidence. |
| Locked and awaiting states remain truthful, including a legitimate zero score | Independent locked-state and zero-score probe 3/3 | Met in focused evidence. |
| Branch consequences and next player moves are disclosed without mutation | Focused branch selection and Info disclosure lane, presenter inspection | Met in focused evidence. |
| Recruited collaborators use true researcher identities and remain visible on earned scenes | Focused cast lane collaborator assertion and unit test | Met in focused evidence. |
| Portrait expressions remain readable in compact and enlarged cards | Refreshed Oren/Sana/Ivo screenshots, 320px/200% probe, aspect-aware crop inspection | Met in focused evidence. |
| Touch, reduced motion, reload, offline-bundled portrait URLs, 44px targets, and no horizontal overflow | Independent adversarial browser probe 3/3 | Met in focused evidence. |
| Existing relationship/navigation/save/economy contracts remain green under the canonical development profile | Canonical run stopped before those stages at formatting | **Unverified by the required canonical gate.** |

## Rule-of-Three evidence

1. **Normal:** Established state shows five portrait tabs, one selected person,
   one selected Oren or Sana comparison, and a live bracket cue. Selecting Sana
   replaces the Oren card without adding a second lane.
2. **Boundary:** Fresh state keeps both lanes locked. A submitted Cup with a
   real `bestScore` of `0` stays visible as `You 0.0` and Oren's score remains
   stable when the seed changes within the same simulation round.
3. **Lifecycle/cross-feature:** The 320px/200% touch and reduced-motion probe
   passes hit-testing and bottom-rail geometry before and after reload. The
   retained relationship suite passes in an isolated run, with one combined
   invocation showing an unrelated timing-sensitive failure.

## Findings

### V-226-001 — Major — repository-wide format gate fails on `src/ui/App.tsx`

- **Related plan requirement:** plan §27 canonical verification and the M7C
  presentation/density boundary, D-045, D-147, and D-148.
- **Expected behavior:** `./scripts/verify --profile=development` reaches and
  passes the repository-wide Prettier check before acceptance. All production
  files committed on the candidate must satisfy the project formatter.
- **Actual behavior:** The canonical command stops at `prettier --check .` and
  reports `src/ui/App.tsx` as unformatted. A direct `npx prettier --check
  src/ui/App.tsx` reproduces exit code 1. The affected CareerView block is
  visibly different from Prettier's output. This production file is part of the
  candidate history and is unrelated to the verifier-owned probe.
- **Reproduction:** From a clean checkout at the candidate SHA, run
  `./scripts/verify --profile=development`, or run `npx prettier --check
  src/ui/App.tsx`.
- **Evidence:** `.cache/verification/round-226-final` setup output, direct
  Prettier output/diff, and the clean candidate tree before verifier artifacts.
- **Blocks PASS:** Yes. A required canonical check fails, so the accepted
  cast/rival behavior cannot be released from this candidate.

## Unverified areas

- The canonical development suite did not reach lint, full unit/property tests,
  deterministic balance suites, production audit, root Chromium, or Pages/offline
  after its format stop. Focused and retained cast/relationship browser lanes
  above remain available evidence for this seam.
- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked full-release
  M7B gate remain outside the development profile under D-044.

## Residual risks

- The retained relationship suite has a timing-sensitive `totalEarned` assertion
  when run after sibling tests. It passed in an isolated 3/3 run and does not
  involve the candidate's cast/rival files.
- The existing large Vite chunk advisory remains non-blocking.
