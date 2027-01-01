# Product decisions

## D-001 — Gate-limited first candidate

- **Decision:** Round 001 implements Milestone 0 and Milestone 1 only.
- **Reason:** `plan.md` forbids Bedroom Vertical Slice and later systems until the Pipeline Toy exit gate has evidence. No 30-minute voluntary human playtest evidence exists in the repository.
- **Interpretation:** The creator event and research project in the Milestone 0 numeric prototype are aggregate balance-model inputs only. They are not player-facing creator or research systems and do not bypass the Milestone 1 gate.
- **Reversal condition:** Proceed to Milestone 2 only after human playtest evidence shows players voluntarily reconfigure the constrained pipeline for at least 30 minutes and can explain its tradeoffs.

## D-002 — Minimal browser stack

- **Decision:** Use React, TypeScript, Vite, a dedicated Web Worker, and browser APIs; do not add Zustand, XState, PixiJS, or a persistence database yet.
- **Reason:** Milestone 1 has one UI state owner and a lightweight CSS flow renderer. Additional libraries do not yet solve a demonstrated pipeline-toy need.
- **Reversal condition:** Add a state/workflow/rendering library only when a later gate-approved milestone demonstrates the need.

## D-003 — Constrained compatible process slots

- **Decision:** The pipeline has fixed source, three compatible process positions, and sink slots, plus one defined shadow-evaluation junction.
- **Reason:** This supports touch drag/snap, replacement, compatible reordering, limited split/merge, and observable ordering failures without introducing the explicitly deferred unrestricted factory map.

## D-004 — Transactional numeric command boundaries

- **Decision:** Runtime numeric controls accept only finite JavaScript numbers. Malformed/non-finite tick, allocation, reserve, queue, reset-seed, and worker-init values are exact no-ops: no tick, RNG, resource, queue, metric, event-sequence, or ledger change. Finite values retain the existing bounded clamp/truncate semantics. Standalone seed creation canonicalizes malformed seeds to the deterministic non-zero fallback.
- **Reason:** TypeScript types do not validate Worker messages or other runtime callers. Rejecting ambiguous operation values before calculation and validating every resulting versioned numeric category before commit prevents `NaN`, infinities, unsafe integers, and JSON `null` substitutions from corrupting deterministic state.
- **Reversal condition:** Introduce a versioned command-error response only when player-facing diagnostics require one; keep rejection transactional across the schema migration.

## D-005 — Playtest-derived first-session comprehension contract

- **Decision:** The 2026-07-16 informal usability feedback is accepted as authoritative round-009 redesign scope within Milestones 0–1. Acceptance requires all of the following to be independently executable and measurable:
  1. A first-run tutorial that precisely answers the observed questions, can be dismissed, persists dismissal across reload, and always reopens from a large labeled Help control.
  2. A legible choose → queue → run → complete → payout loop, workload-specific gross rewards, operating costs, failed-job payout behavior, and visible earned-money settlement feedback.
  3. Runtime-validated local presets with labeled deletion, explicit confirmation, persistent removal, and one-step undo that also persists when used.
  4. Visible definition of CU as normalized Compute Units, current memory use versus full rig capacity, and an explicit distinction between held-back reserve and pipeline-usable memory.
  5. Current-pressure guidance that names mechanically valid actions involving compute budget, reserve, compatible modules, or workload while avoiding unsupported single-cause or guaranteed-outcome claims.
  6. Honest progression copy: hardware purchasing belongs to Milestone 2 and is unavailable before the Pipeline Toy gate; the current toy improves through module choice/order, workload, compute/memory policies, and Shadow evaluation. No pre-gate upgrade shop.
  7. Animation framed and tested as visual-only, with all reduced-motion guarantees retained and no effect on simulation time.
  8. A one-handed, bounded 1×/4×/16× simulation-time control, visibly separate from animation and pause, whose fixed tick quanta preserve deterministic valid resources, settlements, and ledger identities.
  9. Existing 320/393 portrait, 200% text, 44 CSS-pixel controls, no-horizontal-overflow, touch drag/pan, screen-reader labeling, root/Pages subpath, installable PWA, service-worker cache isolation, and offline reload requirements remain regression gates.
- **Evidence:** `.agent/playtests/2026-07-16-informal.md` records the feedback without upgrading it into Milestone 0 or Milestone 1 gate evidence. Unit/property and pinned Playwright checks map directly to each criterion in `.agent/HANDOFF.md`.
- **Experiment-record policy:** Every future playtest or experimental observation gets a new immutable `.agent/playtests/YYYY-MM-DD-*.md` record. Accepted implementation changes are promoted into this decision log. `plan.md` changes still require explicit user authorization.
- **Reason:** The feedback showed a comprehension failure despite positive visual reception. Durable, testable mechanics communication is required before another sustained playtest can meaningfully evaluate the pipeline toy.
- **Reversal condition:** Supersede only through a later explicit product decision grounded in a new immutable playtest record; do not erase the original observation.

## D-006 — Bounded purchasing redesign before repeating the kill gate

- **Decision:** The 2026-07-16 purchase-loop feedback is an explicit user-directed Pipeline Toy redesign. It supersedes only D-005 criterion 6: implement a bounded purchase, ownership, inventory, and equip/add economy for hardware rigs and pipeline modules now, even though `plan.md` otherwise places hardware purchasing in Milestone 2. `plan.md` remains unchanged.
- **Reason:** The user played the deployed toy for less than thirty minutes and liked the available interactions, but could not meaningfully evaluate playability because earned money could not buy more capable items. Purchasing is therefore a prerequisite for another honest thirty-minute kill-gate attempt, not evidence that the gate passed.
- **Required behavior:** Starter rig/modules are owned. Existing three data-driven rigs and additional module tradeoffs have visible prices and consequences. Successful settlements fund purchases. A purchase deducts exactly once and creates durable ownership; only owned compatible items can be equipped or added. Already-owned, insufficient-funds, invalid/malformed, incompatible, exact-funds, and repeated-activation paths remain safe, explicit, deterministic, and nonnegative.
- **Decision information:** Compare price and applicable compute/CU, memory, thermal/power, reliability, throughput/latency, quality, operating/maintenance cost, observability, and compatibility before buying. Every upgrade creates a constraint; no universally dominant item. Equip/add produces visible observed-delta feedback.
- **Pacing gate:** Across the deterministic seed sweep, a competent default path can fund a meaningful module no later than five successful starter jobs and the first alternate rig no later than fifteen successful jobs, including the first module purchase.
- **Interaction gate:** At 320 and 393 CSS pixels, including 200% text, the visible journey is money → compare → cost → buy → owned → equip/add → observed delta. Locked/purchasable, owned, compatible, equipped, replace, and reorder states are discoverable by text, tap, keyboard/screen-reader names/states, and applicable touch-drag without color-only meaning or horizontal document overflow.
- **Persistence gate:** Schema-v4 state migrates safe schema-v3 input. Ownership, money, equipped rig, active modules, and run state survive reload/resume and offline PWA use. Malformed or stale data recovers without corruption or duplicate deduction.
- **Scope boundary:** This does not authorize the rest of Milestone 2 or later content: no personal schedule, expanded savings/electricity system, research characters or researcher unlock, longer/multiple pipelines, newer-model content, creator/hype/fear/reputation systems, labor, narrative expansion, or laboratory progression.
- **Evidence:** `.agent/playtests/2026-07-16-purchase-loop.md` records the observation without upgrading it into either human milestone gate. Deterministic and pinned-browser acceptance is mapped in `.agent/HANDOFF.md`.
- **Reversal condition:** Reassess after the user's promised uninterrupted thirty-minute session on the deployed purchasing candidate; promote later expansion only through new evidence and an explicit decision.

## D-007 — Owner-authorized Workstation Expansion I

- **Decision:** The owner accepts the deployed purchasing Pipeline Toy as good enough to continue and explicitly directs one bounded progression slice without structured telemetry. B-005 no longer automatically blocks this owner-authorized implementation or its independent automated verification. This is a process waiver, not a claim that the original Milestone 0 economy-interest or Milestone 1 uninterrupted thirty-minute human gates were measured or passed.
- **Evidence policy:** `.agent/playtests/2026-07-16-progression-expansion.md` is the immutable qualitative source. Exact device, duration, timestamps, and structured interaction counts are unknown. Casual feedback remains valid iteration input. Never rewrite prior reports or represent this waiver as empirical gate evidence.
- **Required slice:** A data-driven, durable, exact-once Workstation Expansion purchase expands the one active starter pipeline from three to at least six usable process slots. New slots start empty/bypassed; owned compatible modules may be tapped, keyboard-selected, replaced, reordered, or touch-dragged across every unlocked position. At least eight distinct workloads exist, four initially available and at least four unlocked through explicit deterministic progress/capability requirements.
- **Task/economy contract:** Every waiting or active task retains workload identity, queue-time locked gross quote, and accepted payout basis. Actual operating cost is configuration dependent. Visible workload cards show current deterministic demand/quote, trend/reason, estimated cost/net or honest uncertainty, and a warning when cost approaches or exceeds quote. Successful completion saturates that workload and lowers later quotes; demand recovers with simulated time so no market is permanently dead. Clearing removes waiting tasks only, never the partially processed active task, and never pays, refunds, changes demand, or corrupts other state.
- **Pacing/time contract:** Fixed bounded 1×/4×/16×/64× quanta are schedule-equivalent and remain separate from animation and pause. Preserve the first-module-by-five-successes and alternate-rig-by-fifteen-successes bounds. A competent default strategy reaches expansion in roughly 8–16 simulated hours; the fastest valid strategy cannot own the entire rig/module/expansion catalogue before 24 hours; representative competent play can complete it by 72 hours. Repeated single-workload farming eventually becomes nonpositive expected margin, while rotation and time recovery retain at least one profitable early/midgame path.
- **Portrait contract:** Bottom tabs are the sole global page navigation. Remove duplicate in-page page-opening controls; keep contextual actions. Use compact summaries and progressive disclosure rather than smaller text or targets. The expanded pipeline must remain usable at 320/393 CSS pixels and 200% text with 44 CSS-pixel controls, keyboard/tap/touch-drag alternatives, reduced motion, no horizontal document overflow, and no required pinch zoom.
- **Persistence/test contract:** Version and migrate current schema-v4/content-v3 saves plus existing presets. Persist purchase, active capacity/topology, per-task identity and quote, unlock progress, demand, equipment, money, RNG, and integrity across reload/resume/offline. Reject or safely recover malformed current/legacy values transactionally. Unit/property/balance and repository-pinned Playwright cover both portrait widths, accessibility, migration, failure/recovery, duplicate activation, demand saturation/recovery, queue clearing, 64× equivalence, and real visual inspection.
- **Scope boundary:** No researchers/characters, hype/fear/attention/reputation economy expansion, transient model brands, multiple or parallel pipelines, narrative, startup, labor, or later systems. A longer single pipeline is the only topology expansion in this slice.
- **Reversal condition:** Reassess pacing, density, market legibility, and playability from later casual or structured owner feedback. Promote deferred systems only through a new explicit decision.

## D-008 — Redeploy-safe installable PWA contract

- **Decision:** The owner requires the production game to remain installable at both the root and GitHub Pages scopes, and an installed player who refreshes while online after a redeploy must receive the newest complete deployed build. This is a production reliability requirement within the existing PWA scope; it does not authorize new game systems or alter `plan.md`.
- **Deployment identity:** Every production build derives a deterministic deployment ID from the shipped source inputs, selected base path, and an explicit build marker when a deployment system supplies one. The ID is injected into the app, generated worker, and inspectable `build-info.json`; its cache name is scope-isolated as `goldilocks-shell:<scope>:<build-id>`. A changed deployment input or marker therefore cannot reuse the old app/worker/cache identity.
- **Integrity/update contract:** Root and `/goldilocks-engine/` builds retain install manifests with relative start URL/scope, standalone display, and icon metadata. Registration uses the versioned worker URL plus `updateViaCache: "none"`; that registration starts one browser update check, rather than racing it with a duplicate explicit update. The generated worker embeds this build's exact sorted JavaScript/CSS asset paths; the fetched manifest is an assertion, not authority. It rejects malformed/non-array, non-string, duplicate, cross-origin, out-of-scope, reordered, omitted, or unexpected entries; it also verifies build metadata identity and successful response bodies for every core/expected asset before opening the candidate cache. Only that complete candidate cache may call worker-owned `skipWaiting`; activation deletes only obsolete Goldilocks caches for its own scope, never game localStorage or other applications' caches. It claims clients except when a live client belongs to a more-specific Goldilocks scope represented by its own scoped cache, so root activation cannot take over a live Pages shell; an orphaned nested cache alone does not suppress a root claim. The root page observes its registration activation and converges by one verified reload when that live-scope exception applies. A controller URL query is not trusted by itself: static hosts can serve B worker bytes for a retained `sw.js?build=A` request. A controlled page therefore verifies the worker's embedded build/cache response against its scope; on a query/body mismatch it event-driven re-registers that verified build under its matching versioned URL, then reloads at most once only after controller URL, worker response, and cache identity agree. No polling or sleeps are permitted, avoiding an indefinitely mixed app/worker state.
- **Failure and offline contract:** A partial, malformed, or unavailable candidate deployment never activates: its incomplete cache is removed and the previous complete worker/cache remains usable. Offline clients necessarily continue on their last fully installed version; they update only after connectivity returns and the normal online refresh/update path can complete. Save schema and localStorage data survive activation, reload, and cache cleanup without duplicate simulation effects.
- **Acceptance evidence:** Repository-pinned Playwright builds A and B fixtures for both scopes, proves browser installability through CDP, starts A, creates a non-default durable save, redeploys B on the same origin, and proves two controlled clients converge through a single event-driven reload to app/controller/worker-message/cache identity B with A removed. It proves save preservation and B offline reload; rejects unavailable, omitted/null, duplicate, and cross-origin/out-of-scope manifests plus a required shell-response failure while preserving/offline-recovering A; proves static-host A-query/B-body repair without a page-initiated reload; proves root activation cannot evict a live independently installed Pages shell; and proves a stale Pages cache without a live Pages client does not block root control. The full canonical browser gate includes this suite.
- **Reversal condition:** Replace this contract only with an explicit platform migration that supplies an equivalent atomic update, rollback, offline, and persistence guarantee.

## D-009 — Automated quality and release evidence replaces mandatory manual gates

- **Decision:** The owner explicitly supersedes D-001, D-006, and D-007 only where they make a human play-duration, tester-understanding, recording, or structured manual-validation session a progression or release blocker. Their prior observations, bounded scopes, and historical evidence remain intact; this is not a claim that any former human gate was measured or passed.
- **Advancement/release evidence:** Complete every applicable `plan.md` requirement; run deterministic unit, property, scenario, and balance checks; run repository-pinned browser, UX, and accessibility acceptance; obtain a fresh independent Verifier `PASS`; then successfully deploy the exact accepted SHA/version. The deployed latest version must expose the accepted build identity before it is treated as released.
- **Feedback policy:** Casual owner play and opt-in player research are useful, optional feedback. Record any new experiment as a dated immutable `.agent/playtests/YYYY-MM-DD-*.md` observation and promote accepted product changes to this decision log or an explicitly authorized plan update. Missing feedback, duration, recording, or telemetry never blocks an otherwise evidenced candidate.
- **Quality interpretation:** The former desired outcomes—meaningful pipeline tradeoffs, understandable failures, viable strategies, replay variation, and coherent progression—remain product requirements. They are now demonstrated through explicit testable acceptance criteria and may be refined from optional feedback rather than inferred from an unstructured session.
- **Scope boundary:** This changes no game-content authorization, no immutable playtest/verification record, and no requirement for independent verification or exact-SHA deployment.
- **Reversal condition:** Restore or replace this evidence policy only through a later explicit owner decision with equally reproducible acceptance and release criteria.

## D-010 — Bounded Bedroom Career Loop

- **Decision:** Implement the authorized Bedroom Career Loop as one durable, deterministic extension of the existing workstation. The player receives one four-hour evening window, allocates it among freelance delivery, one competition, one local product, and product maintenance, then explicitly runs the scheduled evening. Unused time is never an income or progress source.
- **Economic contract:** Every career route records configured operating cost, electricity cost, paid cost, and unpaid cost in the existing money model. Savings are a distinct, explicit reserve. Competition and product routes deliberately defer or risk income; freelance is immediately useful but does not advance their milestones; maintenance protects released-product revenue rather than making money. The resulting exit requires durable savings, a submitted competition entry, a released product, and an unlocked durable local-model tier.
- **Model contract:** Lantern 3B, Harbor 7B, and Kiln 13B are fictional durable technical tiers rather than transient brands. Q4/Q8 alter the installed model-stage tradeoff in the one existing pipeline; they do not create another pipeline, queue, or automatic upgrade path.
- **Offline-policy contract:** Background recovery is opt-in and is limited to finite freelance hours within player-configured operating-cost, electricity-cost, and reliability limits. It defers to a pending player schedule, cannot create unpaid cost, and can never buy, submit, release, or modify competition/product progress. Its bounded decision and reason are persisted visibly.
- **Persistence and safety:** Schema-5 saves migrate in place to schema 6 with initialized career data; malformed career values safely recover through the normal state validator. Schedule edits are sent as one Worker batch with the run command so a React/Worker race cannot run a stale partial allocation.
- **Scope boundary:** This authorizes personal schedule, savings/electricity, local-model workloads, quantization, freelance work, one competition, one product, and bounded offline policy only. It does not authorize additional pipelines, transient model catalogues, characters, attention systems, narrative, labor, startup, or laboratory systems.
- **Evidence policy:** Engine invariants/property scenarios, the deterministic career balance sweep, and pinned portrait browser cases cover route viability, opportunity cost, no-wait exploit, migration, persistence, offline failure/recovery, 320/393 controls, keyboard operation, 200% text, and reduced motion. Fresh independent verification remains required.
- **Reversal condition:** Rebalance routes, tier criteria, offline caps, or the exit condition only with a later explicit decision backed by deterministic and browser evidence.

## D-011 — Evaluation, Failure, and Replay

- **Decision:** The owner authorizes a bounded deterministic extension of the existing single-pipeline Bedroom Career loop: public versus private evaluation, causal failure/reliability consequences, five replayable endings, and information-only diagnostic memory. It is a complete in-scope product slice, not a prototype.
- **Evaluation contract:** Public previews expose a visible benchmark proxy. Paid private evaluation records coverage, cost, and a categorical evidence assessment only (`not-run`, `inconclusive`, `credible`, `at-risk`, or `failed`); no latent exact capability or hidden private numeric score is persisted or shown. Repeated public previews can raise durable leakage risk. Private coverage can lower leakage and shifted-input uncertainty but never guarantees success.
- **Failure contract:** Product service work can accumulate distribution-shift risk and recorded reliability incidents. Capital commitments against unresolved constraints can accumulate hardware debt and unpaid-cost pressure. Repeated model/quantization changes can create tutorial-loop warnings. A bounded append-only ledger records warnings, ignored warnings, incidents, and each ending's direct causes, contributing factors, correlations, player-visible hypotheses, and unknowns.
- **Ending contract:** The deterministic, command-reachable endings are Public Leaderboard Hero, Product Reliability Collapse, Hardware Debt Spiral, Tutorial Loop, and Honest Independent Builder. Every automatic ending requires its specific accumulated causal pattern, irreversible choice or history, and escalating/ignored warning evidence; Honest Independent Builder is an explicit player conclusion gated by visible sufficient evidence. A closed run is frozen except for deterministic same-seed restart or next-seed replay.
- **Meta-progression contract:** Completing an ending records one diagnostic unlock and completed-ending history across resets. Unlocks expose explanation only—no production, money, quality, reliability, coverage, or other flat gameplay bonus. Each replay begins with a fresh pipeline/economy state.
- **Persistence and compatibility:** Schema 6 / content `bedroom-career-1` migrates in place to schema 7 / content `evaluation-replay-1`, preserving prior career data and initializing evaluation, ending, and meta state. Current malformed or dangling evaluation/postmortem data safely falls back through the existing integrity validator. The bounded ledger retains referenced postmortem evidence for a frozen ending.
- **Evidence policy:** Fixed ending scenarios, arbitrary command/persisted-state properties, 121-seed deterministic balance sweep, schema migration/restore coverage, and repository-pinned Playwright cover public/private distinction, payment failure/recovery, 320/393 portrait constraints, keyboard/touch controls, reduced motion, text scaling, causal postmortem accessibility, reload/restart/meta persistence, offline reload, and retained PWA/update recovery suites.
- **Scope boundary:** This authorizes no researchers/characters, creator/hype/fear/attention systems, audience economy, extra or parallel pipelines, startup/labor/laboratory progression, narrative expansion, or transient model catalogue. Existing deterministic local tiers and the one Bedroom Career loop remain the sole technical/economic context.
- **Reversal condition:** Change causal thresholds, evidence bands, ending criteria, or diagnostic language only through a later explicit decision with deterministic and browser evidence; never replace accumulated-cause endings with opaque random rolls.

## D-012 — Initial-color emoji command deck

- **Decision:** Rehaul the complete current Bedroom UI using the initial forest/acid/amber/cyan terminal palette and one reusable code-native emoji/Unicode visual language. Use the approved synthesis: compact rail for Build/live observation, warm cards for Jobs/Career, dispatch progression for active jobs, comparison deltas for Upgrades, and gauges/causal line grammar for Inspect. Do not use generated raster art, decorative pipes, a Webdings dependency, or page-specific themes. Reuse the same emoji for semantically interchangeable components.
- **Workstation contract:** Workstation Expansion I remains one ordered pipeline. Starter renders source + three process positions + sink; expansion renders source + six process positions + sink. New positions begin empty/bypassed, and expansion adds no compute, memory, hardware, queue, second pipeline, or manual stage-stepping mechanic.
- **Information contract:** Compact summaries may replace always-visible prose only when every current description, live stat, consequence, requirement, accounting/evidence qualification, uncertainty label, and contextual action remains available from a labeled item-level details disclosure using current catalog/simulation data. Touch, pointer, keyboard, screen-reader, 200% text, focus-return, and reduced-motion paths expose equivalent information.
- **Interaction contract:** The first actionable pipeline control and the Jobs selected workload plus Queue 1 action appear above bottom navigation at required short portrait sizes. The expanded rail has no nested vertical scroll trap. Bottom tabs remain the only global routing; Build/Run is presentation only, and the Worker/tick engine remains authoritative.
- **Scope boundary:** This is a UI architecture, styling, and interaction-hierarchy change only. It adds no simulation command, content, balance, schema, progression, character, narrative, audio, haptic, remote asset, raster-asset pipeline, or new navigation destination. Existing deterministic, persistence, offline, root/Pages, PWA update, failure/replay, and verification contracts remain mandatory.
- **Evidence policy:** `plan.md` §20.5 is the detailed source of truth. Component tests, pinned Playwright at 320/393 widths including 320×693, 200% text/reduced motion/touch/keyboard/offline paths, above-fold geometry, real screenshot inspection of all five tabs in starter/expanded states, canonical `./scripts/verify`, and a fresh independent Verifier PASS are required.
- **Reversal condition:** Change the palette, shared glyph grammar, pipe-free ordered rail, or item-details contract only through a later explicit owner decision with updated browser and accessibility evidence.

## D-013 — First-session management refinement

- **Decision:** The owner accepts the deployed command deck as the visual and interaction foundation and authorizes the bounded `plan.md` section 20.6 refinement before Research. The dated expert session is useful optional evidence under D-009: it found no P0 defect, rated consistency strongly, and identified early safe batching, cross-tab placement leakage, and explanation-heavy onboarding as P1 issues. Its numeric fun/return ratings are diagnostic, not release thresholds or representative retention data.
- **Preserve:** Queue-time locked quotes, transparent gross/cost/net settlement, advance risk warnings, configured equipment deltas, causal evidence, fixed deterministic speed semantics, bottom-tab navigation, one-pipeline topology, the forest/acid/amber/cyan command deck, and every persistence/PWA guarantee remain mandatory.
- **First-session contract:** Guide queue, settlement, then first buy/install as three finite sequential objectives. Keep complete explanation in Help and Details. The prompt may highlight the sole bottom navigation and contextual action but cannot introduce duplicate page-routing controls.
- **Placement contract:** Details inspection never creates a placement transaction. Placement starts only from an explicit action, may survive the direct Upgrades-to-Build handoff, and is otherwise owned by Build. Jobs, Career, Inspect, Cancel, completion, and incompatible restoration clear it without pipeline mutation. The Build badge and Snap targets represent only a real pending placement.
- **Decision-cadence contract:** Before the first meaningful module purchase, provide at least two forecastable, materially viable routes. Queue 10/64x remains convenient but cannot be the universally dominant zero-intervention starter policy. At least one non-safe alternative has a distinct positive expected payoff and recoverable visible constraint; not every alternative may be framed as guaranteed loss.
- **Presentation contract:** Primary cards lead with one rounded decision metric and outcome language while exact live accounting, warnings, evidence, and uncertainty remain in Details, Inspect, and settlement. Add restrained reduced-motion-safe settlement, milestone, recovery, and next-affordable feedback without hidden rewards or casino pressure.
- **Scope boundary:** No Research, character, creator, fear, audience, workforce, startup, laboratory, extra-pipeline, or narrative system is authorized by this refinement. Bounded current-workload or contract variation may be used only when it preserves workload identity, locked quotes, configured cost, deterministic demand, Worker authority, and ledger semantics.
- **Evidence policy:** Preserve the immutable observation at `.agent/playtests/2026-07-23-command-deck-ux-expert.md`. Deterministic/balance scenarios, component tests, pinned 320/393 portrait browser coverage, 200% text, touch/keyboard/reduced motion, reload/offline/malformed recovery, all retained canonical checks, fresh independent Verifier PASS, and exact-SHA deployment are required. A repeated diagnostic expert playthrough may supplement and refine this evidence but, under D-009, is not an advancement or release requirement.
- **Reversal condition:** Change the accepted command-deck foundation, transparent accounting/causal contracts, or advance from this refinement to Research only through later owner direction backed by the applicable reproducible evidence.

## D-014 — Durable first-session command boundary and explicit scenario fixtures

- **Decision:** The three-step first-session rail is enforced by the deterministic simulation command boundary, not only hidden or disabled React controls. A genuinely new run accepts exactly one Interactive Chat job before its first settlement; queued alternatives and batches are rejected until that settlement is recorded. Existing saves remain established sessions through a safe, resealed migration path.
- **Scenario boundary:** `createEstablishedScenarioState()` is an explicitly documented deterministic fixture for long-run balance and regression scenarios. It is never a production startup path or player command, so tests can model an established workstation without creating a bypass around onboarding.
- **Gesture boundary:** A touch beginning on a module-library card keeps native horizontal drawer panning when movement is horizontal; an unambiguously non-horizontal drag begins the same explicit placement transaction used by pointer/tap paths. Manual reduced-motion cancels running transitions immediately.
- **Reason:** D-013 requires onboarding to survive reload/offline recovery and placement to be intentional, while retained balance and browser regressions need a named way to test established-state behavior without silently evading the new first-session contract.
- **Evidence policy:** Engine migration/command tests, first-session route balance scenarios, pinned 320/393 Playwright coverage, drawer touch-pan/drag cancellation coverage, and the canonical verification command remain required.
- **Reversal condition:** Relax or replace the command guard, scenario fixture, or gesture distinction only through an explicit product decision with updated deterministic and browser evidence.

## D-015 — Corruption-safe first-session recovery and cancellation focus

- **Decision:** A current schema-7 save may be resealed after benign persistence damage only when its first-session progress is coherent with the persisted pipeline. Queue-start state has no queued task; observe state names the sole queued or active Interactive Chat starter; advanced unsealed state must also corroborate that starter with the recorded Interactive Chat settlement. A malformed, dangling, fabricated, or uncorroborated current guide falls back to a fresh guided run rather than unlocking queue batches. Validly sealed established saves and schema-7 saves that predate the guide retain the D-014 compatibility migration.
- **Recovery boundary:** Clearing the waiting accepted starter atomically resets the guide to its initial Queue 1 state. It never leaves a persisted observe-settlement rail that has no remaining starter task.
- **Focus boundary:** Beginning placement from Build Details retains the invoking module control as the cancellation origin. Escape and the explicit Cancel action clear the pending transaction and return focus to that still-connected origin; completion, incompatible recovery, touch cancellation, and ordinary tab changes clear state without fabricating a focus target.
- **Reason:** The rail is a durable command authorization boundary, so field-shaped state must not convert save repair into a Queue 10 bypass or a restart-persistent deadlock. Cancellation must preserve keyboard continuation after an explicit placement action.
- **Evidence policy:** Candidate-owned engine tests plus immutable round-039 verifier unit/browser regressions cover fabricated current guide data, clear/reload/retry recovery, Escape, and explicit Cancel at 393px. The canonical verification command remains required.
- **Reversal condition:** Relax this fail-closed recovery or focus-return rule only through explicit product direction with updated deterministic, persistence, and browser evidence.

## D-016 — Integrity-authoritative completed-guide recovery

- **Decision:** A schema-7 record missing `firstSession` is eligible for the documented pre-guide migration only when its original integrity seal validates before migration supplies the legacy-complete sentinel. An integrity-stale record missing that field falls back to a fresh guided run.
- **Recovery boundary:** An integrity-stale current record claiming `complete` must corroborate the recorded meaningful paid module through both owned inventory and a compatible currently installed pipeline slot, in addition to D-015's starter settlement evidence. Mere ownership cannot recover the Queue 10 relaxation. A valid original integrity seal remains authoritative historical evidence of the completed buy/install objective, so legitimate later removal or replacement of that module remains valid and reloadable.
- **Reason:** This separates authentic pre-guide saves and legitimate post-onboarding reconfiguration from field-deletion or ownership-only recovery bypasses, without turning the finite onboarding objective into a permanently pinned pipeline topology.
- **Evidence policy:** Candidate-owned engine tests and immutable round-040 verifier unit/browser regressions cover stale missing-guide fallback, sealed legacy migration, uninstalled ownership forgery, topology-backed stale recovery, and sealed later reconfiguration. Canonical verification remains required.
- **Reversal condition:** Change the seal authority, legacy migration, or recovery corroboration rule only through explicit product direction with updated persistence and browser evidence.

## D-017 — Ledger-correlated stale first-session repair

- **Decision:** A current schema-7 save whose integrity seal is stale may retain advanced first-session progress only when the retained ledger contains both the exact Interactive Chat settlement record for the recorded starter task and, once a module is named, the exact paid `BUY_MODULE` accounting record for that module. A stale `complete` guide also retains D-016's owned-and-installed topology corroboration. Current money, inventory, installed topology, and `lastSettlement` are insufficient by themselves because they can describe later work or fabricated state rather than the required commands.
- **Seal and history boundary:** A valid original seal remains authoritative for sealed legacy migration and legitimate post-completion reconfiguration, including later removal or replacement. The ledger is intentionally bounded; if its required onboarding evidence has rolled out, an integrity-stale save falls back to the fresh guided run rather than treating mutable fields as proof.
- **Reason:** This distinguishes a fabricated owned/installed module from a real paid module command while preserving benign stale-save recovery after later settlements overwrite `lastSettlement`.
- **Evidence policy:** Candidate-owned engine tests plus immutable round-041 verifier unit/browser regressions cover forged ownership, forged installed completion, pending paid purchase, later-work recovery, raw 320×693 and 393×742 geometry, and existing first-session/migration paths. Canonical verification remains required.
- **Reversal condition:** Change the required retained records, bounded-history fallback, or integrity authority only through explicit product direction with updated deterministic and browser recovery evidence.

## D-018 — Short-portrait Jobs navigation safety reserve

- **Decision:** At the raw 320×693 Jobs entry state, the selected playable
  workload label and Queue 1 action must retain at least 8 CSS pixels of
  measured clearance above fixed Primary navigation. The same measurement is
  retained at 393×742. Equality at the navigation boundary is not sufficient.
- **Layout boundary:** Only narrow, short Jobs content contracts its inherited
  main-flow spacing. Build ordering, normal 393×742 rhythm, time-speed
  semantics, Worker authority, and bottom-tab routing remain unchanged.
- **Reason:** Exact Ubuntu evidence for V-052 showed a 1.078125px Queue 1
  overlap despite a macOS boundary pass. A quantitative reserve makes the
  required raw portrait affordance robust to platform font metrics rather than
  relying on subpixel coincidence.
- **Evidence policy:** Candidate-owned pinned Playwright measures raw
  `.app-scroll-region` position and both selected-workload and Queue-action
  clearance at 320×693 and 393×742. Retained 200%-text, short-portrait,
  command-deck, clear-waiting, reload, offline, and canonical checks remain
  mandatory.
- **Reversal condition:** Change the 8px floor or short-portrait spacing only
  through explicit product direction backed by cross-platform portrait and
  accessibility evidence.

## D-019 — App-session Career schedule draft

- **Decision:** The four-route Career composer is an App-session-only draft.
  The Worker remains authoritative for committed schedule, outcomes,
  persistence, restore, reset, replay, and rejection messages. An unfinished
  draft is never written to storage and is not a Worker command on its own.
- **Synchronization boundary:** Initialize from the restored Worker schedule at
  app-session start. Ignore ordinary Worker publication identity, ticks,
  speed/pause changes, and tab remounts. Replace the draft only after a Worker
  confirms a completed evening, a reset/replay, or a run ending. A reload may
  discard an unrun draft and restore only the durable Worker schedule.
- **Command boundary:** Running an evening sends the existing ordered batch of
  all four `SET_EVENING_ALLOCATION` commands followed by one `RUN_EVENING`.
  Local quarter-hour/cap validation makes that batch finite and bounded; no
  Redux/Zustand/XState, schema change, extra persistence key, or new Worker
  command is introduced.
- **Atomic revision boundary:** A runtime-valid complete Career batch contains
  each route exactly once followed by `RUN_EVENING`. The Worker applies that
  known batch against an empty unpublished allocation schedule, then publishes
  only its final outcome. This lets a valid restored schedule be revised
  without an intermediate overbook rejection or partial durable schedule;
  unrelated command batches retain their established ordering semantics.
- **Exact-once UI boundary:** The existing durable Worker request ID is returned
  to the Career controller. It synchronously locks the singular Run control
  before posting and unlocks only after that request or a later monotonic
  acknowledgement is persisted and published. The lock is App-session UI state,
  not a simulation command or persistence field; a Worker rejection releases it
  while retaining the draft.
- **Failure boundary:** A Worker rejection leaves the valid local draft intact
  and remains visible in the Career composer until a later successful evening
  closes it.
- **Reason:** Worker ticks structured-clone nested allocation objects. Syncing
  a view-local draft from that object identity erased player work roughly every
  500ms, including between ordinary human-paced edits.
- **Evidence policy:** Candidate unit, Worker/protocol, durable-publication,
  and pinned Playwright coverage exercise cloned tick publications, 1×/64×,
  paused Jobs, tab visits, keyboard/touch entry, reload, malformed restore,
  rejection, one atomic durable evening, 320/393 portraits, and repeated
  human-paced interaction.
- **Reversal condition:** Change this ownership or persistence boundary only
  through explicit product direction with equivalent Worker, persistence, and
  browser evidence.

## D-020 — Storage-confirmed Career Run acknowledgement

- **Decision:** A Worker `STATE` response and a durable acknowledgement are
  distinct. A Career Run remains in flight after an in-memory response whose
  save fails; its request ID advances the App-session exact-once lock only
  after a successful persistence write has published a state that includes the
  request.
- **Recovery boundary:** Worker responses are ordered. Therefore a later
  successfully persisted Worker response, including a normal tick publication,
  safely acknowledges every previously observed request ID represented by that
  snapshot. This clears the Run lock without reposting the evening. While a
  save is failing, Career visibly explains that it is retrying, keeps Run
  disabled, and preserves the in-memory result so freeing storage can recover
  automatically.
- **Reason:** Treating every Worker response as durable allowed a failed
  localStorage write to unlock Run and invite a duplicate evening even though
  the first result would disappear on reload.
- **Evidence policy:** Candidate hook coverage and pinned 393px Playwright
  force `QuotaExceededError`, prove Run remains locked until a later persisted
  Worker state, check the visible recovery message, and retain
  the immutable round-052 verifier unit/browser regression. Canonical
  verification remains required.
- **Reversal condition:** Change the response/persistence distinction or the
  retry acknowledgement watermark only through explicit product direction with
  equivalent deterministic, storage-failure, and browser recovery evidence.

## D-021 — Career hierarchy remains presentation-only

- **Decision:** Phase 2 reorganizes the existing one-evening Career loop but
  does not alter route availability, progression, command semantics, state,
  or balance. All four existing evening routes remain available from the first
  evening. Product income and maintenance benefit communicate their existing
  lifecycle conditions; they are not new route locks.
- **Locked-state interpretation:** The required locked Career screenshot uses
  the existing locked local-model tier in the Model tiers and quantization
  disclosure. It demonstrates the applicable established Career capability
  lock without inventing a new route gate or mechanic.
- **Information boundary:** Current projections are pure views over the
  existing authoritative route/accounting functions. Compact money uses shared
  cents-or-mills precision while Details retains three-decimal accounting; the
  Worker, ledger, and Inspect remain authoritative.
- **Reason:** `plan.md` authorizes a Career action hierarchy and explicitly
  forbids new mechanics, pages, assets, framework, or theme work. A visual
  route lock would misrepresent the existing playable first-evening choice.
- **Evidence policy:** Catalog/projection/component tests plus pinned 320/393
  browser deck cover empty, partial, full, rejected, completed, locked,
  exit-ready, keyboard, touch, focus, text-scale, reduced-motion, disclosure,
  persistence, offline, and recovery behavior. Canonical verification remains
  required.
- **Reversal condition:** Change route availability, projection authority, or
  locked-state interpretation only through explicit product direction with
  corresponding deterministic and browser evidence.

## D-022 — Response-bound Career completion feedback

- **Decision:** A submitted Career projection belongs only to its exact Worker
  response ID. A response that does not complete an evening invalidates that
  projection immediately; it can never be consumed by a later command. A
  direct safe-offline action captures its own pre-command snapshot and renders
  a compact result only from its own completed Worker response and durable
  acknowledgement.
- **Durability boundary:** This response identity is presentation lifecycle
  state only. D-020's persisted acknowledgement remains the authority for
  unlocking the singular Career Run action; no Worker command, durable state,
  schema, ledger behavior, route availability, or balance changes.
- **Reason:** A rejected zero-hour batch previously remained pending and
  mislabeled a later safe-offline four-hour completion as zero hours and zero
  money.
- **Evidence policy:** Candidate-owned repeated Playwright and immutable
  round-055 V-061 regression exercise rejected submission followed by safe
  offline completion; retained persistence, recovery, and canonical checks
  remain required.
- **Reversal condition:** Change completion-feedback attribution only through
  explicit product direction with equivalent response-ordering, durable-save,
  rejection, and offline-recovery evidence.

## D-023 — Worker-bound Career recap snapshots

- **Decision:** A transient Career recap uses one exact ordered Worker response
  boundary: durable request ID, state immediately before that command, and
  state returned by that command. Its night identity, projection baseline, and
  next-decision copy are derived only when that matching response arrives. A
  React state snapshot taken when the player clicks is never a recap boundary.
- **Concurrency boundary:** Multiple valid Career commands may be posted before
  React renders any response. The later command therefore uses the Worker
  state immediately after earlier ordered commands, even when the browser UI
  observed neither intermediate publication. A non-completing response still
  invalidates its own recap under D-022.
- **Durability boundary:** The boundary is App-session presentation data only.
  D-020 still controls exact-once Run acknowledgement: no recap is displayed
  until the matching request or a later ordered response is durably persisted.
  No Worker command, state, schema, ledger, route, or balance rule changes.
- **Reason:** A Run followed synchronously by safe offline work queued two
  valid commands before either response rendered. The offline action captured
  the stale pre-Run React count and incorrectly labeled its durable second
  completion as Night 1.
- **Evidence policy:** Candidate hook coverage batches the two Worker responses
  and proves the later response retains its immediate pre-command state.
  Candidate-owned and immutable round-056 V-062 Playwright probes repeatedly
  prove the visible Night 2 recap; immutable V-061, human-paced draft, durable
  save/recovery, and canonical checks remain required.
- **Reversal condition:** Replace this response-bound presentation lifecycle
  only through explicit product direction with equivalent concurrent-command,
  durable-save, rejection, reload, and recovery evidence.

## D-024 — Ordered Career response-boundary delivery

- **Decision:** `useSimulation` retains ordered durable Worker response
  boundaries in a small pending queue until the App processes them through the
  last delivered request ID. Functional React state updates append each
  boundary, so callbacks released in one browser task cannot overwrite an
  earlier response before render.
- **Consumption boundary:** Career processes the queue in Worker order and
  derives each recap only from its matching request boundary. A non-completing
  response clears only a recap carrying that same request ID; it cannot erase a
  prior completed recap. The App drains processed boundaries immediately, so
  the queue contains only unprocessed callbacks rather than a second durable
  event system.
- **Durability boundary:** This remains transient presentation lifecycle data.
  D-020's persisted acknowledgement watermark still controls when a stored
  recap is displayed; no Worker command, simulation state, schema, ledger,
  route, or balance behavior changes.
- **Reason:** V-063 showed that one `lastWorkerResponse` snapshot loses an
  ordered completed Run response when React batches it with a later valid
  zero-hour safe-offline response.
- **Evidence policy:** Candidate hook coverage emits two real ordered Worker
  responses before a render and verifies both are retained then consumed.
  Candidate and immutable V-063 browser probes buffer/release the two real
  callbacks together; immutable V-061/V-062, human-paced, persistence, and
  canonical checks remain required.
- **Reversal condition:** Replace this bounded presentation queue only through
  explicit product direction with equivalent batched-response, durability,
  rejection, and recovery evidence.

## D-025 — Per-request Career feedback transaction registry

- **Decision:** The App keeps a small, Career-only, in-session registry keyed
  by the existing Worker request ID. Every player-submitted scheduled evening
  and direct safe-offline apply receives its own entry; policy saves and other
  commands receive none. An entry holds only the local schedule draft where a
  Run needs it, whether its exact response was claimed, and a transient recap
  awaiting durable acknowledgement.
- **Ordering boundary:** Career processes the existing D-024 Worker boundary
  queue in Worker order. It claims an entry only for the matching response ID
  and derives the recap from that response's immediate before/after snapshots.
  Claiming, completion, invalidation, and durable draining are exactly-once;
  duplicate or unrelated responses are inert.
- **Durability and cleanup boundary:** D-020 remains authoritative. A completed
  entry is displayed only after its request ID is at or below the durable
  watermark, including a later persisted response/tick. A non-completion
  removes only its own entry; it cannot replace or erase an earlier completed
  entry. Every acknowledged or orphaned entry is removed, and the registry is
  cleared when the run ends; it is not persisted and naturally ends with the
  App session.
- **Reason:** V-064 showed that one mutable safe-offline reference was
  overwritten by a later apply while a policy save and zero-hour apply were
  queued before React rendered. The first durable four-hour completion then
  had no retained local recap.
- **Evidence policy:** Pure transaction tests cover independent entries,
  duplicate-claim prevention, non-completion, D-020 draining, and a
  three-response apply/save/apply batch. Hook coverage retains all three exact
  before/after boundaries. Candidate and immutable round-058 Playwright tests
  buffer and release the three real Worker responses together; retained
  V-061/V-062/V-063, human-paced, persistence/recovery, and canonical checks
  remain required.
- **Reversal condition:** Replace this request-keyed presentation lifecycle
  only through explicit product direction with equivalent ordered-boundary,
  durable-acknowledgement, multi-request, rejection, and recovery evidence.

## D-026 — Production dependency boundary excludes Vite build tooling

- **Decision:** `react` and `react-dom` remain production dependencies because
  they are imported by the browser entrypoint. `vite` and
  `@vitejs/plugin-react` are development dependencies: they are imported only
  by Vite configuration or invoked by repository build, preview, fixture, and
  Playwright workflows; they are never shipped as a browser runtime import.
- **Lock boundary:** Keep their existing pinned versions and classify the
  complete Vite/PostCSS transitive chain as development-only in
  `package-lock.json`. Do not suppress, filter, or weaken the production audit:
  `npm audit --omit=dev --audit-level=high` remains the release check and must
  report zero high/critical production findings.
- **Reproducibility boundary:** `./scripts/setup`, local build/preview, pinned
  Playwright, verification lanes, and Pages deployment use ordinary locked
  `npm ci`, which includes dev tooling. A production-only install contains the
  two browser runtime packages and can audit independently without the build
  chain.
- **Reason:** V-065 correctly identified high advisories in Vite's build-time
  PostCSS/nanoid chain while those packages were misclassified as production
  dependencies. Reclassifying the boundary fixes the real production audit
  model without hiding an advisory or changing application behavior.
- **Evidence policy:** Candidate test reads manifest/lock boundaries and the
  browser versus build imports. Clean `npm ci --omit=dev`, production audit
  JSON/tree, clean full setup, build, pinned browser suites, and canonical
  verification must all pass. Broad development-chain advisories remain
  documented rather than being relabeled as production-safe.
- **Reversal condition:** Move a tool back to `dependencies` only when a
  shipped runtime process imports it; accompany that change with a fresh
  production dependency audit and release-security evidence.

## D-027 — Selected-stage module inventory stays a narrow shared selector

- **Decision:** Build and Upgrades share only `selectModuleInventory`: a pure
  view of the existing module catalog against current Worker state. It exposes
  `Owned`, `Affordable / available`, and `Locked` entries with live ownership,
  cash requirement, installed state, and selected-stage compatibility.
- **Presentation boundary:** Each section defaults to three relevant cards;
  `Show every module (17)` is the explicit route to the complete catalog. In
  Build, the selected rail stage's installed item ranks first, then compatible
  placement choices. In Upgrades, a paid owned module ranks first so a recent
  purchase retains its named `Place in Build` handoff without reopening the
  catalog. No ranking writes state or changes affordability, ownership,
  placement, capacity, or simulation rules.
- **Interaction boundary:** The selected stage is transient App presentation
  state. Existing Details, explicit placement, pending tray, compatible snap,
  drag, cancellation, focus restoration, and single ordered pipeline remain
  the only mutation paths. Workstation Expansion I still adds only three empty
  process positions (3 → 6); it does not claim compute or memory gain.
- **Reason:** Build and Upgrades previously duplicated ownership and
  affordability ordering while the full catalog repeated decisions. The one
  selector removes that proven duplication without creating a generic
  inventory framework, new page, mechanic, state schema, or Research-facing
  abstraction.
- **Evidence policy:** Selector/component coverage verifies grouping, live
  funds, ownership, compatibility, requirements, and shared comparison delta.
  Pinned browser coverage verifies 320/393 portrait states at 100%/200%, every
  item route, empty expansion positions, explicit placement, cancellation,
  keyboard, touch drag, sticky tray clearance, and retained first-session,
  upgrade, expansion, persistence, PWA, and Career suites.
- **Reversal condition:** Add a broader catalog abstraction only after a
  second independently implemented consumer demonstrates the same domain
  lifecycle; otherwise keep this selector module-specific.

## D-028 — Selected Build context favours compatible placement at scaled portrait widths

- **Decision:** In a selected Build stage, the installed module remains first;
  compatible owned alternatives then precede incompatible owned modules. The
  existing paid-owned priority remains for Upgrades, where no pipeline stage is
  selected. At portrait widths through 31rem, the active placement tray stacks
  its explanatory copy and Cancel target rather than compressing them into a
  single row.
- **Boundary:** This is presentation-only ordering and responsive layout. It
  does not alter catalog membership, ownership, affordability, compatibility,
  capacity, placement commands, sticky-tray semantics, or simulation state.
  The tray retains the existing no-scroll page model and cancellation/focus
  route.
- **Reason:** V-066 found paid incompatible modules taking a default compact
  Build position before compatible placement choices. V-067 found a 200%-text
  tray's copy and cancellation action overlapping or leaving the viewport at
  320×693 and 393×742.
- **Evidence policy:** Keep the pure selected-stage ordering regression and
  the immutable V-063 probe. Candidate portrait coverage must inspect the
  320×693 and 393×742 200%-text tray, assert its geometry and cancellation,
  and retain 100%/200% Phase 3, first-session, expansion, and selected-stage
  browser coverage.
- **Reversal condition:** Change the narrow ordering or portrait stack only
  with a replacement that preserves explicit placement, visible cancellation,
  and the same compatibility-before-incompatibility evidence.

## D-029 — Dual-runtime adversarial probes remain in the static gate

- **Decision:** Playwright adversarial probes under
  `.agent/verification/**/*-adversarial.mjs` remain ordinary ESLint inputs.
  Their Node orchestration and browser `page.evaluate` callbacks receive only
  the corresponding Node and browser globals through a narrow flat-config
  override. The verification directory is not ignored, and older probes that
  intentionally declare their own narrower globals retain that lint path.
- **Boundary:** This is static-tooling configuration only. It changes no
  production code, browser behavior, simulation, Worker, persistence, PWA,
  verifier report, test assertion, or lint rule severity.
- **Reason:** CI Verify run `31622985993` linted the round-064 adversarial
  probe after that verifier artifact was committed, while the candidate's
  earlier canonical lint had run before the artifact existed. Default
  JavaScript globals then rejected its legitimate `process` and browser-callback
  references as undefined.
- **Evidence policy:** The exact CI lint command, direct adversarial-file lint,
  syntax check, immutable round-064 browser probe, full canonical gate, and
  startup cleanup must pass. Do not replace this with an ignore, a blanket
  no-undef suppression, or edits to immutable verifier evidence.
- **Reversal condition:** Expand or replace the file pattern only when a new
  committed verifier probe has a documented execution model and equivalent
  static/browser evidence.

## D-030 — Compact money summaries and Inspect decision order

- **Decision:** One small currency presentation policy serves non-accounting
  HUD, card, target, quote, and settlement summaries. A compact value shows
  cents by default and promotes itself to mills when it needs that precision;
  an explicitly additive settlement row promotes its related accounting
  equation together. Details, Inspect comparison/accounting, and
  ledger-adjacent disclosures explicitly remain mill-precise.
- **Career precision boundary:** Cash, Savings, and lifetime totals are
  independent compact values. Each Career route or completed-evening equation
  may promote only its own displayed accounting terms together; a mill-bearing
  route preview never promotes an unrelated quick resource.
- **Independent disclosure boundary:** A standalone Career action cost and a
  Build warning payout are compact summaries, so both call the shared compact
  formatter rather than carrying raw money literals. The private-evaluation
  action's `$0.75` price therefore remains independent of exact evaluation
  evidence and any route equation.
- **Settlement ledger boundary:** Settlement event sentences are accounting
  disclosures. Gross payout, configured cost, signed net, paid and unpaid
  portions, and the cash floor all call the fixed-three-decimal formatter in
  every success and failure branch. This changes presentation only; the
  settlement equation and money arithmetic remain unchanged.
- **Capital and exit ledger boundary:** Module, hardware, and expansion
  purchase or insufficient-funds events, plus the Bedroom exit savings
  milestone, are durable accounting records and use fixed-three currency.
  Purchase controls remain compact. Existing cents-era purchase records remain
  accepted only as historical provenance during safe stale-save recovery; new
  records are never written at cents precision.
- **Tier requirement boundary:** Career model-tier requirements are compact
  choice-card copy. Their visible monetary thresholds use the shared
  cents-default formatter while their catalog eligibility criteria remain
  unchanged.
- **Exit target boundary:** The Bedroom Developer exit savings requirement is
  one engine-owned threshold. Its visible Career progress target reads that
  threshold through the shared compact formatter, while the adjacent current
  savings remains an explicit fixed-three accounting disclosure and the durable
  exit ledger stays fixed-three.
- **Quote-range precision boundary:** Queue 10 is a non-additive preview, not
  a settlement equation. Its first and last labels format each displayed
  endpoint independently; undisplayed reserved quotes never promote either
  endpoint to mills. Queue-time quote locking and the separate settlement
  equation remain unchanged.
- **Screen-order boundary:** Inspect keeps the existing configuration panel
  and comparison component, but its first diagnostic content is a compact
  dominant-bottleneck, baseline-delta, and latest-causal-evidence strip.
  First-session guidance, upgrade feedback, and time controls follow it rather
  than displacing the current decision. No command, Worker state, persistence,
  simulation calculation, topology, or money arithmetic changes.
- **Responsive boundary:** Header controls retain their established accessible
  names while their short visible labels, intrinsic resource columns, 44px
  minima, and bottom-tab truncation prevent enlarged text from fragmenting
  words or creating horizontal overflow. Bottom-tab scroll positions remain
  per-tab presentation state.
- **Reason:** The same live money appeared with local formatting rules across
  cards, HUD, targets, and settlement text, while Inspect's first viewport
  buried the current bottleneck/baseline/evidence under general guidance.
  A shared formatter and one existing comparison surface remove only that
  demonstrated drift. V-070 additionally showed that a Queue 10 label was
  borrowing mills from undisplayed intermediate quotes despite not being an
  additive accounting row. V-071 found the inverse boundary drift: independent
  Career/Build summaries retained raw mill/zero literals while an Inspect
  failed-settlement sentence mixed compact zeros with accounting values.
- **Evidence policy:** Currency unit coverage locks cent/mill and signed
  equation behavior and the independent Queue 10 endpoint boundary. Pinned
  command-deck browser coverage captures every tab for starter and expansion at
  320×693 and 393×742, checks target/overflow and per-tab scroll geometry, and
  captures the Inspect strip at 200% text with reduced motion. The Queue 10
  browser regression persists all ten locked quotes after the preview and
  verifies the cent-exact range labels despite mill-bearing middle quotes.
  Candidate engine/component/browser coverage additionally locks the compact
  private-evaluation action, compact no-model warning, and exact failed ledger
  sentence through reload. The unchanged round-068 adversarial probe remains
  required.
  Retained Details focus, glyph/status, warnings, first-session, persistence,
  PWA, Career, and canonical suites remain required.
- **Reversal condition:** Replace this policy only with a demonstrated
  accounting-display requirement that preserves an equally explicit exact-value
  route and the same portrait/reduced-motion evidence.

## D-031 — State-derived first-session primary-action handoff

- **Decision:** The finite first-session rail presents one contextual next
  action from durable simulation state: queue the safe Interactive Chat
  starter, observe its settlement, earn the exact remaining amount for the
  recommended Precision Cleaner in Jobs, buy it once affordable, then begin
  placement in Upgrades and manually select Build to place it. A valid
  already-purchased alternative remains named by the existing engine-owned
  first-session progress rather than being replaced or invalidated.
- **Presentation boundary:** A narrow pure UI selector may observe the durable
  guide, resources, job state, owned/installed modules, and the transient
  pending placement. It never dispatches, navigates, persists, changes
  economy, or changes guide validation. The bottom tab remains the only route
  between areas; starting the recommended placement leaves the player in
  Upgrades with their scroll/input intact, and selecting Build is explicit.
  Jobs keeps its settlement and recovery record visible when the starter
  fails; the guide names that recovery instead of replacing its reason.
- **Priority boundary:** Until the guide completes, Build's current objective
  no longer promotes the $45 Workstation Expansion, Jobs demotes Queue 10 and
  hides the optional target picker; when the required tab has moved to
  Upgrades or Build, Jobs also demotes Queue 1. Upgrades puts the named
  recommended module before the expansion, rigs, and remaining catalogue.
  Existing lower choices remain available and no second onboarding routing
  control is added.
- **Details boundary:** Upgrades retains exactly one primary item Details
  disclosure. During onboarding the recommended module owns that initial
  disclosure; after completion the established equipped-rig default remains.
- **Reason:** The live first session previously described a generic buy/install
  goal while a premature expansion objective and several equally styled actions
  competed with it. A single state-derived handoff makes the required
  cross-tab sequence legible without inventing a state framework, new
  navigation, or a tutorial rewrite.
- **Evidence policy:** Pure selector coverage enumerates queue, observe,
  shortfall, affordable purchase, owned handoff, pending placement, completion,
  failed-settlement recovery, and valid alternate purchase states. Pinned
  Playwright coverage verifies manual cross-tab routing, scroll/input
  preservation, failure without pipeline loss, persistence/reload, touch,
  keyboard, reduced motion, and 320×693, 375×667, and 393×742 portrait
  layouts, alongside retained PWA/offline/Phase 3 regressions and canonical
  verification.
- **Reversal condition:** Replace the recommended-module order or manual tab
  handoff only with an explicit product decision that preserves transparent
  settlement/failure disclosure, explicit placement, no surprise navigation,
  and equivalent mobile browser evidence.

## D-032 — Contextual global chrome after plan §20.7

- **Decision:** Owner-authorized post-§20.7 presentation work keeps identity,
  live resources, and the one bottom navigation grammar permanent. Simulation
  time plus the current warning compress into a native `details` summary that
  names the exact active speed and warning. Its unchanged speed buttons and
  full warning evidence remain available on demand; selecting a speed closes
  the disclosure and returns visual priority to the current tab. Help and
  motion likewise share a native header disclosure. Dismissing Quick Start
  returns focus to that visible disclosure summary. Build's existing
  presentation toggle now says Configure/Observe only; it dispatches no new
  command.
- **Boundary:** No Worker message, simulation calculation, schema, persistent
  state, tab routing, tab-scroll restoration, onboarding state, Career draft,
  Jobs settlement, placement transaction, resource semantics, PWA, or bottom
  navigation behavior changes. Full warning copy and the existing Details
  control remain in the simulation disclosure. The speed labels remain exactly
  1×/4×/16×/64× and motion remains visual-only. No automatic navigation,
  hidden required consequence, new framework, design system, or speculative
  control is introduced.
- **Reason:** Raw 320×693/393×742 first viewports spent roughly 106–109px on
  the header and another 133–139px on permanent global time/warning controls
  before the active tab's guide, action, or diagnostic. The presentational
  disclosures retain all evidence and 44px reachability while giving the
  active tab earlier first-viewport priority.
- **Evidence policy:** Candidate browser coverage captures starter and
  expansion states of every tab at 320×693 and 393×742, raw and 200%-text
  reduced-motion geometry, no horizontal/nested scroll, 44px controls,
  keyboard and touch opening, Help focus return, warning Details, tab-scroll
  restoration, Career-draft handoff, pointer/touch drag, persistence/reload,
  malformed-save recovery, PWA/offline, and the raw Jobs navigation reserve.
  Retain immutable prior probes and canonical Node 22 verification.
- **Reversal condition:** Replace either disclosure only with an equally
  accessible progressive disclosure that preserves exact simulation controls,
  full warning consequences, visible focus return, raw Jobs reserve, and the
  same portrait/text-scale evidence.

## D-033 — Portrait latest-settlement one-scan accounting boundary

- **Decision:** Owner-authorized post-§20.7 Jobs presentation work makes the
  latest settlement's first level a decision record: delivery outcome, actual
  cash change, workload identity, concise recognition or direct
  cause/recovery, and one next valid cue outside finite onboarding. The finite
  first-session guide continues to own its current action, so that cue is not
  duplicated in the settlement card.
- **Disclosure boundary:** Exactly one native `details` control, labeled
  `Settlement accounting and provenance`, contains the durable task ID,
  locked quote, completed/failed result, full gross-cost-economic-net
  equation, paid/unpaid/cash-floor outcome, actual cash change, and the
  three-decimal rationale. It is regular document flow with native keyboard,
  touch, focus, and screen-reader semantics; no modal, drawer, accounting
  framework, truncation, or hidden required accounting record is introduced.
- **Calculation boundary:** A small pure UI selector assembles the compact
  presentation from the engine-owned `JobSettlement` and existing ledger
  cause/quote. It does not dispatch, mutate, persist, round engine state, or
  change Worker/simulation/economy/schema/ledger behavior. Its displayed cash
  change is `settlement.netChange`; the disclosure separately names the
  economic gross-minus-cost equation, which intentionally differs under the
  cash floor. Its mill rounding is presentation-only and prevents a binary
  residue from incorrectly describing a fully paid cost as `$0.000 unpaid`.
- **Responsive boundary:** At portrait widths through 393px the quote and
  latest-settlement card use one readable column. The later settlement record
  remains below the selected Queue action, preserving raw 320×693 D-018
  Queue/navigation reserve. The summary and existing selected-quote Details
  have 44px minimum targets; no horizontal or nested scroll is introduced.
- **Reason:** Baseline 393px settlement cards had only 143.4px of inline
  width and grew to 254.6px for success, 269.4px for zero-payout failure, and
  343.6px for partial-cash failure while exposing provenance before the
  recovery decision. One full-width outcome record plus on-demand exact
  accounting gives each state a usable first scan without losing its evidence.
- **Evidence policy:** Unit coverage locks success, zero-payout/full-payment,
  partial-cash/payment-floor, no-settlement, and onboarding-cue states.
  Candidate Playwright coverage locks successful, zero-payout, and partial
  failure records at raw 320×693/393×742; native keyboard/touch disclosure,
  reload persistence, 100%/200%-text reduced motion, 44px targets, no
  overflow/nested scroll, global Simulation disclosure coexistence, and raw
  Jobs reserve. Retained drag, Career draft, malformed/reload, PWA/offline,
  and tab restoration lanes remain canonical requirements.
- **Reversal condition:** Replace this progressive disclosure only with a
  similarly native, one-control accessible treatment that retains every exact
  accounting field, actual-versus-economic-net distinction, first-session
  ownership, raw Jobs reserve, and equivalent portrait/text-scale evidence.

## D-034 — Structural latest-settlement causal provenance

- **Decision:** A newly emitted failed Job settlement persists the exact ID of
  its own ledger event. That engine-owned failure event persists the accepted
  settlement task ID and one closed job-failure marker. Jobs may show the
  engine-owned cause only when the settlement ID resolves to a failure event
  with the same task ID and a valid closed marker; it maps the marker rather
  than reading ledger message or `directCause` prose.
- **Compatibility and recovery:** These are optional schema-7 fields. Older,
  bounded-out, missing, stale, malformed, or non-matching provenance has the
  honest `Cause unknown` presentation; it is never inferred from free text or
  borrowed from a later unrelated event. Normal structural validation and
  malformed-save recovery remain authoritative for invalid state.
- **Reason:** V-078 showed that event recency is not causal provenance; V-079
  showed that matching a task-shaped substring can select forged unrelated
  evidence. Durable event identity plus typed engine semantics is the narrow
  association available without changing the simulation model or creating a
  migration framework.
- **Evidence policy:** Candidate engine/selector/UI coverage exercises a real
  Job failure, later Career failure, same-task decoy, changed causal prose,
  malformed relink, legacy absence, restore/reseal, and safe malformed-state
  recovery. Immutable V-079/V-080 regressions, the adversarial offline probe,
  and canonical Node 22 browser lanes remain required.
- **Reversal condition:** Replace this association only with a durable,
  structurally verified settlement-to-event relation that retains honest legacy
  fallback and proves it cannot borrow message-derived or later-event causes.

## D-035 — Untrusted restored ledger canonicalization

- **Decision:** A schema-7 record with invalid or absent integrity is treated
  as untrusted for retained ledger identity. Restore reconstructs the bounded
  ledger's deterministic `evt-{tick}-{sequence}` tail from ordered retained
  events and authoritative `eventSequence`. It keeps a failed settlement link
  only when that reconstructed link still names the first engine event at the
  settlement tick; otherwise it removes the optional link so D-034 renders
  the existing honest unknown. The closed marker remains the only source of
  player-facing cause text; message and `directCause` prose remain ignored.
- **Allocation boundary:** Every append obtains its next ID through one
  collision-aware allocator. Normal restored tails are contiguous again; a
  directly supplied valid-looking retained collision is skipped rather than
  duplicated. Exhausted safe-integer allocation rejects the enclosing
  transactional update instead of committing state without its audit event.
- **Compatibility:** Original-integrity-valid current saves are unchanged.
  Legacy optional settlement provenance remains absent/unknown. A malformed
  ledger tail that cannot be safely reconstructed follows the existing
  structural validation/recovery path rather than inventing provenance.
- **Reason:** V-080 showed a later same-tick Capture event can be relinked as
  a settlement; V-081 showed a predicted future ID can freeze post-restore
  Worker progress. The event order and allocator are engine invariants, unlike
  stale descriptive fields.
- **Evidence policy:** Candidate engine tests cover future-ID repair,
  collision-aware direct allocation, and repeated ticks. Candidate Playwright
  covers 320px stale relink reload/offline and 393px future-ID restore/resume.
  Immutable V-079/V-080/V-081 unit/probe lanes and clean Node-22 canonical
  verification remain required.
- **Reversal condition:** Replace this repair only with an equally narrow,
  deterministic engine-owned identity/authentication mechanism that preserves
  current saves, legacy unknown fallback, unique post-restore allocation, and
  no-free-text causal selection.

## D-036 — Integrity-gated settlement-cause precision

- **Decision:** This supersedes only D-035's stale-link-retention clause: an
  original valid integrity seal is the sole authority for a
  `lastSettlement.ledgerEventId` causal association. When a current-schema
  save has stale, invalid, or absent integrity but otherwise recovers, restore
  may canonicalize retained ledger IDs only for future operational safety and
  must clear that optional link before resealing. Jobs then uses its existing
  honest unknown cause fallback.
- **Boundary:** The recovery retains valid gameplay, settlement accounting,
  task identity, bounded ledger events, and collision-safe later allocation.
  It neither reconstructs a precise cause from IDs, ordering, task fields,
  typed markers, `directCause`, nor message text. Original-integrity-valid
  saves retain the exact engine-written association; legacy optional-field
  absence remains unknown.
- **Reason:** V-082 proved that an attacker can preserve canonical-looking
  IDs, order, tick, sequence, and link while mutating the genuine event's
  closed marker. Identity repair cannot authenticate mutable event semantics;
  removing optional precision at the stale trust boundary is narrower and more
  honest than a new historical-signing or migration system.
- **Evidence policy:** Candidate engine/UI/browser coverage distinguishes a
  valid-integrity later-Career event from stale same-task/marker/relink attacks
  across restore, reseal, reload, and offline reload. Retain collision/tick
  progress, D-033 accounting, portrait, and canonical Node-22 coverage.
- **Reversal condition:** Permit unsealed precise settlement causes only with
  a durable, independently verifiable authentication mechanism for immutable
  event semantics that preserves legacy fallback and no-free-text selection.

## D-037 — Milestone 4 deterministic Research pipeline

- **Decision:** Round-085 implements the explicitly owner-authorized Milestone
  4 Research slice as a small data-driven frontier: bounded hypothesis,
  evidence inspection, goal, team, compute allocation, measurement,
  replication-oriented outcomes, and publication/tool/strategy signals. The
  frontier is partly hidden; project ranges, prerequisites, strategic fit, and
  uncertainty are shown before commitment. Breakthrough, partial, subset,
  failure, useful-failure, and replication-failure outcomes all retain
  knowledge or a reusable next option.
- **Content:** Researcher names and archetypes are original fictional content.
  The roster includes complementary traits, preferences, mentorship, and
  integrity. Orin Kade is the original legendary educator-engineer; his
  `First-Principles Reconstruction` action exposes assumptions and increases
  institutional/tacit retention. Team chemistry and departure retention are
  explicit state, not hidden multipliers.
- **Persistence/compatibility:** Keep schema version 7 to preserve accepted
  migration contracts. Advance content to `research-1`, accept the previous
  `evaluation-replay-1` content during a safe restore, and add a bounded
  default Research state when old valid saves lack the new field. Malformed
  Research state falls back to the safe Research default while retaining only
  structurally recoverable gameplay.
- **Offline boundary:** Research is high-risk and is never auto-run by the
  existing safe freelance offline policy. A pending/active project resumes
  through the deterministic Worker tick path only; offline policy remains
  bounded freelance behavior.
- **UX/accessibility:** Research is a sixth primary destination because it has
  a distinct pending decision. One goal, one visible next action, progressive
  disclosures, explicit disabled prerequisites, 44px controls, keyboard and
  screen-reader labels, reduced-motion-safe progress, and 320/393/200% layouts
  are required. Existing Bedroom navigation, drag, persistence, causal,
  PWA, and offline contracts remain unchanged.
- **Evidence policy:** The same seam must cover normal completion, malformed or
  prerequisite rejection, and lifecycle/reload/departure/offline behavior.
  Deterministic scenario/property/balance tests and committed Playwright
  checks are the independent evidence surface; no acceptance claim is made by
  this decision.

## D-038 — Research progression trust and signature bound

- **Decision:** A current-schema Research object retains frontier, goal, roster,
  team, and knowledge progression during restore only when the original save
  integrity seal is valid and the Research shape/timestamp checks pass. A
  shape-valid object from a stale, invalid, or absent seal falls back to the
  safe Research default; valid sealed progression is preserved.
- **Signature boundary:** First-Principles Reconstruction is an engine-owned
  one-use-per-run intervention. A valid call requires Research recognition, a
  player-authored pending goal, and Orin Kade both recruited and on the team.
  Replay or missing authority emits the existing warning event and leaves
  Research unchanged. `firstPrinciplesUses` is persisted and bounded by
  `MAX_FIRST_PRINCIPLES_USES`.
- **Reason:** V-085 showed that IDs and shape alone can present forged Research
  progression after restore. V-086 showed repeated signature commands could
  mint unbounded institutional/tacit knowledge without time or opportunity
  cost. Original integrity and explicit engine guards are the smallest stable
  authority boundaries; no new content, schema, or UI redesign is needed.
- **Evidence policy:** Candidate tests cover valid sealed progression, forged
  restore recovery plus offline use, authorized signature use, replay and
  insufficient authority, reload, and researcher departure. Independent
  verifier tests/probes and the canonical browser lanes remain required.
- **Reversal condition:** Replace this boundary only with an independently
  verifiable progression authentication and bounded signature economy that
  preserves safe recovery, persistence, explicit goals, and the existing
  threat/offline/accessibility contracts.

## D-039 — Milestone 5 bounded Hype/Fear narrative economy

- **Decision:** Implement the owner-authorized Milestone 5 slice as a small,
  deterministic data-driven public-pressure loop: four original creator
  archetypes, audience-specific reputation, separate hype and fear signals,
  bounded attention, expectation debt, finite countdown narratives, explicit
  predictions, deadline resolutions with supported confidence ranges, durable
  stakeholder selection, fear responses, a doom feed, and tool-switching
  panic. A narrative response is required before the next narrative becomes
  available, so attention cannot be farmed indefinitely without carrying its
  consequences.
- **Content boundary:** Creator preferences, access, usefulness, trust, reach,
  narrative claims, counterevidence, effects, and resolution rules are original
  fictional content. The first release uses four finite narrative templates;
  later creator archetypes, workforce, startup, government, laboratory, and
  endgame systems remain out of scope.
- **Persistence/compatibility:** Keep schema version 7. Advance content to
  `hype-fear-1`, accept `research-1` and the older `evaluation-replay-1` during
  safe restore, and default missing, malformed, future-dated, or stale Hype/Fear
  additions unless the original complete save integrity seal is valid. Valid
  sealed Research and all prior deterministic Worker/accounting/causal state
  remain preserved.
- **Offline boundary:** Hype/Fear countdowns advance only through the normal
  Worker tick path. The safe offline freelance policy does not resolve a
  deadline, switch tools, publish a prediction, or select stakeholders.
- **UX/accessibility:** Add a seventh World destination because the milestone
  has a distinct pending response. Keep response-required content above the
  doom feed, expose claim/source/audiences/deadline/evidence/counterevidence/
  effects/resolution rules, show uncertainty ranges, preserve 44px controls,
  keyboard/screen-reader/reduced-motion behavior, and cover 320/393/200%.
- **Evidence policy:** Rule of Three covers normal narrative/deadline and
  stakeholder recovery, malformed or unsafe command rejection, and reload,
  offline, Research/Career neighbor behavior. Deterministic balance scenarios
  prove bounded attention, durable consequences, fear-feed recovery, and no
  indefinitely dominant attention-only path; no acceptance claim is made by
  this decision.
- **Reversal condition:** Replace this loop only with an equally bounded,
  deterministic content model that preserves explicit uncertainty,
  response-gated attention, safe stale-save recovery, and the frozen
  Milestone 5 out-of-scope boundary.

## D-040 — Milestone 6 bounded Local Laboratory endgame

- **Decision:** Add a finite Local Laboratory layer on schema 7 with four
  machines, three parallel pipelines, Researcher collaborators, explicit
  versioned-config/locked-seed/independent-evaluation switches, retained run
  documentation, three laboratory cultures, deterministic scenario unlocks,
  and three explicit founding choices (independent, open collective, larger
  organization collaboration). Existing Career, Research, Hype/Fear, Worker,
  accounting, PWA, and offline rails remain authoritative inputs.
- **Endings:** Preserve the existing five run endings and add Viral Support
  Catastrophe, Maintainer Exhaustion, Panic Business, Invisible Laboratory,
  and Honest Foundation. Each lab transition records a bounded causal
  postmortem; routine run failures remain recoverable and retain their traces.
- **Persistence/threat boundary:** Keep schema 7 and advance content to
  `local-lab-1`; accept `hype-fear-1`, `research-1`, and the older
  `evaluation-replay-1` during restore. A missing, malformed, stale, or
  unsealed Laboratory object falls back to the locked bench default, just as
  stale Research/Hype additions do. No startup, workforce, government,
  remote/generative content, or later expansion is added.
- **Offline/lifecycle:** Laboratory runs advance only through deterministic
  Worker ticks and resume from a valid persisted active run. Safe offline
  policy does not queue, complete, or found a lab. Queue costs and machine /
  pipeline purchases deduct once and bounded failures preserve evidence.
- **UX/accessibility:** Add an eighth primary Lab destination. Keep the lock
  gate explicit, one dominant next decision per section, progressive details,
  44px touch/keyboard controls, text-safe portrait cards, reduced-motion-safe
  progress, and visible scenario/accounting consequences at 320/393/200%.
- **Evidence policy:** Rule of Three covers a normal multi-machine founding
  route, malformed/prerequisite rejection with no cash loss, and active-run
  persistence/reload/resume. Deterministic balance and committed Playwright
  portrait checks are independent evidence surfaces; no acceptance claim is
  made by this decision.

## D-041 — Milestone 7 release foundation and narrow-navigation affordance

- **Decision:** Begin the commercial-release work with a bounded release
  foundation: machine-validated verification routing, a current-only candidate
  handoff, a concrete acceptance matrix, and a discoverable eight-destination
  portrait navigation strip. This decision does not authorize startup content,
  a broad architecture rewrite, telemetry, audio, localization, or store
  packaging implementation.
- **Navigation contract:** Preserve the D-040 stable order and bottom-tab-only
  global routing. Every destination keeps a minimum 44 CSS-pixel target. At
  320 CSS pixels, horizontal overflow is explicit through a visible direction
  cue and an accessible instruction; keyboard, touch, and state-driven tab
  changes reveal the active destination. At 393 CSS pixels, all destinations
  fit without an overflow cue. Resize, 200% text, reload, focus, and ordinary
  tab lifecycle must retain the same order and no document-level overflow.
- **Evidence contract:** The Rule of Three is normal 393px geometry, the
  320px overflow/keyboard/touch boundary, and the 200%-text resize/reload
  lifecycle. The pinned `tests/e2e/navigation-affordance.spec.ts` suite and
  canonical `./scripts/verify` are required; a fresh independent Verifier must
  assess the exact candidate SHA.
- **Routing contract:** `.agent/verification/catalog.json` is the machine-
  checked index of historical finding status and active M7A requirements.
  Immutable reports stay untouched. `./scripts/agent-status` remains the live
  Git/report source; routing documents and the handoff never claim live
  acceptance or a next gate.
- **Release matrix:** `.agent/RELEASE_ACCEPTANCE.md` records the remaining
  Milestone 7 evidence for balance, accessibility, mobile performance, writing,
  audio, save stability, localization readiness, packaging, and exact-SHA
  deployment. Each item remains open until its applicable evidence exists.
- **Reversal condition:** Change the navigation order, target-size contract,
  release boundary, or active verification policy only through an explicit
  owner decision with updated deterministic, browser, and independent-verifier
  evidence.

## D-042 — Manual exact-candidate release workflows

- **Decision:** Verification and GitHub Pages workflows run only through
  explicit `workflow_dispatch` with a required frozen candidate tag or commit
  SHA input. Each workflow checks out that ref and retains the
  `git rev-parse HEAD == GITHUB_SHA` invariant; Pages records and verifies the
  resolved candidate before installing, building, or deploying.
- **Reason:** Push triggers on `agent/implementation` launched duplicate
  expensive verification and could deploy a verifier head before hosted
  exact-candidate review. Manual dispatch makes the candidate boundary and
  release-owner action explicit, reducing quota use and accidental deployment.
- **Evidence policy:** Workflow unit tests must reject push triggers, require
  the candidate-ref input, prove checkout uses it, and assert the Pages
  exact-ref/summary gate precedes build. Hosted exact-SHA verification and
  deployment receipts remain external release gates; this decision is not an
  acceptance claim.
- **Reversal condition:** Re-enable an automated trigger only through an
  explicit owner decision with an equivalent deduplication, exact-SHA, and
  deployment-approval boundary.

## D-043 — M7A exact release receipt and M7B OIV-first hardening

- **Decision:** Treat the accepted Milestone 7A candidate as a frozen release
  receipt and begin the next bounded Milestone 7 slice with OIV focused first
  on WebKit/native accessibility and measured mobile performance. The next slice
  may make the smallest product or test-tooling corrections required by that
  evidence, but it does not add game systems or broaden the release boundary.
- **Frozen release receipt:** Accepted candidate
  `d25e80e6781de89e80fc3b3c240a922ada53d978`; independent Verifier round 099
  report `.agent/verification/round-099.md`, committed at
  `efaa1890751588abfc6728fab779a44e2650a2db`. Hosted Verify run
  [32071396270](https://github.com/fabian20ro/goldilocks-engine/actions/runs/32071396270)
  attempt 2 succeeded with all five lanes and the aggregate. Its first
  attempt cancelled portrait setup after a runner-infrastructure stall; only
  cancelled/dependent jobs were rerun. `main` was fast-forwarded to the exact
  accepted candidate. Tag deploy run
  [32072911527](https://github.com/fabian20ro/goldilocks-engine/actions/runs/32072911527)
  built successfully but environment policy rejected the tag. The successful
  exact-SHA main deploy is
  [32073014870](https://github.com/fabian20ro/goldilocks-engine/actions/runs/32073014870).
  The live site is
  [fabian20ro.github.io/goldilocks-engine](https://fabian20ro.github.io/goldilocks-engine/).
  Live and local `build-info.json` report version
  `dc97ee41f6dbbc0e29d2`, scope `/goldilocks-engine/`, and a matching service
  worker ID; the live 320×693 smoke was clean with zero console errors.
- **M7B gates:** The next candidate must provide pinned WebKit evidence at
  320×693 and 393×742, native VoiceOver evidence on an available iOS
  Simulator, native TalkBack evidence on an available unlocked USB Android,
  and repeatable mobile performance evidence with absolute LCP/INP/CLS
  budgets plus same-device baseline deltas for startup, Worker 1×/64× cost,
  memory, offline startup, and battery/thermal observations. Missing device or
  simulator infrastructure is a documented BLOCKED condition for the affected
  gate, never a silent skip or Chromium-only substitute.
- **Rule of Three:** M7B evidence must cover (1) normal WebKit/native portrait
  navigation and first-action reachability, (2) the closest boundary at
  320×693 with 200% text, reduced motion, horizontal reveal, and accessible
  names/active state, and (3) lifecycle/performance neighbors across clean
  install, reload/offline resume, repeated 1×/64× Worker runs, and device
  resource observation.
- **Deferred release work:** Writing/density, supported-save fixtures and
  version policy, localization readiness, audio, and the PWA-only versus
  store-packaging/distribution decision remain prioritized later Milestone 7
  work. They are not M7B scope and must not be pulled forward as incidental
  polish.
- **Reversal condition:** Change the M7B order, budgets, device evidence
  requirement, or deferred-work boundary only through an explicit later
  decision backed by reproducible artifacts and independent verification.

## D-044 — Parked M7B commercial gate and explicit verification profiles

- **Decision:** Unavailable physical/native M7B evidence remains an explicit
  commercial-release gate. Its tooling, artifacts, and immutable BLOCKED
  reports are retained as evidence; they are never relabeled as PASS or
  silently omitted. Development candidates may use the named
  `./scripts/verify --profile=development` profile, which runs every locally
  testable candidate lane and records `m7b-commercial-gate=blocked` as a
  parked gate. Commercial release uses the default or explicit
  `./scripts/verify --profile=full-release` profile, which invokes WebKit,
  native accessibility, and measured-device lanes and exits BLOCKED when any
  required infrastructure evidence is unavailable.
- **Profile boundary:** The development profile is a candidate-quality result,
  not a release result. It may close independently verifiable product work
  only after a fresh independent Verifier assesses the exact candidate. The
  full-release profile remains the only route that can provide complete
  commercial-release evidence, and hosted exact-SHA verification/deployment
  remain separate release-owner gates.
- **Reason:** Round 109 found no correctable candidate defect but could not
  obtain VoiceOver/TalkBack speech, unlocked physical Android, battery/thermal,
  authenticated frozen baseline, or WebKit offline top-level reload evidence.
  A named profile lets bounded implementation continue without converting an
  infrastructure blocker into a false acceptance claim.
- **Evidence policy:** Profile parsing, explicit parked-gate output, retained
  M7B lane invocation, canonical summaries, and round-109's honest BLOCKED
  evidence are regression requirements. No profile may downgrade a FAILED
  candidate lane to BLOCKED.
- **Reversal condition:** Close or change the commercial gate only through a
  fresh independent PASS with the required physical/native artifacts and an
  exact-SHA hosted/deployment receipt.

## D-045 — Presentation-only writing and density contract

- **Decision:** Every primary surface across Build, Jobs, Career, Upgrades,
  Inspect, Research, Lab, World, and the global/onboarding chrome exposes one
  compact, live editorial decision summary: current state, consequence,
  cost/risk, and exactly one next action. The shared presenter reads current
  engine/catalog values and never dispatches, persists, navigates, changes
  balance, or invents a control. Existing input, Worker authority, simulation,
  economy, persistence, PWA, and navigation behavior remain unchanged.
- **Information boundary:** Summaries are presentation-only. Exact money,
  quote, requirement, causal, evidence, and configuration values remain in
  the existing item Details, accounting disclosures, Inspect comparison, or
  ledger surfaces. Locked states name the requirement, current progress, and
  the next unlock action. Errors and blocked states name preserved work and a
  player-directed recovery path. The finite first-session guide remains the
  only onboarding action source; the shared summaries refer to it rather than
  duplicating its action/copy.
- **Density boundary:** Use the existing glyph registry, formatters, cards,
  rails, and Details primitives. Keep one document scroll owner, no nested
  expanded-pipeline trap, no document-level horizontal overflow, portrait
  320×693 and 393×742 reachability, 100%/200% text, reduced-motion equivalence,
  and 44 CSS-pixel controls. Add no i18n framework, audio, art, telemetry,
  package, destination, engine command, schema, or broad App architecture.
- **Evidence policy:** Pure presenter tests cover normal, locked/failure/recovery,
  and reload/onboarding lifecycle neighbors. The data-driven Playwright
  screenshot atlas covers all eight destinations in starter and expanded
  states at both portraits, plus 200% text/reduced motion, keyboard/touch,
  persistence/reload/offline, and exact Details routes. Independent visual
  inspection remains required; semantic checks alone do not establish visual
  coherence.
- **Reversal condition:** Replace a summary or density rule only with a
  presentation treatment that preserves the same live data, one next action,
  exact Details/evidence route, and portrait/accessibility/recovery evidence.

## D-046 — Audited save support and bounded recovery

- **Decision:** Add a single, data-driven save-support boundary for the
  currently deployed schema/content history. The supported corpus is schema 3
  `pipeline-toy-2`, schema 4 `pipeline-toy-3`, schema 5 `pipeline-toy-4`,
  schema 6 `bedroom-career-1`, and schema 7 `evaluation-replay-1`,
  `research-1`, `hype-fear-1`, and `local-lab-1`. Schema 1/2, unknown content,
  future schema, and malformed records are unsupported and fail closed.
- **Audit basis:** The policy records exact source commits for every
  compatibility generation. Public-deployment evidence is limited to the
  schema-7 evaluation publication identified by round 061's live Pages
  inspection and the exact schema-7 Local Laboratory receipt in D-043,
  round 100, and build `dc97ee41f6dbbc0e29d2`. Earlier generations remain
  explicit legacy compatibility because their source/migration history is
  auditable but no surviving independent public receipt proves deployment.
  Fixtures record this distinction and never infer a test-only generation as
  public.
- **Restore transaction:** D-047 later narrows this transaction to sealed-only
  migration. A valid sealed save upgrades completely and is resealed
  deterministically; a stale or unsealed save is untrusted and is reset without
  interpreting progression. Future/unsupported input is never partially
  interpreted. Malformed input recovers to a fresh valid state.
- **Recovery contract:** Before fallback or destructive recovery, persist one
  bounded, versioned raw source backup with source key, captured time, schema /
  content metadata when parseable, and checksum. Expose a concise status naming
  preserved fields, reset fields, and the next action. A backup is best-effort
  under storage failure and never blocks the simulation from starting. See
  D-047 for the sealed-only trust rule and no-salvage semantics.
- **Evidence contract:** Committed golden fixtures carry source/provenance,
  checksum, and semantic invariants. The fixture harness proves deterministic
  migration, serialize/restore idempotence, legitimate task/quote/topology,
  Career/Research/Hype/Lab/history retention where applicable, unique event
  IDs, and no duplicate money/command/task/deduction/reward/event effects.
  Browser Rule of Three covers supported migration, malformed/stale/tampered
  recovery, and reload/offline PWA lifecycle at 320/393. Existing Worker,
  economy, navigation, M7C copy, and parked M7B release contracts remain
  regression boundaries.
- **Non-goals:** No schema bump, cloud sync, accounts, multiple slots, save
  editor, arbitrary import, encryption, or new content/system is authorized by
  this decision.
- **Reversal condition:** Change a supported generation, recovery disposition,
  or backup boundary only through a new audited source/deployment record and
  independent fixture, adversarial, lifecycle, and browser evidence.

## D-047 — Sealed-save-only migration and honest reset recovery

- **Decision:** D-047 supersedes D-046's stale/unsealed salvage wording. Every
  simulation save must first match an exact audited schema/content pair and
  validate its applicable original `fnv1a-32-json-v1` integrity seal. A missing,
  stale, malformed, or otherwise invalid seal is untrusted input: preserve one
  bounded, versioned, checksummed raw recovery backup, then reset to a fresh
  safe simulation. No simulation progression, ledger interpretation, task,
  quote, ownership, topology, Career, Research, Hype, Laboratory, ending, or
  causal counter may be salvaged from that payload.
- **Compatibility:** Valid sealed schema 3–6 reconstructed historical records
  and valid sealed schema-7 content generations migrate through the existing
  boundary and reseal deterministically. The schema/content catalogue and
  source/deployment tiers remain D-046's audited compatibility record; D-047
  changes only the trust/recovery transaction and does not bump schema 7.
  Schema 1/2, unknown content, future records, malformed records, and failed
  migration remain fail-closed. UI preferences outside the simulation save may
  remain under their existing independent storage contract.
- **Fixture derivation:** Historical schema 3–6 source artifacts do not retain
  a compatible integrity field. The committed fixtures therefore carry a
  current deterministic seal over the audited reconstructed payload, with that
  unavoidable derivation documented; this is not a claim of historical public
  deployment or a new supported content generation.
- **Evidence contract:** Table/property coverage compares every valid sealed
  supported generation with absent/invalid-seal variants. Rule of Three covers
  valid sealed migration, malformed/unsealed/tampered reset with backup/status,
  and reload/offline/PWA update recovery at 320/393. Preserve the existing
  Worker, engine, economy, navigation, M7C copy, and parked M7B contracts.
- **Non-goals:** No cloud sync, accounts, multiple slots, save editor,
  arbitrary import, encryption, backend, new command/content, broad redesign,
  or schema bump is authorized.
- **Reversal condition:** Change sealed-only trust, reset semantics, backup
  bound, or supported generation only through a new explicit decision backed by
  audited source/deployment evidence and independent fixture, adversarial,
  lifecycle, and browser verification.

## D-048 — M7D exact deployment receipt and M7B infrastructure preflight

- **Decision:** Record the completed M7D exact-SHA release-owner action as a
  durable receipt, and keep M7B advancement evidence-bound. Candidate
  `caa334945f5b0a89bc1452609e9b118ba042df01` was independently accepted by
  Round 116 (`.agent/verification/round-116.md`, verifier commit
  `2012dcddf6a25fc781fbd7efe0b6b133f148ad2b`), passed hosted Verify run
  `32582068882`, was fast-forwarded to `main`, and passed exact-SHA Pages
  deployment run `32582472823`. The complete receipt is
  `.agent/release-receipts/round-116.md`.
- **Live identity:** The fetched Pages target returned HTTP 200 and
  `build-info.json` version `45330c2e3a0014a55b93`, scope
  `/goldilocks-engine/`, and cache name
  `goldilocks-shell:/goldilocks-engine/:45330c2e3a0014a55b93`. The generated
  service worker exposes the same build ID. The recorded 320×693 smoke had no
  document overflow and zero console errors/warnings. This receipt identifies
  the deployed M7D candidate; it does not close M7B or the commercial release.
- **M7B preflight:** Existing WebKit/native/performance tooling remains the
  canonical path; no product or speculative tooling change is authorized by
  this preflight. On 2026-08-23 the isolated native capture command recorded
  `xcrun simctl list devices available --json` blocked by an unavailable
  CoreSimulatorService and `adb devices -l` with no authorized device row.
  The Pixel must therefore remain treated as locked/unavailable until an
  operator is physically present and unlocks/authorizes it. The exact unblock
  commands and required artifact contract remain in
  `docs/m7b-native-accessibility.md` and `.agent/HANDOFF.md`.
- **Reversal condition:** Do not relabel M7B `BLOCKED` as `PASS`, substitute
  Chromium/AX-tree evidence for native speech, or alter the physical baseline
  requirement. Re-run the existing native/performance lanes after an
  interactive iOS Simulator session and an unlocked authorized USB Android
  session; update the receipt only with new exact candidate evidence.

## D-049 — Round 117 M7D exact deployment receipt

- **Decision:** Record the completed Round 117 exact-SHA release-owner action
  as a durable follow-up receipt while keeping M7B evidence-bound. Candidate
  `d69cbead46adad106dcd462bc2c5ef6c363f50bc` was independently accepted by
  Round 117 (`.agent/verification/round-117.md`, verifier commit
  `f673bf3fab1435695c2e73c60b669eb3b8004c00`), passed hosted Verify run
  `32632922474`, was fast-forwarded to `main`, and passed exact-SHA Pages
  deployment run `32633272202`. The complete receipt is
  `.agent/release-receipts/round-117.md`.
- **Live identity:** The fetched Pages target returned HTTP 200 and
  `build-info.json` version `37445040d5884093739d`, scope
  `/goldilocks-engine/`, and cache name
  `goldilocks-shell:/goldilocks-engine/:37445040d5884093739d`; the generated
  service worker exposes the same build ID. The recorded 320×693 smoke had no
  document overflow, Jobs navigation/action reachability, or console errors /
  warnings. This receipt identifies the deployed M7D candidate; it does not
  close M7B or the commercial release.
- **M7B boundary:** Existing WebKit/native/performance tooling remains the
  canonical next path. The newly authorized Pixel 6a preflight is recorded by
  the current candidate evidence; CoreSimulatorService remains unavailable.
  Do not substitute AX/UIAutomator or simulator-only observations for native
  speech, and do not infer physical battery/thermal or frozen-baseline results
  without their required artifacts.
- **Reversal condition:** Do not relabel M7B `BLOCKED` as `PASS`, substitute
  Chromium/AX-tree evidence for native speech, or alter the physical baseline
  requirement; update this receipt only with new exact-candidate evidence.

## D-050 — Revival slice uses an explicit UI investment focus

- **Decision:** After the finite first-session module handoff, expose two
  player-selectable investment goals from the existing catalogue: Workstation
  Expansion I for more pipeline positions, or the Used 12 GB GPU for more
  compute and memory. Show live funding progress, the target consequence, and
  one next action in Upgrades. Reflect the selected goal in the existing Build
  objective summary.
- **Compatibility:** The focus is an independent local UI preference under
  `goldilocks-investment-focus-v1`. It does not enter schema 7, the sealed
  simulation payload, the Worker command union, the ledger, or the economy.
  Invalid or unavailable preference values are ignored. Purchases, equipment,
  time, and simulation outcomes remain explicit existing commands.
- **Reason:** The 2026-12-13 playtest found a clear first-session handoff but
  an implied post-module direction. Existing expansion and GPU routes already
  provide distinct positive tradeoffs, so making that choice visible is the
  smallest reversible step toward the approved revival direction.
- **Evidence:** `docs/revival-roadmap.md`,
  `.agent/playtests/2026-12-13-revival.md`,
  `src/ui/investmentFocus.test.ts`, and
  `tests/e2e/investment-focus.spec.ts` cover normal, boundary, and reload
  behavior at 320px and 393px.
- **Reversal condition:** Remove or revise this focus only after a later
  deterministic balance/playtest slice demonstrates that the two routes are
  not viable, or after an explicit product decision authorizes durable
  investment goals in the simulation state.

## D-051 — Early dispatch plans expose the existing market rhythm

- **Decision:** After the finite first-session guide, Jobs exposes two explicit
  queue plans from the currently unlocked workloads. Cash sprint accepts three
  tasks from the highest expected-net route. Market rotation alternates that
  route with the best distinct alternative. Both plans submit ordinary
  `SET_WORKLOAD` plus `QUEUE_JOBS` commands, preserve per-task workload
  identity and queue-time quotes, and remain fully inspectable, pausable, and
  clearable by the player.
- **Tradeoff contract:** Cash sprint is the immediate-cash route and visibly
  lowers later quotes through same-workload reservations. Market rotation uses
  the same three-task window, completes the deterministic twelve-task balance
  scenario faster, earns more reputation, and keeps a second market valuable
  after the first route saturates. Neither plan auto-buys, equips, or changes
  simulation policy.
- **Compatibility:** No schema field, Worker command, ledger shape, content
  catalogue entry, or save boundary changes. The plan presenter is pure
  derived state and only dispatches existing commands after explicit button
  activation. During onboarding the presenter is hidden and the finite guide
  remains authoritative.
- **Evidence:** `src/simulation/dispatchPlanBalance.ts` and its test sweep the
  repeat-versus-rotation route at seven seeds. `src/ui/dispatchPlans.test.ts`
  and `src/ui/dispatchPlanDynamicBalance.ts` replay the same selector used by
  Jobs over four alternating three-task rounds, while
  `tests/e2e/dispatch-plans.spec.ts` cover normal, unsafe, queue identity,
  settlement, reload setup, 320px, and 393px behavior. The balance sweep is
  also included in the progression balance result.
- **Reversal condition:** Revisit the two plans only if deterministic balance
  or a fresh playtest shows one route universally dominates, the market rhythm
  becomes opaque, or the queue action cannot retain exact quote/accounting
  semantics.

## D-052 — Fresh loop and dynamic plan measurement stay candidate-owned

- **Decision:** Treat the no-seed browser journey as the early-loop regression:
  queue the guided starter, earn the first $4 through ordinary jobs, buy and
  place Precision Cleaner, select the GPU focus, dispatch a real Market
  rotation, deliberately fail Long Document with Full Precision Model, recover
  with Quantized Model plus Interactive Chat, then reload and verify the focus,
  completed settlement, and onboarding completion. The existing seeded
  browser lane remains the capital follow-through for both GPU and Workstation
  Expansion.
- **Measurement contract:** `measureDynamicDispatchRounds` calls
  `dispatchPlanById` for four alternating Cash sprint / Market rotation rounds,
  submits the returned existing commands, checks the queue's actual locked
  quotes against the forecast, and settles the real tasks. The static
  `validateDispatchPlanEconomy` repeat route remains a comparator, not a claim
  that every stochastic three-task window succeeds.
- **Observed numbers:** On seeds `1`, `7`, `41`, `20260716`, `-17`, `-10000`,
  and `10000`, dynamic runs ended at `$9.571–$18.522`, `0.02–0.42`
  reputation, and `2.712–2.975` simulated hours versus `3.15` hours for the
  static repeat comparator. Every forecast window was positive and every run
  ended cash-positive, while individual windows could lose money after random
  delivery failures (for example `-0.195` in the final rotation window on
  seeds `-17` and `10000`). Dynamic reputation met or exceeded the static
  repeat route on all seven seeds.
- **Compatibility:** No schema, Worker command, ledger, content catalogue, or
  save boundary changes. Browser assertions use local storage only for
  observation; all gameplay actions remain explicit UI commands.
- **Reversal condition:** Revisit the route selector if a later measured run
  loses cash overall, quote forecasts diverge from locked queue records, or
  either route ceases to offer a meaningful recoverable choice.

## D-053 — Portrait command surfaces use drawers and horizontal rails

- **Decision:** Treat every active game destination as a fixed-height command
  surface at compact portrait sizes. Keep the current objective, live status,
  and primary action on the deck. Move secondary catalogues and exact detail
  into contextual drawers or explicit pages. Use horizontal rails for ordered
  stages, market choices, and compact decision summaries. Vertical page
  scrolling is disabled on Build, Jobs, Career, Upgrades, Inspect, Research,
  Laboratory, and World at 320×693 and 393×742. A contextual detail drawer may
  scroll its own long catalogue; it is not the gameplay viewport and always
  exposes a labeled close action.
- **Interaction contract:** Build keeps the active pipeline visible and opens
  the module catalogue with “Open module drawer”. Jobs keeps the selected offer
  and guided queue action visible while deferring the market/queue surface until
  onboarding completes. Later destinations expose their complete top-level
  sections through numbered page tabs; no section is removed from the route.
  Onboarding itself is a four-step fixed-height dialog with explicit step
  controls. Existing buy, equip, queue, quote-lock, placement, pause, clear,
  and save commands remain unchanged. The drawer never mutates simulation
  state merely by opening or closing.
- **Accessibility contract:** Primary and drawer controls retain at least 44px
  targets, visible focus, Escape/Close behavior where applicable, and readable
  text at default size. Horizontal rails expose their overflow through native
  touch interaction without introducing a nested vertical scroll trap.
- **Compatibility:** No schema, Worker command, ledger, content catalogue, or
  save boundary changes. The pager is a presentation-only route over the
  existing destination sections; all commands and save boundaries remain
  unchanged.
- **Evidence:** Build and Jobs screenshots plus geometry probes at 320×693 and
  393×742. Existing gameplay selectors remain reachable through the drawer
  after the first-session handoff and through the guided primary action.
- **Reversal condition:** Revisit the surface split if a core action is hidden
  from the first viewport, a drawer cannot be entered or exited by touch or
  keyboard, or a rail loses stage identity/quote identity at either portrait
  width.

## D-054 — Fixed command surfaces supersede deferred drawers

- **Decision:** Supersede the D-053 deferral wording. Every destination keeps
  its complete top-level route: Research, Laboratory, World, Inspect metrics,
  presets, and ledger use explicit numbered pages; Jobs keeps settlement,
  failure recovery, queue provenance, dispatch plans, policy, and current-rig
  context in a labeled workload-comparison overlay during onboarding. No
  long secondary surface is hidden behind a token mode or made reachable only
  by page scroll.
- **Build interaction:** The module drawer is a fixed viewport surface above
  the primary navigation. Inventory sections are horizontal named lanes, so
  normal text never creates a nested vertical drawer. A selected module closes
  the drawer before placement; Cancel reopens the prior drawer context and
  restores the module-card focus. Selecting Build from the rail preserves a
  pending first-session placement; leaving for another destination cancels the
  transient placement.
- **Jobs interaction:** The guided starter keeps the live settlement and
  failure/recovery record inline. “Open workload comparison” exposes all
  deferred Jobs sections through explicit pages with a labeled close action;
  the policy page gains only a bounded vertical fallback when large text makes
  its range controls taller than the overlay.
- **Onboarding and accessibility:** Quick Start is one fixed four-step dialog
  with explicit Previous/Next controls and inactive steps removed from the
  accessibility tree. All compact gameplay targets remain 44px or larger;
  rails use horizontal touch interaction, while large-text fallback may scroll
  one contextual page to keep every control reachable.
- **Compatibility:** Presentation-only. Existing commands, Worker authority,
  save schema, ledger accounting, catalogue, offline policy, and navigation
  semantics remain unchanged. Pager selection and drawer open/close never
  mutate simulation state.
- **Evidence:** `tests/e2e/compact-surfaces.spec.ts`,
  `tests/e2e/phase-3-density.spec.ts`, and the retained gameplay suites cover
  320×693 and 393×742, horizontal inventory touch, fixed drawer geometry,
  explicit Jobs overlay pages, onboarding steps, large text, placement cancel,
  reload, and late-game destinations.
- **Reversal condition:** Revisit only if an explicit page, lane, close action,
  or large-text fallback makes a required command unreachable, or if a normal
  text surface regains document/nested vertical overflow.

## D-055 — Complete Jobs deck uses named pages; large text gets a vertical fallback only where needed

- **Decision:** Supersede D-053's single established Jobs stack and D-054's
  policy-only vertical fallback wording. After onboarding, Jobs is a six-page
  `SurfacePager`: primary offer/actions, settlement/recovery, dispatch plans,
  workload choices, accepted queue, and resource policy/current rig. Each page
  has a semantic label and an explicit return-to-context pager, so no queue,
  plan, workload, or policy action is reachable only by page scroll. At large
  text, the fixed deck remains the default: Build uses compact structural bands
  plus its horizontal stage rail, while the Jobs policy page remains a
  horizontal two-panel rail with no nested vertical scroll. Only explicitly
  contextual detail/catalogue surfaces may use their own bounded fallback.
- **Interaction contract:** The selected Jobs page is derived from active work,
  queued work, and the latest settlement, then returns to the preceding named
  context after a page action. Existing pause, resume, queue, dispatch, clear,
  policy, and workload commands remain explicit. Large-text Build keeps its
  module-drawer action in the fixed deck; no drawer or page clips its
  close/action controls below the bottom navigation.
- **Compatibility:** Presentation-only. No schema, Worker command, ledger,
  catalogue, economy, or save boundary changes. Existing onboarding remains the
  primary Jobs deck until the finite handoff completes; comparison overlay pages
  remain contextual and dismissible.
- **Evidence:** `tests/e2e/dispatch-plans.spec.ts`,
  `tests/e2e/verifier-round-120-dispatch.spec.ts`, and
  `tests/e2e/revival-loop.spec.ts` use named Jobs pages while preserving queue,
  reload, and recovery behavior. `tests/e2e/first-session.spec.ts` checks the
  200% onboarding pipeline has no nested vertical rail scroll at 320, 375, and
  393px and opens/closes the module drawer after scrolling to its action.
  `tests/e2e/compact-surfaces.spec.ts` checks that policy large text uses a
  horizontal rail, no vertical overflow, and a reachable memory control.
- **Reversal condition:** Revisit only if a named page loses its return context,
  a state transition selects a page without a reachable primary action, large
  text clips a required Build control, or normal text regains document/nested
  vertical overflow.

## D-056 — Compact portrait budgets are viewport-pixel contracts

- **Decision:** Supersede the remaining rem-scaled compact deck budgets with
  viewport-pixel budgets for the affected named pages. Jobs Dispatch, Upgrades
  Module Store, and Research Frontier/Team each receive a fixed page slot
  derived from the viewport and a horizontal rail for repeated cards. Optional
  explanatory notes yield to the named action, while the page tabs, card
  details, and primary commands remain in the route. Large text keeps its
  enlarged copy and receives the same 44px physical control contract; it does
  not create a vertical gameplay scroller.
- **Interaction contract:** Horizontal card rails remain native touch/pointer
  surfaces. Dispatch buttons, module comparison summaries, research compute,
  and offline policy controls stay reachable in their named page. Settlement
  content is bounded in-flow at large text; contextual accounting disclosures
  retain their explicit close/context behavior.
- **Accessibility contract:** Every visible button, summary, range/input, and
  labeled toggle is at least 44 CSS pixels in both representative portrait
  widths. The gameplay region has hidden vertical overflow, no overflowing
  nested vertical scroller, and no document horizontal overflow. Text remains
  at the requested root size; only lower-priority duplicate/editorial copy is
  removed from the compact deck to preserve the primary decision surface.
- **Compatibility:** Presentation-only CSS and E2E coverage. No command,
  ledger, save schema, catalogue, offline policy, or simulation behavior
  changes. Normal and post-load large-text paths share the same page geometry.
- **Evidence:** `tests/e2e/round-123-surface-sweep.spec.ts` sweeps every
  destination and semantic pager tab at 320×693 and 393×742 at normal and
  32px root text, checks visible target geometry and nested scroll state,
  verifies horizontal dispatch reachability, and checks the offline toggle.
  Retained `tests/e2e/verifier-round-122-adversarial.spec.ts` passes all ten
  tests on the candidate.
- **Reversal condition:** Revisit only if future content makes a primary action
  unreachable, a secondary route loses its named page/context, or a new
  viewport/font combination requires vertical gameplay scrolling.

## D-057 — Durable recovery notices stay outside fixed gameplay flow

- **Decision:** Durable save-recovery status is a shell-level notice, not
  destination content. Render it in an absolute shell notice layer so its
  persistence across reload cannot increase the gameplay region's scroll
  height or clip a named destination below the fixed bottom navigation. Keep
  the existing in-flow latest-upgrade feedback presentation unchanged because
  its first-session placement context and scroll behavior are retained
  contracts.
- **Interaction contract:** Recovery retains visible reset/backup summary,
  preserved/reset/next-action details, and a labeled dismiss action. The
  notice layer is non-modal: only its explicit dismiss button captures input,
  so unrelated shell controls remain reachable. If first-run Quick Start is
  open, the recovery card parks in the clear band above primary navigation and
  its dismiss action takes priority; dismissing either surface leaves the other
  reachable without a deadlock. The adjacent upgrade result remains
  presentation-only and retains its existing destination context.
- **Accessibility contract:** Notice copy remains readable at normal and
  32px-root text, the dismissal control retains at least 44 CSS pixels, and
  the notice card stays inside the viewport above navigation. The gameplay
  region remains overflow-y hidden with no nested vertical notice scroller.
- **Compatibility:** Presentation-only. Save status persistence, backup,
  restore semantics, upgrade state, Worker commands, ledger, navigation, and
  save schema remain unchanged.
- **Evidence:** tests/e2e/round-124-global-notices.spec.ts,
  tests/e2e/verifier-round-123-independent.spec.ts,
  tests/e2e/save-stability.spec.ts, and the retained upgrade/first-session
  suites cover normal, malformed/reload, adjacent notices, Quick Start
  layering, both portrait widths, and large text.
- **Reversal condition:** Revisit only if a fresh portrait/large-text probe
  clips the recovery action/copy, blocks an adjacent contextual control, or
  reintroduces gameplay-region overflow.

## D-058 — Bound persisted recovery copy at the trust boundary

- **Decision:** Structurally valid recovery status remains recoverable, but
  persisted reason, preserved/reset details, and next-action copy are treated
  as untrusted presentation input. Normalize all whitespace (including line
  separators), cap each text field, cap detail entries, and append an omission
  marker when entries exceed the visible budget. Apply the same normalization
  before writing a status and after reading one; keep raw-save backup,
  disposition, backup flag, generated recovery meaning, and dismissal storage
  semantics unchanged.
- **Interaction contract:** Genuine recovery copy and adjacent upgrade
  feedback remain visible and independently dismissible. A pathological status
  cannot create a nested scroller, document overflow, or push the recovery
  action below the fixed navigation.
- **Compatibility:** Presentation and status-copy boundary only. No save
  schema, migration, simulation command, Worker, upgrade, ledger, or navigation
  behavior changes.
- **Evidence:** `src/simulation/saveRecovery.test.ts`,
  `tests/e2e/verifier-round-124-status-boundary.spec.ts`,
  `tests/e2e/round-124-global-notices.spec.ts`, and the retained
  `tests/e2e/save-stability.spec.ts` / upgrade suites.
- **Reversal condition:** Revisit only if a future status requires more visible
  detail than the bounded portrait budget or a new probe finds wrapping,
  lifecycle, or dismissal regressions.

## D-059 — Cross-platform compact deck budgets

- **Decision:** Keep the 320×693 portrait contract. The hosted Linux Chromium
  lane resolves the fallback font stack with taller metrics than the local
  macOS lane, so repeated compact bands use explicit CSS-pixel budgets at the
  narrow short viewport. Build's guide, mission, pipeline, and action bands,
  the Upgrades module cards, and recovery copy share the same fixed-deck
  contract. Secondary copy remains available through the existing horizontal
  rails and detail surfaces.
- **Interaction contract:** The Build module drawer, pipeline stage controls,
  Upgrades module action/details, and recovery dismissal remain visible and
  reachable above bottom navigation. Structural clipping is limited to
  lower-priority explanatory copy inside the already bounded card surfaces.
- **Accessibility contract:** Text remains at its requested root size, visible
  controls retain at least 44 CSS pixels, normal gameplay has no vertical
  scroll trap, and persisted recovery text uses the same compact readable
  scale as its summary.
- **Compatibility:** Presentation-only CSS. No simulation, command, ledger,
  save schema, Worker, navigation, or persistence behavior changes.
- **Evidence:** Hosted run `49243201486` identified the eight Ubuntu 320px
  regressions. The focused compact-surface, large-text adversarial, global
  notice, and recovery boundary suites reproduce the affected seams at both
  representative portrait widths.
- **Reversal condition:** Revisit these budgets only if a new device/font
  matrix clips a primary action, makes a secondary route unreachable, or
  requires a new content-specific presentation decision.

## D-060 — Large-text narrow cards keep actions in separate rows

- **Decision:** When the host/browser text override promotes the document to
  `data-text-scale="large"` in a portrait deck, Build's heading, Career's
  route summary/hour controls, and Upgrades' module details/action controls use
  explicit bounded rows. The narrow CSS contract applies at both 320px and
  393px; the larger/default layout is unchanged.
- **Interaction contract:** The Build module drawer, Career evening input and
  Run action, and Module Store details disclosure and Place-in-Build action
  never occupy the same hit area. Every retained command target remains at
  least 44 CSS pixels. Secondary Career tradeoff text remains available from
  the existing Details surface.
- **Accessibility contract:** Text remains in the DOM; only lower-priority
  duplicate card copy is compacted inside an already bounded card. Summary
  labels and placement handoff status remain visible and keyboard/touch
  reachable.
- **Compatibility:** Presentation-only CSS. No simulation, command, Worker,
  save schema, ledger, navigation, or persistence behavior changes.
- **Evidence:** `tests/e2e/verifier-round-126-hit-testing.spec.ts`, the
  compact/surface-sweep/adversarial suites, and the canonical development
  browser lane cover normal and 32px-root text at 320×693 and 393×742.
- **Reversal condition:** Revisit if a fresh font/device matrix reports a
  primary-control overlap, loses a retained details/status path, or requires a
  larger portrait information budget.

## D-061 — Reserve fallback-font slack before the text-scale observer

- **Decision:** At the short 320px portrait seam, the Build action band uses a
  two-pixel negative top margin and normal/pre-observer Upgrades investment
  cards use 6px gaps and 8px padding. These CSS-pixel adjustments absorb the
  taller Linux fallback metrics observed before `data-text-scale="large"` is
  promoted; the observed large-text row budgets remain unchanged.
- **Interaction contract:** Full investment-card copy remains in flow, all
  existing controls retain their prior sizes, and the final Build action stays
  above fixed navigation. No page or nested vertical scroll is introduced.
- **Accessibility contract:** No text is hidden, clipped, or replaced; only
  inter-block spacing changes. The independent center-hit probe keeps every
  existing assertion and per-control trial limit.
- **Compatibility:** Presentation CSS plus a verifier runtime budget only. No
  simulation, Worker, command, save schema, ledger, navigation, or persistence
  behavior changes. The 120s test timeout is bounded to the hosted full sweep.
- **Evidence:** Hosted Verify run `49264456700` artifacts under the ignored
  `.cache/hosted-round-128/root` showed 9px Upgrades overflow and 1px compact
  rounding. Local fallback-font reproduction reaches zero overflow; the
  affected 41-test browser matrix passes.
- **Reversal condition:** Revisit if hosted fallback metrics still exceed the
  reserved budget, a primary target loses clearance, or the long probe needs a
  broader timeout because of a product/runtime regression.

## D-062 — Ordered Worker harness and bounded PWA update recovery

- **Decision:** Career browser harnesses buffer every Worker message, including
  periodic ticks, until the declared command responses arrive, then release
  the original message order. Interleaved ticks must never leapfrog a command
  response boundary. This changes test delivery only and leaves Worker state,
  commands, persistence, and Career attribution unchanged.
- **PWA recovery contract:** Required shell response bodies and candidate-cache
  writes/validation have a bounded per-operation install deadline. A stalled
  candidate install is rejected, its partial build-specific cache is deleted,
  and the active shell remains available offline. The page exposes bounded
  diagnostic stage/detail data attributes and receives best-effort
  service-worker lifecycle messages. No retry loop, active-cache eviction, or
  save mutation occurs on an incomplete update.
- **Verification contract:** Root and Pages A→B fixtures exercise normal update,
  stale worker identity, malformed/partial metadata, delayed candidate failure,
  offline recovery, and preserved scoped caches. Fixture builds reuse a
  content-stamped ignored cache when the source fingerprint is unchanged.
- **Reason:** GitHub Linux runs intermittently exposed tick reordering in the
  Career test seam and an opaque PWA install state when an update stalled. A
  bounded rejection plus visible lifecycle state makes the old-shell guarantee
  testable and diagnosable without hiding a real deployment failure.
- **Reversal condition:** Revisit the install deadline only with measured
  deployment evidence showing false rejection for a valid slow asset. Revisit
  diagnostics only if they expose unbounded or user-sensitive data. Revisit
  harness ordering only with equivalent concurrent-response and tick evidence.

## D-063 — Physical workstation focal scene and compact navigation labels

- **Decision:** Give Build one persistent, state-derived workstation scene as
  its primary visual anchor. The scene is CSS/text/emoji only and exposes
  screen, case, drive, LED, fan, vents, keyboard, cables, telemetry, and
  progression state. Other destinations retain only a small header locator;
  the 320px Build header omits that locator to avoid competing with Help.
- **Interaction contract:** The scene is a real button with the existing
  workstation inspection label. In Build it selects the current stage without
  changing simulation state; in other tabs it returns to Build. Existing
  pipeline, drawer, jobs, save, Worker, and touch behavior remain unchanged.
- **Onboarding contract:** The first-session guide and objective remain two
  semantic regions for existing behavior/tests but visually share one bay. The
  duplicate handoff/progress presentation is reduced; full mechanics move into
  expandable Quick Start disclosures. The compact navigation rail uses short
  visible labels while retaining full aria labels and stable order.
- **Accessibility/compatibility:** Keep the existing dark terminal palette,
  44px controls, reduced-motion behavior, text-scale handling, horizontal
  rails, and no vertical page-scroll contract at 320×693 and 393×742. No
  external art or network asset is introduced.
- **Evidence:** `tests/e2e/round-130-visual.spec.ts`, the compact-surface and
  navigation suites, first-session/game suites, and review captures under the
  ignored `output/playwright/round-130/` directory.
- **Reversal condition:** Revisit the composition only if independent review
  finds the focal scene obscures a primary control, a state variant becomes
  misleading, or a fresh viewport/font matrix reopens overflow.

## D-064 — Room-scale Build scene and surfaced desktop module access

- **Decision:** Complete the Round 130 visual pass as a composition change,
  not a header skin. Build owns a full-width bedroom/workbench scene with a
  night window, skyline/stars, shelf, lamp, plant, desk surface, stand,
  screen, tower, shadows, LEDs, and state-driven lighting. Jobs and Upgrades
  receive their own workload/module artwork within the shared terminal palette;
  Quick Start receives a focused visual welcome layer.
- **Navigation contract:** Use concise visible rail labels (`Career`, `Upg`,
  `Info`, `R&D`) with full accessible names. Remove the competing header
  workstation thumbnail from non-Build destinations. On desktop, surface the
  existing module drawer action in the pipeline heading and hide the below-fold
  duplicate so all five starter slots and module access are visible together.
- **Compact-deck contract:** Keep the existing 44px controls and no-document-
  scroll behavior. Analytical Inspect/Research decks use a bounded mobile
  height and hidden internal grid overflow; module-card artwork/headings never
  intercept the details summary. A fractional 393px/200% speed-row seam gets
  physical-pixel clearance without changing simulation semantics.
- **Compatibility:** Presentation and layout only. No Worker, command, save
  schema, ledger, simulation, persistence, or external-art changes. Existing
  tutorial cancellation remains non-modal beneath its visual veil so legacy
  keyboard/touch recovery flows stay valid.
- **Evidence:** `tests/e2e/round-130-visual.spec.ts`,
  `tests/e2e/first-session.spec.ts`, `tests/e2e/compact-surfaces.spec.ts`,
  `tests/e2e/round-123-surface-sweep.spec.ts`,
  `tests/e2e/verifier-round-122-adversarial.spec.ts`,
  `tests/e2e/verifier-round-126-hit-testing.spec.ts`, and the final captures
  under ignored `output/playwright/round-130/` cover normal, large-text,
  onboarding, hit-testing, desktop, and representative mobile layouts.
- **Reversal condition:** Revisit only if independent review finds the room
  scene or artwork obscures a primary action, desktop module access disappears,
  or a new font/device matrix reopens fixed-deck overflow or hit overlap.

## D-065 — Night workshop visual theme

- **Decision:** Replace the forest/acid-green presentation with an after-hours
  workshop palette. Use deep ink/navy backgrounds, graphite/slate surfaces,
  warm ivory text, restrained honey for primary actions, powder blue for
  selection/evidence, amber for warnings, and coral for failure. Purple and
  neon green are excluded from the visual system.
- **Interaction contract:** This is a presentation-only theme layer. Existing
  commands, labels, accessible names, navigation order, save behavior, scene
  states, 44px targets, text scaling, and no-scroll geometry remain unchanged.
- **Compatibility:** The source stylesheet preserves the existing destination
  layout and interaction rules while applying the palette to Build, Jobs,
  Career, Upgrades, Inspect, Research, Laboratory, World, tutorial, drawers,
  notices, and PWA shell chrome. CSS/text/emoji art remains local and
  generated-art/network-asset boundaries stay unchanged.
- **Reason:** The owner explicitly rejected the dominant neon-green look and
  purple as a replacement. A dark workshop identity preserves the technical
  atmosphere while giving actions and evidence clear, non-green hierarchy.
- **Evidence:** `src/ui/styles.css`, the retained command-deck and visual
  suites, and Round 131 mobile/desktop captures under the ignored
  `output/playwright/round-131/` directory.
- **Reversal condition:** Revisit only after an independent visual review finds
  a contrast, semantic-color, or destination-specific regression. Do not revive
  the old green palette without an explicit product decision.

## D-066 — Source-level palette replacement

- **Decision:** Replace the retired forest/acid literals at their original
  declarations in `src/ui/styles.css`, including alpha hex, RGB, gradients,
  shadows, pseudo states, and formerly green background fills. Do not add a
  second blanket override layer to hide stale source colors.
- **Compatibility:** Presentation-only repair. Existing component selectors,
  state classes, controls, hit areas, simulation, persistence, PWA behavior,
  and no-scroll geometry remain unchanged.
- **Reason:** `V-131-001` found old neon-green computed shadows still visible on
  Build/Configure despite the Round 131 theme section. Source replacement makes
  the palette contract true for every tab and state, not only the current
  cascade winner.
- **Evidence:** Focused Round 131 theme probe, Round 132 Build/tutorial/Jobs/
  Upgrades captures, and the final development verification lane.
- **Reversal condition:** Revisit only with an explicit product theme change or
  evidence of a contrast/semantic regression; do not restore the retired green
  literals as a compatibility shortcut.

## D-067 — Contextual info layer supersedes visible verbosity

- **Decision:** Treat the owner's latest CIFI-inspired direction as the active
  M7C copy contract: each of the eight destinations gets one contextual ⓘ in
  the header, with concise live facts and one next choice in the deck. Move
  explanatory prose and useful secondary details behind that surface or the
  existing Details/tutorial routes. Keep current values, outcomes, blockers,
  risks, and player-confirmed actions visible.
- **Interaction contract:** The info surface is dismissible by Close or Escape,
  restores focus to ⓘ, does not navigate, mutate simulation state, or reset
  inputs, and closes when the destination changes. The Help quick start and
  bottom-tab-only navigation remain available. Inspect's visible rail label is
  `Stats`; its accessible destination name remains `Inspect`.
- **Onboarding/idle contract:** First-session Jobs copy presents one compact
  action while retaining exact accessible labels and durable guide text. A
  completed task/dispatch settlement continues to use the engine-owned net and
  outcome record. An explicitly dispatched plan gets a session-local completion
  handoff from those exact settlement events; after reload, no plan grouping is
  inferred because the save has no plan identity. Career offline return exposes
  applied hours, gross, cost, net, stop reason, and a player-directed next
  choice; no automatic action is invented.
- **Compatibility:** Presentation, copy, and verification only. Night Workshop
  palette, 44px targets, 200% text behavior, reduced motion, fixed-deck/no-page
  scroll behavior, save/reload/offline simulation, Worker, commands, economy,
  ledger, and schema remain unchanged. This supersedes older guidance that
  kept repeated explanatory paragraphs visible in every destination.
- **Evidence:** `src/ui/App.tsx`, `src/ui/commandDeck.tsx`,
  `src/ui/editorial.ts`, `src/ui/glyphs.tsx`, `src/ui/styles.css`, and
  `tests/e2e/round-133-minimal-info.spec.ts`; ignored captures under
  `output/playwright/round-133/`. The focused copy probe measured 286 visible
  characters before compaction and 111 after on the prose-heavy Upgrades
  surface (61% reduction) at 320×693.
- **Reversal condition:** Revisit only if independent review finds a critical
  value/blocker inaccessible, the info focus/lifecycle contract fails, or a
  fresh 320/393 and 200% matrix reopens clipping/overflow. Do not restore
  repeated visible instructional cards without an explicit product decision.

## D-068 — Jobs keeps the choice strip readable

- **Decision:** On the Jobs destination, replace the four-column editorial
  paragraph strip with three legible live values: Cost, Net, and Delivery.
  Keep the exact workload action and settlement outcome as the primary copy.
  When first-session onboarding is already on Jobs, remove the visible guide
  card and retain only a small step cue in the CTA; the full durable guide
  remains in the contextual info surface and accessible DOM contract.
- **Interaction contract:** Cross-tab onboarding keeps its directional guide.
  In-tab onboarding does not repeat the CTA, Required tab, or handoff prose.
  The header ⓘ remains one contextual-info action; the settings disclosure is
  represented visually by a quiet ⚙ while retaining the accessible
  `Help and motion settings` name.
- **Compatibility:** Presentation and test-contract update only. Quotes,
  modeled delivery, ledger/net accounting, onboarding state, navigation,
  saves, simulation, and player-confirmed actions are unchanged. Critical
  evaluation distinction and bounded-world risk copy remain visible in their
  opened secondary surfaces.
- **Evidence:** `src/ui/App.tsx`, `src/ui/styles.css`, and adapted
  `tests/e2e/command-deck.spec.ts` / `tests/e2e/first-session.spec.ts` plus
  refreshed ignored captures under `output/playwright/round-133/`.

## D-069 — Large text keeps every fixed-deck action reachable

- **Decision:** At 200% text on short portrait viewports, reserve a physical
  fixed-deck budget for Jobs' selected workload, live Cost/Net/Delivery strip,
  and horizontally reachable actions. Keep native details summaries and
  action buttons as separate 44px hit areas on Upgrades. Park persistent save
  recovery below the compact header, and keep closed settings content out of
  the hit-test surface.
- **Interaction contract:** Queue/Pause/Clear remain player-controlled and
  above bottom navigation at 320×693 and 393×742; no page or nested vertical
  scrolling is introduced. Recovery remains dismissible, contextual info stays
  reachable, and settings/tutorial semantics are unchanged.
- **Compatibility:** CSS/layout and onboarding copy only. Simulation,
  persistence, offline recovery, navigation, quotes, accounting, and save
  schema remain unchanged. The CTA no longer repeats a low-contrast `Step 1`
  badge; cross-tab guidance uses one `Queue starter` direction.
- **Evidence:** `src/ui/App.tsx`, `src/ui/styles.css`,
  `tests/e2e/round-133-minimal-info.spec.ts`, retained surface/hit-testing/
  recovery suites, and ignored captures under
  `output/playwright/round-134/`. V-133-001 is addressed by the independent
  320/393 fixed-deck probe plus retained 21-test lifecycle run.

## D-070 — First-settlement actions stay clear of the comparison disclosure

- **Decision:** At default text on the compact portrait deck, trim only
  redundant settlement chrome after a completed first starter. Keep the native
  accounting summary fully above the comparison action, and size Queue/Pause/
  Clear to 44px so every action ends above bottom navigation.
- **Interaction contract:** The outcome, net change, recovery/recognition copy,
  accounting disclosure, comparison action, and action rail remain ordered and
  independently hit-testable. Large-text settlement overflow remains the
  scrollable exact-copy fallback.
- **Compatibility:** Presentation-only; settlement events, accounting,
  persistence, navigation, and simulation state are unchanged.
- **Evidence:** `tests/e2e/round-133-minimal-info.spec.ts` asserts accounting /
  comparison separation and full action bounds at 393×742; the retained
  `jobs-settlement-density.spec.ts` suite covers large-text partial-payment
  recovery at 320×693 and 393×742.

## D-071 — Onboarding Jobs uses an explicit viewport budget

- **Decision:** Treat the onboarding Jobs deck as a fixed shell composition,
  not a clipped document. The app scroll region gets an explicit header/content
  grid; the direct workload panel gets measured rows for the selected workload,
  live Cost/Net/Delivery values, settlement summary, comparison action, and
  Queue/Pause/Clear rail. The normal and 200% text budgets are separate CSS
  pixel budgets at 320×693 and 393×742.
- **Interaction contract:** Every visible button and native disclosure remains
  inside the app region, above bottom navigation, and center-point hit-testable
  after a normal settlement, partial payment, failure/recovery, and reload.
  Large-text settlement details use the existing bounded inner fallback; the
  comparison action remains the discoverable full-copy route. No automatic
  queue, payout, or state mutation is introduced.
- **Compatibility:** Presentation-only CSS and capture/test tooling. Existing
  settlement/accounting DOM, save/reload, Worker simulation, quote locking,
  offline behavior, navigation, and Night Workshop palette remain unchanged.
  The compact primary onboarding card compresses repeated run-total prose into
  one live-number row; full settlement accounting remains available in native
  disclosure and the comparison surface.
- **Evidence:** `src/ui/styles.css`,
  `tests/e2e/verifier-round-134-independent.spec.ts`,
  `tests/e2e/jobs-settlement-density.spec.ts`,
  `tests/e2e/round-135-fixed-deck.spec.ts`, and captures under
  `output/playwright/round-135/`. The focused 26-test Rule-of-Three matrix
  passes across 320/393, normal/200%, success/failure/partial, touch, and
  reload; the independent four-case post-settlement layout probe passes.
- **Reversal condition:** Revisit if independent review finds a control or
  accounting detail unreachable through the primary disclosure/comparison
  route, or if a fresh portrait/text-scale matrix shows clipping, overlap, or
  page overflow. Do not restore a vertically scrolling onboarding document.

## D-072 — Clean anime workshop art replaces emoji presentation tokens

- **Decision:** Replace the visible emoji glyph treatment with a cohesive,
  offline SVG icon vocabulary for stages, modules, jobs, resources, statuses,
  career routes, equipment, and all eight navigation destinations. Give Build
  a prominent original wide cel-shaded anime workshop scene and reuse it in
  Quick Start so the room, workstation, pipeline, and player goal read through
  visual hierarchy before explanatory prose.
- **Information boundary:** Artwork and SVGs remain presentation-only. Short
  labels, current values, safety/status cues, accessible names, contextual
  `ⓘ`, Details, accounting, and tutorial disclosures remain authoritative;
  explanatory prose does not move into decorative art or disappear from its
  existing information routes.
- **Asset boundary:** The generated workshop scene is a local Vite-imported,
  optimized WebP asset with no network dependency, no text, no brand marks,
  no purple, and no neon green. It is decorative; the existing interactive
  workstation button, live phase, progress, and telemetry overlays remain
  state-derived and keyboard/touch reachable.
- **Compatibility:** Presentation, asset, and test-contract changes only.
  Worker, simulation commands, economy, ledger, save schema, persistence,
  PWA/offline shell, navigation order, reduced motion, fixed-deck/no-scroll
  geometry, and 44 CSS-pixel controls remain unchanged. This supersedes the
  older D-063–D-065 emoji-only/external-art presentation boundary in response
  to the owner's explicit visual direction; it does not authorize a new
  destination, system, or content model.
- **Evidence:** `src/assets/night-workshop-anime.webp`, `src/ui/glyphs.tsx`,
  `src/ui/App.tsx`, `src/ui/styles.css`, and the Round 136 focused visual/E2E
  checks and ignored captures under `output/playwright/round-136/`.
- **Reversal condition:** Revisit only if independent review finds the art or
  icons obscure an actionable state, fail offline/build packaging, reopen a
  portrait/200% overflow boundary, or weaken accessible labels. Do not restore
  platform-dependent emoji as the primary visual vocabulary.

## D-073 — Art-first runtime status and item pictograms

- **Decision:** Let the workshop illustration and filled semantic SVG module
  pictograms carry the first read of Build, Jobs, and Upgrades. Keep runtime
  telemetry as compact edge chips, mark the directional pipeline with chevrons
  and a visible bottleneck, and reuse each module's colored pictogram in the
  installed card, drawer, and store. A queued job is `QUEUED`; `RUNNING` is
  reserved for an active task. The hero meter is explicitly labeled `RUN`,
  `QUEUE`, or `PATH` and only the active-task mode reports live progress.
- **Information boundary:** Short labels, numbers, safety/status cues, and
  accessible names remain in the DOM. Explanatory copy stays in contextual
  info/details routes; visual status does not invent a second simulation state.
- **Compatibility:** Presentation-only App/CSS/SVG and E2E contract changes.
  Queueing, dispatch, bottleneck calculation, Worker timing, persistence,
  offline behavior, save schema, navigation, and fixed-deck/no-scroll geometry
  remain authoritative. The narrow Build module card uses one bounded item row
  so the existing `EQUIPPED` status cannot fall below its slot.
- **Evidence:** `src/ui/App.tsx`, `src/ui/glyphs.tsx`, `src/ui/styles.css`,
  `tests/e2e/round-136-visual-art.spec.ts`, the retained compact-surface and
  module-reflow suites, and captures under `output/playwright/round-136/`.
- **Reversal condition:** Revisit if independent review finds a runtime label
  that contradicts dispatch state, a filled icon obscures a module identity, an
  equipment status is clipped at 320/393px, or the same selector leaks into a
  non-workload choice surface. Do not reintroduce duplicate hero prose or
  platform-dependent emoji.

## D-074 — Progress feedback is event-bound and outcome-first

- **Decision:** Make progress feel real at the exact published simulation
  boundary. A fresh settlement gets one short toast with the engine's gross,
  paid operating cost, and net change; fast/batched ledger events aggregate
  into one truthful count. The persisted settlement remains the compact Jobs
  outcome but never replays its pulse after reload/offline restore. The next
  useful module gets a semantic pictogram, live money/price funding bar, and a
  short state cue. Upgrade feedback distinguishes `OWNED` purchase from
  `INSTALLED` placement, `ONLINE` expansion activation, and equipment changes;
  metric deltas are derived from the before/after state.
- **Interaction contract:** The toast is presentation-only, anchored below the
  header so the contextual info/settings actions stay reachable. Active
  pipeline motion is shown only while a Worker-published task is active and
  unpaused; queued, paused, idle, and reduced-motion states keep a static
  equivalent. Funding art and the meter remain visible in the fixed Jobs deck
  at 320/393px; explanatory accounting and tradeoff detail stay in existing
  Details/Info routes.
- **Compatibility:** No engine command, balance, quote lock, ledger, save
  schema, persistence, Worker lifecycle, navigation, or offline contract
  changes. Transition selection is a pure projection over published state and
  new structured ledger events; the existing persistent `lastSettlement` and
  `lastUpgradeNotice` remain authoritative.
- **Evidence:** `src/ui/progressFeedback.ts` and its unit boundaries cover
  success, failure, batched settlement, stale notice, purchase, placement, and
  activation. `tests/e2e/round-139-progress-feedback.spec.ts` covers 320/393
  payout/funding, a subsequent payout, reload no-replay, active/queued/paused
  pipeline status, and 393 ownership feedback. Ignored captures are under
  `output/playwright/round-139/`.
- **Reversal condition:** Revisit if independent verification finds a gross/net
  mismatch, stale replay, a phantom target, a purchase implying live impact,
  motion during queued/paused/reduced-motion state, or portrait clipping of
  the target art, meter, toast, or first Jobs actions.

## D-075 — Settlement repair preserves paid-cost truth at compact widths

- **Decision:** Keep the progress transition's configured operating cost and
  paid operating cost distinct. The live settlement toast displays the exact
  `settlementOperatingCostPaid` ledger value, including zero and partial-floor
  payments; configured cost remains available in the existing accounting
  disclosure and ledger.
- **Interaction contract:** At compact portrait widths, the settlement toast
  uses a two-row mark/copy/ledger arrangement so workload, signed net, gross,
  and paid cost remain visible without ellipsizing the required net amount.
  Failure cause remains a separate wrapped line; info/settings stay reachable.
- **Compatibility:** Presentation/helper/test-only repair. No engine command,
  balance, quote lock, ledger, save schema, Worker lifecycle, navigation, or
  offline behavior changes. Legacy events without the paid field fall back to
  their configured cost because the current engine writes the structured paid
  value for every new settlement.
- **Evidence:** `src/ui/progressFeedback.ts`,
  `src/ui/progressFeedback.test.ts`, retained
  `tests/e2e/verifier-round-139-adversarial.spec.ts`, and
  `tests/e2e/round-140-progress-repair.spec.ts`; ignored captures under
  `output/playwright/round-140/` cover 320/393, partial/batch, 200% text,
  reload, and explicit upgrade placement impact.
- **Reversal condition:** Revisit if independent verification finds paid-cost
  mismatch, compact toast clipping, reload replay, or a placement toast that
  implies metric change before explicit installation.

## D-076 — Offline recaps recover from durable Worker boundaries

- **Decision:** Preserve a completed offline-evening recap when the matching
  session-only feedback transaction is absent or already claimed. Derive the
  fallback only from a Worker boundary that both increments completed evenings
  and publishes a newly changed report with positive applied hours.
- **Interaction contract:** A later policy save or zero-hour apply cannot erase
  the earlier completed recap. A restored save and an unchanged report cannot
  create a fresh recap. Scheduled evenings continue using their exact
  player-authored projection.
- **Compatibility:** UI-session recovery only. No engine command, balance,
  ledger, save schema, Worker protocol, or offline policy semantics change.
- **Evidence:** `src/ui/App.tsx`, retained `verifier-round-058.spec.ts` and
  `verifier-round-059.spec.ts`, focused replay at three batched commands, and
  the hosted failure reproduction that motivated the repair.
- **Reversal condition:** Revisit if a recap appears after reload without a new
  completion boundary, a zero-hour report creates a recap, or a scheduled
  evening is rendered with offline route accounting.

## D-077 — Recovered offline recaps wait for durable acknowledgement

- **Decision:** Keep an unmatched offline-boundary recap in a session-local
  pending map until its Worker request ID is covered by `lastDurableRequestId`.
  The map drains through the same acknowledgement watermark as registered UI
  actions.
- **Interaction contract:** A failed startup save keeps the recap hidden while
  the in-memory state remains recoverable. A later successful Worker
  publication reveals the recap exactly once. Reload, zero-hour, unchanged
  reports, and scheduled evenings remain excluded.
- **Compatibility:** UI-session state only. No engine command, balance, ledger,
  save schema, Worker protocol, or offline policy semantics change.
- **Evidence:** `src/ui/App.tsx`,
  `tests/e2e/verifier-round-141-adversarial.spec.ts`, and the retained
  Round 058/059 lifecycle matrix.
- **Reversal condition:** Revisit if a recap renders before its durable
  acknowledgement, remains hidden after a successful retry, or reappears on
  reload without a new completed boundary.

## D-078 — Verified waiting PWA workers receive explicit activation

- **Decision:** When a complete candidate worker remains in
  `registration.waiting`, the page may send one explicit activation message
  only after its versioned URL names `APP_VERSION` and its embedded Worker
  identity reports the matching build and scoped cache. The Worker handles
  that message with `skipWaiting()`.
- **Interaction contract:** The activation request is lifecycle-only. Existing
  complete-shell validation, controller-change reload, nested Pages ownership,
  stale-host identity repair, cache cleanup, save persistence, and offline
  behavior remain authoritative.
- **Compatibility:** Workers with stale or mismatched URL identity are not
  explicitly activated; they remain on the existing identity-repair path.
  Requests are deduplicated per worker object and do not introduce polling,
  retries, new caches, or schema/protocol state.
- **Evidence:** `src/main.tsx`, `src/pwa/service-worker.template.js`, and the
  deterministic held-waiting regression in
  `tests/e2e/pwa-update.spec.ts`, plus the retained stale-URL, nested Pages,
  offline, and failure/recovery PWA matrix.
- **Reversal condition:** Revisit if an identity-matched complete worker can
  still remain waiting after the explicit message, if stale URL repair is
  bypassed, if nested Pages A is evicted, or if any save/cache isolation or
  offline reload contract changes.

## D-079 — First-settlement route choice is a compact live market

- **Decision:** After the first payment during the active first-session
  settlement window, replace the selected-work duplicate with two selectable,
  illustrated tiles:
  Interactive Chat and Batch Classification. Each tile reads the live engine
  quote, demand trend, expected net after configured cost, delivery reliability,
  and a sequential estimate toward the currently visible next unowned module.
  The estimate uses the current quote for the first hypothetical settlement,
  then applies the engine's success saturation and recalculates later quotes;
  non-positive/guaranteed-failure paths remain `Not viable at this rig`.
- **Interaction contract:** A tile changes only the future workload selection.
  Queue, pause, and clear remain the existing explicit Jobs actions; the market
  never queues or purchases automatically. The shared status line names the
  workload and locked gross that Queue will run. The two SVG illustrations are
  local, clean cel-shaded route art, not emoji or external assets. Longer
  forecast assumptions stay in the existing Jobs contextual `ⓘ` surface.
- **Compatibility:** Presentation and pure forecast projection only. No new
  menu, tab, command, save field, quote-lock rule, settlement accounting,
  demand rule, Worker lifecycle, offline behavior, or upgrade semantics. The
  fixed deck keeps both tiles visible side by side at 320/393px, desktop, and
  200% text without a nested/page scroll surface.
- **Evidence:** `src/ui/marketChoices.ts`, its focused unit boundaries,
  `src/ui/App.tsx`, the scoped compact-market CSS, and
  `tests/e2e/round-144-market.spec.ts` with ignored 393px, 320px/200%, and
  desktop captures under `output/playwright/round-144/`.
- **Reversal condition:** Revisit if a tile queues work, loses a locked quote,
  invents a target/forecast, hides the current workload, clips either offer or
  shared actions at portrait/text scale, or disagrees with engine demand,
  reliability, cost, settlement, persistence, offline, or accessibility
  behavior.

## D-080 — Return briefing turns offline progress into a next choice

- **Decision:** When startup applies a newly completed, durably acknowledged
  safe freelance window, show one session-only return briefing in the shell.
  It summarizes actual hours, gross, configured costs, cash, newly affordable
  modules, and one next action. When automation was disabled, show a compact
  setup cue for the next return without enabling or changing policy. Ignore
  sub-minute elapsed windows so ordinary reloads do not become a blocking
  return surface.
- **Interaction contract:** The primary action opens Upgrades when a newly
  affordable module exists, otherwise Career for the next authored evening.
  The Career setup action selects section 7 and opens the existing editable
  safe-policy disclosure. Manual navigation dismisses the shell card.
  Dismissal is local to the session. Exact accounting stays behind one
  disclosure and existing Career details. No return card queues, purchases,
  schedules, or enables automation automatically.
- **Compatibility:** Presentation and startup-context only. The return card
  derives from the existing Worker boundary and durable acknowledgement, adds
  no save field, command, currency, route, or offline-policy semantics, and
  does not replay after reload without a new positive-hours completion.
- **Evidence:** `src/ui/App.tsx`, `src/ui/useSimulation.ts`,
  `src/ui/careerFeedbackTransactions.ts`, and
  `tests/e2e/round-145-return-briefing.spec.ts` with 393px, 320px, 200%
  text, action routing, setup, and reload evidence under
  `output/playwright/round-145/`.
- **Reversal condition:** Revisit if a return card invents work or unlocks,
  appears before durable acknowledgement, repeats after reload, changes policy
  without consent, or clips its next action at the supported portrait/text
  sizes.

## D-081 — Personal goal is an advisory, catalog-backed savings thread

- **Decision:** Add one independently persisted personal goal preference for a
  paid module, hardware rig, or pipeline expansion. The goal is selectable,
  changeable, and clearable from the existing Upgrades and Jobs surfaces; Build,
  Jobs, and the offline return report reuse the same catalog-derived target,
  funding meter, active ETA, and offline preview.
- **Interaction contract:** The goal never purchases, equips, activates, or
  places anything. Preview cards show the real target benefit and tradeoff and
  distinguish saving, ready-to-buy, owned/place, owned/equip, owned/activate,
  and active states. Existing D-050 investment-focus IDs and storage remain
  untouched and continue to own their separate coarse objective summary.
- **Forecast boundary:** Active ETA replays the authoritative task progress
  unit, current throughput, reliability, operating cost, demand saturation, and
  locked queued quotes in a pure local forecast. Paused and idle states are
  explicit; ETA copy is expected-value language, not a guarantee. Offline
  preview reuses `projectCareerRoute` and tests quarter-hour windows against
  the current schedule, policy enabled state, reliability, pipeline safety,
  cost caps, cash reserve, and the shortest safe window that can fund the goal.
- **Compatibility:** UI preference only (`goldilocks-personal-goal-v1`),
  malformed/storage-failure safe, reload-safe, and deliberately outside the
  simulation save, engine commands, Worker protocol, economy, and catalog.
  Compact navy/gold presentation remains within existing fixed surfaces; no
  tabs or new scroll rails are introduced.
- **Evidence:** `src/ui/personalGoals.ts`, focused unit/lifecycle tests in
  `src/ui/personalGoals.test.ts`, existing `investmentFocus` regression tests,
  `src/ui/App.tsx`, and `tests/e2e/round-146-personal-goals.spec.ts` with
  ignored captures under `output/playwright/round-146/` for 320/393, desktop,
  enlarged text, reload, clear, no-spend, and offline-return paths.
- **Reversal condition:** Revisit if a goal can spend or mutate the save,
  reload drops a valid preference, a legacy focus ID stops working, ETA ignores
  queued locked work or reports a guarantee, offline preview bypasses policy
  bounds, or the compact goal card overlaps at supported portrait/text sizes.

## D-082 — Career strategy is a three-night projection over existing routes

- **Decision:** Add three presentation-only strategy presets to Career: Cash
  sprint (4h freelance), Cup push (1h freelance + 3h competition), and
  Deskflow build (1h freelance + 3h product before release; 1h freelance +
  2h product + 1h maintenance after release). Project all three evenings
  sequentially on cloned state with the authoritative route accounting.
- **Interaction contract:** The selected preset is a browser-local UI
  preference (`goldilocks-career-strategy-v1`). Choosing/revisiting a preset
  never edits the schedule. A separate explicit Load tonight action replaces
  only the App-session editable draft; Run scheduled evening remains the sole
  Worker transaction. No route work, purchase, Cup submission, release,
  savings transfer, or offline automation is initiated by the preview.
- **Presentation contract:** Show compact preset comparison, per-night route
  allocation, cumulative configured cost/cash, route progress, blocked or
  milestone constraint, and the active personal-goal savings link where one is
  selected. Reuse existing navy/gold surfaces and glyphs; no new tab, save
  field, command, route, or scroll surface.
- **Compatibility:** Pure projections carry forward released-product debt,
  revenue, maintenance, Cup progress, build progress, costs, and cash across
  manual evenings. Reload/offline cannot replay preview progress or overwrite a
  draft. Existing schedule, save, navigation, 320/393px, desktop, and 200%
  text contracts remain authoritative.
- **Evidence:** `src/simulation/engine.ts`,
  `src/ui/careerStrategies.ts`, focused strategy/UI tests,
  `tests/e2e/round-149-career-strategies.spec.ts`, and ignored captures under
  `output/playwright/round-149/`.
- **Reversal condition:** Revisit if a preset changes the Worker/save before
  explicit load/run, branches disagree with route accounting, a released
  product plan omits support debt/revenue tradeoffs, reload/offline replays
  progress, or any compact strategy control/third night is clipped at the
  supported portrait/text sizes.

## D-083 — Career strategy board prioritizes outcomes at large text

- **Decision:** Keep the three-night strategy as one contextual overlay, but
  present it as an outcome board: large cash/cost values, one catalog-backed
  progress meter against the active milestone, concise per-night rows, and the
  personal-goal runway when selected. Remove the repeated inner title and move
  route prose/tradeoffs behind the existing Info disclosure.
- **Accessibility contract:** The strategy choices, Load tonight action, Close
  action, and Info disclosure remain at least 44 CSS pixels. At 320/393 and
  200% text, essential strategy names, allocation, outcome, and goal values may
  stack vertically but may not ellipsize or overflow right. The overlay keeps
  the existing no-inner-scroll boundary.
- **Lifecycle contract:** Loading still edits only the App-session evening
  draft. A manual Worker run remains the only transaction; revisiting the
  overlay after each completed evening recomputes the preview from the live
  state, without auto-running a future night or mutating the save.
- **Evidence:** `src/ui/App.tsx`, `src/ui/styles.css`,
  `tests/e2e/round-150-career-strategies.spec.ts`, and ignored captures under
  `output/playwright/round-150/`.
- **Reversal condition:** Revisit if large-text names/outcomes clip, Info or
  goal coverage drops below the portrait target contract, or the outcome board
  obscures the editable evening handoff or triggers a Worker action.

## D-084 — Career specialization is an optional run identity

- **Decision:** After three completed evenings, offer one explicit,
  irreversible specialization for the current run: Client craft improves
  freelance gross while slowing Cup progress; Cup contender improves Cup
  progress while slowing Deskflow build and released revenue; Product studio
  improves Deskflow build and released revenue while reducing freelance gross.
  The neutral generalist remains viable when the player cancels or never
  commits.
- **Interaction contract:** The choice is preview-only until a guarded
  SELECT_CAREER_SPECIALIZATION Worker command is confirmed. Three cards show
  live three-night projections against the same neutral mix, including visible
  cash/Cup/Deskflow deltas. Cancel, repeat, premature, invalid, and ended-run
  choices do not mutate the identity. Ordinary evening plans, purchases,
  evaluation, release, and offline policy remain available.
- **Compatibility:** The nullable field stays in schema 7. Current schema-7
  saves missing it restore as neutral and reseal with a migration note. A
  sealed specialization before three completed evenings fails closed. Route
  effects reuse the authoritative evening projection, offline safety check,
  and personal-goal/strategy projections with the same rounding.
- **Presentation contract:** The choice lives in the existing Career surface
  and Plan 3 nights context. Existing route glyphs and navy/gold surfaces
  provide the visual distinction. No new tab or scroll rail is introduced;
  cards, confirmation, cancel, and Info remain usable at 320/393px, desktop,
  and 200% text.
- **Evidence:** src/simulation/careerSpecializations.ts,
  src/simulation/careerSpecializations.test.ts, src/simulation/engine.ts,
  src/ui/App.tsx, src/ui/styles.css, and
  tests/e2e/round-151-specialization.spec.ts with ignored captures under
  output/playwright/round-151/.
- **Reversal condition:** Revisit if any path dominates the neutral/generalist
  over its intended route horizon, a projection diverges from a real route or
  offline result, a legacy save loses progress or accepts an impossible
  specialization, or the chooser hides a quantitative tradeoff or clips a
  required action at supported text/portrait sizes.

## D-085 — Career specialization chooser keeps the decision visual and open

- **Decision:** Keep the existing Career path chooser as one compact Details
  surface. Render short route names (`Client`, `Cup`, `Studio`) beside their
  route glyphs, keep the full names/effects in accessible metadata, and use
  compact quantitative labels so words never split mid-name at narrow widths.
  Remove the repeated inner heading; the surface title and one-line path
  status provide the hierarchy.
- **Interaction contract:** The Info disclosure remains visible at normal and
  200% text, opens in place without covering confirmation/cancel, and retains
  a 44px summary. Before the commit action, the selected preview explicitly
  says `Permanent this run`; cancel remains the neutral generalist boundary.
- **Presentation contract:** The selected confirmation, Info copy, and both
  actions remain inside the existing fixed overlay at 320/393px normal and
  200% text. No inner vertical scroll or new tab is introduced; narrow actions
  may share one row when both remain 44px targets.
- **Evidence:** `src/ui/App.tsx`, `src/ui/styles.css`,
  `tests/e2e/round-152-specialization.spec.ts`, and captures under
  `output/playwright/round-152/`.
- **Reversal condition:** Revisit if Info is hidden, clipped, or hit-tested by
  another surface; if a short name becomes ambiguous without its accessible
  full name; or if the selected permanence cue disappears before commit.

## D-086 — Career preview evidence isolates the clock without changing play

- **Decision:** Keep the existing passive simulation clock and persistence
  semantics while isolating periodic Worker `TICK` messages at the strategy
  verifier boundary for sealed-byte preview assertions. The fixed Career
  details surface also has an explicit zero/minimum width boundary so fallback
  font metrics cannot widen its heading beyond the portrait overlay.
- **Verification contract:** The round-058 ordered Worker probe buffers every
  message, including periodic ticks, until its three declared command
  responses arrive, then releases the original order. The round-149 strategy
  probe isolates periodic ticks at the Worker boundary for its sealed-byte
  comparisons. These preserve the existing byte-equality and recap assertions
  without changing their scope.
- **Compatibility:** No engine, Worker clock, save schema, command, route,
  offline policy, or progression semantics change. Fixed-deck controls retain
  their existing 44px and no-inner-scroll contracts at 320/393 CSS pixels and
  200% text.
- **Evidence:** `src/ui/styles.css`,
  `tests/e2e/verifier-round-058.spec.ts`, and the focused 320/393/200% Career
  strategy and specialization probes.
- **Reversal condition:** Revisit if a preview mutates a save despite the
  test-side clock isolation, an explicit command is delayed or lost, a recap is
  hidden after ordered batched responses, or fallback metrics still place a
  heading/control outside the fixed portrait surface.

## D-087 — Career large-text overlays use a bounded fallback-metric budget

- **Decision:** Keep the existing fixed Career Details surface and no-scroll
  contract, but give its large-text overlay a dedicated structural budget:
  remove inline-card margin inflation, compact only secondary/confirmation
  typography, keep long values breakable, and retain visible Info plus 44px
  actions. The specialization confirmation and comparison values receive
  explicit large-text sizes instead of inheriting doubled rem values.
- **Verification contract:** The dispatch-plan lifecycle sweep and the
  six-seed progression balance matrix retain every assertion under scoped
  20-second timeouts because coverage can exceed Vitest's default five
  seconds. Career strategy and specialization probes inject a wide `Courier
New` fallback for numeric rows, then retain all 320/393 and 200% geometry,
  hit-testing, Info, and no-inner-scroll assertions.
- **Compatibility:** No engine, Worker, save schema, command, route,
  progression, or persistence behavior changes. Production UI remains the same
  surface; only large-text fallback metrics and the specific computational test
  budget are addressed.
- **Evidence:** `src/ui/styles.css`, `src/ui/dispatchPlans.test.ts`,
  `src/simulation/progressionBalance.test.ts`,
  `tests/e2e/round-150-career-strategies.spec.ts`,
  `tests/e2e/round-152-specialization.spec.ts`, and
  `tests/e2e/verifier-round-152-lifecycle.spec.ts`.
- **Reversal condition:** Revisit if wide fallback metrics still cause a
  required control/Info paragraph to clip or fall outside the fixed surface,
  if numeric labels lose their visible tradeoff, or if the scoped sweep needs
  a broader timeout rather than a faster computational path.

## D-088 — Status-fixture browser pages isolate their durable stores

- **Decision:** Keep the Round-137 queued, running, and paused status probes in
  separate Playwright browser contexts. Each context gets its own seeded
  localStorage and Worker lifecycle, so a still-running queued fixture cannot
  overwrite the paused fixture while the aggregate suite is busy.
- **Verification contract:** Retain the complete queued/running/paused status
  assertions and close each auxiliary context in `finally`; the focused status,
  expanded-state, reload, pause, and reduced-motion probes remain required.
- **Compatibility:** Test harness isolation only. No runtime Worker, passive
  ticking, persistence, save, command, status rendering, or production context
  behavior changes.
- **Evidence:** `tests/e2e/round-137-status.spec.ts`, Round-137 focused
  lifecycle probes, and the D-044 development verification profile.
- **Reversal condition:** Revisit only if a future status probe intentionally
  requires cross-tab storage/event synchronization; ordinary seeded fixtures
  must remain context-isolated.

## D-089 — Dynamic opportunities are a bounded, authored decision rail

- **Decision:** Add ten optional authored opportunities to the existing run:
  urgent client, rival Cup, Deskflow popularity/support, discounted used GPU,
  research lead, creator review, reliability audit, power window, maintainer
  request, and benchmark anomaly. Each offer has two contrasting choices plus
  an explicit hold/defer action. The offer is one compact dock in the normal
  header; it never opens a modal, tab, external notification, or new scroll
  surface. A contextual info disclosure carries the prose while the visible
  cards show numeric stakes.
- **Eligibility and pacing:** Offers are selected only after meaningful active
  progress (delivery/evening, Cup/product/research/evaluation milestone, or
  hype unlock), with specialization and reputation changing candidate weight.
  A persisted progress marker prevents an idle clock or repeated pass from
  farming a payout. One pending offer survives defer, reload, and absence; it
  has no expiry or offline consequence. Resolved IDs are recent-history gated
  and a cooldown separates offers.
- **Determinism and integrity:** The authored content variant is persisted in
  schema 7 and is supplied by the browser only for a genuinely new run. It is
  never mixed into `rngState`, so the same saved state replays identically and
  existing settlement RNG outcomes remain unchanged. Resolution reconstructs
  the canonical offer from its stable ID before applying any outcome; forged or
  stale stored reward payloads fail closed. Hardware offers record ownership
  only; equip/install remains an explicit existing command.
- **Compatibility:** `opportunities` is a new schema-7 field with a bounded
  migration default; schema 3–6 migrations inherit an empty rail. Worker
  commands remain authoritative, saves remain sealed, offline automation is
  excluded from offer spawning, and an unaffordable/stale/ended/double choice
  leaves state unchanged apart from a warning receipt.
- **Presentation:** Each opportunity has a distinct local SVG scene in the
  navy/gold cel-shaded art direction. Trigger, options, info, defer, and receipt
  controls retain 44px targets and were checked at 320/393px with no horizontal
  overflow. Screenshots live under `output/playwright/round-156/`.
- **Evidence:** `src/simulation/opportunities.ts`,
  `src/simulation/opportunities.test.ts`, `src/simulation/engine.ts`,
  `src/ui/App.tsx`, `src/ui/opportunityIllustrations.tsx`,
  `tests/e2e/round-156-opportunities.spec.ts`, and the focused type/unit/e2e
  checks named in `.agent/HANDOFF.md`.
- **Reversal condition:** Revisit if an event can reappear from idle time,
  content validation diverges from a visible stake, a specialization/reputation
  no longer changes the offer mix, the rail creates a second scroll surface,
  or a future save/content change needs a schema bump rather than a nullable
  migration.

## D-090 — Opportunity migrations and PWA identity repair stay fail-closed

- **Decision:** A schema-7 save that predates the opportunity rail, or carries
  a malformed rail, receives a progress baseline computed from its already
  eligible state. Recognition-only Hype/Fear unlock is included in that
  baseline without mutating narrative state during restore, so the first
  passive quantum cannot masquerade as fresh active progress. The authored
  matrix does not directly mutate private-evaluation coverage; choices use
  existing coherent evidence, warning, reputation, resource, research,
  competition, product, attention, and maintenance fields instead.
- **PWA identity:** When a static host serves new worker bytes at a retained
  old query URL, the browser re-registers the embedded build under its matching
  versioned URL and explicitly performs the follow-up update check before the
  controller reconciliation continues. The worker/cache identity remains
  strict; no stale controller is treated as current and no incomplete shell is
  activated.
- **Verification contract:** Keep the all-ten/all-twenty opportunity choice
  matrix, migration malformed/normal/idle probes, forged/deferred browser
  paths, and retained PWA rounds 027–029 in the focused and D-044 lanes.
- **Reversal condition:** Revisit only if a future authored event needs a new
  evidence source or if a static host changes service-worker URL semantics;
  neither case permits weakening the structural evaluation invariant or
  identity/cache checks.

## D-091 — PWA identity repair is one serialized lifecycle barrier

- **Decision:** Treat a stale controller URL and its embedded Worker/cache
  identity as one repair transaction. A repair joins an existing same-build
  transaction, registers the verified versioned Worker URL, performs one
  follow-up `registration.update()`, and remains in flight until the matching
  active Worker is activated and answers with the expected build/cache pair.
  Reconciliation resumes only after that barrier; reload remains gated by the
  existing complete-shell and controller identity checks.
- **Concurrency boundary:** Worker `statechange`, `updatefound`, and
  `controllerchange` events are observed by the same barrier. A failed or
  timed-out repair fails closed and never reloads a mixed app/controller/cache
  identity. No retry loop or relaxed assertion is used.
- **Verification fixture:** The retained stale-worker Pages case now waits for
  its initial controlled Worker to be activated, identity-verified, and
  network-idle before switching deployments. This removes an ordering race in
  the fixture while retaining all final identity assertions.
- **Evidence:** Focused retained PWA matrix 18/18; Pages stale-worker stress
  60/60; nested-scope stale-URL stress 20/20; final D-044 development gate
  root browser-PWA 433/433 and Pages/offline 2/2.
- **Reversal condition:** Revisit only if a browser/runtime exposes a distinct
  update-job completion event or if static-host Worker URL semantics change;
  do not replace the barrier with sleeps, polling, retries, or weaker identity
  checks.

## D-092 — Static-host URL repair uses a byte-distinct build alias

- **Decision:** When a static host serves B bytes through an incumbent
  `sw.js?build=A` URL, repair registers `sw-{B}.js?build=B`, whose generated
  source carries one harmless alias comment. A byte-distinct resource forces
  the browser to replace the stale script URL while preserving strict embedded
  build and cache validation.
- **Lifecycle boundary:** An `installed` Worker is passed directly to the
  activation request when the browser has not populated `registration.waiting`
  yet. The barrier is attached before `registration.update()` so an incumbent
  stale-URL Worker cannot transition unseen. If that incumbent reaches
  `activated` while the verified alias remains installed, one bounded,
  event-driven activation handoff is issued; the registration-slot ordering
  gap gets one next-task handoff only. The barrier still requires the Worker to
  be installed, identity-verified, and active before reconciliation can reload;
  no unbounded polling, timeout retry, or relaxed identity assertion is used.
- **Steady state:** The normal registration remains `sw.js?build=<current>`.
  The alias exists only for a forced identity repair and is accepted by the
  identity parser during that transition. Offline reload continues through the
  active alias and its complete shell cache.
- **Evidence:** Root stale-worker stress 20/20, retained rounds 027–029 18/18,
  full `pwa-update` contract 23/23 after the repair, and a retained nested
  scope A→B→C lifecycle where the B alias is no longer hosted during C.

## D-093 — Round 159 repair candidate keeps alias activation bounded

- **Decision:** A verified future worker is repaired through a byte-distinct
  alias first, with the incumbent registration's matching waiting worker
  drained before unregister/re-register. The alias claims the root client for
  the mixed nested-scope case, then a second verified transition restores the
  canonical `sw.js` registration so a later deployment does not require the
  prior alias file. If the alias cannot activate, the canonical path remains a
  fail-closed fallback.
- **Lifecycle boundary:** Waiting-worker requests carry the expected script
  path, build, and cache identity; one next-task handoff plus lifecycle events
  are bounded to three posts per Worker. Reconciliation and reload are held
  while the repair transaction is in flight. No polling or relaxed identity
  check was added.
- **Fixture:** Round 029 now covers root A→B→C with a live Pages-A client,
  offline Pages-A reload, save retention, and a C deployment that does not
  host the B alias.
- **Evidence:** Format/typecheck passed. The focused Round-029 repeat was
  3/5 after the final executable delta; two runs retained a mixed controller
  and waiting worker. The canonical development gate is stale from before
  these final lifecycle edits and must be rerun by the verifier.

## D-094 — PWA identity repair serializes the canonical lifecycle

- **Decision:** A stale-worker repair owns one canonical registration lifecycle
  from the first `sw.js?build=<id>` registration until the matching active
  Worker is verified. New build-specific repair aliases are not generated;
  legacy aliases are recognized only so a later canonical repair can retire
  them. `repairInFlight` and the per-scope Web Lock defer same-document and
  cross-document reconciliation callbacks, so no callback can launch a repair
  for a transient URL/build pair. The repair uses the existing registration;
  it does not unregister and immediately re-register, and it does not issue a
  duplicate `registration.update()` after `register()`.
- **Concurrency boundary:** The startup hook also wraps the native
  `ServiceWorkerRegistration.prototype.update` for this document. External
  update callers use the same per-scope Web Lock and hold it through an
  event-driven settle barrier: no installing or waiting Worker remains and the
  active Worker is activated. A 15-second bound releases a failed/never-ending
  browser update for recovery; it is not a retry or polling loop. The fallback
  without Web Locks remains single-document safe.
- **Boundary:** Strict embedded build, canonical script path, cache,
  complete-shell, controller, reload-marker, save, and offline checks remain
  unchanged. A matching active legacy alias is not accepted as canonical by
  repair; it must pass the canonical-path check. No relaxed identity assertion,
  unregister gap, or reload during a transient lifecycle is permitted.
- **Evidence:** Focused nested A→B→C/save/offline stress 20/20, open root and
  Pages-A stale-worker stress 20/20, and typecheck/lint/format checks passed.
  The prior D-044 development gate is retained as stale evidence from before
  the final canonical-only and prototype update-lock edits; an independent
  verifier must run the committed candidate.
- **Reversal condition:** Revisit only if a browser exposes an explicit update
  completion/redundancy event that makes the lifecycle settle barrier
  unnecessary; do not restore competing update calls, generated repair aliases,
  unregister races, sleeps, polling, retries, or weaker identity checks.

## D-095 — PWA repair is scoped and target-active aware

- **Decision:** Leave `ServiceWorkerRegistration.prototype.update` native.
  App-owned repair calls use a local event-driven update barrier; callers that
  invoke `registration.update()` outside the app retain the native return value
  and timing. A repair starts with registration and target-worker identity
  checks, not a global API interception.
- **Lifecycle boundary:** If another document already made the target worker
  active or is activating it, the repair waits for that worker's verified
  lifecycle instead of registering another same-scope alias. Valid active
  future deployments are not repaired backward by stale app documents; the
  controller reconciliation reloads those documents into the active build.
  Alias-first repair has a canonical fallback for hosts that do not publish
  alias files, and redundant workers settle false immediately.
- **Evidence:** Round-161 focused post-fix checks: atomic A→B 20/20,
  Round-028 20/20, Round-029 native A→B→C 10/10, failed-install/offline
  20/20, and Round-141 readiness 10/10 (80/80 focused browser test cases).
  The pre-fix D-044 gate failed one
  root A→B transition and is retained as stale evidence; no assertion was
  weakened.
- **Reversal condition:** Revisit only if the platform exposes a reliable
  cross-document update-job completion primitive; do not restore prototype
  monkeypatching, duplicate update jobs, polling, retries, or weaker identity
  checks.

## D-096 — Root activation preserves live nested ownership by URL

- **Decision:** A root service worker must not call `clients.claim()` from a
  repair alias while a live same-origin window is inside a more-specific
  deployment path. `clients.claim()` is origin-wide for the root scope, so the
  alias cannot selectively claim only the root page. A root page instead
  converges through its verified registration lifecycle and reload/navigation;
  the nested registration remains the owner of its path.
- **Fresh-registration boundary:** Cache names are not sufficient ownership
  evidence because a newly registered nested worker may not have populated its
  shell cache when the root worker activates. Activation checks live window
  URLs against the normalized registration scope, with exact-scope exclusion
  and same-scope path containment, before deciding whether a root claim is
  safe. Existing cache-derived nested scopes remain a retained signal for
  already-populated nested deployments.
- **Fetch/lifecycle boundary:** Preventing the root claim is the ownership
  guard; root fetch fallback remains limited to requests under the root scope
  and does not become a substitute controller for the nested page. Strict
  embedded build, script URL, cache, complete-shell, controller, save, and
  offline assertions remain unchanged. No global browser API mutation,
  polling, retry masking, or weakened assertion is permitted.
- **Evidence:** Round-162 focused Round-029 A→B→C/save/offline stress 20/20,
  Round-028 neighboring lifecycle stress 20/20, and the focused atomic,
  stale-URL, failed-install/offline, nested-cache, and waiting-worker lane
  16/16. This decision supersedes only D-093's origin-wide alias-claim
  clause; its bounded alias identity and canonical fallback remain in force.
- **Reversal condition:** Revisit only if the platform provides a reliable
  selective client-claim primitive or an explicit cross-registration
  ownership API; do not restore unconditional root alias claiming.

## D-097 — Controller transitions replay after repair ownership clears

- **Decision:** Treat a `controllerchange` observed during an identity repair
  as a deferred lifecycle observation, not a disposable callback. The handler
  waits for the existing repair transaction to finish, then re-reads the
  registration and controller. Repair completion runs the waiting-identity,
  registration, and controller reconciliations in that order so sequence
  guards cannot cancel the only reload handoff.
- **Identity boundary:** If a document still has app A while its verified
  controller/Worker is B, the post-repair controller reconciliation must reach
  the existing one-shot reload marker path. No document/controller mismatch is
  accepted as settled, and nested Pages ownership remains governed by D-096.
- **Lifecycle boundary:** This is one event-driven completion handoff for the
  already-running repair; it adds no timeout, polling, retry loop, relaxed
  identity check, or global browser API mutation. A later queued repair retains
  ownership of its own completion replay.
- **Evidence:** Round-163 focused Round-028 root/Pages stress 100/100,
  Round-029 nested A→B→C/save/offline stress 20/20, and the full atomic PWA
  contract 23/23. The prior Round-162 failure trace remains immutable.
- **Reversal condition:** Revisit only if browsers expose a reliable
  cross-document update completion primitive; do not drop controllerchange
  observations while repair is active or restore concurrent completion fan-out.

## D-098 — Native worker handoff drains queued update ordering

- **Decision:** When repair observes a concrete native worker candidate, accept
  it only after strict embedded build, canonical script path, and cache identity
  validation. Send one explicit `GOLDILOCKS_PWA_ACTIVATE` message to a valid
  stale-URL candidate, await its event-driven activation, and allow one
  next-task registration-slot handoff. Then perform one app-scoped native
  `registration.update()` check before alias fallback so a queued canonical
  update is drained before the retained alias can replace it.
- **Identity/lifecycle boundary:** Readiness still requires the target build,
  canonical URL, active registration slot, complete shell, and strict cache
  marker. Incumbent-worker redundancy is a normal handoff; candidate
  redundancy is rejected. No global `ServiceWorkerRegistration.prototype`
  patch, polling, retry loop, timeout masking, or weakened URL/cache/controller
  assertion is allowed.
- **Root/nested boundary:** If root activation is verified while a nested Pages
  owner prevents origin-wide `clients.claim()`, root repair may reload from the
  verified active registration even while its incumbent controller is stale.
  Navigation is the scoped handoff; nested ownership remains isolated under
  D-096.
- **Evidence:** `npm run format:check`, `npm run typecheck -- --pretty false`,
  and clean Round-029 repeat-each 5/5 passed after the final completion-reload
  change. A temporary in-memory causal-trace run passed 20/20 and all trace
  instrumentation was removed before handoff. A prior clean high-repeat run
  was 18/20 before the final completion-reload change; independent verification
  must retain repeated A→B→C, save/offline, and nested ownership assertions.
- **Reversal condition:** Revisit only if browsers expose a reliable native
  update-job completion/slot primitive; do not restore competing update jobs,
  generated repair aliases, global API mutation, sleeps, polling, retries, or
  relaxed identity checks.

## D-099 — PWA updates are explicit player actions

- **Decision:** A fully installed newer shell remains in `registration.waiting`
  and the game shows one compact `Update available` notice. The player chooses
  when to activate it. The click sends `GOLDILOCKS_PWA_ACTIVATE`, waits for the
  selected Worker to activate, records the explicit reload marker, and reloads
  once. Background registration never navigates the page or interrupts a run.
- **Save/offline boundary:** Deferring the notice leaves the current controller,
  durable save, and cached shell untouched. A failed or incomplete candidate
  remains waiting or redundant while the active shell stays usable offline.
  Readiness trusts the active Worker's validated embedded build/cache identity
  and its build-specific cache. No save is called complete because an update is
  merely available.
- **Identity boundary:** Static hosts may preserve an older query string on the
  Worker URL while serving the newer validated Worker bytes. Embedded build,
  cache identity, and shell contents remain authoritative. URL repair aliases,
  automatic activation, global browser API patches, and competing reconciliation
  transactions are removed from the browser entrypoint.
- **Verification boundary:** Root/Pages A→B→C, failed-install, offline, save,
  multi-client, and narrow-screen checks now activate updates through the
  explicit notice. Historical automatic-reload probes remain immutable and are
  adapted only in their executable test callers to exercise the player action.
- **Reversal condition:** Revisit only if a future product decision requires
  unattended update activation. Preserve the explicit action while runs or
  unsaved commands can be interrupted.

## D-100 — Manual PWA reload waits for validated completion and durable saves

- **Decision:** Keep exactly one player-triggered reload path. It rereads the
  scoped registration, validates the active Worker's embedded build, canonical
  script path, and complete build-specific cache, then checks the durable-save
  watermark before navigating. `controllerchange` and install diagnostics only
  refresh readiness; neither can navigate.
- **Save/UI boundary:** A pending or failed save blocks activation/reload and
  leaves a retryable notice with truthful `Update`, `Updating…`, and `Retry`
  labels. Compact mode keeps the text label and a tooltip, so progress and
  failure remain visible without adding a scroll surface.
- **Lifecycle boundary:** The selected install waits for the Worker's existing
  post-activation diagnostic so cache retirement is complete before the one
  validated reload. Repeated clicks are guarded while activation is pending;
  another tab's already-active validated build may use the same path.
- **Reversal condition:** Revisit only if the platform supplies a stronger
  scoped activation-completion primitive; do not restore early controllerchange
  navigation or a second fallback reload.

## D-101 — Manual update preserves transient save intent and activation identity

- **Decision:** A player click received while a normal Worker command is still
  awaiting durable storage remains in progress until that command publishes a
  successful acknowledgement. The update path waits on the durable readiness
  event with the existing bounded timeout; a failed or timed-out save keeps the
  current shell protected and exposes a retryable failure instead of claiming
  the save is safe.
- **Candidate boundary:** Capture the waiting Worker selected at click time;
  later discovery cannot silently replace the player's target. The update
  diagnostic remains `update-available`/`activating`/`failed` while late
  registration readiness completes, so a `ready` signal cannot erase the
  player-facing notice before React or a probe observes it.
- **Activation boundary:** Root activation reports whether it successfully
  claimed the current client. The one reload path requires a validated
  controller only for a claimed activation, while nested Pages ownership keeps
  its explicit no-claim behavior; all paths still validate active Worker,
  embedded build, scope, complete cache, and durable readiness before reload.
- **Evidence:** Focused readiness unit tests cover successful transient and
  failed persistence; the PWA manual-save integration flow passes 10/10; root
  stale identity and nested-scope Round-029 stress each pass 10/10; Round-129
  late-candidate cleanup passes 1/1; and Round-141 readiness repetitions pass
  10/10. The D-044 gate was run before the final narrow initial-worker filter
  and stopped in root-browser with 411 passed, 3 failures, and 21 not run;
  independent verification must run the full suite on the committed candidate.
- **Reversal condition:** Revisit only if the platform exposes a stronger
  durable-save completion and scoped claim primitive. Do not drop a pending
  player action, let late readiness overwrite an update notice, or navigate
  before the selected target and save watermark are validated.

## D-102 — Relationships live inside the opportunity rail

- **Decision:** Add five named contacts (Mara Venn, Oren Vale, Ivo Sato, Sana
  Reyes, and Celia Noor) as a compact layer inside the existing opportunity
  surface. Each has a local illustrated portrait, remembered affinity/stage,
  distinct follow-up choices, and visible immediate/later consequences. No new
  tab, menu, command, scroll surface, schema version, or offline pressure.
- **Branching boundary:** Mara’s urgent brief can become a larger contract, a
  permanent `$0.90`/simulated-hour retainer, and an explicit optional exclusive
  fork that locks Deskflow popularity and creator review. The independence
  alternative keeps the retainer and both public lanes. Oren, Ivo, Sana, and
  Celia each have separate collaboration follow-ups with lasting state and
  distinct simulation outcomes; one base encounter opens each follow-up, so
  the rail is paced without affinity farming.
- **Economy/save boundary:** Retainer income is Worker-authoritative, bounded
  by canonical simulated seconds, carries sub-cent remainder, and cannot reset
  on duplicate resolution. Relationship state is optional on schema-7 restore;
  old sealed saves receive five zeroed contacts, while malformed/ineligible,
  stale, duplicate, or locked choices fail closed and leave the offer open.
- **Presentation boundary:** Offer context remains in the existing Info
  disclosure. At 320px/200% text the portrait, both choices, Hold, and Info
  stay above the fixed nav; resolved receipts show the full consequence rather
  than ellipsizing it.

## D-103 — Relationship branches are one-shot and integrity-closed

- **Decision:** A resolved follow-up advances its contact to the next exact
  stage. A completed branch cannot be replayed for another payout or affinity
  increase. The first contact choice is retained as `relationshipBranch` and
  gives the later follow-up a small deterministic weight bias so the initial
  decision changes future opportunity behavior.
- **Integrity boundary:** An exclusive Mara contract is valid only when its
  lock array is exactly `deskflow-popularity` plus `creator-review`, with no
  duplicates. While inspecting untrusted in-memory state, an exclusive flag
  closes the canonical pair even when the supplied array is malformed. This
  prevents a forged empty array from reopening either public lane.
- **Presentation boundary:** Each contact uses a distinct layered local SVG
  portrait with individual hair, eyes, outfit, expression, and prop details.
  The existing rail remains the only relationship surface and all actions stay
  reachable at 320px/200% text.

## D-104 — Relationship-led long projects stay inside the Career plan

- **Decision:** Add four optional, one-at-a-time Career commitments (Launch Day
  with Sana, The Invitational with Oren, Research Breakthrough with Ivo, and
  Enterprise Deal with Mara). Each requires the authored relationship and
  gameplay prerequisite, charges its upfront cost immediately, credits only a
  matching explicitly run evening, pauses for a paid/free mid-course fork, and
  requires an explicit finish command before its permanent reward exists.
- **Reward boundary:** The six branch rewards are new reward-only modules that
  cannot be purchased through Upgrades. Enterprise's two branches are distinct
  lab capabilities: a fourth pipeline capacity or a non-purchasable Enterprise
  Node machine. Neither reward queues work, installs a module, starts a run, or
  silently spends cash. The fourth `continuity` lane is blocked until capacity
  four and requires a separately assigned machine, so parallel work remains a
  real player-built capability.
- **Save boundary:** Long-project records are optional schema-7 state for old
  saves, but active/completed records, credited evening cursors, prerequisites,
  reward ownership, lab capacity, and Enterprise Node provenance are cross-
  validated at restore and command publication. Stale pointers, malformed
  records, unearned reward assets, duplicate finish, reload, idle, reset, and
  ended-run paths fail closed without a payout or progression.
- **Presentation boundary:** Career → Plan 3 nights remains the only entry.
  Plan and Long projects are explicit in-overlay surfaces; portraits, three
  route-coded nights, locked/ready/choice/finish labels, Info, and an explicit
  Load next night draft action fit 320px, 393px, and enlarged text without a
  nested scroll surface or overlap with the fixed navigation.

## D-105 — Auto Jobs is an explicit, online-only policy inside Jobs

- **Decision:** Auto Jobs unlocks permanently after three successful manual
  Jobs and 0.10 reputation, then remains an opt-in policy on the existing Jobs
  resource-policy page. The player can turn it off, protect a cash reserve,
  set a minimum estimated net-margin percentage, and choose a preferred
  workload; the currently selected workload is the default priority and a
  safe fallback is labelled when it fails the rule.
- **Worker boundary:** Acceptance runs only in the fixed online simulation tick.
  Manual active/waiting work stays first. The worker locks the live quote,
  adapts to demand and current pipeline metrics, and rejects unavailable,
  unsafe, unaffordable, break-even, negative, or below-rule work. It never
  calls the offline route, spends on upgrades, or uses a UI timer. A failed
  automatic task records actual paid operating cost, stops the policy, and
  requires an explicit re-enable.
- **Accounting/save boundary:** Queued tasks carry optional `source` provenance
  (legacy missing source means manual). Automatic accepted/completed/failed
  counts, gross, actual operating costs, realized net, last task, and stop
  reason persist in an optional schema-7 `autoJobs` rail. Restore validates the
  rail and defaults malformed/missing policy state to disabled; old saves gain
  the permanent unlock rail only after the manual gate is met. Automatic
  settlements carry explicit ledger attribution.
- **Presentation boundary:** The panel stays inside the existing Jobs pager on
  the explicitly labelled Resource policy page, keeping the manual queue deck
  clear. Visible status, live next-offer preview, settled counts/net, Turn
  on/off, and an Info disclosure remain compact at 320px, 393px, and enlarged
  text with 44px hit targets. No new navigation destination or offline policy
  duplication.

## D-106 — Auto Jobs unlock provenance is durable and fail-closed

- **Decision:** Store `manualCompleted` and
  `unlockEarnedAtManualCompleted` beside the optional Auto Jobs rail. The
  Worker and every save/command boundary require
  `manualCompleted + automaticCompleted === jobs.completed`; an earned
  watermark preserves the unlock after reputation falls, while a contradiction
  restores disabled/locked and cannot preview or accept work.
- **Legacy boundary:** Schema-7 rails written before these fields derive the
  manual total from the audited global completion and automatic completion
  counters. An old `unlocked` bit is retained only when that derived manual
  total meets the three-job gate; no reputation is required to preserve an
  already-earned unlock. Malformed counters, invalid realized accounting, and
  active/queued automatic tasks without corroborated acceptance reset the
  optional policy safely.
- **Presentation boundary:** The browser fixture seals a coherent earned rail,
  so a legitimate established save does not surface a false malformed-save
  recovery notice. At 320px, Rules keeps the live preview and controls visible,
  collapsing only secondary settled/reason text; Info remains a separate
  disclosure with no fixed-nav overlap.

## D-107 — Auto Routing is an explicit, paid, Worker-owned Auto Jobs policy

- **Decision:** Add Auto Routing as an opt-in extension inside the existing Jobs
  → Resource policy surface. The player approves only existing saved presets,
  with support for three or more presets (bounded to six), then chooses one of
  three distinct strategies: estimated net per hour, reliability, or least
  operating cost. Routing is off by default, starts with no approved presets,
  and defaults to estimated net per hour.
- **Ranking boundary:** Before an automatic contract, the Worker validates each
  approved preset against the current owned hardware, modules, slot topology,
  workload/expansion unlocks, safety, reserve, margin, current demand, and
  quote. Net/hour uses expected net after switching cost divided by processing
  time plus setup delay; reliability uses modeled pipeline reliability; least
  operating cost uses the existing per-contract operating-cost metric. A
  preferred workload narrows the eligible pool when available, but an incumbent
  already serving that same preferred workload and ranking better remains in
  place. If the preferred pool has no safe candidate, routing marks the safe
  fallback. Equal scores deterministically favor staying, then stable preset ID.
- **Cost/setup boundary:** A real `$0.25` switch fee is deducted once before a
  route change and is included in preview, margin/reserve checks, Auto Jobs
  net, rankings, ledger provenance, and realized settlement accounting. Each
  paid change creates a fixed `2.0` real Worker-second setup delay; no contract
  processes during setup. Pause freezes the delay, disabling routing preserves
  remaining paid setup, and re-enabling does not create a free or repeated
  charge. An exact current saved preset costs nothing; a valid unsaved current
  rig is scored as the incumbent and is never assigned a losing preset ID.
- **Authority/manual boundary:** Only the online Worker may compare, switch,
  charge, or start setup. Auto Routing never runs through offline policy, a UI
  timer, an upgrade purchase, or an unexpected unlock/equip. Manual active or
  queued work has priority. Any manual rig/configuration command detaches the
  active route and leaves the player in control; the explicit Apply, Turn on,
  and Stop controls are the only route-policy mutations.
- **Persistence boundary:** `autoRouting` is optional schema-7 state and
  `switchingCostsPaid` is retained in the Auto Jobs accounting rail. Saves copy
  approved preset snapshots and restore only owned, unlocked, topology-valid,
  duplicate-free configurations with a valid active ID and matching paid
  totals. Missing legacy routing defaults off; malformed, stale, forged, or
  removed presets fail closed to the disabled default without stale setup or
  charges. Deleting a player preset removes it from the approved route set.
- **Presentation boundary:** The route editor remains a compact nested Jobs
  disclosure with minimal labels and a separate Info explanation. Each preset
  is a whole 44px touch target with its checkbox in an independent column; the
  preview names stay/switch, why, fee, delay, and expected net. Closed details
  are removed from layout so 320px, 393px, and large-text views remain above
  the fixed navigation rail without adding a page scroll surface.
- **Evidence boundary:** Candidate `01d9b0edc6e428d01ef835a661c173e7dfad53bf`
  contains the Worker, UI, persistence, focused 22-test simulation matrix,
  and 3-case 320/393/large-text browser journey. The canonical development
  gate reached lint and stopped on a dead E2E fixture constant; the constant
  was repaired and focused lint, typecheck, simulation, and browser checks
  passed afterward. Independent verification must rerun the canonical gate.

## D-108 — Auto Upgrades reinvests realized profit with explicit ownership handoff

- **Decision:** Auto Upgrades is an opt-in, online-only Worker policy inside
  Upgrades. It unlocks after six manual successful Jobs, 0.25 reputation, and
  the Auto Jobs unlock. A chosen percentage of positive realized settlement
  net accumulates in a bounded reinvestment pool. The policy may buy one
  eligible hardware, module, or expansion when both pool and cash reserve cover
  its price.
- **Strategy:** Performance ranks forecast throughput, quality, and reliability;
  Efficiency ranks forecast operating and thermal relief; Return on investment
  ranks combined forecast benefit per purchase cost. The next eligible item and
  a short forecast remain visible before purchase.
- **Ownership boundary:** Automation only creates durable ownership and leaves
  the item unequipped, unplaced, or inactive. Manual Build and Upgrades actions
  remain the explicit handoff for hardware, modules, and expansions. Offline
  policy never invokes Auto Upgrades. A malformed rail resets disabled without
  touching owned catalogue items.
- **Accounting boundary:** Only positive realized settlement cash change feeds
  the pool, once at the settlement boundary. Spending reduces the pool and
  records one exact capital purchase plus an informational Auto Upgrades event.
  Cash reserve and pool bounds prevent an automated purchase from overdrawing
  the run.
- **Presentation boundary:** The policy is a compact nested disclosure in the
  existing Upgrades page. Its default surface shows status, pool, next purchase,
  and Info. Rules reveal percentage, reserve, and strategy controls while
  hiding duplicate summary content so 320px, 393px, and enlarged text remain
  inside the fixed navigation rail.
- **Reversal condition:** Remove or revise this policy only after a deterministic
  balance/playtest slice demonstrates that its ranking, reserve, or ownership
  handoff is unclear or universally dominant.

## D-109 — Auto Upgrades uses a local accounting-consistency boundary

- **Decision:** Per explicit user approval, the save boundary validates durable
  internal accounting consistency for Auto Upgrades but does not promise
  protection against a deliberate rewrite of every offline field and its
  integrity seal. A coherent, fully rewritten local snapshot is outside the
  threat model; inconsistent optional automation evidence still fails closed.
- **Funding boundary:** Retain cumulative positive realized settlement net,
  without subtracting later losses, and bind each automated purchase to a
  positive settlement event ID, exact positive cash delta, and non-future tick.
  Retained settlement events are cross-checked; evicted events remain valid
  only through their durable positive evidence and old sequence boundary.
- **Legacy/rollover boundary:** Schema-7 histories without the new funding
  evidence reconstruct only from a retained typed Worker purchase plus a
  retained positive settlement. Fully evicted histories require durable
  evidence; ambiguous legacy or copied-marker records reset only Auto Upgrades.
- **Recovery boundary:** A malformed or internally inconsistent optional rail
  preserves the surrounding simulation, ownership, resources, and ledger while
  replacing only the automation policy with its disabled safe default.

## D-110 — Breakthroughs are bounded, reversible evidence specializations

- **Decision:** Add five optional technological discoveries to the existing
  Research surface: Parallel Processing, Adaptive Cooling, Self-Optimization,
  Predictive Routing, and Experimental Overclocking. Discoveries reveal only
  after distinct in-run evidence gates; at most three may be engaged at once,
  and every engaged choice can be shelved and re-engaged without losing its
  evidence.
- **Gameplay boundary:** Parallel Processing opens a second ordinary Jobs lane
  on the same rig at 78% lane speed, counts both lanes in queue/accounting and
  manual-priority checks, and never starts or changes Local Laboratory runs.
  Adaptive Cooling lowers heat and cost with a small throughput bonus;
  Self-Optimization retains per-workload levels only after successful repeats;
  Predictive Routing exposes its forecast quote and trend in Jobs; Experimental
  Overclocking trades throughput for heat, cost, reliability, and accumulating
  visible stress state.
- **Unlock boundary:** Parallel requires successful work plus a workstation
  expansion; Adaptive Cooling requires successful work plus measured
  electricity exposure; Self-Optimization requires successful work plus three
  repeats of one workload; Predictive Routing requires three completed Auto
  Jobs; Overclocking requires successful work plus reputation. Progress and the
  next evidence target remain visible beside a compact progress bar.
- **Persistence boundary:** The rail is optional schema-7 state. Missing or
  malformed breakthrough state defaults to undiscovered/inactive without
  resetting the surrounding run; valid old saves keep their existing task,
  quote, laboratory, automation, and accounting fields. The secondary lane is
  included in task identity and queue invariants and is restored before resume.
- **Presentation boundary:** Breakthroughs stay inside the existing Research
  destination, with visual status/progress, short controls, and details-only
  explanations. Jobs shows the active demand trend and Predictive forecast in
  the selected workload card. Existing dark blue/amber/cyan styling remains;
  no neon green, purple, new destination, or scroll-specific surface was added.
- **Evidence boundary:** Round-189 focused simulation and Research/Jobs browser
  tests cover normal discovery/effects, malformed rail recovery, two-lane
  settlement, manual/automation priority, restore/resume, quote forecast,
  reduced motion, portrait widths, and horizontal-fit checks.

## D-111 — Breakthrough restore corroborates evidence without erasing valid work

- **Decision:** The optional Breakthrough rail stores a monotone evidence
  baseline and a small discovery proof. A save that predates the rail starts
  its baseline at restore-time evidence, so old completed work cannot silently
  reveal new discoveries. A discovery proof records the gate evidence that was
  actually observed, allowing a valid discovery to survive a transient
  reputation or automation-gate drop and remain shelvable/re-engageable.
- **Recovery boundary:** Restore sanitizes optional Breakthrough data against
  the workload catalogue and bounded ranges. Invalid active IDs, duplicate
  lanes, unknown optimization keys, or incompatible evidence do not reset the
  surrounding run. A malformed parallel secondary lane is returned to the
  ordinary waiting rail with its partial progress and identity intact; it can
  resume only after the lane is validly engaged again.
- **Compatibility boundary:** No schema bump or new navigation destination is
  introduced. Existing schema-7 rails retain corroborated progress; missing
  rails remain undiscovered until post-restore evidence is earned. Restore
  never auto-discovers eligible Breakthroughs from historical counters.

## D-112 — Recover secondary task data before structural validation

- **Decision:** A malformed optional Breakthrough secondary task is recovered
  independently of the rest of the save. A task with a known workload and
  unique bounded identity keeps its ID; progress, locked quote, and accepted
  tick are clamped to safe task bounds, and an invalid source is treated as
  manual. This preserves a recoverable partial job instead of discarding the
  established run.
- **Boundary:** A secondary task with an unknown workload, unusable identity,
  or an ID already held by the active/waiting rail is dropped rather than
  duplicated or guessed. The queue count is recomputed from surviving tasks;
  only the optional secondary lane changes. A valid Parallel specialization
  may promote the recovered waiting task again on a later tick.
- **Compatibility:** Recovery happens before structural validation and adds no
  schema field, command, destination, or accounting event. Existing valid
  primary/waiting tasks and their order remain unchanged.

## D-113 — Offline Automation is a narrow, opt-in continuation of configured rails

- **Decision:** Per explicit user approval for the Offline Automation roadmap
  step, add a separate disabled-by-default delegated policy that may continue
  already configured Auto Jobs, Auto Routing, and Auto Upgrades while the
  player is away. This is a narrow exception to the online-only boundaries in
  D-105, D-107, and D-108; those defaults, manual-priority rules, and explicit
  equipment/module activation handoffs remain unchanged.
- **Safety envelope:** The policy is bounded by a maximum offline interval,
  explicit spending cap, cash reserve, retry limit, maximum tolerated risk, and
  minimum evaluation coverage. Processing is deterministic and event-driven,
  uses the existing automation rules and switching/setup costs, stops before a
  boundary breach, and never starts a new manual task or irreversible/high-risk
  action. Major purchases, public launches, sensitive actions, and manual rig
  changes remain deferred for return review.
- **Accounting and lifecycle:** Every run stores one compact return report with
  completed/failed jobs, gross and each spend class, deferred decisions,
  incidents, new evidence, policy actions, stop rationale, and bounded clock
  interval. Repeated reload/visibility application is idempotent through the
  existing saved-at marker and durable sealed state; no report may double-credit
  or double-spend. Malformed optional automation data resets only this rail to
  its disabled default and preserves the surrounding run.
- **Presentation boundary:** Offline Automation stays behind a details-only
  disclosure inside Career, with a compact visual return briefing and Info
  guidance. It adds no destination and must remain usable at supported portrait
  widths without introducing a scroll-dependent control surface.

## D-114 — Offline return reports validate their own bounded provenance

- **Decision:** A present Offline Automation rail is valid only when its latest
  report is internally coherent: requested/applied hours stay inside the
  global envelope and match the durable tick interval, the end tick is not in
  the future, and spend components add up to the reported total inside the
  global per-return cap. Cumulative totals must include the latest report.
- **Accounting boundary:** Report deltas must be backed by the current durable
  job, routing, upgrade, and job-settlement counters. Historical reports are
  not rechecked against the current editable policy caps; a later policy edit
  may narrow or pause future delegation without invalidating an already-valid
  return. This preserves long-absence reports and subsequent policy changes.
- **Recovery boundary:** A malformed optional report resets only Offline
  Automation to its disabled default. The established run, counters, ledger,
  clock, and other automation rails remain intact.

## D-115 — Offline returns consume elapsed time, never a live button grant

- **Decision:** The Career Offline Automation control is a non-mutating
  preview. It may explain the configured envelope, but it never submits a
  fabricated eight-hour command. Actual Offline Automation consumes only the
  elapsed interval since the last durable save on a restored session or a
  genuine hidden-to-visible return.
- **Lifecycle boundary:** While hidden, normal Worker ticks are not scheduled.
  A visibility return records the elapsed interval, waits for already queued
  Worker messages to drain, and submits at most one ordered offline command.
  The durable save timestamp is refreshed only by the resulting persisted
  Worker state, so reload and repeated visibility events cannot consume the
  same interval twice.
- **Pause boundary:** A paused processing rail remains authoritative; the
  offline engine returns a zero-hour paused report and preserves queued work.
  Previewing or returning does not unpause or advance the run outside the
  existing Worker command boundary.

## D-116 — Prestige retains one bounded contextual lesson

- **Decision:** Per explicit user approval for the Prestige roadmap step, add a
  voluntary restart available from normal play after visible, meaningful
  milestones. The player previews the earned progress and next target, chooses
  exactly one lesson from the strategies actually learned in the run, and
  confirms or cancels before the restart. Prestige creates a fresh run and
  adds no flat economy, production, quality, reliability, or coverage bonus.
- **Lesson contract:** The retained lesson is contextual and bounded: an
  evidence notebook improves evidence-oriented diagnostics, a cost map exposes
  cost context, a recovery playbook surfaces reliability context, or a demand
  scout reveals a restrained workload forecast. Each lesson is earned only by
  the corresponding visible milestones; it changes decisions, not output.
  Evidence Notebook requires both a credible private assessment and 72%
  coverage. Recovery Playbook intentionally accepts the first bounded failure
  signal (a failed job or reliability incident), with no unpaid cost balance
  and at most one recorded reliability incident; it does not require both
  failure categories.
- **Reset and persistence:** Money, equipment, pipeline, queues, active jobs,
  automation, pending work, away-time credit, opportunities, and run-local
  evaluation reset together. Completed endings, replay history, earned lessons,
  and the selected active lesson persist. A closed run may use the same
  deterministic ending/replay path; Prestige is a separate voluntary command.
- **Safety boundary:** The command is gated by the visible Bedroom Developer
  exit milestone (not by `runEnding`), sufficient jobs/evidence, no unpaid
  costs, and at least one earned lesson. It is shown in Career during normal
  play and remains available from Run Ending. Repeated commands, malformed
  lesson IDs, malformed optional prestige data, reload, and offline/restart
  paths fail closed or recover only the optional rail without leaking
  current-run work.
- **Presentation/evidence:** Run Ending and Career expose the compact preview,
  retained/reset summary, explicit confirmation/cancel, and Info details with
  no extra destination or scroll-dependent surface. Unit and pinned portrait
  Playwright coverage prove normal, boundary, persistence, offline, text-scale,
  reduced-motion, touch, and failure/recovery cases.

## D-117 — Laboratory Visual Hub makes durable lab state legible

- **Decision:** Add a visual, interactive room inside the existing Laboratory
  destination. It derives station lights, machine presence, current pipeline,
  collaborator dots, and active work only from durable Laboratory state.
- **Interaction boundary:** Tapping or keyboard-focusing a visible station opens
  its inspector. The inspector exposes existing acquire and assignment commands
  with the same affordability and ownership guards as the card controls. The
  hub never spends or assigns implicitly.
- **Presentation boundary:** Use the existing clean night-workshop artwork as a
  backdrop with restrained cyan, amber, and slate overlays. Keep station names,
  activity, and one Info disclosure compact. The hub fits 320px, 393px, and
  enlarged text without a new scroll surface or destination.
- **Evidence boundary:** Locked, active, selected, reduced-motion, portrait,
  and large-text journeys are covered by Round-197 Playwright screenshots. The
  rest of the Laboratory simulation and later expansion systems remain
  unchanged.

## D-118 — Laboratory Hub uses illustrated physical station silhouettes

- **Decision:** Replace text-over-wallpaper station labels with five original
  inline SVG silhouettes representing the workstation CRT, server rack, GPU fan
  rig, archive stack, and enterprise node. Owned hardware is full color,
  unavailable hardware is a ghosted outline, and a selected station receives an
  independent ring.
- **Activity boundary:** Station lights and the fan animation derive from the
  assigned pipeline's active run. Reduced motion removes animation while
  retaining the state light. Collaborator indicators remain compact room cues.
- **Density boundary:** Station hit targets use fixed pixel footprints and a
  non-overlapping grid at 320px, 393px, and 200% text. A short 320px portrait
  collapses the room to one hardware row and keeps the selected inspector
  action above the fixed navigation rail.
- **Scope boundary:** The visual layer remains presentation-only and calls the
  existing machine acquire and pipeline assignment commands. No simulation,
  accounting, offline, or later Laboratory Expansion rule changes.

## D-119 — Laboratory Hub keeps Info and actions inside the fixed deck

- **Decision:** The selected-equipment inspector keeps its Info disclosure as a
  compact 44px top-right control. Its explanatory copy opens locally without
  adding a flow block that can push the action below the fixed navigation rail.
- **Density boundary:** Remove redundant active-room instruction, inspector
  eyebrow, and station reminder copy. Use pixel-bounded scene heights at 320px
  and 393px so the room, acquire/assign action, and Info control remain wholly
  inside the clipping ancestor at normal and 200% text.
- **Compatibility boundary:** The existing Laboratory page indices shift by one
  for the inserted Lab room (Machines 4, Pipelines 5, Evidence 7, Scenario 9).
  Only navigation-test selectors changed; simulation commands and state remain
  untouched.

## D-120 — Laboratory Hub exposes truthful live state in the room

- **Navigation boundary:** Pass the explicit `Lab room` label through the
  Laboratory view component so the surface pager and the visible room share
  the same accessible name. No generic section number is allowed to leak into
  the navigation tab.
- **State boundary:** Station progress is presentation-only and derives from
  each assigned pipeline's bounded `elapsedHours / expectedDurationHours`.
  Active station silhouettes show a proportional progress mark; the Evidence
  Rig also lights and spins its fan while active, with reduced motion retaining
  the light/state but removing animation. No Worker or simulation timing rule
  changes.
- **Availability boundary:** Locked-room hardware is labelled `locked` or
  `reward locked`. Unowned hardware in an unlocked room is labelled `available`,
  while the Enterprise Node says it is available after the Enterprise Deal and
  remains reward-locked. These labels describe the existing acquire/reward
  guards and never imply an automatic purchase.
- **Density boundary:** Ghosted hardware uses brighter slate contrast, and
  multiple free pipelines wrap into compact side-by-side 44px assignment
  controls. A short large-text portrait hides redundant title/progress copy;
  the physical station progress and Info/action controls remain inside the
  fixed clipped deck above navigation.

## D-121 — Lab room uses an explicit pager accessibility override

- **Navigation boundary:** `SurfacePager` keeps its generic numbered tab names
  by default and accepts an opt-in per-page `pageAriaLabels` map for physical
  page names that must be announced verbatim. Laboratory opts only its inserted
  room page into `Lab room`; other destinations retain their existing naming.
- **Compatibility boundary:** The Lab room's visible label, title, data marker,
  and accessible name are all `Lab room`. Existing Lab tests select that exact
  accessible name, while generic section selectors remain for the other
  Laboratory pages. No duplicate or hidden substitute tab is introduced.

## D-122 — Infrastructure management is a compact Lab-rail tradeoff

- **Decision:** Add optional Lab infrastructure state for power, cooling, and
  physical space. Machine electricity/compute and active lanes derive current
  demand; bounded tier upgrades buy headroom with explicit escalating costs.
  Existing Lab machines, pipelines, runs, accounting, automation, Prestige,
  and ending paths remain authoritative.
- **Recovery boundary:** A malformed optional infrastructure object is removed
  locally during restore. Invalid tiers, cumulative investment, mode, or
  `lastActionTick` never clamp into free capacity; legacy saves without the
  field resolve to safe tier-zero metrics until the first valid action.
- **Choice boundary:** Balanced mode preserves parallel progress. Staggered is
  an actionable no-spend fallback: it reduces active power/heat demand by 20%
  and advances one active lane per quantum. Overload blocks new starts and
  records a warning; paid upgrades remain bounded at tier three.
- **Reward boundary:** The Enterprise Node project reward may land on a full
  rack and intentionally creates visible space debt; it is never discarded for
  capacity. Normal purchases and pipeline additions require rack headroom and
  explain the constraint in both the room inspector and legacy cards.
- **Presentation boundary:** The infrastructure panel lives inside the
  existing Lab rail pager, uses the current dark blue/amber/cyan/salmon visual
  language, exposes metrics and before/after costs, keeps longer explanation
  in Info, and fits 320/393px portraits at normal and enlarged text without a
  new destination or vertical scroll surface.

## D-123 — Infrastructure repair keeps the Lab deck measured and fixtures truthful

- **Containment boundary:** The locked hero and physical Lab room each receive
  a measured portrait pager budget. The room page no longer inherits the
  generic 37px reserve that enlarged the app-scroll-region; no new vertical
  scroll surface or destination was added.
- **Readability boundary:** Large-text infrastructure keeps a reserved 48px
  heading row for Info, three fixed metric columns, wrapped Collaborator
  continuity, and legible 44px mode/upgrade controls. Prices and upgrade labels
  remain visible in the existing Lab panel.
- **Fixture boundary:** Acquisition journeys explicitly seed $50 and a tier-1
  floor-space investment ($7 cumulative), preserving their original purchase
  assertions. The default 3.0/3.0 full-rack state remains separate evidence for
  machine and pipeline denial, including the rare project reward path.

## D-124 — Lab starts use ordered projected capacity and truthful remedies

- **Simulation boundary:** Evaluate each queued Laboratory start against a
  projected active lane before committing it, then apply that mutation before
  evaluating the next pipeline in the same tick. Active work and waiting queues
  are never discarded when a later start would exceed power, cooling, or space.
- **Warning boundary:** Emit one overload warning per latest warning message
  while the same condition persists. Power/cooling overload may recommend the
  no-spend Staggered mode when Balanced is active; a space-only overload must
  recommend floor-space capacity instead.
- **Presentation boundary:** Each bounded upgrade shows the simulation-derived
  current→next capacity and exact cost in the compact Lab rail. Tier three is
  rendered as MAX with current capacity, and Info describes Balanced and
  Staggered behavior separately.

## D-125 — Machine Specialization is reversible, purpose-bound, and reservation-safe

- **Role boundary:** Every owned Laboratory machine has an explicit
  `generalist`, `reproducibility`, `research`, `delivery`, or `continuity` role;
  missing/invalid legacy values normalize to `generalist`. Role factors apply
  to the preferred pipeline only, while power/thermal load remains visible for
  every owned machine. Generalist is the neutral baseline.
- **Commit boundary:** The Lab room inspector keeps the selected role visible,
  offers a current→proposed preview, and requires an explicit Apply action.
  Reconfiguration is reversible and free, but blocked while the machine has
  active or queued work. Paid work is never repriced or silently invalidated.
- **Reservation boundary:** Queued runs capture their duration/cost and the
  machine-role snapshot used for their eventual outcome. Active runs capture
  the same outcome at start. Later machine assignment or specialization cannot
  rewrite a paid queue, an active duration, or an active result; legacy queues
  without snapshots continue through the existing bounded fallback.
- **Recovery boundary:** Infrastructure overload still retains queues and
  active work; Staggered mode and paid headroom remain the recovery paths. The
  specialization preview distinguishes duration from speed and separates cost,
  power, heat, and reliability in the corner Info disclosure.
- **Presentation boundary:** Specialization remains in the existing Lab room;
  five 44px role controls fit one row at 320/393 portrait widths. Redundant
  effect copy is kept in Info, with no new destination, scroll surface, emoji,
  neon green, or purple styling.

## D-126 — Machine Specialization deck repair preserves visible recovery copy

- **Containment boundary:** The Lab inspector uses fixed-pixel spacing and
  typography for specialization controls under enlarged text. The proposed
  preview keeps current→proposed metrics in a compact two-column block with a
  44px Apply action; role labels do not split words.
- **Description boundary:** Narrow layouts may hide owned-machine prose to
  preserve the action rail, but never hide unowned capacity/recovery guidance.
  Full-rack selection keeps the visible `Rack full: current / capacity slots`
  explanation beside the disabled floor-space action.
- **Evidence boundary:** Round-205 browser fixtures cover idle, assignment,
  proposed-before-Apply, queued lock, active lock, full-rack recovery, normal
  and enlarged portrait text, screenshots, no horizontal shift, no overlap,
  and hit-testable 44px controls. Legacy fixture expectations independently
  add only the absent Generalist role default and do not call production
  normalization.

## D-127 — Research Teams and Megaprojects stay inside the Lab rail

- **Decision:** Per owner authorization for roadmap step 4, add three original
  finite Laboratory megaprojects: Evidence Atlas, Adaptive Grid, and Open
  Foundation. Each uses real successful or failed Lab pipeline runs as its
  staged progress, pauses for an explicit choice between stages, and records a
  durable, distinct reward. The player selects a retained Research collaborator
  as lead plus complementary retained support; team fit changes the retained
  institutional value of the final result.
- **Infrastructure boundary:** Projects use existing Lab pipelines, machines,
  machine specializations, and infrastructure tiers as visible prerequisites.
  A missing requirement names the next reversible Lab action; no project
  queues work, spends cash, changes a paid reservation, or bypasses the
  existing Lab overload recovery path.
- **Accounting/lifecycle boundary:** A run credits only the active stage's
  pipeline and only once through a persisted run key. Failed runs retain their
  trace without stage credit. Choices are one-shot, final rewards cannot be
  claimed twice, and a malformed optional megaproject rail resets only that
  rail to the available board during sealed restore. Existing Research,
  Career, endings, offline policy, Prestige, and schema-7 compatibility stay
  authoritative.
- **Presentation boundary:** The feature is a new page in the existing
  Laboratory SurfacePager, not a primary destination. Cards keep the compact
  Lab dark-blue/cyan/amber language, expose minimal status/progress, place
  longer explanation in Info, and retain 44px lead/support/choice controls at
  320px, 393px, and enlarged text without a vertical gameplay scroller.
- **Evidence boundary:** Rule of Three covers a valid complementary team and
  stage completion, the closest failed/wrong-lane/duplicate/recovery boundary,
  and real queue/tick plus sealed restore lifecycle. The candidate must add
  focused simulation tests and pinned portrait Playwright evidence; no
  acceptance or publication claim is made by this decision.

## D-128 — Research Teams repair keeps restore fail-closed and routes stable

- **Recovery boundary:** An `available` megaproject must have only its initial
  zeroed accounting; an unfinished project cannot carry a final reward; every
  started/paused/completed record needs a bounded start tick. Any violation
  invalidates only the optional megaproject rail during restore, preserving the
  surrounding Laboratory state and paid queues.
- **Navigation boundary:** Research Teams remains the last Lab SurfacePager
  page, with an explicit visible/accessibility label. Existing Machines,
  Pipelines, Infrastructure, and founding fallback labels retain their prior
  indices and remain independently reachable.
- **Presentation boundary:** The Research Teams page is a compact decision
  deck: phase progress, project tabs, lead/support rows, fit, next target, or
  two choice actions. Long explanation lives in the corner Info disclosure;
  all visible actions and Info hit areas are at least 44px and ancestor-clipping
  checks cover 320px large text plus 393px team/active/choice screenshots.

## D-129 — Megaproject provenance replays stage history and keeps blockers visible

- **Accounting boundary:** Each credited run key is a `pipeline:sequence` key
  for one of the selected project's stage lanes. Keys are unique, strictly
  ordered per lane, and replayable against the recorded stage order. Successful
  counters equal completed stage targets plus current progress; total counters
  match the retained key window, including the bounded last-32 rollover.
- **Lifecycle boundary:** Non-available records retain a valid complementary
  persisted team and exact fit score. Start ticks and completion ticks are
  bounded by the current simulation tick and completion cannot precede start.
  A completed reward must be the reward attached to its selected final-stage
  choice; `lastProjectId` only names a completed record.
- **Presentation boundary:** An unavailable start exposes the first actionable
  prerequisite (including missing pipelines) in a visible blocker row instead
  of a generic team label. Active/choice/completed states keep team fit,
  counters, next target, and final reward visible. Info copy may overlay the
  deck but must remain outside clipping ancestors at portrait sizes.

## D-130 — Research Teams provenance reconciles with the real Lab ledger

- **Accounting boundary:** A retained `pipeline:sequence` key must be within
  that real pipeline's `completedRuns + failedRuns`, and every referenced lane
  must have a coherent non-null `lastRunTick`. Keys remain unique across the
  entire megaproject rail, not only within one record; aggregate successful and
  failed megaproject counters cannot exceed the Lab's corresponding pipeline
  totals. A mismatch resets only the optional rail during restore.
- **Runtime boundary:** The engine credits only a key whose lane and sequence
  match the just-settled real pipeline counter. Direct fixtures must advance
  the pipeline counters before invoking the progress seam; the production
  queue/tick path already does so.
- **Presentation boundary:** Info is fully readable, unclamped, and padded in
  portrait layouts. The team row uses a neutral role-selection hint when the
  same reason is already shown in the single `Next blocker` row.

## D-131 — Research Teams retains typed per-settlement outcome evidence

- **Accounting boundary:** Each real Laboratory pipeline settlement appends a
  typed `sequence`, `completed`, `startedAtTick`, and `finishedAtTick` record.
  Megaproject credit must resolve its `pipeline:sequence` key to that exact
  record; aggregate counters alone cannot attribute a success to a failed run.
- **Ordering boundary:** Settlement history is strictly ordered per lane and
  reconciles its latest sequence and `lastRunTick` with the pipeline ledger.
  Cross-lane sequence numbers remain independent, while mixed success/failure
  outcomes on one lane stay individually replayable. Legacy Lab counters may
  retain an evidenced suffix; a megaproject key without matching typed
  evidence resets only the optional rail.
- **Recovery boundary:** Restore rejects contradictory outcome history,
  `lastRunTick` mismatches, out-of-order/duplicate settlement evidence, and
  credited outcomes that cannot replay the stage history. Existing D-109
  local-consistency semantics remain: coherent fully rewritten local fields
  are outside the threat model, but arbitrary partial rewrites fail closed.

## D-132 — Progression disclosure, earned room layers, and economy guardrails

- **Disclosure boundary:** A fresh run keeps the actionable starter route in
  view and exposes one compact `NEXT` discovery control. Distant systems remain
  previewable in the optional map, but Research, World, Automation, and Prestige
  controls use real durable gates and only appear when their prerequisites are
  met. A completed route reports `ONLINE`; it never renders a misleading next
  step. Owned and installed modules remain distinct in the selector.
- **Visual boundary:** Bedroom, Bench, Studio, and Lab are earned room states.
  The paid module adds a visible circuit-card layer; expansion/research/lab add
  rack, cable, and lab hardware layers over the original art. The rail shows
  the current and nearest physical milestone; farther labels stay in the map.
  Portrait telemetry is moved to the lower-left gutter so it cannot collide
  with the discovery control or art status.
- **Navigation boundary:** The eight stable destinations remain reachable and
  keep their existing aria labels, but locked Research/Lab/World tabs become
  muted icon-only previews during onboarding. Their titles identify the locked
  surface, and labels return after the real durable gate opens. Locked Research
  keeps a compact four-cell decision summary so existing browsing/evidence
  contracts remain intact without restoring the former text-heavy deck.
- **Economy boundary:** The first meaningful module remains $4 and lands in
  3 successful jobs; the used rig remains $14 and lands by job 15. Expansion I
  stays $45 for capital-ledger compatibility; a measured batch reliability lift
  from 0.80 to 0.82 brings the established 41-seed sweep into 11.16–14.77h
  without erasing the risky route. Batch recovery is 0.12/h (up from 0.09/h),
  still below burst saturation; fresh strategy nets remain distinct: starter
  $1.239, batch $1.463, long-document −$0.065. Full catalogue lands in
  29.12–35.59h. These bounds are asserted by the progression balance tests and
  printed by `npm run balance:progression`.

## D-133 — Pipeline motion and truthful upgrade impact

- **Flow boundary:** The Build rail gets one presentation-only data-flow track.
  Its packet position and current stage derive from the active Worker task's
  real progress, queued work, pause state, bottleneck, and failure origin. CSS
  motion communicates movement along that measured position. Reduced motion
  freezes the same state and keeps every label available.
- **Impact boundary:** Upgrade cards project a candidate module or rig against
  the same active workload and current pipeline. The comparison exposes the
  before value, projected value, signed tradeoff, and target stage without
  dispatching a command or changing a save. Purchase remains ownership only;
  placement/equip remains the point where engine metrics change.
- **Portrait boundary:** The impact summary is compact at 320/393 CSS pixels,
  keeps signs and before/after values visible, and uses the existing details
  surfaces for secondary signals. It introduces no new route, currency,
  persistence field, emoji, or nested vertical scroll owner.

## D-134 — Fixed-deck compaction keeps flow and impact actionable

- **Build boundary:** The animated flow is a presentation band inside the
  existing Build bay. Narrow portraits reserve a fixed height for the flow and
  the ordered rail, retaining two 44px targets per stage above bottom
  navigation. The rail itself remains the only horizontal presentation surface.
- **Upgrade boundary:** Available module inventory is the first horizontal
  section on the compact catalogue. Each card uses a bounded heading, impact,
  and side-by-side details/action row; secondary impact signals remain in the
  existing disclosure. The projection stays before → after and never changes
  ownership or installation state.
- **Text boundary:** At 200% text the compact card keeps the target stage and
  primary before/after comparison visible, while the long explanation and
  secondary signal rows remain available through existing details surfaces.

## D-135 — Inline pipeline flow and truthful compact impact disclosure

- **Flow boundary:** The data-flow track is a child of the existing dispatch
  strip. It overlays that instrument's reserved band and never creates a new
  Build section or increases the rail's layout height. Packet visibility and
  motion still derive from the real active task; idle, paused, reduced-motion,
  and failure states remain measured rather than animated placeholders.
- **Impact boundary:** A compact upgrade card shows one changed metric as a
  readable before → after value plus the same-workload scope. The existing
  Compare disclosure owns the complete projection (throughput, reliability,
  cost, latency, memory, and predicted quality) and the existing purchase /
  placement semantics remain unchanged.
- **Portrait boundary:** The visible Compare affordance is short at narrow
  widths but retains its full accessible name and a 44px target. The fixed
  compact Build bay is 205px including its border at 320/393px, leaving the
  dispatch track, two 44px module controls, and the rail above bottom
  navigation, including the active expansion stage.

## D-136 — Visible settlement rewards and durable unlock recognition

- **Reward boundary:** A newly committed successful settlement gets one
  presentation-only cash delta, gross/paid-cost summary, and a short localized
  earnings pop beside the outcome mark. First, fifth, and twelfth successful
  jobs receive visible recognition labels only. They grant no hidden currency,
  quality, reputation, or progression bonus.
- **Unlock boundary:** The same before/after settlement boundary may announce a
  progression feature only when its real durable status moves from `locked` to
  `available` or `complete`. A feature that is merely the current route keeps
  its own progress copy and is not called unlocked. Failed settlements keep the
  failure cause and omit reward recognition.
- **Lifecycle boundary:** Recognition is derived from the Worker response
  boundary and never from restored `lastSettlement`. Reload, offline restore,
  and unrelated ticks therefore do not replay a reward. Reduced motion keeps
  the cash and unlock information while removing movement.
- **Portrait boundary:** The existing transient progress toast owns this
  feedback. At 320/393px and 200% text it uses a bounded compact layout with no
  nested scroll owner and no duplicate command. The full accounting remains in
  Jobs Details and the ledger. The signed net sits beside the outcome mark so
  optional opportunity art cannot cover it. Reduced motion removes the pop
  while preserving the number and grouped unlock names.

## D-137 — Localized large-text reward escape preserves global header hit-testing

- **Header boundary:** The global large-text app header remains explicitly
  bounded with `overflow: hidden`. Resource HUD content must not escape that
  box and cover Simulation, Settings, or another global disclosure at 320/393px.
- **Reward boundary:** Only the settlement reward toast may escape the header's
  containing block, using a fixed `top: 112px` presentation with bounded width
  and height. It remains `pointer-events: none`, so the transient card cannot
  intercept unrelated controls or create a new scroll owner.
- **Visual boundary:** The signed cash delta stays in the left reward column
  beside the outcome mark, with opportunity art in a separate right region.
  Reduced motion removes the earnings pop but preserves the same geometry and
  grouped milestone/unlock information.

## D-138 — Opening run continuation keeps the first fifteen minutes legible

- **Opening boundary:** The finite first-session guide remains responsible for
  the starter job, observed settlement, first purchase, and explicit placement.
  After placement, a presentation-only cue exposes one next beat through the
  existing state: three successful deliveries, Auto Jobs activation, and a
  player-selected Expansion I or used-GPU investment.
- **Agency boundary:** The cue never queues, enables, buys, equips, or persists
  anything. The player can ignore it, choose another workload, or keep a
  personal goal. Existing Jobs, Upgrades, and Build controls remain the only
  command surfaces.
- **Density boundary:** The opening cue sits inside the existing Build mission
  card. Narrow large-text portraits use a compact local ribbon so the cue stays
  readable above fixed navigation without a new overlay or scroll owner.
- **Evidence boundary:** The presenter derives from durable Worker outcomes and
  existing UI-only preferences. Deterministic 1× evidence records first payout,
  first module placement, and the three-delivery automation gate. No balance or
  simulation rule changes.

## D-139 — Opening-run refinement uses finite engine time and explicit agency

- **Cue lifetime:** Keep the continuation through the exact 900-second 1×
  opening measurement derived from `SIMULATION_TIME_SCALE` (17.5 simulated
  hours at the current scale). Exclude the legacy established-run marker and
  later saves; no new persistence field or wall-clock pressure is introduced.
- **Gate truth:** Use `autoJobsUnlockProgress(state)` for the Auto Jobs phase.
  The raw `autoJobs.unlocked` bit is not sufficient because the engine also
  validates manual provenance and reputation. Enabling Auto Jobs remains a
  player command, never a presenter side effect.
- **Visible density:** Show one compact action/count or funding amount and the
  exact bottom-tab destination. Keep the explanatory sentence in the accessible
  name/Info path. During the repeat-delivery phase, relabel the existing
  explicit `Queue 1` action as `Queue next delivery`; do not enqueue on behalf
  of the player.
- **Measurement:** `balance:opening-run` runs actual `tick(state, 1)` calls for
  900 elapsed seconds at 1× and reports simulated hours separately. Seed 4 is
  retained because it reaches the first module and yields a non-empty opt-in
  automation path. The comparison metric is explicit post-placement queue
  commands, not a hidden productivity bonus.

## D-140 — Opening funding shortcut is forecasted, bounded, and explicit

- **Shortcut boundary:** During first-module or selected-investment funding, a
  Jobs shortcut may offer exactly the forecast delivery count only when it is
  2–9 jobs, the selected workload is unlocked and positive, the run is not
  paused, and the engine queue has capacity. Otherwise Queue 1 and Queue 10
  remain the only visible batch contracts.
- **Quote boundary:** The shortcut shows the current locked quote range because
  each queued task reserves its own quote under demand saturation. Copy calls
  the result an estimate; failure never triggers another queue or purchase.
- **Destination boundary:** A funding cue points to Jobs while cash is short
  and Upgrades once the target is affordable. If all focus investments are
  already active, the cue returns null.
- **Measurement boundary:** The 1× first-15-minute cutoff is derived as
  `15 * 60 * 1000 * SIMULATION_TIME_SCALE / 3_600_000`; UI and balance runner
  share the same elapsed-seconds constant. The balance comparison keeps manual
  singles and the shortcut on the same seed/route and reports their command and
  locked-quote differences.

## D-141 — Opening funding shortcut shares the fixed comparison footprint

- **Layout boundary:** When the first-session funding shortcut is available,
  place it beside the existing `Open workload comparison` control in that
  already-budgeted 44px row. Keep Queue 1, Queue 10, Pause, and Clear in their
  original two-row action deck; do not add a third row or a new scroll owner.
- **Accessibility boundary:** Both comparison-row controls remain explicit
  44px targets with visible compact labels and the shortcut's locked quote
  range. The existing action deck remains 2×44px at 320/393px and 200% text.
- **Lifecycle boundary:** Opening states without the comparison surface retain
  the shortcut's prior Jobs placement; the fixed first-settlement surface uses
  the shared row so reload and settlement rendering cannot hide Clear waiting
  tasks under bottom navigation.

## D-142 — Post-onboarding funding deck keeps one bounded action composition

- **Layout boundary:** After onboarding, the explicit funding cue shares the
  selected workload's Queue 1 row. The global Jobs action deck retains only
  Queue 10, Pause, and Clear; no path may add a fifth button or a third row to
  the 2×2 deck.
- **Forecast boundary:** GPU funding uses the bounded Queue N shortcut when
  the live forecast is 2–9 jobs. Expansion I remains a valid selected goal but
  keeps the normal single Queue 1 action when its 45-credit forecast is too
  long; no fake guarantee or cue is rendered.
- **Lifecycle boundary:** GPU and expansion target decks use the same compact
  fixed-height composition at 320/393px and large text. Reload preserves the
  target preference and action counts; starter/onboarding comparison rows and
  market-choice layouts remain unchanged.

## D-143 — Earned world identity uses durable scene art and stage material

- **Art boundary:** Bedroom, GPU Bench, Research Studio, and Local Laboratory
  use four original local panorama assets with a continuous protagonist and
  the original computer as a visual anchor. The room composition, equipment,
  lighting, and scale change with the durable `selectWorkshopStage` result.
- **Shell boundary:** Each earned stage supplies a restrained accent pair for
  the app shell, resource strip, navigation active state, and hero treatment.
  The palette stays navy, amber, muted teal, charcoal, and cream. No new route,
  currency, simulation effect, or text-heavy panel is introduced.
- **Motion boundary:** A stage change remounts the local art so its arrival
  transition is visible. A slow ambient light sweep is presentation-only and
  stops under reduced motion. The worker, pause state, save lifecycle, and
  offline behavior remain authoritative and unchanged.
- **Portrait boundary:** The panorama remains an inline bundled PWA asset with
  safe central composition and no network dependency. Existing 320/393 layout,
  large-text, reload, and stage-transition contracts remain the acceptance
  boundary.

## D-144 — Round 225 refinement keeps scene inspection optional and legible

- **Art boundary:** Research Studio visibly includes a collaborator at the
  second workstation; Local Laboratory visibly includes researchers, server
  banks, and a test station. The protagonist and distinctive cream/dark tower
  with orange front fan remain foreground anchors. Both are original local
  imagegen edits of the Round 225 scene direction; no external IP, logos, or
  readable third-party text is introduced.
- **Viewer boundary:** The existing workstation Inspect button is also the
  optional full-art discovery surface. It opens a temporary shell-level dialog
  with the earned stage label and one short caption; no permanent CTA row,
  route, spoiler, save field, or simulation command is added. Close, Escape,
  backdrop touch, and focus return are the only exits.
- **Motion/lifecycle boundary:** The viewer uses the same local bundled asset
  after reload/offline startup. Stage arrival and ambient light motion remain
  presentation-only and stop under the in-app motion toggle or reduced-motion
  media preference; the viewer itself does not animate or mutate simulation
  time.

## D-145 — Cast memory and active rival projections

- **Cast boundary:** The five existing relationship records remain the source of
  truth for Mara, Oren, Ivo, Sana, and Celia. A compact Career disclosure shows
  their generated local portraits, remembered branch reaction, trust, and
  nearby collaborator presence. It adds no route, command, save field, or
  hidden affinity effect.
- **Rival boundary:** Oren's Cup lane and Sana's Deskflow launch lane expose a
  deterministic presentation projection from the existing competition/product
  progress, relationship branch, and engine clock. The comparison labels the
  lead, next move, and branch consequence. It never submits, releases, queues,
  spends, or mutates a rival state. Locked early saves show the requirement
  instead of inventing progress.
- **Visual boundary:** Five original generated portraits are bundled locally
  through the PWA asset graph. Portrait expression rings reflect remembered
  relationship state. Research collaborators with durable stage-two trust are
  shown as small, non-interactive presence markers on earned Studio/Lab scenes.
  Reduced motion and offline use preserve the same information.
- **Lifecycle boundary:** Cast selection is UI-only and reload-safe. The rival
  values derive from the current sealed state and deterministic simulation age,
  so reload, offline resume, and prestige cannot create a second submission,
  launch, reward, or relationship update.

## D-146 — Active rivals use discrete derived round events

- **Event boundary:** Oren's Cup and Sana's Deskflow lanes now derive recurring
  round events from the authoritative simulation clock. Each round has a
  deterministic rival submission/release score, event tick, outcome, next
  player move, and branch-sensitive consequence. No rival save record, Worker
  command, reward, ledger entry, or schema field is introduced.
- **Player-result boundary:** Oren is compared with the durable competition
  `bestScore` and submission count. Sana is compared with a launch result
  derived only from the released product's durable releases, lifetime revenue,
  service debt, distribution-shift risk, and current reliability. Unreleased or
  unsubmitted lanes show an awaiting result rather than a fabricated zero.
- **Progression boundary:** Existing relationship/progress gates continue to
  decide whether a lane is available. Locked saves show the real requirement;
  available saves show the current round even when the player has not answered
  it. Existing Career Submit Cup and Release Deskflow actions remain the only
  player actions, so a player can win, lose, or retake the lead through actual
  competition/product mechanics.
- **Collaborator boundary:** Earned scene presence is derived from
  `research.recruitedResearcherIds` and the research catalogue's true names.
  Relationship trust can change reactions, but cannot invent a collaborator.
- **Visual boundary:** A second original local portrait sheet supplies visible
  non-neutral face variants for remembered expressions. A compact Live bracket
  cue sits above Career's pager so current events remain discoverable while the
  full cast/rival board stays progressively disclosed.
- **Lifecycle boundary:** Event rounds, scores, and outcomes are pure functions
  of sealed state, seed, relationship branch, and engine age. Reload/offline or
  a cloned state cannot duplicate an event; later simulation time advances the
  round and changes the opponent without rubber-banding the player's result.

## D-147 — Cast board density uses one selected lane and stable round scores

- **Disclosure boundary:** Career keeps one compact event cue outside the
  existing pager. People & active rivals remains the existing disclosure, with
  one five-name portrait row, one selected face/reaction, and one selected
  comparison card. No new pager page, duplicate heading, or permanent slogan is
  introduced; detailed reactions and next moves stay behind Info disclosures.
- **Geometry boundary:** The selected face is a fixed, unclipped local portrait;
  portrait tabs, detail, comparison, and their hit targets must remain above the
  fixed bottom rail at 320px and 393px, including the 200% text-scale path.
- **Score boundary:** Rival scores are functions of simulation round only, not
  mutable `state.seed` or unrelated relationship edits. The player's Cup score
  is present whenever `submissions > 0`, including a legitimate score of zero.
  Existing product metrics remain the source for Sana's player launch result.
- **Language boundary:** Visible guidance names the concrete Career action and
  lead condition. Internal implementation terms such as rubber-banding and
  durable branches do not appear in the player-facing board.

## D-148 — Portrait crop keeps the face readable at every board size

- **Artwork boundary:** Existing bundled neutral/focused portrait files remain
  unchanged. The SVG presenter maps each known asset aspect ratio into a
  30%-from-top cover crop through a nested viewBox, keeping eyes, mouth, chin,
  and the focused expression visible in compact tabs and enlarged detail.
- **Density boundary:** Cast tabs show first names only while their full names
  remain in the accessible label/title. The selected detail uses a short
  `Info` disclosure; trust and the disclosure have separate space at 320px
  large text. The meter marker uses fixed pixel dimensions so it cannot cross
  the score row.
- **Evidence boundary:** The focused browser lane captures refreshed Oren,
  Sana, and Ivo enlarged portraits, plus 320px/200% layout and reload. The
  existing 44px target contract remains unchanged.

## D-149 — Rival disclosure stays outside the retained Career pager

- **Routing boundary:** The People & active rivals disclosure remains a visible
  native details control immediately above Career's existing `SurfacePager`,
  but uses a distinct presentation class. It therefore adds no pager page and
  does not alter any retained Career section index or hierarchy selector.
- **Reachability boundary:** The event cue and cast summary are visible in the
  normal Career surface; opening the summary exposes the board without a new
  route, command, or hidden shortcut. The original evening composer and every
  retained disclosure remain reachable through their existing tabs.
- **Timing boundary:** The deterministic opening-run balance test keeps every
  assertion and receives a 15-second test-local timeout, narrowly above its
  measured coverage runtime; no assertion, seed, or simulation loop is reduced.

## D-150 — Career cast chrome preserves the fixed command deck

- **Layout boundary:** The rival cue and native People & active rivals
  disclosure render through the existing Career `SurfacePager` heading action.
  The header tools are absolutely positioned, so a closed cast board adds no
  grid row or vertical height and every retained Career page index stays put.
- **Disclosure boundary:** The cast panel is explicitly hidden while its native
  `details` is closed because the panel's grid display rule can otherwise
  override the browser's closed-details default. Opening the summary renders
  the board as one bounded fixed drawer above bottom navigation; summary close,
  Escape is not required for normal dismissal, and all board controls stay in
  that drawer's hit area.
- **Verification boundary:** Retained 320/393 normal and 200% fixed-deck,
  first-session, minimal-info, Career, cast, touch, reduced-motion, reload, and
  adversarial suites remain the regression contract. No new pager page,
  route, command, or save field is introduced.

## D-151 — Cast chrome uses fixed geometry at enlarged text

- **Geometry boundary:** The event cue width and offset use viewport pixels,
  not `rem`, so browser root-size enlargement cannot make the cue wider than
  its heading column. The CAST summary remains a real 44×44 target with a
  concise visible label; decorative/truncated disclosure text is hidden.
- **Stacking/lifecycle boundary:** Career gets a local stacking level above
  the optional opportunity artwork and clips only its non-actionable outer
  horizontal overflow. The native disclosure therefore opens and closes
  without changing Career or app-region `scrollLeft`; the fixed board remains
  above the bottom rail.
- **Detail boundary:** At 200% text the trust line is pixel-sized, bounded, and
  ellipsized so it cannot collide with the selected reaction Info control.
  Closed/open screenshots and browser assertions cover trigger containment,
  hit testing, scroll, and no added deck overflow at 320/393.

## D-152 — Cast and opportunity chrome use separate pointer lanes

- **Lane boundary:** The visible rival cue starts after the enlarged Career
  label and uses a short score comparison (`Oren 70 · You 74` in the seeded
  Cup state). CAST occupies a reserved middle slot before the pager count; the
  optional opportunity beacon keeps its right-edge slot. None of these heading
  elements overlap at 320px/200% or 393px.
- **Stacking boundary:** A pending opportunity header sits above the Career
  heading only in its own non-overlapping slot, so both its illustrated button
  and the CAST summary remain independently pointer-reachable. The open cast
  drawer remains a bounded fixed surface above the bottom rail.
- **Target boundary:** The selected reaction Info summary and active-rival
  next-move summary are visible native disclosures with at least 44 CSS pixels
  in both dimensions at normal and enlarged text.
- **Evidence boundary:** The retained cast lane asserts cue fit, heading and
  opportunity non-overlap, dual pointer hit testing, and the 320px/200%
  reload path; the independent round-229 probe covers every open-board button
  and summary.

## D-153 — Live economy is settlement-observed and ROI is quote-bounded

- **Dashboard boundary:** The existing Jobs metric band becomes a compact live
  settlement dashboard with switchable Net/hour, successful Deliveries/minute,
  and Success-rate tabs plus a real economic-net sparkline. It never creates a
  route, save field, command, or new scroll owner.
- **Accounting boundary:** Only structured success/failure settlement ledger
  events enter the dashboard. Capital purchases, routing costs, deposits, and
  prose events are excluded. Full configured economic cost, paid cash cost,
  economic net, and cash change remain distinct in the accessible Info
  disclosure. A single or zero-span settlement history shows no rate.
- **Time boundary:** Rates use the simulation tick delta normalized as
  tick delta x 70 / 3,600,000 simulated hours between retained settlements;
  idle wall-clock time is excluded. The source label names partial history and
  the Info surface names the source and units.
- **ROI boundary:** Rig/module Compare uses the same active/queued workload and
  locked task quote when available, otherwise the current queue quote. It calls
  the engine's offer math for reliability and full operating cost, then shows
  before/after net/hour, signed incremental rate, price, payback, demand/trend,
  and current-quote uncertainty. Payback is withheld for invalid, zero/negative,
  guaranteed-failure, owned, time-locked, unaffordable, or structural-only
  cases.
- **Portrait/lifecycle boundary:** Existing fixed Jobs and Upgrades decks,
  bottom-tab routing, 320/393 targets, large text, reduced motion, reload, and
  offline behavior remain unchanged; the presentation-only helper is pure and
  no simulation/economy/save behavior is modified.

## D-154 — Economy rates use one-times elapsed half-open settlement intervals

- **Supersession:** This decision supersedes D-153's time-basis wording and its
  unaffordable-card display restriction. The dashboard and ROI now share the
  engine's one-times elapsed-time unit; the earlier simulated-hours ×70
  presentation is not used. Eligible, time-ready, unowned cards show a bounded
  ROI estimate before affordability; purchase availability remains unchanged.
- **Rate boundary:** Retained settlement totals include every displayed
  settlement. Rate metrics use the half-open interval `(first,last]`, excluding
  every settlement at the first retained tick so two results over one interval
  cannot be reported as two intervals of throughput.
- **Unit contract:** A tick is elapsed milliseconds for this presentation
  contract. Dashboard observation hours are elapsed milliseconds divided by
  3,600,000, matching ROI's per-job throughput × 60 per elapsed hour. Idle
  wall-clock time and simulation-age acceleration are excluded.
- **Disclosure/payback:** Info names elapsed hours and the baseline anchor
  without exposing tick math in the compact dashboard. Positive sub-minute
  payback renders in seconds (never `0m`); no payback is fabricated for
  invalid, negative/zero, owned, locked, structural-only, or unavailable
  comparisons.

## D-155 — Simultaneous goals stay a UI-only compact rail

- **Surface boundary:** Build keeps the existing objective/mission footprint
  and adds a bounded, at-a-glance rail of at most three live goals. It is
  hidden during the finite first-session guide so the player still has one
  actionable handoff; no primary page, route, command, economy field, or
  simulation save field is introduced.
- **Selection boundary:** The stable candidate order is personal goal, active
  job, active Research run, active long project, then a visible prestige lesson
  or gate. A valid player pin moves one candidate to the front; malformed or
  completed pins are ignored/reconciled. Locked future systems do not appear
  until the run has state-derived evidence for them.
- **ETA boundary:** Numeric ETA is exposed only for active, estimable work and
  is scaled by the selected speed. Idle, paused, blocked, queued-without-an-
  active-task, evidence-only, and evening-based goals use truthful labels with
  no countdown. Exact target, bottleneck, and concrete acceleration action
  remain behind the compact card's Info disclosure.
- **Persistence boundary:** The single optional non-financial pin uses a
  versioned localStorage preference and never mutates the durable simulation
  save. Existing personal-goal selection remains authoritative for the
  financial goal; reload, offline/storage failure, completion, and prestige
  reconciliation are presentation-only.
- **Geometry boundary:** Three cards use short visible titles, full names in
  Info, 44px action targets, and a compact fixed grid that fits the existing
  320/393px deck at normal and 200% text. Reduced motion inherits the app
  motion-reduced cancellation rule; touch and keyboard use native buttons.

## D-156 — Goal ETA follows engine progress and conditional funding

- **Research rate boundary:** Research ETA calls the same pure
  `researchProgressHoursForElapsedSeconds` helper used by the Worker. It
  includes simulation scale, team chemistry, execution, and compute
  allocation; no team means no countdown. Jobs pause does not pause Research,
  matching the tick engine.
- **Job rate boundary:** Job Info reads each task's locked gross quote. ETA
  applies the 0.78× parallel-lane factor to both a paired active lane and a
  parallel-only task, reports Auto Routing setup as blocked rather than
  counting down, and divides by selected speed before duration formatting.
- **Funding boundary:** Personal/investment ETAs are explicitly conditional on
  the current queue continuing; they never imply future work is reserved. The
  chosen Investment Focus is the visible fallback when a personal target is
  absent or already owned.
- **Pin boundary:** Pin IDs distinguish `personal:<target>` from structural
  goals. Raw `personal` is malformed, and completion, ownership, or target
  replacement clears the persisted pin without touching simulation state.
- **Portrait boundary:** The rail spans both mission columns as a separate row.
  Essential card text has no ellipsis. Goal-count-aware 200% sizing and
  explicit pixel touch geometry keep the fixed 320/393 deck inside navigation;
  the 320px large-text all-three screenshot is an acceptance fixture.

## D-157 — Ready goals clear pins but remain an actionable compact signal

- **Completion boundary:** Every goal kind that can become ready normalizes a
  completed manual pin to `pinned: false`. Reconciliation removes the stored
  pin, while ready candidates remain in the three-card rail ahead of passive
  forecasts so a completed action is not silently lost after reload.
- **Glance boundary:** Cards show only a short label/title, progress bar, and a
  high-contrast `percent · ~time` row. Funding forecasts carry `*` as a compact
  continued-queue caveat; full ETA, target, bottleneck, and acceleration action
  remain in Info and an `aria-describedby` summary.
- **Pin affordance:** A pinned card has a visible `PIN` mark in addition to
  its border state. The preference remains UI-only and malformed/completed
  values never enter simulation state.
- **320px boundary:** At normal 320px the mission row is expanded to fit the
  three cards and the pipeline is rebalanced by trimming informational header
  chrome only; both 44px stage controls remain intact. The separate 200% rail
  keeps its own fixed budget and bottleneck copy stays on one line above
  Configure/Observe.

## D-158 — 320px goal-rail budget is state-aware and scroll-free

- **Decision:** The normal-scale 320px fixed Build deck expands the mission
  budget only for a non-onboarding mission with at least one live goal. A
  one-goal mission uses the smaller measured budget; zero-goal and onboarding
  states retain their prior footprint. The pipeline rail receives the measured
  remaining height, with its informational heading/dispatch chrome trimmed but
  both 44px stage controls preserved.
- **Reason:** The previous blanket mission expansion fixed the three-goal rail
  but caused zero-goal expansion and one-goal research states to overflow the
  app shell. State-aware sizing resolves V-235-001 without covering the
  pipeline title, introducing a nested scroll owner, or shrinking controls.
- **Evidence:** The retained affected 320px browser lanes pass 57/57, the
  simultaneous-goal lane passes normal 320/393 and 200% text with explicit app
  and pipeline scroll-height assertions, and the 320px large-text containment
  probe remains green.
- **Scope boundary:** This is presentation-only CSS/test coverage. It changes
  no simulation, economy, save, pin, or navigation behavior.

## D-159 — Goal marks are single-line, and onboarding overlay leaves deck flow

- **Glance boundary:** Visible category marks use bounded short forms (`JOB`,
  `RESEARCH`, `PROJECT`, `PRESTIGE`, `INVEST`, `QUEUE`, `NEXT`). The complete
  category remains in the DOM for accessible/full-text checks and Info; the
  visible mark never wraps inside a pinned card.
- **Containment boundary:** The simultaneous-goal browser probe uses a
  `Range` over every label/title/progress-ETA element and asserts the actual
  text range bottom stays inside its card, not only the element box.
- **Onboarding boundary:** At normal 320px, the absolute first-run help layer
  is fixed to its existing visual coordinates so it cannot add scrollable
  overflow to the app region. This applies only to the onboarding mission;
  live-goal and zero-goal Build budgets remain state-scoped and unchanged.

## D-160 — Upgrade cards expose real discrete breakpoints before purchase

- **Threshold boundary:** The Upgrades cards may show one compact, presentation-
  only breakpoint preview for a candidate. The preview reuses existing engine
  gates. Long Document memory fit is the first technical threshold and uses the
  same `memoryUsed > memoryAvailable` guaranteed-failure rule as queueing. It
  shows current → projected headroom and the remaining gap, without claiming a
  profitable settlement.
- **Unlock boundary:** Hardware and expansion cards preview the next workload
  capability gate through the same `workloadUnlockProgress` ownership check.
  Ownership can cross a hardware/expansion requirement, while equipping or
  activating remains an explicit separate action. Numeric job and reputation
  requirements remain visible when they are still missing.
- **Density boundary:** Only the nearest technical threshold or one capability
  unlock preview appears on a card. Full impact, exact tradeoffs, and workload
  requirements remain in existing Compare/Jobs details. The preview introduces
  no command, save field, currency, route, or nested scroll owner and keeps the
  existing fixed-deck actions reachable at 320px and 393px.
- **Lifecycle boundary:** Previews are pure projections. Purchase, equip,
  activation, downgrade, queued work, reload, and offline behavior continue to
  use the existing engine and persistence paths.

## D-161 — Personal records persist recognition without carrying a run

- **Recognition boundary:** Engine-owned settlement events update a bounded
  local performance memory with best positive economic net and rolling
  net/hour, deliveries/minute, and success-rate records. Rolling rates require
  the last three current-run settlements and include failures, so one short
  interval cannot create a rate spike. The event identity guard makes the
  update idempotent across Worker snapshots and restore.
- **History boundary:** Twelve recent settlement outcomes provide the compact
  trend. The best records and cumulative observed count live in the optional
  schema-7 `meta.performance` rail, so ledger rotation cannot erase recognition.
  Every retained settlement ID is an idempotency key, so an older Worker
  snapshot cannot append a retained event twice. Malformed or absent legacy
  memory initializes to an empty record set.
- **Run boundary:** RESET and PRESTIGE_RESTART preserve personal records and
  recent outcomes while clearing run-local counters and interval anchors. No
  money, equipment, queue, automation, quote, or throughput state crosses a
  fresh run.
- **Presentation boundary:** Jobs exposes the best-net glance beside the live
  economy metrics with the established Delivery and Success labels. The PR
  control opens its own concise fixed record surface
  with aligned current-versus-best rows and selectable success/failure net bars;
  Info remains the compact economy explanation, not a second history page. A
  scoped Escape listener closes the surface regardless of current focus. The
  surface stays reachable at 320/393 and large text, with no route or nested
  scroll owner.

## D-162 — Build comparison is snapshot-based, fair, and restore-guarded

- **Attribution boundary:** Each newly promoted personal best may carry one
  immutable `BuildSnapshot` containing rig, ordered topology, modules,
  expansion, workload, allocation/reserve, model tier, quantization, and
  specialization. Legacy records without that optional payload remain honest
  and are never backfilled from the current rig.
- **Benchmark boundary:** Comparison projects the existing metric/offer engine
  against one selected workload quote and bounded horizon. It is read-only:
  no queue, cash, RNG, demand, ledger, record, or automation state changes.
  Unknown content falls back to the current build for safe metric display while
  retaining an ineligible result.
- **Restore boundary:** The explicit Restore B action is accepted only for an
  owned, unlocked, topology-compatible, non-duplicated build with matching
  specialization and no active/parallel/waiting work. Valid restore applies
  all configuration fields atomically, preserves resources, and detaches the
  active Auto Routing preset. Rejected restore leaves configuration and
  automation unchanged and emits a truthful warning.
- **Presentation boundary:** Build Lab is a compact disclosure inside the
  existing Inspect/Build tooling, with current, personal-record, and preset
  identities, side-by-side ROI/reliability/power/capacity signals, and a
  fixed-deck 320/393 + large-text browser contract. Full explanations stay in
  the disclosure; no new primary navigation destination or nested scroll owner.

## D-163 — Build Lab attribution and result semantics remain honest at the edge

This decision supersedes D-162's unknown-content fallback clause.

- **Attribution boundary:** A settled record captures the workload named by the
  settlement event, not the currently selected workload. Rolling three-job
  records receive a build only when all three current-run entries have valid,
  matching workload/build snapshots. Mixed, legacy, malformed, or mismatched
  windows remain unattributed; they are never assigned the last observed rig.
- **Projection boundary:** Benchmarking fails closed for unknown or malformed
  build/workload content. It renders unavailable values (`—`) and a clear
  eligibility state rather than silently projecting the live build. A clicked
  benchmark is a locked result until the player reruns it or changes an input;
  restore does not rewrite observed comparison numbers.
- **Comparison boundary:** Build Lab names its page explicitly and lists real
  rig, ordered slot/module, workload, model/quantization/specialization,
  setting, and expansion differences. Each metric uses its own direction:
  higher is better for ROI/rate/success, lower is better for power and pressure;
  ties are neutral.
- **Restore boundary:** The UI exposes the authoritative rejection reason in
  the disabled control and status copy (including queued work). Restore remains
  one explicit atomic command; no partial spending, grants, queue mutation, or
  stale benchmark refresh occurs.

## D-164 — Build Lab results use bounded presentation pages

- **Presentation boundary:** A completed benchmark remains a click-time
  snapshot, but its dense output is split into explicit Metrics and Details
  tabs. Metrics always keeps net/hour, jobs/min, success, and power visible;
  Details owns memory pressure, thermal pressure, net/window, concrete build
  differences, and eligibility/capacity reason copy. Switching tabs never
  reruns or mutates the benchmark.
- **Geometry boundary:** The two result pages are compact fixed-deck views,
  not vertical scroll surfaces. Details removes redundant identity/source
  lines and uses bounded configuration rows; multi-difference content remains
  visible through the existing Build Lab disclosure. Browser evidence checks
  row rectangles against clipping ancestors and hit-tests row centers.

## D-165 — Build snapshot trust boundaries validate catalog and topology

- **Restore boundary:** `RESTORE_BUILD` must validate catalog membership for
  workload, model tier, and career specialization before unlock membership or
  recalculation. Unknown fields reject atomically with the existing warning
  path; they never reach `recalculate` or success-copy lookups.
- **Benchmark boundary:** A shape-valid snapshot is projectable only when its
  exact expanded/non-expanded slot order, known slot/module compatibility, and
  module uniqueness are valid. Locked or unowned known builds remain visible
  for comparison, while malformed topology or unknown content returns the
  existing unavailable/null projection.

## D-166 — Optimization challenges are settlement-observed permanent goals

- **Content boundary:** Ten permanent challenges cover low power, measured
  speed, clean streaks, budget hardware, lean Long Document runs, heavy
  workloads, perfect windows, workload variety, low waste, and failure recovery.
  Bronze/Silver/Gold targets are fixed and progressively revealed by earned
  insight points. There are no daily timers or expiring objectives.
- **Evidence boundary:** Only an engine-owned settlement with a known build and
  matching workload can advance a challenge. Build Lab benchmark previews may
  show a static fit estimate, but never mutate challenge state or award a medal.
  Event IDs are retained in a bounded identity rail to make Worker replay and
  offline resume idempotent. Mixed or malformed build content receives no
  challenge attribution.
- **Reward boundary:** Each newly earned medal tier grants one permanent insight
  point. Insight points provide a bounded 0–3% throughput bonus and matching
  operating-cost reduction through the existing metric calculation. Money,
  equipment, queues, automation, and run-local streaks still reset on RESET and
  PRESTIGE_RESTART. Malformed optional challenge memory recovers to an empty
  rail without discarding the playable save.
- **Presentation boundary:** Challenges live inside the existing Build Lab
  surface. A horizontal selector exposes all challenge identities while the
  selected card shows medal, current-run progress, best value, next target, and
  permanent effect. Benchmark results hide the full challenge card to preserve
  the fixed deck and show only a compact estimate line. Large text keeps the
  medal/progress/target card within the 320px portrait budget.

## D-167 — Challenge pacing and feedback close at the settlement boundary

- **Unlock boundary:** A challenge is eligible only when its insight threshold
  was met before the current settlement. Newly unlocked goals start at zero on
  the next settlement; locked goals never accumulate hidden progress. Optional
  challenge memory validates tier-to-best-value and reward-point consistency,
  rejects null/malformed progress and invalid topology, and recovers as an
  empty rail when corrupt.
- **Speed boundary:** Speed Demon measures successful deliveries over elapsed
  successful intervals in a three-settlement window. The first success anchors
  the interval; failures remain in elapsed cadence but do not inflate the
  numerator. The 15 jobs/min Gold target is proven by a valid late-game engine
  build and real `tick` settlements.
- **Minimalist boundary:** The engine always requires valid input/output slots;
  Minimalist therefore counts configurable process modules and explicitly says
  “three process modules or fewer.” This keeps the Long Document condition
  difficult while reachable in a valid build.
- **Feedback boundary:** One settlement can award multiple tiers. The durable
  `recentAwards` rail retains every simultaneous award for UI acknowledgement,
  then clears on the next non-awarding settlement. A global compact medal toast
  keeps feedback visible on Jobs and other gameplay surfaces, while the Build
  Lab card keeps the condition, all tier targets, and permanent bonus readable
  at 200% text. Gold displays “Gold complete,” never “Next Gold.”

## D-168 — Challenge award memory must agree with durable progress

- **Validation boundary:** An optional challenge rail is valid only when every
  retained award names a unique challenge from the latest retained settlement,
  matches that challenge's durable tier and last settlement event, and grants no
  more points than that tier. `lastAward` remains the compatibility fallback
  when the newer `recentAwards` array is absent.
- **Progress boundary:** Current-run challenge values may never exceed their
  retained personal best. A malformed award/progress pair or impossible current
  value therefore discards only the optional challenge rail at restore; valid
  simultaneous awards, reloads, prestige resets, and automation settlements
  retain their consistent rail.

## D-169 — Replay retains challenge history and resets only run-local challenge state

- **Replay boundary:** The retained next-scenario replay acceptance includes the
  complete challenge rail. Permanent reward points, medal tiers, and personal
  bests survive the new run; current value, streak, distinct-workload set,
  settlement IDs, and transient awards reset with the incremented run ID.
- **Evidence boundary:** The browser replay probe seeds a real engine settlement
  before ending the scenario, then asserts the exact expected challenge rail
  after replay. Historical performance remains retained by its existing
  cross-run contract while run-local performance counters reset.

## D-170 — Challenge tracking is an explicit, read-only guidance layer

- **Preference boundary:** The tracked challenge and recommendation toggle live
  in a separate versioned local preference. Invalid or unavailable values fail
  safe to an unpinned, recommendation-enabled default; the preference never
  mutates challenge progress, simultaneous-goal pins, or the simulation save.
- **Guidance boundary:** All ten challenges receive deterministic, current-build
  recommendations. Recommendations may navigate to Build, Jobs, or Upgrades,
  but never buy, equip, queue, or otherwise spend automatically. Workload Tour
  and Recovery Artist remain explicitly observed-only; projections never claim
  a medal or observed result.
- **Projection boundary:** Rig/module shopping uses the existing pipeline target
  resolver and metric engine for same-workload before/after estimates. The
  compact challenge line reports observed medal progress, threshold fit/miss,
  availability (installed, activation, available, unaffordable, locked, or
  unavailable), and price as separate facts. Ownership, activation, and
  settlement remain distinct.
- **Presentation boundary:** Build and Jobs expose a compact fixed-deck tracker;
  Build Lab remains the detailed challenge surface and offers explicit pin,
  recommendation-toggle, and navigation actions. After a medal, the fitting
  next unlocked unfinished goal is suggested without silently replacing the
  current pin. Narrow Inspect Build Lab uses the existing page budget rather
  than opening a scroll surface; text-scale and reduced-motion behavior remain
  inherited from the command deck.

## D-171 — Challenge guidance stays legible, observed, and reversible

- **Metric boundary:** The compact shopping line is a visible 11px minimum
  before→after challenge metric. Direct equipped-card challenge rows span the
  two-column portrait card; Compare remains the reachable source for full
  threshold, availability, and price facts on both rigs and modules.
- **Evidence boundary:** Speed Demon reports observed successful deliveries,
  attempt rate, and modeled expected successful rate as separate values. A
  forecast never awards a medal. Minimalist counts only catalog slots whose
  `findSlot` type is `process`; Reliability-first and Perfectionist projections
  are context-only and do not require a 99.9% claim.
- **Next-goal boundary:** Bronze, Silver, and Gold medals may expose a fitting
  next unlocked unfinished challenge, but only an explicit `Track next` action
  changes the pin. `Unpin challenge` remains independently available, and the
  recommendations switch removes both recommendation and next-goal actions.
- **Disclosure boundary:** At 200% root text, the existing fixed Compare body
  is scrollable rather than growing the deck. Cost/threshold/availability rows
  are verified by scrolling their actual clipping ancestor; no purchase or
  equip command is triggered by projection guidance.

### D-171 superseding presentation amendment — metric-first, no-scroll guidance

- **Glance boundary:** Shopping cards expose a compact 11px metric-first line
  (`before → after · threshold result`) using fixed-width values. The challenge
  name remains available to assistive technology and in Compare; the glance
  never relies on an ellipsized title to communicate the decision.
- **Detail boundary:** Compare renders the challenge-fit section first, before
  ROI and secondary pipeline rows. Its fixed 88px label rail keeps the value
  column wide enough for `Installed`, full availability, price, and threshold
  at 320px and 200% root text. The challenge section itself is visible without
  scrolling; unrelated Compare detail retains its existing disclosure.
- **Guidance boundary:** Compact tracker recommendations have a fixed 44px
  `Info` target. Tapping it opens the complete current-build recommendation in
  a fixed viewport dialog, with observed/configuration provenance and no
  ancestor clipping. Build Lab actions use short labels (`Hints on/off`,
  `Track`, `Track next`, `Jobs`, `Build`, `Upgrades`, `Inspect`).
- **Evidence boundary:** Browser checks assert `scrollWidth`/Range geometry,
  fixed-dialog bounds, 44px hit testing, 200% row fit, real uninstalled rig
  and module cards, Speed Demon advice, settled Jobs progress, and explicit
  next-goal acceptance. Guidance checks do not call `scrollIntoView`.
- **Speed recommendation boundary:** Speed Demon recommendations reject any
  projected gain below `+0.1/m`, so rounded `+0.0/m` purchases never appear.
  The current valid free compute-budget step is evaluated first and wins when
  it supplies a material or target-crossing gain; otherwise the guidance names
  a material rig/module save target or truthfully says to keep the current
  build and settle measured work.

## D-172 — Round 249 retained-guidance truth and fixed-deck repair

- **Evidence boundary:** Speed Demon elapsed time starts at the first successful
  retained delivery, while attempts, successes, observed successful rate, and
  modeled expected rate remain separate. A leading failure is real evidence,
  not an anchor that inflates the success rate.
- **Blocker boundary:** Recommendation branches that describe profitable work
  or route to Jobs must first honor the shared engine offer. When
  `guaranteedFailure` is true, budget, Minimalist, Heavy Lifter, and Low Waste
  route to Build with a capacity blocker and do not claim profitability.
- **Interaction boundary:** The fixed challenge guidance dialog closes on
  Escape as well as its visible Close control. The listener exists only while
  guidance is open.
- **Deck boundary:** The available upgrade comparison shelf precedes the owned
  shelf at compact portrait widths regardless of pin state, keeping an actual
  impact card bounded in the viewport before any horizontal swipe.

## D-173 — Round 250 tracker docking and scoped fixed-deck budgets

- **Tracker boundary:** Outside Build Lab, a challenge tracker renders only
  when a valid challenge is pinned and occupies existing `SurfacePager`
  header-action space. With no pin, normal Build, Jobs, and Upgrades preserve
  their accepted geometry and do not gain a flow row.
- **Large-text boundary:** 320px/200% personal-goal, simultaneous-goal, and
  Build Lab tracker budgets are scoped to their exact live surfaces. The
  mission keeps its two 44px presentation controls and 11px progress labels;
  secondary detail copy remains available through existing disclosures.
- **Reversal condition:** If fresh verification finds a valid pinned state that
  needs more header density, adjust the docked header or its exact surface
  budget; do not restore global mission, market, or inventory geometry rules.

## D-174 — Round 250 pinned-header follow-up

- **Pinned surface boundary:** Build's pinned tracker belongs inside the
  existing workstation scene, at the lower-left art margin. It must not add a
  mission-to-pipeline flow row or cover the central workstation action.
- **Compact header boundary:** A docked tracker keeps a 44px row at every text
  scale. Its heading uses a short `current/target` score and a 44px Info target;
  the challenge name remains readable at 320px/200% rather than collapsing to
  an initial. Full next-medal copy remains in the existing Info disclosure.
- **Narrow Jobs boundary:** At 320px/200%, the pinned Jobs pager owns a 44px
  heading and a 414px total deck budget. The recovered space is taken from the
  empty tail, leaving Queue/Pause/Clear above the fixed navigation.
- **Evidence boundary:** The retained 15-spec lane and adjacent 45-spec
  challenge/layout lane must pass. The committed pinned matrix covers
  Build/Jobs/Upgrades × 320/393 × 100/200%, asserts `documentOverflow ===
false`, and hit-tests the 44px Info target; screenshots live under
  `output/playwright/round-250-pinned/`.

## D-175 — Jobs controls stay bounded across pinned and adjacent large-text states

- **Operational-row boundary:** The selected-workload Queue/Pause-or-Resume/Clear
  controls use a local two-row grid at large text. Queue spans the first row;
  Pause/Resume and Clear occupy separate second-row columns. This removes the
  intrinsic-width flex strip that pushed the latter controls outside 320/393px.
- **State boundary:** The bounded row applies to pinned and unpinned Jobs, and
  is exercised in active, paused, and reload/resume states. The onboarding
  funding deck keeps its existing dedicated composition rather than inheriting
  this rule.
- **Evidence boundary:** Each control's rectangle is checked against the
  viewport and fixed navigation, each center is hit-tested, and document
  `scrollWidth` must remain within the viewport at 320/393 CSS px and 100/200%
  root text.

## D-176 — Rival Duels use deterministic build projections and durable insight

- **Contest boundary:** Rival Duels are a Career-side projection. Oren races
  the current owned Build Lab configuration to finish 20 fixed interactive-chat
  jobs first; Sana compares net from 20 fixed batch-classification jobs. The
  workload, quote, build snapshot, and rival target are identical for the
  attempt and never enter the live queue.
- **Progression boundary:** Each rival has five deterministic levels. Level N
  opens after N−1 first clears for that rival; a first clear records one trophy
  and one Rivalry Insight, with duplicate rematches idempotent. Insight gives a
  bounded one-percent-per-point softening of the rival's future target, making
  the permanent reward meaningful without changing the engine economy.
- **Lifecycle boundary:** Duel memory is a separate versioned local record.
  Malformed records fail closed, active attempts retain their immutable build
  snapshot across reload/offline, and reset/prestige/queue/resource/ledger
  state remains outside the duel projection. Invalid or unowned build/workload
  inputs cannot start a duel.
- **Presentation boundary:** The feature is the first compact Career page,
  using the existing Oren/Sana portraits, two visual race lanes, explicit
  win/tie/loss margin, bottleneck-ready Build Lab label, Rematch, and Next
  level actions. It must remain reachable at 320/393px, reduced motion,
  keyboard, touch-sized controls, and 200% root text without a nested duel
  scroll surface.

## D-177 — Rival Duels replay shared conditions with independent lanes

- **Contest boundary:** Oren consumes the shared twenty-job condition sequence
  until twenty successes, including elapsed retry time and per-attempt failure
  delay. Sana consumes exactly twenty attempts and records signed gross minus
  every attempt cost; negative net remains negative. Both lanes use the same
  locked quote and conditions from the attempt.
- **Opponent boundary:** Rival rate, reliability, cost, and failure delay are
  fixed per rival/level and are never calculated from the selected player
  build. Changing a player build can change only the player timeline/metric;
  rival timeline, quote, and conditions stay byte-identical.
- **Reward boundary:** Rivalry Insight is an explicit player-side reliability
  preparation bonus, bounded at five percentage points. It never weakens or
  rewrites the opponent. First-clear trophies/points remain idempotent.
- **Prep boundary:** Duel entry offers the current build, owned Build Lab
  presets, and valid historical duel builds. Preset selection passes the real
  snapshot to the simulation projection. A loss exposes Tune build in Build
  Lab, whose page includes a return action to the Rival Duels board.
- **Persistence boundary:** A saved attempt is accepted only with its full
  timeline, 20 valid conditions, signed totals, and finite durations. Older
  memories retain valid trophy/history records while an old or malformed
  active race is discarded rather than resumed with reconstructed conditions.

## D-178 — Rival Duels fit the fixed deck and reward honest progression

- **Portrait budget:** Rival Duels keep the existing Career pager fixed at
  normal and explicit 200% root text. Optional contest prose is behind a
  corner Info target; entry, race, and result actions remain in the viewport
  without a nested duel scroll surface.
- **Race read:** Each animated lane uses the relevant cast portrait, cumulative
  score, attempts/successes, and a visibly expanding progress meter. Result
  actions remain 44px hit targets and expose Rematch, Tune build, and the next
  unlocked level where applicable.
- **Progression boundary:** Both rivals' five-level series is proven by
  sequential actual wins, not merely unlocked starts. Sana's final rounds
  require a legal owned efficiency build; her level-five rival target remains
  attainable while its cost rises progressively.
- **Reward boundary:** Cleared levels are the canonical trophy ledger on load;
  duplicate levels re-normalize counters and invalid counters fail closed. Once
  all ten first-clear rewards are claimed, the UI says the reliability prep is
  capped at +5% instead of promising another +1%.
- **Replay boundary:** Rematch reuses the rounded persisted quote and exact
  twenty-condition sequence even after selecting another eligible build or
  returning from Build Lab.

## D-179 — Rival Duels use an equipped player marker and a ten-clear reward ledger

- **Supersession:** This decision updates the D-177 reward amount from one
  percentage point per clear to the bounded half-point ledger below; its
  fairness and player-side-only constraints remain in force.
- **Identity boundary:** The player race lane uses the equipped-rig semantic
  glyph and accessible label `Your equipped rig`; rival lanes continue to use
  their cast portraits, so the two sides are never represented by the same
  Oren portrait.
- **Reward boundary:** Every one of the ten first clears grants +0.5 percentage
  points of player reliability preparation. The global ledger caps at +5% only
  after all ten clears; rematches never grant another point and the prep board
  says `Already cleared` for a cleared level.
- **Save boundary:** Cleared levels are accepted only as a contiguous prefix
  after duplicate normalization; gaps or invalid levels reset the duel record.
  A finished active attempt must match a persisted result, its locked contest,
  metrics, and timeline totals. A fake or orphaned completion is discarded,
  while an unfinished valid race may still resume.

## D-180 — Rival Duels validate semantic lanes and meter attempts

- **Timeline boundary:** A persisted lane is valid only when each point's
  success counter advances by exactly the boolean success, elapsed time and
  gross/cost totals are monotonic, and `net === gross - cost` within the saved
  rounding tolerance. This rejects shape-valid forged progress for both Oren
  and Sana during reload/offline resume.
- **Objective boundary:** Oren must reach twenty successful jobs, including
  any failed attempts and their retry delay. Sana must record exactly twenty
  attempts, preserving signed net even when it is negative. Finished active
  attempts must satisfy those same lane invariants.
- **Race-read boundary:** Sana's lane meter represents shared-sequence
  attempts from 0 to 20; the score remains signed net. The meter therefore
  communicates time/progress without implying that a negative opening net is
  complete.
- **Deck boundary:** Narrow fixed-deck page sizing targets only the
  `surface-pager-page` containing Rival Duels. The disclosure keeps the
  retained `.career-disclosure` hierarchy, all controls remain at least 44px,
  and the cast header count is bounded at 200% root text to avoid overlap.

## D-181 — Rival Duels own their narrow race content budget

- **Ancestor boundary:** The accepted `.career-disclosure` hierarchy is kept,
  but its generic narrow 24rem max-height must not clip Rival Duels. Only the
  disclosure whose page contains `.rival-duels-panel` receives `max-height:
100%` within the existing fixed page.
- **Race boundary:** Both lanes and the same-workload/locked-quote/countdown
  footer are part of the race card's minimum composition. A 265px compact floor
  fits that composition at 320px and 393px, including stylesheet 200% text;
  the large-text cascade uses an explicit override to avoid the older 285px
  specificity winning.
- **Evidence boundary:** The browser regression checks Tune, both lanes, and
  the footer against every hidden/clip ancestor for 320/393 × normal/200%, and
  also asserts the page, app region, and document introduce no scroll.

## D-182 — Duel Analysis is a recorded contest, and Revenge is an explicit locked rematch

- **Replay boundary:** A finished duel stores the complete immutable `DuelAttempt`
  snapshot. Replay frames, lead changes, ties, timings, failure loss, and
  gross/cost/net breakdown are derived only from those persisted timelines;
  legacy results without a valid snapshot remain history but do not get an
  invented analysis.
- **What If boundary:** What If is a pure projection over the same rival,
  level, rounded quote, twenty conditions, and player preparation bonus. It may
  use the current build, owned preset, historical owned build, or one legal
  compute-allocation quick tune. It cannot change the active duel, results,
  rewards, live simulation, or rival lane; unavailable/stale builds fail closed.
- **Revenge boundary:** The single Revenge action reruns `startDuel` with the
  selected eligible build and exact contest lock. The rival target and level
  remain unchanged, and the final eligibility check—not the estimate—decides
  whether the race can start.
- **History boundary:** Per-rival W/L/tie totals, winning streak, best positive
  margin, and bounded recent-result browsing derive from the result ledger.
  Duplicate credit remains first-clear idempotent; malformed or mismatched
  attempt/result pairs are rejected on load.
- **Deck boundary:** Analysis is a compact tabbed deck (Replay, Breakdown, What
  If). Active-race rival tabs are hidden while lanes run, because changing the
  rival is unavailable until completion; this preserves the fixed 320/393
  portrait composition and all 44px controls without a nested scroll surface.

## D-183 — Replay truth and rivalry memory survive the result rotation

- **Decisive boundary:** Oren's decisive replay point is the lane that first
  reaches twenty successful jobs, not the last frame where both lanes may show
  twenty. Sana's decisive frame is the shared twenty-attempt finish. A first
  non-tie lead is not an overtake; ties are neutral, so only a player/rival
  flip is reported. The Replay card exposes numeric scores and a deterministic
  jump to the decisive timestamp.
- **Failure-time boundary:** Failure loss is the sum of each failed attempt's
  recorded elapsed interval from the preceding timeline point. It therefore
  includes processing plus retry delay and never substitutes a catalog penalty
  without evidence from the saved round.
- **Prep boundary:** What If, Revenge, and Rematch pass the attempt's saved
  `playerPrepBonus` alongside its quote and conditions. Later trophies cannot
  rewrite the estimate or the contest being replayed; stale or ineligible
  builds still fail closed at the final start guard.
- **History boundary:** New saves persist compact W/L/tie, win-streak, and best
  positive-margin summaries independently for Oren and Sana, while the recent
  timeline list remains bounded at fifty results. Saves without the summary use
  only their available legacy results, never inventing older records; duplicate
  result normalization and finished-attempt matching remain load guards.
- **Large-deck boundary:** The recent-history row remains visible and centered
  at 320px with explicit 200% root text. The Rival Duels page uses only scoped
  compact gap/padding reductions; no nested scroll surface or unrelated Career
  page sizing changes are introduced.

## D-184 — Duel analysis uses a single visual comparison and readable record detail

- **Comparison boundary:** What If presents three aligned cards—Original,
  Projected, and Delta—with signed Oren seconds or Sana currency as the primary
  read. The locked quote/conditions line remains secondary; repeated projected
  prose is removed. One concise recommendation remains below the cards.
- **Breakdown boundary:** The recorded performance table is followed by one
  visible Action line. The recommendation test hook remains available to
  accessibility/verification tooling without rendering a duplicate visible
  paragraph.
- **Record boundary:** The compact header keeps W/L/T in the deck. Full
  per-rival wins/losses/ties, active streak, and best winning margin are always
  available in the existing Info popover, including at 320px and explicit 200%
  root text, so the fixed deck does not trade readability for overflow.

## D-185 — Analysis tips follow the measured projection

- **Oren boundary:** A losing recorded round points to raising compute
  allocation to cut time; it does not promise to recover the full original gap
  or failed-attempt duration. When What If actually wins, the visible tip says
  that build beats Oren by the projected seconds.
- **Sana boundary:** Sana tips stay in net money terms: cut operating cost to
  improve net when projected behind, or state the projected positive dollars
  when the selected build wins. Copy is derived from the same projected margin
  shown in the comparison cards.

## D-186 — Duel persistence and start boundaries fail closed

- **Reload boundary:** A finished active analysis may be restored only when a
  persisted result includes an exact serialized `DuelAttempt` snapshot. Scalar
  result fields are insufficient because a hand-edited build, conditions array,
  or timeline could otherwise produce dishonest replay/What If data. Legacy
  results without attempt snapshots remain history only.
- **Start boundary:** Build the complete simulated attempt first and run the
  same semantic validator used by reload/finish before storing it. If the
  bounded lanes cannot satisfy their objective, return the original memory and
  show an error; never leave an unfinishable active race for the UI, What If,
  or Revenge to inherit.

## D-187 — Ivo Budget Duels stay inside a temporary, independent catalog

- **Loaner boundary:** Ivo's editor prices hardware, modules, and expansions
  against a duel-only budget. It projects through a cloned loaner state with
  every catalog item available, but never changes campaign ownership, cash,
  workload unlocks, specialization, or live queue state.
- **Constraint boundary:** The five immutable brackets are $25 max-profit,
  $50 minimum 95% reliability, $75 strictly below 100 W, $100 at most three
  processing modules, and $150 mixed workloads. Spend, reliability, power,
  module count, and projection failures update live; an invalid or overspent
  build cannot enter the race.
- **Fairness boundary:** Ivo's build is generated independently per bracket;
  both lanes use the same persisted twenty conditions and per-round quote
  sequence. Level five persists real interactive-chat,
  batch-classification, and long-document identities, not a cosmetic label.
- **Reward boundary:** Ivo has a separate five-trophy progression. Existing
  Oren/Sana reliability-prep points remain capped at ten clears; Ivo trophies
  never mint campaign reliability bonuses or duplicate first-clear rewards.
- **Deck boundary:** Ivo's editor, opponent-build inspection, replay,
  Breakdown, What If, and Revenge remain in the existing fixed Career deck.
  Repeated explanatory prose stays behind Info, and the editor hides the
  redundant Build Lab link so 320/393 portrait controls remain reachable at
  200% root text.

## D-188 — Ivo's loaner bench is neutral, OOM-safe, and paged

- **Neutral baseline:** Ivo projections clone a fixed bedroom CPU / Lantern-3B
  q4 starter state with a deterministic RNG, all catalog availability, no
  campaign specialization, preparation bonus, challenge points, money, or
  unlock state. Campaign progress therefore cannot give either lane a hidden
  advantage or alter a locked quote/condition sequence.
- **Constraint boundary:** Processing count uses the catalog slot type, not a
  hard-coded slot-name list. The workstation expansion adds three temporary
  process slots, so the level-four `at most 3` rule has a reachable invalid
  boundary. Guaranteed benchmark/capacity failure (including OOM) is never
  eligible and never scores a success; fixed rival builds pass the same legal
  projection guard.
- **Difficulty boundary:** The $0 bedroom starter is an introductory clear
  only. Levels three and four lift the locked reliability thresholds and use
  legal intermediate rival rigs, so the starter loses those rounds while a
  deliberate reliability-per-cost build can still clear each one. The UI and
  tests therefore exercise actual tuning rather than an automatic five-win
  path.
- **Editor boundary:** The entry and What If editor share a paged slot
  selector, temporary expansion/reset actions, catalog-only prices, and a live
  twenty-attempt net estimate broken out by workload. What If edits the
  recorded Ivo loaner build itself; it cannot switch to a campaign preset or
  change the locked contest. Revenge uses the edited loaner only after the
  same final eligibility guard.
- **Deck boundary:** The rule headline uses a short visible label while the
  full constraint remains in the title/Info detail. At stylesheet 200% root
  text, the two editor selects use full-width columns and the slot/action
  controls stay 44px, avoiding clipped native arrows or a nested scroll area.

## D-189 — Fixed Ivo context pages preserve access without clipping

- **Context boundary:** While editing an Ivo draft, the redundant rival/level
  rails collapse into a 44px Change control. Result mode gets the same context
  switch at large text; starting a race closes setup context so the race/result
  deck cannot inherit an open navigation rail. Change exposes the original
  tabs again, preserving rival and level access without a second page or scroll.
- **Slot boundary:** The full editor exposes four slots per page with explicit
  previous/next controls and a page indicator. What If uses one 44px slot-cycle
  control when compact, so expanded loaner slots and reset/expansion actions
  remain one-row reachable at 320px and 200% root text.
- **Analysis boundary:** Large-text analysis hides only the compact header record
  while the analysis page is open; Oren/Sana records remain visible when their
  analysis closes. Ivo's result/analysis controls and mixed-workload lock stay
  inside every real overflow ancestor, with no misleading score for blocked
  builds.
- **Evidence boundary:** Round-257 checks assert every visible button, select,
  and disclosure against all clipping ancestors at 320/393px, normal/200%
  text, reduced motion, reload, stale recovery, level boundaries, expanded
  slot paging, and loss → tune → Revenge → settled WIN. Retained Round-252,
  Round-255, and Career hierarchy geometry suites remain green.

## D-190 — Ivo persistence replays canonical locked contest and lanes

- **Persistence boundary:** An Ivo attempt is valid only when its locked
  conditions, per-round quotes, workload IDs, rival build, budgets, constraint,
  and both player/rival lanes match a fresh reconstruction from the neutral
  initial state. Load, replay, result recovery, finish, and rematch start use
  the same validator. Forged quotes/conditions/builds, OOM or capacity failures,
  constraint violations, timeline mutations, and inconsistent outcomes fail
  closed; valid settled saves remain available.
- **Mutation boundary:** The validator may cache a result only alongside the
  attempt's serialized fingerprint. Mutating an object after a valid check
  therefore forces fresh validation instead of reviving a stale result.
- **Isolation boundary:** Canonical reconstruction uses only `ivoConditions`,
  `ivoQuotes`, `ivoRivalBuild`, and `simulateIvoLane` with the neutral loaner
  state. Campaign money, tier, specialization, challenge points, prep, unlocks,
  and RNG cannot influence a loaded/replayed Ivo contest.
- **Dense-editor boundary:** At 320px with stylesheet text at 200%, the blocked
  score remains fully visible, the expansion action uses the compact `+3 · $45`
  label, and memory failure uses `OOM risk · safer rig`; the full reason remains
  available in the control title and normal-size copy is unchanged.
- **Evidence boundary:** `rivalDuels.round258.adversarial.test.ts` proves valid
  save/load/replay, forged lane rejection, and locked quote/condition rejection.
  Focused Vitest (27), typecheck, lint, formatting, Round-257 browser (10),
  Round-255 browser (3), and Round-252/Career browser (14) passed. Canonical
  `./scripts/verify --profile=development` remains deferred to the independent
  Verifier.

## D-191 — Mara reliability duels use policy, deadline, and exact failure replay

- **Protocol boundary:** Mara is a fourth independent Career Rival Duel with
  five fixed rules: Clean Run (10 consecutive error-free deliveries), Under
  Pressure (20 deliveries inside a deadline), Zero Tolerance (one error ends
  the round), Unstable System (temporary penalties at locked jobs), and Mission
  Critical (mixed workloads with strict deadlines). Conditions and Mara's
  opponent lane are deterministic and stored with every attempt.
- **Policy boundary:** Before a race the player selects 0–2 retries and off,
  standard, or strict verification. Verification raises reliability and costs
  time; retries add recovery time and cost. The UI previews risk, ETA, and
  deadline together, so maxing one value is not a universally dominant path.
  The player policy never changes campaign resources, automation, or live
  simulation state.
- **Failure boundary:** The attempt persists the exact player/rival policy,
  workload metrics, risk, completion/disqualification state, and failure
  events. Each event names the job, workload, cause, retry count, verification
  seconds, elapsed time, and deadline. Replay can jump to that timestamp;
  Breakdown and What If use the same locked sequence, and What If can edit
  Mara policy before Revenge starts the same opponent/conditions.
- **Progression boundary:** Mara trophies and W/L/T history use the existing
  bounded duel ledger. First-clear trophies are idempotent and do not mint
  Oren/Sana campaign reliability-prep points. Older duel saves migrate with a
  zeroed Mara record; malformed Mara attempts fail closed.
- **Deck/evidence boundary:** Mara uses Mara's existing portrait in the
  Rival Duels deck, compact selectors, an Info/detail path, two animated lanes,
  failure replay, and the existing Replay/Breakdown/What If surfaces. Focused
  unit and pinned Playwright checks cover all five wins, malformed policy,
  failure → policy tweak → projected and actual Revenge win, 320/393, 200%
  text, screenshot entry/race/failure/What If, and retained Oren/Sana/Ivo
  suites.

## D-192 — Mara scoring is objective-first and policy previews use the lane engine

- **Retry boundary:** A delivery spends retries sequentially and stops at the
  first rescue. Clean Run and Zero Tolerance treat the initial error as a
  failed streak even when retries are selected; the other rules may recover an
  error, and the exact retry count, attempt count, and delay are persisted.
- **Truth boundary:** A deadline crossing is recorded as a deadline failure,
  including when the quality check itself passed. A quality failure on a
  penalty-indexed job remains a quality cause. Completed, objective-missed,
  deadline-missed, disqualified, recovered-error count, and risk reason are
  derived from the same lane simulation used by the setup and What If cards.
- **Outcome boundary:** A Mara player lane that is incomplete or disqualified
  cannot win on score alone. Both failed objectives settle as a tie; a valid
  completed lane beats an invalid rival lane, otherwise completed lanes compare
  their deterministic score.
- **Balance boundary:** Levels 1–4 deliberately mix a strict streak gate,
  rescueable hard jobs, and a deadline where max safety can lose to Mara's
  faster unstable bracket. Mission Critical retains its locked three-workload
  sequence. Mara remains isolated from campaign resources and automation.

## D-193 — Mara replay exposes the decisive failure and the complete event list

- **Selection boundary:** Failure Replay opens on the first unrecovered deadline
  event; if no deadline exists it opens on the first unrecovered event, then the
  first recorded event as a recovery-only fallback. The selected event remains
  the replay jump target, so diagnosis never silently stops at array index zero.
- **Evidence boundary:** Every recorded failure is reachable through previous,
  next, and a native select control. The card keeps job/workload, cause,
  recovered state, attempts, retries, retry delay, derived cost, verification
  time, elapsed time, and deadline visible at the compact deck sizes.
- **Policy boundary:** A streak rule disables retries and explains why they have
  no rescue value. The setup meter reports a risk index (not a probability) and
  uses the same objective-first simulation as What If and the settled result.
- **Fixture boundary:** Browser evidence owns both a real progressed build and a
  deliberately failing build; all five Mara levels are won in sequence, level
  five remains locked before progression, and multiple failures plus offline
  reload are exercised at 320/393px with root text at 200%.

## D-194 — Mara large-text analysis pages keep every recovery action reachable

- **Replay boundary:** Decisive, Jump failure, and Play/Pause are one compact
  three-column action row. Opening analysis computes the same selected failure
  index and elapsed ratio used by the failure navigator, so the replay clock
  starts on the exact diagnostic event instead of silently resetting to finish.
- **Editor boundary:** Mara What If uses a two-page Policy/Build switch in its
  heading. Only the active editor occupies the fixed deck; selecting a build
  therefore remains possible at large text without hiding the policy controls
  or pushing Revenge below the Career rail.
- **Dense-deck boundary:** At 320×693, normal text, `data-text-scale="large"`,
  and stylesheet root 200% compact only redundant prose/bars, retain the full
  failure card and native 44px action targets, and assert actual ancestor/nav
  bounds. Streak-rule retry selects render `0 · fastest` while disabled and
  retain their explanation.

## D-195 — Mara compaction cannot change retained rival analysis contracts

- **Ownership boundary:** The three-column compact action row, short Mara
  labels, failure card paging, replay-bar compaction, What If paging, and
  history reduction are owned by `.mara-mode` analysis only. Oren, Sana, and
  Ivo keep the pre-Mara replay controls and visible history contract.
- **Label boundary:** Non-Mara replay controls retain the explicit visible
  `Decisive · <time>s`, `Play replay`, `Pause replay`, and `Resume replay`
  labels. Mara may use the compact labels because the buttons remain titled and
  the failure card supplies the selected event context.
- **Hit-target boundary:** Every Mara replay action is at least 44 CSS pixels
  high at normal text as well as large-text stimuli. The retained rival controls
  keep their existing normal geometry; the independent normal-text probe and
  Round-252/255/257/259 suites are required evidence.

## D-196 — Rival Championship is a bounded seasonal projection

- **Contest boundary:** The championship is a separate Career projection over
  the four existing rival lanes in fixed order: Oren speed, Sana profit, Ivo
  budget, then Mara reliability. It reuses their deterministic duel engines and
  never mutates campaign cash, queue, automation, or relationship state.
- **Decision boundary:** A season permits two rig-signature changes between
  stages. Stage results award 3/1/0 points for win/tie/loss, and the five-entry
  standings update after every settled stage. Spending a change on one rival is
  therefore a deliberate tradeoff against the remaining three stages.
- **Reward boundary:** Completed seasons remain in a separate bounded archive;
  Bronze/Silver/Gold/Platinum are permanent score-tier medals (3/6/9/12),
  with one exclusive crest/archive reward per earned tier and no medal below
  Bronze. Stage completion and season rewards are idempotent across reloads.
- **Season boundary:** Each new season resets only championship stage state and
  raises the shared duel condition bracket through the five existing levels;
  stage order, rival mechanics, and the two-change budget remain legible on the
  compact mobile board. Beyond the final bracket, the season remains a replayable
  final-bracket archive rather than inventing unsupported rival mechanics.
- **Disclosure boundary:** Championship lives inside the existing Rival Duels
  Career destination behind one compact toggle and one info disclosure. The
  normal rival/level/editor surfaces remain unchanged when the board is closed.

## D-197 — Championship standings are a fair parallel table with permanent crests

- **Standings boundary:** The player receives only the points from the real
  four-stage duels. Each non-featured rival receives a deterministic 0/1/3
  parallel-form result for that settled stage; the featured rival receives the
  honest opposite of the player's actual outcome. Every contender therefore
  has four possible scoring rounds and a 12-point ceiling, while a four-point
  player run cannot auto-win a partial table.
- **Tie boundary:** Equal totals share the same competition rank. Stable display
  order is only presentation; it never grants the player a hidden tie-break.
- **Collectible boundary:** Earned medal crests live in an independent unique
  set on championship memory and survive season rollover/old-season archive
  trimming. The board renders all four crest slots, including locked states,
  without adding a destination or a scroll surface.
- **Evidence boundary:** Browser acceptance must play all four real stages in
  order, consume both rig changes, prove the third change is disabled, reload a
  completed season, and start the harder next season at both portrait widths
  and large text. No test may inject fabricated stage results for that flow.

## D-198 — Championship persistence and large-text deck are fail-closed

- **Archive boundary:** A persisted `complete` season is valid only when its
  current four stage results match the four stage records in the current season
  archive. A shape-valid stage list without that archive is rejected to a fresh
  season rather than displaying a rewardless completion state.
- **Metadata boundary:** The first stage has no previous rig signature, so it
  cannot consume or report a configuration change. Later signature changes keep
  the two-change strategic budget and its persisted audit meaning.
- **Deck boundary:** At 200% root text, the championship uses a bounded px
  layout with every visible select, button, and info disclosure at least 44px.
  The board keeps its controls above the fixed Career rail without introducing
  a nested scroll owner; text remains available through the existing Info
  disclosure.

## D-199 — Championship Strategy Planner reuses the real lanes and stays read-only

- **Forecast boundary:** Season Preview and Build Forecast use the same
  `startDuel` and `finishDuel` lane engine as an actual championship stage,
  including Ivo's temporary budget catalog and Mara's reliability policy. They
  settle in an in-memory duel record only and never award a trophy, write a
  result, spend a rig change, alter campaign cash, queue, automation, or
  relationship state.
- **Plan boundary:** Plan A and Plan B each hold one build choice per fixed
  stage. Compare reports the resulting W/T/L path, points, rank, eligibility,
  and two-change budget. Applying a plan only selects the next actual rig. The
  player still spends a change at the real stage start.
- **Odds boundary:** Live Championship Odds enumerates every remaining
  W/T/L sequence against deterministic parallel rival form and reports a
  concrete shared-first and outright-first path when one exists. It never
  presents a probability or hides unresolved ties.
- **Debrief boundary:** A completed season reports `3 - actual points` for each
  missed point and tests current eligible builds in the same locked lane. It
  recommends only a feasible point gain under the remaining change budget, or
  names Build Lab as the next action when no such alternative exists.
- **Persistence and disclosure boundary:** Planner choices live in an isolated
  versioned local record and fail closed to current-build plans. Planner rows
  render lazily inside the existing Championship disclosure, retain the fixed
  mobile deck, and expose 44px controls at 320/393px and 200% text.

## D-200 — Dynamic Championship Seasons are deterministic, player-paced, and isolated

- **Progression boundary:** Seasons 1–5 keep the readable level ladder. Season
  6 onward rotates six named rules in a fixed order, then uses deterministic
  two-rule combinations. The season number is the only clock, so players can
  enter the next season whenever they choose and old saves remain valid.
- **Modifier boundary:** Energy Crisis raises both lanes' operating cost by 50%.
  Hardware Shortage reduces Ivo's temporary budget by 30%. Overclock Festival
  raises lane speed by 15% and reliability risk by 6 points. Ironman permits one
  rig change. High Stakes doubles the final Mara-stage points for every table
  entry. Unstable Network adds 2.2 seconds to batch and long-document delivery.
  Combined seasons apply each listed effect once.
- **Engine boundary:** Effects are stored on the immutable active duel attempt
  and passed through `startDuel`, `finishDuel`, replay, What If, and planner
  forecasts. The real race and read-only forecast therefore share costs,
  timelines, eligibility, and outcomes. Effects never mutate campaign money,
  queue, automation, relationships, or solo rival progression.
- **Mastery boundary:** Completing a dynamic season records one permanent rule
  mastery entry with clears, best score, last season, and a visible badge
  reward. Season history remains bounded while mastery and collected crests do
  not age out. High Stakes permits a truthful 15-point perfect score.
- **Persistence boundary:** Legacy season records may still contain the old
  3/1/0 stage points, including a normal 3-point Mara finale. Loader validation
  accepts those records so an ongoing or completed high season resumes instead
  of resetting; newly settled stages use the active modifier score. Legacy
  Ironman memories that already used two changes remain loadable and expose a
  zero remaining budget without granting a third change.
- **Disclosure boundary:** The board shows the current rule plus the next three
  future seasons in a compact calendar, and per-rule mastery inside the
  existing Rival Championship disclosure. All controls retain 44px targets at
  320/393px and 200% text. Escape and a visible 44px Close button both close
  the fixed Strategy Planner overlay before a stage is started.

## Round 267 — Dynamic Seasons persistence compatibility

- New championship stage results persist `modifierIds`; analysis/revenge
  persists an explicit `championship` flag alongside immutable season effects.
- Legacy unmarked completed archives are authoritative for their stored 3/1/0
  points. An unmarked active high-stakes season with no archive is resumed as
  seasonal, protecting interrupted pre-marker dynamic runs.
- Planner synthetic results are stamped with the active modifier set so
  standings/odds cannot silently fall back to legacy rival scoring.

## D-201 — Automation Profiles reuse safe rails and forecast on isolated snapshots

- **Policy boundary:** Cash Flow, Growth, Reputation, Research, and Custom
  configure the existing Auto Jobs, Auto Routing, Auto Upgrades, and Offline
  Automation commands only. Selecting or editing a profile persists advisory
  local UI state; only the explicit Apply action submits a durable command
  batch.
- **Safety boundary:** Apply states every prospective margin, routing strategy,
  reinvestment, spend cap, retry limit, risk bound, evidence minimum, reserve,
  and the fact that Offline Automation will be armed. It spends no cash and
  advances no time. A warning names any cap or reserve relaxation against the
  current policy. Existing unlock, manual-priority, reserve, evidence, and
  offline stop rules remain authoritative.
- **Forecast boundary:** 1h, 4h, and 8h forecasts clone the complete
  SimulationState, configure the selected profile, then call the same
  APPLY_OFFLINE_AUTOMATION path. They report applied hours, gross, operating /
  switching / upgrade spend, net cash, jobs, reputation, stopped reason, and
  deferred decisions without mutating the source save. The comparison grid
  runs all five profiles at one explicitly selected duration on separate
  snapshots.
- **Strategy boundary:** Reputation sets the highest-reputation unlocked
  workload as Auto Jobs' preferred route and surfaces reputation per forecast
  contract. Research never starts or buys a project automatically. On explicit
  Apply it sets the existing research compute allocation to 100%, a disclosed
  opportunity-cost tradeoff that makes an eligible active project progress
  faster through the real tick. If an eligible project and team are already
  active, the forecast names the project, hours, compute tradeoff, and manual
  interpretation boundary; otherwise it reports the concrete manual start
  limitation.
- **UI boundary:** Profiles live in a fixed overlay launched from the existing
  Safe freelance-only disclosure. This keeps the Career deck non-scrolling and
  avoids nested summary semantics. Profile choices, comparison duration, Apply,
  Info, and Close retain 44px targets at 320/393px and 200% text.

## D-202 — UX Foundation centralizes deck guardrails without changing game state

- **Layout boundary:** Repeated touch, focus, safe-area, and overscroll rules
  live in one final CSS contract (`--ux-target-min: 44px`). The contract applies
  to both inline and block dimensions; text and details may wrap, but action
  targets do not shrink. Browser text scaling may use bounded internal fallback
  scroll while the app shell and primary nav remain fixed.
- **Overlay boundary:** Quick Start is a true dialog layer. Its backdrop owns
  pointer input, the shell stacking context sits above the bottom nav, Escape
  dismisses, and focus returns to the opener. It does not mutate simulation
  state or alter navigation commands.
- **Career boundary:** Four route cards remain visible as compact inline rows at
  narrow portrait widths. Each row keeps a concise unique route name and
  editable hours; one dedicated Info/details row opens the existing surface.
  Benefit, tradeoff, and exact cost remain reachable there, so density
  reduction does not remove decision data or duplicate route selectors.
- **Automation review boundary:** Forecast and Policy/Custom are explicit
  visible views. 1h/4h/8h controls remain persistent; a compact spend/risk /
  reserve preview appears before Apply, including for Custom editing. At 200%
  text duration buttons use short visual labels with full accessible names.
- **Evidence boundary:** `uxGuardrails.ts` contains pure geometry contracts;
  `tests/e2e/ux-foundation.spec.ts` covers input barrier, focus return,
  persistence-neutral route layout, 320/393/430 portrait, and 200% text. The
  audit report and screenshot summaries are retained under `docs/ux/` and
  ignored `output/playwright/`.

## D-203 — Career Info glyphs stack against fallback font metrics

- **Source boundary:** Each Career route-details control owns separate label
  and Info-glyph nodes. The glyph is not positioned by the label's inline
  width, so a missing Inter face or a wider system fallback cannot push it
  outside the 44px control.
- **Layout boundary:** The final narrow-portrait cascade uses a two-row grid,
  bounded label overflow, and an explicit glyph box. Full route names remain
  in the accessible button name; visible labels may ellipsize without hiding
  the Info affordance.
- **Regression boundary:** The existing 320x693/200% Career geometry probe
  remains unchanged. A new UX Foundation case forces a missing-face serif
  fallback plus wider letter metrics and checks all four glyph boxes at the
  root and GitHub Pages base paths.
- **Scope boundary:** This publication repair changes only Career Info
  presentation and its browser evidence. The deferred Build/Jobs visual pass
  is intentionally absent until its next independent candidate.

## D-204 — Build and Jobs visual simplification keeps the next decision visible

- **Economy boundary:** Before the first settlement, Jobs shows one baseline
  cue with the exact operating cost and an Info disclosure. It does not expose
  four empty rate tiles; the existing Net/Delivery/Success/PR controls return
  once structured settlement samples exist. No ledger, quote, or unlock rule
  changes.
- **Action boundary:** Queue 1 remains the single primary dispatch action.
  Queue 10 is a secondary batch action, and Pause/Resume/Clear retain their
  commands and 44px targets. The selected workload price and modeled delivery
  remain visible in the selected card.
- **Build boundary:** The onboarding guide owns the next action copy. The Build
  card uses the available space for the actual bottleneck value, while the
  pipeline rail keeps state, stages, modules, drawer placement, and flow
  semantics unchanged.
- **Responsive boundary:** At 320px the rail uses a short visual `Idle` label;
  the original `Awaiting dispatch` text remains in the accessible DOM. At
  200% text, the workload price gets an explicit grid track and the economy
  cue keeps the exact cost inside its bounded 44px row. The Build mission and
  pipeline receive a pixel-bounded large-text composition so the fixed nav
  remains clear at both 320px and 393px.
- **Disclosure/accessibility boundary:** Jobs pager labels are shortened only
  visually. Full labels remain in ARIA/title/description. The new Playwright
  lane proves touch Queue 1, stage selection, Info focus restoration, drawer
  focus restoration, portrait overflow, 44px controls, and 200% text.

## D-205 — Round 275 repairs Build/Jobs hit-testing, restoration, and portrait budgets

- **Action boundary:** Build module Details is a fixed contextual surface on
  compact portraits. Its Remove/Bypass and Place actions own pointer input
  above the ordered rail; the rail remains the only horizontal overflow
  surface. Commands, focus semantics, and accessible names are unchanged.
- **History boundary:** Jobs' live dashboard is present when either the bounded
  ledger has settlement samples or durable `meta.performance.totalSettlements`
  is positive. Restored personal records therefore remain visible even after
  the sampled ledger window has rolled forward; this changes no accounting or
  settlement formula.
- **Portrait boundary:** The mission card contains fallback-font intrinsic
  width. Compact Build rail heights are 225px at 320px and 219px at 393px in
  normal text, and 215px/260px at 200% text. The fixed navigation remains
  clear; stage cards retain the existing touch size and the pipeline keeps its
  own intentional horizontal scrolling.
- **Test contract:** Round 233 economy tests now assert D-204's observed
  metric/ROI/Info contract rather than the superseded empty Cost strip. New
  Round 275 browser evidence proves real module release/placement, restored
  performance records after reload, large-text bounds, and the fresh/progressed
  screenshot atlas.
- **Scope boundary:** No engine, Worker, ledger, quote, navigation, schema,
  or non-Build/Jobs product behavior changes are authorized by this repair.

## D-206 — Round 276 uses containment and pinned actions for the compact seam

- **Layout boundary:** Build's compact pipeline children use `min-height: 0`, a
  bounded grid row, and a 44px empty-stage action. The rail itself remains the
  only horizontal scroller; stage content cannot create a vertical min-content
  overflow trap or a control below the fixed nav.
- **Action boundary:** Build module Details keeps its existing commands and
  labels, but its Place/Remove actions live in an absolute footer dock inside
  the fixed contextual surface. The body remains the only bounded inner scroll
  area, with the footer always hit-testable at normal, root-32px, and
  data-large states.
- **Jobs boundary:** The comparison disclosure presents `Compare` visually and
  retains `Open workload comparison` as its full accessible name. At 200%
  selected workload identity wraps into two lines beside the complete price;
  no quote, cost, or queue semantics change.
- **Evidence boundary:** The atlas test seeds once per context, asserts actual
  viewport dimensions, explicitly waits for fonts/shell readiness, and writes
  progressed screenshots only after switching to 393px. Round 276 tests isolate
  root-style 32px, data-large-only, and combined modes instead of reusing a
  contaminated page.
- **Cross-screen guardrail:** The existing Lab Apply action receives a
  `style*="font-size"` fallback selector in addition to the derived
  `data-text-scale` selector, because the browser boundary can observe root
  text zoom before the app's derived attribute settles.
- **Scope boundary:** No engine, Worker, accounting, quote, navigation, schema,
  or non-Build/Jobs product behavior changes are authorized. The Lab selector
  is a shared portrait guardrail repair required by the retained finding.

## D-207 — Round 277 restores the Build rail interaction boundary

- **Layout boundary:** Build's compact portrait rail is one horizontal grid at
  every height, including 375×850 and 393×850. Its 100px normal / 120px large
  stage rows and 4px vertical padding are box-sized; intrinsic module copy is
  clipped inside the stage card so no nested vertical scroll is created.
- **Details boundary:** The selected-module inspector is a compact fixed
  contextual surface whose heading begins below the measured app header. Only
  Close, Place, and Remove own pointer events; the explanatory body passes
  input through to the rail. Existing commands, costs, risks, labels, and
  focus semantics remain unchanged.
- **Jobs boundary:** At 200% text the selected workload keeps the exact quote
  in a dedicated price track and shows `Chat` as a visual room label. Full
  `Interactive Chat` DOM text remains available to assistive technology; the
  visual abbreviation does not alter workload identity or queue semantics.
- **Evidence boundary:** Round 277 captures fresh/active/progressed/large and
  desktop screenshots plus real 375/393 tall-portrait rail checks. Round 275
  adversarial, Round 276 repair, and the retained 15-test reproduction remain
  required regression lanes.
- **Scope boundary:** No engine, Worker, accounting, quote, navigation, schema,
  or non-Build/Jobs product behavior changes are authorized by this repair.

## D-208 — Round 278 closes the compact seam without another overlay

- **Budget boundary:** The 320px rail uses a 105px box (97px stage row); the
  normal 393px rail uses a 98px box (90px stage row) and a 178px panel budget.
  Both preserve the two 44px stage controls and keep the rail as the only
  intentional horizontal scroller.
- **Presentation boundary:** Normal 393px module cards restore the original
  flex presentation. The compact grid remains reserved for 320px and explicit
  200% text modes; no global module-card rule changes.
- **Hit-test boundary:** Startup Quick Start stays non-modal. When a Build
  Details surface is open, its explicit Close/Place/Remove controls stack one
  layer above the guide step tabs; Help-reopened Quick Start retains its true
  modal barrier.
- **Jobs boundary:** At 200% the empty economy cue visibly reads `Rates start`
  and the disabled maintenance action reads `Clear (0)`; full dynamic labels
  remain in the DOM and `aria-label`/data count, with exact cost unchanged.
- **Evidence boundary:** Round 277's screenshot seed now runs once per browser
  session and the 393px atlas state is produced by a real Queue 1 + 10s tick,
  asserted with `jobs.completed > 0`. Fresh 200% empty-state screenshots cover
  the compact Jobs cue independently.

## D-209 — Round 279 simplifies Career and Upgrades without changing decisions

- **Visual boundary:** Career routes use four distinct navy/amber/cyan/lilac/
  mint original glyph accents; the visible Evening header shows scheduled
  hours, a finite 4.00h meter, and the existing single Run command. Route
  descriptions remain available through existing Details controls.
- **Decision boundary:** Every Upgrade card adds one compact decision strip with
  exact price, current cash, funded/owned/deficit state, and the primary impact
  delta plus ROI status. Existing purchase costs, risks, accessible labels,
  commands, and placement hand-offs remain unchanged.
- **Disclosure boundary:** Pager names are shortened visually only; full
  accessible surface labels and existing Info/Details disclosures stay intact.
  At 200% text the comparison strip becomes the first read, while complete
  impact rows remain behind Details so no gameplay scroll is needed.
- **Responsive boundary:** Mobile keeps the upgrade comparison in one bounded
  card at 320/393px, with 44px action targets and no horizontal document
  overflow. Desktop uses a compact two-column Details + action footer. Reduced
  motion, reload, and Pages fallback behavior remain inherited and untouched.
- **Compact closure:** On narrow portrait Career, a closed native Details
  disclosure renders only its summary; its complete panel returns when opened.
  This avoids Chromium descendant hit-test rectangles below the fixed rail
  while preserving keyboard/pointer access through the summary.
- **Rig Store budget:** At 393px, the primary decision strip and impact remain
  in each Rig card; duplicate delta and breakpoint previews move to existing
  Details so Buy/Equip controls remain above the bottom rail.
- **320px threshold glance:** At 320px, retain one compact breakpoint row in
  the Rig Store card (including the 200% copy) because the narrower rail needs
  the memory-gate cue at a glance; the full threshold explanation remains in
  Details.
- **Scope boundary:** No engine, Worker, accounting, quote, navigation, schema,
  or non-Career/Upgrades product behavior changes are authorized by this pass.

## D-210 — Round 280 closes the final portrait Career/Next Buy seams

- **Career header boundary:** At normal 320/393px the existing CAST trigger owns
  a 44px pager-header band, so the section-tab hit targets begin below its
  bottom. At 200% text the page count gets a bounded 52px track and 14px read,
  preserving the complete `2 / 10` value beside CAST.
- **Career art boundary:** At 200% text every route glyph and its SVG are fixed
  to 16px inside a 22px tile with clipping containment. This is scoped to the
  four Career route tiles; original glyphs, route names, hour controls, and
  commands remain unchanged.
- **Next Buy boundary:** Normal portrait onboarding recommendation cards use a
  210px card / 220px list budget, 6px internal spacing, and 52px art-label
  separation. Compare and Buy remain 44px controls with a measured 2px card
  clearance; price, funding, delta, ROI, accessible names, and purchase command
  semantics remain unchanged.
- **Evidence boundary:** Round 280's pinned Playwright lane asserts CAST/tab
  non-intersection, route tile + SVG containment, complete large-text page
  count, visible Career status above the fixed rail, and Next Buy art/action
  clearance at 320/393 normal + 200% where applicable. It captures fresh and
  progressed screenshots. No canonical gate or publication is part of this
  narrow implementer turn.
- **Scope boundary:** No engine, Worker, accounting, quote, navigation, schema,
  or non-Career/Upgrades product behavior changes are authorized.

## D-211 — Round 281 closes the Rival Duels fixed-deck budget

- **Deck boundary:** The existing narrow Rival Duels page uses a 307px viewport
  offset so CAST, the section-tab rail, the disclosure summary, and the panel
  end before the bottom navigation at 320×693 and 393×742. No nested gameplay
  scroll is introduced.
- **Spacing boundary:** Normal-scale Ivo editor and What If analysis reduce only
  rem padding/gaps; large-text result cards use a smaller inset. All buttons,
  selects, summaries, replay controls, and revenge actions retain their current
  44px minimum and labels.
- **Mara boundary:** Short-phone Rival headings stay one line, the objective
  and championship trigger use explicit 44px boxes, and Mara replay keeps its
  failure evidence bounded while removing duplicate final copy at large text;
  no replay or revenge action is hidden.
- **Evidence boundary:** Round 281 asserts all ten Career pages at normal and
  explicit 32px text, CAST/tab non-intersection, route SVG containment, and
  zero app-region overflow. Retained Round 122/123 plus Ivo/Mara stateful lanes
  remain required regression checks.
- **Scope boundary:** No duel scoring, costs, risks, storage, navigation, or
  non-Career/Upgrades product behavior changes are authorized.

## D-212 — Round 282 makes Stats and Research evidence-first

- **Visual boundary:** Inspect/Stats leads with a navy/amber live signal board:
  predicted versus observed quality bars, signed divergence, baseline or an
  explicit no-baseline state, dominant constraint, evidence gap, and latest
  causal record. The existing exact table, ledger, Details, and Capture action
  remain unchanged on their current pager routes.
- **Research boundary:** R&D's first page adds a state-derived frontier
  snapshot with recognition state, question, assigned team, saved goal,
  compute allocation, active measurement progress/remaining time, estimate,
  and the first actionable blocker. Project cards add compact state/time/cash/
  uncertainty signals and a pre-commit cost/risk note; full hypothesis,
  evidence, ranges, requirements, and failed-work reuse remain available.
- **Disclosure boundary:** Explanatory facts continue through the existing
  contextual Info, pager, Details, and requirement surfaces. No new command,
  destination, simulation field, balance, or persistence schema is introduced.
  The Info modal now restores focus to its trigger after Close/Escape.
- **Responsive boundary:** The new boards are destination-scoped, use original
  SVG glyphs and text labels rather than emoji or color-only meaning, preserve
  44px controls, and fit the fixed deck at 320×693 and 393×742. At 200% text,
  the page may use the established bounded fallback only; no gameplay scroll or
  nested analytical scroll trap is added.
- **Evidence boundary:** `scripts/audit-ux.mjs` maps the full accessible
  navigation names (`Research`, not the visible `R&D`) to expected active
  content, asserts one button and `aria-current="page"`, and fails rather than
  capturing a stale destination. The Round 282 Playwright lane covers normal,
  locked, active, baseline/no-data, Info focus, reload, offline-adjacent, 320,
  393, 200% text, and desktop paths.
- **Scope boundary:** No engine, Worker, economy, ledger, quote, navigation
  order, schema, PWA, or non-Stats/Research product behavior changes are
  authorized by this pass.

## D-213 — Round 282 follow-up removes duplicate Stats/Research first reads

- **Inspect first-read boundary:** The live quality board is the only first-page
  source for measured predicted/observed quality and signed
  observed-minus-predicted direction. A compact persistent priority rail carries
  the real constraint, throughput baseline delta, latest cause, and evidence
  gap; the repeated lower evidence row is removed. Exact editorial prose moves
  to the Baseline pager page and technical gauges are available through an
  explicit Details disclosure.
- **Quality scale:** Predicted and observed quality use the engine's common
  `0–100 pts` scale. Bar width is fixed to that scale; delta keeps its sign so
  an observed result above/below forecast is immediately legible. Unknown
  values remain `NO DATA` and do not fabricate a zero.
- **Research first-read boundary:** Locked Research has one unlock-progress
  card. Recognized Research has one project-name-led snapshot with visual team
  slots, progress, one blocker, one next action, and a `Committed` cost label
  while a study is running. `Before start` appears only for an unstarted
  project; exact requirements remain on Questions and the long frontier/
  recognition explanation lives in contextual Info rather than duplicating the
  first card.
- **Responsive boundary:** The first reads remain bounded at 320/393px and
  explicit 200% text. Large mode uses fixed pixel bars/labels and reserves a
  full 44px tab row; no gameplay/document scroll or clipped key project name is
  introduced. Research pager labels are shortened visually (`Console`, `Goal`,
  `Questions`, `Team`, `Result`) while tab accessibility names stay unchanged.
- **Scope boundary:** No engine, Worker, economy, ledger, quote, navigation
  order, schema, PWA, or non-Stats/Research product behavior changes are
  authorized by this follow-up.

## D-214 — Round 283 repairs Stats/Research fixed-deck regressions

- **Gauges boundary:** The existing `Open instrument gauges` Details summary
  appears before the exact Metrics comparison. Its gauge contents remain
  disclosure-only; the summary is visible and hit-testable above the fixed
  navigation at both portrait widths and text scales.
- **Priority rail budget:** Inspect keeps the real bottleneck, baseline delta,
  latest causal evidence, and evidence gap in a compact header rail on the
  first four lightweight pager pages. Dense Build Lab/challenge pages omit the
  decorative rail so their existing result rows and actions keep the original
  fixed-deck budget. Normal text uses a 28px rail; large text uses a 44px rail;
  the rail is informational, not an interactive target.
- **Research duplicate boundary:** If the player goal is missing and the first
  blocker equals the next action, render the actionable Next guidance once and
  omit the repeated Blocker cell. Other blockers retain both labeled facts.
- **Evidence boundary:** Round 283 retains candidate-owned Stats/Research and
  existing Research lanes, adds no-goal and conditional-rail assertions, and
  re-runs Round 123/126/128 fixed-deck, Build Lab, command-deck, Pages, and
  screenshot paths. No engine, Worker, economy, ledger, schema, PWA, or
  navigation-order behavior changes are authorized.

## D-215 — Round 284 makes Lab and World evidence-first

- **Decision:** Replace the first-read prose blocks on Laboratory and World
  with state-derived visual boards. Locked Lab shows four prerequisite rows,
  completion state, current progress, and one next requirement. Locked World
  shows the three alternative First Recognition signals and makes the OR gate
  visible. Unlocked Lab shows scenario, reproducibility, and capacity. World
  shows Attention, expectation debt, fear, and the next narrative signal.
- **Information boundary:** Exact machine, pipeline, narrative, audience,
  infrastructure, and recovery details stay on their existing pager pages and
  contextual Info/Details surfaces. The editorial summary keeps current state,
  consequence, cost/risk, and exactly one next action with shorter values.
- **Responsive boundary:** Boards use destination-scoped grids and explicit
  large-text pixel budgets. They preserve the fixed deck, 44px controls,
  keyboard/touch access, reduced motion, and no document or nested vertical
  scroll at 320×693 and 393×742. No emoji, new destination, new command,
  engine, Worker, economy, schema, or persistence behavior is introduced.
- **Evidence boundary:** Round 284 captures locked/progressed states at
  320/393, 200% text, and desktop. The retained Lab, World, surface-sweep,
  editorial, and audit lanes remain the acceptance evidence.
- **Active-state boundary:** The unlocked Laboratory first read exposes a
  state-derived operating reserve and infrastructure load-risk value beside
  scenario, reproducibility, and capacity. The audit includes a running
  reproducibility fixture so unlocked/active evidence is not inferred from the
  locked board.
- **Summary boundary:** Lab and World retain the shared editorial data
  attributes and exact consequence/risk/next-action strings, but render them
  behind one native `Info · decision detail` disclosure. The checklist or
  signal board is the sole visible first-read explanation.

## D-216 — Round 285 makes equipment and rewards visually persistent

- **Decision:** Add a presentation-only equipment signature to the existing
  workshop scene. It derives the hardware tier, module count, installed module
  roles, and active-processing state directly from `SimulationState`. Keep the
  original local anime scenes as the room identity and use the existing navy,
  amber, and cyan SVG vocabulary for the physical rig readout.
- **Game-feel boundary:** Active processing pulses the installed nodes. A fresh
  settlement reward or upgrade transition gives the equipment signature one
  short response through the existing progress-toast lifetime. The effect is
  visual only, does not alter simulation time, and cannot replay from a
  hydrated save because it is keyed to the transient transition state.
- **Accessibility boundary:** The equipment presenter has one accessible
  parent label with the exact rig name and module count. Individual module
  cards remain decorative scene details. Existing reward/upgrade status text,
  accounting, focus, and command semantics remain unchanged. Reduced motion
  removes all new animation.
- **Responsive boundary:** The signature is bounded inside the existing hero at
  320/393px, 200% text, and desktop. It is pointer-inert, adds no document or
  nested gameplay scroll, and leaves the existing hero art-status and stage
  progression controls reachable.
- **Scope boundary:** No engine, Worker, economy, ledger, quote, navigation,
  schema, PWA, or save behavior changes are authorized by this pass. Existing
  Build/Jobs/Upgrades regression lanes remain required.

## D-217 — Round 285 follow-up uses an illustrated hardware evolution

- **Decision:** Replace the first-pass text/pill equipment overlay with one
  original inline SVG physical object. Bedroom CPU is a cel-shaded mini PC with
  a visible fan and heatsink, Used GPU is a wider dual-GPU enclosure, and the
  Workstation rig is a multi-rack tower. The object is positioned on the
  existing desk art at meaningful scale and does not add visible labels.
- **State boundary:** The silhouette derives only from the real equipped
  hardware ID. Illuminated front rails derive from installed module slots and
  role colors; fan/light motion is presentation-only and runs only while the
  current state reports active processing. Exact rig/module semantics remain in
  the accessible label and existing Build/Details surfaces.
- **Upgrades boundary:** The same illustration appears in the existing Rigs
  page bench. Its short flare is keyed to the transient `purchase` progress
  transition, so a failed/disabled attempt or hydrated notice cannot replay it.
  The bench continues to show the equipped rig until the existing Equip action,
  preserving ownership-versus-equipment truth.
- **Responsive boundary:** The desk object is bounded inside the existing hero
  art at 320/393px, 200% text, and desktop. The Upgrades bench has a fixed
  portrait budget and no text box or new scroll owner. Existing art-status HUD,
  stage controls, 44px actions, reload/offline behavior, and reduced-motion
  contracts remain unchanged.
- **Evidence boundary:** Round 285 E2E captures starter/GPU/workstation scene
  states, 320px large text, active reduced-motion processing, Upgrades before
  and after a real purchase, and a real settlement reward beside Build art.

## D-218 — Round 286 makes the workshop living and state-bound

- **Decision:** Add a presentation-only Living Workshop layer to the existing
  illustrated Build hero. The local anime room remains the identity; stage-
  anchored monitor activity, a real fan cue, operator typing, lamp/scan light,
  and a short reward spark make the room visibly respond to the live run.
- **State boundary:** Idle, queued, processing, paused, and reward are derived
  from the existing `SimulationState` and transient progress transition. The
  processing cues animate only while the Worker reports active work. A reward
  cue is keyed to the current settlement/upgrade transition and cannot replay
  from a hydrated save. No simulation time, accounting, save, or command
  semantics change.
- **Stage boundary:** Monitor, fan, hand, and lamp anchors are scoped to the
  existing Bedroom, Expansion, Research, and Laboratory art stages. The layer
  is decorative and pointer-inert; accessible state remains on the existing
  hero/status surfaces rather than duplicating HUD copy.
- **Accessibility/responsive boundary:** Reduced motion freezes all new
  animation while retaining visible state styling and reward feedback. The
  layer is clipped to the existing hero, adds no document or nested gameplay
  scroll, and is verified at 320/393 CSS pixels, 200% text, desktop, and all
  earned stages. Navy/amber/cyan art language is retained; no emoji, neon green,
  purple, or whole-image wobble is introduced.
- **Evidence boundary:** The Round 286 focused lane covers idle/processing/
  reduced-motion, settlement reward, narrow large-text bounds, and Expansion/
  Research/Laboratory stage captures. The canonical development gate remains
  the release evidence; independent verification is still required.

## D-219 — Round 286 pre-freeze registers motion to the source artwork

- **Decision:** Replace the first-pass percentage overlays with one SVG
  registration layer using the exact 2172×724 scene viewBox and
  `xMidYMid slice`, matching the existing artwork `<img>` fit. Monitor lines,
  status lights, the operator blink, and articulated hand strokes therefore
  stay attached to the illustrated pixels across the hero and the expanded
  viewer. Detached fan/lamp/typing dots are removed.
- **Hardware boundary:** Fan rotation is owned by the existing
  `HardwareEvolutionIllustration` SVG's fan hubs. It remains state-bound to
  active processing and is frozen by both the OS reduced-motion preference and
  the in-app Motion off setting. No duplicate scene fan is introduced.
- **Viewer boundary:** The existing hero artwork affordance opens a larger
  animated scene. The viewer reuses the same registered overlay and live state,
  keeps focus/close semantics, clips the art without a scroll owner, and gives
  narrow portraits a taller immersive frame while preserving the full desktop
  scene.
- **Accessibility/evidence boundary:** All new SVG motion remains decorative
  and `aria-hidden`; the existing hero label/status and viewer dialog remain
  the accessible surfaces. Evidence includes normal processing, reduced
  motion, 320/393, desktop, stage captures, no-overflow viewer checks, and a
  short Playwright-recorded WebM preview.

## D-220 — Round 287 rewards stay visible, truthful, and dismissible

- **Decision:** Keep Reward Experience as presentation-only feedback over the
  existing simulation events: positive settlement cash visibly travels toward
  the real Money HUD, upgrade celebration distinguishes purchase from equip,
  major unlocks use original inline art, and consecutive successful deliveries
  receive a visual-only combo response that resets on failure. No cash
  multiplier, ledger change, save field, or replay-on-hydration behavior is
  introduced.
- **Input boundary:** The Auto Upgrades disclosure is a guarded modal drawer
  with a focused close target, Escape/focus return, and capture-phase outside
  pointer/click consumption plus an opaque fixed backdrop. The selected
  personal goal exposes an explicit engine BUY command only when the exact
  target is affordable; ownership and exact spend remain simulation truth. The
  resolved opportunity beacon and challenge medal notification are local UI
  receipts with 44px dismiss actions, five-second auto-dismiss timers, and
  gesture consumption; their taps cannot fall through to controls underneath.
- **Responsive boundary:** The drawer is fixed below the app header, bounded to
  the viewport, and uses no document/nested gameplay scroll owner. Goal and
  notification actions remain reachable at 320/393/490 CSS pixels and enlarged
  text. The receipt is shortened to a compact, pointer-active beacon and is
  hidden locally without mutating durable opportunity/challenge state.
- **Style/accessibility boundary:** Navy/amber/cyan and original clean anime
  illustrations remain the visual language; no emoji, neon green, or purple.
  Motion honors OS and in-app reduced-motion settings. Existing accounting,
  failure/loss semantics, rapid/batched events, reload/offline persistence,
  and Living Workshop visibility remain unchanged.
- **Evidence boundary:** Round 287 focused E2E covers Auto geometry/focus/
  outside-guard at 320/393/490, 200% text, exact Adaptive Context purchase,
  Rules/Info reachability, exact pre/post purchase evidence, challenge medal
  dismissal, combined medal/receipt non-overlap, restored receipt auto-dismiss,
  and resolved-opportunity receipt dismissal. The affected Round 220/223
  verifier boundary also covers 320px reward overflow and post-onboarding
  fixed-deck controls. The canonical development gate remains required;
  independent verification owns acceptance.
