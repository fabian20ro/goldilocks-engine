# Verification Round 220 — visible settlement rewards

Candidate SHA: `4374ada7d225f488a6e72454d2bfb497cf41d059`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier changes. It matched the supplied
  candidate exactly and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the applicable `plan.md` sections for
  portrait density and restrained reward feedback, D-132 through D-136, and
  the accepted Round 219 report.
- The checklist covers visible cash deltas, first/fifth/twelfth presentation
  milestones, durable unlock recognition, truthful failure feedback,
  reduced-motion behavior, reload non-replay, portrait geometry, and retained
  fixed-deck accessibility.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Playwright `1.61.1`.
- Playwright used the repository-local `.cache/ms-playwright` browsers and
  deterministic loopback ports. Browser servers were cleaned up after each
  completed lane.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status --json` | Candidate matched exactly, initial worktree clean, status parsed successfully. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-220-final ./scripts/verify --profile=development` | Static checks and 1,002 unit tests passed, then the sandbox stopped at the tsx IPC socket with `listen EPERM`. |
| Escalated `VERIFY_EVIDENCE_DIR=.cache/verification/round-220-final-escalated ./scripts/verify --profile=development` | Format, lint, typecheck, 1,002 unit tests, all balance lanes, build, and production audit passed. Root browser/PWA lane reported 483 passed and 17 failed, then stopped. |
| `E2E_PORT=5503 ... tests/e2e/round-220-visible-rewards.spec.ts` | 3/3 focused implementation reward tests passed. |
| `E2E_PORT=5504 ... tests/e2e/round-139-progress-feedback.spec.ts tests/e2e/verifier-round-139-adversarial.spec.ts tests/e2e/jobs-settlement-density.spec.ts` | 19/19 retained settlement, failure, reduced-motion, touch, reload, and portrait tests passed. |
| `E2E_PORT=5507 ... tests/e2e/verifier-round-220-adversarial.spec.ts` | 3/3 independent reward-boundary tests passed at 320/393px, including fifth/twelfth milestones, failed settlement, reduced motion, and geometry. |
| `E2E_PORT=5508 ... tests/e2e/command-deck.spec.ts --grep "compact global chrome keeps full controls and focus at 320x693"` | Reproduced the candidate regression. The Simulation disclosure click timed out because the `.resource-strip` intercepted the pointer. |
| `npx prettier --check tests/e2e/verifier-round-220-adversarial.spec.ts`; `npx eslint tests/e2e/verifier-round-220-adversarial.spec.ts --max-warnings 0`; `git diff --check` | Passed. |

Canonical balance evidence includes 20,001 upgrade seeds with zero failures,
41 progression seeds with zero failures, and the complete career, evaluation,
research, Hype/Fear, and laboratory balance lanes passing. The existing Vite
large-chunk advisory remains non-blocking.

## Requirement matrix

| Applicable requirement | Evidence | Result |
| --- | --- | --- |
| Successful settlement visibly exposes signed cash change and accounting | Focused reward lane, independent reward lane, retained density lane | Met. |
| First, fifth, and twelfth delivery recognition is presentation-only | Independent seeded fifth/twelfth milestone probe and unit coverage | Met. |
| Durable feature unlocks are announced only at a real unlock boundary | Focused first-delivery lane and progress selector coverage | Met. |
| Failed settlement keeps cause and paid-cost feedback and omits rewards | Independent failure probe and 19-test retained settlement lane | Met. |
| Reduced motion keeps information while removing the earnings animation | Focused and independent reduced-motion probes | Met. |
| Reload does not replay a persisted reward | Focused reward lane and retained reload probes | Met. |
| 320/393 portrait fixed-deck and 200% text contract | Root browser lane and isolated reproduction | **Failed.** See V-220-001. |
| Reproducible development setup, static checks, balances, build, and audit | Escalated canonical development gate | Met. |
| Parked M7B WebKit/native/performance/commercial gate | Development profile keeps this parked under D-044 | Unverified by design. |

## Rule-of-Three evidence

1. **Normal:** New cash, milestone, and unlock recognition passed after a
   successful first delivery. Independent seeded fifth and twelfth deliveries
   also passed.
2. **Boundary:** Failed delivery, zero cash, reduced motion, and 320px layout
   passed. The large-text fixed-header boundary fails as V-220-001.
3. **Lifecycle/cross-feature:** Reload did not replay a persisted reward, and
   the retained settlement lane passed touch, accounting, and subsequent
   settlement checks. The fixed global disclosure remains blocked by the same
   large-text header regression.

## Findings

### V-220-001 — Major — large-text header overflow blocks a global disclosure

- **Related plan requirement:** `plan.md` §20.4 and §20 restrained feedback,
  D-134 fixed-deck density, and the retained M7C portrait contract.
- **Expected behavior:** At 200% text, the fixed header remains bounded and
  every global disclosure remains physically clickable at 320×693 and
  393×742. The reward card may be compact without changing hit-testing for
  unrelated controls.
- **Actual behavior:** The candidate appends
  `html[data-text-scale="large"] .app-header { overflow: visible; }` after the
  existing large-text rule that sets the header to `overflow: hidden`. At
  320×693 the `.resource-strip` extends over the Simulation disclosure and
  intercepts its pointer. The isolated retained probe times out after 30s.
  The canonical lane also reports the same failure family in the 200% header,
  hit-testing, fixed-deck, and expanded-state probes at both portrait widths.
- **Reproduction:**

  ```sh
  E2E_PORT=5508 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
    npm run test:e2e -- tests/e2e/command-deck.spec.ts \
    --grep "compact global chrome keeps full controls and focus at 320x693" \
    --config=playwright.config.ts --reporter=line
  ```

  The failure is `locator.click` on
  `getByTestId('simulation-context').locator(':scope > summary')` with
  `.resource-strip` reported as the intercepting element. The root lane also
  reports a five-pixel horizontal overflow in retained Round 136 and Round 137
  fixed-deck probes.
- **Concrete evidence:** The candidate-only CSS diff introduces the global
  `overflow: visible` override. The fresh isolated Playwright reproduction
  fails with the pointer-interception trace above. The reward-specific lanes
  pass, isolating the regression to the new large-text header override.
- **Blocks PASS:** Yes. This violates a retained global-control and no-overflow
  contract at a required text scale.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked full-release
  M7B gate remain outside the development profile under D-044.

## Residual risks

- The canonical root lane also had one PWA update fixture timeout unrelated to
  the reward UI. It is recorded in the canonical evidence and was not used to
  soften V-220-001.
- The candidate's reward-specific implementation passed all focused and
  independent reward probes. Acceptance remains blocked by the retained
  large-text header regression.
