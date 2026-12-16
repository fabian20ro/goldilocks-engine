# Verification Round 136 — art-first presentation seam

Candidate SHA: `837693692a8cba7db633fcb65dbef7eb99bb9edb`

VERDICT: FAIL

## Scope and authority

- Evaluated exactly candidate `837693692a8cba7db633fcb65dbef7eb99bb9edb`.
  `git rev-parse HEAD` matched the supplied SHA before verifier edits; the
  initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, the complete verification catalog and
  archive route, `plan.md` M7C/fixed-deck requirements, `.agent/DECISIONS.md`
  including D-072 and D-073, `.agent/RELEASE_ACCEPTANCE.md`, Round-135, and
  the candidate handoff. Independent checklist: local art/icon delivery;
  semantic status truth; starter and expanded Build decks; 320×693 and
  393×742 portrait geometry at normal and 200% text; no page/nested scroll or
  controls below fixed navigation; reduced motion; persistence/reload/offline;
  touch/keyboard reachability; browser errors; startup and cleanup.
- Verifier changed only verification tests, the active verification catalog,
  and this immutable report. Production implementation was not changed.

## Environment and setup

- macOS Darwin arm64; Node `v26.8.1`; npm `11.19.0`; repository Playwright
  `1.61.1`; pinned Chromium and npm caches under the repository.
- Development profile used. M7B WebKit/native/performance evidence remains
  parked under D-044 and is not a development-candidate verdict gate.
- The independent probe creates an integrity-sealed expanded save, purchases
  the expansion, activates it, queues real work, advances one tick, then
  checks the active hero phase and the expanded fixed deck at both required
  portrait widths with 200% text and reduced motion.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status --json` | PASS: exact candidate matched; initial tree clean; live status parsed and routed the art-first scope to this fresh verifier. |
| `npx prettier --write tests/e2e/verifier-round-136-independent.spec.ts`; `npm run lint -- --no-warn-ignored`; `npm run typecheck -- --pretty false` | PASS: verifier test formatting, lint, and TypeScript checks. |
| `E2E_PORT=4838 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-136-visual-art.spec.ts tests/e2e/round-130-visual.spec.ts tests/e2e/compact-surfaces.spec.ts tests/e2e/round-133-minimal-info.spec.ts tests/e2e/verifier-round-122-adversarial.spec.ts tests/e2e/verifier-round-123-independent.spec.ts tests/e2e/verifier-round-126-hit-testing.spec.ts --reporter=line` | PASS: 45/45. Candidate art atlas, retained fixed deck, contextual-info, recovery, reduced-motion, and hit-testing lanes pass. |
| `E2E_PORT=4839 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-121-compact.spec.ts --reporter=line` | PASS: 2/2 starter compact-deck checks. |
| `E2E_PORT=4836 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-136-independent.spec.ts --reporter=line` | FAIL: 3 tests run; the active expanded phase assertion and both 200% expanded portrait geometry assertions fail. The first unprivileged launch could not bind loopback (`EPERM`); the identical scoped command was rerun with the repository's documented escalated launch permission and produced the failures. |
| `E2E_PORT=4840 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages -- --reporter=line` | PASS: 2/2 Pages/offline tests. The first unprivileged launch hit loopback `EPERM`; the identical scoped command was rerun with the documented escalated launch permission. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-136-verifier-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4841 ./scripts/verify --profile=development` | FAIL before browser lanes: catalog, setup, format, lint, typecheck, and 81 unit files/419 tests pass; the balance lane stops on sandbox `tsx` IPC `EPERM`. The canonical command was not rerun; focused browser and scoped post-gate checks below provide the remaining evidence. |
| `npm run balance` (scoped rerun with required IPC permission) | PASS: numeric prototype, first-session 41/41, upgrades 20,001 seeds, progression 41/41, career 101/101, evaluation 121/121, research 121/121, hype/fear 121/121, and laboratory 24/24. |
| `npm run build` | PASS: TypeScript and Vite production build completed; local WebP is bundled. |
| `npm audit --omit=dev --audit-level=high` (scoped rerun with network permission after sandbox DNS failure) | PASS: 0 production vulnerabilities. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-072: cohesive offline SVG pictograms and local anime workshop art; no old emoji/neon/purple treatment | Candidate visual-art suite and independent 320/393 probe confirm the local `data:image/webp` artwork, semantic SVG icons, and old-emoji absence. Source/art inspection confirms no network asset dependency. | Met for exercised art-delivery scope. |
| D-073: active task is `RUNNING`; queued work is `QUEUED`; only active mode receives live meter progress | Independent expanded active-work fixture observes the live `RUN` meter and percent while the hero phase/status says `EXPANDED`. | Not met; finding V-136-001. |
| `M7C-DENSITY-001` / D-072 compatibility: fixed deck, no nested pipeline/page scroll, 44px reachability at 320/393 and 200% text, starter and expanded states | Retained starter/normal and contextual suites pass. Independent expanded 200% probe finds region vertical overflow of 196 CSS px at 320 and 85 CSS px at 393, with visible module, empty-stage, Delivery, and drawer controls below the fixed nav. | Not met; finding V-121-003. |
| D-045/M7C: one compact live summary with Details/info boundary and minimal text | 45/45 focused candidate/retained visual, compact-surface, and contextual-info checks pass. | Met for exercised scope. |
| Persistence/reload/offline, malformed recovery, reduced motion, touch/keyboard, browser errors, startup/cleanup | Focused retained suites and Pages/offline 2/2 pass; independent probe checks reduced motion, no page/console errors, and no nested vertical scroll before the expanded overflow assertion. | Met for exercised scope; expanded layout remains a blocking failure. |
| D-044 parked M7B WebKit/native/performance matrix | Development profile and release records retain the commercial gate as parked. | Parked; not claimed. |

## Rule-of-Three evidence

1. **Normal valid state** — Candidate art, fixed-deck, compact-info, recovery,
   and hit-testing lanes pass 45/45 at the required portrait widths; starter
   compact checks pass 2/2.
2. **Closest adversarial boundary** — An integrity-sealed expanded save with an
   active task is checked at 200% text. Both widths expose the expanded fixed
   deck's clipped controls, and the active hero phase exposes the status truth
   mismatch.
3. **Lifecycle neighbor** — Pages/offline passes 2/2, while retained recovery,
   reload, and hit-testing lanes pass; the defect is therefore isolated to the
   expanded art/status presentation seam rather than an unstarted shell.

## Findings

### V-121-003 — Expanded Build deck clips at 200% text

- Severity: high; blocks PASS.
- Related requirement: `M7C-DENSITY-001`, D-072 fixed-deck compatibility.
- Expected: expanded Build remains a bounded fixed deck at 320×693 and
  393×742, including visible module/empty-stage/Delivery/drawer controls above
  the fixed navigation, with no disallowed vertical overflow at 200% text.
- Actual: after expansion purchase/activation and one active-work tick, the
  independent probe measures `.app-scroll-region` vertical overflow of 196 CSS
  px at 320×693 and 85 CSS px at 393×742. Visible module cards, empty pipeline
  selectors, Delivery Gate, and `Open module drawer` extend below the fixed
  navigation and are clipped. No nested vertical scroller repairs the lost
  controls.
- Reproduction: run `tests/e2e/verifier-round-136-independent.spec.ts` with
  the command above; inspect the two large-text tests' reported geometry.
  The exact state fixture is committed in that test and does not rely on
  implementation-authored seed assumptions.

### V-136-001 — Expanded active task reports the wrong hero phase

- Severity: high; blocks PASS.
- Related requirement: D-073, with `M7C-DENSITY-001` presentation coverage.
- Expected: any active task is presented as `RUNNING` even when the workstation
  is expanded; queued-only work is `QUEUED`; the live meter is reserved for
  the active task.
- Actual: the expanded active-work fixture renders
  `data-workstation-phase="expanded"` and the visible hero status `EXPANDED`,
  while the same hero renders a live `RUN` meter and active progress percent.
  This gives the player contradictory state cues.
- Reproduction: run the first test in
  `tests/e2e/verifier-round-136-independent.spec.ts`; it purchases and
  activates the expansion, queues work, advances one tick, and asserts the
  required phase.

## Unverified areas

- Full-release M7B WebKit, native VoiceOver/TalkBack, and physical mobile
  performance/battery/thermal evidence remain unavailable/parked under D-044.
- The canonical development command stops at the balance lane on sandbox IPC
  `EPERM`; its browser and later duplicate Pages lanes are independently
  covered by the focused commands above.

## Residual risks

- The art-first CSS and hero status logic share the expanded Build seam; fixes
  should preserve local asset delivery, SVG semantic mapping, and the normal
  starter/recovery behavior already covered by the retained suites.
- Future visual changes should retain the expanded active fixture, both
  portrait widths, and 200% text boundary rather than relying on starter-only
  screenshots.
