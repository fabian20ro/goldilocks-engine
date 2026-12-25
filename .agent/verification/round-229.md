# Verification Round 229 — cast, active rivals, and disclosure targets

Candidate SHA: `3068e4ff275a1adee6adea9d6d262a86fff9109b`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly; the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the verification
  catalog, the applicable `plan.md` UI/progressive-disclosure and browser
  requirements, the complete decisions route including D-143–D-151, and the
  accepted and unresolved immutable reports.
- Independent checklist: five remembered cast members, local portrait assets,
  active Oren/Sana projections and discrete rounds, branch-aware reactions,
  locked/zero-score/reload/offline/reduced-motion boundaries, stable Career
  paging, bounded cast disclosure, and the retained 44 CSS-pixel action target
  contract.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Playwright `1.61.1`.
- Playwright used the repository-local `.cache/ms-playwright` browsers and
  deterministic loopback ports. Local-process permission was required for
  browser servers; focused servers exited cleanly.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status --json` | Candidate matched exactly, live status parsed successfully, and the initial worktree was clean. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-229-final ./scripts/verify --profile=development` | Static/setup/format/lint/typecheck and unit stages passed; balance startup stopped at loopback `tsx` IPC with sandbox `listen EPERM`. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-229-final-escalated ./scripts/verify --profile=development` | Static, setup, format, lint, typecheck, unit (145 files, 1,019 tests), balance, build, and production audit (0 vulnerabilities) passed. Root browser/PWA ran 555 tests: 553 passed, 2 mixed-lifecycle failures. |
| `E2E_PORT=4290 ... npx playwright test tests/e2e/verifier-round-035.spec.ts tests/e2e/verifier-round-050.spec.ts` | Round 035 passed 2/2; the combined lane exposed two Round 050 lifecycle failures. |
| `E2E_PORT=4291 ... npx playwright test tests/e2e/verifier-round-050.spec.ts` | Passed 4/4 in an isolated fresh-port run; the two canonical failures are test-order/lifecycle noise, not used to soften the candidate finding. |
| `E2E_PORT=4292 ... npx playwright test tests/e2e/round-226-cast-rivals.spec.ts tests/e2e/verifier-round-226-adversarial.spec.ts` | Passed 5/5. Existing cast/rival functionality, locked and legitimate zero-score boundaries, changed-seed stability, reload/offline assets, touch, reduced motion, and 320/393 geometry passed. |
| `E2E_PORT=4296 ... npx playwright test tests/e2e/career.spec.ts tests/e2e/career-hierarchy.spec.ts tests/e2e/round-168-relationships.spec.ts` | Passed 22/22. Retained Career indices, actions, and relationship navigation remain intact. |
| `E2E_PORT=4297 ... npm run test:e2e:pages -- --reporter=line` | Passed 2/2. |
| `E2E_PORT=4298 ... npx playwright test tests/e2e/verifier-round-229-adversarial.spec.ts -g 'CAST trigger'` | Passed 1/1. CAST opens by keyboard Enter and closes by representative touch without changing Career. |
| `E2E_PORT=4299 ... npx playwright test tests/e2e/verifier-round-229-adversarial.spec.ts` | Failed 3/4. Both normal portrait cases and the 320px/200% reload/offline case found undersized disclosure summaries; the touch/keyboard case passed. |
| `npm run validate:verification-catalog`; `git diff --check` | Run after the report and catalog entry were added; both passed. |

The canonical browser failures pass in isolated fresh-port reruns above. The
new independent adversarial test is verifier-owned and does not change
production behavior. The final canonical gate predates that test/report-only
addition; no production executable changed after the gate.

## Requirement matrix

| Applicable requirement | Evidence | Result |
| --- | --- | --- |
| Five relationship records, local portraits, remembered reactions, selectable cast, active Oren/Sana comparison and discrete rival rounds | Existing focused cast/rival lanes, 5/5; source inspection of pure projections | Met. |
| Locked, awaiting, legitimate zero-score, changed-seed, reload/offline asset, touch, reduced-motion, and 320/393 boundary behavior | Existing Round 226 focused/adversarial lanes, 5/5; CAST trigger probe 1/1 | Met for retained covered paths. |
| Career section indices, retained Career actions, and relationship navigation | Career/relationship isolated lane, 22/22 | Met. |
| Rival cue and cast drawer preserve the fixed deck without document/region scroll | Independent 320/393 probes: document and app-region overflow `0`, `scrollLeft=0`; drawer and trigger contained above bottom navigation | Met for the candidate's repaired fixed-deck geometry. |
| Every actionable/disclosure control remains at least 44 CSS pixels at normal and 200% text | Independent verifier geometry probe, normal 393/320 and 320/200% | **Not met; V-229-001 blocks PASS.** |
| Canonical development profile remains green | Static/unit/balance/build/audit pass; root browser 553/555 | **Not met for the complete browser lane; V-229-001 independently blocks PASS.** |

## Rule-of-Three evidence

1. **Normal valid state:** At 393px and 320px the CAST trigger is 44×44,
   contained and above the bottom rail; the drawer is bounded, and the five
   portrait tabs and active rival card render without document or region
   overflow.
2. **Closest adversarial boundary:** The cast `Info` disclosure is only 30px
   high in both portrait sizes. Under the required 200% text path, the same
   `Info` summary remains 30px and the active-rival `Info · next move`
   disclosure is 34px. They are hit-testable but below the required target.
3. **Lifecycle/cross-feature neighbor:** The same undersized controls are found
   after the cast is opened in the 320px reduced-motion, offline reload path;
   the independent CAST keyboard/touch probe and retained Career suite pass,
   confirming the defect is target sizing rather than routing or event mutation.

## Findings

### V-229-001 — Major — cast information disclosures are undersized interactive targets

- **Related plan requirement:** progressive-disclosure equivalence and 44
  CSS-pixel actionable controls, item-level details, required 320/393 and 200%
  browser evidence; D-147, D-148, D-150, and D-151.
- **Expected behavior:** Every cast/rival button or native disclosure summary
  remains at least 44 CSS pixels in both supported portrait widths and at 200%
  text, while preserving equivalent pointer, touch, keyboard, and screen-reader
  access.
- **Actual behavior:** `src/ui/styles.css:30115-30122` sets
  `.cast-member-reaction summary` to `min-height: 30px`. The independent probe
  measures the cast `Info` disclosure at 30px in normal 393px and 320px states.
  `src/ui/styles.css:30347-30350` overrides
  `.active-rival-card summary` to `min-height: 34px` at
  `html[data-text-scale="large"]`; the 320px/200% probe measures the active
  rival `Info · next move` disclosure at 34px. These controls are below the
  contract even though their hit-testing and drawer placement otherwise pass.
- **Reproduction:** From the candidate checkout run
  `E2E_PORT=4299 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright
  test tests/e2e/verifier-round-229-adversarial.spec.ts --config=playwright.config.ts
  --reporter=line`. It reports 3 failed tests and 1 passed. The geometry
  assertion in `tests/e2e/verifier-round-229-adversarial.spec.ts:66-126`
  enumerates every `button, summary`, checks its CSS dimensions, containment,
  bottom-rail clearance, and hit target; the failures are the 30px/34px
  disclosure summaries described above.
- **Concrete evidence:** The independent probe passed the drawer bounds,
  no-overflow, 44px CAST trigger, and keyboard/touch assertions, isolating the
  failure to the two disclosure target rules. Existing focused cast/rival and
  retained Career suites do not assert these nested summary dimensions.
- **Blocks PASS:** Yes.

## Unverified areas

- The canonical root browser lane stopped after recording its two mixed-lifecycle
  failures; the isolated reruns passed, but no complete canonical PASS exists.
- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, and the parked full-release M7B gate remain
  outside the development profile under D-044.
- The large-text lifecycle probe reaches the sizing assertion before its
  offline reload assertion can complete; retained Round 226 coverage supplies
  the existing reload/offline evidence, but not acceptance of the undersized
  disclosure controls.

## Residual risks

- The candidate's fixed-deck CSS repair resolves the prior overflow seam, but
  shrinking nested disclosures to fit the board risks reintroducing a touch
  target or focus regression unless the board is rebalanced at 320px/200%.
- The existing Vite chunk-size advisory remains non-blocking.
