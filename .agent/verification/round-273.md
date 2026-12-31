# Verification Round 273 — UX Foundation publication repair

Candidate SHA: `556bd580c2a41b92a2b9ae0bbbde83ebdbb6ec7c`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the complete
  `plan.md`, the complete decisions log, the verification catalog, the
  candidate handoff, the last accepted Round 272 report, and the relevant
  archived UX reports.
- The candidate is the publication repair after UX Foundation. Its production
  change is limited to the narrow Career route-details label/glyph geometry;
  the deferred Build/Jobs visual-pass commit was explicitly reverted before
  this candidate. The checklist therefore covers the repaired Career seam and
  the retained shared UX, navigation, accounting, persistence, and PWA
  boundaries.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Vitest `4.1.12`, Playwright `1.61.1`.
- `./scripts/setup` succeeded and used the repository-local ignored browser
  cache. Unprivileged loopback launch returned `EPERM`; the documented scoped
  loopback reruns were used. Verifier-started web servers exited after each
  run.
- Browser probes used fresh contexts at 320×693 and 393×742 CSS pixels,
  including 200% text, reduced motion, reload, and offline coverage where
  applicable.

## Commands executed and results

| Command | Result |
| --- | --- |
| `./scripts/setup`; `npm run format:check`; `npm run lint`; `npm run typecheck`; `npm run test:canonical-unit` | Passed. Canonical unit suite **1,187/1,187**. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/ux-foundation.spec.ts tests/e2e/navigation-affordance.spec.ts tests/e2e/command-deck.spec.ts tests/e2e/first-session.spec.ts --workers=1 --reporter=line` | **34/34 passed**. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-273-ux.spec.ts --workers=1 --reporter=line` | **2/2 passed**. Independent probe covered Career route-details at 320/393px, 200% text, wide fallback font, real pointer activation, Escape, opener focus restoration, and reload/no-overflow. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages -- --workers=1 --reporter=line` | **11/11 passed**, including the UX Foundation suite against the Pages prefix and offline worker-backed startup. |
| `npm run format:check && git diff --check && ./scripts/verify --profile=development` | Formatting, catalog validation, lint, typecheck, canonical unit, all deterministic balance lanes, build, production audit, and the root browser/PWA lane completed. Root browser recorded **764/767** before stopping on three retained aggregate-only failures. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/hype-fear.spec.ts tests/e2e/laboratory.spec.ts tests/e2e/verifier-round-205-machine-specialization.spec.ts --workers=1 --reporter=line` | **5/5 passed** in the exact isolated rerun. The three root aggregate failures were not reproducible in isolation and are unrelated to the candidate's Career-only production diff. |

The three aggregate failures were: Hype/Fear locked-tool state, Laboratory
initial-save seeding, and the retained Round 205 Machine Specialization large-
text geometry probe. Each passed in the immediate scoped rerun. They are
recorded as order-sensitive historical runner noise, not relabeled as an
aggregate pass.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Career route-details controls remain reachable at 320px and 393px, including 44px targets and 200% text | UX Foundation 34/34, independent Round 273 probe 2/2, Pages 11/11 | Met |
| Career label/glyph geometry remains inside each Info button under wide host fallback metrics | Independent Round 273 probe at 320px/200% with missing-face serif and letter spacing; production DOM/CSS inspection | Met |
| Info/details disclosure keeps exact accessible route names and a coherent close/focus lifecycle | Independent probe opened the real Product maintenance control, verified the details surface, Escape close, and opener focus restoration | Met |
| Shared portrait shell, compact targets, no document overflow, reduced motion, and large-text behavior | UX Foundation, command-deck, first-session, navigation, and Pages suites; root browser lane | Met |
| Modal/details, navigation, placement handoff, and focus contracts retained | Focused 34-test lane plus retained root browser suites; no candidate regression | Met |
| Existing exact accounting, deterministic balance, and simulation behavior remain unchanged | 1,187 unit tests, all balance lanes, and root browser/PWA lane | Met |
| Reload/offline/PWA startup and Pages deployment-prefix behavior remain usable | Pages/offline suite 11/11 and root PWA lane | Met |
| Installation/startup, formatting, lint, typecheck, build, and audit are reproducible | Setup, format, lint, typecheck, build, production audit all passed in canonical development gate | Met |

## Findings

No unresolved implementation findings. The candidate's Career-only geometry
repair has independent behavioral evidence, and no focused or retained
candidate-relevant check failed.

## Unverified areas

WebKit, native VoiceOver/TalkBack, physical-device touch, battery/thermal
measurements, and the parked M7B commercial gate remain outside the development
profile under D-044. Manual contrast and human visual review were not
substituted with automated geometry evidence.

## Residual risks

- The root browser aggregate retained three order-sensitive historical failures
  while their exact isolated rerun passed 5/5. This is recorded rather than
  hidden or relabeled.
- The production bundle retains the existing large-chunk advisory.
