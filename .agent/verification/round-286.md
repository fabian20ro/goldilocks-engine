# Verification Round 286 — Living Workshop

Candidate SHA: `f45bfaaefab61a5c871f900f68ea71b26b79f137`

VERDICT: PASS

## Scope and authority

The candidate was frozen before verifier-owned changes and matched the supplied
SHA exactly. The applicable presentation contract is D-044–D-045 and plan
§§20.5–20.7, with the candidate-specific decisions D-218 and D-219. Round 285
is the last accepted presentation boundary. This round evaluates the
state-bound Living Workshop layer and its viewer while retaining the existing
M7C, PWA, save, navigation, and fixed-deck contracts.

## Environment and setup

- macOS workspace `/Users/fabian/git/goldlocks-engine`
- Node/npm dependencies installed by `./scripts/verify --profile=development`
- Repository-pinned Playwright Chromium with `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright`
- The first focused launch without escalation was denied by the sandbox with
  `listen EPERM` on the local Vite port. The same command was rerun on an
  approved local port and completed successfully. No infrastructure failure
  remained.
- Candidate worktree was clean before the verifier test was added. The only
  verifier-owned file is the adversarial Playwright probe committed with this
  report.

## Commands executed

| Command | Result |
| --- | --- |
| `E2E_PORT=4319 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-286-living-workshop.spec.ts --workers=1 --reporter=line` | 6/6 passed |
| `E2E_PORT=4319 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-286-living-workshop-adversarial.spec.ts --workers=1 --reporter=line` | 3/3 passed |
| `npm run typecheck` | passed |
| `npm run lint` | passed |
| `npx prettier --check tests/e2e/verifier-round-286-living-workshop-adversarial.spec.ts` | passed |
| `git diff --check` | passed |
| `./scripts/verify --profile=development` | passed. 1,187 unit tests, 834 Chromium browser tests, 11 Pages/offline tests, all balance lanes, build, production audit, typecheck, lint, formatting, and catalog checks passed |

The development profile reports `m7b-commercial-gate=blocked` as required by
D-044. WebKit, native VoiceOver/TalkBack, physical-device performance,
battery/thermal measurements, and hosted deployment are outside this profile.

## Independent probes

The verifier-owned probe is
`tests/e2e/verifier-round-286-living-workshop-adversarial.spec.ts`.

- Normal and boundary geometry at 320×693 and 393×742, then 200% text. The
  registration layer stayed within the hero and the document had no horizontal
  or vertical overflow.
- Paused processing froze the hand and hardware-fan animations. Reloading the
  same sealed paused save stayed paused and did not replay the transient reward
  spark.
- The immersive viewer at 320×693 stayed scroll-free, showed the live
  processing state, closed through Escape, and restored focus to its opener.
- The candidate lane independently covered idle, active processing, reduced
  motion, all earned room stages, real settlement feedback, 320×693 large text,
  desktop, viewer registration, and the rendered animation preview.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Living Workshop remains a presentation-only layer over the existing local anime room | Candidate source inspection in `src/ui/App.tsx`; focused and root browser lanes; no engine/Worker/economy/save/schema/navigation diff | Met |
| Idle, queued, processing, paused, and reward cues derive from live state or transient progress | `workshopLifeStateFor` inspection; candidate 6/6 lane; paused and hydrated adversarial probe | Met |
| Monitors, operator hands/blink, reward cue, and hardware fan stay registered to source art | Exact 2172×724 SVG registration, bounding-box assertions in candidate lane, viewer registration probe, screenshots under `output/playwright/round-286-living-workshop-after/` | Met |
| Fan motion is tied to real active processing and does not invent simulation behavior | Active seeded state and paused/reduced-motion checks; existing equipment tests; canonical browser suite | Met |
| Earned Bedroom, Expansion, Research, and Laboratory stages retain their own scene identity | Candidate stage fixture captures and assertions for all four stages; root browser 834/834 | Met |
| Reduced-motion preference and in-app motion setting remove new animation while retaining state feedback | Candidate reduced-motion lane, verifier paused probe, retained reduced-motion suites | Met |
| Settlement/reward feedback is transient and cannot replay from a hydrated save | Real settlement candidate test; verifier hydrated-save probe; retained reward and reload lanes | Met |
| Existing immersive artwork affordance opens a larger live scene with focus/close semantics | Candidate desktop and portrait viewer tests; verifier Escape/focus and no-overflow probe | Met |
| 320/393 portrait, 200% text, desktop, no nested scroll, 44px/navigation contracts remain intact | Candidate geometry and canonical command-deck, fixed-deck, navigation, root/PWA, and Pages lanes | Met |
| Existing persistence, offline shell, PWA, accounting, and simulation behavior remain intact | 1,187 unit tests, retained save/offline/PWA suites, Pages/offline 11/11, balance/build/audit | Met |
| Rule of Three seam review | Normal idle/processing, boundary paused/320/200%/reduced motion, lifecycle reload/offline/focus restoration | Met |

## Findings

No unresolved implementation findings.

## Unverified areas

WebKit, native VoiceOver/TalkBack, physical-device touch and performance,
battery/thermal measurements, hosted deployment, and the parked M7B
commercial gate remain outside the development profile under D-044.

## Residual risks

- The production bundle retains the existing Vite large-chunk advisory.
- The report accepts the exact candidate SHA for the development profile. It
  does not imply hosted deployment or closure of the parked M7B commercial
  gate.
