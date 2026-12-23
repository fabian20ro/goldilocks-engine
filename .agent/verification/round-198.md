# Verification Round 198 — Laboratory Visual Hub density repair

Candidate SHA: `7a7275cfdfeade25a02c58a731b6292070f39a59`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before changing any file. It matched the
  supplied candidate SHA.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`,
  `./scripts/agent-status --json`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, `.agent/verification/catalog.json`,
  `plan.md` §§20 and 27, D-040, D-044–D-045, D-117–D-119,
  `.agent/verification/round-197.md`, the candidate Laboratory UI, and the
  candidate browser coverage.
- Added only the verifier probe
  `tests/e2e/verifier-round-198-laboratory-hub.spec.ts`, this immutable
  report, and the catalog entry for the finding.

## Environment and setup

- macOS arm64, Node `v26.8.1`, npm `11.19.0`.
- Repository-pinned Vitest and Playwright with repository-local caches.
- The candidate worktree was clean before verifier artifacts were added.
- The first focused browser launch was denied local loopback permission by the
  sandbox. The same command was rerun with scoped host permission and the
  repository-managed server started and cleaned up successfully.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD` | PASS; exact candidate `7a7275cfdfeade25a02c58a731b6292070f39a59`. |
| `./scripts/agent-status --json` | PASS; current head is the supplied descendant of accepted Round 196. |
| `npm run format:check` | PASS. |
| `npm run lint -- --no-warn-ignored` | PASS. |
| `npm run typecheck` | PASS. |
| `npx vitest run --coverage=false src/simulation/laboratory.test.ts` | PASS; 10/10. |
| `E2E_PORT=5451 ... npm run test:e2e -- tests/e2e/round-197-laboratory-hub.spec.ts tests/e2e/verifier-round-197-laboratory-hub.spec.ts` | PASS after host-permission rerun; 5/5. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-198-final ... ./scripts/verify --profile=development` | FAIL at root browser/PWA; 686 unit tests, balances, build, production audit, and prior lanes passed. |
| `npm run test:e2e:pages` | PASS after the canonical stop; 2/2. |
| `E2E_PORT=5454 ... npm run test:e2e -- tests/e2e/verifier-round-198-laboratory-hub.spec.ts -g 'meaningful tab label'` | FAIL; received `Laboratory section 2` instead of `Lab room`. |

The canonical development gate ran on the exact candidate before verifier
artifacts were added. It executed 469 Chromium tests and reported 467 passed
and 2 failed. Both failures were the same existing compact-surfaces assertion
at 320px and 393px, and both occurred in the inserted Laboratory room:
`data-surface-label` was `Laboratory section 2`.

## Independent probes

The verifier probes cover the Laboratory Hub Rule of Three.

1. Normal state. An unlocked room shows all five station silhouettes, and every
   station can be selected at 320px with normal text.
2. Boundary state. At 320px with 32px root text, all five station buttons remain
   inside the scene and do not overlap. The Info control remains at least 44px.
3. Lifecycle/neighbor state. Station selection and opening Info do not mutate
   the durable save, and the acquisition action remains above bottom
   navigation.

All three probes pass for geometry and station interaction. The additional
meaningful-tab-label probe reproduces the blocking defect.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-117 derives room, station, activity, and owned state from durable Laboratory state | Candidate implementation, candidate Lab tests, focused 5/5 browser lane | Pass on exercised paths |
| D-117 station tap/keyboard inspection exposes explicit existing commands without implicit spending or assignment | Independent station selection and persistence probes 2/2 | Pass |
| D-117 locked and active room states remain visible at portrait widths | Candidate Playwright 2/2 and independent 320px journeys | Pass |
| D-118 illustrated silhouettes, owned/available/selected states, reduced motion | Candidate UI inspection, focused Lab lane, full browser lane reached all Lab tests | Pass on exercised paths |
| D-119 Info and actions remain inside the fixed deck | Independent Info probe and focused short-portrait checks | Pass |
| M7C-DENSITY-001 gives every pager section a meaningful label at supported portraits | Canonical compact-surfaces gate and independent label probe | **Fail** |
| Existing Laboratory simulation behavior remains intact | `laboratory.test.ts` 10/10, full unit lane 686/686, balances, build | Pass on exercised paths |
| Pages/offline PWA regression | `npm run test:e2e:pages` 2/2 | Pass |

## Findings

### V-198-001 — Inserted Lab room retains a generic pager label

- Severity: High
- Related requirements: D-119 compatibility boundary and
  M7C-DENSITY-001.
- Expected behavior: The inserted visual room has a meaningful pager label
  such as `Lab room`, so the active section is discoverable in the compact
  command deck and the all-destinations density contract passes.
- Actual behavior: The second Laboratory tab has
  `aria-label="Laboratory section 2"`,
  `title="Laboratory section 2"`, and
  `data-surface-label="Laboratory section 2"`. The visible tab therefore
  remains generic even though the rendered room root has `aria-label="Lab
  room"`.
- Exact reproduction: Run
  `E2E_PORT=5454 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run
  test:e2e -- tests/e2e/verifier-round-198-laboratory-hub.spec.ts -g
  'meaningful tab label'` with the repository server. It fails because the
  second tab receives `Laboratory section 2`. The canonical reproduction is
  `./scripts/verify --profile=development`, where
  `tests/e2e/compact-surfaces.spec.ts` fails at its
  `tabLabels.every((label) => label && !/section\\s\\d+$/.test(label))`
  assertion for both 320px and 393px.
- Concrete evidence: The focused failure reports the resolved button as
  `<button role="tab" ... title="Laboratory section 2"
  aria-label="Laboratory section 2" data-surface-label="Laboratory section
  2">`. The failure is independent of station geometry and persists at both
  representative widths.
- Blocks PASS: Yes. This is a correctable user-visible accessibility and
  density regression in the new primary Lab surface.

## Unverified areas

- The canonical root browser lane stopped at the two compact-surfaces failures,
  so later browser tests in that invocation were not executed as part of that
  gate. The focused Laboratory and Pages/offline lanes passed independently.
- WebKit parity, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted exact-SHA publication, and commercial
  acceptance remain parked under D-044.

## Residual risks

- The production bundle emits the existing large-chunk advisory. The build
  completed successfully and this did not determine the verdict.
- npm advisory data and browser/runtime versions are time-sensitive.
- The implementation uses a component-level room `aria-label`, but the
  generic pager label is generated from the component element's props. A future
  repair must pass an explicit page label through the existing pager contract
  without changing simulation state or navigation order.
