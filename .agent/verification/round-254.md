# Verification Round 254 — Rival Duel race clipping repair

Candidate SHA: `bc904f0757c74f0c447a1fc959a8b672573ce416`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before verifier-owned changes. It matched the
  supplied candidate exactly, and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status
  --json`, `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the full `plan.md`, the full decisions
  log, Round 253, and the Rival Duels implementation and retained probes.
- This candidate is a presentation-only descendant of the accepted Rival Duels
  implementation. The changed production seam is the narrow Career race deck.
  The independent checklist covered race content containment, entry actions,
  both rival lanes, 320/393 portraits, 200% text, reduced motion, reload,
  offline, malformed state, and retained Career/fixed-deck behavior.

## Environment and setup

- macOS workspace; repository Node/npm environment.
- Repository-pinned Playwright Chromium from `.cache/ms-playwright`.
- `./scripts/agent-status --json` parsed cleanly and identified this SHA as the
  fresh unverified candidate descendant of the accepted Round 253 verifier.
- An unprivileged loopback launch hit the documented `EPERM` restriction.
  Scoped reruns with explicit loopback ports and the repository-local browser
  completed. Verifier-started servers exited after each run.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status -sb`; `./scripts/agent-status --json` | Exact candidate matched; initial worktree clean; live status parsed successfully. |
| `./scripts/setup` | Locked dependencies installed successfully. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright install chromium` | Repository-local Chromium available. |
| `E2E_PORT=4195 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-252-rival-duels.spec.ts tests/e2e/career-hierarchy.spec.ts tests/e2e/round-226-cast-rivals.spec.ts --workers=1 --reporter=line` | **16/16 passed**, including entry, race, result, reload/offline, malformed memory, Career hierarchy, cast rivals, normal portraits, and 200% fixed-deck checks. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-254-final PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright ./scripts/verify --profile=development` | Catalog, setup, format, lint, typecheck, **1,118/1,118 unit tests**, all balance lanes, build, and production audit passed. Root browser recorded **657/658 passed**. One retained Hype/Fear probe failed only in aggregate. |
| `E2E_PORT=4196 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/hype-fear.spec.ts --grep "locked recognition keeps tool switching disabled" --workers=1 --reporter=line` | The aggregate failure passed in isolation, **1/1**, confirming the known order-sensitive retained timing race. |
| `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages -- --workers=1 --reporter=line` | Pages/offline lane passed, **2/2**. |
| `git diff --check` | Passed; no whitespace errors. |

Canonical evidence is retained at
`.cache/verification/round-254-final/`. The isolated Hype/Fear rerun passed
without candidate changes. The candidate diff changes only the Rival Duel
narrow race sizing and the retained Rival Duel geometry test, so the unrelated
aggregate failure has no changed-code path through this candidate.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| Race entry keeps the Build Lab prep action fully visible | Round 252 Rival Duels journey and independent clipping-ancestor geometry assertions at 320/393 and normal/200% text | Met. |
| Both Oren and Sana lanes plus the locked-quote/condition footer remain inside every clipping ancestor | New candidate geometry test, 16/16 focused browser lane, inspected race and Sana captures | Met. |
| Rival Duels remain fixed-deck and document-scroll free | New candidate geometry assertions for page, app region, document, lanes, and footer; retained Career and compact-surface suites | Met. |
| Deterministic shared contests, 20-job/20-attempt accounting, independent rival targets, rematch, trophies, and rewards | Accepted Round 253 evidence plus current focused lane and unchanged rival-duel simulation seam | Met. |
| Malformed active timelines fail closed and malformed counters/unowned builds remain safe | Accepted Round 253 adversarial evidence plus current retained verifier probes | Met. |
| Reload/offline, reduced motion, keyboard/touch, and portrait lifecycle remain usable | Current focused lane, retained Career/cast lanes, and Pages/offline 2/2 | Met. |
| Existing Career hierarchy and cast rival presentation remain intact | `career-hierarchy.spec.ts`, `round-226-cast-rivals.spec.ts`, current focused lane | Met. |
| Parked WebKit/native VoiceOver/TalkBack/physical-performance commercial gate | D-044 development profile | Unverified by design, outside this development gate. |

## Findings

No unresolved candidate defect found. The prior Round 253 PASS remains valid
for Rival Duel semantics and persistence. This candidate's new CSS sizing and
geometry assertions close the race-footer clipping risk without changing the
simulation, save, navigation, or economy contracts.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, and the parked commercial gate remain outside
  the development profile under D-044.

## Residual risks

- The development canonical browser aggregate includes one existing
  order-sensitive Hype/Fear timing probe failure. It passed in the immediate
  isolated rerun and does not touch Rival Duels. The aggregate log is retained
  rather than hidden.
- Vite emits the existing large-chunk advisory. Production audit is clean.
