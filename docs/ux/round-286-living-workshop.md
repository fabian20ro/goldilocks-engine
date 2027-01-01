# Round 286 — Living Workshop

## Intent

Make the existing illustrated workshop feel occupied and responsive without
turning the Build hero into another HUD. The room remains the primary visual;
small, stage-specific cues communicate whether the real pipeline is idle,
queued, processing, paused, or returning a reward.

## Implemented

- Added a presentation-only `WorkshopLifeLayer` to the existing Build hero.
- Bound monitor pulse, existing hardware fan rotation, operator blink, hand
  motion, and reward flare to existing simulation and transient progress state.
- Replaced the initial percentage anchors with a source-artwork-registered SVG
  viewBox. Monitor contents, the operator blink, and articulated hand strokes
  now use the same `xMidYMid slice` fit as the 2172×724 scene image.
- Removed the detached overlay fan/lamp/typing dots. Fan rotation is owned by
  the existing `HardwareEvolutionIllustration` SVG hubs.
- Kept the original local anime artwork and existing hardware evolution intact;
  no whole-scene wobble or generic overlay panel was introduced.
- Anchored the cues separately for Bedroom, Expansion, Research, and Laboratory
  art so earned room transformations remain visible.
- Disabled new animation under reduced motion while retaining legible state
  styling and the reward response.
- Added a focused Playwright lane for state transitions, stage captures,
  320px/200% text bounds, reduced motion, a real settlement, immersive viewer,
  and a short rendered WebM animation preview.

## Visual evidence

Baseline captures from the accepted Round 285 visual-identity candidate:

- `output/playwright/round-286-living-workshop-before/bedroom-393.png`
- `output/playwright/round-286-living-workshop-before/processing-393.png`
- `output/playwright/round-286-living-workshop-before/large-320.png`

Round 286 captures:

- `output/playwright/round-286-living-workshop-after/idle-bedroom-393.png`
- `output/playwright/round-286-living-workshop-after/processing-bedroom-393.png`
- `output/playwright/round-286-living-workshop-after/processing-reduced-393.png`
- `output/playwright/round-286-living-workshop-after/expansion-393.png`
- `output/playwright/round-286-living-workshop-after/research-393.png`
- `output/playwright/round-286-living-workshop-after/laboratory-393.png`
- `output/playwright/round-286-living-workshop-after/expansion-1366.png`
- `output/playwright/round-286-living-workshop-after/idle-large-320.png`
- `output/playwright/round-286-living-workshop-after/reward-393.png`
- `output/playwright/round-286-living-workshop-after/immersive-processing-1366.png`
- `output/playwright/round-286-living-workshop-after/immersive-processing-393.png`
- `output/playwright/round-286-living-workshop-after/preview/*.webm`

The captures use deterministic browser emulation. The processing lane also
asserts the live CSS animations before taking its reduced-motion capture.

## Rule-of-Three evidence

1. Normal: hydrated established state renders idle cues; a queued job becomes
   processing after one real engine tick, enables registered monitor/hand
   animation, and rotates the existing hardware SVG fan hub.
2. Recovery/adversarial boundary: reduced motion disables every new animation;
   the life layer stays visible and bounded at 320px with explicit 200% text.
3. Lifecycle/cross-feature: a real settlement transition changes the Build
   layer to `reward`; stage fixtures independently render Expansion, Research,
   and Laboratory anchors; the existing artwork affordance opens the same live
   layer in a larger no-scroll viewer.

## Reproducible checks

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npx prettier --check .agent/DECISIONS.md .agent/HANDOFF.md \
  docs/ux/round-286-living-workshop.md src/ui/App.tsx src/ui/styles.css \
  tests/e2e/round-286-living-workshop.spec.ts
npm run typecheck
npm run lint
git diff --check
E2E_PORT=4288 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-286-living-workshop.spec.ts \
  --workers=1 --reporter=line
./scripts/verify --profile=development
```

The browser package is pinned in the repository and the browser cache is
repository-local/ignored. `./scripts/run` and Playwright use deterministic
loopback addresses and clean up their child server.
