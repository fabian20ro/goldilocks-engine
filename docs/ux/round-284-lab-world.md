# Round 284 · Lab and World visual simplification

## Scope

Presentation-only pass for the existing Laboratory and World destinations.
Simulation commands, balances, persistence, navigation, Worker authority, and
the existing Details/Info routes remain unchanged.

## Before and after

Baseline captures were taken from the accepted Round 283 surface atlas before
the edits:

- Lab 393px: `output/playwright/round-284-lab-world-before/laboratory-393.png`
- World 393px: `output/playwright/round-284-lab-world-before/world-393.png`

Final atlas captures:

- Lab locked 393px: `output/playwright/round-284-lab-world-after/fresh-393x742-normal-laboratory.png`
- World locked 393px: `output/playwright/round-284-lab-world-after/fresh-393x742-normal-world.png`
- Lab progressed 393px: `output/playwright/round-284-lab-world-after/progressed-393x742-normal-laboratory.png`
- World progressed 393px: `output/playwright/round-284-lab-world-after/progressed-393x742-normal-world.png`
- Lab unlocked and active 393px: `output/playwright/round-284-lab-world-after/laboratory-live-393x742-normal-laboratory.png`
- Lab unlocked and active 320px at 200% text: `output/playwright/round-284-lab-world-after/laboratory-live-320x693-large-laboratory.png`
- Lab unlocked and active desktop: `output/playwright/round-284-lab-world-after/laboratory-live-1366x768-normal-laboratory.png`
- Lab locked 320px at 200% text: `output/playwright/round-284-lab-world-after/fresh-320x693-large-laboratory.png`
- World locked 320px at 200% text: `output/playwright/round-284-lab-world-after/fresh-320x693-large-world.png`
- Lab desktop: `output/playwright/round-284-lab-world-after/fresh-1366x768-normal-laboratory.png`
- World desktop: `output/playwright/round-284-lab-world-after/fresh-1366x768-normal-world.png`

## Implemented

- Laboratory lock state is a four-item live checklist with completion marks,
  current progress, and one next requirement.
- Unlocked Laboratory first read is a compact scenario, reproducibility,
  capacity, reserve, and load-risk board. The visual audit includes an active
  reproducibility run with a booked reserve.
- World lock state is a three-signal First Recognition board with explicit OR
  semantics and one next signal.
- Recognized World first read is a compact Attention, expectation debt, fear,
  and next-signal board.
- Lab and World editorial summaries use shorter live values while retaining the
  required current state, consequence, cost/risk, and next action fields.
- Large-text portrait layouts use compact fixed grids so all required facts fit
  the existing no-document-scroll deck.

## Checks

- `npm run typecheck` passed.
- `npm run lint -- --no-warn-ignored` passed.
- `npx vitest run --coverage=false src/ui/editorial.test.ts` passed, 3/3.
- `npx playwright test tests/e2e/command-deck.spec.ts tests/e2e/laboratory.spec.ts tests/e2e/hype-fear.spec.ts --workers=1` passed in the final isolated lanes, with one order-sensitive Hype/Fear locked fixture rerun isolated and passing.
- `npx playwright test tests/e2e/round-123-surface-sweep.spec.ts --workers=1` passed, 7/7, including 320/393 and 200% text.
- `npx playwright test tests/e2e/round-284-lab-world.spec.ts --workers=1` passed, 3/3.
- `UX_AUDIT_OUTPUT=output/playwright/round-284-lab-world-after npm run audit:ux` passed, 468 captures across all destinations, fresh/progressed/active-Lab states, and viewports.

## Rule of Three

- Normal: locked and progressed Lab/World boards show live engine values, while
  the active-Lab fixture shows a running lane, booked reserve, and load risk;
  existing actions and routes remain intact.
- Boundary: 320px and 200% text keep all checklist values, summaries, controls,
  and the bottom navigation inside the fixed deck.
- Lifecycle: existing reload, offline, reduced-motion, touch, and keyboard
  lanes remain covered by the retained Lab/World and surface-sweep suites.

## Known limitations

The parked D-044 commercial lanes for WebKit, native VoiceOver/TalkBack,
physical devices, battery, and thermal measurement remain outside this
development candidate.
