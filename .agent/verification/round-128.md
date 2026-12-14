# Verification Round 128 — hosted fallback-font compact-deck repair

Candidate SHA: `4f387dc36a709c131dfadc836c227fefc6fde55d`

VERDICT: PASS

## Scope and authority

- Evaluated exactly the supplied candidate. `git rev-parse HEAD` matched the
  supplied SHA before any verifier edit and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, and `catalog.json`.
- Read the exact compact-surface authorities in `plan.md` §§20.4–20.6 and
  24.6, `.agent/DECISIONS.md` D-053–D-061, `.agent/RELEASE_ACCEPTANCE.md`,
  and immutable Rounds 121–127. The checklist covered fixed command surfaces,
  primary-control reachability, 44px targets, 320×693 and 393×742, normal and
  200% text, malformed-save recovery, reload, offline Pages behavior, and
  console errors.
- Candidate changes are presentation CSS plus a verifier probe timeout. No
  simulation, Worker command, save schema, navigation state, accounting, or
  PWA behavior changed.

## Environment and setup

- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, repository Playwright
  `1.61.1`, pinned Chromium from `.cache/ms-playwright`, and repository-local
  npm/browser caches.
- The canonical command completed after the scoped host-permission launch
  required by the local `tsx` IPC and loopback policy. No verification process
  remained after completion.
- The retained WebKit wrapper was attempted. Its preview server exited before
  Playwright created a suite, matching the parked M7B infrastructure boundary.
  Native VoiceOver/TalkBack, physical battery/thermal, and strict WebKit
  offline top-level reload remain outside this development profile under D-044.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | Candidate matched; initial tree clean; status parsed successfully with Round 127 as the prior accepted report. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-128-verifier npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH="$PWD/.cache/ms-playwright" E2E_PORT=4543 ./scripts/verify --profile=development` | PASS: catalog, setup, format, lint, typecheck, 81 unit files/419 tests, all deterministic balances, build, production audit with 0 vulnerabilities, 307 root browser/PWA tests, and 2 Pages/offline tests. |
| `E2E_PORT=4544 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/verifier-round-128-independent.spec.ts --config=playwright.config.ts --reporter=line` | PASS: 6/6 independent probes. Every destination and pager at 320×693 and 393×742 passed at 16px and 32px roots. Recovery copy remained bounded through reload. |
| `E2E_PORT=4545 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:webkit -- --reporter=line` | BLOCKED parked lane: the wrapper reported `Process from config.webServer was not able to start`, with zero Playwright suites created. This does not block the development verdict under D-044. |
| Hosted GitHub Verify run `49270816495` | PASS: static/unit/build, balances, early portrait smoke, root browser/PWA, Pages/offline, and aggregate all succeeded for this exact SHA. |
| `git diff --check`; `npx prettier --check tests/e2e/verifier-round-128-independent.spec.ts` | PASS. |

## Independent probes

`tests/e2e/verifier-round-128-independent.spec.ts` is verifier-authored and
committed with this report. It independently checks every eight-destination
surface and every semantic pager page. At each required portrait width and
root text size it asserts fixed-deck height, no document horizontal overflow,
no interactive center-point interception, and no control below bottom
navigation. It also seeds a recovery status containing control whitespace,
very long repeated fields, and large detail arrays, then checks the notice,
dismiss action, reload, and recovered Research surface.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| M7A stable eight-destination routing and retained PWA behavior | Canonical 307 root browser/PWA tests, hosted exact-SHA Verify, and 2 Pages/offline tests | Met for the development lane |
| D-053–D-061 fixed command surfaces at 320×693 and 393×742, normal and 200% text, no clipped targets | Canonical browser lane, hosted Ubuntu browser lane, retained Rounds 121–127, and independent Round-128 surface/hit probes | Met |
| Hosted fallback-font narrow budget | Hosted Verify run `49270816495`, 320px smoke, and independent 320px/32px surface probe | Met |
| M7C summaries and primary actions remain reachable | Canonical and independent all-destination/page checks with center-point hit testing | Met |
| M7D malformed-save recovery, bounded copy, dismissal, persistence, reload, and offline lifecycle | Independent long-copy recovery probe, Round-124 boundary, canonical save-stability, and Pages/offline lanes | Met for exercised paths |
| Existing engine, save schema, accounting, balance, and production audit | 419 unit tests, all deterministic balance lanes, build, and production audit with zero vulnerabilities | Met |
| M7B native/WebKit/performance gate | D-044 | Parked commercial infrastructure/operator gate |

## Rule-of-Three evidence

1. **Normal** — All eight destinations and their paged surfaces remain fixed,
   non-scrolling, and center-hit-testable at 320×693 and 393×742 with the
   normal root size.
2. **Boundary** — The same surfaces remain actionable at 32px root text, and
   long/tampered recovery fields remain bounded with a visible dismissal action
   above navigation.
3. **Lifecycle** — Recovery survives reload, the recovered Research surface
   remains bounded, and the canonical Pages/offline lane retains the shell.

## Findings

No unresolved candidate defect found. Prior Round-126 hit-target findings and
the hosted Round-127 narrow-layout failures are covered by the candidate CSS
slack and the independent/hosted evidence above.

## Unverified areas and residual risks

- Native VoiceOver/TalkBack speech, physical battery/thermal baselines, and
  strict WebKit offline top-level reload remain unavailable and explicitly
  parked under D-044.
- Development dependency audit warnings remain separate from the passing
  production audit.
- The fixed budgets are tuned to the required 320×693 and 393×742 portrait
  matrix. A new copy catalogue or device/font combination should extend the
  geometry sweep before changing the budgets.
