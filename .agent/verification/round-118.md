# Verification Round 118 — full-release M7B/M7D gate

Candidate SHA: `b4b14169fdb92a140d7d84117847eb35bef5ff84`

VERDICT: BLOCKED

## Scope and authority

- Evaluated exactly the supplied frozen candidate. `git rev-parse HEAD`
  matched the supplied SHA before any verifier edit; the initial worktree was
  clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, and `catalog.json`, then took the required
  release full-read route through the complete `plan.md`, complete
  `.agent/DECISIONS.md`, `.agent/RELEASE_ACCEPTANCE.md`, `.agent/HANDOFF.md`,
  release receipts, and the immutable M7B/M7C/M7D archive named by the index.
- Independent checklist: retained M7A navigation/PWA and M7C presentation;
  M7D sealed save migration/recovery and lifecycle; exact M7B WebKit,
  VoiceOver/TalkBack, performance, battery/thermal, artifact, and blocker
  gates; reproducible setup/startup/cleanup; and candidate/tooling diff
  boundaries.
- Candidate changes are limited to verifier-owned evidence tooling,
  documentation, and tests. The inspected semantic fixes are Android browser
  cleanup through `browser.close()` and native absent-setting restoration;
  no production game implementation path changed.

## Environment and setup

- macOS Darwin 25.6.0 arm64; Node `v26.7.0`; npm `11.19.0`; repository
  Playwright `1.61.1` with ignored repository-local browser and npm caches.
- `npx` was available. The first unprivileged pinned-browser launch was
  blocked by the macOS MachPort policy before test execution; the same scoped
  commands were rerun with the required host permission. The final gate and
  focused browser probes then executed; no verification process remained and
  `adb reverse --list` was empty.
- The Pixel 6a (`25121JEGR11385`) was authorized, unlocked, and reached by
  the native/performance harness. The native speech transcript and exact CSS
  viewport still require an operator session. The iOS simulator booted for
  harness capture, but no operator VoiceOver transcript or CSS viewport was
  submitted.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch` | Exact candidate SHA matched; initial tree clean. |
| `./scripts/agent-status`; `./scripts/agent-status --json` | Parsed cleanly; Round 117 remains the latest accepted PASS, HEAD is the supplied unverified descendant, and the next gate is this fresh verifier. |
| `npm run validate:verification-catalog` | PASS: 117 immutable reports, 128 findings, 13 active requirements. |
| `npm run typecheck -- --pretty false`; `npm run lint -- --no-warn-ignored`; `npm run format:check` | PASS. |
| `npm run test:save-stability` | PASS: 2 files, 37 tests. |
| `npx vitest run --coverage=false src/test/m7bEvidenceTooling.test.ts src/test/agentStatus.test.ts --reporter=dot` | PASS: 2 files, 14 tests. |
| `node --check scripts/native-accessibility.mjs`; `node --check scripts/collect-mobile-performance.mjs` | PASS. |
| `.agent/verification/round-{102,103,104,105,106,107}-adversarial.mjs` | PASS at each probe: exit 0 and `findings: []`; malformed, forged, marker-collision, classifier, and cleanup boundaries remained fail-closed as specified. |
| Pinned Playwright round-109 independent probe with `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright` | Chromium 320×693 and 393×742 reached exact CSS widths without raw errors; WebKit reproduced only the known offline internal-error infrastructure marker. |
| `npm run generate:save-fixtures` twice | PASS both runs; no tracked fixture diff. |
| `M7B_NATIVE_ALLOW_BLOCKED=1 ... npm run test:native-a11y` | Truthful BLOCKED. iOS simulator and Pixel were reached; cleanup/settings restoration succeeded; VoiceOver/TalkBack speech and actual CSS viewport remain operator-gated. |
| `M7B_PERFORMANCE_ALLOW_BLOCKED=1 M7B_PERFORMANCE_BROWSERS=chromium,webkit M7B_PERFORMANCE_RUNS=5 ... npm run collect:mobile-performance` | Truthful BLOCKED. Five-run Chromium/WebKit portrait cells and five-run Pixel cell completed; Android cleanup/reverse teardown succeeded; WebKit offline errors and same-device baseline capture remained blocked. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-118-full-release-final ... ./scripts/verify --profile=full-release` | Exit 2, strict BLOCKED. Catalog/setup/format/lint/typecheck/unit/balance/build/production audit/root browser-PWA/Pages-offline passed; WebKit, native, and mobile-performance summaries were BLOCKED. This was the one final canonical gate. |
| Final `git status --short --branch`; `git diff --check`; process and `adb reverse --list` checks | Candidate tree clean before report creation; no verification process or reverse tunnel remained. |

The final gate evidence is retained under
`.cache/verification/round-118-full-release-final/`. Its summary is:

```text
verification-catalog=passed
setup=passed
format=passed
lint=passed
typecheck=passed
unit=passed
balance=passed
build=passed
production-audit=passed
root-browser-pwa=passed
webkit-browser=blocked
native-accessibility=blocked
mobile-performance=blocked
pages-offline=passed
verification=blocked
```

No executable verifier artifact changed after the final canonical gate; this
report is the post-gate immutable record.

## Requirement matrix

| Applicable requirement | Evidence | Result |
| --- | --- | --- |
| M7A routing/status/catalog integrity | Initial and final `agent-status` parses; catalog validation; current HEAD and report identities | Exercised; no defect |
| M7A eight-tab stable order, bottom-tab routing, narrow overflow discoverability, and Rule of Three | Canonical root browser-PWA 244 tests passed; independent Chromium 320×693 and 393×742 probe passed; retained round-102–107 adversarial probes passed | Exercised; no defect |
| M7A PWA/offline/update and user-visible lifecycle | Canonical root browser-PWA 244/244 and Pages/offline 2/2 passed; save stability lane passed; WebKit offline reload is separately infrastructure-blocked | Exercised where available; WebKit gate blocked |
| M7A exact release/deployment matrix | Full-release profile was invoked against this exact candidate and remained strict; current status correctly identifies the prior deployed SHA, not this candidate | Blocked: this candidate has no exact accepted deployment receipt |
| M7B WebKit parity at 320×693 and 393×742, including reduced motion, 200% text, interaction, reload/offline, recovery, console/page errors | Pinned wrapper saw 2 tests, 0 assertion failures; Chromium lanes passed. WebKit summary records correlated `page.reload` / `Failed to load resource: WebKit encountered an internal error` only in the offline-reload operation at both widths | Blocked by WebKit infrastructure; cached-shell evidence retained |
| M7B native VoiceOver/TalkBack names, active state, reveal, first action, touch/keyboard, 200% text, reduced motion, and exact CSS viewports | Native summary contains iOS simulator and unlocked Pixel artifacts/checklist, but all speech/viewport checklist rows are `UNVERIFIED`; operator submission is absent/incomplete by design | Blocked: required human speech transcripts and actual CSS viewport measurements unavailable |
| M7B measured mobile startup, LCP/INP/CLS, Worker 1×/64×, memory, offline, five-run matrix, and physical battery/thermal | Chromium and WebKit 320×693/393×742 five-run cells completed; Pixel five-run cell completed at actual 411×784 with no Android findings; physical battery/thermal artifacts are observed. WebKit offline cells and authenticated same-device accepted-build baseline are blocked | Blocked by WebKit and unavailable same-device baseline |
| M7B evidence manifest, identity, cleanup, and truthful blocker policy | Current summaries carry candidate SHA, build/device/browser/viewport identity, artifact paths/checksums, and BLOCKED status; native settings restoration is true for iOS/Android; reverse list is empty; archived rounds 102–107 report no findings | Evidence tooling exercised; commercial gate remains blocked |
| M7C development/full-release profile separation and retained editorial/density boundary | Full-release invocation was strict; canonical root browser-PWA passed; no parked-gate substitution or production path change observed | Exercised; no defect |
| M7D audited schema/content support and fixture provenance | Current catalog, fixture corpus, two deterministic generator runs, focused save-stability 37 tests, and canonical unit suite (77 files/401 tests) passed | Exercised; no defect |
| M7D sealed restore/migration, malformed/stale/unsealed/tampered/unsupported/future fail-closed recovery, bounded backup, idempotence, duplicate-effect prevention | Focused save lane and canonical unit/root browser/PWA lanes passed; retained adversarial probes passed; no changed production save path in candidate | Exercised; no defect observed |
| M7D reload/offline Worker/PWA lifecycle at 320/393 and retained M7C/M7B boundaries | Root browser-PWA and Pages/offline passed; independent portrait Chromium probe passed; WebKit and native commercial lanes remain strict blockers | Exercised where available; commercial lanes blocked |

## Findings

No correctable candidate defect found. The following are verification
blockers, not implementation findings:

1. The strict WebKit lane is blocked by a reproducible browser/runtime error
   during its explicitly scoped offline-reload operation at both required
   portraits. The WebKit summary has two tests, zero assertion failures, and
   four correlated infrastructure entries; the exact raw error is
   `page.reload: WebKit encountered an internal error` paired with
   `Failed to load resource: WebKit encountered an internal error`.
2. The native lane cannot pass without operator-provided VoiceOver and
   TalkBack speech transcripts plus measured CSS viewport values for the
   checklist. AX-tree and UIAutomator substitutes are explicitly rejected by
   the harness. The exact unblock command is printed in
   `m7b-native-35418/summary.json`: complete its `operator-submission.json`,
   then run `M7B_NATIVE_EVIDENCE_DIR=... npm run test:native-a11y:validate`.
3. Same-device performance baseline capture is blocked because the
   authenticated accepted-build capture did not close its own WebKit gate.
   Persisted prior receipts are not accepted as a substitute for the required
   same-invocation baseline. The Pixel observation itself completed five runs
   and restored its reverse/settings state.

These blockers are missing infrastructure/operator evidence under D-043/D-044,
not candidate failures. The full-release command therefore correctly stopped
with BLOCKED rather than claiming release acceptance.

## Unverified areas and residual risks

- Native speech semantics, actual CSS viewport measurements, 200% text and
  reduced-motion behavior through real VoiceOver/TalkBack, and their operator
  recovery transcripts remain unverified.
- WebKit offline reload/recovery at 320×693 and 393×742 remains unverified as
  a strict acceptance lane despite Chromium/root/Pages evidence and retained
  cached-shell artifacts.
- A frozen same-device baseline with the accepted build, including battery and
  thermal comparison, is not available in the same invocation.
- This candidate is not an accepted deployment. `agent-status` records the
  prior Round-117 deployed candidate and correctly leaves this SHA as the next
  fresh verification target.
- Dev dependency audit warnings remain separate from the production audit,
  which passed with zero vulnerabilities; no candidate defect was attributed
  to those warnings.

## Re-verification unblock

Provide the operator native submission and exact viewport measurements, rerun
the native validator; rerun the pinned WebKit lane on a host/browser runtime
without the correlated internal error; and capture the authenticated accepted
build baseline in the same invocation. Then start a fresh verifier round for
this or the resulting candidate; do not relabel this blocked report.
