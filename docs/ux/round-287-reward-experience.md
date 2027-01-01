# Round 287 — Reward Experience and urgent Upgrades recovery

## Outcome

Reward moments now read as a physical response from the existing workshop and
the real resource rail. Successful cash flies toward the Money HUD, the Money
cell pulses, major milestones/unlocks use original inline illustrations, and
consecutive successful deliveries get a visual-only chain cue. Failed
settlements reset the chain; no reward animation changes simulation accounting
or implies a cash multiplier.

Upgrade feedback distinguishes purchase from equip/activation/removal and
shows the immediate truthful performance delta. The Living Workshop remains
visible behind the response.

The urgent Upgrades seam is repaired as one input/layout contract:

- Auto Upgrades is a bounded modal drawer at 320/393/490px and 200% text. It
  focuses an opaque integrated Close control, returns focus, closes on Escape,
  renders a backdrop, and consumes an outside tap before any underlying
  control can activate. Rules and Info remain reachable as separate native
  disclosures inside the drawer.
- A ready Personal Goal exposes `Buy Adaptive Context · $8.00` from Goal. The
  existing engine BUY command deducts exactly $8.00; it does not auto-equip.
- The challenge medal notification has a 44px Hide action and five-second
  auto-dismiss. The resolved opportunity receipt is a compact illustrated
  44px beacon with an accessible dismiss action and the same timed expiry,
  including a restored receipt. Both consume their own gesture and do not pass
  through; a simultaneous medal/receipt layout keeps Hide uncovered.
- The 320px reward card clips intrinsic milestone widths without horizontal
  overflow. The post-onboarding funding shortcut keeps Pause/Clear above the
  fixed navigation in the adjacent verifier boundary.

## Evidence

Focused lane:

```sh
E2E_PORT=4174 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-287-reward-experience.spec.ts \
  --workers=1 --reporter=line
```

Result: **11/11 passed**. The lane covers Auto geometry/focus/outside guard at
320/393/490, 200% text, exact Adaptive Context purchase, before/after captures,
Rules/Info reachability, a real fresh settlement with cash-to-HUD capture,
manual medal/receipt dismissal, combined non-overlap, restored five-second
auto-dismiss, and post-expiry Info activation.

Focused regression matrix: **40/40 passed** across Round 139 progress
feedback, Round 146 goals, Round 183 Auto Upgrades, Round 220 rewards, Round
285 visual identity, Round 220/223 adversarial boundaries, and this Round 287
lane. The affected verifier-only rerun is **7/7 passed**.

Captured screenshots (generated, ignored visual artifacts):

- `output/playwright/round-287-urgent/auto-320.png`
- `output/playwright/round-287-urgent/auto-393.png`
- `output/playwright/round-287-urgent/auto-490.png`
- `output/playwright/round-287-urgent/auto-rules-open.png`
- `output/playwright/round-287-urgent/auto-info-open.png`
- `output/playwright/round-287-urgent/goal-adaptive-context-ready.png`
- `output/playwright/round-287-urgent/goal-adaptive-context-purchased.png`
- `output/playwright/round-287-urgent/reward-settlement.png`
- `output/playwright/round-287-urgent/medal-before.png`
- `output/playwright/round-287-urgent/medal-after.png`
- `output/playwright/round-287-urgent/opportunity-before.png`
- `output/playwright/round-287-urgent/opportunity-after.png`
- `output/playwright/round-287-urgent/combined-before.png`
- `output/playwright/round-287-urgent/combined-timed-before.png`
- `output/playwright/round-287-urgent/combined-timed-after.png`

Short rendered Playwright WebM: `output/playwright/round-287-urgent/video/reward-experience.webm`.

## Verification commands

```sh
npx prettier --check .agent/DECISIONS.md \
  docs/ux/round-287-reward-experience.md src/ui/App.tsx \
  src/ui/commandDeck.tsx src/ui/progressFeedback.test.ts \
  src/ui/progressFeedback.ts src/ui/styles.css \
  tests/e2e/round-287-reward-experience.spec.ts
npm run typecheck
npm run lint
git diff --check
npm exec -- vitest run --coverage=false \
  src/ui/progressFeedback.test.ts src/ui/pipelineExperience.test.ts \
  src/ui/personalGoals.test.ts src/ui/investmentFocus.test.ts
```

The focused unit lane is **19/19 passed** across progress feedback, pipeline
experience, personal goals, and investment focus. The single canonical
development gate reached unit (168 files/1,188 tests), all balances, build,
audit, and root-browser setup but stopped at **842/844** on two pre-repair
narrow-layout failures in immutable Round 220/223 verifier tests. The repaired
affected lane is 7/7 and the full focused matrix is 40/40; no second canonical
gate was run in this Implementer turn. Independent verification and
publication remain pending.

## Boundaries

No engine/economy/Worker/schema/navigation/PWA changes. Existing loss,
operating-cost, rapid/batched event, reload/offline, reduced-motion,
accessibility, and focus contracts remain authoritative. UI receipts are local
presentation state; dismissing one does not erase durable opportunity/challenge
history.
