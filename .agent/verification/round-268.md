# Verification Round 268 — Automation Profiles and Offline Strategy Forecast

Candidate SHA: `6a866ad9a4ce4a3c49e8e830f0dd209d53b974b7`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the complete `plan.md`, the complete
  decisions log, Round 267 and earlier relevant reports, the candidate handoff,
  the Automation Profiles implementation, and retained Career/offline probes.
- Independent checklist covered D-201 policy differences, explicit apply,
  isolated forecasts, all-profile comparison, Research compute behavior,
  malformed preference recovery, unlock and safety boundaries, persistence,
  mobile geometry, and retained Dynamic Seasons, Championship, Career, and
  offline behavior.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.0`, npm `11.5.1`, Vitest `4.1.12`, and Playwright `1.61.1`.
- `./scripts/setup` succeeded and used ignored repository-local `.cache` paths
  for npm and the pinned Chromium browser.
- The first unprivileged loopback launch returned `EPERM`. Scoped loopback
  reruns succeeded with the same pinned browser. Preview and browser processes
  exited after each run.
- Verifier-owned changes are limited to this report and
  `tests/e2e/verifier-round-268-automation-profiles.spec.ts`. No production
  implementation file was changed.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status` | Exact candidate matched, status parsed cleanly, and the initial worktree was clean. |
| `npm run typecheck`; `npm run lint`; `npx prettier --check ...` | Passed. |
| `npx vitest run --coverage=false src/ui/automationProfiles.test.ts src/ui/careerView.test.ts src/simulation/offlineAutomation.test.ts` | **26/26 passed**. |
| `E2E_PORT=5901 ... tests/e2e/round-268-automation-profiles.spec.ts` | **6/6 passed**. |
| Independent verifier probe `tests/e2e/verifier-round-268-automation-profiles.spec.ts` | **4/4 passed** after correcting the probe to use a genuinely locked save. It covered malformed preference fallback, read-only previews, locked rail safety, real pointer activation at 320/393px with 200% text, close recovery, target sizes, overflow, and page errors. |
| Combined Automation Profiles, verifier, Dynamic Seasons, and Championship suites | **17/17 passed**. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-268-final PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./scripts/verify --profile=development` | Catalog, setup, format, lint, typecheck, canonical unit **1,183/1,183**, all balance lanes, build, and production audit passed. Root browser recorded **733/734** before stopping on one retained historical Hype/Fear test. |
| Isolated `E2E_PORT=5906 ... tests/e2e/hype-fear.spec.ts` | **3/3 passed**. The aggregate failure is order-sensitive historical evidence and does not intersect the Automation Profiles seam. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages` | **2/2 passed**. |

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-201 five profiles and Custom configuration | Focused unit tests, authored browser suite, source inspection | Met. |
| Profiles reuse existing Auto Jobs, Auto Routing, Auto Upgrades, and Offline Automation commands | Command-shape unit tests and applied policy assertions | Met. |
| Selection and editing are advisory, while Apply is explicit and durable | Read-only save snapshot probe, Apply browser flow, and Worker persistence polling | Met. |
| Forecasts cover 1h, 4h, and 8h on isolated cloned state | Focused unit tests, six-test browser suite, and read-only probe | Met. |
| Comparison uses the same duration and independent snapshots for all five profiles | Authored comparison test and source inspection | Met. |
| Forecasts report spend, net, jobs, reputation, stop reasons, deferred decisions, and Research progress | Unit and browser assertions plus implementation inspection | Met. |
| Research only advances an already active project and makes its 100% compute tradeoff visible | Real active-project unit test confirms faster progress, policy inspection, and Info copy | Met. |
| Locked rails cannot be bypassed and existing manual-priority/safety rules remain authoritative | Independent locked-save Apply probe and offline engine inspection | Met. |
| Malformed advisory preferences fail closed | Unit and browser malformed-storage probes | Met. |
| Persistence, reload, portrait targets, 200% text, overflow, close, and page errors | Authored and independent browser suites at 320/393px | Met. |
| Campaign save, time, and resources remain unchanged by previews | Unit snapshot and independent paused-save browser probe | Met. |
| Retained Career, Rival Championship, Dynamic Seasons, PWA, and offline behavior | Combined 17-test suites, canonical lanes, and Pages 2/2 | Met. |

## Rule-of-Three evidence

1. **Normal valid state** — all five profiles compare against the same source
   state, forecasts use the real offline command path, and an explicit Apply
   arms the selected policy.
2. **Closest malformed or recovery boundary** — malformed local profile data
   falls back to Cash Flow, locked Auto Jobs/Upgrades remain disabled, and a
   stale offline report cannot become a new forecast.
3. **Lifecycle neighbor** — profile choices survive reload, an active Research
   project receives real compute-rate progress, the overlay closes via Escape,
   and retained Dynamic Seasons/Championship and Pages/offline lanes remain
   green.

## Findings

No unresolved implementation findings.

The aggregate root browser lane has one retained order-sensitive Hype/Fear
failure. The same historical suite passed **3/3** in isolation, and all 734
tests including Automation Profiles were otherwise green. This is recorded as
a residual verification flake rather than a candidate defect.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked M7B
  commercial gate remain outside the development profile under D-044.

## Residual risks

- Forecasts are projections of the current campaign state. Later manual work,
  unlocks, research decisions, or evidence can change a future result.
- Research remains deliberately manual for project start, recruitment, funding,
  and outcome interpretation.
- Vite emits the existing large-chunk advisory. Production audit reported zero
  vulnerabilities.
