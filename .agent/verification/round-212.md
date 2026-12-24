# Verification Round 212 — canonical development gate and regression sweep

Candidate SHA: `271b36df99526be057f22b66594c71cda7986897`

VERDICT: FAIL

## Scope and authority

- Captured `git rev-parse HEAD` before verifier edits; it matched the supplied
  candidate exactly and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live agent status,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`, the catalog, and
  the full applicable plan/decision/archive route. The checklist covers the
  candidate's serialized verification lane, retained M7D save/recovery,
  Research Teams/Lab, Machine Specialization, Auto Routing, portrait UI, and
  all locally testable development-profile lanes.
- Candidate changes are limited to verification tooling/tests, the catalog,
  and handoff documentation. No production implementation file changed in the
  candidate or in this verification round.

## Environment and setup

- Repository: `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`; npm `11.19.0`; Playwright `1.61.1`.
- npm and Playwright used repository-local `.cache` paths. The loopback server
  required scoped host permission; the canonical and focused runs cleaned up
  their server/browser processes.
- Pinned Chromium was used for browser evidence. The canonical run exercised
  the required 320px and 393px portrait suites, enlarged text, reduced motion,
  persistence/reload, offline/PWA, touch, and failure/recovery coverage.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short`; `./scripts/agent-status --json` | Candidate matched exactly; initial worktree clean; status parsed successfully. |
| `git diff --check 271b36df99526be057f22b66594c71cda7986897^ 271b36df99526be057f22b66594c71cda7986897` | Passed. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-212-final npm_config_cache="$PWD/.cache/npm" PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright E2E_PORT=5541 ./scripts/verify --profile=development` | Catalog/setup/format/lint/typecheck passed; unit passed with 138 files and 989 tests plus coverage thresholds; all balance lanes passed; build passed; production audit found 0 vulnerabilities; root browser/PWA lane ran 499 tests, 497 passed and 2 failed. The script stopped before Pages/offline tests. |
| `E2E_PORT=5542 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-178-auto-routing.spec.ts tests/e2e/verifier-round-205-machine-specialization.spec.ts --config=playwright.config.ts` | Reproduced both canonical browser failures independently. |
| `npm exec vitest run --coverage=false src/simulation/autoRouting.test.ts --reporter=dot` | 1 file, 18/18 passed. Manual work starts and advances during paid routing setup as the current engine contract requires. |
| `E2E_PORT=5543 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/verifier-round-178-auto-routing.spec.ts --config=playwright.config.ts` | 1/1 passed after correcting the verifier probe's stale transient `waiting=1` assertion to assert active manual work and positive progress. Verification-only change; no production behavior changed. |
| `npm run format:check`; `npm run lint`; `npm run typecheck`; `git diff --check` | Passed after verifier artifacts were prepared. |

The single canonical `./scripts/verify` run was completed before the
verification-only Auto Routing test correction and report/catalog edits. Per
protocol it was not rerun in a loop; the post-gate artifact change is called
out explicitly above.

## Requirement matrix

| Applicable requirement | Evidence | Result |
| --- | --- | --- |
| Canonical development profile reaches every locally testable lane and exits cleanly | One exact profile run passed through unit, balance, build, and audit but stopped in root browser at 497/499 | **Not met** |
| D-125/D-126: Machine Specialization keeps the current→proposed preview and 44px Apply action inside the fixed Lab deck at 320/393 and enlarged text | Root browser passed the normal/393 variants; the independent 320px/32px probe reports Apply bottom `655.75` versus fixed navigation top `622` | **Fail — V-212-001** |
| D-107: manual work retains priority while Auto Routing setup remains paid and active | Existing engine/unit contract 18/18 passed; corrected E2E probe passes with active manual work and positive progress. The original probe's intermediate `waiting=1` assertion was stale, not a product failure. | Met on exercised paths |
| D-127: Research Teams/Megaprojects remain inside the Lab rail with settlement/provenance regression coverage | 989 unit tests and the Research/Lab browser cases in the 497 passing root tests passed | Met on exercised paths |
| M7D save/recovery, persistence, reload/offline, and PWA lifecycle | Unit and root browser save/PWA cases passed before the root-lane stop; Pages/offline lane was not reached | Partially evidenced |
| Reproducible setup/startup, lint, typecheck, balance, build, and production audit | Canonical setup, static checks, all balance lanes, build, and `npm audit --omit=dev --audit-level=high` passed | Met |
| M7B WebKit/native/performance commercial gate | Parked by D-044 and unavailable in the development profile | Unverified by design |

## Rule-of-Three evidence

1. **Normal** — Unit/lab behavior, normal portrait specialization checks, and
   the 393px enlarged specialization probe passed.
2. **Boundary** — The required 320px/32px specialization boundary exposes a
   deterministic fixed-navigation overlap; the corrected Auto Routing probe
   also covers the closest manual-priority setup boundary.
3. **Lifecycle** — Save/reload/PWA and Research/Lab lifecycle cases passed in
   the reached unit/root lanes, but the canonical profile did not reach Pages
   after the root browser failure.

## Findings

### V-212-001 — Major — Machine Specialization Apply action clips below the fixed navigation at 320px enlarged text

- Related requirement: D-126 presentation boundary and active catalog
  requirement `M7C-DENSITY-001`.
- Expected: at 320×693 CSS pixels with 32px root text and reduced motion, the
  proposed specialization preview and explicit 44px `Apply Explore` action
  remain inside the fixed Lab deck, above the bottom navigation, with no page
  scroll or hit-test loss.
- Actual: the required probe consistently reports
  `geometry.button.bottom === 655.75` while `geometry.navTop === 622`.
  The action therefore extends 33.75 CSS pixels below the fixed navigation
  rail. The same failure occurred in the canonical 499-test run and in the
  independent two-spec rerun.
- Exact reproduction:
  `E2E_PORT=5542 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run
  test:e2e -- tests/e2e/verifier-round-205-machine-specialization.spec.ts
  --config=playwright.config.ts`.
  The failing probe is
  `tests/e2e/verifier-round-205-machine-specialization.spec.ts:83`, with the
  geometry assertion at line 140.
- Concrete evidence: canonical root browser result was `497 passed, 2 failed`
  and the independent rerun reproduced the same `655.75 > 622` assertion.
  Four adjacent Machine Specialization probes (320/393 normal and large
  variants) passed, isolating the defect to the required 320px enlarged-text
  layout boundary.
- This correctable production UI defect blocks acceptance. No production code
  was modified by the Verifier.

## Unverified areas

- The canonical development script stopped before its separate Pages/offline
  lane because the root browser lane failed. The reached root suite did run its
  own offline/PWA cases.
- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked full-release
  M7B gate remain outside this development candidate under D-044.
- The canonical result is intentionally pre-artifact-correction evidence; the
  corrected Auto Routing verifier test was focused-run only and the full gate
  must be rerun on the next candidate/verifier turn.

## Residual risks

- At the supported 320px/200% text boundary, a player can see the Machine
  Specialization preview but the Apply action is below the fixed navigation,
  violating the no-scroll/accessibility contract.
- The existing catalog still retains historical unresolved findings; this
  report adds V-212-001 as the current Machine Specialization regression.
- Vite continues to emit its existing large-chunk advisory; no security audit
  vulnerability was found in this run.
