# Verification round 204 — Machine Specialization

Candidate SHA: `2c3774d7371c83b7e252a8638bb0ccf26723c9ea`

VERDICT: FAIL

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine`
- Candidate was captured before verifier changes, matched the Orchestrator SHA,
  and the worktree was clean at capture time.
- Node `v26.8.1`; npm `11.19.0`; Playwright `1.61.1`.
- Repository-local Playwright browsers and npm cache: `.cache/ms-playwright`,
  `.cache/npm`.
- `./scripts/agent-status` succeeded before verification and reported round 203
  as the latest accepted PASS and the supplied candidate as the next gate.
- Authoritative scope: `plan.md` §7.4, D-040, D-122, and D-125. The complete
  plan/decision/archive route was read because this is cross-milestone Lab work.
- The first focused browser launch was denied loopback binding by the sandbox
  (`EPERM`); the same pinned command was rerun with scoped host permission.

## Commands executed and results

Independent simulation probes:

```text
npx vitest run --coverage=false \
  src/simulation/verifierRound204MachineSpecialization.test.ts
```

Result: 1 file, 4 tests passed. Covers preferred-pipeline factors versus
generalist fallback and infrastructure load, reversible role changes, forged
legacy-role recovery, invalid command rejection, and paid queue snapshots when
another machine is assigned later.

Independent browser probes:

```text
E2E_PORT=5467 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npm run test:e2e -- \
  tests/e2e/verifier-round-204-machine-specialization.spec.ts
```

Result: 6 tests; 2 baseline 393px tests passed, while 320px baseline and both
393px proposed-role preview tests failed on fixed-deck geometry. The 320px
failure reports role-control bottom `621.71875` against navigation top
`619.21875` (allowed bottom `620.21875`). Preview failures report `Apply
Explore` bottom `701.1875` against navigation top `668.21875` at normal text,
and bottom `755.640625` against navigation top `670` at enlarged text.

Static checks after verifier artifacts:

```text
npm run format:check
npm run lint
npm run typecheck
```

Result: all passed.

Canonical development verification:

```text
VERIFY_EVIDENCE_DIR=.cache/verification/round-204-final-verifier \
  npm_config_cache="$PWD/.cache/npm" \
  PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5464 \
  ./scripts/verify --profile=development
```

Result before verifier-only artifacts: catalog, setup, format, lint,
typecheck, 130 unit files / 709 tests, all balance lanes, production build,
and production dependency audit passed. Laboratory balance was `24/24 valid`.
The root browser/PWA lane ran 478 tests: 469 passed and 9 failed. The failures
are the new Lab-room fixed-deck regression: five specialization controls are
clipped at 320px, the Lab-room compact surface overflows, and the existing
full-rack inspector explanation is hidden. The profile stopped before its
Pages/offline lane. No canonical rerun was made after verifier-only artifacts;
the candidate production tree did not change.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Every owned machine has an explicit supported role; missing/invalid legacy role normalizes to Generalist | Independent forged-save restore probe; canonical unit suite | Pass |
| Role factors apply to the preferred pipeline only; generalist remains neutral; owned-machine power/thermal load stays visible | Independent factor/load probe; canonical Laboratory tests and balance | Pass |
| Lab inspector shows current role, proposed preview, and explicit Apply; role changes are reversible and free | Existing round-204 acceptance test passes idle 393px flow; independent preview geometry fails at Apply; independent simulation reversal passes | Fail |
| Active or queued work blocks specialization changes without rewriting paid work | Existing round-204 active-work test and canonical Laboratory suite; independent queue lifecycle probe | Pass |
| Queued runs retain duration/cost/machine-role snapshots; active runs retain start outcome; later assignment cannot reprice them | Independent paid-queue lifecycle probe; canonical Laboratory unit suite | Pass |
| Infrastructure overload retains queues and recovery remains available | Canonical unit/balance lanes and prior Infrastructure regression coverage passed before browser stop | Pass |
| Preview distinguishes duration from speed and separates cost, power, heat, and reliability in Info | Existing round-204 idle acceptance flow and source inspection; independent preview reaches the broken Apply geometry | Fail |
| Five 44px role controls fit the existing Lab room at 320px and 393px without a new scroll surface | Independent 393px baseline passes; independent 320px probe and canonical surface/hit-testing probes fail | Fail |
| Existing Lab capacity constraints remain truthful in the room inspector | Canonical `round-201-infrastructure.spec.ts` fails: `Rack full: 3.0 / 3.0 slots` resolves to a hidden `<p>` at 393px | Fail |
| Setup/startup, build, dependency audit, persistence, and unit/balance behavior remain reproducible | Canonical setup/build/audit/unit/balance; focused static and simulation checks | Pass, with browser/PWA lane incomplete |

## Findings

### V-204-001 — 320px role controls escape the fixed Lab deck

- Severity: High; blocks acceptance.
- Related requirement: D-125 presentation boundary; `plan.md` §7.4 compact
  Lab-room contract.
- Expected behavior: all five 44px role controls remain inside the existing
  Lab deck, above the bottom navigation, at 320px normal and enlarged text.
- Actual behavior: every role button (`General`, `Repeat`, `Explore`, `Serve`,
  `Keep live`) ends at `621.71875px`, while navigation begins at
  `619.21875px`. The fixed deck clips them even though document horizontal
  overflow remains zero.
- Reproduction: run the independent browser command above and the
  `320px normal` or `320px large` test; the same defect appears in canonical
  `verifier-round-122`, `verifier-round-126`, and `verifier-round-128` probes.
- Concrete evidence: canonical root log records all five aria-labelled role
  controls as clipped on Lab page 2 at 320px; the independent probe reports
  the exact bounding-box values above.

### V-204-002 — Proposed-role Apply action falls below navigation

- Severity: High; blocks acceptance.
- Related requirement: D-125 commit/presentation boundaries.
- Expected behavior: selecting a proposed role exposes a visible, hit-testable
  Apply action inside the existing fixed Lab deck at both portrait widths and
  enlarged text.
- Actual behavior: at 393px normal text, `Apply Explore` ends at `701.1875px`
  while navigation starts at `668.21875px`; at 393px enlarged text it ends at
  `755.640625px` while navigation starts at `670px`. The confirmation action
  is therefore below the no-scroll boundary.
- Reproduction: run the independent browser command and either
  `393px normal keeps the proposed-role preview actionable` or its `large`
  counterpart. Select the Research role in the Parallel Rack inspector.
- Concrete evidence: both independent preview tests fail on the Apply button
  bounding box after the preview is rendered.

### V-204-003 — Full-rack capacity explanation is hidden in the room inspector

- Severity: High; blocks acceptance.
- Related requirement: D-122 presentation/recovery boundary and the existing
  Lab capacity regression contract.
- Expected behavior: selecting an unavailable Evidence Rig keeps the disabled
  `Need floor space` action and visibly explains `Rack full: 3.0 / 3.0 slots`
  in the room inspector.
- Actual behavior: at 393px the capacity `<p>` resolves but is `display:none`;
  the canonical assertion expecting the explanatory text to be visible times
  out. The regression is in the candidate's Lab-room layout rules, which hide
  `.laboratory-hub-inspector > div:first-child p` in the supported 391–430px
  portrait range.
- Reproduction: run the canonical development command, or run
  `tests/e2e/round-201-infrastructure.spec.ts`; select Lab → Lab room →
  Evidence Rig in the full-rack fixture.
- Concrete evidence: canonical log shows locator `getByText(/Rack full:
  3\.0 \/ 3\.0 slots/)` resolving to a hidden `<p>` at line 137 of the test.

## Unverified areas

- The canonical development profile did not reach its Pages/offline lane after
  the root browser failures.
- WebKit, native accessibility, physical-device performance, and the parked
  commercial M7B gate remain unverified under D-044.
- No production repair was attempted by this Verifier.

## Residual risks

- The fixed-deck regression affects an existing Lab infrastructure journey as
  well as the new specialization controls; repairing only one selector may
  leave the other path clipped.
- Vite continues to emit its existing large-chunk advisory during builds.
- The offline single-player threat boundary recorded by D-109 remains in
  force.
