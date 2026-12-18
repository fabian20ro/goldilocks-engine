# Verification Round 153 — hosted Career verification seam repair

Candidate SHA: `517ffc9256743f8cf386d0970ca911babab8c71f`

VERDICT: FAIL

## Environment and setup

- Captured `git rev-parse HEAD` before any verifier file change; it matched the
  supplied candidate SHA exactly. The initial worktree was clean.
- macOS workspace; Node `v26.8.1`; npm `11.19.0`; repository-local npm and
  pinned Playwright/browser caches; Chromium root lane.
- `./scripts/agent-status` succeeded and parsed the immutable report history.
  Read the active routing maps/catalog, D-082–D-086, plan §§20.6, 20.7, and
  24.6, and the relevant Round 149–152 reports.
- Candidate production diff is only five CSS declarations in
  `src/ui/styles.css`; the remaining candidate changes are the Round-058 and
  Round-149 verifier probes plus handoff/decision records. No engine, Worker,
  save, clock, command, or progression implementation changed.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `./scripts/agent-status` | PASS; exact candidate SHA matched and status metadata parsed cleanly. |
| `npm run format:check && npm run lint && npm run typecheck && npm run validate:verification-catalog && git diff --check` | PASS. |
| `npx vitest run --coverage=false src/ui/useSimulation.test.tsx src/ui/careerView.test.tsx src/ui/careerFeedbackTransactions.test.ts src/ui/careerStrategies.test.ts src/simulation/workerProtocol.test.ts src/ui/careerScheduleDraft.test.tsx` | PASS; 6 files, 39 tests. |
| `E2E_PORT=4950 ... npm run test:e2e --` focused Career/offline files | Initial sandbox launch was denied loopback `EPERM`; the required permitted rerun passed 17/17 across Round 149–152, adversarial strategy/specialization, and Round 058 recap probes. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-153-final ... ./scripts/verify --profile=development` | FAIL at `unit`; 87/88 files and 453/454 tests passed, while `src/ui/dispatchPlans.test.ts` lifecycle test timed out at 5s (6.012s). Canonical summary: `.cache/verification/round-153-final/summary.txt`. No later canonical lane ran. |
| `npm test -- --testTimeout=20000` | PASS independently; 88 files, 454 tests. The exact timed-out test passes in the full suite with a 20s budget. |
| `npx vitest run --coverage=false src/ui/dispatchPlans.test.ts --testTimeout=20000` | PASS; 4/4 in 1.21s. |
| `npm run build` | PASS. |
| `npm run balance` | PASS after the required permitted rerun; numeric prototype, first-session (41 seeds/0 failures), upgrades (20,001 seeds/0 failures), progression, Career, evaluation, research, hype/fear, and laboratory lanes all passed. |
| `npm audit --omit=dev --audit-level=high` | PASS; 0 vulnerabilities. The initial sandboxed audit lacked registry DNS; permitted rerun passed. |
| `npm run test:save-stability` | PASS; 2 files, 39 tests. |
| `E2E_PORT=4957 ... npm run test:e2e` | PASS; complete root browser/PWA lane 424/424, including the Career, recap, save-stability, strategy, specialization, reload/offline, reduced-motion, touch, 320px, 393px, and 200% cases. |
| `E2E_PORT=4958 ... npm run test:e2e:pages` | PASS; Pages/offline lane 2/2. |

The final canonical gate was run after all intended candidate executable changes
and before this immutable report/catalog update. No verifier test or production
implementation changed after that gate; the exact canonical gate remains a
failed/stale gate because its default unit timeout stopped the lane.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-082/D-083: strategy presets remain projection-only; Load tonight is the only draft handoff; sequential outcomes, support tradeoffs, Info/actions, portrait and large-text fixed-deck behavior remain valid | Round 149/150 candidate suites, independent Round-149 adversarial probe, focused 17/17 run, and root 424/424 | Met. Save bytes and durable evening state remain unchanged during preview; explicit load/reload behavior and 320/393/200% geometry pass. |
| D-084/D-085: specialization is guarded and irreversible only after the eligibility boundary; cancel, invalid, repeat, reload, Info, confirmation, and no-inner-scroll behavior remain valid | Round 151/152 candidate suites, independent Round-151/152 lifecycle probes, focused 17/17 run, and root 424/424 | Met. All three live tradeoff cards, guarded commit, persistence, fixed chooser, Info disclosure, hit testing, and 320/393/200% boundaries pass. |
| D-086: fallback Career details width stays inside the portrait overlay; verifier clock isolation and ordered recap buffering retain sealed-byte and recap assertions without changing passive play | Candidate CSS inspection; focused strategy/specialization/recap probes; root 424/424; `useSimulation` and Worker protocol tests 39/39 | Met for the candidate seam. `src/ui/useSimulation.ts` retains the passive 500ms `TICK` interval; only the verifier boundary filters preview ticks. |
| D-077/D-020: offline recap waits for durable acknowledgement and survives ordered later policy/zero-hour responses | Round-058 focused probe and full root browser lane | Met; recap remains visible once after the ordered responses and no page/console errors were observed. |
| Active M7D save stability: supported save migration/recovery and reload/offline lifecycle remain intact | `npm run test:save-stability`, root `save-stability.spec.ts` cases inside 424/424, and full unit equivalence 454/454 | Met for the candidate; no save or restore production diff exists. |
| Repository canonical verification contract: exact `./scripts/verify --profile=development` completes all applicable checks | Exact canonical invocation | FAIL; V-153-001 below. The independent equivalent unit command and every later lane pass, but the canonical command itself stops before them. |

## Findings

### V-153-001 — canonical covered unit lane times out

- Severity: low tooling/gate defect; blocks PASS.
- Related plan/protocol requirement: repository testability and the canonical
  verification command; D-086's retained independent verification boundary.
- Expected behavior: the exact development gate completes its default covered
  unit command (`npm run test`) from the frozen candidate and proceeds through
  balance, build, audit, root browser/PWA, and Pages/offline lanes.
- Actual behavior: the exact gate stopped at `unit` after 87/88 files and
  453/454 tests. `src/ui/dispatchPlans.test.ts` test
  `lifecycle: repeats the UI selector across rounds and beats the static
  comparator` exceeded Vitest's default 5,000ms timeout and measured 6,012ms.
- Exact reproduction:

  ```sh
  VERIFY_EVIDENCE_DIR=.cache/verification/round-153-final \
    npm_config_cache="$PWD/.cache/npm" \
    PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" \
    E2E_PORT=4956 ./scripts/verify --profile=development
  ```

- Concrete evidence: `.cache/verification/round-153-final/unit.log` records
  the timeout and `summary.txt` records `unit=failed (1)`. The exact unit
  suite passes 88/88 and 454/454 with `npm test -- --testTimeout=20000`; the
  isolated `dispatchPlans.test.ts` passes 4/4 in 1.21s. The candidate's only
  production diff is `src/ui/styles.css`, so no candidate production seam
  caused the dispatch-plan timing.
- Resolution needed: make the repository's default unit gate robust to this
  full-suite runtime (durable test timeout/performance repair), then obtain a
  fresh exact-candidate Verifier gate. No production repair was made in this
  role.

## Unverified areas

- The exact canonical command did not itself reach its balance/build/audit/root/
  Pages steps; those commands were run independently and passed as listed.
- D-044's parked M7B commercial gate remains outside this development verdict:
  pinned WebKit parity, native VoiceOver/TalkBack, physical mobile
  performance, memory, battery, and thermal evidence were not run.
- No hosted exact-SHA deployment/publication was performed by this role.

## Residual risks

- The default five-second Vitest timeout is sensitive to full-suite coverage
  load; a slower environment can block the canonical gate even though the
  assertions pass. This remains an active gate finding.
- Vite continues to emit its existing large-bundle advisory; npm audit passed
  with zero production vulnerabilities.
