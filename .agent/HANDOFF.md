# Current candidate handoff — Round 287 Reward Experience

Implementation base `06782c715bed6546592157379d410e259481ee6c`.
Candidate SHA is assigned by the final semantic commit. Independent
verification and publication remain pending.

## Implemented behavior summary

- Added presentation-only reward feedback: settlement cash visibly flies to the
  real Money HUD, the Money cell pulses, major milestone/unlock moments use
  original inline SVG art, and consecutive successful deliveries get a visual
  chain cue. A failure resets the chain. No cash multiplier, ledger write,
  economy rule, or hydrated-save replay was introduced.
- Added truthful upgrade celebration: purchase, equip/placement, activation,
  removal, and other upgrade transitions have distinct equipment response and
  immediate before/after delta presentation. Purchase and equipment state stay
  separate.
- Kept the Living Workshop visible and state-bound behind reward feedback;
  reduced motion (OS and in-app) freezes new animation while leaving the
  recognition state visible.
- Repaired the urgent Upgrades seam. Auto Upgrades is a bounded modal drawer
  with an opaque integrated Close control, backdrop, close focus, Escape/focus
  return, and capture-phase outside pointer/click consumption. Rules and Info
  remain reachable as separate disclosures. A ready personal goal exposes an
  explicit engine BUY action for Adaptive Context; exact `$8.00` spend leaves
  `$0.475` from `$8.475` and does not auto-equip. The challenge medal
  notification and resolved-opportunity receipt each have a local 44px
  dismissal action, five-second auto-dismiss, and consumed input; the receipt
  is a compact right-side beacon and cannot pass input through. A combined
  medal/receipt layout leaves Hide reachable.
- Repaired adjacent narrow fixed-deck seams found by the canonical boundary:
  reward milestone cards no longer expose intrinsic 6px horizontal overflow,
  and the post-onboarding funding shortcut hides its dashboard band so
  Pause/Clear remain above the fixed rail at raw 320px. This is presentation
  only; no economy command or accounting rule changed.
- Added focused unit/E2E evidence, a real fresh settlement capture, and a
  short rendered WebM preview.

## Plan requirements covered

- Reward Experience: visible cash travel, truthful upgrade impact, original
  major unlock art, visual-only success chain, and quiet non-blocking notices.
- Responsive/mobile UX: Auto drawer and goal CTA at 320/393/490 CSS pixels,
  enlarged text, no horizontal overflow, no gameplay scroll owner, 44px
  controls, focus/keyboard/touch dismissal, and outside-hit protection.
- Existing accounting/loss, rapid/batched event, reload/offline persistence,
  PWA, reduced-motion, accessibility, and Living Workshop contracts remain
  regression boundaries. No new command, schema, destination, Worker, or
  economy rule.

## Verifier findings resolved

- No unresolved immutable findings at round start. The user-steered urgent
  Auto/goal/receipt defects are covered by this candidate's focused lane.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npx prettier --check .agent/DECISIONS.md .agent/HANDOFF.md \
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
E2E_PORT=4174 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- tests/e2e/round-287-reward-experience.spec.ts \
  --workers=1 --reporter=line
./scripts/verify --profile=development
```

Playwright uses the pinned package and ignored repository-local
`.cache/ms-playwright`; the suite starts and cleans its deterministic loopback
server. Visual artifacts are under
`output/playwright/round-287-urgent/` (ignored). The rendered preview is
`output/playwright/round-287-urgent/video/reward-experience.webm`.

## Focused evidence

- Round 287 lane: **11/11 passed**. Auto drawer geometry/focus/outside guard at
  320/393/490, 200% text, exact goal purchase, before/after captures,
  Rules/Info reachability, a real fresh settlement with cash-to-HUD capture,
  manual and timed medal/receipt dismissal, combined non-overlap, and
  post-expiry Info activation.
- Focused regression matrix: **40/40 passed** across Round 139 progress,
  Round 146 goals, Round 183 Auto Upgrades, Round 220 rewards, Round 285
  visual identity, Round 220/223 verifier boundaries, and Round 287.
- Affected verifier-only rerun: **7/7 passed** after the canonical gate exposed
  reward overflow and fixed-deck failures.
- Focused unit lane: **19/19 passed** across progress feedback, pipeline
  experience, personal goals, and investment focus; the added reward-chain
  boundary test covers success, failure reset, and null/lifecycle input.
- `npm run typecheck`, `npm run lint`, `git diff --check`, and focused
  formatting pass after the final executable edits.

## Important architectural decisions

- Reward chain, cash-flight, toast art, Money pulse, and workshop response are
  transient presenters derived from `SimulationState` plus the current
  `ProgressTransition`; they dispatch no commands and cannot replay from a
  hydrated save.
- `ItemDetailsDisclosure` gained an opt-in `modal` contract. Only Auto Upgrades
  uses it; existing inline details remain inline. The modal uses the shared
  focus scope plus capture listeners that consume outside pointer/click input.
- Personal Goal uses one typed command mapping to existing BUY_MODULE,
  BUY_HARDWARE, or BUY_EXPANSION commands. Exact accounting remains in the
  engine, so the CTA cannot invent spend or auto-equip state.
- Opportunity and challenge receipts are local dismissal state. Dismissing a
  notification hides presentation only; durable opportunity/challenge history
  remains unchanged.

## Known limitations and risks

- Independent Verifier owns acceptance and publication. This handoff does not
  issue PASS.
- WebKit, native VoiceOver/TalkBack, physical-device performance, battery, and
  the parked M7B commercial gate remain unavailable/outside development scope.
- The existing Vite large-chunk advisory remains informational.

## Checks not run, with reasons

- Canonical `./scripts/verify --profile=development` was run once before the
  final narrow-layout repair. Setup, format, lint, typecheck, unit
  **1,188/1,188**, all balance lanes, build, and production audit passed; root
  browser reached **842/844** and stopped on two pre-repair failures in
  immutable `verifier-round-220-adversarial` (6px reward overflow) and
  `verifier-round-223-adversarial` (Pause/Clear below the 320px rail). The
  repaired 7/7 affected lane and 40/40 focused matrix pass afterward. No
  second canonical gate was run in this Implementer turn; independent
  verification should run the canonical gate on the committed candidate.
- WebKit/native/performance lanes remain parked or unavailable under D-044.
- No physical-device animation/battery measurement was run; browser evidence
  covers responsive bounds, focus, reduced motion, and touch/click recovery.

# Retained handoff archive — Round 284 Lab/World visual simplification

Current implementation base `12d635b0bbdf8c1d1324a4a5d04083d40312ab06`.
The complete Round 284 handoff appears at the end of this retained handoff
archive. Candidate SHA is assigned by the final semantic commit. Independent
verification and publication remain pending.

Round 284 scope is Lab and World presentation only. It adds state-derived Lab
unlock/live boards, World recognition/pressure boards, concise editorial values,
320/393 and 200% fixed-deck CSS, focused E2E coverage, and the final visual
atlas under `output/playwright/round-284-lab-world-after/`. The final atlas
includes a three-state active-Lab fixture with a booked reserve and load-risk
board.

# Retained handoff archive — Round 283 Stats/Research fixed-deck repair

Implementation base: `c6daad4f239a9e223f3cade816c991ff0f6c57de`.
Candidate SHA: assigned by the final semantic commit and returned separately.
Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Resolved `V-282-001`: moved `Open instrument gauges` before the exact Metrics
  comparison so the 44px disclosure summary remains visible and hit-testable;
  gauge contents remain behind the existing Details surface.
- Resolved `V-282-002`: made the Inspect priority rail compact and conditional
  through the shared `SurfacePager` header. It remains visible on the first
  four lightweight Inspect pages, while dense Build Lab/challenge pages retain
  their original fixed-deck content budget. Normal rail height: 28px; large
  text rail height: 44px.
- Removed the repeated Research `Blocker` cell when its text exactly matches
  the actionable `Next` guidance in the no-goal state. Guidance remains once.
- Added a Round 282 lane assertion for the dense-page rail omission and the
  no-goal single-copy state; refreshed Metrics/no-goal captures.

## Plan requirements covered

- D-212/D-213 Stats and Research evidence-first presentation remains live and
  state-derived; exact Metrics/Build Lab routes and commands remain intact.
- D-045 fixed-deck/no-gameplay-scroll contract restored at 320/393 and normal/
  200% text; 44px interactive controls remain unchanged.
- Existing Research lock/open, reload, focus, reduced-motion, PWA, save,
  economy, Worker, navigation order, and schema behavior untouched.

## Verifier findings resolved

- `V-282-001` — instrument-gauge disclosure clipping/covered hit target.
- `V-282-002` — Inspect header rail clipping Build Lab benchmark result rows.
- Connected no-goal Research duplicate blocker/Next copy removed.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npx prettier --check .agent/DECISIONS.md .agent/HANDOFF.md \
  docs/ux/round-282-stats-research.md src/ui/App.tsx src/ui/ResearchView.tsx \
  src/ui/commandDeck.tsx src/ui/styles.css \
  tests/e2e/round-282-stats-research.spec.ts
npm run typecheck
npm run lint
git diff --check
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/round-282-stats-research.spec.ts --workers=1 --reporter=line
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/research.spec.ts --workers=1 --reporter=line
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/command-deck.spec.ts tests/e2e/round-123-surface-sweep.spec.ts \
  tests/e2e/verifier-round-126-hit-testing.spec.ts \
  tests/e2e/verifier-round-128-independent.spec.ts \
  tests/e2e/round-243-build-optimization.spec.ts --workers=1 --reporter=line
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages \
  -- --workers=1 --reporter=line
./scripts/verify --profile=development
```

Playwright uses the pinned package and ignored repository-local
`.cache/ms-playwright`; startup and browser lanes use deterministic loopback
servers. Fresh capture/report paths remain under
`output/playwright/round-282-stats-research-after/` and
`docs/ux/round-282-stats-research.md`.

## Focused evidence

- Fixed-deck/command-deck/Build Lab regression set: **15/15 passed**.
- Round 282 Stats/Research lane: **2/2 passed** (including no-goal and
  conditional rail assertions).
- Existing Research lane: **3/3 passed**.
- Pages/offline/fallback lane: **11/11 passed**.
- Typecheck, lint, Prettier, and `git diff --check`: passed.
- Canonical development gate: setup, format, lint, typecheck, unit
  **1,187/1,187**, balance, build, and audit passed; root browser **800/803**.
  The two command-deck failures were from the intermediate rail relocation and
  are covered by the final 15/15 focused rerun. The remaining Hype/Fear failure
  is order-sensitive and passed in isolation. No second canonical gate was run
  after this scoped layout-only adjustment.

## Important architectural decisions

- `SurfacePager` supports an optional `headerActionMaxPage`; Inspect uses it to
  preserve the diagnostic rail where it helps first-read decisions without
  shrinking dense legacy surfaces. No navigation or simulation state changes.
- The gauge disclosure moved only in DOM order; exact accounting values and
  Details semantics remain unchanged.
- No-goal Research uses equality of the derived blocker/action strings as the
  narrow deduplication condition; distinct blockers still render normally.

## Known limitations and risks

- Independent Verifier owns acceptance and publication; this handoff does not
  issue PASS.
- WebKit, native VoiceOver/TalkBack, physical-device performance, and parked
  M7B commercial evidence remain unavailable/outside the development profile.
- The existing Vite chunk-size advisory remains informational.

## Checks not run, with reasons

- No second `./scripts/verify --profile=development` after the final compact
  rail selector/height adjustment: protocol limits the implementer to one
  canonical gate; focused 15/15, Stats/Research 2/2, Research 3/3, and Pages
  11/11 cover the final delta.
- WebKit/native/performance lanes remain parked or unavailable under D-044.

# Candidate handoff — Round 282 Stats and Research visual simplification

Implementation base: `f01a5637cb21407ed6f138c30326691766cc6a10`.
Candidate SHA: assigned by the final semantic commit and returned separately.
Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Added a scoped Inspect/Stats signal board with live predicted-versus-observed
  bars, exact values, divergence, baseline/no-baseline state, dominant
  constraint, evidence gap, and latest causal evidence.
- Added a scoped Research/R&D frontier snapshot with recognition state,
  question, team, goal, compute allocation, active progress/remaining time,
  estimate, blocker, and cost/risk before commitment.
- Added compact State/Time/Cash/Uncertainty project signals and a pre-commit
  risk note while retaining the existing project prose, requirements, actions,
  Details, and pager routes.
- Restored contextual Info focus to its trigger after Close/Escape.
- Repaired `scripts/audit-ux.mjs`: the audit now uses accessible `Research`,
  asserts exactly one nav button, verifies active `aria-current`, waits for the
  expected destination content, and fails instead of silently capturing the
  previous page.
- Added `tests/e2e/round-282-stats-research.spec.ts` for baseline/no-data,
  Info keyboard focus, reload persistence, locked Research, active Research,
  cost/risk, 320px, 200% text, and overflow.

## Follow-up simplification pass

- Removed duplicate Inspect decision cards and the repeated lower evidence row
  from the first panel. The compact priority index now carries the real
  bottleneck, throughput baseline delta, latest cause, and evidence gap; the
  quality board owns predicted/observed values once. Exact editorial copy is
  on Baseline comparison, and memory/thermal/evidence gauges are behind
  `Open instrument gauges`.
- Changed the quality chart to a fixed `0–100 pts` scale with signed
  `Observed − predicted` direction, unit-bearing values, and unchanged
  `NO DATA`/no-baseline states.
- Replaced the locked Research hero's duplicate LockedState + snapshot groups
  with one `Unlock progress` card. Recognized Research leads with the full
  `Context Reconstruction` project name, visual team slots, one blocker, one
  next action, and `Committed`/`Start cost` labels. Active project cards say
  `Running` with committed spend; `Before start` is reserved for unstarted
  projects.
- Moved the long Research frontier/recognition explanation into contextual
  Info; the hero now starts directly with the unlock or frontier state card.
- Shortened visible Research pager labels while retaining existing accessible
  `Research section N` tab names and commands. Added fresh baseline, locked,
  active, 320px, 393px, and 200% screenshots to the Round 282 lane.

## Plan requirements covered

- Visual Simplification — Stats and Research only; presentation-only change.
- Predicted/observed comparison, baseline, bottleneck/evidence/gap, chart
  no-data state, project/team/progress/remaining-time/requirements/blockers,
  and cost/risk-before-action are all visible from live state. Active studies
  show already-committed spend rather than a pre-commit warning.
- Existing commands, economy, ledger, Worker, navigation order, save schema,
  PWA behavior, exact values, uncertainty, Details, and accessibility labels
  remain unchanged.
- Fixed-deck/no-gameplay-scroll, 44px targets, navy/amber palette, original
  SVG vocabulary, reduced motion and responsive contracts are preserved.

## Verifier findings resolved

- No unresolved immutable verifier findings were present at round start.
- Corrected the audit's stable navigation seam that previously treated the
  missing visible `R&D` name as success and captured Inspect twice.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npx prettier --check src/ui/App.tsx src/ui/ResearchView.tsx src/ui/styles.css scripts/audit-ux.mjs tests/e2e/round-282-stats-research.spec.ts
npm run typecheck
npm run lint
git diff --check
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-282-stats-research.spec.ts --workers=1
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/research.spec.ts --workers=1
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/command-deck.spec.ts --workers=1
UX_AUDIT_OUTPUT=output/playwright/round-282-stats-research-after npm run audit:ux
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages
./scripts/verify --profile=development
```

Playwright uses the pinned package and ignored repository-local
`.cache/ms-playwright`. `./scripts/run`, E2E, Pages and the audit use
deterministic loopback startup; the audit itself expects the loopback server to
already be running. UX report: `docs/ux/round-282-stats-research.md`.

## Focused evidence

- New Stats/Research lane: **2/2 passed**.
- Existing Research lane: **3/3 passed**.
- Existing command-deck lane: **11/11 passed**.
- Pages/offline/fallback lane: **11/11 passed** (including the final
  post-follow-up run).
- Typecheck, lint, Prettier, and `git diff --check`: passed.
- Follow-up focused lane after the simplification pass: **2/2 passed**.
- Follow-up command-deck regression after moving the rail/disclosure:
  **11/11 passed**, including 200% text.
- Repaired full UX audit: **312 screenshots**, all eight destinations checked
  through button count, active destination and expected content; genuine before
  and after atlases are under `output/playwright/round-282-stats-research-*`,
  including locked and active Research captures.

## Important architectural decisions

- Presentation is destination-scoped. The new visual summaries read live
  engine/catalog state and do not dispatch, persist, navigate, or invent data.
- Existing exact accounting and long-form explanation routes remain the source
  of truth. The first page carries only the decision signal and a concise
  blocker; secondary details remain in the pager and Details surfaces.
- The Info modal now receives the existing trigger ref so its modal focus scope
  restores keyboard focus without changing navigation or simulation state.

## Known limitations and risks

- Independent Verifier owns acceptance and publication; this handoff does not
  issue PASS.
- WebKit, native assistive technology, physical-device performance, and the
  parked M7B commercial lane remain outside this candidate.
- The existing Vite chunk-size advisory remains informational.
- Fresh follow-up screenshots are in
  `output/playwright/round-282-stats-research-after/`: `inspect-baseline-393`,
  `inspect-large-320`, `locked-research-320`, `active-research-320`, and
  `active-research-large-320`.

## Checks not run, with reasons

- `./scripts/verify --profile=development` was not run because the Orchestrator
  reserved the single canonical gate for independent verification. Pages was
  run and passed on the base candidate; this follow-up changed only scoped
  Stats/Research presentation and its focused browser lane.
- WebKit/native/performance lanes were not run because they are parked or
  unavailable M7B evidence under D-044.

# Candidate handoff — Round 281 fixed Career Rival deck

Implementation base: `1d55c6bb7e90ddfb395aec00c6643cf82da9f3ca`.
Candidate SHA: assigned by the final semantic commit and returned separately.
Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Resolved `V-280-001`: the narrow Rival Duels page now reserves a 307px shell
  offset, keeping all ten Career pages inside the fixed deck at 320×693 and
  393×742 with normal and explicit 32px text.
- Kept CAST as a real 44px header target above the section-tab rail; no page or
  document scroll owner was added.
- Compact only non-action spacing in the normal-scale Ivo editor and What If
  analysis. Large-text duel results use a smaller result inset. Narrow Rival
  headings stay single-line, Mara replay detail is bounded, and the large-text
  history row is compacted without removing its record action. All editor,
  analysis, replay, revenge, and Mara policy controls retain their 44px target
  contract and existing accessible names/economics.
- Added `tests/e2e/round-281-career-geometry.spec.ts`: all ten Career pages,
  CAST/tab separation, fixed-deck overflow, and Career SVG containment at both
  portrait widths and text scales.

## Plan requirements covered

- Visual Simplification — Career + Upgrades only; no simulation/economy,
  accounting, navigation, schema, or cross-destination behavior changes.
- Career: fixed portrait deck, CAST/tabs separation, readable route art, and
  Rival Duel/Ivo/Mara actions above the bottom rail.
- Existing Upgrades visual contract remains untouched; Round 279/280 retained
  visual and interaction lanes stay green.

## Verifier findings resolved

- `V-280-001` — Career 44px header caused 18px overflow on later pager pages;
  exact Round 280 header-repair probe passes on this candidate.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npx prettier --check src/ui/styles.css tests/e2e/round-281-career-geometry.spec.ts
npm run typecheck
npm run lint
git diff --check
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/round-281-career-geometry.spec.ts --workers=1 --reporter=line
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages -- \
  --workers=1 --reporter=line
./scripts/verify --profile=development
```

Playwright uses the pinned package and ignored repository-local
`.cache/ms-playwright`; E2E and Pages commands start deterministic loopback
servers, wait for readiness, and clean processes. `./scripts/run` is the
interactive local startup.

## Focused evidence and screenshot paths

- Round 281 geometry: **2/2 passed**.
- Exact Round 280 header repair: **1/1 passed**; Round 280 visual lane:
  **3/3 passed**.
- Exact retained regressions from the development gate: Round 255 analysis
  **1/1 passed**; Round 259 Mara short-phone lane **1/1 passed** after the
  fixed-deck CSS repair.
- Ivo editor/What If + large result: **2/2 passed**; Mara setup/replay/What If
  - reload: **2/2 passed**.
- Retained Round 279/Build/Jobs/modal/navigation lane: **23/23 passed**.
- Retained Round 122/123 portrait and large-text lanes: **17/17 passed**.
- Pages/fallback/offline lane: **11/11 passed**.
- Typecheck, lint, Prettier, and `git diff --check`: passed.
- `./scripts/verify --profile=development` reached the full browser lane with
  catalog/setup/format/lint/typecheck/unit/balance/build/audit passed; its
  pre-repair browser run was **796 passed / 2 failed** (Round 255 large-text
  analysis scrollHeight and Round 259 Mara start clearance). The exact probes
  above pass after the repair; canonical verification is intentionally left to
  the independent Verifier rather than rerun in this Implementer turn.
- Final inspected screenshots:
  `output/playwright/round-280-career-upgrades/career-393-normal.png`,
  `output/playwright/round-280-career-upgrades/career-320-large.png`,
  `output/playwright/round-257-budget-duels/what-if-393.png`,
  `output/playwright/round-257-budget-duels/result-320-200pct.png`,
  `output/playwright/round-259-reliability-duels/mara-what-if-320-200pct.png`.
- Romanian UX report: `docs/ux/round-281-career-fixed-deck.md`.

## Important architectural decisions

- The repair remains inside the existing narrow Rival Duels CSS seam. The page
  budget is reduced before the bottom rail; no `overflow-y:auto`, nested deck,
  or global pager override is introduced.
- Ivo/Mara spacing changes are destination/state-scoped and preserve the
  existing disclosure hierarchy, exact costs, risk text, result semantics,
  focus behavior, and 44px controls.

## Known limitations and risks

- Independent Verifier owns acceptance and publication; this handoff does not
  issue PASS.
- WebKit, native assistive technology, physical-device performance, and the
  parked M7B commercial lane remain outside this candidate.
- The existing Vite chunk-size advisory remains informational.

## Checks not run, with reasons

- No production publication or Pages deployment was performed; publication is
  outside this implementer turn.
- WebKit/native/performance lanes were not run because they are parked or
  unavailable M7B evidence under D-044.

# Candidate handoff — Round 280 portrait seam repair (Career + Upgrades)

Implementation base: `be4fdf4585f747c7018f04fa5070c085ccc9d5de`.
Candidate SHA: assigned by the final semantic commit and returned separately.
Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Reserved a full 44px Career pager-header band at normal 320/393px so CAST no
  longer intersects section-tab hit targets.
- At 200% text, widened the Career page-count track and reduced only its local
  display size so `2 / 10` remains complete beside CAST.
- Contained all four Career route glyph spans and SVGs inside 22px tiles at
  200% text, including the 393px case where the inherited `min-width` made an
  SVG 36.8px wide.
- Added local normal-scale Next Buy card spacing: 210px card / 220px list,
  6px gap/padding, 52px icon-label separation, and an elastic preview row so
  Compare/Buy remain inside the card with 44px targets.
- Added focused Round 280 Playwright assertions and fresh/progressed screenshots
  for the repaired states.

## Plan requirements covered

- Visual Simplification — Career + Upgrades only; no gameplay, economy,
  accounting, navigation, Worker, schema, or cross-destination changes.
- Career: CAST and section tabs have separate hit regions; route glyph artwork is
  containment-safe at both portrait widths and text scales; visible status stays
  above the fixed rail.
- Upgrades: Next Buy retains exact price/funding/delta/ROI copy and accessible
  commands while its artwork, Compare, and Buy controls have explicit clearance.

## Verifier findings resolved

- No unresolved immutable finding IDs were present at the Round 280 start;
  Round 279 was accepted PASS. This repair addresses the reproduced screenshot
  defects supplied by the Orchestrator without rewriting verifier reports.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npx prettier --check src/ui/styles.css tests/e2e/round-280-career-upgrades-visual.spec.ts
npm run typecheck
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/round-280-career-upgrades-visual.spec.ts --workers=1 --reporter=line
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages
git diff --check
```

Playwright uses the pinned package and ignored repository-local
`.cache/ms-playwright`; the E2E and Pages commands start deterministic loopback
previews, wait for readiness, and clean their processes. The canonical gate was
intentionally left to the independent Verifier for this narrow round.

## Focused evidence and screenshot paths

- `npm run typecheck`: passed.
- Round 280 focused E2E: **3/3 passed**; 320/393 normal + 200%, reduced motion,
  CAST/tab non-intersection, SVG/tile containment, complete page count, Career
  status clearance, Next Buy art/action spacing, and progressed screenshots.
- Retained Round 279 Career/Upgrades visual regression: **2/2 passed**.
- Pages/offline/fallback lane: **11/11 passed**.
- After atlas: `output/playwright/round-280-career-upgrades/`.
- Romanian UX report: `docs/ux/round-280-career-upgrades.md`.

## Important architectural decisions

- CSS remains destination-scoped. The CAST band changes only Career pager
  header geometry; it does not alter shared pager behavior or navigation order.
- Large-text route containment fixes the actual SVG min-size seam with explicit
  tile/glyph dimensions instead of shrinking route names or hiding controls.
- The Next Buy budget is presentation-only; existing purchase math, costs,
  accessible names, and placement hand-off remain untouched.

## Known limitations and risks

- Independent Verifier owns acceptance and publication; this handoff does not
  issue PASS.
- WebKit, native assistive technology, physical-device performance, and the
  parked M7B commercial lane remain outside this candidate.
- The existing Vite chunk-size advisory remains informational.

## Checks not run, with reasons

- `./scripts/verify` / full canonical development and release profiles were not
  run because the Orchestrator explicitly reserved the canonical gate for the
  independent Verifier after this focused CSS/test repair.
- WebKit/native/performance lanes were not run because they are parked or
  unavailable M7B evidence under D-044.

# Candidate handoff — Round 279 Visual Simplification (Career + Upgrades)

Implementation base: `7bb15b25bf5ce9c539d89beb3f9deacf56146da`.
Candidate SHA: assigned by the final semantic commit and returned separately.
Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Added four recognizable original glyph treatments to the Career routes and a
  visible `scheduled / 4.00h` evening budget meter. The existing allocation
  inputs, Details controls, Run command, blocker text, and career economics are
  unchanged.
- Added a reusable Upgrade decision strip to rigs, modules, and expansion
  cards. It shows exact price, current cash, funded/owned/deficit state, impact
  delta, and ROI/payback status before purchase; existing commands, accessible
  names, costs, risks, and placement hand-offs remain unchanged.
- Simplified Career and Upgrades pager labels visually while retaining full
  labels in ARIA/data attributes and existing Info/Details disclosures.
- Added compact desktop and portrait/200% card budgets. Upgrades keeps Details
  and Buy together; at 200% the item, price, cash, deficit, and delta remain
  readable without a gameplay scroll trap.
- Preserved the exact accessible name `Career loop` while showing the compact
  mobile heading `Tonight's run`; the mobile run status keeps a concise dynamic
  `scheduled · open` readout while the full status remains in the DOM.
- At 320px/200%, route glyphs are fixed 16px art inside a 22px tile with a
  stacked short route name; at 393px the visual names expand to Freelance, Cup,
  Deskflow, and Maintain without touching hour controls.
- Upgrade funding now shows `Need` once as the field label and the exact deficit
  as its value; decision numbers use the recovered card space for a readable
  price/cash/delta hierarchy.
- Narrow closed Career Details now remove their descendant controls from the
  hit-test geometry while keeping the summary as the entry point; Rig Store
  hides only duplicate delta/breakpoint previews in the bounded card and keeps
  the full comparison behind Details, so every purchase action clears the
  bottom rail at 393px.
- Compact module/rig previews now allocate only the primary impact + ROI rows;
  caption/help and the repeated purchase-reason line move out of the bounded
  card layout, while exact context remains in the existing heading, decision
  strip, ARIA, and Compare Details.
- At 320px the Rig Store keeps one compact threshold-glance row visible (with
  the 200% copy at readable size); at 393px the duplicate breakpoint preview
  remains in Compare Details as intended.
- Added `tests/e2e/round-279-career-upgrades-visual.spec.ts` with fresh and
  progressed screenshots, 320/393 normal and 200% portrait checks, keyboard
  focus, pointer input, reduced motion, overflow, action clearance, and reload
  boot through hermetic seeded saves.
- Added Romanian visual report at `docs/ux/round-279-career-upgrades.md`.

## Plan requirements covered

- Visual Simplification — Career + Upgrades only; no simulation/economy,
  Worker, quote, navigation, schema, or cross-feature behavior changes.
- Career: distinguish all four paths, show the finite hour budget/progress, one
  clear Run action, concise visual blockers, and retain deeper details.
- Upgrades: show item identity, exact price, real funding/deficit, decision
  delta/ROI, compact pager labels, 44px controls, and no clipped 320/393/200%
  primary action.
- Responsive and accessible behavior: portrait widths, root text scaling,
  desktop layout, reduced motion, keyboard focus, pointer input, reload seed,
  and fallback-font-safe dimensions are covered by focused evidence.

## Verifier findings resolved

- No unresolved verifier findings were listed for Round 279's starting scope;
  Round 278 was an accepted PASS candidate. This round adds the scoped visual
  regression lane rather than rewriting immutable reports.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npm run lint
npm run format:check
git diff --check
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/round-279-career-upgrades-visual.spec.ts
npm run test:e2e:pages -- tests/e2e/round-279-career-upgrades-visual.spec.ts
./scripts/verify --profile=development
```

Playwright uses the pinned package and ignored repository-local
`.cache/ms-playwright`; the E2E command starts its deterministic loopback
preview via `scripts/run-e2e`, waits for readiness, and cleans the server.
`./scripts/run` is the interactive local startup. The canonical gate and Pages
lane are recorded below after execution on this final candidate.

## Focused evidence and screenshot paths

- Focused Round 279 lane: 2 tests / 2 passed after final executable edits.
- Historical + Round 279 regression matrix: 109 tests / 109 passed, including
  Round 123/226/232/233/239/248/257/259, verifier 122/128/131/132/217/233,
  Career, compact surfaces, and the new visual lane.
- Threshold/lifecycle repair lane: Round 238 3/3 and verifier Round 050 4/4
  passed after the final 320px Rig Store rule.
- Career regression + Round 279 lane: 21 tests / 21 passed after the accessible
  heading repair.
- Compact destination rail lane: 2 tests / 2 passed after the closed-Details
  and Rig Store overflow repair.
- Pages lane: 11 tests / 11 passed, including fallback-font UX foundation and
  worker-backed offline checks.
- Before references: `output/playwright/round-272-ux-final/`.
- After atlas: `output/playwright/round-279-career-upgrades/`.
- Romanian report: `docs/ux/round-279-career-upgrades.md`.

## Important architectural decisions

- The decision strip is presentation-only and derives displayed values from
  existing item costs, resources, impact projections, and ROI helpers. It does
  not introduce state or duplicate economic formulas.
- Existing full text remains in DOM/ARIA while the pager and compact labels are
  visually shortened. Complete impact explanations remain behind the existing
  Details disclosure at large text.
- On narrow portrait Career, closed native Details panels are explicitly
  `display:none` below their summaries because Chromium still reports their
  descendant control rects when the host clips them; opening the summary
  restores the complete panel without introducing a scroll surface.
- On 393px Rig Store, the decision strip and impact remain primary; duplicate
  delta and breakpoint previews are hidden only in the bounded card and remain
  reachable via the existing Details body.
- The mobile 200% upgrade card intentionally promotes the decision strip and
  item identity, hiding only the duplicate figure from the bounded card; the
  exact full projection remains available through Details.
- Compact module/rig card tracks are explicit and box-sized: two preview rows
  end before the 44px Compare/Buy row at normal and 200% text, with the
  purchase-reason prose omitted from the bounded card because its exact
  actionable state is already the decision-strip funding field.

## Known limitations and risks

- Independent Verifier owns acceptance and publication; this handoff does not
  issue PASS.
- WebKit, native assistive technology, physical-device performance, and the
  parked M7B commercial lane remain outside the development candidate.
- The existing Vite chunk-size warning remains informational and is unrelated
  to this visual pass.

## Checks not run, with reasons

- `npm run typecheck`, `npm run lint`, `npm run format:check`, `git diff --check`,
  focused Round 279 E2E, the 109-test Career/Upgrades regression matrix,
  compact destination rail, and the configured Pages lane have passed after
  the final executable edits.
- Earlier canonical attempts reached root-browser-pwa but were intentionally
  stopped after 14 legacy Career heading failures: the compact pseudo-heading
- had changed the accessible name; a later balance run reached 15,000/20,001
  seeds before parent feedback requested the final glyph/name/delta pass. The
  heading was repaired with an explicit `aria-label`, and the targeted 21-test
  regression plus Pages lane passed after all current visual edits.
- Canonical development verification passed on the final executable candidate:
  setup, format, lint, typecheck, 168 unit files / 1,187 unit tests, all
  balance lanes, build, production audit (0 vulnerabilities), root-browser-PWA
  787/787, and Pages 11/11. The expected M7B commercial gate remains parked
  under D-044 by the development profile.
- Full-release verification/publication are outside this Implementer turn.

---

# Candidate handoff — Round 277 Visual Simplification repair (Build + Jobs)

Implementation base: `4001ac2b2be02edbc4262e0ac9ec22bbf8c59867`.
Candidate SHA: assigned by the final semantic commit and returned separately.
Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Restored Build Details to the accepted direct button semantics: Place and
  Remove/Bypass remain ordinary existing commands with unchanged accessible
  names, without the removed wrapper intercepting stage interactions.
- Kept the Build inspector compact and contextual on every portrait height:
  the 44px close/action row starts below the real header, its explanatory body
  is hit-test transparent, and the ordered rail remains usable underneath.
- Made the portrait rail a single horizontal owner at 320/375/393px, including
  tall 393×850, with fixed 100px (normal) / 120px (200%) stage budgets,
  4px vertical rail padding, and clipped intrinsic module copy so no nested
  vertical scroll is exposed.
- Raised the 200% Jobs compact-card cascade over the historical empty-state
  specificity: visible workload identity is `Chat`, the full `Interactive Chat`
  text remains in the DOM for assistive technology, and the exact `$1.40`
  quote keeps a dedicated price track beside the single Queue starter action.
- Added `tests/e2e/round-277-build-jobs-evidence.spec.ts` with final fresh,
  active, progressed, 200%, tall-portrait, and desktop screenshot evidence.

## Plan requirements covered

- Build + Jobs Visual Simplification Pass only; no new gameplay, accounting,
  quote, unlock, navigation, or persistence behavior.
- Build: one next objective/bottleneck, one ordered horizontal pipeline,
  contextual Details actions, no vertical gameplay scroll trap, no clipped
  close/place/remove controls, 320/375/393 and normal/200% coverage.
- Jobs: exact selected workload price/cost and risk semantics, one primary
  queue action, concise visual identity at 200%, full accessible workload name,
  and 44px interaction targets.
- Existing commands, quote/cost/risk semantics, reload, reduced motion,
  accessibility, PWA, navigation, and clean anime-style art remain intact.

## Verifier findings resolved

- `V-276-001` — removed the action wrapper seam and proved stage selection,
  Details close, Remove/Place/Snap, and reload paths in retained lanes.
- `V-276-002` — bounded the horizontal rail at normal and root/data 200% modes;
  added genuine tall 375/393 rail checks with `scrollHeight === clientHeight`.
- `V-276-003` — positioned the Details close row below the measured header;
  the retained Round 136 art flow now closes at both 320px and 393px.
- Round 275 adversarial expectations and the exact Round 276 15-test
  reproduction lane remain green after the final cascade changes.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npm run lint
npm run format:check
git diff --check
./scripts/verify --profile=development
```

Focused Round 277 lanes:

```sh
E2E_PORT=5995 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test \
  tests/e2e/verifier-round-275-adversarial.spec.ts \
  tests/e2e/round-276-build-jobs-repair.spec.ts \
  tests/e2e/round-277-build-jobs-evidence.spec.ts \
  --workers=1 --reporter=dot

E2E_PORT=5996 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test \
  tests/e2e/command-deck.spec.ts tests/e2e/first-session.spec.ts \
  tests/e2e/phase-3-density.spec.ts tests/e2e/round-015-expansion.spec.ts \
  tests/e2e/round-136-visual-art.spec.ts \
  --grep 'stage details replace|first-session rail remains usable|Phase 3 density stays reachable|Phase 3 placement tray remains cancellable|Phase 3 explicit placement|round 015 task market and workstation expansion|Build uses the local workshop illustration' \
  --workers=1 --reporter=dot
```

Playwright uses the pinned dependency and ignored repository-local
`.cache/ms-playwright`; each E2E command starts a deterministic loopback server
and cleans it up. Loopback may require scoped host permission in this managed
environment.

## Focused evidence and screenshot paths

- `round-275-adversarial + round-276-repair + round-277-evidence`: **7/7
  passed**.
- Exact retained Round 276 reproduction command: **15/15 passed**.
- Final atlas: `output/playwright/round-277-build-jobs/` contains
  `fresh-build-320.png`, `fresh-jobs-320.png`, `active-jobs-320.png`,
  `progressed-build-393x850.png`, `progressed-jobs-393x850.png`,
  `large-build-320.png`, `large-jobs-320.png`, `jobs-200-chat-320.png`,
  `rail-375x850.png`, `rail-393x850.png`, and desktop Build/Jobs captures.
- `npm run format:check` reports only the pre-existing formatting warning for
  `.agent/verification/catalog.json`; changed production/test files are
  Prettier-clean. Typecheck, lint, and `git diff --check` passed.

## Important architectural decisions

- The rail fix constrains repeated stage children at the existing Build seam;
  no new simulation state or navigation surface was introduced.
- Details remains a contextual Build surface. Only its explicit heading and
  action controls own pointer events; the body cannot steal stage/rail input.
- The 200% Jobs label is a visual abbreviation only. Full `Interactive Chat`
  DOM text and the selected-card accessible context remain unchanged.

## Known limitations and risks

- The independent Verifier still owns acceptance and publication; this handoff
  does not issue PASS.
- WebKit, native assistive technology, physical-device performance, and the
  parked M7B commercial gate remain outside the development candidate.

## Checks not run, with reasons

- Canonical `./scripts/verify --profile=development` — run once on this final
  candidate; it stopped at the repository's pre-existing format warning for
  `.agent/verification/catalog.json` before build/unit/browser lanes. No
  changed candidate file was reported. Evidence: `.cache/verification/local/`.
  The focused affected lanes above remain the executable seam evidence.
- Commercial/full-release verification and publication — not in scope.

---

# Candidate handoff — Round 276 Visual Simplification repair (Build + Jobs)

Implementation base: `687e85ef941c7a7dbab304c46a0f9cddab88c465`.
Candidate SHA: assigned by the final semantic commit and returned separately.
Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Reworked the compact Build rail with min-content-safe containment. Pipeline
  children no longer expand the vertical rail; empty stages keep one 44px
  action and retain the existing horizontal rail semantics.
- Docked Build module Details actions in a fixed contextual footer. Place and
  Remove/Bypass remain ordinary existing commands with full accessible names,
  visible above the fixed nav at normal, root-32px, and data-large modes.
- Shortened Jobs comparison to the visual `Compare` cue while retaining the
  full `Open workload comparison` accessible name. At 200%, selected workload
  identity wraps beside a complete price track.
- Corrected the screenshot atlas seed/reload lifecycle: init seed runs once per
  context, progressed captures explicitly switch to 393×742, actual dimensions
  are asserted, and fonts/app artwork are allowed to settle before capture.
- Added `tests/e2e/round-276-build-jobs-repair.spec.ts` with isolated root-style
  32px, data-large-only, combined, action hit-test, and 200% Jobs assertions.
- Applied the retained shared portrait fix to Laboratory Apply: the guardrail
  also matches a root `style*="font-size"` boundary before the derived scale
  attribute settles.

## Plan requirements covered

- Build + Jobs Visual Simplification Pass only; no new gameplay or accounting.
- Build: objective/bottleneck hierarchy, one ordered pipeline, contextual
  Details actions, no vertical gameplay scroll trap, no clipped empty-stage
  controls, 320/393 and normal/200% text coverage.
- Jobs: exact selected workload price/cost, one primary Queue action, concise
  comparison disclosure, readable workload identity, and 44px interaction.
- Preserve existing commands, quote/cost/risk semantics, persistence, reload,
  reduced motion, accessibility, PWA, navigation, and clean anime-style art.

## Verifier findings resolved

- `V-274-001` — fixed Details action footer and independently proved real
  Remove/Place hit-testing at 320px root-32px, data-large-only, and combined
  modes; retained release/placement probes pass.
- `V-274-002` — replaced risky child min-height geometry with rail containment;
  retained portrait/stage matrix passes with no vertical pipeline scroll trap.
- `V-274-004` — generalized the Laboratory Apply clearance selector to both
  derived data-large and raw root-style zoom; the retained Lab probe passes.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npm run lint
npm run format:check
git diff --check
./scripts/verify --profile=development
```

Focused fresh-production lane (55/55 passed):

```sh
rm -rf dist && npm run build
E2E_PORT=5951 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test \
  tests/e2e/verifier-round-275-adversarial.spec.ts \
  tests/e2e/round-234-simultaneous-goals.spec.ts \
  tests/e2e/round-274-build-jobs-visual.spec.ts \
  tests/e2e/verifier-round-042.spec.ts \
  tests/e2e/verifier-round-205-machine-specialization.spec.ts \
  tests/e2e/round-123-surface-sweep.spec.ts \
  tests/e2e/verifier-round-121-compact.spec.ts \
  tests/e2e/verifier-round-123-independent.spec.ts \
  tests/e2e/verifier-round-128-independent.spec.ts \
  tests/e2e/verifier-round-136-independent.spec.ts \
  tests/e2e/verifier-round-137-adversarial.spec.ts \
  tests/e2e/verifier-round-138-adversarial.spec.ts \
  tests/e2e/round-225-world-identity.spec.ts \
  tests/e2e/round-275-build-jobs-repair.spec.ts \
  tests/e2e/round-276-build-jobs-repair.spec.ts \
  --workers=1 --reporter=line
```

Playwright uses the pinned dependency and ignored repository-local
`.cache/ms-playwright`; each E2E command starts a deterministic loopback server
and cleans it up. Loopback may require scoped host permission in this
environment. Canonical development gate completed on this candidate: every
pre-browser step (catalog, setup, format, lint, typecheck, unit, balance, build,
production audit) passed; the root browser lane ran 779 tests with 770 passed
and 9 failures in non-scoped portrait/art/detail flows. Full output is retained
at `.cache/verification/round-276-local/`; summary records
`root-browser-pwa=failed (1)`. The focused affected lane below remains the
candidate-specific evidence for this Build + Jobs repair.

## Focused evidence and screenshot paths

- `output/playwright/round-275-build-jobs/` contains fresh, active,
  progressed-393, large-320, and desktop screenshots. The atlas test asserts
  each viewport before writing and waits for `document.fonts.ready` plus shell
  readiness.
- Round 276 isolated text-scale/action lane: **2/2 passed**.
- Retained affected verifier/portrait lane on a freshly rebuilt production
  dist: **55/55 passed**.

## Important architectural decisions

- The rail fix constrains repeated stage children instead of adding another
  hardcoded min-height budget; this preserves the horizontal stage rail and
  stops min-content from reopening V-274-002.
- The Details action dock is scoped to the Build pipeline Details surface;
  other modal/context surfaces keep their existing body semantics.
- Text-scale probes use separate browser contexts and distinguish root style,
  data-large-only, and combined state. Atlas reloads never reapply a seed over
  deliberate progressed state.

## Known limitations and risks

- The independent Verifier still owns acceptance and publication; this handoff
  does not issue PASS.
- WebKit, native assistive technology, physical-device performance, and the
  parked M7B commercial gate remain outside the development candidate.

## Checks not run, with reasons

- Canonical `./scripts/verify --profile=development` — ran once on the final
  executable candidate; pre-browser checks passed, root browser lane failed
  9/779 (770 passed). Failures were outside the Round 276 Build + Jobs repair
  seam; no second canonical run was started after the result.
- Commercial/full-release verification and publication — not in scope.

---

# Candidate handoff — Round 275 Visual Simplification repair (Build + Jobs)

Implementation base: `c8c9fdadb07e89e8afe0d20f355c7665d2cfb995`.
This candidate keeps the accepted UX Foundation/Career repair and resolves all
five Round 274 findings without widening the Build + Jobs scope.

Candidate SHA: assigned by the final semantic commit and returned separately.
Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Build contextual module Details is a fixed, hit-testable action surface on
  compact portraits. Real Remove/Bypass and Place/Snap actions now sit above
  the rail; the rail cannot intercept the action buttons.
- Build short portraits contain the mission card's intrinsic fallback-font
  width and use measured 225px/219px normal rail budgets plus 215px/260px
  large-text budgets at 320/393px. The ordered rail remains the only intended
  horizontal scroller; stage art, pipeline state, and accessible full labels
  remain intact.
- Jobs determines the live dashboard from durable structured performance
  records as well as current ledger samples. A valid restored record history
  therefore keeps Net/Delivery/Success/PR visible after reload even when the
  bounded ledger has no matching sample rows.
- Migrated obsolete Round 233 economy assertions to the D-204 baseline: exact
  cost remains in Info and the observed metric/sparkline contract is asserted
  without restoring the removed empty KPI strip.
- Added `tests/e2e/round-275-build-jobs-repair.spec.ts` for real module release
  and placement hit-testing, restored record lifecycle, and a fresh/progressed/
  active/large-text/desktop screenshot atlas.

## Plan requirements covered

- Visual Simplification Pass limited to Build and Jobs.
- Build: one next objective, actual bottleneck, ordered pipeline, contextual
  module actions, release/placement, readable idle state, no main-gameplay
  scroll or clipped action at 320/393 and 200% text.
- Jobs: exact selected-workload price/cost, one primary Queue 1 action,
  secondary batch/lifecycle controls, baseline Info disclosure, restored live
  KPI/PR evidence, and 44px touch/focus affordances.
- Existing accounting, quote locking, Worker authority, persistence, PWA,
  semantics, navigation, and Career source contract remain unchanged.

## Verifier findings resolved

- `V-274-001` — fixed Details overlay hit-testing; actual Remove/Place/Snap
  pointer flow passes in the new candidate-owned test and retained suites.
- `V-274-002` — contained mission fallback-font width and bounded Build rail;
  35 retained large-text/stage geometry checks pass.
- `V-274-003` — Jobs uses `performance.totalSettlements` as the durable
  dashboard signal; Round 241 and new reload tests recover `$1.25` + KPI cards.
- `V-274-004` — Lab `Apply Explore` nudge keeps the 44px action above fixed
  navigation at 320px/200% text.
- `V-274-005` — Round 233 retained assertions now prove the D-204 observed
  metric/Info/ROI contract instead of the superseded Cost-strip layout.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npm run lint
npm run format:check
E2E_PORT=5912 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/phase-4-currency.spec.ts tests/e2e/round-015-expansion.spec.ts tests/e2e/verifier-round-016.spec.ts tests/e2e/verifier-round-017.spec.ts tests/e2e/verifier-round-069.spec.ts tests/e2e/round-241-performance-history.spec.ts tests/e2e/verifier-round-205-machine-specialization.spec.ts tests/e2e/round-233-economy-layout.spec.ts tests/e2e/verifier-round-233-adversarial.spec.ts tests/e2e/round-275-build-jobs-repair.spec.ts --workers=1 --reporter=line
E2E_PORT=5907 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-123-surface-sweep.spec.ts tests/e2e/verifier-round-121-compact.spec.ts tests/e2e/verifier-round-123-independent.spec.ts tests/e2e/verifier-round-128-independent.spec.ts tests/e2e/verifier-round-136-independent.spec.ts tests/e2e/verifier-round-137-adversarial.spec.ts tests/e2e/verifier-round-138-adversarial.spec.ts tests/e2e/round-225-world-identity.spec.ts --workers=1 --reporter=line
git diff --check
./scripts/verify --profile=development
```

Playwright uses the pinned dependency and ignored repository-local
`.cache/ms-playwright`; each E2E command starts a deterministic loopback server
and cleans it up. This environment may require scoped host permission for the
loopback launcher. The canonical development gate is delegated to the
independent Verifier for this candidate.

## Focused evidence before independent verification

- The complete Round 275 finding lane passed **31/31**, including retained
  pointer/placement, performance-history, specialization, economy, and the new
  repair tests.
- Retained portrait/large-text/stage matrix passed **35/35**; all previous
  28px/65px/27px Build overflow cases are now bounded.
- Candidate-owned test passed **3/3** and wrote nine real screenshots under
  `output/playwright/round-275-build-jobs/`:
  fresh Build/Jobs 320, active Jobs 320, progressed Build/Jobs 393, large-text
  Build/Jobs 320, and desktop Build/Jobs 1280.
- Screenshot source/before evidence remains under ignored
  `output/playwright/round-274-build-jobs/`; the Romanian audit below lists
  the new paths and observed visual checks.

## Important architectural decisions

- Performance records are durable personal memory, not a proxy for the bounded
  current ledger. `summary.samples.length || performance.totalSettlements > 0`
  selects the live dashboard without changing settlement/accounting math.
- The compact Details surface is fixed only inside the Build destination and
  keeps its body bounded. Module controls remain ordinary buttons with full
  accessible names and unchanged commands.
- Portrait rail dimensions are CSS-only budgets. Mission text is contained at
  the card boundary; the ordered pipeline retains its own horizontal rail.
- The D-204 migration changes only stale browser expectations; exact cost,
  Info source text, sparkline geometry, ROI, and purchase accounting remain
  asserted.

## Known limitations and risks

- The canonical full `./scripts/verify --profile=development` gate is deferred
  to the independent Verifier by task instruction.
- Screenshots use deterministic fixtures, not a human-paced session.
- WebKit, native assistive technology, physical-device performance, and the
  parked M7B commercial gate remain outside this development candidate.

## Checks not run, with reasons

- `./scripts/verify --profile=development` — intentionally deferred to the
  independent Verifier; focused lanes and the retained portrait matrix ran.
- Commercial/full-release verification and publication — not in scope.

---

# Candidate handoff — Round 269 UX Foundation

# Implementation base: `4e3f15b07c575ac106c9ed057e41345d7ea6346d`.

Candidate SHA: assigned by the final semantic commit and returned separately.
Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Added `src/ui/uxGuardrails.ts` pure contracts and unit tests for the six
  viewport audit matrix, 44px targets, and horizontal-overflow tolerance.
- Added shared final CSS tokens and guardrails for 44px inline/block targets,
  focus ring, safe-area padding, overscroll containment, and text-scale fallback.
- Converted Quick Start into a real dialog when opened from Help: backdrop input
  barrier, shell stacking above bottom navigation, focus on Dismiss, Escape
  close, and trigger focus restoration. The initial onboarding veil keeps the
  legacy first-load flow intact; the explicit Help trigger is blocking.
- Reworked narrow Career route cards from a horizontal rail to four compact
  inline rows. Every route keeps an editable hours field; a dedicated details
  row opens the existing surface with benefit, tradeoff, availability, exact
  cost, rig/model, and evidence qualification data.
- Simplified Automation Profiles inside the existing overlay: duplicated inner
  heading/essay is removed at narrow widths; visual choices, Forecast vs
  Policy/Custom tabs, persistent 1h/4h/8h comparison controls, a spend/risk /
  reserve review before Apply, Custom inputs, and Info remain reachable
  without scroll. Large text uses abbreviated duration labels with full ARIA
  names.
- Added a reusable Playwright `scripts/audit-ux.mjs` matrix. It captures fresh
  and progressed states across all six viewports at normal/200% text and opens
  Rival Duels, Championship Planner Preview/Compare, Three-night Strategy, and
  Automation Profiles with visible-control assertions.
- Added `tests/e2e/ux-foundation.spec.ts` covering 320/393/430px portraits,
  overflow, target sizing, overlay interception, contextual-info focus return,
  Quick Start focus return, and 200% text.
- Added Romanian audit report `docs/ux/round-269-ux-audit.md` and retained
  reproducible screenshots under ignored `output/playwright/round-269-ux-*`.
- Repaired shared large-text navigation sizing (64px CSS rail inside the 72px
  deck), replaced the duplicate Rival Duels heading while analysis is open, and
  budgeted Near-term Goals for the shared 44px goal buttons. Focused legacy
  duel, goals, and PWA fixture regressions now pass.

## Plan requirements covered

- UX Foundation shared design system/layout primitives: actions, overlays,
  navigation, safe spacing, focus, touch targets, and progressive Details/Info.
- No-scroll gameplay at normal narrow portrait widths; bounded internal fallback
  only for browser text scaling.
- Existing simulation commands, persistence, route economics, and exact
  decision data unchanged.
- Mobile UX Audit, Responsive UI Guardrails, and UX Simplify skill guidance
  informed the target-size, no-overflow, disclosure, focus, and screenshot
  coverage decisions.

## Verifier findings resolved

- No unresolved verifier findings existed at supplied Round-268 PASS state.
- New audit findings (Quick Start pointer pass-through, Career card clipping,
  and non-uniform subflow target sizes) are resolved in this candidate.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npm run lint
npx prettier --check src/ui/App.tsx src/ui/styles.css src/ui/uxGuardrails.ts src/ui/uxGuardrails.test.ts src/ui/commandDeck.test.tsx tests/e2e/ux-foundation.spec.ts scripts/audit-ux.mjs docs/ux/round-269-ux-audit.md .agent/DECISIONS.md .agent/HANDOFF.md
npx vitest run --coverage=false src/ui/uxGuardrails.test.ts src/ui/commandDeck.test.tsx
E2E_PORT=4195 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/ux-foundation.spec.ts --workers=1
UX_AUDIT_BASE_URL=http://127.0.0.1:4173/ UX_AUDIT_OUTPUT=output/playwright/round-269-ux-after-final11 npm run audit:ux
./scripts/verify --profile=development
git diff --check
```

The pinned Playwright browser uses ignored repository-local
`.cache/ms-playwright`; the canonical E2E command uses Playwright's deterministic
loopback server and cleans it up. Screenshot audit uses the same local browser
and loopback setup. The unprivileged loopback launcher may require scoped
escalation in this environment.

## Focused evidence before final gate

- `npm run typecheck` — passed after final responsive rules.
- `npm run lint -- --no-warn-ignored` — passed.
- Focused Vitest (`careerView`, `uxGuardrails`, `commandDeck`) — 17 tests passed.
- UX/Career/compact E2E — 20 tests passed.
- Round 257 Budget Duels + Round 259 Reliability Duels — 16 tests passed;
  includes What If/Revenge, Replay, reload, 320px, and 200% text.
- Round 234 simultaneous goals — 1 focused 200% text test passed after the
  target-compatible vertical budget.
- verifier-round-027 malformed PWA deployment metadata — 1 focused test passed.
- `audit:ux` final11 — 312 screenshots across six viewports/states/scales;
  zero horizontal overflow and zero visible target violations.
- Pages artifact suite — 8 tests passed, including offline reload/cache scope
  and the UX Foundation suite against the `/goldilocks-engine/` prefix.
- `./scripts/verify --profile=development` — the first final gate reached the
  root browser lane with 735/740 passed; five legacy tests failed before the
  final focused repairs: Quick Start tab/mechanics hit-testing at 320/393px,
  and one 320px/200% Laboratory specialization action boundary. The exact
  failure evidence is in `.cache/verification/local/root-browser-pwa.log`.
  Focused rerun after those repairs passed all five tests. Because executable
  CSS/App edits followed that canonical run, the full gate is intentionally
  stale and must be rerun by the independent verifier/new role turn.

Final canonical development verification is run after these edits; its exact
result and any clean skip are recorded below before commit.

## Important architectural decisions

- CSS guardrails are centralized at the end of the cascade so legacy dense
  selectors cannot silently shrink an interactive target. Checkboxes/radios
  remain native controls inside their existing labelled targets.
- Quick Start uses the existing `dismissTutorial` state and help origin; Escape
  and the visible Dismiss action share that path and do not touch simulation
  state.
- Career route compaction keeps all four editable choices visible without a
  swipe; the dedicated details row remains the source for exact cost/risk data.
- Automation Profiles use the existing DetailsSurface and shared
  `OverlayBoundary`; narrow CSS keeps visual choices and the explicit Apply
  command above the rail while Info retains the long policy explanation.
- Audit progressed state is a deterministic engine seed (12 completed jobs,
  four completed Career evenings), not an invented gameplay result.

## Known limitations and risks

- WebKit, native VoiceOver/TalkBack, physical device performance, and the
  parked full-release M7B lanes remain outside this development candidate.
- Progressed screenshots use a deterministic fixture rather than a human-paced
  session; existing persistence/reload suites remain authoritative for state.
- Narrow Career uses four numeric hours rows and an Info/details row. Long
  benefit/tradeoff prose remains in Details instead of competing with editing.
- The screenshot audit records geometry and representative visual states;
  perceptual art/contrast review still benefits from an independent verifier.

## Checks not run

- `./scripts/verify --profile=commercial` — not run by design; this candidate
  targets the development profile and does not publish.

---

# Candidate handoff — Round 266 Dynamic Championship Seasons

# Implementation base: `e6e3497d98f74f50b052a20018b951baab2fc647`.

Candidate SHA: assigned by the final semantic commit and returned separately.
Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Added a compact Strategy Planner inside Career → Rival Duels → Championship.
- Season Preview lists all four fixed conditions and objectives.
- Two editable plans compare four real builds across Oren, Sana, Ivo, and Mara.
  Forecasts call the same `startDuel` and `finishDuel` lane engine as a real
  championship entry, including Ivo budget validation and Mara reliability
  resolution. Forecasts are read-only and never spend a change or mutate the
  campaign save.
- Compare shows projected W/T/L stages, points, rank, and configuration-change
  budget. The selected plan can be applied to the next actual stage without
  starting it.
- Odds enumerates concrete remaining W/T/L paths for shared first and outright
  first using deterministic rival parallel form. It makes no probability claim.
- Debrief reports actual points left on the table and searches current eligible
  builds for a same-lane improvement. If none exists it states the Build Lab
  fallback honestly.
- Planner selections persist in an isolated versioned local record. Planner
  content is lazy while closed, preserving the existing Championship DOM and
  avoiding duplicate controls in the compact board.
- Added normal, malformed/recovery, lifecycle, parity, persistence, portrait,
  and 200% root-text browser evidence. Planner controls are 44px and use no
  nested scroll owner.
- Repaired the open planner as a fixed overlay above the Career rail. The
  overlay establishes its own stacking context so real pointer activation works
  at 320/393px with normal and 200% text.
- Season Preview names concrete lane conditions, including Ivo's budget label
  and Mara's rule name.
- Added deterministic Dynamic Seasons after the five intro seasons. The six
  named rules rotate first, then combine in fixed two-rule seasons.
- Energy Crisis changes actual lane costs, Hardware Shortage changes Ivo's
  real budget, Overclock Festival changes speed and reliability, Ironman
  changes the configuration limit, High Stakes doubles the final stage score,
  and Unstable Network adds latency to mixed workloads.
- The current season and next three future seasons appear in a compact
  calendar.
  Completed dynamic rules create permanent mastery records and visible badge
  rewards that survive season rollover and bounded history trimming.
- Legacy high-season records with the original 3/1/0 points, including a
  normal Mara finale, remain loadable. Old Ironman saves that already spent two
  changes clamp the visible remaining budget at zero instead of resetting or
  showing a negative count.
- Seasonal effects are persisted on active attempts and reused by reload,
  replay, What If, and Strategy Planner forecasts. A full real dynamic race,
  high-stakes archive load, legacy archive/partial recovery, permanent mastery,
  and 320/393px normal/200% planner interaction are covered by the new browser
  suite.
- Added Escape and a visible touch-sized Close action for the fixed planner
  overlay so mouse, touch, or keyboard users can close planning before
  starting the next stage.
- `balance:upgrades` retains all 20,001 seeds and assertions and emits a
  lightweight stderr checkpoint every 1,000 seeds, keeping the canonical lane
  observable without changing its JSON result.

## Plan requirements covered

- User-approved Season Preview, Build Forecast, Strategy Comparison, concrete
  Live Championship Odds, and Season Debrief.
- Existing championship stage order, rig-change budget, medals, persistence,
  campaign isolation, and real rival lane behavior remain authoritative.
- D-199 records planner boundaries and deterministic forecast assumptions.
- D-200 records dynamic rule effects, progression, mastery, isolation, and
  compact disclosure boundaries.

## Verifier findings resolved

- No unresolved verifier findings existed at the supplied Round-262 PASS
  candidate. This candidate adds the requested planner slice and focused
  regression coverage.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npm run lint
npx prettier --check src/ui/RivalDuelsPanel.tsx src/ui/rivalChampionship.ts src/ui/rivalChampionship.test.ts src/ui/rivalDuels.ts src/ui/maraDuels.ts src/ui/styles.css tests/e2e/round-261-rival-championship.spec.ts tests/e2e/round-263-championship-planner.spec.ts tests/e2e/round-266-dynamic-seasons.spec.ts .agent/DECISIONS.md .agent/HANDOFF.md
npx vitest run --coverage=false src/ui/rivalChampionship.test.ts src/ui/rivalDuels.test.ts src/ui/maraDuels.test.ts
E2E_PORT=5898 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-266-dynamic-seasons.spec.ts --workers=1 --reporter=line
E2E_PORT=5865 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-261-rival-championship.spec.ts tests/e2e/round-263-championship-planner.spec.ts --workers=1 --reporter=line
E2E_PORT=5877 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-263-championship-planner.spec.ts --workers=1 --reporter=line
E2E_PORT=5889 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-264-planner.spec.ts --workers=1 --reporter=line
npm run balance:upgrades
./scripts/verify --profile=development
git diff --check
```

The pinned Playwright browser uses the ignored repository-local
`.cache/ms-playwright` path. `./scripts/run` and Playwright use deterministic
loopback ports and clean up preview processes. The unprivileged loopback
launcher may require the scoped escalation documented by the verifier.

## Checks and exact results

- `npm run typecheck` — passed.
- `npm run lint` — passed.
- `npm run format:check` — passed.
- Focused Vitest — 40 tests passed, including forecast parity with a seasoned
  duel memory, deterministic odds, debrief fallback, and campaign isolation.
- Dynamic season browser suite — 12 tests passed. It covers real Energy Crisis
  racing, calendar horizon, Ironman and High Stakes copy, High Stakes score-15
  archive loading, legacy high-season partial/completed recovery, old Ironman
  budget recovery, mastery reward visibility, touch close, reload, and
  320/393px normal/200% interaction.
- Championship and planner browser suites — 12 tests passed together. Planner
  persistence, the full existing championship flow, 320/393px layouts, and
  200% text targets passed.
- Independent Round-263 planner probe — 6/6 passed after the repair, including
  every visible control above the fixed rail at 320/393px normal and large text
  and concrete Ivo/Mara stage conditions in Preview.
- Independent Round-264 pointer probe — 5/5 passed across all planner tabs,
  apply/select controls, close behavior, malformed fallback, and both widths at
  normal and 200% text.
- `balance` — all balance modules passed; `balance:upgrades` checked 20,001 /
  20,001 seeds with `failures: 0`.
- Production build — passed with the existing Vite large-chunk advisory.
- `./scripts/verify --profile=development` — passed catalog, setup, format,
  lint, typecheck, 1,169/1,169 canonical unit tests, all balance lanes,
  production audit, build, 720/720 root-browser PWA tests, and 2/2 Pages
  offline tests. The development profile explicitly records the parked M7B
  commercial gate as blocked under D-044.

## Important architectural decisions

- Planner memory is isolated under `goldilocks-rival-championship-planner-v1`.
  Invalid planner records fall back to two current-build plans and never touch
  the campaign or championship result record.
- Forecasts create an in-memory fresh duel memory and call `startDuel` with the
  explicit championship unlock, then settle with the canonical race window.
  No projected result is persisted and no reward, trophy, queue, cash, or
  relationship state is changed.
- Odds enumerates all 3^remaining outcome sequences and evaluates the existing
  championship standings function. The displayed paths are concrete
  deterministic outcomes, never pseudo-probabilities.
- Debrief only recommends a candidate when its real forecast gains points and
  respects the stage's remaining two-change budget. Otherwise it gives a
  truthful Build Lab fallback.
- Planner details render lazily when closed so the standard Rival Championship
  selectors and retained browser selectors remain unchanged.

## Known limitations and risks

- Forecasts use the current campaign state for all candidate builds. A later
  campaign upgrade may change a future forecast, so the planner labels the
  result as a live forecast and actual stage start remains authoritative.
- Seasons 6–11 are single-rule introductions. Later seasons repeat a bounded
  deterministic combination rotation after the supported six-rule set.
- Rival targets and parallel form remain deterministic design values.
- WebKit, native VoiceOver/TalkBack, physical performance, and parked full
  release M7B remain outside this development candidate.

## Checks not run

- An earlier pre-update development gate was intentionally interrupted at
  18,000/20,001 balance seeds after the parent requested calendar, legacy-save,
  and touch-close coverage; the final gate above reran from clean setup after
  those edits.
- Full-release commercial verification and publication — not run.

## Round 267 candidate handoff — Dynamic Seasons lifecycle repair

Implemented behavior summary:

- Persisted championship stage results now carry the season modifier marker;
  legacy unmarked records retain their stored 3/1/0 score semantics.
- Standings and debrief use persisted points for legacy archives and seasonal
  finale scoring for newly stamped/high-stakes records.
- What If, Revenge, and normal rematch carry the championship context and
  season effects through reload-safe duel snapshots.
- Planner forecasts and odds stamp their projected seasonal scoring contract.

Plan requirements covered:

- Dynamic Seasons in Rival Championship: active rule effects remain attached
  to every real, projected, and rematched contest.
- Existing saves: completed legacy Season 10 normal scores remain 12/3/1/0;
  current-season unmarked high-stakes saves without an archive retain seasonal
  behavior; malformed modifier markers fail closed through existing loaders.
- Planner parity: forecast lanes, odds, standings, debrief, What If, Revenge,
  and reload/resume use the same contest context.

Verifier findings resolved:

- V-266-001: What If/Revenge now pass `championship` and `seasonEffects`.
- V-266-002: legacy High Stakes standings use persisted stage points and
  classic rival scoring where no seasonal marker exists.
- V-266-003: debrief loss accounting uses the applicable 3/1/0 or doubled
  finale maximum.

Setup, startup, and verification commands:

- `npm install`
- `./scripts/run`
- `npm run typecheck`
- `./node_modules/.bin/prettier --check src/ui/rivalChampionship.ts src/ui/rivalDuels.ts src/ui/RivalDuelsPanel.tsx src/ui/rivalChampionship.test.ts tests/e2e/round-267-dynamic-season-repairs.spec.ts`
- `./node_modules/.bin/vitest run --coverage=false --maxWorkers=1 src/ui/rivalChampionship.test.ts src/ui/rivalChampionship.round266.verifier.test.ts src/ui/rivalDuels.test.ts`
- `npm run test:e2e -- tests/e2e/verifier-round-266-dynamic-seasons.spec.ts`
- `npm run test:e2e -- tests/e2e/round-267-dynamic-season-repairs.spec.ts`
- Final canonical gate: `./scripts/verify` — intentionally deferred to the
  independent verifier after candidate freeze, per the parent handoff.

Important architectural decisions:

- New stage records are self-describing via `modifierIds`; this avoids
  recomputing a changed season rule against an old result.
- Unmarked completed archives remain compatible with the legacy score table.
  An unmarked active high-stakes season with no archive is treated as the
  pre-marker seasonal contract so an interrupted dynamic run can resume.
- Duel attempts retain an explicit `championship` flag; season effects alone
  remain sufficient for older dynamic attempts.

Known limitations and risks:

- A pre-marker completed high-stakes archive whose only seasonal difference
  would have been a lost finale is inherently indistinguishable from a legacy
  3/1/0 archive; the compatibility rule chooses the explicit legacy behavior.
- No publication or deployment performed in this implementer turn.

Checks not run, with reasons:

- A preliminary `./scripts/verify` stopped at the format gate because the
  seasonal-score helper was unformatted; the helper was repaired and focused
  format/type/unit/E2E checks passed afterward.
- The post-repair canonical `./scripts/verify` is not run in this turn because
  the parent explicitly reserves the full gate for independent verification.

## Round 268 candidate handoff — Automation Profiles + Offline Strategy Forecast

Implementation base: `08c4f5f656160121068c47d9bf07846f90dda149`.

Candidate SHA: assigned by the final semantic commit and returned separately.
Independent Verifier review and publication remain pending.

### Implemented behavior summary

- Added five explicit Automation Profiles: Cash Flow, Growth, Reputation,
  Research, and configurable Custom. Profiles reuse the existing Auto Jobs,
  Auto Routing, Auto Upgrades, and Offline Automation rails; no new hidden
  execution path or automatic project purchase was added.
- Added isolated 1h / 4h / 8h forecasts using cloned full simulation state and
  the real `APPLY_OFFLINE_AUTOMATION` path. Forecasts report applied hours,
  gross, net, all spend components, jobs, reputation, stop/deferred reasons,
  and active Research progress without mutating the source save.
- Added a direct all-five comparison grid at a selected 1h, 4h, or 8h window.
  Every card uses the same source snapshot and selected duration.
- Reputation selects the highest-reputation unlocked workload as the preferred
  Auto Jobs route and reports reputation per completed contract.
- Research keeps project start, recruitment, funding, and outcome
  interpretation manual. On explicit Apply it uses the real research compute
  allocation rail at 100%, with the opportunity-cost tradeoff shown before
  Apply; eligible active projects therefore progress faster through the real
  tick. Forecast copy names the active project and manual boundary, or the
  concrete no-active-project limitation.
- Apply is opt-in and policy-only. The draft lists every prospective rail,
  cap, max 8h offline run, reserve, evidence minimum, retry/risk boundary, and
  Research compute allocation. Relaxations, including retry-limit increases,
  are warned. A pending status waits for durable Worker state before claiming
  Applied, so partial/stale batches do not present false success.
- Forecasts clear any prior isolated `lastReport` before simulation, preventing
  a malformed/failed preview from reusing an old offline result.
- Profiles are in a fixed Career overlay launched from the existing disclosure;
  the Career rail remains non-scrolling. Choices, duration controls, Apply,
  Info, and Close retain 44px targets at 320/393px and 200% text.
- Added unit and browser coverage for policy differences, all-five parity,
  real Research progress/compute-rate behavior, stale-report protection,
  malformed advisory preferences, explicit apply, persistence/reload,
  portrait widths, large text, pointer targets, and read-only previews.

### Plan requirements covered

- User-approved Automation Profiles + Offline Strategy Forecast.
- Existing Auto Jobs, Auto Routing, Auto Upgrades, Offline Automation, and
  Research rails remain authoritative; no plan or schema changes.
- D-201 records policy, forecast isolation, safety, Research compute, and UI
  boundaries.

### Verifier findings resolved

- No unresolved verifier findings existed at the supplied Round-267 PASS base.

### Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npm run lint
npx prettier --check src/ui/automationProfiles.ts src/ui/automationProfiles.test.ts src/ui/App.tsx src/ui/styles.css tests/e2e/round-268-automation-profiles.spec.ts .agent/DECISIONS.md .agent/HANDOFF.md
npx vitest run --coverage=false src/ui/automationProfiles.test.ts src/ui/careerView.test.ts src/simulation/offlineAutomation.test.ts
E2E_PORT=5901 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-268-automation-profiles.spec.ts --workers=1 --reporter=line
./scripts/verify --profile=development
git diff --check
```

The pinned Playwright browser uses the ignored repository-local
`.cache/ms-playwright` path. `./scripts/run` and Playwright use deterministic
loopback ports and clean up preview processes. The unprivileged loopback
launcher may require the scoped escalation documented by the verifier.

### Important architectural decisions

- Profile selection and Custom values persist only as versioned advisory
  localStorage under `goldilocks-automation-profile-v1`; durable simulation
  policy changes require the explicit command batch.
- Forecasts clone the complete save, clear only the clone's previous offline
  report, configure the selected rails, and call the canonical offline apply.
  Source resources, tick, reports, projects, and policy remain unchanged.
- Research's 100% compute allocation is a visible, reversible opportunity-cost
  policy. It never starts a project, recruits a researcher, buys research, or
  interprets an outcome.

### Known limitations and risks

- Research progress is real only when an eligible project and team are already
  active and the existing coverage, reliability, reserve, and stop rules allow
  the offline run. Otherwise the forecast states the exact manual or safety
  limitation.
- Forecasts are live projections of the current campaign state; later manual
  work, unlocks, research decisions, or evidence can change a future result.
- WebKit, native VoiceOver/TalkBack, physical performance, publication, and
  parked full-release commercial M7B remain outside this development candidate.

### Checks and exact results

- `npm run typecheck` — passed after the Research compute update.
- Focused Vitest with `--coverage=false` — 26 tests passed across 3 files.
- Focused Automation Profiles Playwright suite — 6 tests passed at 320/393px,
  normal/200% text, persistence, compare, Apply, and recovery paths.
- Canonical `./scripts/verify --profile=development` on the pre-repair
  candidate — reached production audit and then ran 722/730 root-browser tests;
  8 historical fixed-deck checks failed because the new launcher added a row
  to the Safe freelance-only disclosure. The launcher was then moved to an
  absolute, non-flow position. The canonical result is therefore stale to the
  final CSS repair and is not claimed as a final gate.
- Focused post-repair compact-surfaces check — 2 tests passed.
- Focused post-repair Round-123 surface sweep + Round-122 adversarial checks —
  17 tests passed, including Career page 7 at 320/393px and 32px root text.
- Post-repair typecheck and focused Automation Profiles browser suite — passed;
  6 tests passed at 320/393px, normal/200% text, persistence, compare, Apply,
  and recovery paths.

### Checks not run

- Full-release commercial verification and publication — not run; outside the
  Implementer candidate handoff.
- Fresh full canonical gate after the CSS-only launcher repair — not rerun in
  this role turn because the protocol permits one final gate; independent
  verification should run `./scripts/verify --profile=development` on the
  committed candidate.

# Candidate handoff — Round 270 UX modal focus and narrow-edge repair

# Implementation base: `9504902df7a4ab87f88df7414a7cd15599975829`.

Candidate SHA: assigned by the final semantic commit and returned separately.
Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Added reusable `useDialogFocusScope` in `src/ui/dialogFocus.ts`; it
  isolates normal and reverse Tab, redirects escaped focus, handles Escape,
  and restores the opener for Quick Start, contextual Info, Details,
  Automation Profiles, and the World scene viewer.
- Made every `OverlayBoundary` a named modal boundary by default; Profiles
  supplies its explicit accessible dialog name. Existing pointer/backdrop and
  close behavior remains unchanged.
- Kept Career's 320px/200% blocking status inside its action ancestor and made
  the fourth route's Info glyph fit within its 44px button.
- Kept Automation Profiles Info fully inside the 393px normal panel, above the
  fixed navigation rail.
- Added Pages-included E2E coverage for Tab, Shift+Tab, Escape, reopen/restore,
  Profiles sibling focus, and exact ancestor-intersection geometry at the
  affected viewports.
- Refreshed the existing final11 screenshot set and its audit report links.

## Plan requirements covered

- Plan §20.5 item-details accessibility and keyboard equivalence.
- D-202 Overlay boundary: true modal keyboard isolation, Escape, and opener
  restoration, with no simulation-state changes.
- D-202 Career and Automation review boundaries: no clipped required status,
  Info affordance, or review action at the affected portrait states.

## Verifier findings resolved

- `V-269-001` — Quick Start and contextual Info no longer allow Tab or
  Shift+Tab to reach fixed navigation/background controls; Profiles uses the
  same shared scope and survives close/reopen focus restoration.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npm run lint -- --no-warn-ignored
npx prettier --check src/ui/App.tsx src/ui/styles.css src/ui/commandDeck.tsx src/ui/dialogFocus.ts tests/e2e/ux-foundation.spec.ts docs/ux/round-269-ux-audit.md .agent/HANDOFF.md
npx vitest run --coverage=false src/ui/commandDeck.test.tsx src/ui/careerView.test.tsx src/ui/uxGuardrails.test.ts
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-269-ux.spec.ts --workers=1 --reporter=line
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages
UX_AUDIT_BASE_URL=http://127.0.0.1:4173/ UX_AUDIT_OUTPUT=output/playwright/round-269-ux-after-final11 npm run audit:ux
git diff --check
```

The pinned Playwright browser uses ignored repository-local
`.cache/ms-playwright`; E2E and Pages commands start deterministic loopback
servers and clean them up. The unprivileged loopback launcher may require
scoped escalation in this environment.

## Focused evidence

- `npm run typecheck` — passed.
- `npm run lint -- --no-warn-ignored` — passed.
- Prettier check on all changed source, test, audit, and handoff files — passed.
- Focused Vitest (`commandDeck`, `careerView`, `uxGuardrails`) — 17 tests
  passed.
- Retained `verifier-round-269-ux.spec.ts` — 6 tests passed; Quick Start and
  contextual Info stay inside their dialogs under repeated Tab.
- `npm run test:e2e:pages` — 10 tests passed, including the new reverse-Tab,
  Profiles reopen, and exact ancestor-intersection checks under the Pages
  prefix.
- `audit:ux` final11 refresh — 312 screenshots across six viewports, fresh /
  progressed, normal / 200%, and reduced motion; zero horizontal overflow and
  zero visible target violations.

## Important architectural decisions

- Focus isolation is a hook in the shared UI primitive, rather than
  per-overlay key handlers. The hook uses the rendered surface as its scope,
  so dynamic Forecast/Policy and Profile controls remain reachable without a
  hard-coded focus list.
- Escape and close restoration are idempotent with existing caller-owned
  return refs; no simulation command or persistence record is touched.
- Career geometry uses a compact status row and a separate glyph span; long
  route names and blocking text retain full accessible names in the DOM.

## Known limitations and risks

- WebKit, native VoiceOver/TalkBack, physical devices, and parked full-release
  M7B lanes remain outside this development candidate.
- The audit remains a deterministic Chromium screenshot matrix; visual review
  of illustration/contrast still benefits from an independent verifier.

## Checks not run

- `./scripts/verify --profile=development` — intentionally deferred to the
  independent verifier per Round-270 handoff; focused suites and Pages ran.
- `./scripts/verify --profile=commercial` — not run; this candidate does not
  publish.

## Candidate handoff — Round 271

### Implemented behavior summary

- Bound the shared focus trap to explicit modal ownership. `OverlayBoundary` is
  now semantic-neutral; each real modal declares `role="dialog"` and
  `aria-modal="true"` at its owning boundary.
- Added a non-modal Details focus-return path: Escape and Close restore the
  opener, while inline stage/module/route details keep native Tab behavior and
  do not steal focus on mount. Replacing one detail with another preserves the
  newly selected control as the restore target.
- Quick Start uses the modal focus scope only for an explicit Help reopen.
  Initial first-session guidance remains a non-blocking visual disclosure, so
  320px navigation activation stays reachable.
- Marked Screen Info, Jobs comparison, Career specialization, three-night
  strategy, and Automation Profiles as owned modals with explicit semantics.

### Plan requirements covered

- Plan §20.5 item-details accessibility and keyboard equivalence.
- D-013 explicit placement handoff and D-015 Escape/Cancel focus restoration.
- D-041 narrow navigation visibility/reveal contract.
- D-202 true-modal isolation, Escape, opener restore, and truthful semantics.
- Existing settlement/cash-floor accounting remains unchanged and is covered by
  the retained exact-mills browser checks.

### Verifier findings resolved

- `V-270-001` — inline stage Details no longer traps focus; replacement + Escape
  restores the selected stage control.
- `V-270-002` — explicit module placement again enters pending placement and
  Escape/Cancel returns to the detail origin.
- `V-270-003` — initial Quick Start guidance no longer blocks narrow navigation;
  explicit Help remains a true modal.
- `V-270-004` — module removal handoffs and settlement accounting again produce
  the expected configured/paid/unpaid partition.

### Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run build
npm run typecheck
npm run lint -- --no-warn-ignored
npx prettier --check src/ui/App.tsx src/ui/commandDeck.tsx src/ui/dialogFocus.ts .agent/HANDOFF.md
npx vitest run --coverage=false src/ui/commandDeck.test.tsx src/ui/careerView.test.tsx src/ui/uxGuardrails.test.ts
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/command-deck.spec.ts tests/e2e/first-session.spec.ts tests/e2e/navigation-affordance.spec.ts tests/e2e/phase-4-currency.spec.ts tests/e2e/verifier-round-069.spec.ts --grep "stage details replace|clears pending placement|320px overflow is announced|settlement cash floor|mill settlement equation" --workers=1 --reporter=line
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-270-ux.spec.ts tests/e2e/verifier-round-269-ux.spec.ts tests/e2e/ux-foundation.spec.ts tests/e2e/navigation-affordance.spec.ts --workers=1 --reporter=line
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages
git diff --check
```

The focused failed-flow run passed 6/6; retained UX/modal/navigation passed
20/20; Pages-prefixed UX/offline suite passed 10/10; focused Vitest passed
17/17; build, typecheck, lint, and formatting passed. Browser dependencies use
the ignored repository-local `.cache/ms-playwright` path.

### Important architectural decisions

- `useDialogFocusScope` is reserved for an explicitly modal surface. The shared
  `useDetailsFocusReturn` hook handles only inline disclosure Escape/restore and
  never installs a Tab trap or autofocus.
- Modal semantics live at the owning boundary rather than being inferred by a
  generic wrapper. This prevents a contextual overlay from accidentally
  claiming background inertness.
- No simulation command, economy formula, persistence record, or placement
  state shape changed.

### Known limitations and risks

- Full WebKit/native assistive-technology/device coverage remains outside this
  candidate.
- The canonical `./scripts/verify` gate was intentionally deferred to the
  independent verifier per the Round-271 assignment; focused gates and the
  Pages suite were run.

### Checks not run, with reasons

- `./scripts/verify` — deferred to the independent verifier; no publication is
  requested for this candidate.
- Commercial/release publication checks — out of scope for this implementer
  round.

## Candidate handoff — Round 272

### Implemented behavior summary

- Applied `useDialogFocusScope` to the remaining true modal surfaces in
  `App.tsx`: Build module drawer and Personal records. All nine `aria-modal`
  surfaces in `App.tsx` now use the shared contract; `OverlayBoundary` remains
  semantic-neutral and ownership stays explicit.
- Captured the actual Build drawer opener (pipeline or secondary action), added
  Escape/Tab/Shift+Tab isolation, and made Place a deliberate handoff that does
  not restore focus into the closing drawer. Cancel/reopen waits for the modal
  lifecycle before returning to the selected module card.
- Added modal focus handling and opener restoration to Personal records, with
  an explicit dialog trigger relationship.
- Made Escape restoration deterministic for hidden-but-mounted modal subtrees;
  a modal drawer containing inline Details closes Details first when focus is
  inside that disclosure, then closes the drawer on the next Escape.
- Added `tests/e2e/ux-modal-contract.spec.ts` covering nested Details, module
  placement handoff, and startup guidance versus explicit Help semantics.
- Refreshed `docs/ux/round-269-ux-audit.md` and generated
  `output/playwright/round-272-ux-final/` with the six-viewport final matrix.

### Plan requirements covered

- Plan §20.5 modal/details keyboard contract: true modals isolate focus and
  restore opener; inline Details retain native Tab semantics and Escape
  lifecycle.
- D-202 shared modal ownership and truthful ARIA semantics.
- D-013/D-015 explicit placement handoff, cancellation, and focus recovery.
- D-041 narrow navigation and startup first-session boundary.
- M7C portrait density, 44px targets, 200% text, reduced motion, and Pages
  regression remain unchanged.

### Verifier findings resolved

- `V-271-001` — Build module drawer now traps forward/reverse Tab, closes on
  Escape, restores its actual opener, and preserves nested Details behavior.
- `V-271-002` — Personal records now traps forward/reverse Tab, closes on
  Escape, and restores the records trigger.

### Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run build
npm run typecheck
npm run lint -- --no-warn-ignored
npx prettier --check src/ui/App.tsx src/ui/commandDeck.tsx src/ui/dialogFocus.ts tests/e2e/ux-modal-contract.spec.ts docs/ux/round-269-ux-audit.md .agent/HANDOFF.md
npx vitest run --coverage=false src/ui/commandDeck.test.tsx src/ui/careerView.test.tsx src/ui/uxGuardrails.test.ts
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/ux-modal-contract.spec.ts tests/e2e/verifier-round-271-ux.spec.ts tests/e2e/verifier-round-270-ux.spec.ts tests/e2e/verifier-round-269-ux.spec.ts tests/e2e/ux-foundation.spec.ts tests/e2e/command-deck.spec.ts tests/e2e/first-session.spec.ts tests/e2e/navigation-affordance.spec.ts tests/e2e/phase-4-currency.spec.ts tests/e2e/verifier-round-069.spec.ts --workers=1 --reporter=line
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages
UX_AUDIT_BASE_URL=http://127.0.0.1:4173/ UX_AUDIT_OUTPUT=output/playwright/round-272-ux-final npm run audit:ux
git diff --check
```

Results: focused browser matrix 63/63; Pages 10/10; focused Vitest 17/17;
build, typecheck, lint, and formatting passed; UX audit 312 screenshots with
zero horizontal overflow and zero visible target violations. Pinned Chromium
uses ignored repository-local `.cache/ms-playwright`.

### Important architectural decisions

- `useDialogFocusScope` is the only modal keyboard primitive. The optional
  `restoreFocusRef` is a narrow, reversible handoff seam; it suppresses only
  the drawer-to-placement close, not normal Close/Escape recovery.
- Nested inline `.details-surface` owns Escape only while focus is inside that
  disclosure. The enclosing modal owns Escape everywhere else.
- Initial Quick Start is intentionally non-modal (`role`/`aria-modal` absent),
  preserving first-session bottom-nav activation. Reopened Help is a true modal
  with focus isolation and opener restore.
- No simulation command, economy formula, persistence schema, or navigation
  destination changed.

### Known limitations and risks

- WebKit, native VoiceOver/TalkBack, physical-device, battery, and thermal
  evidence remain the parked D-044/M7B commercial gate.
- The audit is deterministic Chromium evidence; visual contrast review still
  benefits from independent human inspection.

### Checks not run, with reasons

- `./scripts/verify` — deferred to the independent verifier per Round-272
  assignment; focused root and Pages lanes ran.
- Full-release/commercial publication checks — no publication requested.

## Candidate handoff — Round 278

### Implemented behavior summary

- Resolved the compact Build rail budget seam. 320px uses a 105px rail box;
  normal 393px uses a 98px rail box and 178px panel budget. Both preserve two
  44px stage controls and keep horizontal rail overflow intentional.
- Restored the original flex module-card presentation at normal 393px. Compact
  grid reflow remains scoped to 320px and explicit 200% text modes.
- Kept startup Quick Start non-modal while stacking an opened Build Details
  surface above guide step tabs. Close/Place/Remove now receive real pointer
  input during the startup-guide lifecycle; explicit Help remains modal.
- Added the Jobs 200% visual labels `Rates start` and `Clear (0)` while keeping
  the full dynamic text and exact cost/accessibility name.
- Fixed the Round 277 evidence fixture to seed once per browser session and
  assert a genuine progressed 393px state from Queue 1 plus a 10-second tick.
  Added fresh empty 200% Jobs screenshots and assertions for the compact cue.

### Plan requirements covered

- Plan §§20.1–20.5, 20.7, and D-045: one document scroll owner, bounded
  portrait rail, 44px actions, 200% text, and no document/nested vertical trap.
- Build next-objective/bottleneck/pipeline hierarchy and Jobs selected-workload
  price, Queue 1 primary, Queue 10/Pause/Clear commands remain unchanged.
- D-044/D-204/D-207 compact visual and accessibility contracts.

### Verifier findings resolved

- `V-277-001` — Quick Start step tabs no longer intercept an explicit Build
  Details action; the non-modal startup semantics remain intact.
- `V-277-002` — mission rail no longer creates document overflow at 320px or
  393px.
- `V-277-003` — normal 393px output module card reports `display: flex`; grid
  remains active at 320px/200%.
- `V-277-004` — research-stage 320px reload no longer creates one-pixel deck
  overflow.

### Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npm run lint
npx prettier --check src/ui/App.tsx src/ui/styles.css tests/e2e/round-277-build-jobs-evidence.spec.ts .agent/DECISIONS.md docs/ux/round-278-build-jobs.md
E2E_PORT=4174 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/phase-4-currency.spec.ts tests/e2e/verifier-round-069.spec.ts tests/e2e/round-234-simultaneous-goals.spec.ts tests/e2e/verifier-round-021.spec.ts tests/e2e/verifier-round-138-adversarial.spec.ts tests/e2e/round-277-build-jobs-evidence.spec.ts --workers=1 --reporter=line
./scripts/verify --profile=development
git diff --check
```

Focused exact/retained lane passed **25/25**; Round 277 evidence passed
**3/3**. The final canonical development gate passed catalog/setup/format/lint/
typecheck/unit (**168 files, 1,187 tests**), balance/build/audit, root browser
**782/782**, and Pages **11/11**. Development correctly records the parked
D-044 commercial gate as blocked; no publication was performed.

### Important architectural decisions

- Corrective geometry is a narrow, high-specificity contract beside the
  existing Round 277 rule, with no new global module-card or overlay behavior.
- Details z-index changes only when the non-modal startup guide is open. Modal
  Quick Start keeps its existing barrier and higher stacking context.
- Visible short labels are presentation-only. Full Jobs text remains in DOM and
  the Clear action now has a matching `aria-label` plus dynamic count metadata.
- No simulation command, quote, cost, risk, persistence schema, navigation
  destination, or non-Build/Jobs product behavior changed.

### Known limitations and risks

- Full WebKit/native assistive-technology/device coverage remains the parked
  D-044/M7B commercial gate.
- Existing CSS history is intentionally preserved; this repair adds only the
  scoped Round 278 seam rules required by the retained findings.

### Checks not run, with reasons

- Full-release `./scripts/verify --profile=full-release` — not run; this is an
  implementer candidate and no publication was requested.
- WebKit/native/performance M7B lanes — parked by D-044; development gate
  explicitly records this rather than silently skipping it.

# Candidate handoff — Round 284 Lab/World visual simplification

Implementation base: `12d635b0bbdf8c1d1324a4a5d04083d40312ab06`.
Candidate SHA: assigned by the final semantic commit and returned separately.
Independent Verifier review and publication remain pending.

## Implemented behavior summary

- Replaced the locked Laboratory prose block with a live four-step unlock
  checklist. Each row has completion state, current progress, and a concrete
  next requirement.
- Added an unlocked Laboratory first-read board for scenario, reproducibility,
  documented runs, machine capacity, pipeline lanes, operating reserve, and
  load risk. The visual audit includes an active reproducibility run.
- Replaced the locked World prose block with a live First Recognition board
  showing the three alternative signals and explicit OR semantics.
- Added a recognized World first-read board for Attention, expectation debt,
  fear, and the next narrative signal.
- Shortened Lab/World editorial values while retaining the four required live
  fields and existing exact Details/evidence routes.
- Added destination-scoped normal and 200% text CSS budgets. The fixed deck
  remains bounded at 320×693 and 393×742 with no new vertical scroll owner.
- Moved the repeated Lab/World four-field editorial summary behind one native
  Info disclosure. The first read now carries the checklist or live signal
  board once; exact consequence, risk, and next-action text remain accessible.

## Plan requirements covered

- D-045/M7C visual hierarchy, concise locked progress, one next action, exact
  Details/evidence preservation, and portrait/large-text fixed-deck behavior.
- Existing Lab and World commands, pager routes, narrative responses,
  infrastructure, persistence, offline, reduced motion, accessibility, and
  navigation contracts remain unchanged.

## Verifier findings resolved

- No unresolved verifier findings at the start of Round 284. This pass is a
  new presentation candidate on the accepted Round 283 SHA.

## Setup, startup, and verification commands

```sh
./scripts/setup
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium
./scripts/run
npm run typecheck
npm run lint -- --no-warn-ignored
npx vitest run --coverage=false src/ui/editorial.test.ts
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test \
  tests/e2e/command-deck.spec.ts tests/e2e/laboratory.spec.ts \
  tests/e2e/hype-fear.spec.ts --workers=1
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test \
  tests/e2e/round-123-surface-sweep.spec.ts --workers=1
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test \
  tests/e2e/round-284-lab-world.spec.ts --workers=1
UX_AUDIT_OUTPUT=output/playwright/round-284-lab-world-after npm run audit:ux
./scripts/verify --profile=development
```

Pinned Playwright uses the ignored repository-local `.cache/ms-playwright`.
`scripts/run` uses the deterministic loopback startup contract. The final
visual audit produced 468 screenshots across fresh, progressed, and active-Lab
states, six viewports, and all eight destinations.

## Focused evidence

- Typecheck and lint passed.
- Editorial unit suite passed, 3/3.
- Round 123 surface sweep passed, 7/7, including 320/393 and 200% text.
- Round 284 Lab/World lane passed, 3/3, including lock, live, reload, OR-gate,
  and 320px/200% fixed-deck assertions.
- Lab/World/command-deck focused browser lanes passed in the final isolated
  runs. The combined Hype/Fear locked fixture showed one order-sensitive run
  and passed when rerun alone.
- Visual audit passed with 468 captures, including locked, recognized, and
  active-Lab screens on phone, desktop, and 200% text. Final evidence is in
  `docs/ux/round-284-lab-world.md` and
  `output/playwright/round-284-lab-world-after/`.
- The fresh canonical development gate was run after all executable edits. Its
  catalog, setup, format, lint, typecheck, unit (168 files, 1,187 tests),
  balance, build, and production-audit lanes passed. The root browser lane
  reached 813/814 tests before the retained Hype/Fear locked-recognition test
  failed because `Fast new runtime` was enabled; the same fixture passed in an
  isolated run and in the focused 25-test matrix. The canonical command
  stopped at that failure, so Pages/offline did not run in that invocation.

## Important architectural decisions

- New boards are pure presenters. They derive current state and never dispatch,
  persist, navigate, or alter the simulation.
- `DecisionSummary` accepts an optional compact mode. Lab and World keep the
  shared data attributes and accessible details contract while the first read
  exposes only one Info disclosure.
- Existing detailed surfaces remain mounted on their original pager pages.
- `scripts/audit-ux.mjs` now includes the `laboratory-live` state fixture for
  reproducible active-run visual evidence.

## Known limitations and risks

- WebKit, native VoiceOver/TalkBack, physical devices, battery, and thermal
  evidence remain the parked D-044/M7B commercial gate.
- The retained full-suite Hype/Fear fixture has an order-sensitive reset seam;
  the isolated test and focused Lab/World matrix pass. Independent verification
  should re-run the canonical root lane and decide whether to retain or repair
  that pre-existing test seam.

## Checks not run, with reasons

- `./scripts/verify --profile=development` — run after all executable edits;
  stopped at root browser after the 813/814 result above. No second canonical
  run was started after that gate, per the one-final-gate role rule.
- Full-release/WebKit/native/performance lanes — parked by D-044 and outside
  this presentation candidate.
