# Verification Round 225 — earned world identity and scene inspection

Candidate SHA: `7403397cb696051542bbec5f0cda877595076f8d`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly, and the candidate worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status
  --json`, `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the
  verification catalog, the full `plan.md`, complete `.agent/DECISIONS.md`,
  the accepted Round 224 report, and the Round 225 candidate handoff.
- The checklist covers durable Bedroom, GPU Bench, Research Studio, and Local
  Laboratory identity, the continuous protagonist and computer anchors,
  earned-stage gating, shell material accents, optional full-scene inspection,
  bundled/offline assets, reduced motion, reload, focus return, portrait
  geometry, and retained navigation/save/economy contracts.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Playwright `1.61.1`.
- Playwright used the repository-local `.cache/ms-playwright` browsers and
  deterministic loopback ports. Local-process permission was required for
  browser servers and the canonical development lane. Processes were cleaned
  up after each lane.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status --json` | Candidate matched exactly, status parsed successfully, and the initial worktree was clean. |
| `npm run typecheck`; `npm run lint -- --max-warnings 0`; focused Prettier; `npx vitest run --coverage=false src/ui/workshopStage.test.ts` | Passed. TypeScript, lint, formatting, and 5 stage-selector tests passed. |
| `E2E_PORT=4285 ... tests/e2e/round-225-world-identity.spec.ts` | 3/3 passed. The sandboxed first launch could not bind a loopback port, so the same command was rerun with local-process permission. |
| `E2E_PORT=4286 ... tests/e2e/round-138-workshop-stages.spec.ts tests/e2e/round-136-visual-art.spec.ts tests/e2e/progression-disclosure.spec.ts` | 13/13 passed across earned stages, progression, visual art, reload, reduced motion, and 320/393 portrait lanes. |
| `E2E_PORT=4293 ... tests/e2e/verifier-round-225-world-adversarial.spec.ts` | 4/4 passed. This independently checked 320px/200% viewer bounds and focus return, normal portrait backdrop/Close paths, partial-state stage gating, data-URL art with no stage-art network requests, and offline reload. |
| `./scripts/verify --profile=development` | Catalog, setup, format, lint, typecheck, 1,011 unit tests, all deterministic balances, build, and production audit passed. Root browser ran 550 tests with 549 passing and one retained Hype/Fear locked-recognition assertion failing in the full sequence. |
| `E2E_PORT=4294 ... tests/e2e/hype-fear.spec.ts`; `E2E_PORT=4295 ... --grep 'locked recognition'` | The full three-test Hype/Fear file reproduced the retained lifecycle failure, while the isolated locked-recognition test passed 1/1. The candidate changes do not touch `WorldView`, Hype/Fear state, or its test. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages -- --reporter=line` | Pages/offline lane passed 2/2. |
| `git diff --check` | Passed before report authoring. |

The one retained Hype/Fear failure is an existing cross-test lifecycle seam.
It passes in isolation, and the candidate changes are confined to scene assets,
`App.tsx` viewer wiring, world-stage CSS, and world-identity tests. It does not
involve the changed visual-world seam or alter the Hype/Fear state predicate.

## Requirement matrix

| Applicable requirement | Evidence | Result |
| --- | --- | --- |
| Bedroom, GPU Bench, Research Studio, and Local Laboratory are distinct earned scenes | Independent asset inspection, Round 225 stage lane, and 13 retained stage/progression tests | Met. |
| Same protagonist and original computer remain visible while equipment, scale, and lighting evolve | Direct inspection of all four bundled panoramas and art-only viewer captures | Met. |
| Stage selection follows durable progress and does not reveal a future scene from partial state | `workshopStage.test.ts` and independent partial/malformed state reload probe | Met. |
| Stage identity carries restrained shell accents without new routes, commands, economy, or save fields | Candidate diff inspection, typecheck/unit suite, root browser lane, and Pages/offline lane | Met. |
| Arrival and ambient motion are presentation-only and stop under reduced motion | Candidate stage lane, 320px/200% reduced-motion probe, and computed animation assertions | Met. |
| Full-scene inspection is optional, readable, keyboard/touch closable, and restores focus | Independent viewer probe at 320px large text plus implementation lane at normal portrait | Met. |
| Art remains bundled and available after reload/offline startup | Data-URL assertion, no `workshop-stage` network requests, offline reload probe, and Pages/offline 2/2 | Met. |
| Existing navigation, fixed-deck, save, economy, pipeline, and recovery contracts remain intact | 1,011 unit tests, all balances, 549/550 root tests with the unrelated retained Hype/Fear lifecycle failure isolated, and retained 13-test visual/progression lane | Met. |
| Parked M7B WebKit/native/performance/commercial gate | Development profile keeps this parked under D-044 | Unverified by design. |

## Rule-of-Three evidence

1. **Normal:** Fresh Bedroom, earned GPU Bench, active Research Studio, and
   unlocked Local Laboratory each render distinct bundled art, shell accent,
   stage label, and continuous workstation anchor. The viewer opens and closes
   normally.
2. **Boundary:** A partial or malformed state stays in Bedroom instead of
   leaking a later scene. A 320px/200% reduced-motion Lab viewer remains within
   the viewport, keeps its 44px Close control, and has no document overflow.
3. **Lifecycle/cross-feature:** Reload and offline resume preserve the earned
   scene. Backdrop, Escape, Close, and focus-return paths close the viewer. The
   full retained visual/progression lane preserves the fixed navigation and
   stage transitions.

## Findings

No unresolved candidate defects.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked full-release
  M7B gate remain outside the development profile under D-044.

## Residual risks

- The existing large Vite chunk advisory remains non-blocking.
- The full canonical browser invocation had one retained Hype/Fear
  locked-recognition assertion fail after its sibling tests. The isolated test
  passed, and the failure is unrelated to the candidate's world-identity files.
