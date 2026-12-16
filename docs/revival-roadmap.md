# Revival roadmap

Status: early market-rhythm and compact command-surface slices implemented in
the current candidate.

## Product direction

Keep the existing local-AI laboratory simulation, then make its decisions feel
closer to the games that shaped the project. The working blend is idle
momentum from Trimps and Clicker Heroes, economic route choice from Railroad
Tycoon and Caesar 3, long-horizon ownership from Microsoft Freelancer, and
small bursts of readable action from Hearthstone and Beat Saber.

The design target is simple to start and difficult to optimize. Every new
system must produce a visible choice, a measurable consequence, and a
recoverable next step.

## Sequence

1. **Restore decision cadence.** After the first paid module, keep two existing
   investments visible as competing goals. Show live funding progress, cost,
   and the real constraint of each route. This slice is now implemented as the
   persistent Upgrades focus and Build objective.
2. **Make the early routes earn their place.** Use deterministic balance
   scenarios to compare immediate reliable income, compute-heavy work, and
   expansion funding. Keep failures recoverable and ensure batching the safe
   starter job is not the only sensible first session. The current slice adds
   two explicit Jobs actions after onboarding: a three-task Cash sprint and a
   three-task Market rotation. Both use the normal queue and quote locking. The
   sprint pays more immediate cash when the route behaves, while rotation
   finishes the same twelve-task balance scenario faster, earns more reputation,
   and preserves at least one valuable market after one route saturates.
3. **Strengthen the operating rhythm.** Add concise recognition at meaningful
   completions, clearer reasons to change workload or topology, and better
   idle/offline handoffs. Preserve exact accounting and player-authored policy.
4. **Give the laboratory a reason to return.** Use the existing research,
   hype/fear, and laboratory systems to create short-term experiments inside a
   longer arc. Avoid adding destinations until the current command deck has a
   clear decision at each stop.
5. **Polish after the loop works.** Revisit density, visual hierarchy, motion,
   performance, accessibility, and content pacing with portrait browser checks
   at 320px and 393px. The first command-surface slice now keeps Build and
   onboarding Jobs actions above the fixed navigation, moves the Build module
   catalogue into a fixed drawer, and presents pipeline/market choices as
   horizontal touch rails. Research, Laboratory, World, Inspect, Career, and
   Upgrades expose their complete secondary surfaces through explicit pages;
   Jobs exposes its onboarding comparison through a fixed paged overlay.

## Guardrails

- No schema bump for the focus choice. It is an independent UI preference and
  cannot mutate the simulation save.
- No auto-buy, auto-equip, auto-queue, hidden reward, or new currency.
- Existing commands, quote locking, ledger accounting, offline policy, and
  save recovery remain authoritative.
- Commercial M7B evidence remains a separate infrastructure-bound gate.

## Next acceptance slice

The next product slice should add a small recognition handoff after a completed
plan, then make the idle/offline return explain what changed and what the next
choice is. The current candidate has already exercised the no-seed loop through
the first module, GPU focus, a real three-task plan, deliberate failure,
recovery, and reload; the seeded browser lane covers both GPU and workstation
capital follow-through. Keep queue identities, quote locking, exact
accounting, failure recovery, and explicit player confirmation as regression
boundaries.
Human playtest ratings remain diagnostic input, not a release gate.

Round 133 closes the presentation half of this handoff: the Jobs settlement and
Career offline report keep engine-owned gross/cost/net/stop values visible with
one player-directed next choice, while destination explanations move behind a
single header ⓘ surface. An explicitly dispatched plan gets a session-local
completion handoff from its exact settlement events; after reload, no dispatch
grouping is inferred where the save does not retain a plan identity, and
task-level settlement remains the truthful record. Jobs now keeps only Cost,
Net, and Delivery in its live strip; when the player is already on Jobs, the
first-session guide collapses to a CTA step cue instead of repeating the same
route and handoff text. Help/settings is a quiet ⚙ disclosure beside the
contextual info action.

Round 134 closes the remaining fixed-deck boundary at enlarged text: Jobs'
selected workload, live metrics, and Queue/Pause/Clear actions stay above the
bottom navigation at 320×693 and 393×742 without vertical page scroll. The
Upgrades details summary and action retain separate 44px hit areas; persistent
recovery notices no longer cover the header info action; closed settings prose
does not enter hit testing. The Jobs CTA keeps one readable `Queue starter`
direction without a duplicate Step 1 badge, and the 393px Build/Jobs/Info/
Upgrades/outcome atlas is refreshed under `output/playwright/round-134/`.
At default text after the first starter settles, the accounting summary now
ends before the comparison action and the complete Queue/Pause/Clear rail stays
above navigation with hit-test evidence; the large-text settlement fallback
remains scrollable for exact partial-payment recovery copy.

Round 135 makes that boundary structural for the onboarding Jobs variant rather
than relying on clipping. The shell now budgets its header and active content
rows explicitly, while the workload panel reserves measured space for the
selected route, live Cost/Net/Delivery values, settlement outcome, comparison,
and the complete Queue/Pause/Clear rail. Normal and 200% text use separate
320×693 and 393×742 budgets; the native accounting disclosure and comparison
surface keep exact details discoverable, while the primary card compresses
repeated run-total prose into one compact live-number row. Success,
partial-payment, failure/recovery, touch,
reload, and fixed-navigation hit tests remain regression boundaries. The
Build/Jobs/Info/Upgrades/outcome atlas is refreshed under
`output/playwright/round-135/`.

Round 136 changes presentation art without changing the loop: platform emoji
tokens now render as one local semantic SVG vocabulary, and Build/Quick Start
share an original inline cel-shaded night-workshop scene. The artwork carries
the room/workstation read while live phase, progress, bottleneck, telemetry,
and the contextual ⓘ route retain the game's exact state and explanations.

Round 136's visual refinement keeps that art-first hierarchy truthful during
live work: the hero distinguishes an active `RUNNING` task from queued work,
and labels its compact meter as runtime, queue, or installed path. Filled
colored module pictograms now repeat in the pipeline, drawer, and store;
directional chevrons plus the highlighted bottleneck make the flow legible at a
glance. Jobs workload and Upgrades cards use item-sized pictograms, while the
narrow Build card keeps its equipment state inside the measured row. No
simulation, queue, ledger, or persistence behavior changes.
