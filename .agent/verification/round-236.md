# Verification Round 236 — Simultaneous-goal 320px deck repair

Candidate SHA: `4358308014cd2bfa6bd81f50a6e4e4edca216e89`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes; it matched the
  supplied candidate exactly. The initial worktree was clean and
  `./scripts/agent-status` parsed successfully.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, `.agent/verification/catalog.json`, the full
  `plan.md`, the full `.agent/DECISIONS.md`, `.agent/HANDOFF.md`, and immutable
  rounds 233–235.
- Independent checklist: D-155/D-156 selection, ETA, UI-only pin persistence,
  and onboarding boundaries; D-157/D-158 ready-goal reconciliation and
  state-aware fixed-deck sizing; 44px controls; 320/393 portrait geometry;
  200% text; reduced motion; malformed storage; reload/offline; page/console
  errors; startup and process cleanup; and the retained M7C density contract.
- No production implementation file was modified by this verifier.

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`, macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Vitest `4.1.12`, Playwright `1.61.1`.
- Playwright used the repository-pinned Chromium from `.cache/ms-playwright`
  and deterministic loopback startup. The focused browser commands used the
  scoped local-process permission required by this environment.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | Exact candidate matched; status parsed; initial worktree clean. |
| `E2E_PORT=4360 ... npm run test:e2e -- tests/e2e/round-234-simultaneous-goals.spec.ts --workers=1` | 4/4 passed at 320/393, normal/200% text, reduced motion, keyboard Info/Pin, reload, malformed pin, and completed-pin clearing. |
| `E2E_PORT=4361 ... npm run test:e2e --` retained command-deck/compact-surface/Phase-3/Round-130/136/042/130/131/138 files | 57/57 passed, including raw 320px fixed-deck and large-text boundaries. |
| `E2E_PORT=4364 ... npx playwright test .agent/verification/round-236-adversarial.spec.ts --config=.agent/verification/round-236-playwright.config.ts --workers=1` | 3/4 passed: zero-goal 320px, one-goal Research 320px, and one-goal 393px reduced-motion/reload passed; onboarding 320px failed with app-region overflow. |
| `npx prettier --check`/`--write` on verifier artifacts; `git diff --check` | Passed after formatting the verifier probe. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-236-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5460 ./scripts/verify --profile=development` | Canonical development gate passed: catalog, setup, format, lint, typecheck, unit 147 files/1,037 tests, all balance lanes, build, production audit, root Chromium/PWA 597/597, and Pages/offline 2/2. M7B remains explicitly parked/blocked under D-044. |
| Read-only process cleanup and worktree check | No verifier-started server/browser process remained; only the two new verifier artifacts were untracked before report authoring. |

Visual inspection of the retained Round-235 simultaneous-goal captures at
320px, 393px, and 320px/200% showed the three-goal rail itself compact and
legible, with stage controls and bottom navigation visible.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-155: at most three live goals, hidden during onboarding, stable state-derived selection, no new route/command/save field | Round-234 4/4, source inspection, canonical root lane | Met for exercised midgame and onboarding goal count. |
| D-155/D-157: malformed, stale, owned, and completed pins reconcile without simulation mutation | Round-234 4/4; independent V-234 completion and Round-235 boundary probes; canonical unit/browser lanes | Met. |
| D-156: active ETA follows engine progress/speed; Research continues while Jobs pause; queued/setup/idle/funding labels stay truthful | Round-235 goal-boundary unit probe 2/2; focused browser Info path; canonical unit lane | Met for the goal seam. |
| D-157: compact progress/ETA row, visible PIN, full Info/ARIA disclosure, 44px interaction, 320/393 and 200% text | Focused goal lane 4/4, independent 200% probe, retained 18/18 first-session/personal-goal neighbors, canonical root lane | Met. |
| D-158 and Plan §§20/27: state-aware zero-goal/one-goal/onboarding sizing, no nested pipeline scroll, no app-region overflow, actionable controls above navigation | Independent probe passes zero-goal and one-goal states, but fails onboarding at raw 320×693; source diff shows the new 176px panel rule still applies to `.onboarding-mission` | **Not met; V-236-001.** |
| Reload/offline/reduced-motion, malformed recovery, startup, and browser error cleanup | Focused goal and independent reload/reduced-motion probes; canonical root/PWA 597/597 and Pages/offline 2/2; process cleanup check | Met outside the onboarding overflow finding. |
| Canonical development verification | `.cache/verification/round-236-final/summary.txt` | Met; canonical success does not cover the independent onboarding app-region invariant. |

## Rule-of-Three evidence

1. **Normal valid state:** three-goal 320/393 and 200%-text goal lanes pass;
   zero-goal and one-goal fixed-deck probes also pass, with no pipeline scroll,
   no app-region overflow, no horizontal overflow, and 44px controls.
2. **Closest boundary:** onboarding at raw 320×693 is the nearest state-aware
   sizing boundary. Its mission has `data-goal-count="0"` and the
   `onboarding-mission` class, but the app shell reports `scrollHeight = 629`
   against `clientHeight = 619`, a 10px vertical overflow.
3. **Lifecycle neighbor:** one-goal Research at 393px remains bounded through
   reduced-motion and reload; the full canonical root/PWA and Pages/offline
   lifecycle lanes pass. The onboarding overflow remains a correctable
   fixed-deck defect.

## Findings

### V-236-001 — Onboarding 320px app shell overflows after state-aware repair

- Severity: High; blocks acceptance.
- Related requirement: D-158 state-aware sizing; D-157 fixed-deck geometry;
  Plan §§20.5, 20.6, and 27 mobile/no-scroll requirements.
- Expected behavior: the first-session/onboarding Build state at raw 320×693
  remains inside the fixed app region with no vertical page scroll, no nested
  pipeline scroll owner, and all primary controls above the fixed navigation.
- Actual behavior: the independent onboarding fixture (`createInitialState`,
  no tutorial dismissal) renders `mission-card.onboarding-mission` with zero
  simultaneous goals, but `.app-scroll-region.scrollHeight` is `629` while
  `.app-scroll-region.clientHeight` is `619`. The 10px excess violates the
  fixed-deck/no-scroll invariant.
- Exact reproduction: from the candidate SHA run
  `E2E_PORT=4364 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test .agent/verification/round-236-adversarial.spec.ts --config=.agent/verification/round-236-playwright.config.ts --workers=1`; the test `320px onboarding retains its compact mission boundary without goals` fails at the app-region assertion with `Expected: <= 619`, `Received: 629`.
- Concrete source evidence: candidate `src/ui/styles.css:32367-32371`
  applies `height/min-height/max-height: 176px` to every normal-scale 320px
  `.build-content > .pipeline-panel`, including `.onboarding-mission`. The
  preceding candidate used `168px` for that shared rule. The new mission rule
  is correctly scoped to non-onboarding, non-zero-goal cards, but the pipeline
  height rule is not similarly scoped; the extra 8px accounts for the observed
  onboarding budget regression.
- Blocking status: yes. This is correctable in the candidate's CSS while
  preserving the passing three-goal, zero-goal, one-goal, and large-text seams.

## Unverified areas

- WebKit browser parity, native VoiceOver/TalkBack speech, physical-device
  performance, battery/thermal measurements, and the parked full-release M7B
  commercial gate remain unavailable/outside the development profile under
  D-044.

## Residual risks

- The canonical development gate is green, but its retained browser assertions
  do not directly assert `.app-scroll-region` containment for the onboarding
  Build fixture; the independent probe catches that missing boundary.
- The candidate remains otherwise clean across the retained 320px repair matrix,
  goal lifecycle, balance, persistence/PWA, and root/Pages browser lanes.
- The report commit is verifier-owned evidence only; no production implementation
  code was modified.
