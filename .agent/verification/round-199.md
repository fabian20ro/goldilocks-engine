# Verification round 199 — Laboratory Hub label and interaction

Candidate SHA: `a5f3a69025e1998c722aefa0696f6d366cc754cd`
Environment: macOS workspace, Node/npm lockfile setup, repository-local
Playwright Chromium cache, pinned Playwright test server.

VERDICT: FAIL

## Setup and commands

- Captured `git rev-parse HEAD` before changing verifier files. It matched the
  supplied candidate SHA.
- `./scripts/agent-status --json` — passed. The routing state identified Round
  198 as the prior unresolved failure and this candidate as unverified.
- `E2E_PORT=5461 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-198-laboratory-hub.spec.ts tests/e2e/round-197-laboratory-hub.spec.ts` — 7/7 passed after a scoped host-permission rerun. The first sandboxed launch was blocked by loopback `EPERM`.
- `E2E_PORT=5462 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-199-laboratory-hub.spec.ts` — 0/1. Reproduced V-199-001.
- `VERIFY_EVIDENCE_DIR=.cache/verification/round-199-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=5463 ./scripts/verify --profile=development` — stopped at the root Chromium/PWA lane after 471 passed and the independent verifier probe failed. Earlier lanes passed with 686 unit tests, balances, build, format, lint, typecheck, production audit with 0 vulnerabilities, and Pages/offline 2/2.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-117 visual room derives station state from durable Laboratory state | Round-197 and Round-198 focused browser checks, 7/7 | Pass |
| D-117 direct station selection and existing acquire/assignment controls | Round-197 focused browser checks | Pass |
| D-118 distinct illustrated hardware, locked/available/active states | Round-197 and Round-198 focused browser checks at 320/393 and large text | Pass |
| D-119 Info and actions remain in the fixed deck | Round-198 Info and action geometry check | Pass |
| D-119 explicit Lab room navigation label | Independent Round-199 probe and canonical root browser lane | Fail |
| M7C portrait and interaction regression | Canonical development lanes and focused browser checks | Blocked by V-199-001 |

## Findings

### V-199-001 — Laboratory room tab retains a generic accessible name

- Severity: High
- Related requirements: D-117 navigation boundary, D-119 compatibility boundary,
  D-041 narrow-navigation accessibility, and the M7C portrait contract.
- Expected behavior: The inserted room tab exposes `Lab room` as its accessible
  name, matching its visible label, title, and `data-surface-label`. Generic
  `Laboratory section 2` must not leak into the user-facing tab name.
- Actual behavior: The tab has `title="Lab room"`,
  `data-surface-label="Lab room"`, and visible text `Lab room`, but its
  `aria-label` remains `Laboratory section 2`. Assistive technology therefore
  announces the generic section name instead of the physical room name.
- Reproduction: Run
  `E2E_PORT=5462 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-199-laboratory-hub.spec.ts`.
  The probe starts the app at 393×742, opens Lab, selects the second surface
  tab, and asserts all four naming surfaces. The `aria-label` assertion fails.
- Concrete evidence: Playwright reports the resolved button as
  `<button role="tab" title="Lab room" data-surface-label="Lab room" aria-label="Laboratory section 2">`.
- Blocks PASS: Yes. This is a user-visible and screen-reader navigation defect
  in the newly inserted Lab room surface.

## Unverified areas

- The canonical run did not proceed beyond the root browser lane after the
  blocking independent probe. Pages/offline was passed earlier in the same
  canonical run, but later browser lanes were not applicable after the stop.
- WebKit, native accessibility, physical performance, and commercial evidence
  remain parked under D-044 and were not required for this development verdict.

## Residual risks

- The production bundle continues to emit Vite's existing large-chunk advisory.
- npm advisory data and browser/runtime versions are time-sensitive.
- The local offline single-player threat boundary remains as recorded by D-109.
